// Stopwatch: a glass chronograph card rises over his legs; the saffron hand sweeps, the digits race and laps drop in.
FX.def("pu_stopwatch", {
  name: "Stopwatch", cat: "ui",
  desc: "A glass chronograph card rises over his legs: the saffron seconds hand sweeps a tick-marked dial, the digital time races and three lap times drop into a list before it stops.",
  use: "Speed, routines and 'in under a minute' claims: timing a tip, a transformation or a challenge.",
  needs: [],
  params: { stopAt: 42.61, laps: 3 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-click", 0.14, -14], ["pv-tick", 0.36, -20], ["pv-tick2", 0.56, -20], ["pv-tick", 0.76, -20], ["pv-click", 0.98, -15], ["pv-chime", 1.0, -22]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:84px;top:1168px;width:912px;height:392px;border-radius:36px;background:rgba(22,16,52,.58);transform-origin:50% 100%;";
    const R = 156, C = 196;
    let ticks = "";
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, maj = i % 5 === 0;
      const r0 = maj ? R - 22 : R - 12, x0 = C + Math.sin(a) * r0, y0 = C - Math.cos(a) * r0, x1 = C + Math.sin(a) * R, y1 = C - Math.cos(a) * R;
      ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${maj ? "#F5F1FA" : "rgba(185,168,242,.55)"}" stroke-width="${maj ? 3 : 1.5}" stroke-linecap="round"/>`; }
    let nums = "";
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = R - 46;
      nums += `<text x="${(C + Math.sin(a) * r).toFixed(1)}" y="${(C - Math.cos(a) * r + 7).toFixed(1)}" text-anchor="middle" style="font:500 19px Mono" fill="rgba(245,241,250,.6)">${i ? i * 5 : 60}</text>`; }
    card.innerHTML = `
      <svg class="dial" width="392" height="392" viewBox="0 0 392 392" style="position:absolute;left:4px;top:0">
        <defs><radialGradient id="sw-face" r="60%"><stop offset="0" stop-color="#221B45"/><stop offset="1" stop-color="#0D0A1C"/></radialGradient></defs>
        <circle cx="${C}" cy="${C}" r="${R + 14}" fill="url(#sw-face)" stroke="rgba(245,241,250,.22)" stroke-width="1.5"/>
        <path class="trail" fill="rgba(245,241,250,.09)"/>
        ${ticks}${nums}
        <g class="sub"><circle cx="${C}" cy="${C + 64}" r="30" fill="none" stroke="rgba(185,168,242,.4)" stroke-width="1.2"/>
          <line class="subh" x1="${C}" y1="${C + 64}" x2="${C}" y2="${C + 40}" stroke="#F5F1FA" stroke-width="2.5" stroke-linecap="round"/></g>
        <g class="hand"><line x1="${C}" y1="${C + 30}" x2="${C}" y2="${C - R + 8}" stroke="#FFB547" stroke-width="4" stroke-linecap="round"/>
          <circle cx="${C}" cy="${C}" r="11" fill="#FFB547"/><circle cx="${C}" cy="${C}" r="4" fill="#0D0A1C"/></g>
      </svg>
      <div style="position:absolute;left:428px;top:44px;right:44px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div class="label" style="color:var(--bone);font-size:21px">Chrono</div>
          <div class="st label" style="font-size:20px;color:var(--ivory);display:flex;align-items:center;gap:10px"><span class="sd" style="width:10px;height:10px;border-radius:50%;background:var(--ivory)"></span><span class="stt">Running</span></div>
        </div>
        <div class="dig" style="font:700 92px var(--sans);letter-spacing:-.03em;color:var(--ivory);font-variant-numeric:tabular-nums;line-height:1;margin-top:14px">00:00.00</div>
        <div class="laps" style="position:relative;margin-top:22px;height:150px;overflow:hidden"></div>
      </div>`;
    const laps = card.querySelector(".laps");
    const rows = [0, 1, 2].map(() => { const r = el("div", "abs", laps);
      r.style.cssText = "left:0;right:0;height:48px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--hair);";
      r.innerHTML = `<span class="ln" style="font:500 21px var(--mono);letter-spacing:.16em;color:var(--muted)">LAP 1</span><span class="lt" style="font:600 30px var(--sans);font-variant-numeric:tabular-nums;color:var(--bone)">00:00.00</span>`;
      return r; });
    return { card, C, R, hand: card.querySelector(".hand"), subh: card.querySelector(".subh"), trail: card.querySelector(".trail"),
      dig: card.querySelector(".dig"), rows, stt: card.querySelector(".stt"), sd: card.querySelector(".sd") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const sp = spring(lt, 0.7, 14);
    const ex = k.out(0.2, iCubic);
    const STOP = 42.61, T0 = 0.14, T1 = 0.98;
    const run = clamp((lt - T0) / (T1 - T0));
    const S = STOP * run;                                     // displayed seconds (fast-forwarded)
    const fmtT = (x) => { const c = Math.round(x * 100); return `00:${String(Math.floor(c / 100)).padStart(2, "0")}.${String(c % 100).padStart(2, "0")}`; };
    txt(s.dig, fmtT(S));
    const a = S / 60 * 360;
    s.hand.setAttribute("transform", `rotate(${a.toFixed(2)} ${s.C} ${s.C})`);
    s.subh.setAttribute("transform", `rotate(${(S / 60 * 360 / 12).toFixed(2)} ${s.C} ${s.C + 64})`);
    // elapsed sweep wedge
    const r = s.R - 2, ar = a * Math.PI / 180;
    s.trail.setAttribute("d", a < 0.5 ? "" : `M${s.C} ${s.C} L${s.C} ${s.C - r} A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${(s.C + Math.sin(ar) * r).toFixed(1)} ${(s.C - Math.cos(ar) * r).toFixed(1)} Z`);
    // laps drop in at fixed displayed times (newest on top)
    const LAPS = [12.38, 25.07, 37.9];
    const taken = LAPS.filter(x => S >= x);
    const tOf = (i) => T0 + LAPS[i] / STOP * (T1 - T0);
    const n = taken.length, pn = n ? spring(lt - tOf(n - 1), 0.78, 18) : 0;
    s.rows.forEach((row, idx) => {
      if (idx >= n) { row.style.opacity = 0; return; }
      const isNew = idx === n - 1;
      const y = isNew ? -(1 - pn) * 44 : (n - 1 - idx - (1 - pn)) * 50;
      row.style.transform = `translateY(${y.toFixed(1)}px)`;
      row.style.opacity = (isNew ? clamp(pn * 1.6) : 1 - (n - 1 - idx) * 0.25).toFixed(3);
      const split = LAPS[idx] - (idx ? LAPS[idx - 1] : 0);
      txt(row.querySelector(".ln"), `LAP ${idx + 1}`);
      txt(row.querySelector(".lt"), fmtT(split));
      row.querySelector(".lt").style.color = isNew ? "var(--ivory)" : "var(--bone)";
      row.style.borderTopColor = isNew ? "rgba(245,241,250,.3)" : "var(--hair)";
    });
    const stopped = lt >= T1;
    txt(s.stt, stopped ? "Stopped" : lt >= T0 ? "Running" : "Ready");
    s.sd.style.background = stopped ? "rgba(245,241,250,.4)" : "var(--ivory)";
    s.sd.style.opacity = stopped ? 1 : (Math.floor(lt * 6) % 2 ? 0.35 : 1);
    // card motion: rises with a slight forward tilt, drops on exit
    const o = Math.min(clamp(sp * 1.6), 1 - ex);
    s.card.style.opacity = o.toFixed(3);
    s.card.style.transform = `perspective(1400px) translateY(${((1 - sp) * 150 + ex * 70).toFixed(1)}px) rotateX(${((1 - sp) * 18 + ex * -8).toFixed(2)}deg) scale(${(0.96 + 0.04 * sp - ex * 0.03).toFixed(4)})`;
    const press = Math.sin(clamp((lt - T0) / 0.12) * Math.PI) + Math.sin(clamp((lt - T1) / 0.12) * Math.PI);
    s.card.querySelector(".dial").style.transform = `scale(${(1 - 0.025 * press).toFixed(4)})`;
  },
});
