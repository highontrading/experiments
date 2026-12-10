// KPI Tile: a dark-glass metric tile rises in, the number counts up, a sparkline draws itself and an ember delta lands.
FX.def("kpi-tile", {
  name: "KPI Tile", cat: "data",
  desc: "A dark-glass KPI tile rises over the floor: a big serif metric counts up to 2.41M while a sparkline draws across the week, ending on a pulsing ember point and a +248% delta chip.",
  use: "Results, growth and proof moments: any time a single number is the point.",
  needs: [],
  params: { label: "REEL VIEWS", value: 2.41, unit: "M", delta: "+248%" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-riser", 0.12, -24], ["pv-tick", 0.3, -22], ["pv-tick2", 0.45, -22], ["pv-chime", 0.74, -15], ["pv-pop", 0.78, -18, 0.2]],
  setup(L) {
    const P = this.params;
    const tile = el("div", "abs glass", L.OV);
    tile.style.cssText += ";left:150px;top:1104px;width:780px;height:452px;background:rgba(14,14,16,.62);overflow:hidden;";
    tile.innerHTML = `
      <div style="position:absolute;left:40px;right:40px;top:34px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:500 22px var(--mono);letter-spacing:.2em;color:var(--ivory);display:flex;align-items:center;gap:12px">
          <span style="width:8px;height:8px;border-radius:50%;background:var(--ivory)"></span>${P.label}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">LAST 7 DAYS</div></div>
      <div class="num serif" style="position:absolute;left:34px;top:72px;font-size:190px;line-height:1;color:var(--ivory);letter-spacing:-.02em;white-space:nowrap"></div>
      <div class="chip" style="position:absolute;right:40px;top:150px;display:flex;align-items:center;gap:10px;padding:12px 22px 12px 18px;border-radius:999px;background:rgba(255,90,31,.14);border:1px solid rgba(255,90,31,.45);font:600 32px var(--sans);color:var(--ember);transform-origin:100% 50%">
        <svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 3 L19 12 H14 V19 H8 V12 H3 Z" fill="#FF5A1F"/></svg>${P.delta.replace("+", "")}</div>
      <svg class="sp" width="700" height="130" viewBox="0 0 700 130" style="position:absolute;left:40px;top:272px;overflow:visible">
        <defs><linearGradient id="kpi-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2EDE3" stop-opacity=".26"/><stop offset="1" stop-color="#F2EDE3" stop-opacity="0"/></linearGradient>
          <clipPath id="kpi-c"><rect class="cr" x="0" y="-20" width="0" height="170"/></clipPath></defs>
        <g stroke="rgba(242,237,227,.10)" stroke-width="1">${[0, 1, 2].map(i => `<line x1="0" x2="700" y1="${10 + i * 55}" y2="${10 + i * 55}"/>`).join("")}</g>
        <path class="ar" clip-path="url(#kpi-c)" fill="url(#kpi-g)"/>
        <path class="ln" fill="none" stroke="#F2EDE3" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle class="rg" r="10" fill="none" stroke="#FF5A1F" stroke-width="2"/>
        <circle class="dt" r="8" fill="#FF5A1F"/></svg>
      <div style="position:absolute;left:40px;width:700px;top:410px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint)">
        ${["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map(d => `<span>${d}</span>`).join("")}</div>`;
    // data: a deterministic climbing week (14 points)
    const r = rng(4242), N = 14, pts = [];
    for (let i = 0; i < N; i++) { const t = i / (N - 1); const v = 0.08 + 0.78 * Math.pow(t, 1.9) + (r() - 0.5) * 0.12 * (1 - t * 0.6);
      pts.push([t * 700, 120 - clamp(v, 0.02, 0.98) * 110]); }
    pts[N - 1][1] = 120 - 0.97 * 110;
    // Catmull-Rom -> cubic bezier
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < N - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(N - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`; }
    const q = (sel) => tile.querySelector(sel);
    const ln = q(".ln"); ln.setAttribute("d", d);
    q(".ar").setAttribute("d", d + " L700 130 L0 130 Z");
    return { tile, P, num: q(".num"), chip: q(".chip"), ln, cr: q(".cr"), dt: q(".dt"), rg: q(".rg"), len: null };
  },
  frame(k, L, s) {
    const P = s.P;
    if (s.len === null) s.len = s.ln.getTotalLength();   // geometry cache only (not animation state)
    const ti = k.inn(0.34, oExpo), to = k.out(0.2, iCubic);
    fx(s.tile, Math.min(clamp(ti * 1.5), 1 - to), (1 - clamp(ti * 1.3)) * 10 + to * 10,
      `translateY(${((1 - ti) * 150 + to * 70).toFixed(1)}px) scale(${(0.94 + 0.06 * ti - 0.03 * to).toFixed(4)})`);
    // count up
    const cp = oQuart(clamp((k.lt - 0.12) / 0.62));
    txt(s.num, `${(P.value * cp).toFixed(2)}${P.unit}`);
    // sparkline draws in step with the count
    const dp = ioCubic(clamp((k.lt - 0.14) / 0.6));
    s.ln.style.strokeDasharray = `${s.len.toFixed(1)} ${s.len.toFixed(1)}`;
    s.ln.style.strokeDashoffset = ((1 - dp) * s.len).toFixed(1);
    const pt = s.ln.getPointAtLength(Math.max(0.01, dp * s.len));
    s.cr.setAttribute("width", pt.x.toFixed(1));
    s.dt.setAttribute("cx", pt.x.toFixed(1)); s.dt.setAttribute("cy", pt.y.toFixed(1));
    const dl = spring(k.lt - 0.74, 0.5, 18);
    s.dt.setAttribute("r", (dp < 0.999 ? 6 : 6 + 3 * dl).toFixed(2));
    s.dt.style.opacity = clamp(dp * 8).toFixed(3);
    // landing ring
    const rp = clamp((k.lt - 0.74) / 0.42);
    s.rg.setAttribute("cx", pt.x.toFixed(1)); s.rg.setAttribute("cy", pt.y.toFixed(1));
    s.rg.setAttribute("r", (9 + oExpo(rp) * 30).toFixed(2));
    s.rg.style.opacity = (rp > 0 && rp < 1 ? (1 - rp) * 0.9 : 0).toFixed(3);
    // delta chip
    const cs = spring(k.lt - 0.76, 0.55, 17);
    fx(s.chip, clamp(cs * 2), 0, `translateX(${((1 - clamp(cs)) * 20).toFixed(1)}px) scale(${Math.max(0, 0.7 + 0.3 * cs).toFixed(4)})`);
  },
});
