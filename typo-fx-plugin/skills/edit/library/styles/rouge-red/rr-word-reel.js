// Word Reel: a vertical reel of words rolls upward like a slot drum; the live word locks big in the window.
VFX.style({
  id: "rr-word-reel", name: "Word Reel", bg: "rouge-red", family: "kinetic",
  fonts: ["League Gothic", "Inter"],
  desc: "Words roll up a vertical drum with a mechanical snap; the live word locks large between two blood-red rails while spoken words shrink, fade and curve away above it.",
  use: "Lists, steps and rapid-fire tips where each word should land with a click.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const act = U.activeIdx(S.words, lt + 0.06); if (act < 0) return;
    const fontFn = s => U.font(s, "League Gothic", 400);
    const cy = 1290, slot = 190;
    // continuous position: index of the word at the window, with snap easing
    let pos = 0;
    S.words.forEach((w, i) => { if (i) pos += U.outBack(U.inv(w.t0 - 0.08, w.t0 + 0.1, lt), 1.8); });
    // rails
    RR.scrim(c, S.W / 2, cy - 60, 700, 300, 0.4 * a * U.smooth(0.1, 0.4, lt));
    const rk = U.inOut(S.inP);
    c.globalAlpha = a; c.fillStyle = K.blood;
    c.fillRect(S.W / 2 - 470 * rk, cy - slot / 2 - 6, 940 * rk, 6); c.fillRect(S.W / 2 - 470 * rk, cy + slot / 2, 940 * rk, 6);
    c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = Math.max(0, act - 4); i <= act; i++) {
      const w = S.words[i];
      const d = i - pos;                      // 0 at window, negative above
      const y = cy + d * slot * 0.95 - (d < 0 ? Math.pow(-d, 1.4) * 10 : 0);
      if (y < 360) continue;
      const big = 1 - U.clamp(Math.abs(d));
      const tx = w.w.toUpperCase();
      const size = U.fit(c, tx, 880, 210, fontFn, 80) * U.lerp(0.55, 1, big);
      c.font = fontFn(size);
      const app = U.inv(w.t0 - 0.08, w.t0 + 0.04, lt);
      c.save(); c.globalAlpha = a * app * U.clamp(1 + d * 0.28);
      c.translate(S.W / 2, y); c.scale(1, U.lerp(0.75, 1, big));
      c.fillStyle = big > 0.5 ? K.cream : "rgba(248,236,224,0.8)";
      c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 16;
      c.fillText(tx, 0, size * 0.04); c.restore();
    }
  },
});
