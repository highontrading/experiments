// Lighting Diagram: a glass card draws an overhead lighting plan stroke by stroke (seamless, chair + subject, camera, key
// softbox, fill panel); the copper key beam and the fill beam sweep onto him and the real shot gently lifts as each light lands.
FX.def("sc_lighting-diagram", {
  name: "Lighting Diagram", cat: "ui",
  desc: "A frosted card draws an overhead lighting plan line by line: the seamless, his chair, the camera, a key softbox and a fill panel, then a copper key beam and a soft fill beam sweep onto him while the real shot brightens as each light lands.",
  use: "Behind-the-scenes, photography and filmmaking tutorials, studio setups, or any 'how this shot was lit' moment.",
  needs: [],
  params: { title: "Lighting plan", label: "Set 04 · Key + fill" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-glass", 0.06, -22, -0.4], ["pv-typing", 0.16, -25, -0.3], ["pv-click", 0.42, -19, -0.4], ["pv-glow", 0.56, -18, -0.3], ["pv-click", 0.74, -20, 0.2], ["pv-shimmer", 0.86, -22, 0.2], ["pv-whip", 1.42, -19, -0.5]],
  setup(L) {
    const P = this.params;
    const card = el("div", "glass abs", L.OV);
    card.style.cssText += "left:62px;top:390px;width:484px;padding:28px 26px 22px 30px;transform-origin:0 50%;";
    const NS = "http://www.w3.org/2000/svg";
    card.innerHTML = `
      <div class="label" style="color:rgba(18,24,32,.72)">${P.label}</div>
      <div class="serif" style="font-size:54px;line-height:1;margin-top:10px;color:var(--ink)">Lighting <i>plan</i></div>
      <svg class="dg" width="428" height="437" viewBox="6 6 392 400" style="display:block;margin-top:14px;overflow:visible">
        <defs>
          <pattern id="scLdGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(18,24,32,.07)" stroke-width="1"/></pattern>
          <radialGradient id="scLdKey" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(78 132) scale(190)"><stop offset="0" stop-color="#B8703F" stop-opacity=".42"/><stop offset="1" stop-color="#B8703F" stop-opacity="0"/></radialGradient>
          <radialGradient id="scLdFill" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(352 238) scale(190)"><stop offset="0" stop-color="#6F8492" stop-opacity=".34"/><stop offset="1" stop-color="#6F8492" stop-opacity="0"/></radialGradient>
        </defs>
        <rect class="gridr" x="0" y="0" width="404" height="440" rx="14" fill="url(#scLdGrid)"/>
        <path class="s bd" d="M 26 96 C 60 34, 344 34, 378 96" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        <text class="t" x="202" y="30" text-anchor="middle" style="font:500 20px var(--mono);letter-spacing:.16em" fill="rgba(18,24,32,.72)">SEAMLESS</text>
        <g class="kb"><path d="M 78 132 L 222 196 L 196 248 Z" fill="url(#scLdKey)"/><path d="M 78 132 L 209 222" stroke="var(--copper)" stroke-width="2.5" stroke-dasharray="6 6"/></g>
        <g class="fb"><path d="M 352 238 L 224 206 L 222 250 Z" fill="url(#scLdFill)"/><path d="M 352 238 L 223 228" stroke="var(--steel)" stroke-width="2" stroke-dasharray="4 7"/></g>
        <rect class="s ch" x="184" y="204" width="56" height="54" rx="12" fill="rgba(110,65,38,.16)" stroke="var(--walnut)" stroke-width="3"/>
        <path class="s chb" d="M 186 260 L 238 260" stroke="var(--walnut)" stroke-width="7" stroke-linecap="round"/>
        <circle class="s hd" cx="212" cy="226" r="17" fill="#F5F7F6" stroke="var(--ink)" stroke-width="3"/>
        <path class="s nose" d="M 212 209 L 207 199 L 217 199 Z" fill="var(--ink)"/>
        <g class="kl"><rect x="44" y="118" width="74" height="22" rx="4" transform="rotate(32 78 132)" fill="var(--ink)"/><circle cx="66" cy="152" r="4" fill="var(--ink)"/></g>
        <text class="t kt" x="16" y="186" style="font:700 20px var(--mono);letter-spacing:.1em" fill="var(--ink)">KEY</text>
        <text class="t kt2" x="16" y="208" style="font:500 20px var(--mono);letter-spacing:.06em" fill="rgba(18,24,32,.72)">OCTA 120</text>
        <g class="fl"><rect x="340" y="206" width="20" height="66" rx="3" transform="rotate(-14 352 238)" fill="none" stroke="var(--ink)" stroke-width="3"/></g>
        <text class="t ft" x="388" y="300" text-anchor="end" style="font:700 20px var(--mono);letter-spacing:.1em" fill="var(--ink)">FILL</text>
        <text class="t ft2" x="388" y="322" text-anchor="end" style="font:500 20px var(--mono);letter-spacing:.06em" fill="rgba(18,24,32,.72)">−2 STOPS</text>
        <path class="s cl" d="M 212 372 L 212 268" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 7"/>
        <g class="cam"><rect x="186" y="378" width="52" height="34" rx="7" fill="var(--ink)"/><path d="M 198 378 L 204 368 L 220 368 L 226 378 Z" fill="var(--ink)"/><circle cx="212" cy="395" r="9" fill="none" stroke="#F5F7F6" stroke-width="2.5"/></g>
        <text class="t ct" x="252" y="402" style="font:500 20px var(--mono);letter-spacing:.06em" fill="rgba(18,24,32,.78)">CAM · 35MM</text>
        <text class="t dt" x="200" y="330" text-anchor="end" style="font:500 20px var(--mono)" fill="rgba(18,24,32,.6)">2.4 M</text>
      </svg>`;
    // light spill on the real shot (in front of him, screen blend)
    const keyL = el("div", "abs", L.IF);
    keyL.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(60% 40% at 18% 40%,rgba(255,236,218,.30),rgba(255,236,218,0) 70%);";
    const fillL = el("div", "abs", L.IF);
    fillL.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(50% 36% at 96% 52%,rgba(220,232,240,.22),rgba(220,232,240,0) 70%);";
    const q = (c) => card.querySelector(c), qa = (c) => [...card.querySelectorAll(c)];
    const strokes = qa(".s");
    strokes.forEach(p => { const len = p.getTotalLength ? p.getTotalLength() : 300; p.dataset.len = len; p.style.strokeDasharray = `${len} ${len}`; });
    return { card, keyL, fillL, strokes, bd: q(".bd"), ch: q(".ch"), chb: q(".chb"), hd: q(".hd"), nose: q(".nose"), cl: q(".cl"),
      kl: q(".kl"), fl: q(".fl"), cam: q(".cam"), kb: q(".kb"), fb: q(".fb"), gridr: q(".gridr"),
      texts: { SEAM: qa(".t")[0], kt: q(".kt"), kt2: q(".kt2"), ft: q(".ft"), ft2: q(".ft2"), ct: q(".ct"), dt: q(".dt") } };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ci = spring(lt, 0.8, 15), ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.card, clamp(ci * 2) * (1 - ex), ex * 6, `translateX(${((1 - ci) * -90 - ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    const draw = (p, t0, dur) => { const len = +p.dataset.len, e = ioCubic(clamp((lt - t0) / dur)); p.style.strokeDashoffset = (len * (1 - e)).toFixed(1); p.style.opacity = e > 0 ? 1 : 0; return e; };
    const pop = (g, t0) => { const e = spring(lt - t0, 0.6, 18); g.style.opacity = clamp(e * 2).toFixed(3); g.style.transformBox = "fill-box"; g.style.transformOrigin = "50% 50%"; g.style.transform = `scale(${e.toFixed(3)})`; return e; };
    const fade = (t, t0) => { const e = oCubic(clamp((lt - t0) / 0.16)); t.style.opacity = e.toFixed(3); };
    s.gridr.style.opacity = oCubic(clamp((lt - 0.08) / 0.2)).toFixed(3);
    draw(s.bd, 0.1, 0.24); fade(s.texts.SEAM, 0.2);
    draw(s.ch, 0.2, 0.2); draw(s.chb, 0.26, 0.12); draw(s.hd, 0.28, 0.16); pop(s.nose, 0.36);
    pop(s.cam, 0.32); draw(s.cl, 0.36, 0.16); fade(s.texts.ct, 0.4); fade(s.texts.dt, 0.46);
    pop(s.kl, 0.42); fade(s.texts.kt, 0.48); fade(s.texts.kt2, 0.52);
    pop(s.fl, 0.6); fade(s.texts.ft, 0.64); fade(s.texts.ft2, 0.68);
    // beams sweep onto him (rotate from aside to aim)
    const kbp = oQuint(clamp((lt - 0.56) / 0.3)), fbp = oQuint(clamp((lt - 0.74) / 0.3));
    s.kb.style.opacity = clamp(kbp * 2).toFixed(3); s.kb.style.transformOrigin = "78px 132px"; s.kb.style.transform = `rotate(${((1 - kbp) * -40).toFixed(2)}deg)`;
    s.fb.style.opacity = clamp(fbp * 2).toFixed(3); s.fb.style.transformOrigin = "352px 238px"; s.fb.style.transform = `rotate(${((1 - fbp) * 40).toFixed(2)}deg)`;
    // marching dashes keep the beams alive during the hold
    s.kb.lastElementChild.style.strokeDashoffset = (-lt * 40).toFixed(1);
    s.fb.lastElementChild.style.strokeDashoffset = (-lt * 30).toFixed(1);
    // the real light lands on the shot
    const kOn = oCubic(clamp((lt - 0.7) / 0.25)) * (1 - ex), fOn = oCubic(clamp((lt - 0.88) / 0.25)) * (1 - ex);
    s.keyL.style.opacity = kOn.toFixed(3); s.fillL.style.opacity = fOn.toFixed(3);
    if (kOn > 0.001) L.video({ filter: `brightness(${(1 + 0.05 * kOn).toFixed(3)}) contrast(${(1 + 0.03 * kOn).toFixed(3)})` });
  },
});
