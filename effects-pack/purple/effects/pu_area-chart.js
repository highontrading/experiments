// Area Chart: a pearl area curve rises out of the floor line behind him, a scrubber reads it left to right
// and lands on a saffron peak with the growth figure.
FX.def("pu_area-chart", {
  name: "Area Chart", cat: "data",
  desc: "A luminous pearl area chart swells up from the baseline behind him on the backdrop, a scrubber sweeps along the curve counting the total, and the peak lands on a saffron point with the growth figure.",
  use: "Growth, results and 'look at the numbers' beats: reach, revenue, followers or any trend that goes up.",
  needs: ["cut"],
  params: { metric: "Reach · 12 months", total: 1.24, unit: "M", growth: "+212%" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -20], ["pv-swipe", 0.04, -18], ["pv-tick", 0.4, -24], ["pv-tick2", 0.55, -24], ["pv-tick", 0.7, -24], ["pv-pop2", 0.8, -15, 0.5], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const head = el("div", "abs", L.OV);
    head.style.cssText = "left:72px;top:396px;white-space:nowrap;";
    head.innerHTML = `<div class="label" style="color:var(--bone);font-size:21px">Reach · 12 months</div>
      <div class="n serif" style="font-size:136px;line-height:1;margin-top:8px;color:var(--ivory);letter-spacing:-.02em;font-variant-numeric:tabular-nums">0.00<span style="font-style:italic">M</span></div>`;
    const chip = el("div", "abs", L.OV);
    chip.style.cssText = "left:0;top:0;white-space:nowrap;padding:14px 22px;border-radius:999px;background:rgba(13,10,28,.62);border:1px solid var(--hair);" +
      "backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:12px;";
    chip.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 15 L11 6 L18 15" fill="none" stroke="#FFB547" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span style="font:700 36px var(--sans);letter-spacing:-.01em;color:var(--ivory)">+212%</span>`;
    return { head, n: head.querySelector(".n"), chip };
  },
  frame(k, L, s) {
    L.cut(true);
    const c = L.cb, lt = k.lt;
    const X0 = 96, X1 = 960, B = 1440, TOP = 770, HH = B - TOP;
    const V = [0.10, 0.17, 0.14, 0.25, 0.31, 0.27, 0.41, 0.49, 0.45, 0.63, 0.75, 0.93];
    const P = [0.08, 0.11, 0.13, 0.12, 0.17, 0.19, 0.22, 0.2, 0.25, 0.29, 0.31, 0.35];
    const ex = k.out(0.22, iCubic);
    const n = V.length;
    const xs = V.map((_, i) => lerp(X0, X1, i / (n - 1)));
    const rise = (i) => spring(lt - 0.03 - i * 0.026, 0.68, 13) * (1 - ex);
    const ys = V.map((v, i) => B - v * HH * rise(i));
    const ps = P.map((v, i) => B - v * HH * rise(i) );
    const env = Math.min(k.inn(0.12), 1 - ex);
    const path = (Y) => { c.beginPath(); c.moveTo(xs[0], Y[0]);
      for (let i = 0; i < n - 1; i++) { const p0 = [xs[Math.max(0, i - 1)], Y[Math.max(0, i - 1)]], p1 = [xs[i], Y[i]], p2 = [xs[i + 1], Y[i + 1]], p3 = [xs[Math.min(n - 1, i + 2)], Y[Math.min(n - 1, i + 2)]];
        c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } };
    c.save();
    c.globalAlpha = env;
    // grid
    c.lineWidth = 1.5;
    for (let g = 0; g <= 4; g++) { const y = B - g * HH / 4; const gp = oCubic(clamp((lt - g * 0.03) / 0.3));
      c.strokeStyle = g ? "rgba(245,241,250,.13)" : "rgba(245,241,250,.42)";
      c.beginPath(); c.moveTo(X0 - 24, y); c.lineTo(lerp(X0 - 24, X1 + 40, gp), y); c.stroke(); }
    c.font = "500 20px Mono"; c.fillStyle = "rgba(245,241,250,.55)"; c.textBaseline = "top";
    ["JAN", "MAR", "MAY", "JUL", "SEP", "NOV"].forEach((m, i) => { c.textAlign = "center"; c.fillText(m, xs[i * 2], B + 16); });
    // last year, dashed lilac
    path(ps); c.setLineDash([3, 10]); c.lineCap = "round"; c.strokeStyle = "rgba(185,168,242,.7)"; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
    // area
    path(ys); c.lineTo(X1, B); c.lineTo(X0, B); c.closePath();
    const gr = c.createLinearGradient(0, TOP, 0, B);
    gr.addColorStop(0, "rgba(245,241,250,.46)"); gr.addColorStop(0.45, "rgba(185,168,242,.24)"); gr.addColorStop(1, "rgba(110,91,214,.02)");
    c.fillStyle = gr; c.fill();
    // line with a soft glow
    path(ys); c.strokeStyle = "#F5F1FA"; c.lineWidth = 5; c.lineJoin = "round";
    c.shadowColor = "rgba(245,241,250,.55)"; c.shadowBlur = 22; c.stroke(); c.shadowBlur = 0;
    // scrubber
    const sc = ioCubic(clamp((lt - 0.3) / 0.48));
    const fi = sc * (n - 1), i0 = Math.min(n - 2, Math.floor(fi)), fr = fi - i0;
    const sx = lerp(xs[i0], xs[i0 + 1], fr), sy = lerp(ys[i0], ys[i0 + 1], fr);
    const so = clamp((lt - 0.26) / 0.1) * (1 - ex);
    if (so > 0) {
      c.globalAlpha = env * so;
      const lg = c.createLinearGradient(0, sy, 0, B); lg.addColorStop(0, "rgba(245,241,250,.75)"); lg.addColorStop(1, "rgba(245,241,250,0)");
      c.strokeStyle = lg; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, B); c.stroke();
      const peak = sc > 0.995;
      c.fillStyle = peak ? "#FFB547" : "#F5F1FA"; c.shadowColor = peak ? "rgba(255,181,71,.8)" : "rgba(245,241,250,.6)"; c.shadowBlur = 24;
      c.beginPath(); c.arc(sx, sy, 11, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = "rgba(13,10,28,.7)"; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, 11, 0, Math.PI * 2); c.stroke();
      if (peak) { const rp = clamp((lt - 0.78) / 0.4); c.globalAlpha = env * (1 - rp) * 0.9; c.strokeStyle = "#FFB547"; c.lineWidth = 2.5;
        c.beginPath(); c.arc(sx, sy, 11 + oExpo(rp) * 46, 0, Math.PI * 2); c.stroke(); }
    }
    c.restore();
    // header number follows the scrubber
    const ha = k.env(0.24, 0.18, oExpo);
    const val = 1.24 * lerp(0.08, 1, sc) * clamp(lt / 0.3);
    s.n.innerHTML = `${val.toFixed(2)}<span style="font-style:italic">M</span>`;
    fx(s.head, ha, (1 - ha) * 6, `translateY(${((1 - k.inn(0.36, oExpo)) * 30).toFixed(1)}px)`);
    // growth chip at the peak
    const cp = spring(lt - 0.8, 0.62, 16);
    fx(s.chip, Math.min(clamp(cp * 2), 1 - k.out(0.16)), 0,
      `translate(${(xs[n - 1] - 218).toFixed(1)}px,${(ys[n - 1] - 112 - (1 - cp) * 22).toFixed(1)}px) scale(${(0.82 + 0.18 * cp).toFixed(3)})`);
    s.chip.style.transformOrigin = "100% 100%";
  },
});
