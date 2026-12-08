// Golden Hour: a low warm sun slants across the blush wall, his long shadow stretches out beside him, the grade warms, then the light passes.
FX.def("pk_golden-hour", {
  name: "Golden Hour", cat: "camera",
  desc: "A low sunset light slants across the blush wall in a soft warm beam, his long claret shadow stretches out on the paper beside him, the grade warms to apricot and a small sun-path dial counts down to sunset, then the light passes and the room cools back.",
  use: "Mood shifts, 'magic hour' outfits, romance, nostalgia or end-of-day moments; any beat that wants warmth without a cut.",
  needs: ["cut"],
  params: { label: "GOLDEN HOUR", from: [18, 12], to: [18, 47] },
  pre: 0.04, post: 0.14,
  sfx: [["pv-glow", 0.0, -16], ["pv-pad", 0.04, -22], ["pv-shimmer", 0.3, -24, 0.4], ["pv-tick2", 0.5, -25, 0.5], ["pv-reverse", 0.98, -24]],
  setup(L) {
    const P = this.params;
    const defs = $(`<svg width="0" height="0" style="position:absolute"><filter id="pkGhSh" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feFlood flood-color="#7A1F38"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="7"/></filter></svg>`);
    L.TOP.appendChild(defs);
    // warm wash over the wall (behind him)
    const wash = el("div", "abs", L.IB);
    wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:soft-light;background:linear-gradient(160deg, rgba(255,196,120,.95) 0%, rgba(255,150,80,.75) 45%, rgba(214,90,70,.6) 100%);";
    // his long shadow on the paper
    const shadow = el("div", "person", L.IB);
    shadow.style.cssText += ";filter:url(#pkGhSh);mix-blend-mode:multiply;transform-origin:557px 1836px;";
    // the slanting beam (behind him, strong) + a softer pass in front of him
    const beam = el("div", "abs", L.IB);
    beam.style.cssText = "left:-600px;top:-200px;width:2280px;height:2400px;mix-blend-mode:screen;background:linear-gradient(122deg, rgba(255,190,120,0) 32%, rgba(255,205,140,.6) 43%, rgba(255,236,196,.95) 47.5%, rgba(255,200,130,.55) 52%, rgba(255,170,110,0) 63%);";
    const beamF = el("div", "abs", L.IF);
    beamF.style.cssText = beam.style.cssText;
    const flare = el("div", "abs", L.IF);
    flare.style.cssText = "left:-420px;top:-360px;width:1200px;height:1200px;border-radius:50%;mix-blend-mode:screen;background:radial-gradient(closest-side, rgba(255,214,160,.75), rgba(255,170,110,.25) 45%, rgba(255,150,100,0) 100%);";
    // sun-path dial
    const dial = el("div", "abs", L.OV);
    dial.style.cssText = "left:700px;top:392px;width:260px;height:190px;";
    dial.innerHTML = `<svg width="260" height="150" viewBox="0 0 260 150" style="position:absolute;left:0;top:0;overflow:visible">
        <path class="arc" d="M14 128 A116 116 0 0 1 246 128" fill="none" stroke="rgba(42,11,20,.5)" stroke-width="2" stroke-dasharray="3 7"/>
        <line x1="0" y1="128" x2="260" y2="128" stroke="var(--ink)" stroke-width="2"/>
        <g stroke="rgba(42,11,20,.45)" stroke-width="2"><line x1="30" y1="122" x2="30" y2="134"/><line x1="130" y1="122" x2="130" y2="134"/><line x1="230" y1="122" x2="230" y2="134"/></g>
        <circle class="halo" r="22" fill="rgba(255,90,31,.18)"/>
        <circle class="sun" r="11" fill="#FF5A1F" stroke="#FFF7F0" stroke-width="3"/>
      </svg>
      <div style="position:absolute;left:0;top:144px;width:260px;display:flex;justify-content:space-between;align-items:baseline">
        <span style="font:700 22px var(--mono);letter-spacing:.18em;color:var(--ink)">${P.label}</span>
      </div>
      <div class="tm" style="position:absolute;left:0;top:176px;font:400 48px/1 var(--serif);color:var(--wine);letter-spacing:.01em">18:12</div>`;
    return { wash, shadow, beam, beamF, flare, dial, sun: dial.querySelector(".sun"), halo: dial.querySelector(".halo"), tm: dial.querySelector(".tm"), P };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const e = k.env(0.3, 0.24, oCubic, ioCubic);
    L.cut(true);
    // grade warms (footage and cut-out together)
    L.video({ filter: `sepia(${(0.2 * e).toFixed(3)}) saturate(${(1 + 0.16 * e).toFixed(3)}) brightness(${(1 + 0.05 * e).toFixed(3)}) hue-rotate(${(-6 * e).toFixed(2)}deg) contrast(${(1 + 0.04 * e).toFixed(3)})` });
    s.wash.style.opacity = (0.75 * e).toFixed(3);
    // the beam sweeps slowly left -> right through the window
    const sw = ioSine(clamp((lt + 0.1) / (k.d + 0.3)));
    const bx = lerp(-760, 520, sw);
    s.beam.style.transform = `translateX(${bx.toFixed(1)}px)`;
    s.beam.style.opacity = (0.85 * e).toFixed(3);
    s.beamF.style.transform = s.beam.style.transform;
    s.beamF.style.opacity = (0.32 * e).toFixed(3);
    s.flare.style.opacity = (0.55 * e).toFixed(3);
    s.flare.style.transform = `translate(${(sw * 120).toFixed(1)}px,${(sw * 60).toFixed(1)}px)`;
    // long shadow: lengthens as the sun lowers
    L.person(s.shadow);
    const sl = lerp(0.6, 1, sw);
    s.shadow.style.transform = `translateX(${(70 * sl).toFixed(1)}px) skewX(${(-38 * sl).toFixed(2)}deg) scaleY(${(0.9 + 0.08 * sl).toFixed(3)})`;
    s.shadow.style.opacity = (0.34 * e).toFixed(3);
    // dial: sun travels down the arc toward the horizon, clock counts to sunset
    const dp = ioCubic(clamp((lt - 0.12) / 0.8));
    const a = lerp(Math.PI * 0.62, Math.PI * 0.03, dp);
    const sx = 130 + Math.cos(a) * 116, sy = 128 - Math.sin(a) * 116;
    s.sun.setAttribute("cx", sx.toFixed(1)); s.sun.setAttribute("cy", sy.toFixed(1));
    s.halo.setAttribute("cx", sx.toFixed(1)); s.halo.setAttribute("cy", sy.toFixed(1));
    s.halo.setAttribute("r", (18 + 8 * Math.sin(lt * 9)).toFixed(1));
    const [h0, m0] = s.P.from, [h1, m1] = s.P.to;
    const mins = Math.round(lerp(h0 * 60 + m0, h1 * 60 + m1, dp));
    txt(s.tm, `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`);
    const di = oExpo(clamp((lt - 0.08) / 0.4)), dx = k.out(0.2, iCubic);
    fx(s.dial, di * (1 - dx), (1 - di) * 6 + dx * 4, `translateY(${((1 - di) * 24 - dx * 16).toFixed(1)}px)`);
  },
});
