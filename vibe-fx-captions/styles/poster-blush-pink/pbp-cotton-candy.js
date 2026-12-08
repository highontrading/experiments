// Cotton Candy: spun-sugar cloud letters. The title floats behind the speaker's head, the rest of
// the line drifts in front of him on a bank of pink-and-lilac candy floss.
VFX.style({
  id: "pbp-cotton-candy", name: "Cotton Candy", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Fredoka", "Inter"],
  desc: "Words condense out of thin air as fluffy spun-sugar cloud letters in pink and lilac: a title cloud behind his head and the rest floating in front of him over a candy-floss cloud bank.",
  use: "Dreamy, soft, feel-good lines: daydreams, manifesting, 'head in the clouds' moments.",
  needs: ["cut"],
    render(c, S) {
    const P = PBP, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Fredoka", 700);
    const o = { font: F, upper: true, strip: true, max: 260, min: 60, lh: 0.9, gap: 0.2, scale: w => w.emph ? 1.1 : 1 };
    const lay = P.cache(`cc-lay|${P.key(S)}`, () => P.split(c, S.words, { ...o, top: 300, maxH: 260, maxW: 1040, maxLines: 2, valign: "bottom" }, { ...o, top: 640, maxH: 760, maxW: 980, valign: "middle" }, 1.1));
    const cloud = (key, mk, size, tint) => P.puffs(`cc|${key}`, mk, { r: size * 0.12, step: size * 0.07, light: "#fffafc", mid: tint, dark: "#b8a2ec", seed: size });
    const draw = (g, w, i) => {
      const k = U.outCubic(U.clamp((lt - w.t0 + 0.08) / 0.55));
      if (k <= 0) return;
      const tint = w.emph ? "#ff86bd" : i % 2 ? "#f9b7d8" : "#f2a6cf";
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.05));
      const bm = cloud(`${w.txt}|${w.size}|${tint}`, mk, w.size, tint);
      const bob = Math.sin(S.t * 1.3 + i * 1.7) * 6;
      g.save(); g.globalAlpha = k * out;
      if (k < 1) g.filter = `blur(${((1 - k) * 10).toFixed(1)}px)`;
      P.blit(g, bm, w.x, w.y + bob + (1 - k) * 30, 0.9 + 0.1 * k, 0, w.width / 2, -w.size * 0.35);
      g.restore();
    };
    const n = lay.n;
    lay.items.forEach((w, i) => { if (i < n) draw(c, w, i); });
    S.person(c);
    // candy-floss bank in front of his legs
    const bank = P.cache("cc-bank", () => {
      const cv = P.canvas(1300, 420), g = cv.getContext("2d"); g.fillStyle = "#fff";
      for (let i = 0; i < 26; i++) { const x = 60 + i * 46 + U.hash(i * 3.1) * 30, y = 230 + U.hash(i * 5.7) * 90 - Math.sin(i / 25 * Math.PI) * 60, r = 70 + U.hash(i * 1.9) * 70; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      g.fillRect(0, 300, 1300, 120);
      return { cv, ox: 0, oy: 0, w: 1300, h: 420 };
    });
    const bl = P.puffs("cc-bank", bank, { r: 70, step: 34, light: "#fffafc", mid: "#ffc6de", dark: "#c3a6ee", seed: 3 });
    const ba = U.outCubic(U.inv(0, 0.6, lt));
    c.save(); c.globalAlpha = ba * out; c.drawImage(bl.cv, -110 + bl.ox, 1330 + bl.oy + (1 - ba) * 80 + Math.sin(S.t * 0.8) * 5); c.restore();
    lay.items.forEach((w, i) => { if (i >= n) draw(c, w, i); });
    // tiny sugar sparkles
    for (let i = 0; i < 9; i++) {
      const x = 90 + U.hash(i * 9.1 + S.seed) * 900, y = 330 + U.hash(i * 4.3 + S.seed) * 1100;
      const tw = Math.max(0, Math.sin(S.t * 2.4 + i * 2.1));
      c.globalAlpha = out * U.inv(0.3, 0.8, lt) * tw; P.sparkle(c, x, y, 8 + 10 * tw, "#fff", 0.3);
    }
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
