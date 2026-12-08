// Rack focus: the studio drops softly out of focus while each word pulls sharp in front of it.
VFX.style({
  id: "cs-rack-focus", name: "Rack Focus", bg: "chair-studio", family: "reveal",
  fonts: ["Manrope"],
  desc: "Like a lens racking focus: the scene softens behind the caption while each light word pulls from a big blur into crisp focus.",
  use: "Moments that need the viewer to stop and read, quotes and key insights.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 4, 22); if (!pg) return;
    const ex = CS.exit(S);
    // background defocus
    const bk = U.smooth(0.0, 0.6, S.lt) * ex;
    if (bk > 0.02) { c.save(); c.filter = `blur(${(7 * bk).toFixed(1)}px)`; c.globalAlpha = 1; c.drawImage(S.footage, 0, 0); c.restore();
      c.fillStyle = `rgba(240,243,246,${0.18 * bk})`; c.fillRect(0, 0, S.W, S.H); }
    const x0 = 84, size = 96 * CS.fitScale(c, S, pg.words, { x0, y0: 640, size: 96, lh: 104, lines: 1, gap: 0, maxW: 900, fontAt: (w, s) => U.font(s, "Manrope", w.emph ? 700 : 300), edge: () => 1010 }), lh = size * 1.08;
    const font = w => U.font(size, "Manrope", w.emph ? 700 : 300);
    c.font = font({});
    const lines = U.lines(c, pg.words, 820, size * 0.25, font);
    const y0 = 640 - (lines.length - 1) * lh / 2;
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.45, S.lt)); if (e <= 0) return;
      const sc = 1 + (1 - e) * 0.18, bx = x0 + w.x + w.width / 2, by = y0 + li * lh;
      c.save(); c.globalAlpha = U.clamp(e * 1.4) * ex;
      const bl = (1 - e) * 22 + (1 - ex) * 10; if (bl > 0.4) c.filter = `blur(${bl.toFixed(1)}px)`;
      c.translate(bx, by); c.scale(sc, sc); c.font = font(w); c.textAlign = "center";
      c.fillStyle = CS.ink; c.fillText(w.w, 0, 0);
      c.restore();
    }));
  },
});
