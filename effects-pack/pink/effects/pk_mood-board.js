// Mood Board: prints, fabric swatches, paint chips and a handwritten note fly in from both sides and pin themselves
// to the blush wall around him, sway gently, then drop away.
FX.def("pk_mood-board", {
  name: "Mood Board", cat: "decor",
  desc: "A designer's mood board assembles around him on the blush wall: instant prints of the shot, a pinked claret velvet swatch, champagne satin, cream boucle, a column of paint chips, a bordeaux colour card and a handwritten note fly in from both sides, land with soft claret shadows and are pinned in place with gold pins and one ember pin, then fall away.",
  use: "Creative process, inspiration, 'the vision' and season-direction beats; collections, styling and brand-world intros.",
  needs: [],
  params: { note1: "soft tailoring,", note2: "one ember accent", card: "Bordeaux|19-1725 TCX" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18, -0.5], ["paper", 0.08, -20, -0.6], ["paper", 0.14, -20, 0.6], ["pv-tick", 0.26, -24, -0.6], ["pv-tick2", 0.32, -24, 0.6], ["paper", 0.3, -22, -0.5], ["pv-tick", 0.42, -24, -0.6], ["pv-tick2", 0.5, -24, 0.6], ["pv-pop", 0.6, -20, -0.5], ["pv-shimmer", 0.7, -24], ["pv-whoosh", 1.3, -22]],
  setup(L) {
    const P = this.params;
    const [cn, cc] = P.card.split("|");
    const fib = `<svg width="100%" height="100%" style="position:absolute;inset:0;opacity:.3;mix-blend-mode:multiply"><filter id="mb-f"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .45  0 0 0 0 .42  0 0 0 .3 0"/></filter><rect width="100%" height="100%" filter="url(#mb-f)"/></svg>`;
    const photo = (w, h, cls) => `<div style="position:absolute;inset:0;background:#FFF9F3;border-radius:3px">${fib}
      <div style="position:absolute;left:12px;top:12px;right:12px;bottom:${h > 230 ? 46 : 38}px;overflow:hidden;background:#E6A3AC"><div class="${cls}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>
      <div style="position:absolute;inset:0;box-shadow:inset 0 0 0 1px rgba(42,11,20,.12)"></div></div></div>`;
    const tape = (x, y, r, w = 92) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:30px;transform:rotate(${r}deg);background:rgba(248,218,221,.78);box-shadow:0 2px 4px rgba(110,26,49,.12);clip-path:polygon(0 8%,4% 0,8% 10%,12% 0,100% 0,96% 12%,100% 24%,96% 40%,100% 60%,96% 78%,100% 100%,0 100%,4% 84%,0 66%,4% 48%,0 30%)"></div>`;
    const zig = (n) => { const pts = []; const f = (a, b, c, d) => { for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2 ? 3 : 0; pts.push(`${lerp(a, c, u) + (b === d ? 0 : o)}% ${lerp(b, d, u) + (b === d ? o : 0)}%`); } };
      f(0, 0, 100, 0); f(100, 0, 100, 100); f(100, 100, 0, 100); f(0, 100, 0, 0); return `polygon(${pts.join(",")})`; };
    const items = [
      { x: 70, y: 402, w: 206, h: 256, r: -5, side: -1, pin: null,
        html: photo(206, 256, "ph1") + tape(56, -14, -4) + `<div style="position:absolute;left:16px;bottom:10px;font:400 30px/1 Hand;color:var(--ink)">look 09</div>` },
      { x: 92, y: 708, w: 182, h: 182, r: 6, side: -1, pin: [91, 18, "gold"],
        html: `<div style="position:absolute;inset:0;clip-path:${zig(28)};background:radial-gradient(130% 100% at 30% 20%,#A33352 0%,#7A1F38 45%,#4A0E20 100%)">
          <div style="position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(115deg,rgba(255,255,255,.12) 0 2px,rgba(0,0,0,0) 2px 5px)"></div>
          <div style="position:absolute;inset:0;background:linear-gradient(140deg,rgba(255,220,230,.28),rgba(255,255,255,0) 45%)"></div></div>
          <div style="position:absolute;left:14px;bottom:14px;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(255,247,240,.8)">VELVET</div>` },
      { x: 80, y: 950, w: 160, h: 336, r: -3, side: -1, pin: [30, 12, "pearl"],
        html: `<div style="position:absolute;inset:0;background:#FFF9F3;border-radius:4px;padding:12px">${fib}
          ${[["#F8DADD", "Blush"], ["#E6A3AC", "Rosé"], ["#C9707F", "Petal"], ["#6E1A31", "Wine"]].map(([c, n]) => `<div style="position:relative;height:64px;margin-bottom:12px;background:${c};border-radius:2px"><span style="position:absolute;left:8px;bottom:-1px;transform:translateY(100%);"></span></div>`).join("")}
          </div>
          ${[["Blush"], ["Rosé"], ["Petal"], ["Wine"]].map(([n], i) => `<div style="position:absolute;right:14px;top:${18 + i * 76}px;font:500 20px var(--mono);letter-spacing:.1em;color:${i === 3 ? "rgba(255,247,240,.85)" : "rgba(42,11,20,.62)"}">${n}</div>`).join("")}` },
      { x: 66, y: 1330, w: 230, h: 160, r: 4, side: -1, pin: [115, 16, "ember"],
        html: `<div style="position:absolute;inset:0;background:linear-gradient(175deg,#FFFBF6,#F7EADF);border-radius:3px">${fib}
          ${[44, 80, 116].map(y => `<div style="position:absolute;left:16px;right:16px;top:${y}px;height:1px;background:rgba(201,112,127,.3)"></div>`).join("")}
          <div style="position:absolute;left:20px;top:26px;font:400 40px/36px Hand;color:var(--ink);transform:rotate(-2deg)">${P.note1}<br><span style="color:var(--wine)">${P.note2}</span></div></div>` },
      { x: 836, y: 410, w: 172, h: 234, r: 5, side: 1, pin: [86, 16, "gold"],
        html: `<div style="position:absolute;inset:0;background:#FFF9F3;border-radius:4px;overflow:hidden">${fib}
          <div style="position:absolute;left:0;right:0;top:0;height:150px;background:linear-gradient(160deg,#7A1F38,#5A132A)"></div>
          <div style="position:absolute;left:14px;top:164px;font:700 21px var(--sans);color:var(--ink)">${cn}</div>
          <div style="position:absolute;left:14px;top:196px;font:500 20px var(--mono);letter-spacing:.06em;color:var(--muted)">${cc}</div></div>` },
      { x: 846, y: 694, w: 158, h: 200, r: -6, side: 1, pin: [79, 16, "pearl"],
        html: `<div style="position:absolute;inset:0;clip-path:${zig(22)};background:linear-gradient(115deg,#B8894A 0%,#E9CB92 22%,#FFF1D6 34%,#D9B272 48%,#A57C43 64%,#EED7A6 80%,#B8894A 100%)"></div>
          <div style="position:absolute;left:14px;bottom:14px;font:500 20px var(--mono);letter-spacing:.16em;color:rgba(74,14,32,.75)">SATIN</div>` },
      { x: 838, y: 940, w: 168, h: 214, r: -4, side: 1, pin: null,
        html: photo(168, 214, "ph2") + tape(40, -14, 5, 86) },
      { x: 852, y: 1220, w: 152, h: 152, r: 5, side: 1, pin: [76, 14, "gold"],
        html: `<div style="position:absolute;inset:0;border-radius:6px;background:#F3E4DC;background-image:radial-gradient(circle at 30% 30%,rgba(255,255,255,.9) 0 3px,transparent 4px),radial-gradient(circle at 70% 65%,rgba(201,160,140,.45) 0 4px,transparent 5px);background-size:14px 14px,18px 18px;box-shadow:inset 0 0 18px rgba(150,100,80,.2)"></div>
          <div style="position:absolute;left:12px;bottom:10px;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(42,11,20,.6)">BOUCLÉ</div>` },
    ];
    const pinCols = { gold: "radial-gradient(circle at 35% 30%,#FFF1D6,#E2C18A 45%,#8F6A36)", pearl: "radial-gradient(circle at 35% 30%,#FFFFFF,#F3E4DC 50%,#C9AFA6)", ember: "radial-gradient(circle at 35% 30%,#FFB08A,#FF5A1F 55%,#B8360A)" };
    const els = items.map((it, i) => {
      const w = el("div", "abs", L.OV);
      w.style.cssText = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px;transform-origin:50% 12%;`;
      const sh = el("div", "abs", w);
      sh.style.cssText = "left:6px;right:6px;top:10px;bottom:-6px;border-radius:6px;background:rgba(110,26,49,.42);";
      const body = el("div", "abs", w); body.style.cssText = "inset:0;"; body.innerHTML = it.html;
      let pin = null;
      if (it.pin) { pin = el("div", "abs", w);
        pin.style.cssText = `left:${it.pin[0] - 13}px;top:${it.pin[1] - 13}px;width:26px;height:26px;border-radius:50%;background:${pinCols[it.pin[2]]};box-shadow:3px 6px 6px rgba(110,26,49,.35);`; }
      return { it, w, sh, pin, ph: w.querySelector(".ph1") || w.querySelector(".ph2"), crop: w.querySelector(".ph1") ? 1 : w.querySelector(".ph2") ? 2 : 0 };
    });
    // photo crops: ph1 = head and shoulders, ph2 = sunglasses detail
    els.forEach(e => { if (e.crop === 1) { const sc = 182 / 520; e.ph.style.transform = `scale(${sc}) translate(${-280}px,${-300}px)`; }
      if (e.crop === 2) { const sc = 144 / 230; e.ph.style.transform = `scale(${sc}) translate(${-455}px,${-330}px)`; } });
    return { els };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    s.els.forEach((e, i) => {
      if (e.ph) L.frameEl(e.ph);
      const order = [0, 4, 1, 5, 2, 6, 3, 7].indexOf(i);
      const t0 = 0.02 + order * 0.055, a = lt - t0;
      const sp = spring(a, 0.66, 13);
      const dir = e.it.side;
      const tx = (1 - sp) * dir * 420, ty = (1 - sp) * (60 + order * 10);
      const rot = e.it.r + (1 - sp) * dir * 24 + Math.sin(lt * 2.4 + i) * 0.8 * clamp(a / 0.4);
      const air = clamp(1 - sp, 0, 1);
      // exit: unpinned, they drop with gravity, staggered
      const xo = clamp((lt - (D - 0.28) - ((i * 5) % 8) * 0.008) / 0.18), fall = iCubic(xo);
      const fy = fall * 700, fr = fall * dir * 22;
      const sc = 1 + air * 0.14;
      fx(e.w, (a < 0 ? 0 : clamp(a / 0.06)) * (1 - clamp((xo - 0.4) / 0.6)), air * 4 + fall * 3,
        `translate(${(tx + fall * dir * 40).toFixed(1)}px,${(ty + fy).toFixed(1)}px) rotate(${(rot + fr).toFixed(2)}deg) scale(${sc.toFixed(4)})`);
      e.sh.style.transform = `translate(${(6 + 26 * air).toFixed(1)}px,${(10 + 40 * air).toFixed(1)}px)`;
      e.sh.style.filter = `blur(${(14 + 24 * air).toFixed(1)}px)`;
      e.sh.style.opacity = (0.75 - 0.35 * air).toFixed(3);
      if (e.pin) { const pp = oBack(clamp((a - 0.22) / 0.16), 2.6);
        e.pin.style.transform = `scale(${Math.max(0, pp).toFixed(3)})`; e.pin.style.opacity = clamp(pp * 3).toFixed(3); }
    });
  },
});
