// Cotton Candy: spun-sugar cloud letters. The title floats behind the speaker's head, the rest of
// the line drifts in front of him on a bank of pink-and-lilac candy floss.
VFX.style({
  id: "pbp-cotton-candy", name: "Cotton Candy", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Fredoka", "Inter"],
  desc: "Words condense out of thin air as fluffy spun-sugar cloud letters in pink and lilac: a title cloud behind his head and the rest floating in front of him over a candy-floss cloud bank.",
  use: "Dreamy, soft, feel-good lines: daydreams, manifesting, 'head in the clouds' moments.",
  needs: ["cut"],
  assets: ["assets/tex/poster-blush-pink/fbm.png"],
    render(c, S) {
    const P = PBP, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Fredoka", 700);
    const o = { font: F, upper: true, strip: true, max: 260, min: 60, lh: 0.9, gap: 0.2, scale: w => w.emph ? 1.1 : 1 };
    const lay = P.cache(`cc-lay|${P.key(S)}`, () => P.split(c, S.words, { ...o, top: 300, maxH: 260, maxW: 1040, maxLines: 2, valign: "bottom" }, { ...o, top: 620, maxH: 740, maxW: 980, valign: "middle" }, 1.1));
    const fbm = P.texData(S, "fbm.png");
    const cloud = (key, mk, size, tint) => P.lit(`ccl|${key}`, mk, {
      blur: Math.round(size * 0.045), depth: size * 0.05, profile: "soft",
      fluff: fbm && { data: fbm, sc: 1.6 * 100 / size, amp: 0.34, thr: 0.42, soft: 0.07 },
      bump: fbm && { data: fbm, sc: 2.4 * 100 / size, amp: 0.3, ox: 77, oy: 31 },
      albedo: P.albedo(`cc|${key}`, mk, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w * 0.25, h); gr.addColorStop(0, "#fff3f8"); gr.addColorStop(0.5, tint); gr.addColorStop(1, "#b49af0"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
      amb: 0.74, dif: 0.4, spec: 0.06, shin: 10, spec2: 0.08, shin2: 4, rim: [255, 244, 250], rimK: 0.6,
    });
    const draw = (g, w, i) => {
      const k = U.outCubic(U.clamp((lt - w.t0 + 0.08) / 0.55));
      if (k <= 0) return;
      const tint = w.emph ? "#ff7fb8" : i % 2 ? "#ffa8d0" : "#f49ad0";
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.25), { stroke: Math.round(w.size * 0.015) });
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
      for (let i = 0; i < 26; i++) { const x = 60 + i * 46 + U.hash(i * 3.1) * 30, y = 300 + U.hash(i * 5.7) * 60 - Math.sin(i / 25 * Math.PI) * 40, r = 50 + U.hash(i * 1.9) * 50; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      g.fillRect(0, 300, 1300, 120);
      return { cv, ox: 0, oy: 0, w: 1300, h: 420 };
    });
    const bl = cloud("bank", bank, 300, "#ffc2dc");
    const ba = U.outCubic(U.inv(0, 0.6, lt));
    c.save(); c.globalAlpha = ba * out; c.drawImage(bl.cv, -110 + bl.ox, 1250 + bl.oy + (1 - ba) * 80 + Math.sin(S.t * 0.8) * 5); c.restore();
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
