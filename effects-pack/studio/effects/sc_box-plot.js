// Box Plot: four box-and-whisker plots build on a light glass card beside him: each median line appears, the box
// springs open from it, whiskers extend to their caps and outliers pop; one plot has the copper median with a value tag.
FX.def("sc_box-plot", {
  name: "Box Plot", cat: "data",
  desc: "Four box-and-whisker plots build on a light glass card beside him: each median line lands, the box springs open from it, the whiskers extend out to their caps and outliers pop in, one plot carrying a copper median with its value.",
  use: "Show spread and consistency (watch time per format, prices, times, scores) in a way that looks considered and expert.",
  needs: [],
  params: { label: "Watch time · s", plots: [["Hook", 8, 16, 22, 30, 41, [49]], ["Story", 12, 22, 29, 36, 47, []], ["Demo", 20, 33, 41, 47, 56, [9]], ["CTA", 6, 11, 15, 21, 28, [37]]], hi: 2 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-swipe", 0.14, -23, -0.4], ["pv-tick", 0.22, -21, -0.4], ["pv-tick", 0.3, -21, -0.4], ["pv-pop3", 0.38, -19, -0.4], ["pv-tick", 0.46, -21, -0.4], ["pv-pop2", 0.62, -18, -0.4], ["pv-whip", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params, PX = 96, PY0 = 200, PH = 300, VMAX = 60;
    const w = el("div", "abs glass", L.OV);
    w.style.cssText += "left:58px;top:418px;width:410px;height:566px;border-radius:30px;";
    const yv = (v) => PY0 + PH * (1 - v / VMAX);
    let grid = "";
    [0, 20, 40, 60].forEach(v => { grid += `<line x1="70" x2="384" y1="${yv(v)}" y2="${yv(v)}" stroke="rgba(18,24,32,${v ? .09 : .25})" stroke-width="${v ? 1 : 1.5}" class="gl"/>
      <text x="58" y="${yv(v) + 7}" text-anchor="end" font-family="Mono" font-size="20" fill="rgba(18,24,32,.6)">${v}</text>`; });
    let plots = "";
    P.plots.forEach((p, i) => {
      const cx = PX + 16 + i * 70, hi = i === P.hi;
      plots += `<g class="pl">
        <line class="wl" x1="${cx}" x2="${cx}" stroke="#27323C" stroke-width="2.4"/><line class="wh" x1="${cx}" x2="${cx}" stroke="#27323C" stroke-width="2.4"/>
        <line class="cl" x1="${cx - 13}" x2="${cx + 13}" stroke="#27323C" stroke-width="2.6" stroke-linecap="round"/><line class="ch" x1="${cx - 13}" x2="${cx + 13}" stroke="#27323C" stroke-width="2.6" stroke-linecap="round"/>
        <rect class="bx" x="${cx - 24}" width="48" rx="7" fill="${hi ? "#A9BCC8" : "#C3D0D6"}" stroke="#27323C" stroke-width="2"/>
        <line class="md" x1="${cx - 24}" x2="${cx + 24}" stroke="${hi ? "#B8703F" : "#121820"}" stroke-width="${hi ? 6 : 3.5}" stroke-linecap="round"/>
        ${p[6].map(o => `<circle class="ot" cx="${cx}" cy="${yv(o)}" r="6" fill="#F5F7F6" stroke="#27323C" stroke-width="2.2"/>`).join("")}
        <text x="${cx}" y="${PY0 + PH + 36}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="21" fill="#121820">${p[0]}</text></g>`;
    });
    w.innerHTML = `<div style="position:absolute;left:32px;right:32px;top:28px;display:flex;justify-content:space-between">
        <div class="label" style="font-size:20px;color:rgba(18,24,32,.68)">${P.label}</div><div class="label" style="font-size:20px;color:rgba(18,24,32,.68)">n=240</div></div>
      <div class="serif" style="position:absolute;left:32px;top:62px;font-size:56px;line-height:62px;color:var(--ink)">The <i>spread</i></div>
      <svg width="410" height="566" style="position:absolute;left:0;top:0;overflow:visible">${grid}${plots}
        <g class="tag" opacity="0"><rect x="0" y="-18" width="86" height="36" rx="18" fill="#121820"/><text x="43" y="7" text-anchor="middle" font-family="Mono" font-size="20" font-weight="700" fill="#F5F7F6">41 s</text></g></svg>`;
    const pls = [...w.querySelectorAll(".pl")].map(g => ({ g, wl: g.querySelector(".wl"), wh: g.querySelector(".wh"), cl: g.querySelector(".cl"), ch: g.querySelector(".ch"),
      bx: g.querySelector(".bx"), md: g.querySelector(".md"), ot: [...g.querySelectorAll(".ot")] }));
    return { w, pls, yv, tag: w.querySelector(".tag"), gl: [...w.querySelectorAll(".gl")], PX };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const pin = spring(lt, 0.72, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - pout), pout * 8, `translateY(${((1 - pin) * 60 + pout * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    s.gl.forEach((l, i) => { l.style.opacity = oCubic(clamp((lt - 0.08 - i * 0.03) / 0.2)).toFixed(3); });
    s.pls.forEach((p, i) => {
      const [, mn, q1, me, q3, mx] = P.plots[i], t = 0.2 + i * 0.09;
      const yv = s.yv, ym = yv(me);
      const mA = oBack(clamp((t - 0 > lt ? 0 : (lt - t) / 0.14)), 1.8);                    // median lands (scaleX)
      const bA = clamp(spring(lt - t - 0.08, 0.6, 16), 0, 1.2);                            // box springs open
      const wA = oCubic(clamp((lt - t - 0.2) / 0.22));                                     // whiskers extend
      const y1 = lerp(ym, yv(q3), bA), y0 = lerp(ym, yv(q1), bA);
      p.bx.setAttribute("y", Math.min(y0, y1).toFixed(1)); p.bx.setAttribute("height", Math.max(0.01, Math.abs(y0 - y1)).toFixed(1));
      p.bx.setAttribute("opacity", clamp(bA * 4).toFixed(3));
      p.md.setAttribute("y1", ym); p.md.setAttribute("y2", ym);
      const cx = +p.md.getAttribute("x1") + 24;
      p.md.setAttribute("transform", `translate(${cx} 0) scale(${Math.max(0, mA).toFixed(3)} 1) translate(${-cx} 0)`);
      const top = yv(q3), bot = yv(q1), tw = lerp(top, yv(mx), wA), bw = lerp(bot, yv(mn), wA);
      p.wh.setAttribute("y1", top); p.wh.setAttribute("y2", tw.toFixed(1)); p.wl.setAttribute("y1", bot); p.wl.setAttribute("y2", bw.toFixed(1));
      p.wh.setAttribute("opacity", wA > 0 ? 1 : 0); p.wl.setAttribute("opacity", wA > 0 ? 1 : 0);
      const cA = oBack(clamp((lt - t - 0.38) / 0.14), 2.2);
      [[p.ch, tw], [p.cl, bw]].forEach(([c, y]) => { c.setAttribute("y1", y.toFixed(1)); c.setAttribute("y2", y.toFixed(1)); c.setAttribute("transform", `translate(${cx} 0) scale(${Math.max(0, cA).toFixed(3)} 1) translate(${-cx} 0)`); });
      p.ot.forEach(o => { const a = oBack(clamp((lt - t - 0.44) / 0.16), 2.6); o.setAttribute("r", (6 * Math.max(0, a)).toFixed(2)); });
      if (i === P.hi) {
        const ta = oQuint(clamp((lt - t - 0.3) / 0.24));
        s.tag.setAttribute("opacity", ta.toFixed(3));
        s.tag.setAttribute("transform", `translate(${(cx + 30 + (1 - ta) * 10).toFixed(1)} ${(ym - 30).toFixed(1)})`);
      }
    });
  },
});
