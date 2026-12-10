// Pixel build: each word assembles from flying 8-bit blocks that snap into a crisp pixel-font word with a hard drop shadow.
VFX.style({
  id: "vi-pixel-build", name: "Pixel Build", bg: "violet", family: "reveal",
  fonts: ["Press Start 2P"],
  desc: "Every word is built from chunky 8-bit pixel blocks that fly in from scattered positions and snap into a crisp bitmap word with a hard magenta drop shadow.",
  use: "Gaming, retro tech and playful explainer reels; great for levelling-up and score moments.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 13 });
    if (!pg) return;
    const out = 1 - S.outP;
    const sm = U.layer("vi-px-m", 8, 8); sm.c.font = U.font(8, "Press Start 2P", 400);
    // block size so the page fits 2 lines
    const words = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    let bs = 13; let lines;
    for (;;) { lines = U.lines(sm.c, words, Math.floor(900 / bs), 8); if (lines.length <= 2 || bs <= 7) break; bs--; }
    const lh = 12 * bs, n = lines.length, cy = 1225;
    c.save(); c.globalAlpha = out;
    lines.forEach((ln, li) => {
      const x0 = Math.round(540 - ln.width * bs / 2), y0 = Math.round(cy - n * lh / 2 + li * lh + 2 * bs);
      ln.words.forEach(w => {
        if (S.lt < w.t0 - 0.1) return;
        const ww = Math.ceil(w.width) + 1;
        const L = U.layer("vi-px-w", ww, 9); L.c.font = U.font(8, "Press Start 2P", 400); L.c.textBaseline = "top"; L.c.fillStyle = "#fff"; L.c.fillText(w.w, 0, 0);
        const d = L.c.getImageData(0, 0, ww, 9).data;
        const blocks = [];
        for (let y = 0; y < 9; y++) for (let x = 0; x < ww; x++) if (d[(y * ww + x) * 4 + 3] > 120) blocks.push([x, y]);
        const draw = (dx, dy, col, alphaK) => blocks.forEach(([x, y], q) => {
          const h = U.hash(x * 13.1 + y * 7.7 + w.i * 3.3);
          const t = U.inv(w.t0 - 0.08 + h * 0.12, w.t0 + 0.12 + h * 0.12, S.lt);
          if (t <= 0) return;
          const e = U.outCubic(t);
          const sx = (U.hash(q + w.i * 91) - 0.5) * 420, sy = (U.hash(q * 1.7 + w.i * 37) - 0.5) * 300 - 80;
          const px = x0 + (w.x + x) * bs + sx * (1 - e) + dx, py = y0 + y * bs + sy * (1 - e) + dy;
          c.globalAlpha = out * U.clamp(t * 3) * alphaK;
          c.fillStyle = col(t); c.fillRect(Math.round(px), Math.round(py), bs - 1, bs - 1);
        });
        draw(bs * 0.6, bs * 0.6, () => "#ff3fd8", 1);
        draw(0, 0, t => t < 1 ? "#9ff8ff" : (w.emph ? "#c6ff3f" : "#ffffff"), 1);
      });
    });
    c.restore();
  },
});
