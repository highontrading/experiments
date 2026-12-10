// Colourway: his ivory tee is re-dyed live through three colourways (claret, sage, noir), each one washing down the
// shirt from collar to hem with the fabric's own folds and shading intact, while a swatch card tracks the active colour.
FX.def("pk_colourway", {
  name: "Colourway", cat: "person",
  desc: "His ivory tee is re-dyed live through three colourways, claret, sage and noir, each washing down from collar to hem with the fabric's own folds and shading kept, while a swatch card beside him tracks the active colour.",
  use: "Product variants, 'available in three colours', merch drops and styling options: whenever one garment comes in several colours.",
  needs: ["cut", "head"],
  params: { colours: "Claret #8A2440, Sage #9AA889, Noir #2A2628" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -19, 0.5], ["pv-pop2", 0.14, -19], ["pv-pop3", 0.44, -19], ["pv-pop2", 0.74, -19], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const CW = [["Claret", [0.44, 0.115, 0.19]], ["Sage", [0.6, 0.66, 0.54]], ["Noir", [0.17, 0.155, 0.16]]];
    // tee-only recolour: mask = bright, low-chroma pixels of the cut-out (skin and the wall are excluded by chroma)
    const filt = CW.map(([n, c], i) => {
      const row = (v) => `${(v * 0.3 / 0.74).toFixed(4)} ${(v * 0.59 / 0.74).toFixed(4)} ${(v * 0.11 / 0.74).toFixed(4)} 0 0`;
      return `<filter id="pkcw-${i}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -21.4 1.18 22.22 0 3.2" result="m0"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.8 3.54 .66 0 -1.1" result="lf"/>
        <feComposite in="m0" in2="lf" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="m01"/>
        <feComposite in="m01" in2="SourceAlpha" operator="in" result="m1"/>
        <feGaussianBlur in="m1" stdDeviation="1.2" result="m"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="${row(c[0])}  ${row(c[1])}  ${row(c[2])}  0 0 0 1 0" result="dye"/>
        <feComposite in="dye" in2="m" operator="in"/></filter>`; }).join("");
    const defs = el("div", "abs", L.IF);
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute">${filt}</svg>`;
    const layers = CW.map((_, i) => { const d = el("div", "person", L.IF); d.style.filter = `url(#pkcw-${i})`; return d; });
    // swatch card (right column, clear of the tee)
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:830px;top:640px;width:176px;padding:20px 18px 14px;border-radius:24px;background:linear-gradient(180deg,rgba(255,251,247,.92),rgba(251,239,232,.9));box-shadow:var(--shadow);border:1px solid rgba(255,255,255,.8);";
    const all = [["Ivory", "#EFE8DC"], ...CW.map(([n, c]) => [n, `rgb(${c.map(v => Math.round(v * 255 * 1.05)).join(",")})`])];
    card.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted);margin-bottom:10px">COLOUR</div>` +
      all.map(([n, c]) => `<div class="sw" style="display:flex;align-items:center;gap:14px;height:62px">
        <span style="position:relative;width:46px;height:46px;flex:none">
          <i class="ring" style="position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--ink)"></i>
          <i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.45),rgba(255,255,255,0) 55%),${c};box-shadow:inset 0 -3px 6px rgba(42,11,20,.18),0 4px 10px rgba(110,26,49,.18)"></i></span>
        <span class="nm" style="font:600 23px var(--sans);letter-spacing:-.01em;color:var(--ink)">${n}</span></div>`).join("") +
      `<div class="dot" style="position:absolute;left:8px;top:0;width:10px;height:10px;box-shadow:none"></div>`;
    return { CW, layers, card, sw: [...card.querySelectorAll(".sw")], dot: card.querySelector(".dot") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const [hx, , , chin] = k.head;
    const top = chin + 8, bot = 1160, span = bot - top;
    const T = [0.12, 0.42, 0.72];          // each colourway starts washing in
    const W = 0.16, OUT = k.d - 0.24;      // wash duration, wash-out start
    let active = 0;
    s.layers.forEach((d, i) => {
      L.person(d);
      const a = ioCubic(clamp((lt - T[i]) / W));
      const covered = i < 2 && lt > T[i + 1] + W;      // fully under the next colour
      const last = i === 2;
      const o = last ? ioCubic(clamp((lt - OUT) / 0.2)) : 0;
      const on = a > 0 && !covered && o < 1;
      vis(d, on);
      if (!on) return;
      if (a >= 0.5) active = i + 1;
      const soft = 70;
      // wash in from the collar; the last colour washes out the same way, revealing ivory again
      const b = top - soft + (span + soft * 2) * a;
      const b2 = top - soft + (span + soft * 2) * o;
      const m = o > 0 ? `linear-gradient(180deg, transparent ${(b2 - soft).toFixed(0)}px, #000 ${(b2 + soft).toFixed(0)}px)`
        : `linear-gradient(180deg, #000 ${(b - soft).toFixed(0)}px, transparent ${(b + soft).toFixed(0)}px)`;
      // keep the neck skin out of the dye
      const neck = `radial-gradient(74px 42px at ${hx.toFixed(0)}px ${(chin + 16).toFixed(0)}px, transparent 68%, #000 100%)`;
      d.style.webkitMaskImage = `${m}, ${neck}`; d.style.maskImage = `${m}, ${neck}`;
      d.style.webkitMaskComposite = "source-in"; d.style.maskComposite = "intersect";
      d.style.clipPath = `inset(${top.toFixed(0)}px 0 ${(1920 - bot).toFixed(0)}px 0)`;
    });
    if (lt > OUT + 0.1) active = 0;
    // swatch card
    const ex = k.out(0.2, iCubic);
    const ca = spring(lt - 0.02, 0.74, 15);
    fx(s.card, clamp(ca * 2) * (1 - ex), (1 - clamp(ca * 1.4)) * 8 + ex * 8, `translate(${((1 - ca) * 120 + ex * 80).toFixed(1)}px,0)`);
    s.sw.forEach((r, i) => {
      const on = i === active;
      r.querySelector(".ring").style.opacity = on ? "1" : "0";
      r.querySelector(".ring").style.transform = `scale(${on ? 1 : 0.7})`;
      r.querySelector(".nm").style.color = on ? "var(--ink)" : "var(--faint)";
      const sa = oBack(clamp((lt - 0.06 - i * 0.04) / 0.22), 2);
      r.style.opacity = clamp(sa * 2).toFixed(3);
      r.style.transform = `translateX(${((1 - sa) * 30).toFixed(1)}px)`;
    });
    // ember dot slides to the active swatch
    const rowY = (i) => 20 + 30 + i * 62 + 31 - 5;
    let y = rowY(0);
    for (let i = 1; i < 4; i++) { const t0 = i <= 3 ? T[i - 1] + W * 0.5 : 0; y = lerp(y, rowY(i), oCubic(clamp((lt - t0) / 0.14))); }
    y = lerp(y, rowY(0), oCubic(clamp((lt - OUT - 0.1) / 0.14)));
    s.dot.style.transform = `translateY(${y.toFixed(1)}px)`;
  },
});
