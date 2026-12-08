// Chenille Patch: a varsity-jacket lockup. Fuzzy chenille letters on cream felt with a cherry felt
// border; the first line arches like a letterman patch and each word is stitched on as it lands.
VFX.style({
  id: "pbp-chenille-patch", name: "Chenille Patch", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Alfa Slab One", "Inter"],
  desc: "A varsity-jacket lockup: fuzzy bubblegum chenille letters on a cream felt layer and cherry felt border, the top line arching like a letterman patch, each word stitched on as it is said.",
  use: "School, team, club or 'class of' content, and nostalgic, sporty brand moments.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Alfa Slab One", 400);
    const lay = P.cache(`ch-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 940, maxH: 820, max: 220, min: 56, lh: 1.04, gap: 0.22, top: 620, valign: "middle", scale: w => w.emph ? 1.1 : 1 }));
    const nz = P.noiseData(5);
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= 0) return;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.22));
      const key = `ch|${w.txt}|${w.size}|${w.emph}`;
      const b1 = P.dilate(key + "a", mk, Math.round(w.size * 0.07), "#fff1dc");
      const b2 = P.dilate(key + "b", b1, Math.round(w.size * 0.06), "#cf1732");
      const fl1 = P.lit(key + "f1", b1, { blur: 3, depth: 4, base: [255, 241, 220], bump: { data: nz.im, sc: 1, amp: 0.5 }, amb: 0.7, dif: 0.35, spec: 0, spec2: 0 });
      const fl2 = P.lit(key + "f2", b2, { blur: 3, depth: 4, base: [207, 23, 50], bump: { data: nz.im, sc: 1, amp: 0.5 }, amb: 0.7, dif: 0.35, spec: 0, spec2: 0 });
      const base = w.emph ? [255, 214, 92] : [255, 120, 176];
      const ch = P.lit(key, mk, { blur: Math.round(w.size * 0.05), depth: w.size * 0.12, profile: "soft", base, bump: { data: nz.im, sc: 1, amp: 0.9 }, amb: 0.74, dif: 0.42, spec: 0.05, shin: 6, spec2: 0, rim: base.map(v => v * 0.6), rimK: 0.8 });
      const sh = P.shadow(key, b2, Math.round(w.size * 0.05), "rgb(80,20,40)");
      // the top line arches like a letterman patch
      const ln = lay.lines[w.line], u = (w.x + w.width / 2 - (ln.x0 + ln.width / 2)) / 540;
      const arch = w.line === 0 && ln.words.length > 1 ? u * u * 140 : 0, rot = w.line === 0 && ln.words.length > 1 ? u * 0.35 : 0;
      const k = U.outBack(U.clamp(t / 0.3), 2);
      const pv = [w.width / 2, -w.size * 0.36];
      c.save();
      c.globalAlpha = out * 0.4 * U.clamp(t * 4); P.blit(c, sh, w.x + 4, w.y + arch + 10, k, rot, pv[0], pv[1]);
      c.globalAlpha = out * U.clamp(t * 5);
      P.blit(c, fl2, w.x, w.y + arch, k, rot, pv[0], pv[1]);
      P.blit(c, fl1, w.x, w.y + arch, k, rot, pv[0], pv[1]);
      // stitched on: chenille fills in shortly after the felt
      c.globalAlpha = out * U.clamp((t - 0.08) * 5);
      P.blit(c, ch, w.x, w.y + arch, k, rot, pv[0], pv[1]);
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "EST. 2026  ·  VARSITY TYPE CLUB", 540, 1490, 20, C.ink, "center", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
