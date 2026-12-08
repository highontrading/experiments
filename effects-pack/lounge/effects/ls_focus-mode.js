// Focus Mode: a "Focus" pill with a moon glyph expands; the room softly defocuses and dims behind him while he stays crisp.
FX.def("ls_focus-mode", {
  name: "Focus Mode", cat: "ui",
  desc: "A smoked-glass 'Focus' pill with an amber crescent moon expands into a status banner while the lounge behind him melts into soft bokeh and dims, leaving him crisp and lit.",
  use: "Deep-work, 'cut the noise' or 'pay attention to this' moments, and any line that should isolate the speaker from everything around him.",
  needs: ["cut", "plate"],
  params: { title: "Focus", sub: "Notifications silenced · until 9 pm" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.0, -18], ["pv-pad", 0.06, -22], ["pv-glow", 0.2, -21], ["pv-tick", 0.42, -23], ["pv-reverse", 0.94, -20]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:540px;top:430px;width:0;height:0;";
    w.innerHTML = `
      <div class="pl" style="position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:60px;overflow:hidden;
        background:rgba(26,19,13,.62);border:1px solid rgba(246,238,223,.2);backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);
        box-shadow:0 30px 80px rgba(20,10,3,.55),0 8px 24px rgba(20,10,3,.35),inset 0 1px 0 rgba(255,240,215,.12)">
        <div class="ic" style="position:absolute;left:24px;top:24px;width:72px;height:72px;border-radius:36px;background:radial-gradient(circle at 50% 40%,rgba(255,154,60,.28),rgba(255,154,60,.06));">
          <svg width="72" height="72" viewBox="0 0 72 72" style="position:absolute;left:0;top:0">
            <path class="moon" d="M44.5 46.5 A17 17 0 1 1 33 21.5 A13.5 13.5 0 0 0 44.5 46.5 Z" fill="#FF9A3C" style="filter:drop-shadow(0 0 8px rgba(255,154,60,.7))"/>
            <circle class="st1" cx="47" cy="22" r="1.8" fill="#F6EEDF"/><circle class="st2" cx="53" cy="31" r="1.2" fill="#F6EEDF"/>
          </svg></div>
        <div class="tx" style="position:absolute;left:118px;top:20px;white-space:nowrap">
          <div style="font:400 50px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em"><i>${P.title}</i></div>
          <div class="sub" style="font:500 20px/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-top:10px">${P.sub}</div>
        </div>
        <div class="tg" style="position:absolute;right:26px;top:36px;width:84px;height:48px;border-radius:24px;background:rgba(246,238,223,.14);border:1px solid rgba(246,238,223,.16)">
          <div class="kn" style="position:absolute;left:4px;top:4px;width:38px;height:38px;border-radius:19px;background:var(--ivory);box-shadow:0 4px 10px rgba(20,10,3,.4)"></div>
        </div>
      </div>`;
    const dim = el("div", "abs", L.IB);
    dim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 45% at 52% 58%, rgba(18,11,6,.18), rgba(18,11,6,.62) 100%);";
    const rim = el("div", "abs", L.IB);   // a soft warm key on him so he reads as 'lit' against the dimmed room
    rim.style.cssText = "left:240px;top:620px;width:760px;height:900px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,200,140,.10),rgba(255,200,140,0));mix-blend-mode:screen;";
    // his cut-out, drawn here so a stray matte blob on the seat (bottom-left) can be masked away
    const per = el("div", "person", L.IB);
    const mc = document.createElement("canvas"); mc.width = 270; mc.height = 480; const mg = mc.getContext("2d");
    mg.fillStyle = "#fff"; mg.fillRect(0, 0, 270, 480); mg.filter = "blur(4px)"; mg.fillStyle = "#000"; mg.fillRect(-20, 436, 196, 80);
    per.style.cssText += `;-webkit-mask-image:url(${mc.toDataURL()});mask-image:url(${mc.toDataURL()});-webkit-mask-size:100% 100%;mask-size:100% 100%;`;
    return { per, w, pl: w.querySelector(".pl"), ic: w.querySelector(".ic"), tx: w.querySelector(".tx"), sub: w.querySelector(".sub"),
      tg: w.querySelector(".tg"), kn: w.querySelector(".kn"), tgBg: w.querySelector(".tg"), moon: w.querySelector(".moon"), dim, rim };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // room: plate behind his cut-out so the blur never smears his silhouette
    const fo = Math.min(ioCubic(clamp((lt - 0.04) / 0.36)), 1 - ioCubic(clamp((lt - (d - 0.24)) / 0.24)));
    const on = fo > 0.001;
    if (on) {
      L.video({ hide: true }); L.plate(true, `blur(${(16 * fo).toFixed(2)}px) brightness(${(1 - 0.18 * fo).toFixed(3)}) saturate(${(1 - 0.15 * fo).toFixed(3)})`);
      L.person(s.per, k.ft);
      L.cam({ s: 1 + 0.025 * fo });
    }
    fx(s.dim, fo); fx(s.rim, fo);
    // pill: circle pops, then expands to the banner
    const pop = spring(lt, 0.62, 18);
    const ex = oExpo(clamp((lt - 0.16) / 0.38));
    const out = k.out(0.2, iCubic);
    const Wd = lerp(120, 760, ex * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.18))));
    s.pl.style.width = Wd.toFixed(1) + "px"; s.pl.style.left = (-Wd / 2).toFixed(1) + "px";
    fx(s.w, clamp(pop * 1.6) * (1 - out), out * 6, `translateY(${((1 - pop) * -30 - out * 24).toFixed(1)}px) scale(${(0.6 + 0.4 * pop).toFixed(3)})`);
    const ta = clamp((lt - 0.3) / 0.2) * (1 - clamp((lt - (d - 0.36)) / 0.1));
    fx(s.tx, oCubic(ta), 0, `translateX(${((1 - oCubic(ta)) * -16).toFixed(1)}px)`);
    s.tg.style.opacity = ta.toFixed(3);
    // toggle flips on, the moon rotates in
    const tgp = spring(lt - 0.42, 0.6, 22);
    s.kn.style.transform = `translateX(${(tgp * 36).toFixed(1)}px)`;
    const tc = clamp(tgp);
    s.tgBg.style.background = `rgba(${lerp(246, 255, tc).toFixed(0)},${lerp(238, 154, tc).toFixed(0)},${lerp(223, 60, tc).toFixed(0)},${lerp(0.14, 0.85, tc).toFixed(3)})`;
    const mr = spring(lt - 0.04, 0.55, 16);
    s.moon.style.transformOrigin = "36px 36px";
    s.moon.style.transform = `rotate(${((1 - mr) * -70).toFixed(1)}deg) scale(${(0.5 + 0.5 * mr).toFixed(3)})`;
  },
});
