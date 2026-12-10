// Hanging Sign: a cream enamel shop sign on two fine champagne chains swings in from the side, rocks on its chains,
// settles, and its word letterpresses in with an ember dot.
FX.def("pk_hanging-sign", {
  name: "Hanging Sign", cat: "text",
  desc: "A cream enamel shop sign hung on two fine champagne chains swings in from off-frame like a pendulum, rocks and settles level in front of him while its serif word presses in letter by letter and an ember dot lands; then it is hoisted out of frame.",
  use: "Status lines and openers: 'Open', 'Now booking', 'Sold out', 'New in'. Any one-word announcement that should feel physical.",
  needs: [],
  params: { kicker: "The atelier is", word: "Open", foot: "Mon — Sat · 10 to 7" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16, -0.6], ["pv-glass", 0.2, -24, 0.1], ["pv-thump", 0.36, -22, 0.5], ["pv-tick", 0.42, -24, -0.2], ["pv-tick2", 0.5, -24, 0.2], ["pv-pop", 0.72, -20], ["pv-whip", 1.02, -20]],
  setup(L) {
    const P = this.params;
    const PX = 540, PY = -60, SY = 1140, SW = 560, SH = 300, EYE = 222;
    const rig = el("div", "abs", L.OV);
    rig.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:${PX}px ${PY}px;`;
    const chainSvg = (h) => `<svg width="18" height="${h}" style="position:absolute;left:0;top:0;overflow:visible">
      <defs><linearGradient id="hs-g" x1="0" x2="1"><stop offset="0" stop-color="#8F6A36"/><stop offset=".45" stop-color="#F1D9A8"/><stop offset="1" stop-color="#A57C43"/></linearGradient>
      <pattern id="hs-ch" width="18" height="30" patternUnits="userSpaceOnUse">
        <ellipse cx="9" cy="8" rx="5.2" ry="9" fill="none" stroke="url(#hs-g)" stroke-width="2.6"/>
        <rect x="7.6" y="16" width="2.8" height="16" rx="1.4" fill="url(#hs-g)"/></pattern></defs>
      <rect x="0" y="0" width="18" height="${h}" fill="url(#hs-ch)"/></svg>`;
    const chains = [-EYE, EYE].map(dx => { const c = el("div", "abs", rig); c.style.cssText = `left:${PX + dx - 9}px;top:${PY}px;width:18px;height:${SY - PY + 10}px;filter:drop-shadow(4px 8px 6px rgba(110,26,49,.25));-webkit-mask-image:linear-gradient(180deg,transparent 400px,#000 520px);mask-image:linear-gradient(180deg,transparent 400px,#000 520px);`;
      c.innerHTML = chainSvg(SY - PY + 10); return c; });
    const sign = el("div", "abs", rig);
    sign.style.cssText = `left:${PX - SW / 2}px;top:${SY}px;width:${SW}px;height:${SH}px;transform-origin:50% 0;`;
    sign.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:22px;background:linear-gradient(172deg,#FFFBF6 0%,#FBEEE4 58%,#F1DDD0 100%);
        box-shadow:0 40px 70px rgba(110,26,49,.30),0 12px 24px rgba(110,26,49,.18),inset 0 2px 0 rgba(255,255,255,.9),inset 0 -6px 14px rgba(142,36,64,.08);overflow:hidden">
        <svg width="${SW}" height="${SH}" style="position:absolute;inset:0;opacity:.32;mix-blend-mode:multiply"><filter id="hs-fib"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="12"/>
          <feColorMatrix values="0 0 0 0 .6  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .3 0"/></filter><rect width="100%" height="100%" filter="url(#hs-fib)"/></svg>
        <div style="position:absolute;inset:18px;border-radius:12px;box-shadow:inset 0 0 0 2px #C9A56A, inset 0 0 0 7px rgba(255,251,246,0), inset 0 0 0 8px rgba(184,137,74,.55)"></div>
        <div style="position:absolute;left:-30%;top:0;width:40%;height:100%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0));" class="gl"></div>
      </div>
      <div style="position:absolute;left:0;right:0;top:46px;text-align:center;font:700 21px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:var(--wine)" class="kk">${P.kicker}</div>
      <div class="wd" style="position:absolute;left:0;right:0;top:66px;text-align:center;font:italic 400 150px/1 var(--serif);color:var(--wine);white-space:nowrap;letter-spacing:-.01em"></div>
      <div style="position:absolute;left:0;right:0;bottom:36px;text-align:center;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)" class="ft">${P.foot}</div>
      ${[-EYE, EYE].map(dx => `<div style="position:absolute;left:${SW / 2 + dx - 13}px;top:-13px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F6E2B8,#B8894A 70%,#8F6A36);box-shadow:0 3px 6px rgba(110,26,49,.3)"><div style="position:absolute;inset:8px;border-radius:50%;background:#7A5A2E"></div></div>`).join("")}`;
    const wd = sign.querySelector(".wd");
    const letters = splitChars(wd, P.word);
    const dot = el("span", "", wd); dot.style.cssText = "display:inline-block;width:22px;height:22px;border-radius:50%;background:var(--ember);margin-left:10px;vertical-align:8px;";
    return { rig, sign, chains, letters, dot, gl: sign.querySelector(".gl"), kk: sign.querySelector(".kk"), ft: sign.querySelector(".ft") };
  },
  frame(k, L, s) {
    const lt = Math.max(0, k.lt);
    // pendulum swing in from the left, damped
    const th = -34 * Math.exp(-3.1 * lt) * Math.cos(8.6 * lt);
    const ex = k.out(0.22, iCubic);
    s.rig.style.transform = `translateY(${(-ex * 1450).toFixed(1)}px) rotate(${th.toFixed(3)}deg)`;
    s.rig.style.opacity = (clamp(k.lt / 0.04 + 1)).toFixed(3);
    // the sign stays nearly level on its parallel chains, with a lagging tilt
    const lag = -34 * Math.exp(-3.1 * Math.max(0, lt - 0.06)) * Math.cos(8.6 * Math.max(0, lt - 0.06));
    s.sign.style.transform = `rotate(${(-th + lag * 0.12).toFixed(3)}deg)`;
    const mb = Math.min(6, Math.abs(34 * 8.6 * Math.exp(-3.1 * lt) * Math.sin(8.6 * lt)) / 70);
    s.rig.style.filter = mb + ex * 6 > 0.3 ? `blur(${(mb * 0.5 + ex * 6).toFixed(2)}px)` : "none";
    // letterpress: letters press in
    s.letters.forEach((c, i) => { const p = clamp((lt - 0.32 - i * 0.06) / 0.2);
      const e = oCubic(p); fx(c, e, (1 - e) * 10, `translateY(${((1 - oBack(p, 1.6)) * 24).toFixed(1)}px) scale(${(1.25 - 0.25 * oCubic(p)).toFixed(3)})`); });
    const dp = oBack(clamp((lt - 0.72) / 0.18), 3);
    fx(s.dot, clamp(dp * 3), 0, `scale(${Math.max(0, dp).toFixed(3)})`);
    fx(s.kk, oCubic(clamp((lt - 0.24) / 0.2)), 0);
    fx(s.ft, oCubic(clamp((lt - 0.5) / 0.2)), 0);
    s.gl.style.transform = `translateX(${(ioCubic(clamp((lt - 0.55) / 0.5)) * 900).toFixed(1)}px) skewX(-14deg)`;
  },
});
