// Signal rule: a short international-orange rule glides under the word being spoken; key words keep a hairline.
VFX.style({
  id: "cs-signal-rule", name: "Signal Rule", bg: "chair-studio", family: "emphasis",
  fonts: ["Instrument Sans"],
  desc: "Clean grotesk words appear in sync while a single thick international-orange rule slides beneath the spoken word; key words keep a fine graphite underline.",
  use: "Everyday talking-head captions that need one clear point of focus.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 5, 24); if (!pg) return;
    const x0 = 82, fAt = (w, s) => U.font(s, "Instrument Sans", w.emph ? 700 : 500);
    const ex = CS.exit(S), size = 78 * CS.fitScale(c, S, pg.words, { x0, y0: 580, size: 78, lh: 101, gap: 50, fontAt: fAt }), lh = size * 1.3;
    const font = w => fAt(w, size);
    const lines = CS.flow(c, S, pg.words, { x0, y0: 580, lh, maxW: 860, size, gap: 50, font, space: size * 0.27 });
    c.textBaseline = "alphabetic";
    const boxes = [];
    lines.forEach(ln => ln.words.forEach(w => {
      boxes.push({ w, x: x0 + w.x, y: ln.y + 18, wd: w.width });
      const a = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.22, S.lt)); if (a <= 0) return;
      c.globalAlpha = a * ex; c.font = font(w); c.fillStyle = CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y + (1 - a) * 8);
      if (w.emph) { const u = U.smooth(w.t0 + 0.2, w.t0 + 0.5, S.lt); c.fillRect(x0 + w.x, ln.y + 18, w.width * u, 2); }
    }));
    let k = -1; boxes.forEach((b, i) => { if (S.lt >= b.w.t0 - 0.06) k = i; });
    if (k < 0) return;
    const cur = boxes[k], prev = boxes[Math.max(0, k - 1)];
    const m = k === 0 ? 1 : U.spring(S.lt - cur.w.t0 + 0.06, 16, 0.7);
    const bx = U.lerp(prev.x, cur.x, m), bw = U.lerp(prev.wd, cur.wd, m), by = U.lerp(prev.y, cur.y, U.clamp(m));
    const grow = U.outCubic(U.inv(pg.t0 - 0.06, pg.t0 + 0.2, S.lt));
    c.globalAlpha = ex; c.fillStyle = CS.orange; c.fillRect(bx, by + 4, bw * grow, 8);
    c.globalAlpha = 1;
  },
});
