// Soft Focus: a dreamy diffusion glow over the whole frame; pearl italic words drift out of a
// deep blur into focus, each wrapped in a blush bloom.
VFX.style({
  id: "bp-soft-focus", name: "Soft Focus", bg: "blush-pink", family: "reveal",
  fonts: ["Cormorant Garamond"],
  desc: "The frame takes on a hazy diffusion-filter glow while pearl italic words drift out of a deep blur into crisp focus inside a soft blush bloom.",
  use: "Dreamy, romantic, reflective lines and slow beauty b-roll.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    // diffusion: blurred copy screened over the frame
    const hz = U.outCubic(U.inv(0, 0.6, lt)) * out;
    const bl = BP.blurred(S, 6, "bp_soft");
    c.save(); c.globalAlpha = 0.5 * hz; c.globalCompositeOperation = "screen"; c.drawImage(bl, 0, 0, 1080, 1920); c.restore();
    const vg = c.createRadialGradient(540, 1000, 300, 540, 1000, 1200);
    vg.addColorStop(0, "rgba(255,230,238,0)"); vg.addColorStop(1, `rgba(255,214,228,${0.45 * hz})`);
    c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    const F = s => U.font(s, "Cormorant Garamond", 600, "italic");
    const size = BP.fitWords(c, S.words, 860, 150, F, 60);
    const L = BP.page(c, S, { max: 4, chars: 18, font: F(size), maxW: 880, lh: size * 1.0, cy: 1200 });
    if (!L) return;
    c.font = F(size); c.textBaseline = "alphabetic";
    // bloom backing behind the visible words
    for (const w of L.items) {
      const k = U.inv(w.t0 - 0.08, w.t0 + 0.5, lt); if (k <= 0) continue;
      const e = U.outCubic(k);
      c.save(); c.globalAlpha = out * e * 0.9;
      c.shadowColor = "rgba(122,20,60,0.55)"; c.shadowBlur = 44; c.shadowOffsetX = 3000;
      c.fillStyle = "#000"; c.fillText(w.w, w.x - 3000, w.y);
      c.restore();
      c.save(); c.globalAlpha = out * U.clamp(e * 1.3);
      if (e < 0.98) c.filter = `blur(${(1 - e) * 22}px)`;
      const sc = 1 + (1 - e) * 0.12;
      c.translate(w.x + w.width / 2, w.y - size * 0.3); c.scale(sc, sc);
      c.shadowColor = "rgba(255,200,220,0.9)"; c.shadowBlur = 24;
      c.fillStyle = w.emph ? "#ffe1ea" : "#fffaf6";
      c.fillText(w.w, -w.width / 2, size * 0.3);
      c.restore();
    }
  },
});
