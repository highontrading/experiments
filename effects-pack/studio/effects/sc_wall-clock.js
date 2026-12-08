// Wall Clock: a minimal walnut-rimmed wall clock fades onto the backdrop behind him with a soft cast shadow; its hands race
// through the hours (motion-blurred), then settle with a tick and it fades away.
FX.def("sc_wall-clock", {
  name: "Wall Clock", cat: "decor",
  desc: "A minimal wall clock with a walnut rim and paper face fades onto the backdrop behind him, casting a soft shadow; its hands race through the hours with motion trails, a copper second hand sweeping, then settle with a tick and it fades away.",
  use: "Time passing, 'hours later', deadlines, routines or patience: a calm designer object that tells time in the scene.",
  needs: ["cut"],
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -20, -0.3], ["tick-tock", 0.12, -20, -0.3], ["pv-whoosh", 0.2, -24, -0.3], ["pv-tick", 0.86, -17, -0.3], ["pv-pad", 0.9, -26, 0]],
  setup(L) {
    const R = 170, CX = 300, CY = 660;
    const wrap = el("div", "abs", L.IB); wrap.style.cssText = `left:${CX - R}px;top:${CY - R}px;width:${R * 2}px;height:${R * 2}px`;
    let ticks = "";
    for (let i = 0; i < 60; i++) { const big = i % 5 === 0; ticks += `<line x1="0" y1="${-R + 30}" x2="0" y2="${-R + (big ? 52 : 38)}" stroke="${big ? "#121820" : "rgba(18,24,32,.4)"}" stroke-width="${big ? 4 : 1.6}" stroke-linecap="round" transform="rotate(${i * 6})"/>`; }
    wrap.innerHTML = `
      <div class="sh" style="position:absolute;left:22px;top:30px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;background:rgba(36,52,64,.34);filter:blur(16px)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 200deg,#8A5636,#5E3720 18%,#9A6440 36%,#6E4126 55%,#A26B45 74%,#6E4126 90%,#8A5636);box-shadow:inset 0 2px 3px rgba(255,255,255,.25),inset 0 -3px 6px rgba(0,0,0,.35)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle at 40% 45%,rgba(0,0,0,.0) 0 3px,rgba(0,0,0,.08) 3px 4px);mix-blend-mode:multiply"></div>
      <div style="position:absolute;inset:16px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FBFBF8,#EDEEEA 70%,#E0E3E1);box-shadow:inset 0 6px 14px rgba(38,56,70,.28)"></div>
      <svg width="${R * 2}" height="${R * 2}" viewBox="${-R} ${-R} ${R * 2} ${R * 2}" style="position:absolute;left:0;top:0;overflow:visible">
        ${ticks}
        <text x="0" y="${R * 0.36}" text-anchor="middle" font-family="Mono" font-weight="500" font-size="15" letter-spacing="3" fill="rgba(18,24,32,.55)">STUDIO</text>
        <g class="hT" opacity="0"><path class="hTp" fill="rgba(18,24,32,.12)"/></g>
        <g class="mT" opacity="0"><path class="mTp" fill="rgba(18,24,32,.10)"/></g>
        <g class="hh"><rect x="-5" y="-82" width="10" height="100" rx="5" fill="#121820" style="filter:drop-shadow(3px 5px 3px rgba(38,56,70,.35))"/></g>
        <g class="mh"><rect x="-3.5" y="-128" width="7" height="148" rx="3.5" fill="#1B232C" style="filter:drop-shadow(4px 6px 3px rgba(38,56,70,.35))"/></g>
        <g class="sh2"><rect x="-1.2" y="-136" width="2.4" height="168" rx="1.2" fill="#B8703F"/><circle r="9" fill="#B8703F"/><circle r="3" fill="#F5F7F6"/></g>
      </svg>
      <div style="position:absolute;inset:16px;border-radius:50%;background:linear-gradient(135deg,rgba(255,255,255,.4),rgba(255,255,255,0) 42%);pointer-events:none"></div>`;
    const q = (c) => wrap.querySelector(c);
    return { R, wrap, hh: q(".hh"), mh: q(".mh"), sh: q(".sh2"), hT: q(".hT"), mT: q(".mT"), hTp: q(".hTp"), mTp: q(".mTp") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const fin = oCubic(clamp(lt / 0.2)), fout = ioCubic(clamp((lt - (d - 0.2)) / 0.18));
    fx(s.wrap, fin * (1 - fout), (1 - fin) * 8 + fout * 6, `scale(${(0.94 + 0.06 * fin + 0.03 * fout).toFixed(4)})`);
    // time: 10:10 -> races ~7 hours -> lands on 5:00 (with a tiny overshoot / settle)
    const T0 = 10 * 60 + 10, T1 = T0 + 6 * 60 + 50;
    const race = clamp((lt - 0.12) / 0.72);
    const e = ioCubic(race);
    const settle = lt > 0.84 ? Math.sin((lt - 0.84) * 30) * Math.exp(-(lt - 0.84) * 12) * 3 : 0;
    const mins = lerp(T0, T1, e) + settle;
    const ha = (mins / 720) * 360, ma = (mins % 60) * 6;
    s.hh.setAttribute("transform", `rotate(${ha.toFixed(2)})`);
    s.mh.setAttribute("transform", `rotate(${ma.toFixed(2)})`);
    const sec = lt < 0.12 ? lt * 360 : lt * 360 + e * 2400;
    s.sh.setAttribute("transform", `rotate(${(sec % 360).toFixed(2)})`);
    // motion trail of the minute hand while racing (a soft wedge behind it)
    const sp = race > 0 && race < 1 ? Math.sin(Math.PI * race) : 0;
    const wedge = (r, a, span) => { const a0 = (a - span - 90) * Math.PI / 180, a1 = (a - 90) * Math.PI / 180;
      return `M0 0 L${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} A${r} ${r} 0 0 1 ${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)} Z`; };
    s.mT.setAttribute("opacity", sp.toFixed(3)); s.mTp.setAttribute("d", wedge(128, ma, 70 * sp));
    s.hT.setAttribute("opacity", sp.toFixed(3)); s.hTp.setAttribute("d", wedge(82, ha, 14 * sp));
  },
});
