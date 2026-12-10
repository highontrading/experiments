// Window Light: the studio dims to late afternoon and a warm, soft-edged window gobo (six panes and mullions) sweeps
// across the crimson wall and over him, like sun moving through a tall window.
FX.def("rd_window-light", {
  name: "Window Light", cat: "decor",
  desc: "The studio dims to late afternoon as warm light through a tall six-pane window falls across the crimson wall and slides over him, mullion shadows and soft penumbra included.",
  use: "Calm, cinematic or reflective beats and 'golden hour' moods: instant natural-light atmosphere on a flat studio shot.",
  needs: [],
  params: { label: "West light · Studio 2" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-glow", 0.0, -18], ["pv-pad", 0.04, -24], ["pv-tick", 0.3, -25, -0.5]],
  setup(L) {
    // the projected window: two light layers (overlay for colour, screen for lift), each a 2 x 3 grid of panes
    const mk = (blend) => {
      const g = el("div", "abs", L.IF);
      g.style.cssText = `left:0;top:0;width:820px;height:1260px;mix-blend-mode:${blend};transform-origin:0 0;`;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        const p = el("div", "abs", g);
        p.style.cssText = `left:${c * 420}px;top:${r * 430}px;width:392px;height:400px;background:linear-gradient(160deg,rgba(255,244,228,1),rgba(255,232,210,.82));`;
      }
      return g;
    };
    const gO = mk("overlay"), gS = mk("screen");
    gS.querySelectorAll("div").forEach(p => p.style.background = "rgba(255,238,220,.09)");
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1420px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div class="rule" style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px;transform-origin:0 50%"></div>` +
      `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:14px;vertical-align:2px"></span><span class="tm"></span><br><span style="color:var(--muted)">${this.params.label}</span>`;
    return { gO, gS, cap, tm: cap.querySelector(".tm"), rule: cap.querySelector(".rule") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const e = k.env(0.28, 0.24, oCubic, ioCubic);
    // the room falls into shade
    L.video({ filter: `brightness(${(1 - 0.36 * e).toFixed(3)}) saturate(${(1 - 0.06 * e).toFixed(3)})` });
    L.grade({ vignette: 1 + 0.4 * e });
    // sun drift: the window slides left -> right and slightly down, sheared like a low sun
    const m = ioSine(clamp((lt + 0.1) / (k.d + 0.2)));
    const x = lerp(-560, 560, m), y = lerp(190, 250, m);
    const tf = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) skewX(-16deg) skewY(4deg) scale(1.05)`;
    const blur = 9 + 3 * Math.sin(m * Math.PI);
    fx(s.gO, 0.95 * e, blur, tf);
    fx(s.gS, e, blur, tf);
    L.cam({ s: 1 + 0.022 * ioSine(clamp(lt / k.d)) });
    // caption: the clock runs as the light travels
    const ca = k.env(0.34, 0.2, oExpo);
    fx(s.cap, ca, (1 - ca) * 4, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((lt - 0.08) / 0.5)).toFixed(4)})`;
    const mins = 40 + Math.floor(m * 18);
    txt(s.tm, `16:${mins} · Golden hour`);
  },
});
