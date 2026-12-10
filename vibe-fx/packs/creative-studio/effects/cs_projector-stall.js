// Projector Stall: the footage slows like a projector losing power: frames stutter and hold, the lamp dims warm and
// flickers, the gate slips, then the motor catches and the film ramps back up to speed.
FX.def("cs_projector-stall", {
  name: "Projector Stall", cat: "camera",
  desc: "The footage slows like a projector losing power: frames stutter and hang, the lamp browns out and flickers warm, the gate slips a few frames, then the motor catches and the film races back up to speed.",
  use: "Comic pauses, 'wait, what?' moments, low-energy or burnout beats, or a dramatic hold on a gesture before snapping back.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["record-stop", 0.04, -16], ["pv-click", 0.1, -21], ["pv-click", 0.22, -21], ["pv-click", 0.37, -22], ["pv-click", 0.55, -22], ["pv-riser", 0.6, -22], ["pv-whoosh", 0.78, -20]],
  setup(L) {
    const line = el("div", "abs", L.OV);   // the frame line (gap between frames) seen when the gate slips
    line.style.cssText = "left:0;top:0;width:1080px;height:56px;background:#0c0805;";
    line.innerHTML = `<div style=\"position:absolute;left:0;right:0;top:-34px;height:34px;border-radius:0 0 26px 26px;background:linear-gradient(180deg,rgba(40,26,14,.7),rgba(60,40,22,.9));box-shadow:inset 0 -2px 0 rgba(255,220,170,.15)\"></div>`;
    const hud = el("div", "abs", L.OV);
    hud.style.cssText = "left:72px;top:1370px;display:flex;align-items:center;gap:16px;white-space:nowrap;padding:14px 26px;border-radius:999px;background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--shadow-sm);";
    hud.innerHTML = `<span class="dot" style="margin-right:4px"></span><span class="n" style="font:400 60px var(--serif);color:var(--cream);line-height:1;min-width:58px;text-align:right">24</span><span style="font:500 21px var(--mono);letter-spacing:.22em;color:var(--muted)">FPS · LAMP</span><span class="lb" style="font:700 21px var(--mono);letter-spacing:.2em;color:var(--tan)">100%</span>`;
    return { line, hud, n: hud.querySelector(".n"), lb: hud.querySelector(".lb") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // stall schedule: a few hard holds with lengthening gaps, each released by a gate slip, then a catch-up ramp
    const STEPS = [0.1, 0.22, 0.37, 0.55], CATCH0 = 0.62;
    let held = k.t0 + 0.08, last = -1;
    STEPS.forEach((t, i) => { if (lt >= t) { held = k.t0 + 0.08 + (i + 1) * 0.05; last = t; } });
    let ftv;
    if (lt < 0.08) ftv = k.ft;
    else { const c = ioCubic(clamp((lt - CATCH0) / (d - CATCH0 - 0.02))); ftv = Math.floor(lerp(held, k.t, c) * 24 + 1e-6); }
    L.foot(clamp(ftv, 0, 359));
    // lamp brown-out + rhythmic shutter flicker (slower, deeper as the speed drops), surge when the motor catches
    const sag = Math.sin(Math.PI * clamp((lt - 0.04) / (CATCH0 - 0.02))) ** 0.6 * (lt < CATCH0 ? 1 : 0);
    const fRate = lerp(9, 4, clamp((lt - 0.06) / 0.4));
    const flick = lt > 0.06 && lt < CATCH0 ? Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (lt - 0.06) * fRate), 3) : 0;
    const surge = Math.exp(-Math.pow((lt - CATCH0 - 0.06) / 0.05, 2)) * 0.35;
    const bright = 1 - 0.5 * sag - 0.38 * flick * (0.4 + 0.6 * sag) + surge;
    L.video({ filter: `brightness(${bright.toFixed(3)}) sepia(${(0.45 * sag + 0.2 * flick).toFixed(3)}) saturate(${(1 + 0.2 * sag).toFixed(3)}) contrast(${(1 + 0.08 * sag).toFixed(3)})` });
    L.grade({ vignette: 1 + 1.2 * sag });
    // gate slip on each step: the frame drops and the claw pulls it back into the gate
    const since = last >= 0 ? lt - last : 9;
    const slip = since < 0.13 ? 120 * (since < 0.03 ? since / 0.03 : 1 - oCubic((since - 0.03) / 0.1)) : 0;
    const weave = Math.sin(lt * 41) * 2 * sag;
    const catchBlur = Math.sin(Math.PI * clamp((lt - CATCH0) / (d - CATCH0))) * 4;
    L.video({ blur: slip > 30 ? 3 : 0 });
    L.cam({ y: slip, x: weave, s: 1 + 0.025 * sag, blur: catchBlur });
    vis(s.line, slip > 1);
    if (slip > 1) s.line.style.transform = `translateY(${(slip - 56).toFixed(1)}px)`;
    // readout
    const fps = lt < 0.08 ? 24 : lt < CATCH0 ? Math.round(lerp(24, 6, clamp((lt - 0.04) / 0.3))) : Math.round(lerp(6, 24, clamp((lt - CATCH0) / (d - CATCH0 - 0.05))));
    txt(s.n, String(fps)); s.n.style.color = lt > d - 0.2 ? "var(--vermilion)" : "var(--cream)"; txt(s.lb, Math.round(bright * 100) + "%");
    const hi = oQuint(clamp((lt - 0.06) / 0.22)), ho = iCubic(clamp((lt - (d - 0.14)) / 0.12));
    vis(s.hud, hi > 0 && ho < 1); fx(s.hud, hi * (1 - ho), 0, `translateY(${((1 - hi) * 14).toFixed(1)}px)`);
  },
});
