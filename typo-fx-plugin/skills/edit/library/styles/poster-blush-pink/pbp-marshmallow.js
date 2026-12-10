// Marshmallow: soft, powdery marshmallow letters in pastel pink, vanilla and lilac. They squish
// with the speaker's voice: the louder he talks, the more the spoken word squashes and bulges.
VFX.style({
  id: "pbp-marshmallow", name: "Marshmallow", bg: "blush-pink", family: "voice", collection: "poster",
  fonts: ["Sniglet", "Inter"],
  desc: "Matte, powdery marshmallow letters in pastel pink, vanilla and lilac stack into a soft poster, and the word being spoken squishes and bulges with the loudness of the voice, dusted with icing sugar.",
  use: "Soft-spoken, cosy, ASMR-ish or gentle content where the voice should feel tangible.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Sniglet", 800);
    const lay = P.cache(`mm-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 960, maxH: 860, max: 240, min: 60, lh: 0.98, gap: 0.2, top: 600, valign: "middle", scale: w => w.emph ? 1.12 : 1 }));
    const PAL = [[255, 200, 214], [255, 244, 228], [222, 206, 250], [255, 226, 200]];
    const nz = P.noiseData(11);
    const act = U.activeIdx(S.words, lt);
    const amp = S.amp();
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= 0) return;
      const col = w.emph ? [255, 160, 190] : PAL[(i + S.seed) % PAL.length];
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.14));
      const key = `mm|${w.txt}|${w.size}|${col}`;
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.1), depth: w.size * 0.1, profile: "pillow", base: col, bump: { data: nz.im, sc: 1, amp: 0.06 }, amb: 0.68, dif: 0.42, spec: 0.05, shin: 6, spec2: 0.08, shin2: 3, rim: col.map(v => v * 0.8), rimK: 0.6 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.07), "rgb(120,50,80)");
      const live = i === act ? amp : 0;
      const pop = U.spring(t, 11, 0.4);
      const sx = (0.6 + 0.4 * pop) * (1 + live * 0.22), sy = (0.6 + 0.4 * pop) * (1 - live * 0.2);
      const pv = [w.width / 2, -w.size * 0.05];
      c.save(); c.globalAlpha = out * 0.3 * U.clamp(t * 4); P.blit(c, sh, w.x + 6, w.y + 14, sx, 0, pv[0], pv[1], sy * 0.9); c.restore();
      c.save(); c.globalAlpha = out * U.clamp(t * 5); P.blit(c, lit, w.x, w.y, sx, 0, pv[0], pv[1], sy); c.restore();
    });
    // icing-sugar dust
    c.save(); c.globalAlpha = out * 0.8; c.fillStyle = "#fff";
    for (let i = 0; i < 60; i++) { const x = 80 + U.hash(i * 1.7) * 920, y = 620 + ((U.hash(i * 2.9) * 900 + S.t * (20 + U.hash(i) * 30)) % 900), r = 1 + U.hash(i * 7.1) * 2.5; c.globalAlpha = out * (0.3 + 0.5 * U.hash(i * 3.3)); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    c.restore();
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a; P.meta(c, "SOFT · SQUISHY · TOASTED", 540, lay.top - 24, 20, C.choc, "center", 6); c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
