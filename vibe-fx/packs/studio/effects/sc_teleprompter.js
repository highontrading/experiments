// Teleprompter: a tinted beam-splitter glass rises in front of the lens; his line scrolls up, first mirrored like a
// prompter monitor, then it flips to read correctly while a copper reading marker holds the current line.
FX.def("sc_teleprompter", {
  name: "Teleprompter", cat: "ui",
  desc: "A tinted teleprompter glass rises in front of the lens with its hood and readouts; his script scrolls up in big serif type, mirrored at first like a real prompter, then flips to read correctly as a copper marker tracks the live line.",
  use: "Behind-the-scenes, public-speaking or 'what I tell myself before I hit record' moments; any time a line should read like a script.",
  needs: [],
  params: { lines: ["Talk to one", "person, <i>not</i>", "a crowd.", "Slow down.", "Let it land."], wpm: "128 WPM" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0], ["pv-thump", 0.12, -19, 0], ["pv-whip", 0.3, -18, 0], ["pv-typing", 0.42, -24, -0.2], ["pv-tick", 0.62, -22, -0.3], ["pv-tick2", 0.86, -22, -0.3], ["pv-reverse", 0.98, -20, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:66px;top:792px;width:888px;height:660px;";
    w.innerHTML = `
      <div class="gl" style="position:absolute;inset:0;border-radius:30px;overflow:hidden;
        background:linear-gradient(180deg,rgba(22,30,38,.80),rgba(18,24,32,.70) 60%,rgba(18,24,32,.78));
        border:1px solid rgba(245,247,246,.2);backdrop-filter:blur(10px) saturate(.9);-webkit-backdrop-filter:blur(10px) saturate(.9);
        box-shadow:0 40px 90px rgba(38,56,70,.34),0 10px 26px rgba(38,56,70,.2),inset 0 1px 0 rgba(255,255,255,.14)">
        <div class="sh" style="position:absolute;top:-60px;bottom:-60px;width:220px;background:linear-gradient(90deg,transparent,rgba(245,247,246,.08),transparent);transform:skewX(-20deg)"></div>
        <div style="position:absolute;left:0;right:0;top:0;height:74px;border-bottom:1px solid rgba(245,247,246,.12);display:flex;align-items:center;justify-content:space-between;padding:0 34px;
          font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.66)">
          <span style="display:flex;align-items:center;gap:12px"><span style="width:8px;height:8px;border-radius:50%;background:#F5F7F6"></span>PROMPTER · TAKE 03</span>
          <span class="wp">${P.wpm}</span></div>
        <div class="vp" style="position:absolute;left:0;right:0;top:74px;bottom:0;overflow:hidden;perspective:1400px;
          -webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 26%,#000 74%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 26%,#000 74%,transparent 100%)">
          <div class="fl" style="position:absolute;left:0;right:0;top:0;bottom:0;transform-origin:50% 50%">
            <div class="sc" style="position:absolute;left:116px;right:40px;top:0">
              ${P.lines.map(l => `<div class="ln serif" style="font-size:112px;line-height:126px;color:#F5F7F6;white-space:nowrap;letter-spacing:-.012em">${l}</div>`).join("")}
            </div></div></div>
        <div class="rl" style="position:absolute;left:66px;right:34px;top:${74 + 293}px;height:1px;background:linear-gradient(90deg,rgba(245,247,246,.28),rgba(245,247,246,0))"></div>
        <div class="mk" style="position:absolute;left:44px;top:${74 + 293 - 15}px;width:0;height:0;border-top:15px solid transparent;border-bottom:15px solid transparent;border-left:24px solid var(--copper)"></div>
      </div>`;
    const q = (c) => w.querySelector(c);
    return { w, gl: q(".gl"), sh: q(".sh"), fl: q(".fl"), sc: q(".sc"), lns: [...w.querySelectorAll(".ln")], mk: q(".mk"), rl: q(".rl") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // rise from below (spring), drop away on exit
    const rin = spring(lt, 0.92, 16), rout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const y = (1 - rin) * 900 + rout * 900;
    fx(s.w, clamp(lt / 0.06) * (1 - clamp((rout - .7) / .3)), 0, `translateY(${y.toFixed(1)}px)`);
    // mirrored -> flips to correct around 0.28..0.5
    const fp = ioCubic(clamp((lt - 0.28) / 0.22));
    const ang = 180 * (1 - fp);
    s.fl.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    s.fl.style.backfaceVisibility = "visible";
    // scroll: lines move up continuously; reading line at y 293 inside the viewport (center of line i at 63 + 126 i)
    const sp = clamp(lt / (d - 0.05)), scroll = lerp(-0.5, 2.3, 0.45 * sp + 0.55 * ioSine(sp));
    const top = 293 - 63 - scroll * 126;
    s.sc.style.transform = `translateY(${top.toFixed(1)}px)`;
    s.lns.forEach((ln, i) => { const dist = Math.abs(i - scroll); ln.style.opacity = (0.34 + 0.66 * clamp(1 - dist * 0.9)).toFixed(3); });
    // copper marker + reading rule land after the flip
    const mk = spring(lt - 0.46, 0.55, 18);
    s.mk.style.transform = `translateX(${((1 - mk) * -30).toFixed(1)}px)`;
    s.mk.style.opacity = clamp(mk * 1.5).toFixed(3);
    s.rl.style.transformOrigin = "0 50%"; s.rl.style.transform = `scaleX(${oExpo(clamp((lt - 0.5) / 0.3)).toFixed(3)})`;
    // glass sheen
    const shp = ioCubic(clamp((lt - 0.1) / 0.8));
    s.sh.style.left = lerp(-300, 1000, shp).toFixed(1) + "px";
  },
});
