// Tilt-Shift Miniature: graduated lens blur closes in from top and bottom, colour and contrast lift like a painted
// model, and the footage steps at a toy-timelapse cadence: he looks like a 1:87 figurine. Then the lens straightens.
FX.def("pk_tilt-shift-miniature", {
  name: "Tilt-Shift Miniature", cat: "camera",
  desc: "Graduated tilt-shift blur closes in from the top and bottom, colours lift like a hand-painted model and the footage steps at a toy-timelapse cadence, so he reads as a 1:87 scale figurine, with a model-railway scale bar to prove it.",
  use: "Playful 'small world', 'main character in a tiny set' or behind-the-scenes moments: whenever the shot should feel like a model.",
  needs: [],
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -19], ["pv-tick", 0.12, -22, -0.4], ["pv-tick2", 0.2, -22, -0.4], ["pv-pop3", 0.3, -21, -0.5], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const mk = (mask) => { const d = el("div", "abs", L.IF);
      d.style.cssText = `left:-30px;top:-30px;width:1140px;height:1980px;-webkit-mask-image:${mask};mask-image:${mask};`;
      const f = el("div", "abs", d); f.style.cssText = "left:30px;top:30px;width:1080px;height:1920px;";
      return { d, f }; };
    // two graduated blur layers (soft + strong) for a smooth, lens-like falloff
    const soft = mk("linear-gradient(180deg,#000 0px,#000 190px,transparent 400px,transparent 1190px,#000 1450px,#000 1980px)");
    const hard = mk("linear-gradient(180deg,#000 0px,#000 60px,transparent 290px,transparent 1400px,#000 1720px,#000 1980px)");
    // scale bar label, bottom-left
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1400px;width:330px;color:var(--ink);";
    lab.innerHTML = `
      <div style="display:flex;align-items:baseline;gap:14px;white-space:nowrap">
        <span style="font:400 64px/1 var(--serif);letter-spacing:-.01em">1<i style="color:var(--wine)">:</i>87</span>
        <span style="font:500 20px var(--mono);letter-spacing:.18em;color:var(--wine)">H0 SCALE</span></div>
      <div class="bar" style="position:relative;margin-top:18px;height:22px;width:300px;transform-origin:0 50%">
        <div style="position:absolute;left:0;right:0;top:10px;height:2px;background:var(--ink)"></div>
        ${[0, 1, 2, 3, 4, 5].map(i => `<div style="position:absolute;left:${i * 59.6}px;top:${i % 5 ? 4 : 0}px;width:2px;height:${i % 5 ? 14 : 22}px;background:${i === 1 ? 'var(--ember)' : 'var(--ink)'}"></div>`).join("")}
        <div style="position:absolute;left:0;top:10px;width:59.6px;height:2px;background:var(--ember)"></div></div>
      <div style="margin-top:12px;display:flex;justify-content:space-between;width:300px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted)"><span>0</span><span>1 M</span></div>`;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "right:96px;top:1400px;text-align:right;font:500 20px/1.6 var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap;";
    tag.innerHTML = `TILT 8°<br>f/2.8 · 90 MM`;
    return { soft, hard, lab, bar: lab.querySelector(".bar"), tag };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const e = k.env(0.3, 0.24, ioCubic, ioCubic);
    // toy-timelapse: footage runs faster through the middle and steps at 12 fps, landing back on real time at t1
    const f0 = Math.floor(k.t0 * 24 + 1e-6), f1 = Math.floor(k.t1 * 24 + 1e-6);
    if (lt >= 0 && lt < k.d) {
      const ff = f0 + (f1 - f0) * ioSine(clamp(lt / k.d));
      L.foot(e > 0.5 ? Math.floor(ff / 2) * 2 : Math.round(ff));
    }
    // painted-model grade
    const grade = `saturate(${(1 + 0.16 * e).toFixed(3)}) contrast(${(1 + 0.08 * e).toFixed(3)}) brightness(${(1 + 0.03 * e).toFixed(3)})`;
    L.video({ filter: grade });
    for (const [o, b] of [[s.soft, 6], [s.hard, 18]]) {
      vis(o.d, e > 0.01);
      if (e <= 0.01) continue;
      L.frameEl(o.f);
      o.f.style.filter = `blur(${(b * e).toFixed(2)}px) ${grade}`;
      o.d.style.opacity = clamp(e * 1.6).toFixed(3);
    }
    // a slight overhead push, like looking down at a model
    L.cam({ s: 1 + 0.03 * e, y: 10 * e });
    // labels
    const la = k.env(0.34, 0.18, oExpo);
    fx(s.lab, la, (1 - la) * 6, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
    s.bar.style.transform = `scaleX(${oExpo(clamp((lt - 0.12) / 0.5)).toFixed(4)})`;
    fx(s.tag, la * 0.95, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
});
