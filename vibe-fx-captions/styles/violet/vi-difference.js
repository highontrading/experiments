// Difference blend: giant type in difference mode inverts the footage under it: electric lime over the violet wall, ink-dark across his white tee.
VFX.style({
  id: "vi-difference", name: "Difference Blend", bg: "violet", family: "inverse",
  fonts: ["Bricolage Grotesque"],
  desc: "Huge words set in difference blend mode invert whatever is under them, turning electric lime on the violet wall and near-black across his white tee as they slide up into place.",
  use: "Art-direction and design reels that want a bold editorial colour twist without boxes or bars.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 12 });
    if (!pg) return;
    const F = s => U.font(s, "Bricolage Grotesque", 800);
    const b = VI.block(c, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { font: F, size: 196, maxW: 940, maxLines: 2, lh: 0.9, cy: 960, gap: 0.2, track: -0.035 });
    const sz = b.size, out = 1 - S.outP;
    c.save(); c.globalCompositeOperation = "difference"; c.font = F(sz); c.letterSpacing = (-0.035 * sz) + "px"; c.textBaseline = "alphabetic";
    VI.allWords(b).forEach(w => {
      const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.35, S.lt)); if (k <= 0) return;
      c.save(); c.beginPath(); c.rect(w.x - 30, w.y - sz * 1.0, w.width + 60, sz * 1.25); c.clip();
      c.globalAlpha = out; c.fillStyle = "#ffffff"; c.fillText(w.w, w.x, w.y + (1 - k) * sz * 1.05);
      c.restore();
    });
    // rule + index in difference too
    const k0 = U.outQuint(U.inv(0.1, 0.6, S.lt));
    c.globalAlpha = out; c.fillStyle = "#ffffff"; c.fillRect(70, b.bottom + 34, 940 * k0, 6);
    c.restore();
  },
});
