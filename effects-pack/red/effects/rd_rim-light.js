// Rim Light: the studio dims, a soft bar of light sweeps across him and leaves a thin ivory rim glowing on his edges.
FX.def("rd_rim-light", {
  name: "Rim Light", cat: "person",
  desc: "The studio dims a stop, a soft vertical bar of warm light sweeps across him and the wall, and wherever it passes it leaves a fine ivory rim glowing along his silhouette.",
  use: "Hero intros, product-of-the-person moments and 'main character' beats: instant studio-portrait lighting on any cut-out.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -16], ["pv-whoosh", 0.08, -22, -0.4], ["pv-shimmer", 0.36, -20, 0.3], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const bloom = el("div", "person", L.IB), rimL = el("div", "person", L.IB), rimR = el("div", "person", L.IB), rimT = el("div", "person", L.IB);
    const beam = el("div", "abs", L.IB); beam.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    L.IB.insertBefore(beam, rimL);
    const lit = el("div", "person", L.IF);     // light falling on him as the bar passes
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1436px;font:500 22px/1 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:16px";
    tag.innerHTML = `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--champagne)"></span>Rim light<span style="color:var(--muted)">&nbsp;/ 45°</span>`;
    return { bloom, rimL, rimR, rimT, lit, tag, beam };
  },
  frame(k, L, s) {
    L.cut(true);
    const a = k.inn(0.2, oCubic), ex = k.out(0.24, ioCubic);
    const dim = a * (1 - ex);
    L.video({ filter: `brightness(${(1 - 0.34 * dim).toFixed(3)}) contrast(${(1 + 0.08 * dim).toFixed(3)})` });
    // the sweep: x of the light bar, left -> right
    const sw = ioCubic(clamp((k.lt - 0.06) / 0.72));
    const sx = lerp(120, 1080 + 120, sw) - 120;
    const band = 150;
    // wall light: soft vertical bar on the backdrop (behind him)
    const bo = clamp((k.lt - 0.04) / 0.1) * (1 - clamp((k.lt - 0.7) / 0.18));
    s.beam.style.background = `linear-gradient(90deg, transparent ${(sx - band * 1.7).toFixed(0)}px, rgba(255,214,200,.95) ${sx.toFixed(0)}px, transparent ${(sx + band * 1.7).toFixed(0)}px)`;
    fx(s.beam, 0.75 * bo, 0);
    s.beam.style.mixBlendMode = "soft-light";
    // light falling on him as the bar passes
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1436px;font:500 22px/1 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:16px";
    tag.innerHTML = `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--champagne)"></span>Rim light<span style="color:var(--muted)">&nbsp;/ 45°</span>`;
    return { bloom, rimL, rimR, rimT, lit, tag, beam };
  },
  frame(k, L, s) {
    L.cut(true);
    const a = k.inn(0.2, oCubic), ex = k.out(0.24, ioCubic);
    const dim = a * (1 - ex);
    L.video({ filter: `brightness(${(1 - 0.34 * dim).toFixed(3)}) contrast(${(1 + 0.08 * dim).toFixed(3)})` });
    // the sweep: x of the light bar, left -> right
    const sw = ioCubic(clamp((k.lt - 0.06) / 0.72));
    const sx = lerp(120, 1080 + 120, sw) - 120;
    const band = 150;
    // wall light: soft vertical bar on the backdrop (behind him)
    const cb = L.cb;
    const bo = clamp((k.lt - 0.04) / 0.1) * (1 - clamp((k.lt - 0.7) / 0.18));
    if (bo > 0) {
      const g = cb.createLinearGradient(sx - band * 1.6, 0, sx + band * 1.6, 0);
      g.addColorStop(0, "rgba(255,236,222,0)"); g.addColorStop(0.5, `rgba(255,236,222,${(0.2 * bo).toFixed(3)})`); g.addColorStop(1, "rgba(255,236,222,0)");
      cb.fillStyle = g; cb.fillRect(sx - band * 1.6, 0, band * 3.2, 1920);
    }
    // light falling on him (masked copy, brightened)
    L.person(s.lit);
    const lm = `linear-gradient(90deg, transparent ${(sx - band).toFixed(0)}px, #000 ${sx.toFixed(0)}px, transparent ${(sx + band).toFixed(0)}px)`;
    s.lit.style.webkitMaskImage = s.lit.style.maskImage = lm;
    s.lit.style.mixBlendMode = "screen";
    fx(s.lit, 0.7 * bo, 0);
    s.lit.style.filter = "brightness(1.25) sepia(.25)";
    // the rim: ivory copies just behind him, revealed where the light has passed, then lingering
    [s.bloom, s.rimL, s.rimR, s.rimT].forEach(e => L.person(e));
    const rm = `linear-gradient(90deg, #000 ${(sx - 60).toFixed(0)}px, transparent ${(sx + 30).toFixed(0)}px)`;
    const rimOn = clamp((k.lt - 0.08) / 0.12) * (1 - ex);
    const glow = 0.82 + 0.18 * Math.sin(clamp((k.lt - 0.5) / 0.5) * Math.PI);
    const off = 4.5 + 1.5 * glow;
    const set = (e, x, y, op, bl = 1.2) => {
      fx(e, op * rimOn, 0, `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`);
      e.style.filter = `brightness(0) invert(0.94) sepia(0.22) blur(${bl}px)`;
      e.style.webkitMaskImage = e.style.maskImage = sw < 0.999 ? rm : "none";
    };
    set(s.rimR, off, -off * 0.35, 1);          // key side (light travels to the right)
    set(s.bloom, off * 1.6, -off * 0.6, 0.38 * glow, 9);   // soft halo on the key side
    set(s.rimL, -off * 0.55, -off * 0.3, 0.42 * glow);
    set(s.rimT, off * 0.4, -off * 0.9, 0.6);
    const ta = k.env(0.3, 0.2, oExpo);
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 20).toFixed(1)}px)`);
  },
});
