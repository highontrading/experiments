// Weight wave: a variable-font ripple runs through the spoken word, letters swelling from hairline inline strokes to full black and back.
VFX.style({
  id: "vi-weight-wave", name: "Weight Wave", bg: "violet", family: "emphasis",
  fonts: ["Tourney"],
  desc: "Built on a variable font: a weight ripple travels through each word as it is spoken, letters swelling from hollow hairline inlines to solid black weight and settling at bold.",
  use: "Design, typography and creative-tool content: shows off variable type and keeps the eye on the voice.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = (s, wt = 700) => U.font(s, "Tourney", wt);
    const b = VI.block(c, pg.words, { font: s => F(s, 800), size: 150, maxW: 900, maxLines: 2, lh: 0.98, cy: VI.capY(S, 1225), upper: true, track: 0.02 });
    const sz = b.size, out = 1 - S.outP, act = U.activeIdx(S.words, S.lt);
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic"; c.textAlign = "center";
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.05) return;
      c.font = F(sz, 800); c.letterSpacing = (0.02 * sz) + "px";
      const chars = [...w.w]; const widths = chars.map(ch => c.measureText(ch).width);
      c.letterSpacing = "0px";
      let x = w.x;
      const n = chars.length;
      chars.forEach((ch, j) => {
        const cx = x + widths[j] / 2; x += widths[j];
        // wave: travels across the word over 0.5 s from its t0
        const ph = (S.lt - w.t0) / 0.5 - j / Math.max(1, n) * 0.8;
        const bump = Math.exp(-Math.pow((ph - 0.3) * 4.2, 2));
        const appear = U.clamp((S.lt - w.t0 + 0.05) / 0.12 - j / n * 1.2);
        if (appear <= 0) return;
        const wt = Math.round(U.clamp(100 + 600 * U.smooth(0, 0.6, ph) + 200 * bump, 100, 900));
        c.font = F(sz * (1 + 0.08 * bump), wt);
        c.globalAlpha = out * appear;
        c.fillStyle = w.i === act ? (w.emph ? "#7ff8ff" : "#ffffff") : (w.emph ? "#3ff5ff" : "#dcd0ff");
        c.shadowColor = "rgba(10,4,34,0.6)"; c.shadowBlur = 18; c.shadowOffsetY = 6;
        c.fillText(ch, cx, w.y);
      });
    });
    c.restore();
  },
});
