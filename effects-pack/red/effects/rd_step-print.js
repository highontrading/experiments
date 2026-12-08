// Step-Print Smear: the shot drops to 8 fps and a handheld drift kicks in; every held frame is printed over its own
// recent past, so movement smears into ghosted streaks like a Hong Kong night film. A subtitle sits under it all.
FX.def("rd_step-print", {
  name: "Step-Print Smear", cat: "camera",
  desc: "The shot stutters down to eight frames a second under a restless handheld drift, each held frame smeared over its own ghosts like a Hong Kong night film, with a lone serif subtitle underneath.",
  use: "Moody interludes, nightlife, memories and longing: when a moment should feel restless, romantic and slightly out of time.",
  needs: [],
  params: { fps: 8, line: "Somewhere, the night kept moving." },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -17, -0.2], ["pv-pad", 0.04, -20], ["pv-tick", 0.12, -24, -0.3], ["pv-tick", 0.37, -25, 0.3], ["pv-tick", 0.62, -25, -0.2], ["pv-reverse", 0.92, -21]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#0B0708;";
    const NG = 6;
    const layers = [...Array(NG + 1)].map(() => { const d = el("div", "abs", box);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 470px;background-size:100% 100%;"; return d; });
    const vig = el("div", "abs", box);
    vig.style.cssText = "inset:0;background:radial-gradient(90% 70% at 50% 42%, transparent 45%, rgba(14,0,3,.7) 100%);";
    const sub = el("div", "abs", L.OV);
    sub.style.cssText = "left:0;width:1080px;top:1448px;text-align:center;font:italic 400 54px/1.2 var(--serif);color:var(--ivory);letter-spacing:.005em;text-shadow:0 2px 14px rgba(20,0,4,.6);white-space:nowrap;";
    sub.textContent = P.line;
    const tc = el("div", "abs", L.OV);
    tc.style.cssText = "left:72px;top:1372px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:14px;";
    tc.innerHTML = `<span style="width:9px;height:9px;border-radius:50%;background:var(--champagne)"></span><span class="v">Step ×3 · 8 fps</span>`;
    return { box, layers, sub, tc, tcv: tc.querySelector(".v") };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const a = k.inn(0.14, oCubic), ex = k.out(0.18, ioCubic);
    const amp = oCubic(clamp(lt / 0.22)) * (1 - ex);
    // restless handheld path (pure function of time)
    const cam = (t) => ({
      x: amp * (95 * Math.sin(t * 5.1 + 0.4) + 34 * Math.sin(t * 11.7 + 1.3)),
      y: amp * (36 * Math.sin(t * 4.3 + 2.1) + 14 * Math.sin(t * 13.1)),
      r: amp * (2.8 * Math.sin(t * 3.7 + 0.8) + 1.0 * Math.sin(t * 9.3)),
      s: 1 + amp * (0.13 + 0.03 * Math.sin(t * 2.6)) });
    const step = 1 / P.fps, ts = Math.floor(lt / step) * step;
    const ft0 = k.ft - Math.round((lt - ts) * 24);              // footage also holds on the step
    const NG = s.layers.length - 1;
    // the sharp held frame at the bottom, its ghosts printed over it (nearest ghost on top, strongest)
    for (let j = 0; j <= NG; j++) {
      const e = s.layers[j === 0 ? 0 : NG + 1 - j];
      const tj = ts - j * 0.045;
      const c = cam(k.t0 + tj);
      L.frameEl(e, clamp(ft0 - j, 0, 357));
      const op = j === 0 ? 1 : 0.42 * Math.pow(0.78, j - 1);
      e.style.opacity = op.toFixed(3);
      e.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(3)}deg) scale(${c.s.toFixed(4)})`;
      e.style.filter = `contrast(1.14) saturate(1.18) brightness(${(j ? 1.08 : 0.96).toFixed(2)})${j ? ` blur(${(1 + j * 0.8).toFixed(1)}px)` : ""}`;
    }
    // the stack fades back into the clean shot at the end
    fx(s.box, a * (1 - ex), 0);
    const sa = Math.min(oCubic(clamp((lt - 0.18) / 0.3)), 1 - k.out(0.16, iCubic));
    fx(s.sub, sa, (1 - sa) * 4, `translateY(${((1 - sa) * 10).toFixed(1)}px)`);
    const ta = Math.min(oExpo(clamp((lt - 0.08) / 0.3)), 1 - k.out(0.16, iCubic));
    fx(s.tc, ta, 0, `translateX(${((1 - ta) * -20).toFixed(1)}px)`);
  },
});
