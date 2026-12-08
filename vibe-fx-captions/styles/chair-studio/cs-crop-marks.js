// Crop marks: printer's crop marks glide from word to word and frame the one being spoken, with a tiny size readout.
VFX.style({
  id: "cs-crop-marks", name: "Crop Marks", bg: "chair-studio", family: "emphasis",
  fonts: ["Geist", "IBM Plex Mono"],
  desc: "Four hairline crop marks travel across the caption and lock around the spoken word, with a tiny mono measurement above it.",
  use: "Design, product and tool explainers: anything about precision and detail.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 4, 20); if (!pg) return;
    const x0 = 96, fAt = (w, s) => U.font(s, "Geist", w.emph ? 600 : 400);
    const ex = CS.exit(S), size = 84 * CS.fitScale(c, S, pg.words, { x0, y0: 600, size: 84, lh: 110, gap: 60, fontAt: fAt }), lh = size * 1.32;
    const font = w => fAt(w, size);
    const lines = CS.flow(c, S, pg.words, { x0, y0: 600, lh, maxW: 820, size, gap: 60, font, space: size * 0.3 });
    c.textBaseline = "alphabetic";
    const boxes = [];
    lines.forEach(ln => ln.words.forEach(w => {
      boxes.push({ w, x: x0 + w.x - 16, y: ln.y - size * 0.8, wd: w.width + 32, h: size * 1.06 });
      const a = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.25, S.lt)); if (a <= 0) return;
      c.globalAlpha = a * ex; c.font = font(w); c.fillStyle = CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y);
    }));
    c.globalAlpha = 1;
    // crop marks: interpolate between the previous and current word boxes
    let k = -1; boxes.forEach((b, i) => { if (S.lt >= b.w.t0 - 0.05) k = i; });
    if (k < 0) return;
    const cur = boxes[k], prev = boxes[Math.max(0, k - 1)];
    const m = U.inOut(U.inv(cur.w.t0 - 0.05, cur.w.t0 + 0.2, S.lt));
    const L = (a, b) => U.lerp(a, b, k === 0 ? 1 : m);
    const bx = L(prev.x, cur.x), by = L(prev.y, cur.y), bw = L(prev.wd, cur.wd), bh = L(prev.h, cur.h);
    const arm = 20;
    c.save(); c.globalAlpha = ex * U.outCubic(U.inv(pg.t0 - 0.05, pg.t0 + 0.2, S.lt));
    c.strokeStyle = CS.orange; c.lineWidth = 2.5; c.beginPath();
    const corner = (x, y, sx, sy) => { c.moveTo(x + sx * arm, y); c.lineTo(x, y); c.lineTo(x, y + sy * arm); };
    corner(bx, by, 1, 1); corner(bx + bw, by, -1, 1); corner(bx, by + bh, 1, -1); corner(bx + bw, by + bh, -1, -1);
    c.stroke();
    CS.meta(c, `${Math.round(bw)} × ${Math.round(bh)}`, bx + 2, by - 16, { size: 15, col: CS.orange, a: 0.95, sp: 2 });
    c.restore();
  },
});
