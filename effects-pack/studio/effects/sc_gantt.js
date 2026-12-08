// Gantt Bars: a frosted project card beside him; planned bars stagger in by week, a TODAY line sweeps across filling the
// work done, and the copper bar completes with a check.
FX.def("sc_gantt", {
  name: "Gantt Bars", cat: "data",
  desc: "A frosted project-plan card springs in beside him; Gantt bars stagger in week by week, a TODAY line sweeps across filling everything behind it in graphite, and the copper bar completes with a check.",
  use: "Plans, timelines, 'here is how we got here' or deadline talk: show progress across weeks and the milestone that just shipped.",
  needs: [],
  params: { title: "Launch plan", tasks: ["Brief", "Moodboard", "Shoot", "Edit", "Publish"], hero: 3 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, -0.4], ["pv-tick", 0.12, -25, -0.5], ["pv-tick2", 0.17, -25, -0.4], ["pv-tick", 0.22, -25, -0.3], ["pv-tick2", 0.27, -25, -0.2], ["pv-swipe", 0.3, -22, -0.3], ["pv-pop2", 0.8, -16, -0.2], ["pv-whip", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const B = [[0, 1.2], [0.8, 1.5], [2, 1.5], [3, 2], [5, 1]];
    const GX = 162, GW = 246, WK = GW / 6, RY = 150, RH = 64;
    const cd = el("div", "abs", L.OV);
    cd.style.cssText = "left:60px;top:392px;width:436px;height:524px;border-radius:30px;background:rgba(248,250,251,.8);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(26px) saturate(1.15);-webkit-backdrop-filter:blur(26px) saturate(1.15);box-shadow:0 34px 80px rgba(38,56,70,.26),0 8px 22px rgba(38,56,70,.14),inset 0 1px 0 #fff;transform-origin:0 0";
    let h = `<div style="position:absolute;left:28px;top:26px;right:28px;display:flex;justify-content:space-between;align-items:baseline">
        <span style="font:400 46px var(--serif);letter-spacing:-.01em;color:var(--ink)">${P.title}</span><span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--slate)">WK 1—6</span></div>`;
    for (let w = 0; w < 6; w++) h += `<div class="wl" style="position:absolute;left:${GX + w * WK}px;top:${RY - 40}px;width:${WK}px;text-align:center;font:500 18px var(--mono);color:var(--steel)">${w + 1}</div>
      <div class="gv" style="position:absolute;left:${GX + w * WK}px;top:${RY - 10}px;width:1px;height:${RH * 5 + 10}px;background:rgba(18,24,32,.08)"></div>`;
    P.tasks.forEach((t, i) => {
      const hero = i === P.hero, [s0, len] = B[i], y = RY + i * RH;
      h += `<div class="rw" style="position:absolute;left:28px;top:${y + 16}px;font:${hero ? 700 : 600} 24px var(--sans);color:${hero ? "var(--ink)" : "var(--slate)"}">${t}</div>
        <div class="br" style="position:absolute;left:${GX + s0 * WK + 2}px;top:${y + 16}px;width:${len * WK - 4}px;height:30px;border-radius:9px;overflow:hidden;transform-origin:0 50%;background:${hero ? "rgba(184,112,63,.2)" : "rgba(111,132,146,.24)"};box-shadow:inset 0 0 0 1.5px ${hero ? "rgba(184,112,63,.55)" : "rgba(111,132,146,.4)"}">
          <div class="fl" style="position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;background:${hero ? "linear-gradient(180deg,#C98352,#B8703F)" : "linear-gradient(180deg,#3C4B57,#27323C)"}"></div></div>`;
    });
    const hb = B[P.hero];
    h += `<div class="ck" style="position:absolute;left:${GX + (hb[0] + hb[1]) * WK - 18}px;top:${RY + P.hero * RH + 14}px;width:34px;height:34px;border-radius:50%;background:#1B232C;box-shadow:0 0 0 4px rgba(248,250,251,.95),0 8px 18px rgba(38,56,70,.3);display:flex;align-items:center;justify-content:center">
        <svg width="18" height="18" viewBox="0 0 18 18"><path class="cp" d="M3.5 9.5 L7.5 13 L14.5 5" fill="none" stroke="#F5F7F6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/></svg></div>
      <div class="td" style="position:absolute;left:0;top:${RY - 14}px;width:0;height:${RH * 5 + 22}px">
        <div style="position:absolute;left:-1px;top:0;bottom:0;width:2px;background:#121820"></div>
        <div style="position:absolute;left:-36px;bottom:-36px;width:72px;text-align:center;padding:5px 0;border-radius:999px;background:#121820;color:var(--ivory);font:600 16px var(--mono);letter-spacing:.14em">TODAY</div></div>`;
    cd.innerHTML = h;
    const q = (c) => [...cd.querySelectorAll(c)];
    return { P, B, GX, WK, cd, br: q(".br"), fl: q(".fl"), rw: q(".rw"), wl: q(".wl"), gv: q(".gv"), ck: q(".ck")[0], cp: q(".cp")[0], td: q(".td")[0] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = s.P;
    const pin = spring(lt, 0.8, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.cd, clamp(lt / 0.1) * (1 - pout), (1 - clamp(lt / 0.12)) * 5 + pout * 5,
      `translate(${(-30 * (1 - pin)).toFixed(1)}px,${(26 * (1 - pin) - 24 * pout).toFixed(1)}px) scale(${(0.95 + 0.05 * pin).toFixed(4)})`);
    s.wl.forEach((w, i) => w.style.opacity = oCubic(clamp((lt - 0.06 - i * 0.02) / 0.14)).toFixed(3));
    s.gv.forEach((w, i) => w.style.opacity = oCubic(clamp((lt - 0.06 - i * 0.02) / 0.14)).toFixed(3));
    // bars stagger in, week by week
    s.br.forEach((b, i) => { const a = oQuint(clamp((lt - 0.1 - s.B[i][0] * 0.035) / 0.26));
      b.style.transform = `scaleX(${a.toFixed(4)})`; b.style.opacity = clamp(a * 3).toFixed(3);
      s.rw[i].style.opacity = oCubic(clamp((lt - 0.08 - i * 0.03) / 0.16)).toFixed(3); });
    // today line sweeps to the end of the hero task; work behind it fills
    const hb = s.B[P.hero], end = hb[0] + hb[1];
    const tw = lerp(0, end, ioCubic(clamp((lt - 0.3) / 0.5)));
    s.td.style.left = (s.GX + tw * s.WK).toFixed(1) + "px";
    s.td.style.opacity = clamp((lt - 0.28) / 0.06).toFixed(3);
    s.fl.forEach((f, i) => { const [a, l] = s.B[i]; f.style.transform = `scaleX(${clamp((tw - a) / l).toFixed(4)})`; });
    const done = lt - 0.8;
    const ck = done > 0 ? spring(done, 0.5, 20) : 0;
    s.ck.style.transform = `scale(${ck.toFixed(3)})`; s.ck.style.opacity = clamp(done / 0.04).toFixed(2);
    s.cp.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((done - 0.05) / 0.16))).toFixed(3));
  },
});
