// Tracking in: wide-spaced capitals collapse to their final tracking as each word is spoken.
VFX.style({
  id: "cs-tracking-in", name: "Tracking In", bg: "chair-studio", family: "reveal",
  fonts: ["Julius Sans One", "IBM Plex Mono"],
  desc: "Airy all-caps words arrive with very wide letter-spacing and glide together into a tight, gallery-style stack.",
  use: "Elegant intros, brand names and slow, premium statements.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 20); if (!pg) return;
    const head = CS.head(S), edge = CS.edge(S);
    const x0 = 86, ex = CS.exit(S);
    const lh = 104; let y = 560;
    c.textBaseline = "alphabetic";
    // tiny meta rule above the stack
    const pa = U.outCubic(U.inv(pg.t0 - 0.1, pg.t0 + 0.4, S.lt)) * ex;
    CS.hair(c, x0, y - 118, x0 + 64 * pa, y - 118, 2, CS.ink, 0.9);
    CS.meta(c, "STATEMENT / " + String(pg.i + 1).padStart(2, "0"), x0 + 84, y - 111, { size: 17, a: 0.65 * pa });
    pg.words.forEach((w, k) => {
      const k1 = U.inv(w.t0 - 0.06, w.t0 + 0.55, S.lt); if (k1 <= 0) return;
      const e = U.outQuint(k1), txt = w.w.toUpperCase();
      const avail = Math.min(820, edge(y - 70, y + 10) - 50 - x0);
      const fin = 6; let size = 76;
      c.letterSpacing = fin + "px";
      size = CS.fitSize(c, txt, avail, 76, s => U.font(s, "Julius Sans One", 400), 40);
      const sp = fin + (1 - e) * 46;
      c.save();
      c.globalAlpha = U.clamp(e * 1.6) * ex;
      c.font = U.font(size, "Julius Sans One", 400); c.letterSpacing = sp.toFixed(1) + "px";
      c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(txt, x0, y);
      c.restore();
      y += lh * size / 76;
    });
    c.letterSpacing = "0px";
  },
});
