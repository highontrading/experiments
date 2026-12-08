// Eye line: a hairline at the sitter's eye level runs across the frame behind his head; the caption sits on it.
VFX.style({
  id: "cs-eye-line", name: "Eye Line", bg: "chair-studio", family: "person",
  fonts: ["Instrument Sans", "IBM Plex Mono"],
  desc: "A hairline horizon locks to the sitter's eye level and runs behind his head across the frame; the words sit on the line and the height is noted in mono.",
  use: "Direct-to-camera statements, perspective and point-of-view content.",
  needs: ["cut"],
  render(c, S) {
    const pg = CS.page(S, 4, 20); if (!pg) return;
    const ex = CS.exit(S), head = CS.head(S);
    const y = head.y0 + head.h * 0.46;
    const d = U.inOut(U.inv(0, 0.6, S.lt));
    // line behind the head
    c.save(); c.globalAlpha = ex; c.fillStyle = CS.ink;
    c.fillRect(70, y - 1, (1010 - 70) * d, 2);
    CS.tick(c, 70, y, 8, 2); if (d > 0.98) CS.tick(c, 1010, y, 8, 2);
    c.restore();
    S.person(c);
    // labels on the far side
    const la = U.smooth(0.4, 0.8, S.lt) * ex;
    CS.meta(c, "EYE LEVEL", 1010, y - 16, { size: 15, a: 0.75 * la, align: "right", sp: 3 });
    CS.meta(c, "+" + (1000 + Math.round((S.H - y) * 0.62)) + " MM", 1010, y + 30, { size: 15, a: 0.6 * la, align: "right", sp: 2 });
    // caption on the line, left of the head, lines stack upward
    const maxW = Math.max(260, head.x0 - 60 - 80);
    const size0 = 64;
    const font = (w, s) => U.font(s, "Instrument Sans", w.emph ? 700 : 500);
    c.font = font({}, size0);
    c.font = font({ emph: true }, size0); const longest = Math.max(...pg.words.map(q => c.measureText(q.w).width));
    let size = Math.max(34, Math.min(size0, size0 * maxW / longest)), lines = U.lines(c, pg.words, maxW, size * 0.26, w => font(w, size));
    if (lines.length > 3) { size = Math.min(size, 50); lines = U.lines(c, pg.words, maxW, size * 0.26, w => font(w, size)); }
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.3, S.lt)); if (e <= 0) return;
      const by = y - 22 - (lines.length - 1 - li) * size * 1.1;
      c.save(); c.beginPath(); c.rect(0, by - size, S.W, size * 1.08); c.clip();
      c.globalAlpha = ex; c.font = font(w, size); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(w.w, 80 + w.x, by + (1 - e) * size);
      c.restore();
    }));
    // orange eye marker on the line at the head
    c.globalAlpha = ex * d; c.fillStyle = CS.orange; c.beginPath(); c.arc(head.x0 - 22, y, 6, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  },
});
