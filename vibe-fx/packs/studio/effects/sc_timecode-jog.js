// Timecode Jog: a graphite edit console with a jog wheel and a frame strip slides in beside him, a burnt-in timecode
// appears above his head; the wheel is spun back and the footage steps frame by frame backwards, then forwards,
// the counter ticking each frame, before playback resumes.
FX.def("sc_timecode-jog", {
  name: "Timecode Jog", cat: "camera",
  desc: "A graphite edit console with a knurled jog wheel and a strip of frame thumbnails slides in beside him while a burnt-in timecode appears above his head; the wheel turns and the footage steps back frame by frame, then shuttles forward, the counter ticking every frame.",
  use: "Editing tutorials, 'watch that again' moments, replays of a tiny detail, or any behind-the-edit beat.",
  needs: [],
  params: { back: 8 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-tick", 0.22, -19, -0.3], ["pv-tick2", 0.27, -21, -0.3], ["pv-tick", 0.31, -19, -0.3], ["pv-tick2", 0.36, -21, -0.3], ["pv-tick", 0.4, -19, -0.3], ["pv-tick2", 0.45, -21, -0.3], ["pv-tick", 0.49, -19, -0.3], ["pv-reverse", 0.56, -22, -0.2], ["pv-click", 0.9, -18, -0.3], ["pv-whip", 1.0, -21, -0.3]],
  setup(L) {
    const w = el("div", "abs card-dark", L.OV);
    w.style.cssText += "left:58px;top:446px;width:410px;height:540px;border-radius:30px;overflow:hidden;";
    const TW = 66, TH = 118;
    w.innerHTML = `<div style="position:absolute;left:28px;right:28px;top:26px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:500 20px var(--mono);letter-spacing:.18em;color:rgba(245,247,246,.7)">DECK A</div>
        <div class="md" style="font:600 20px var(--mono);letter-spacing:.14em;color:var(--ivory)">▶ PLAY</div></div>
      <div style="position:absolute;left:22px;top:70px;width:366px;height:${TH}px">
        ${[0, 1, 2, 3, 4].map(i => `<div class="th" style="position:absolute;left:${i * (TW + 9)}px;top:0;width:${TW}px;height:${TH}px;border-radius:8px;background-color:#26313B;background-size:${1080 * TH / 1920 * 1.0}px ${TH}px;background-position:center;
          ${i === 2 ? "box-shadow:0 0 0 3px #F5F7F6,0 10px 20px rgba(0,0,0,.4)" : "opacity:.55"}"></div>`).join("")}</div>
      <div style="position:absolute;left:0;right:0;top:${70 + TH + 12}px;text-align:center;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(245,247,246,.6)" class="df">±0 FR</div>
      <div style="position:absolute;left:${205 - 140}px;top:240px;width:280px;height:280px">
        <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 40% 30%,#3A4652,#151B22 70%);box-shadow:0 18px 40px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.12)"></div>
        <div class="wh" style="position:absolute;inset:0">
          <svg width="280" height="280" viewBox="-140 -140 280 280" style="position:absolute;inset:0">
            ${[...Array(60)].map((_, i) => { const a = i * 6 * Math.PI / 180; return `<line x1="${(Math.cos(a) * 124).toFixed(1)}" y1="${(Math.sin(a) * 124).toFixed(1)}" x2="${(Math.cos(a) * (i % 5 ? 132 : 136)).toFixed(1)}" y2="${(Math.sin(a) * (i % 5 ? 132 : 136)).toFixed(1)}" stroke="rgba(245,247,246,${i % 5 ? .28 : .6})" stroke-width="2"/>`; }).join("")}
            <circle r="104" fill="url(#scTjG)" stroke="rgba(255,255,255,.08)"/>
            <defs><radialGradient id="scTjG" cx="38%" cy="30%"><stop offset="0" stop-color="#4A5662"/><stop offset="1" stop-color="#1B232C"/></radialGradient></defs>
            <circle cx="0" cy="-70" r="20" fill="#151B22" stroke="rgba(255,255,255,.1)"/><circle cx="0" cy="-70" r="15" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>
            <circle cx="0" cy="-118" r="5" fill="var(--copper)"/>
          </svg></div>
        <div style="position:absolute;left:110px;top:110px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3C4B57,#1B232C);box-shadow:inset 0 1px 0 rgba(255,255,255,.15)"></div></div>`;
    const bi = el("div", "abs", L.IF);
    bi.style.cssText = "left:432px;top:372px;width:440px;display:flex;justify-content:center;";
    bi.innerHTML = `<div style="background:rgba(10,13,17,.78);padding:10px 20px;border-radius:6px;display:flex;gap:18px;align-items:baseline">
      <span style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(245,247,246,.65)">TCR</span>
      <span class="tc" style="font:700 34px var(--mono);letter-spacing:.06em;color:#F5F7F6">00:00:00:00</span></div>`;
    return { w, th: [...w.querySelectorAll(".th")], wh: w.querySelector(".wh"), md: w.querySelector(".md"), df: w.querySelector(".df"), bi, tc: bi.querySelector(".tc") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const nat = (tt) => Math.floor(tt * 24 + 1e-6);
    const f0 = nat(k.t0 + 0.2), fEnd = nat(k.t0 + 0.9);
    let f, mode = "▶ PLAY";
    if (lt < 0.2 || lt >= 0.9) f = nat(k.t);
    else if (lt < 0.56) { f = f0 - Math.min(P.back, Math.floor((lt - 0.2) / 0.044)); mode = "◀ JOG"; }
    else { const p = ioCubic(clamp((lt - 0.58) / 0.3)); f = Math.round(lerp(f0 - P.back, fEnd, p)); mode = "▶▶ SHUTTLE"; }
    f = clamp(f, 0, 357);
    L.foot(f);
    // console
    const cin = spring(lt, 0.74, 15), cout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - cout), cout * 8, `translateX(${((1 - cin) * -480 - cout * 60).toFixed(1)}px)`);
    s.th.forEach((e, i) => { const ff = clamp(f + (i - 2) * 2, 0, 357); L.frameEl(e, ff); e.style.backgroundSize = `${(1080 * 118 / 1920 * 1.9).toFixed(0)}px ${(118 * 1.9).toFixed(0)}px`; e.style.backgroundPosition = "56% 32%"; });
    // wheel angle follows the displayed frame offset from natural time
    const off = f - nat(k.t);
    s.wh.style.transform = `rotate(${(off * 14 + lt * 30).toFixed(2)}deg)`;
    txt(s.md, mode);
    txt(s.df, `${off > 0 ? "+" : off < 0 ? "−" : "±"}${Math.abs(off)} FR`);
    // burnt-in timecode
    const bi = oQuint(clamp((lt - 0.06) / 0.2));
    fx(s.bi, bi * (1 - cout), 0, `translateY(${((1 - bi) * -12).toFixed(1)}px)`);
    const ss = Math.floor(f / 24), ff = f % 24;
    txt(s.tc, `00:00:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`);
  },
});
