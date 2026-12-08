// Gloss Sweep: the frame takes a lacquer coat and a warm specular highlight sweeps diagonally across it,
// with the shot tilting a touch as if a glossy print were turned in the light.
FX.def("rd_gloss-sweep", {
  name: "Gloss Sweep", cat: "decor",
  desc: "The shot deepens into a lacquered print and a warm ivory specular highlight, with a thinner trailing glint, sweeps diagonally across the frame while the image tilts slightly as if turned under a light.",
  use: "Product drops, 'fresh' reveals, luxury beats and transitions into a hero shot.",
  needs: [],
  params: { label: "Lacquer · High gloss" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-shimmer", 0.04, -18], ["pv-whoosh", 0.12, -19, -0.4], ["pv-glass", 0.42, -19, 0.2], ["pv-shimmer", 0.6, -23, 0.5]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const mk = (w, bg, blend) => { const d = el("div", "abs", wrap);
      d.style.cssText = `left:540px;top:960px;width:${w}px;height:3200px;margin:-1600px 0 0 ${-w / 2}px;background:${bg};mix-blend-mode:${blend};`; return d; };
    // wide soft lift (soft-light) + core specular (screen) + thin trailing glint (screen)
    const lift = mk(900, "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,248,236,.55) 50%,rgba(255,255,255,0))", "soft-light");
    const core = mk(420, "linear-gradient(90deg,rgba(255,240,222,0) 0%,rgba(255,240,222,.10) 30%,rgba(255,247,235,.62) 48%,rgba(255,252,246,.78) 50%,rgba(255,247,235,.62) 52%,rgba(255,240,222,.10) 70%,rgba(255,240,222,0) 100%)", "screen");
    const glint = mk(70, "linear-gradient(90deg,rgba(255,236,205,0),rgba(255,236,205,.55) 50%,rgba(255,236,205,0))", "screen");
    // lacquer coat: a faint curved reflection across the top of the "print"
    const coat = el("div", "abs", wrap);
    coat.style.cssText = "left:-200px;top:-900px;width:1480px;height:1500px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,246,232,.12),rgba(255,246,232,0));mix-blend-mode:screen;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1448px;font:500 22px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:16px;";
    lab.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--champagne)"></span>${P.label}`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:72px;top:1420px;width:56px;height:1px;background:var(--ivory);transform-origin:0 50%;";
    return { lift, core, glint, coat, lab, rule };
  },
  frame(k, L, s) {
    const lt = k.lt, ANG = 34;
    const coatA = k.env(0.18, 0.2);
    // sweep: from upper-left off frame to lower-right off frame (along the band normal)
    const sp = ioSine(clamp((lt - 0.0) / 1.0));
    const d = lerp(-760, 1000, sp);
    const g2 = ioSine(clamp((lt - 0.1) / 0.98)), d2 = lerp(-1050, 900, g2);
    const place = (e, dist, op) => { e.style.transform = `rotate(${ANG}deg) translateX(${dist.toFixed(1)}px)`; e.style.opacity = op.toFixed(3); };
    place(s.lift, d, coatA);
    place(s.core, d, coatA);
    place(s.glint, d2 + 210, coatA * 0.9);
    s.coat.style.opacity = (coatA * (0.6 + 0.4 * Math.sin(sp * Math.PI))).toFixed(3);
    // lacquer grade: deeper reds and a touch more contrast, plus a highlight lift as the band passes
    L.video({ filter: `contrast(${(1 + 0.1 * coatA).toFixed(3)}) saturate(${(1 + 0.12 * coatA).toFixed(3)}) brightness(${(1 - 0.06 * coatA + 0.05 * Math.sin(sp * Math.PI) * coatA).toFixed(3)})` });
    // the print turns slightly in the light
    const tl = Math.sin(sp * Math.PI);
    L.cam({ s: 1 + 0.025 * tl, r: -0.5 * (sp - 0.5) * 2 * tl, ox: 540, oy: 960 });
    const la = clamp((lt - 0.2) / 0.3), lo = 1 - iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
    fx(s.lab, oCubic(la) * lo, 0, `translateY(${((1 - oExpo(la)) * 14).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((lt - 0.14) / 0.4)).toFixed(4)})`;
    s.rule.style.opacity = lo.toFixed(3);
  },
});
