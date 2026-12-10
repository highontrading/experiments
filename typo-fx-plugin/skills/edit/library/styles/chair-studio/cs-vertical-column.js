// Vertical column: rotated grotesk set top-to-bottom in narrow columns that build right-to-left, gallery-wall style.
VFX.style({
  id: "cs-vertical-column", name: "Vertical Column", bg: "chair-studio", family: "layout",
  fonts: ["Space Grotesk", "IBM Plex Mono"],
  desc: "The line is set sideways in tall narrow columns that grow downward word by word and stack right to left beside the sitter, with a hairline axis.",
  use: "Quotes, names and short statements that should feel like exhibition wall graphics.",
  needs: [],
  render(c, S) {
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S);
    const size = 62, colW = 82, top = 400;
    const colLen = 600;
    const font = w => U.font(size, "Space Grotesk", w.emph ? 700 : 400);
    // wrap words into columns
    const cols = U.lines(c, S.words, colLen, size * 0.3, font);
    const right = Math.max(330, Math.min(edge(top, top + colLen) - 110, 420));
    c.textBaseline = "alphabetic";
    cols.forEach((col, ci) => {
      const cx = right - ci * colW;        // baseline x of this column (text hangs to the left)
      const first = col.words[0]; if (!CS.seen(first, S, 0.1)) return;
      const la = U.outCubic(U.inv(first.t0 - 0.15, first.t0 + 0.3, S.lt));
      c.save(); c.globalAlpha = ex;
      if (ci === 0) CS.hair(c, cx + 64, top - 20, cx + 64, top - 20 + (colLen + 30) * la, 1.5, CS.ink, 0.6);
      c.translate(cx, top); c.rotate(Math.PI / 2);
      col.words.forEach(w => {
        const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.35, S.lt)); if (e <= 0) return;
        c.globalAlpha = ex * U.clamp(e * 1.4); c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
        c.fillText(w.w, w.x - (1 - e) * 30, 0);
      });
      c.restore();
    });
    // meta at the foot of the first column
    if (cols.length) CS.meta(c, "VOL. " + (S.index + 1), right + 72, top - 2, { size: 15, a: 0.55 * U.smooth(0, 0.4, S.lt) * ex, align: "left" });
  },
});
