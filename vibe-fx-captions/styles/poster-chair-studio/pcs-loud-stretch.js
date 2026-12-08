// Loud Stretch: tall condensed words stand on shared baselines behind the sitter; each word stretches upward
// with the voice while it is spoken and freezes at its loudest height, so the poster becomes a skyline of volume.
VFX.style({
  id: "pcs-loud-stretch", name: "Loud Stretch", bg: "chair-studio", family: "voice", collection: "poster",
  fonts: ["League Gothic", "Inter"],
  desc: "Condensed graphite words stand on baselines behind the sitter and stretch taller with the voice as they are spoken, freezing at their loudest height into a skyline of volume.",
  use: "Energetic spoken lines, rants and hype where the delivery itself is the point.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const base0 = S.t - S.lt;
    // peak loudness of each word over its own window (deterministic: samples the voice envelope)
    const peak = w => { let m = 0; for (let k = 0; k <= 12; k++) { const tt = w.t0 + (w.t1 - w.t0) * k / 12; m = Math.max(m, S.amp(base0 + tt)); } return m; };
    const raw = S.words.map(peak), mn = Math.min(...raw), mx = Math.max(...raw);
    const peaks = raw.map(v => mx - mn > 0.05 ? (v - mn) / (mx - mn) : 0.6);
    const fam = "League Gothic", fontAt = (w, s) => U.font(s, fam, 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    // layout at the stretched (final) sizes: each line's height = its tallest word
    const maxStretch = 1.6;
    const zones = PCS.zonesAround(S, { top: 300, bandEnd: hd.y0 + hd.h * 0.1, colEnd: 1060, x0: 64, x1: 1016, gap: 24, bandAlign: "left" });
    const B = PCS.memo("loud|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.8 * maxStretch + 0.12, gapK: 0.2, max: 220, capK: 0.8 * maxStretch + 0.02 }));
    c.textBaseline = "alphabetic";
    B.lines.forEach(ln => {
      ln.words.forEach(w => {
        if (!PCS.on(w, S, 0.03)) return;
        const live = S.lt < w.t1 + 0.12;
        const pk = peaks[w.i];
        const now = live ? U.clamp((S.amp() - mn) / Math.max(0.05, mx - mn)) : pk;
        const settle = U.smooth(w.t1, w.t1 + 0.3, S.lt);
        const target = 0.85 + (maxStretch - 0.85) * U.lerp(now, pk, settle);
        const e = U.outBack(U.inv(w.t0 - 0.03, w.t0 + 0.18, S.lt), 2.2);
        const sy = U.lerp(0.2, target, e);
        c.save(); c.globalAlpha = ex; c.translate(w.x, ln.y); c.scale(1, sy);
        c.font = fontAt(w, ln.size); c.fillStyle = w.emph ? C.tomato : C.ink; c.fillText(w.w, 0, 0);
        c.restore();
        // tiny dB reading under each word
        PCS.meta(c, Math.round(-24 + raw[w.i] * 24) + " dB", w.x + 2, ln.y + 20, { size: 12, a: 0.55 * ex * settle, sp: 1.5, fam: "Inter", wt: 600 });
      });
      // baseline rule grows under the line
      const a = U.smooth(ln.words[0].t0 - 0.05, ln.words[0].t0 + 0.4, S.lt) * ex;
      c.save(); c.globalAlpha = a * 0.8; c.fillStyle = C.ink; c.fillRect(ln.x0, ln.y + 4, ln.width * a, 2); c.restore();
    });
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
