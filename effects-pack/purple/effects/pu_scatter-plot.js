// Scatter Plot: a large chart is drawn on the backdrop behind him; points fly in and land, then a saffron trend line fits through them.
FX.def("pu_scatter-plot", {
  name: "Scatter Plot", cat: "data",
  desc: "Axes draw themselves across the backdrop behind him, forty-odd pearl data points fly in and settle, then a saffron regression line with a confidence band fits through them as the R² counts up.",
  use: "Any 'the more X, the more Y' or correlation claim: growth, effort vs results, before/after trends.",
  needs: ["cut"],
  params: { xLabel: "Hours practised", yLabel: "Style", r2: 0.91 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.2], ["pv-pop", 0.12, -22, -0.4], ["pv-pop2", 0.2, -22, 0.1], ["pv-pop3", 0.28, -22, 0.4], ["pv-tick2", 0.36, -24, 0],
    ["pv-riser", 0.42, -24, 0], ["pv-glow", 0.62, -18, 0.3], ["pv-reverse", 1.0, -22, 0]],
  setup(L) {
    const ox = 104, oy = 1452, X1 = 986, Y1 = 830;
    const r = rng(505), pts = [];
    const n = 52;
    for (let i = 0; i < n; i++) {
      const u = (i + r() * 0.9) / n;                         // 0..1 along x
      const v = clamp(0.1 + 0.78 * u + (r() - 0.5) * 0.3 * (1 - 0.3 * u), 0.03, 0.97);
      pts.push({ u, v, ring: r() < 0.28, big: r() < 0.12, sx: r(), sy: r(), d: r() });
    }
    // least squares fit
    let su = 0, sv = 0, suu = 0, suv = 0, svv = 0;
    pts.forEach(p => { su += p.u; sv += p.v; suu += p.u * p.u; suv += p.u * p.v; svv += p.v * p.v; });
    const b = (n * suv - su * sv) / (n * suu - su * su), a = (sv - b * su) / n;
    const rr = (n * suv - su * sv) / Math.sqrt((n * suu - su * su) * (n * svv - sv * sv));
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:100px;top:612px;";
    lab.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.22em;color:rgba(245,241,250,.62)">R² · LINEAR FIT</div>
      <div class="v" style="font:400 96px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;margin-top:8px"></div>`;
    const xl = el("div", "abs", L.IB);
    xl.style.cssText = `left:${ox + 20}px;top:${oy + 22}px;width:420px;text-align:left;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.7);white-space:nowrap`;
    xl.innerHTML = "HOURS PRACTISED &nbsp;→";
    const yl = el("div", "abs", L.IB);
    yl.style.cssText = `left:${ox - 52}px;top:${Y1 + 200}px;transform-origin:0 0;transform:rotate(-90deg);font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.7);white-space:nowrap`;
    yl.innerHTML = "STYLE &nbsp;→";
    return { ox, oy, X1, Y1, pts, a, b, r2: rr * rr, lab, val: lab.querySelector(".v"), xl, yl };
  },
  frame(k, L, s) {
    L.cut(true);
    const c = L.cb, cf = L.cf, { ox, oy, X1, Y1 } = s;
    const out = clamp((k.t - (k.t1 - 0.22)) / 0.22);
    const P = (u, v) => [ox + 40 + u * (X1 - ox - 70), oy - 30 - v * (oy - Y1 - 60)];
    c.save();
    // axes + grid
    const ax = oExpo(clamp(k.lt / 0.32)) * (1 - iCubic(out));
    if (ax > 0.002) {
      c.strokeStyle = `rgba(185,168,242,${0.16 * ax})`; c.lineWidth = 1;
      for (let i = 1; i <= 4; i++) { const y = oy - i * (oy - Y1) / 4.4; c.beginPath(); c.moveTo(ox, y); c.lineTo(ox + (X1 - ox) * ax, y); c.stroke(); }
      for (let i = 1; i <= 5; i++) { const x = ox + i * (X1 - ox) / 5.4; c.beginPath(); c.moveTo(x, oy); c.lineTo(x, oy - (oy - Y1) * ax); c.stroke(); }
      c.strokeStyle = `rgba(245,241,250,${0.78 * ax})`; c.lineWidth = 2.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(ox, oy - (oy - Y1) * ax); c.lineTo(ox, oy); c.lineTo(ox + (X1 - ox) * ax, oy); c.stroke();
      c.fillStyle = `rgba(245,241,250,${0.78 * ax})`;
      for (let i = 1; i <= 5; i++) { const x = ox + i * (X1 - ox) / 5.4; c.fillRect(x - 1, oy, 2, 12); }
      for (let i = 1; i <= 4; i++) { const y = oy - i * (oy - Y1) / 4.4; c.fillRect(ox - 12, y - 1, 12, 2); }
    }
    fx(s.xl, ax, 0, ""); fx(s.yl, ax, 0, "rotate(-90deg)");
    // confidence band + trend line
    const tl = ioCubic(clamp((k.lt - 0.44) / 0.32)) * (1 - iCubic(clamp(out * 1.4)));
    const lineY = (u) => s.a + s.b * u;
    if (tl > 0.002) {
      const u1 = -0.02 + 1.04 * tl;
      c.beginPath();
      const W0 = 0.1, W1 = 0.05;
      for (let i = 0; i <= 20; i++) { const u = -0.02 + (u1 + 0.02) * i / 20, w = lerp(W0, W1, Math.abs(u - 0.5) < 0.5 ? 1 - Math.abs(u - 0.5) * 2 : 0); const [x, y] = P(u, lineY(u) + w); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      for (let i = 20; i >= 0; i--) { const u = -0.02 + (u1 + 0.02) * i / 20, w = lerp(W0, W1, Math.abs(u - 0.5) < 0.5 ? 1 - Math.abs(u - 0.5) * 2 : 0); const [x, y] = P(u, lineY(u) - w); c.lineTo(x, y); }
      c.closePath(); c.fillStyle = `rgba(185,168,242,${0.22 * tl})`; c.fill();
    }
    c.restore();
    // points and fit sit IN FRONT of him (axes stay on the backdrop) so the trend reads across his body
    const C0 = c; { const c = cf; c.save();
    const pr = (p, i) => spring(k.lt - 0.06 - p.u * 0.26 - p.d * 0.08, 0.6, 16);
    s.pts.forEach((p, i) => {
      let q = pr(p, i);
      if (q <= 0.001) return;
      const [tx, ty] = P(p.u, p.v);
      // fly in from a scattered start, falling away on exit
      const sx = lerp(-80, 1160, p.sx), sy = lerp(300, 1700, p.sy);
      const ex = iCubic(clamp(out * 1.5 - p.d * 0.5));
      const x = lerp(sx, tx, q), y = lerp(sy, ty, q) + ex * 60;
      const a = clamp(q * 2) * (1 - ex);
      if (a <= 0.003) return;
      const rad = (p.big ? 12.5 : 8.5) * (1 + (1 - clamp(q)) * 1.4);
      c.shadowColor = "rgba(8,4,28,.55)"; c.shadowBlur = 14; c.shadowOffsetY = 6;
      if (p.ring) { c.strokeStyle = `rgba(185,168,242,${a})`; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, rad, 0, 7); c.stroke(); }
      else { c.fillStyle = `rgba(245,241,250,${a})`; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); }
      c.shadowColor = "transparent";
      // residual hairline once the fit passes this point
      if (tl > 0 && -0.02 + 1.04 * tl > p.u && !p.ring) {
        const [lx, ly] = P(p.u, lineY(p.u));
        c.strokeStyle = `rgba(245,241,250,${0.28 * a * tl})`; c.lineWidth = 1; c.setLineDash([3, 4]);
        c.beginPath(); c.moveTo(x, y + (ly > y ? rad : -rad)); c.lineTo(lx, ly); c.stroke(); c.setLineDash([]);
      }
    });
    c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
    if (tl > 0.002) {
      const u1 = -0.02 + 1.04 * tl;
      const [x0, y0] = P(-0.02, lineY(-0.02)), [x1, y1] = P(u1, lineY(u1));
      c.lineCap = "round";
      c.strokeStyle = `rgba(255,181,71,${0.35 * tl})`; c.lineWidth = 14; c.filter = "blur(8px)";
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.filter = "none";
      c.strokeStyle = `rgba(255,181,71,${tl})`; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.fillStyle = `rgba(255,224,170,${tl})`; c.beginPath(); c.arc(x1, y1, 7, 0, 7); c.fill();
    }
    c.restore(); }
    // R² readout
    const la = k.env(0.3, 0.2, oExpo, iCubic);
    fx(s.lab, la, (1 - la) * 8, `translateY(${((1 - la) * 24).toFixed(1)}px)`);
    const cnt = oCubic(clamp((k.lt - 0.44) / 0.4));
    txt(s.val, (s.r2 * cnt).toFixed(2));
  },
});
