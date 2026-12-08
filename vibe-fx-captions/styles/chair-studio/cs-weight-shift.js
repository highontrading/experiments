// Weight shift: a thin Inter line where the spoken word swells from hairline to heavy on the variable weight axis.
VFX.style({
  id: "cs-weight-shift", name: "Weight Shift", bg: "chair-studio", family: "emphasis",
  fonts: ["Inter"],
  desc: "Every word sits in ultra-thin Inter; the word being spoken smoothly swells to extra-bold on the variable weight axis, then relaxes.",
  use: "Talking-head explainers where the eye should follow the voice without loud colour.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 5, 24); if (!pg) return;
    const x0 = 84;
    const ex = CS.exit(S), size = 98 * CS.fitScale(c, S, pg.words, { x0, y0: 560, size: 98, lh: 104, gap: 46, fontAt: (w, s) => U.font(s, "Inter", 800) }), lh = size * 1.06;
    const fMax = w => U.font(size, "Inter", 800);
    const lines = CS.flow(c, S, pg.words, { x0, y0: 560, lh, maxW: 860, size, gap: 46, font: fMax, space: size * 0.24 });
    c.textBaseline = "alphabetic";
    const pin = U.outCubic(U.inv(pg.t0 - 0.1, pg.t0 + 0.3, S.lt));
    lines.forEach(ln => ln.words.forEach((w, k) => {
      if (!CS.seen(w, S, 0.12)) return;
      const nx = S.words[w.i + 1];
      const live = CS.live(w, S, nx);
      const wt = Math.round(220 + 580 * live);
      const a = U.outCubic(U.inv(w.t0 - 0.12, w.t0 + 0.2, S.lt));
      c.save(); c.globalAlpha = a * ex;
      c.font = U.font(size, "Inter", wt); c.fillStyle = CS.ink;
      const dw = c.measureText(w.w).width, wx = x0 + w.x + (k === 0 ? 0 : (w.width - dw) / 2);
      c.fillText(w.w, wx, ln.y);
      if (w.emph) { c.fillStyle = CS.orange; c.globalAlpha = a * ex * (0.4 + 0.6 * live); c.fillRect(wx, ln.y + 18, 18, 18); }
      c.restore();
    }));
  },
});
