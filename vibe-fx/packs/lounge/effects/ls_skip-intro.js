// Skip Intro: a streaming "Skip Intro" button slides in, a fingertip presses it (amber fill blooms from the touch), the
// footage scrubs forward with a directional blur while a scrub bar and preview thumbnail race ahead, and play resumes.
FX.def("ls_skip-intro", {
  name: "Skip Intro", cat: "ui",
  desc: "A streaming-style 'Skip Intro' button slides in, a fingertip presses it and amber floods the button, then the footage scrubs forward with a streaking motion blur while a scrub bar and preview thumbnail race ahead.",
  use: "Cutting the waffle, 'let's get to the point', jumping ahead in a story, or poking fun at long intros.",
  needs: [],
  params: { label: "Skip Intro", jump: 70 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-swipe", 0.02, -19, 0.4], ["pv-tick", 0.34, -24, 0.4], ["pv-click", 0.42, -14, 0.4], ["pv-whip", 0.46, -17, 0], ["reverse-whoosh", 0.47, -24, 0], ["pv-thump", 0.68, -18, 0], ["pv-pop2", 0.72, -22, 0.4], ["pv-swipe", 0.92, -22, 0.4]],
  setup(L) {
    const P = this.params;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="lsSkipBlur" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur class="gb" stdDeviation="0 0"/></filter>`;
    L.OV.appendChild(svg);
    const BX = 548, BY = 1350, BW = 380, BH = 104;
    const btn = el("div", "abs", L.OV);
    btn.style.cssText = `left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;border-radius:24px;overflow:hidden;
      background:rgba(28,20,14,.55);border:1.5px solid rgba(246,238,223,.7);backdrop-filter:blur(20px) saturate(1.2);-webkit-backdrop-filter:blur(20px) saturate(1.2);
      box-shadow:0 26px 60px rgba(20,10,3,.5),inset 0 1px 0 rgba(255,240,215,.14);`;
    const fill = el("div", "abs", btn);
    fill.style.cssText = `left:0;top:0;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;background:radial-gradient(closest-side,#FFB066,#FF9A3C 70%,#F08A2C);`;
    const lab = el("div", "abs", btn);
    lab.style.cssText = `inset:0;display:flex;align-items:center;justify-content:center;gap:18px;white-space:nowrap;font:600 36px var(--sans);letter-spacing:-.005em;`;
    const glyph = `<svg width="34" height="34" viewBox="0 0 34 34"><path d="M7 7 L22 17 L7 27 Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M27 7 L27 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    lab.innerHTML = `<span class="g" style="display:flex">${glyph}</span><span class="t">${P.label}</span>`;
    const touch = el("div", "abs", L.OV);
    touch.style.cssText = `left:0;top:0;width:86px;height:86px;margin:-43px 0 0 -43px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(246,238,223,.55),rgba(246,238,223,.18) 60%,rgba(246,238,223,0));border:1.5px solid rgba(246,238,223,.6);`;
    // scrub bar + preview
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = `left:90px;top:1484px;width:840px;height:4px;border-radius:2px;background:rgba(246,238,223,.22);`;
    const prog = el("div", "abs", bar); prog.style.cssText = "left:0;top:0;height:4px;border-radius:2px;background:var(--ivory);";
    const knob = el("div", "abs", bar); knob.style.cssText = "top:-8px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:var(--amber);box-shadow:0 0 0 5px rgba(255,154,60,.22),0 0 18px rgba(255,154,60,.6);";
    const prev = el("div", "abs", L.OV);
    prev.style.cssText = `left:0;top:1222px;width:144px;height:228px;margin-left:-72px;border-radius:14px;overflow:hidden;border:2px solid rgba(246,238,223,.85);
      box-shadow:0 20px 40px rgba(20,10,3,.55);background-size:100% 100%;`;
    const tl = el("div", "abs", L.OV);
    tl.style.cssText = `left:0;top:1186px;width:160px;margin-left:-80px;text-align:center;font:700 22px var(--mono);letter-spacing:.08em;color:var(--ivory);text-shadow:0 2px 10px rgba(20,10,3,.6)`;
    const streak = el("div", "abs", L.OV);
    streak.style.cssText = `inset:0;background:repeating-linear-gradient(0deg,rgba(255,240,215,0) 0 22px,rgba(255,240,215,.06) 22px 24px,rgba(255,240,215,0) 24px 60px);mix-blend-mode:screen;`;
    return { btn, fill, lab, g: lab.querySelector(".g"), t: lab.querySelector(".t"), touch, bar, prog, knob, prev, tl, streak, gb: svg.querySelector(".gb"), BX, BY, BW, BH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    // button: slides in from the right, exits right
    const ein = oExpo(clamp((lt - 0.02) / 0.3)), ex = iCubic(clamp((lt - (d - 0.22)) / 0.18));
    const PRESS = 0.42;
    const pr = lt - PRESS;
    const squash = pr < 0 ? 0 : pr < 0.06 ? oCubic(pr / 0.06) : 1 - oCubic(clamp((pr - 0.06) / 0.2));
    fx(s.btn, Math.min(1, ein * 1.5) * (1 - ex), ex * 6, `translateX(${((1 - ein) * 160 + ex * 140).toFixed(1)}px) scale(${(1 - 0.05 * squash).toFixed(4)})`);
    // touch point
    const tx = s.BX + s.BW * 0.62, ty = s.BY + s.BH * 0.58;
    const ta = clamp((lt - 0.3) / 0.1), tb = clamp((pr - 0.04) / 0.16);
    s.touch.style.opacity = (pr < 0.04 ? oCubic(ta) * 0.9 : (1 - tb) * 0.9).toFixed(3);
    s.touch.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${(pr < 0 ? 1.25 - 0.25 * oCubic(ta) : 0.82 + 0.6 * oCubic(tb)).toFixed(3)})`;
    // amber fill blooms from the touch point
    const fp = oCubic(clamp(pr / 0.22));
    s.fill.style.left = (s.BW * 0.62).toFixed(1) + "px"; s.fill.style.top = (s.BH * 0.58).toFixed(1) + "px";
    s.fill.style.transform = `scale(${(pr > 0 ? fp : 0).toFixed(4)})`;
    s.lab.style.color = pr > 0.06 ? "#1D1611" : "var(--ivory)";
    txt(s.t, pr > 0.3 ? "Intro skipped" : P.label);
    s.g.style.transform = `translateX(${(pr > 0 ? Math.sin(Math.PI * clamp(pr / 0.25)) * 8 : 0).toFixed(1)}px)`;
    // scrub: footage races forward with directional blur, then plays on from the new spot
    const sp = clamp((pr - 0.03) / 0.24), se = ioCubic(sp);
    const jump = Math.round(P.jump * se);
    if (pr > 0.03) L.foot(k.ft + jump);
    const speed = Math.sin(Math.PI * sp);
    const blur = 26 * speed;
    s.gb.setAttribute("stdDeviation", `${blur.toFixed(2)} 0`);
    if (blur > 0.3) L.video({ filter: `url(#lsSkipBlur) brightness(${(1 + 0.12 * speed).toFixed(3)})` });
    s.streak.style.opacity = (speed * 0.9).toFixed(3);
    s.streak.style.backgroundPosition = `0 ${(lt * 900).toFixed(0)}px`;
    // scrub bar + preview thumb (visible around the scrub)
    const bv = Math.min(oCubic(clamp((pr + 0.04) / 0.14)), 1 - oCubic(clamp((pr - 0.42) / 0.16)));
    const f0 = 0.22, f = f0 + 0.24 * se + 0.004 * Math.max(0, pr);
    s.bar.style.opacity = bv.toFixed(3);
    s.prog.style.width = (f * 840).toFixed(1) + "px";
    s.knob.style.left = (f * 840).toFixed(1) + "px";
    const kx = 90 + f * 840;
    s.prev.style.left = kx.toFixed(1) + "px"; s.tl.style.left = kx.toFixed(1) + "px";
    s.prev.style.opacity = bv.toFixed(3); s.tl.style.opacity = bv.toFixed(3);
    s.prev.style.transform = `translateY(${((1 - bv) * 20).toFixed(1)}px) scale(${(0.9 + 0.1 * bv).toFixed(3)})`;
    L.frameEl(s.prev, clamp(k.ft + jump + 4, 0, 357));
    const secs = Math.round(4 + 88 * se);
    txt(s.tl, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`);
  },
});
