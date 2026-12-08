// Volume Shadow: heavy slab-serif words stand off the wall and throw long block shadows; the shadow of the word
// being spoken stretches with the voice and freezes at its loudest, so louder words cast longer shadows.
VFX.style({
  id: "pcs-volume-shadow", name: "Volume Shadow", bg: "chair-studio", family: "voice", collection: "poster",
  fonts: ["Ultra", "Inter"],
  desc: "Heavy slab-serif words throw long block shadows down the wall; the spoken word's shadow stretches with the voice and freezes at its loudest, so loud words cast the longest shadows.",
  use: "Punchy spoken lines where emphasis and volume should be visible.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, base0 = S.t - S.lt;
    const peak = w => { let m = 0; for (let k = 0; k <= 12; k++) m = Math.max(m, S.amp(base0 + w.t0 + (w.t1 - w.t0) * k / 12)); return m; };
    const raw = S.words.map(peak), mn = Math.min(...raw), mx = Math.max(...raw);
    const rel = v => mx - mn > 0.05 ? U.clamp((v - mn) / (mx - mn)) : 0.6;
    const fontAt = (w, s) => U.font(s, "Ultra", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const zones = PCS.zonesAround(S, { top: 316, bandEnd: hd.y0 + hd.h * 0.05, colEnd: 1030, x0: 62, x1: 1000, gap: 50, bandAlign: "left" });
    const B = PCS.memo("vshadow|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 1.08, gapK: 0.22, max: 140, capK: 0.78 }));
    const items = []; B.lines.forEach(ln => ln.words.forEach(w => items.push({ ln, w })));
    // shadow lengths
    const len = items.map(({ w }) => {
      if (!PCS.on(w, S)) return 0;
      const live = S.lt < w.t1 + 0.1, settle = U.smooth(w.t1, w.t1 + 0.25, S.lt);
      const now = rel(S.amp()), pk = rel(raw[w.i]);
      return 10 + 120 * U.lerp(live ? now : pk, pk, settle);
    });
    // shadows (behind all words)
    items.forEach(({ ln, w }, i) => {
      if (!len[i]) return;
      const a = U.outCubic(PCS.inn(w, S, 0.2));
      c.save(); c.globalAlpha = ex * a * 0.9; c.font = fontAt(w, ln.size);
      const L = len[i] * a, steps = Math.ceil(L / 2);
      for (let k = steps; k >= 1; k--) { const f = k / steps; c.globalAlpha = ex * a * (0.5 - 0.42 * f); c.fillStyle = "#2a3d50"; c.fillText(w.w, w.x + L * f * 0.7, ln.y + L * f); }
      c.restore();
    });
    items.forEach(({ ln, w }) => {
      const a = U.outCubic(PCS.inn(w, S, 0.2)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a; c.font = fontAt(w, ln.size); c.fillStyle = w.emph ? C.tomato : C.white; c.fillText(w.w, w.x, ln.y);
      c.lineWidth = 1.5; c.strokeStyle = "rgba(30,40,50,0.25)"; c.strokeText(w.w, w.x, ln.y); c.restore();
    });
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
