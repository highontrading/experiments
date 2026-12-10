// Shelf Finder: a search capsule types "design"; the camera leans into the real wire shelf, the room dims and the
// matching book spines light up one by one inside hairline frames, the best match marked with a vermilion dot.
FX.def("cs_shelf-finder", {
  name: "Shelf Finder", cat: "ui",
  desc: "A smoked-glass search capsule types \"design\" while the camera leans into the real bookshelf; the room dims and the matching book spines light up one by one inside crisp hairline frames, the best match tagged with a vermilion dot and a result count.",
  use: "Research, recommendations, 'where to find it', resources and any search or 'look it up' moment.",
  needs: [],
  params: { query: "design" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.04, -20], ["pv-typing", 0.18, -20], ["pv-click", 0.5, -18, 0.3], ["pv-tick", 0.56, -22, 0.2], ["pv-tick2", 0.62, -22, 0.4], ["pv-tick", 0.68, -22, 0.5], ["pv-pop", 0.76, -20, 0.4]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:110px;top:392px;width:860px;height:104px;border-radius:999px;display:flex;align-items:center;gap:22px;padding:0 34px;" +
      "background:rgba(30,20,12,.55);border:1px solid var(--hair);backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,240,220,.12);";
    cap.innerHTML = `<svg width="38" height="38" viewBox="0 0 38 38" style="flex:none"><circle cx="16" cy="16" r="11" fill="none" stroke="#F4EBDD" stroke-width="3"/><path d="M24.5 24.5l8 8" stroke="#F4EBDD" stroke-width="3.4" stroke-linecap="round"/></svg>
      <div style="flex:1;font:400 58px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em;white-space:nowrap"><span class="q"></span><span class="car" style="display:inline-block;width:3px;height:52px;background:var(--ivory);vertical-align:-8px;margin-left:4px"></span><span class="ph" style="color:rgba(244,235,221,.4);font-style:italic">Search the shelf</span></div>
      <div class="cnt" style="font:500 22px var(--mono);letter-spacing:.16em;color:var(--muted);white-space:nowrap;padding:12px 18px;border-radius:999px;background:rgba(244,235,221,.1)"></div>`;
    return { cv, ctx: cv.getContext("2d"), cap, q: cap.querySelector(".q"), car: cap.querySelector(".car"), ph: cap.querySelector(".ph"), cnt: cap.querySelector(".cnt") };
  },
  frame(k, L, s) {
    const Q = ((k.params && k.params.query) || "design");
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.cap, live, "flex"); if (!live) return;
    // camera leans into the wire shelf (keeps frame edges covered)
    const O = [800, 540], SC = 2.0, TG = [610, 900];
    const z = ioCubic(clamp(lt / 0.32)) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.24)));
    L.cam({ s: 1 + (SC - 1) * z, ox: O[0], oy: O[1], x: (TG[0] - O[0]) * z, y: (TG[1] - O[1]) * z });
    // search capsule
    const ce = spring(lt - 0.03, 0.62, 16), cout = oCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.cap, clamp(ce * 2.5) * (1 - cout), 0, `translateY(${((1 - ce) * -30 - cout * 20).toFixed(1)}px) scale(${(0.94 + 0.06 * ce).toFixed(3)})`);
    const nT = clamp(Math.floor((lt - 0.18) / 0.055) + 1, 0, Q.length);
    txt(s.q, Q.slice(0, nT)); vis(s.ph, nT === 0, "inline");
    s.car.style.opacity = (lt > 0.5 ? (Math.floor(lt * 5) % 2 ? 0.15 : 1) : 1).toFixed(2);
    // matching spines (world coordinates, tracked to the real books): TL TR BR BL
    const SP = [
      [[682, 474], [701, 473], [701, 603], [682, 603]],     // yellow
      [[720, 476], [736, 476], [737, 603], [721, 603]],     // tall white
      [[795, 513], [806, 514], [790, 601], [779, 601]],     // red, leaning
      [[881, 465], [897, 466], [878, 601], [863, 601]],     // tall cream, leaning
    ];
    const BEST = 2;
    const found = SP.map((_, i) => clamp((lt - 0.52 - i * 0.06) / 0.16));
    const nFound = found.filter(f => f > 0.5).length;
    txt(s.cnt, nFound ? `${nFound} FOUND` : "");
    s.cnt.style.opacity = nFound ? "1" : "0";
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const fade = 1 - oCubic(clamp((lt - (d - 0.2)) / 0.2));
    const dimA = 0.5 * oCubic(clamp((lt - 0.48) / 0.18)) * fade;
    const poly = (q, pad = 0) => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      const p = q.map(([x, y]) => [x + Math.sign(x - cx) * pad, y + Math.sign(y - cy) * pad]);
      c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); c.closePath(); return p; };
    if (dimA > 0.01) {
      c.save(); c.beginPath(); c.rect(0, 0, 1080, 1920);
      SP.forEach((q, i) => { if (found[i] > 0) poly([q[0], q[3], q[2], q[1]].map(p => p), 2); });
      c.fillStyle = `rgba(23,15,9,${dimA.toFixed(3)})`; c.fill("evenodd"); c.restore();
    }
    SP.forEach((q, i) => {
      const f = found[i] * fade; if (f <= 0) return;
      c.save();
      // warm lift on the spine itself
      c.beginPath(); poly(q, 1); c.fillStyle = `rgba(255,222,176,${(0.16 * f).toFixed(3)})`; c.globalCompositeOperation = "screen"; c.fill();
      c.globalCompositeOperation = "source-over";
      // hairline frame drawing itself around the spine (offset 3 px)
      c.beginPath(); const p = poly(q, 3.5);
      const per = p.reduce((a, pt, j) => a + Math.hypot(p[(j + 1) % 4][0] - pt[0], p[(j + 1) % 4][1] - pt[1]), 0);
      c.setLineDash([per * oCubic(found[i]), per]); c.lineDashOffset = 0;
      c.strokeStyle = `rgba(244,235,221,${(0.95 * fade).toFixed(3)})`; c.lineWidth = 1.3; c.stroke();
      c.setLineDash([]);
      // corner ticks
      const tk = 5 * oCubic(found[i]);
      c.strokeStyle = `rgba(244,235,221,${fade.toFixed(3)})`; c.lineWidth = 1.6;
      [[p[0], 1, 1], [p[1], -1, 1], [p[2], -1, -1], [p[3], 1, -1]].forEach(([pt, sx, sy]) => {
        c.beginPath(); c.moveTo(pt[0] - sx * 2, pt[1] + sy * tk); c.lineTo(pt[0] - sx * 2, pt[1] - sy * 2); c.lineTo(pt[0] + sx * tk, pt[1] - sy * 2); c.stroke(); });
      // best match: vermilion dot above the spine
      if (i === BEST) {
        const pop = spring(lt - 0.7, 0.45, 22) * fade;
        const tx = (p[0][0] + p[1][0]) / 2, ty = Math.min(p[0][1], p[1][1]) - 12;
        if (pop > 0.01) {
          c.fillStyle = `rgba(228,87,46,${(0.25 * pop).toFixed(3)})`; c.beginPath(); c.arc(tx, ty, 9 * pop, 0, 7); c.fill();
          c.fillStyle = `rgba(228,87,46,${clamp(pop).toFixed(3)})`; c.beginPath(); c.arc(tx, ty, 4.5 * pop, 0, 7); c.fill();
        }
      }
      c.restore();
    });
  },
});
