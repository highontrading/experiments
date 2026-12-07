// Day Dial: a giant watch-style day wheel behind the speaker spins through the week and settles on one day with inertia.
FX.def("day-dial", {
  name: "Day Dial", cat: "data",
  desc: "A giant luxury watch bezel appears behind the speaker and spins through MON to SUN with fine tick marks, decelerating with real inertia until the chosen day locks under an ember index.",
  use: "Schedules, launches and 'every Friday' beats: any moment that names a day or a date.",
  needs: ["cut", "head"],
  params: { day: 4, label: "DROP DAY" },   // 0 = MON ... 6 = SUN
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-tick", 0.14, -22, -0.4], ["pv-tick2", 0.2, -22, -0.4], ["pv-tick", 0.27, -21, -0.4],
    ["pv-tick2", 0.36, -20, -0.4], ["pv-tick", 0.48, -19, -0.4], ["pv-click", 0.62, -13, -0.4], ["pv-glow", 0.64, -20]],
  setup(L) {
    const P = this.params, R = 425, CX = 540, CY = 985;
    const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const ns = "http://www.w3.org/2000/svg";
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = `left:${CX - 560}px;top:${CY - 560}px;width:1120px;height:1120px;`;
    let ticks = "";
    for (let i = 0; i < 84; i++) {
      const a = i / 84 * Math.PI * 2, major = i % 12 === 0, mid = i % 6 === 0;
      const r0 = major ? R - 34 : mid ? R - 24 : R - 17, r1 = R - 6;
      ticks += `<line x1="${(560 + Math.cos(a) * r0).toFixed(1)}" y1="${(560 + Math.sin(a) * r0).toFixed(1)}" x2="${(560 + Math.cos(a) * r1).toFixed(1)}" y2="${(560 + Math.sin(a) * r1).toFixed(1)}"
        stroke="${major ? "#F2EDE3" : "rgba(242,237,227,.5)"}" stroke-width="${major ? 3 : 1.6}" stroke-linecap="round"/>`;
    }
    let guil = "";
    for (let i = 0; i < 168; i++) { const a = i / 168 * Math.PI * 2;
      guil += `<line x1="${(560 + Math.cos(a) * 214).toFixed(1)}" y1="${(560 + Math.sin(a) * 214).toFixed(1)}" x2="${(560 + Math.cos(a) * 262).toFixed(1)}" y2="${(560 + Math.sin(a) * 262).toFixed(1)}" stroke="rgba(242,237,227,.07)" stroke-width="1.2"/>`; }
    wrap.innerHTML = `<svg width="1120" height="1120" viewBox="0 0 1120 1120" style="position:absolute;left:0;top:0;overflow:visible">
      <defs><radialGradient id="dd-disc" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#0A0A0B" stop-opacity=".0"/><stop offset=".55" stop-color="#0A0A0B" stop-opacity=".35"/>
        <stop offset=".86" stop-color="#0A0A0B" stop-opacity=".62"/><stop offset="1" stop-color="#0A0A0B" stop-opacity="0"/></radialGradient></defs>
      <circle cx="560" cy="560" r="540" fill="url(#dd-disc)"/>
      <g class="ring">${guil}${ticks}
        <circle cx="560" cy="560" r="${R}" fill="none" stroke="rgba(242,237,227,.55)" stroke-width="2"/>
        <circle cx="560" cy="560" r="${R - 156}" fill="none" stroke="rgba(242,237,227,.18)" stroke-width="1.5"/></g>
      <circle class="draw" cx="560" cy="560" r="${R + 18}" fill="none" stroke="rgba(242,237,227,.28)" stroke-width="1.5" stroke-dasharray="3070" stroke-dashoffset="3070"/>
      <circle class="sweep" cx="560" cy="560" r="${R + 18}" fill="none" stroke="#F2EDE3" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 9999" transform="rotate(180 560 560)"/>
      <circle class="tip" cx="${560 - R - 18}" cy="560" r="6" fill="#F2EDE3"/>
    </svg>`;
    const ring = wrap.querySelector(".ring"), draw = wrap.querySelector(".draw"), sweep = wrap.querySelector(".sweep"), tip = wrap.querySelector(".tip");
    // day labels: upright, positioned around the wheel each frame (+ two ghost layers for motion blur)
    const mkLabels = (op) => DAYS.map(d => { const s = el("div", "abs", wrap);
      s.style.cssText = `left:0;top:0;width:140px;margin-left:-70px;height:48px;margin-top:-24px;text-align:center;font:700 38px/48px var(--mono);letter-spacing:.14em;text-indent:.14em;color:var(--ivory);opacity:${op}`;
      s.textContent = d; return s; });
    const ghosts = [mkLabels(0), mkLabels(0)], labels = mkLabels(1);
    // fixed index at 9 o'clock: ember needle pointing into the wheel
    const idx = el("div", "abs", wrap);
    idx.style.cssText = `left:${560 - R - 46}px;top:560px;width:0;height:0;`;
    idx.innerHTML = `<svg width="80" height="40" viewBox="0 0 80 40" style="position:absolute;left:-6px;top:-20px;overflow:visible">
      <path d="M0 8 L34 20 L0 32 Z" fill="#FF5A1F"/></svg>`;
    // aperture frame around the selected label
    const ap = el("div", "abs", wrap);
    ap.style.cssText = `left:${560 - (R - 96) - 64}px;top:${560 - 36}px;width:128px;height:72px;border:2px solid var(--ivory);border-radius:12px;box-shadow:0 0 0 1px rgba(0,0,0,.3), 0 10px 30px rgba(0,0,0,.4);`;
    // readout over the floor band
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1418px;width:600px;";
    rd.innerHTML = `<div class="lb" style="font:500 24px var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase"></div>
      <div class="nm" style="font:italic 400 128px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em;margin-top:8px;white-space:nowrap"></div>`;
    return { P, R, DAYS, wrap, ring, draw, sweep, tip, labels, ghosts, idx, ap, rd, lb: rd.querySelector(".lb"), nm: rd.querySelector(".nm") };
  },
  frame(k, L, s) {
    L.cut(true);
    const step = 360 / 7, R = s.R, rl = R - 96;
    const thF = 180 - s.P.day * step + 720, th0 = thF - 590;
    const ang = (t) => thF - (thF - th0) * (1 - spring(t - 0.03, 0.72, 12.5)) * (1 - ioSine(clamp((t - 0.45) / 0.3)));
    const th = ang(k.lt), vel = (th - ang(k.lt - 1 / 60)) * 60;   // deg/s
    const ex = k.out(0.18, iCubic);
    const ea = k.inn(0.26, oExpo);
    const thE = th + ex * 30;                       // keeps drifting as it leaves
    // whole dial: scale/blur in and out
    const sc = lerp(1.1, 1, ea) * (1 + 0.05 * ex);
    fx(s.wrap, Math.min(clamp(k.lt / 0.12), 1 - ex), (1 - ea) * 10 + ex * 12, `scale(${sc.toFixed(4)})`);
    s.ring.setAttribute("transform", `rotate(${thE.toFixed(3)} 560 560)`);
    s.draw.setAttribute("stroke-dashoffset", (3070 * (1 - k.inn(0.5, oCubic))).toFixed(1));
    // labels + motion-blur ghosts (spaced by angular velocity)
    const place = (arr, a0, op) => arr.forEach((e, i) => {
      const a = (a0 + i * step) * Math.PI / 180;
      e.style.transform = `translate(${(560 + Math.cos(a) * rl).toFixed(1)}px,${(560 + Math.sin(a) * rl).toFixed(1)}px)`;
      if (op !== undefined) e.style.opacity = op.toFixed(3);
    });
    const blurAmt = clamp(Math.abs(vel) / 1400);
    place(s.labels, thE);
    place(s.ghosts[0], thE - vel * 0.012, 0.35 * blurAmt);
    place(s.ghosts[1], thE - vel * 0.024, 0.18 * blurAmt);
    s.labels.forEach(e => e.style.opacity = (1 - 0.55 * blurAmt).toFixed(3));
    // after the lock, a seconds hand sweeps the outer track
    const sw = ioCubic(clamp((k.lt - 0.6) / 0.42)), C = 2 * Math.PI * (R + 18);
    s.sweep.setAttribute("stroke-dasharray", `${(sw * C * 0.62).toFixed(1)} 9999`);
    s.sweep.setAttribute("opacity", (sw > 0 ? 0.85 : 0).toFixed(2));
    const ta = Math.PI + sw * Math.PI * 2 * 0.62;
    s.tip.setAttribute("cx", (560 + Math.cos(ta) * (R + 18)).toFixed(1)); s.tip.setAttribute("cy", (560 + Math.sin(ta) * (R + 18)).toFixed(1));
    s.tip.setAttribute("opacity", (sw > 0 ? 1 : 0).toFixed(2));
    L.cam({ s: 1 + 0.025 * ioSine(clamp(k.lt / (k.d - 0.05))) * (1 - k.out(0.22, ioCubic)) });
    // which day sits under the index right now
    let cur = Math.round((180 - thE) / step) % 7; if (cur < 0) cur += 7;
    const settled = k.lt > 0.6;
    s.labels.forEach((e, i) => { e.style.color = i === cur && settled ? "var(--ember)" : "var(--ivory)"; });
    const lock = clamp((k.lt - 0.6) / 0.25);
    s.ap.style.transform = `scale(${(1 + 0.12 * Math.sin(lock * Math.PI) * (1 - lock * 0.3)).toFixed(3)})`;
    s.ap.style.borderColor = settled ? "var(--ember)" : "rgba(242,237,227,.75)";
    s.idx.style.transform = `translateX(${(-(1 - ea) * 40).toFixed(1)}px)`;
    // readout
    const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    txt(s.nm, NAMES[cur]);
    s.lb.innerHTML = settled ? `<span style="color:var(--ember)">●</span>&nbsp; ${s.P.label} · ${String(cur + 1).padStart(2, "0")}/07`
      : `○&nbsp; SELECTING · ${String(cur + 1).padStart(2, "0")}/07`;
    const ra = k.env(0.28, 0.18, oExpo);
    fx(s.rd, ra, (1 - ra) * 8 + blurAmt * 3, `translateY(${((1 - ra) * 40).toFixed(1)}px)`);
    s.nm.style.transform = `translateY(${(blurAmt * 6).toFixed(1)}px)`;
  },
});
