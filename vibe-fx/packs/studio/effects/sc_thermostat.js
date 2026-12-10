// Thermostat: a round smart thermostat appears on the wall beside him; the knurled ring turns, the set point drops from 22
// to 17 degrees, the shot cools with it, then everything returns.
FX.def("sc_thermostat", {
  name: "Thermostat", cat: "ui",
  desc: "A round smart thermostat with a knurled steel ring appears on the wall beside him; the ring turns, the set point rolls down from 22 to 17 degrees as ice-blue ticks light up, and the whole shot cools with it before returning.",
  use: "Mood shifts, 'cool it down', calm-down or temperature-of-the-room moments, smart-home and product talk.",
  needs: [],
  params: { from: 22, to: 17, unit: "°C" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-tick", 0.18, -24, -0.4], ["pv-tick2", 0.25, -24, -0.4], ["pv-tick", 0.32, -24, -0.4], ["pv-tick2", 0.39, -24, -0.4], ["pv-tick", 0.46, -24, -0.4], ["pv-glass", 0.52, -20, -0.2], ["pv-reverse", 0.98, -22, -0.3]],
  setup(L) {
    const P = this.params;
    const D = 390, FD = 304;
    const ang = (T) => -135 + (T - 10) / 20 * 270;
    const w = el("div", "abs", L.OV);
    w.style.cssText = `left:${300 - D / 2}px;top:${672 - D / 2}px;width:${D}px;height:${D}px;transform-origin:50% 50%`;
    let ticks = "";
    for (let i = 0; i <= 60; i++) { const T = 10 + i / 3, a = ang(T);
      ticks += `<line class="tk" data-t="${T.toFixed(3)}" x1="0" y1="${-FD / 2 + 18}" x2="0" y2="${-FD / 2 + (i % 3 ? 30 : 36)}" stroke="rgba(245,247,246,.28)" stroke-width="${i % 3 ? 2 : 3}" stroke-linecap="round" transform="rotate(${a.toFixed(2)})"/>`; }
    w.innerHTML = `
      <div style="position:absolute;inset:-6px;border-radius:50%;box-shadow:24px 36px 60px rgba(38,56,70,.34),8px 12px 20px rgba(38,56,70,.2)"></div>
      <div class="rg" style="position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.0) 0deg 1.4deg,rgba(18,24,32,.10) 1.4deg 2.8deg),conic-gradient(from 210deg,#F4F6F7,#9FAEB8 22%,#E9EEF0 40%,#7F8F9A 62%,#DDE4E8 80%,#F4F6F7)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 24%,rgba(255,255,255,.55),rgba(255,255,255,0) 45%)"></div>
      <div class="fc" style="position:absolute;left:${(D - FD) / 2}px;top:${(D - FD) / 2}px;width:${FD}px;height:${FD}px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#2A3540,#151B22 70%);box-shadow:inset 0 3px 10px rgba(0,0,0,.55),0 0 0 2px rgba(18,24,32,.45);overflow:hidden">
        <div class="cool" style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 70%,rgba(150,190,220,.38),rgba(150,190,220,0) 70%);opacity:0"></div>
        <svg width="${FD}" height="${FD}" viewBox="${-FD / 2} ${-FD / 2} ${FD} ${FD}" style="position:absolute;left:0;top:0">${ticks}
          <g class="mk"><line x1="0" y1="${-FD / 2 + 12}" x2="0" y2="${-FD / 2 + 44}" stroke="#F5F7F6" stroke-width="5" stroke-linecap="round"/></g>
          <g transform="rotate(${ang(P.from).toFixed(2)})"><circle cx="0" cy="${-FD / 2 + 52}" r="5.5" fill="#B8703F"/></g></svg>
        <div style="position:absolute;left:0;right:0;top:78px;text-align:center;font:500 18px var(--mono);letter-spacing:.22em;color:rgba(245,247,246,.62)">SET</div>
        <div style="position:absolute;left:0;right:0;top:98px;display:flex;justify-content:center;align-items:flex-start;color:var(--ivory)">
          <div style="position:relative;height:112px;width:150px;overflow:hidden"><div class="ro" style="font:600 108px/112px var(--sans);letter-spacing:-.04em;text-align:center"></div></div>
          <span style="position:absolute;left:${FD / 2 + 66}px;top:14px;font:500 34px var(--sans);color:rgba(245,247,246,.8)">°</span></div>
        <div class="st" style="position:absolute;left:0;right:0;top:218px;text-align:center;font:600 19px var(--mono);letter-spacing:.2em;color:#BFD6E6"></div>
      </div>`;
    const ro = w.querySelector(".ro");
    for (let T = P.from; T >= P.to; T--) el("div", "", ro, String(T));
    const tint = el("div", "abs", L.IF);
    tint.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,rgba(88,138,186,.95),rgba(110,156,198,.95));mix-blend-mode:soft-light;opacity:0";
    const q = (c) => w.querySelector(c);
    return { P, ang, w, rg: q(".rg"), mk: q(".mk"), ro, st: q(".st"), cool: q(".cool"), tks: [...w.querySelectorAll(".tk")], tint };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = s.P;
    const pin = spring(lt, 0.66, 15), pout = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - pout), pout * 6, `scale(${(0.7 + 0.3 * pin - 0.12 * pout).toFixed(4)}) rotate(${((1 - pin) * -20).toFixed(2)}deg)`);
    // set point turns down (stepped like a real detent dial, softened)
    const turn = ioCubic(clamp((lt - 0.14) / 0.42));
    const T = lerp(P.from, P.to, turn);
    s.rg.style.transform = `rotate(${(-(P.from - T) * 9).toFixed(2)}deg)`;
    s.mk.setAttribute("transform", `rotate(${s.ang(T).toFixed(2)})`);
    s.ro.style.transform = `translateY(${(-(P.from - T) * 112).toFixed(1)}px)`;
    s.tks.forEach(t => { const tt = +t.dataset.t, on = tt >= T - 0.01 && tt <= P.from + 0.01;
      t.setAttribute("stroke", on ? "#CFE3F2" : "rgba(245,247,246,.2)"); t.setAttribute("stroke-width", on ? "3.4" : "2"); });
    txt(s.st, turn > 0.02 ? "COOLING" : "HOLD 22.0");
    const cool = clamp((lt - 0.2) / 0.4);
    const c = ioCubic(cool) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.3)));
    s.cool.style.opacity = c.toFixed(3);
    // the shot cools with it
    if (c > 0.002) { L.video({ filter: `saturate(${(1 - 0.3 * c).toFixed(3)}) brightness(${(1 - 0.04 * c).toFixed(3)}) hue-rotate(${(-6 * c).toFixed(2)}deg)` }); }
    s.tint.style.opacity = (0.8 * c).toFixed(3);
  },
});
