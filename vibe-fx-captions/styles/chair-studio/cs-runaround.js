// Runaround: a justified block of type whose right edge hugs the sitter's silhouette, line by line, like a magazine wrap.
VFX.style({
  id: "cs-runaround", name: "Runaround", bg: "chair-studio", family: "person",
  fonts: ["Inter"],
  desc: "A justified paragraph fills the wall and each line ends exactly at the sitter's outline, so the text wraps around his head, shoulder and arm as it is spoken.",
  use: "Longer lines and storytelling; editorial layouts that interact with the subject.",
  needs: ["cut"],
  render(c, S) {
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S), x0 = 76, size = 60, lh = size * 1.14;
    const font = w => U.font(size, "Inter", w.emph ? 700 : 500);
    const lines = CS.flow(c, S, S.words, { x0, y0: U.clamp(head.y0 + 70, 420, 900), lh, maxW: 900, size, gap: 26, font, space: size * 0.24, minW: 150 });
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => {
      const last = li === lines.length - 1, n = ln.words.length;
      let extra = (!last && n > 1) ? (ln.avail - ln.width) / (n - 1) : 0;
      if (extra > size * 0.55) extra = 0;   // avoid rivers: leave short lines ragged
      ln.words.forEach((w, k) => {
        const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.28, S.lt)); if (e <= 0) return;
        c.globalAlpha = ex * e; c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
        c.fillText(w.w, x0 + w.x + extra * k, ln.y + (1 - e) * 14);
      });
      // contour tick at the end of each line, marking the silhouette
      const first = ln.words[0];
      const a = U.smooth(first.t0 - 0.1, first.t0 + 0.3, S.lt) * ex;
      if (a > 0) { c.globalAlpha = a * 0.7; c.fillStyle = CS.orange; c.fillRect(x0 + ln.avail + 12, ln.y - size * 0.62, 3, size * 0.7); }
    });
    c.globalAlpha = 1;
  },
});
