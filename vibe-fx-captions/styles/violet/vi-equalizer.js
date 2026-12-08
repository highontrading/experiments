// Spectrum EQ: the caption stands on a live audio spectrum; bars and falling peak caps dance to the voice, letters of the spoken word kick up with it.
VFX.style({
  id: "vi-equalizer", name: "Spectrum EQ", bg: "violet", family: "voice",
  fonts: ["Oxanium"],
  desc: "A neon audio spectrum with falling peak caps reacts to the real voiceover under the caption, and the letters of the word being spoken kick upward on the loud syllables.",
  use: "Podcasts, music commentary and voice-led reels where you want the audio to be visible.",
  needs: [],
  render(c, S) {
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.35, S.lt));
    const N = 36, X0 = 90, X1 = 990, base = Math.min(1476, VI.capY(S, 1440)), maxH = 150, bw = (X1 - X0) / N;
    const spec = (i, tt) => { const a = S.amp(tt); const f = 0.35 + 0.65 * Math.abs(U.noise1(i * 0.7 + tt * 9)) ; const shape = Math.exp(-Math.pow((i - N * 0.38) / (N * 0.42), 2)); return a * f * (0.35 + 0.65 * shape); };
    c.save(); c.globalAlpha = out * inK;
    // bars
    for (let i = 0; i < N; i++) {
      const v = spec(i, S.t), h = 8 + v * maxH;
      const x = X0 + i * bw + 3;
      const g = c.createLinearGradient(0, base - maxH, 0, base);
      g.addColorStop(0, "#3ff5ff"); g.addColorStop(0.5, "#a35cff"); g.addColorStop(1, "#ff3fd8");
      c.fillStyle = g; c.shadowColor = "#b05cff"; c.shadowBlur = 12;
      for (let y = base; y > base - h; y -= 12) c.fillRect(x, y - 9, bw - 6, 9);
      // peak cap: max of the recent past minus gravity
      let pk = 0; for (let k = 0; k < 10; k++) pk = Math.max(pk, spec(i, S.t - k * 0.05) * maxH - k * k * 2.2);
      c.fillStyle = "#ffffff"; c.shadowBlur = 8; c.fillRect(x, base - 8 - pk - 16, bw - 6, 4);
    }
    c.shadowBlur = 0;
    // reflection line
    c.fillStyle = "rgba(199,182,255,0.4)"; c.fillRect(X0, base + 6, X1 - X0, 2);
    c.restore();
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const act = U.activeIdx(S.words, S.lt);
    const F = s => U.font(s, "Oxanium", 800);
    const b = VI.block(c, pg.words, { font: F, size: 112, maxW: 900, maxLines: 2, lh: 1.02, cy: base - 270, upper: true });
    const sz = b.size, a = S.amp();
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic"; c.textAlign = "left";
    VI.allWords(b).forEach(w => {
      const k = U.outBack(U.wordIn(w, S.lt, 0.2), 2); if (k <= 0) return;
      const on = w.i === act;
      let x = w.x;
      [...w.w].forEach((ch, j) => {
        const cw = c.measureText(ch).width;
        const kick = on ? a * sz * 0.28 * (0.5 + 0.5 * Math.abs(U.noise1(j * 1.7 + S.t * 7))) : 0;
        c.save(); c.translate(x + cw / 2, w.y - kick); c.scale(1, 0.6 + 0.4 * U.clamp(k, 0, 1.3));
        c.fillStyle = on ? "#ffffff" : (w.emph ? "#3ff5ff" : "#d7ccff");
        c.shadowColor = on ? "#ff3fd8" : "rgba(10,4,30,0.6)"; c.shadowBlur = on ? 24 : 16;
        c.globalAlpha = out * U.clamp(k);
        c.fillText(ch, -cw / 2, 0); c.restore();
        x += cw;
      });
    });
    c.restore();
  },
});
