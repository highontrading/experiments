// Gummy Jelly: translucent gummy-candy words drop in front of the speaker and jiggle; you can see
// him refracted through the sugar, with coloured light pooling in their shadows.
VFX.style({
  id: "pbp-gummy-jelly", name: "Gummy Jelly", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Chewy", "Inter"],
  desc: "Each word drops in as a chunky translucent gummy candy in cherry, butter, mint or lilac, jiggles as it lands and refracts the speaker behind it, casting a coloured candy shadow.",
  use: "Sweet, fun, snackable tips and anything you want to feel chewy and playful.",
  needs: [],
  render(c, S) {
    const P = PBP, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Chewy", 400);
    const lay = P.cache(`gj-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 980, maxH: 860, max: 260, min: 60, lh: 0.88, gap: 0.2, top: 610, valign: "middle", scale: w => w.emph ? 1.15 : 1 }));
    const pal = [[236, 24, 58], [255, 196, 32], [46, 205, 140], [160, 110, 240], [255, 110, 60], [255, 84, 160]];
    const R = U.layer("pbp-gj"), r = R.c;
    const items = [];
    lay.items.forEach((w, i) => {
      if (!P.on(w, lt, 0.12)) return;
      const t = lt - w.t0 + 0.12;
      const drop = U.clamp(t / 0.22);
      const yo = -260 * (1 - drop * drop);
      const land = Math.max(0, t - 0.22);
      const jig = t > 0.22 ? Math.sin(land * 22) * Math.exp(-land * 5.5) : 0;
      const col = w.emph ? pal[0] : pal[(i + S.seed) % pal.length];
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.14));
      const key = `gj|${w.txt}|${w.size}|${col}`;
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.07), depth: w.size * 0.16, base: col, deep: col.map(v => Math.min(255, v * 1.25 + 40)), amb: 0.8, dif: 0.35, spec: 1.4, shin: 110, spec2: 0.35, shin2: 14, rim: col.map(v => v * 0.5), rimK: 1.0, alpha: (h, nz, sp) => 0.5 + 1.6 * (1 - nz) + sp });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.06), `rgb(${col.map(v => Math.round(v * 0.7)).join(",")})`);
      const rot = (U.hash(i * 7.1 + S.seed) - 0.5) * 0.16;
      items.push({ w, lit, mk, sh, yo, sx: 1 + jig * 0.1, sy: 1 - jig * 0.12, rot, a: U.clamp(t / 0.08), drop });
    });
    c.save(); c.globalAlpha = out;
    // coloured candy shadows
    for (const it of items) { c.save(); c.globalAlpha = out * 0.38 * it.drop; c.globalCompositeOperation = "multiply"; drawB(c, it, it.sh, 0.05 * it.w.size, 0.12 * it.w.size); c.restore(); }
    // refraction: the scene through the jelly, magnified and nudged
    for (const it of items) drawB(r, it, it.mk, 0, 0);
    r.globalCompositeOperation = "source-in";
    r.filter = "blur(2px)"; r.drawImage(S.footage, -30, -22, 1080 * 1.06, 1920 * 1.06); r.filter = "none";
    r.globalCompositeOperation = "color";
    for (const it of items) drawB(r, it, it.lit, 0, 0);
    r.globalCompositeOperation = "screen"; r.globalAlpha = 0.35;
    for (const it of items) drawB(r, it, it.lit, 0, 0);
    r.globalAlpha = 1;
    r.globalCompositeOperation = "source-over";
    c.drawImage(R.cv, 0, 0);
    for (const it of items) { c.save(); c.globalAlpha = out * it.a; drawB(c, it, it.lit, 0, 0); c.restore(); }
    c.restore();
    function drawB(g, it, bm, dx, dy) {
      const w = it.w, px = w.width / 2, py = -w.size * 0.05;
      g.save(); g.translate(w.x + px + dx, w.y + it.yo + py + dy); g.rotate(it.rot); g.scale(it.sx, it.sy);
      g.drawImage(bm.cv, bm.ox - px, bm.oy - py); g.restore();
    }
    P.grain(c, S, 0.06);
  },
});
