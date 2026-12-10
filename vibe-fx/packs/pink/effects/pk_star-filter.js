// Star Filter: a cross-star lens filter: rotating 4- and 6-point glints flare on his sunglasses and wallet chain.
FX.def("pk_star-filter", {
  name: "Star Filter", cat: "camera",
  desc: "A cross-star lens filter turns on: warm 6-point and 4-point glints flare and twinkle on the sunglasses and the silver chain, their rays rotating as a cream filter ring beside him dials round, with a soft daylight bloom on the shot.",
  use: "Jewellery, eyewear, shine and 'main character' moments: whenever a detail deserves a little sparkle without glitter overload.",
  needs: ["head"],
  params: { label: "STAR × 6", sub: "CROSS FILTER · 45°" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.02, -18, -0.2], ["pv-shimmer", 0.12, -19], ["pv-tick2", 0.3, -24, -0.5], ["pv-chime", 0.42, -21, 0.3], ["pv-shimmer", 0.72, -22, -0.2], ["pv-reverse", 1.02, -24]],
  setup(L) {
    const P = this.params;
    // filter ring UI (left column): cream glass ring with ticks, an ember index mark
    const ui = el("div", "abs", L.OV);
    ui.style.cssText = "left:66px;top:1190px;width:220px;";
    let ticks = "";
    for (let i = 0; i < 60; i++) { const a = i * 6, long = i % 5 === 0;
      ticks += `<line x1="0" y1="${-86}" x2="0" y2="${long ? -72 : -78}" stroke="${long ? "#2A0B14" : "rgba(42,11,20,.35)"}" stroke-width="${long ? 2 : 1.2}" transform="rotate(${a})"/>`; }
    let star = "";
    for (let i = 0; i < 6; i++) star += `<path d="M0,0 L3,-4 L0,-38 L-3,-4Z" fill="#6E1A31" transform="rotate(${i * 60})"/>`;
    ui.innerHTML = `<svg width="200" height="200" viewBox="-100 -100 200 200" style="display:block;overflow:visible">
        <defs><radialGradient id="sf-g" r=".5"><stop offset=".7" stop-color="#FFF7F0" stop-opacity=".78"/><stop offset="1" stop-color="#FFF7F0" stop-opacity=".92"/></radialGradient></defs>
        <circle r="96" fill="url(#sf-g)" stroke="rgba(255,255,255,.9)" stroke-width="1.5" style="filter:drop-shadow(0 14px 22px rgba(110,26,49,.24))"/>
        <circle r="60" fill="none" stroke="rgba(42,11,20,.14)"/>
        <g class="dial">${ticks}</g>
        <g class="st">${star}<circle r="6" fill="#FFF7F0" stroke="#6E1A31" stroke-width="2"/></g>
        <path d="M0,-99 L-8,-112 L8,-112Z" fill="#FF5A1F"/>
      </svg>
      <div style="margin-top:22px;font:700 22px var(--mono);letter-spacing:.2em;color:var(--ink);white-space:nowrap">${P.label}</div>
      <div style="margin-top:6px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted);white-space:nowrap">${P.sub}</div>`;
    return { ui, dial: ui.querySelector(".dial"), st: ui.querySelector(".st") };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht, hw, hc] = k.head, g = L.cf;
    const ex = k.out(0.18, iCubic), ea = k.env(0.14, 0.18);
    // daylight bloom on the footage while the filter is on
    L.video({ filter: `brightness(${(1 + 0.04 * ea).toFixed(3)}) contrast(${(1 + 0.03 * ea).toFixed(3)}) saturate(${(1 + 0.04 * ea).toFixed(3)})` });
    const ey = ht + (hc - ht) * 0.56;
    // glints: [x, y, size, points, peak times, base rotation]
    const sx = (hx - 538) * 0.6;
    const G = [
      [hx - 40, ey - 12, 1.4, 6, [0.16, 0.78], 8],
      [hx + 56, ey - 4, 0.8, 4, [0.3, 0.92], 30],
      [652 + sx, 1132, 1.0, 6, [0.42, 0.86], 18],
      [690 + sx, 1208, 0.6, 4, [0.24, 0.62], 4],
      [612 + sx, 1188, 0.5, 4, [0.54, 0.98], 40],
    ];
    g.save();
    g.globalCompositeOperation = "lighter";
    G.forEach(([x, y, sz, n, pk, r0], gi) => {
      // twinkle: two soft peaks; nothing before the filter lands
      let a = 0; pk.forEach(p => { const d = (lt - p) / 0.2; a = Math.max(a, Math.exp(-d * d * 1.6)); });
      a = Math.max(a, 0.45 * clamp((lt - 0.08 - gi * 0.03) / 0.15)) * (1 - ex);
      if (a < 0.01) return;
      const rot = (r0 + lt * 32 * (gi % 2 ? -1 : 1)) * Math.PI / 180;
      const R = 210 * sz * (0.55 + 0.45 * a);
      g.save(); g.translate(x, y); g.rotate(rot);
      // core glow (champagne-white)
      const cg = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.32);
      cg.addColorStop(0, `rgba(255,252,244,${(0.95 * a).toFixed(3)})`); cg.addColorStop(0.25, `rgba(255,236,214,${(0.5 * a).toFixed(3)})`);
      cg.addColorStop(1, "rgba(255,220,200,0)");
      g.fillStyle = cg; g.beginPath(); g.arc(0, 0, R * 0.32, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2, L0 = R * (i % 2 && n === 6 ? 0.72 : 1);
        g.save(); g.rotate(ang);
        const rg = g.createLinearGradient(0, 0, L0, 0);
        rg.addColorStop(0, `rgba(255,250,240,${(0.9 * a).toFixed(3)})`); rg.addColorStop(0.35, `rgba(255,232,206,${(0.4 * a).toFixed(3)})`);
        rg.addColorStop(1, "rgba(255,220,200,0)");
        g.fillStyle = rg; g.beginPath(); g.moveTo(0, -3.2 * sz - 1); g.lineTo(L0, 0); g.lineTo(0, 3.2 * sz + 1); g.closePath(); g.fill();
        g.restore();
      }
      // faint secondary diffraction cross, offset 45°
      g.rotate(Math.PI / n);
      for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * Math.PI * 2);
        const rg = g.createLinearGradient(0, 0, R * 0.45, 0);
        rg.addColorStop(0, `rgba(255,240,225,${(0.35 * a).toFixed(3)})`); rg.addColorStop(1, "rgba(255,220,200,0)");
        g.fillStyle = rg; g.beginPath(); g.moveTo(0, -1.4); g.lineTo(R * 0.45, 0); g.lineTo(0, 1.4); g.fill(); g.restore(); }
      g.restore();
    });
    g.restore();
    // filter ring UI: slides in, dial and star rotate with the glints
    const ui = k.inn(0.3, oExpo);
    fx(s.ui, Math.min(1, ui * 1.5) * (1 - ex), (1 - ui) * 6 + ex * 5, `translateX(${((1 - ui) * -50 - ex * 30).toFixed(1)}px)`);
    const turn = lerp(-60, 0, oCubic(clamp(lt / 0.4))) + lt * 32;
    s.dial.setAttribute("transform", `rotate(${turn.toFixed(2)})`);
    s.st.setAttribute("transform", `rotate(${(8 + lt * 32).toFixed(2)})`);
  },
});
