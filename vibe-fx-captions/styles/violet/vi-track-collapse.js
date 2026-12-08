// Tracking collapse: each word arrives exploded across the frame in ultra-wide tracking and snaps tight, with a horizontal motion smear.
VFX.style({
  id: "vi-track-collapse", name: "Track Collapse", bg: "violet", family: "kinetic",
  fonts: ["Lexend"],
  desc: "Every word arrives with its letters spread wide across the frame and snaps into tight tracking on its beat, leaving a brief horizontal motion smear.",
  use: "Fashion, tech and brand statements; a sleek, modern typographic snap.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 15 });
    if (!pg) return;
    const F = s => U.font(s, "Lexend", 700);
    const b = VI.block(c, pg.words, { font: F, size: 150, maxW: 920, maxLines: 2, lh: 1.0, cy: VI.capY(S, 1290), upper: true, track: -0.01 });
    const sz = b.size, out = 1 - S.outP;
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic"; c.textAlign = "center";
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.1) return;
      c.font = F(sz); c.letterSpacing = (-0.01 * sz) + "px";
      const chars = [...w.w]; const widths = chars.map(ch => c.measureText(ch).width);
      c.letterSpacing = "0px";
      const k = U.outExpo(U.inv(w.t0 - 0.1, w.t0 + 0.3, S.lt));
      const n = chars.length; let x = w.x;
      const spread = (1 - k) * 2.6;
      chars.forEach((ch, j) => {
        const cx0 = x + widths[j] / 2; x += widths[j];
        const cx = w.cx + (cx0 - w.cx) * (1 + spread) + (j - (n - 1) / 2) * spread * 30;
        if (k < 0.98) {
          c.save(); c.globalAlpha = out * 0.25 * (1 - k); c.fillStyle = "#c7b6ff";
          for (let g = 1; g <= 3; g++) c.fillText(ch, cx + (cx - w.cx) * 0.06 * g, w.y);
          c.restore();
        }
        c.globalAlpha = out * U.clamp(k * 2.5);
        c.fillStyle = w.emph ? "#ff6ad5" : "#ffffff";
        c.shadowColor = "rgba(10,4,34,0.6)"; c.shadowBlur = 18; c.shadowOffsetY = 6;
        c.fillText(ch, cx, w.y); c.shadowBlur = 0; c.shadowOffsetY = 0;
      });
    });
    // hairline that collapses with the newest word
    const nw = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.1).pop();
    if (nw) {
      const k = U.outExpo(U.inv(nw.t0 - 0.1, nw.t0 + 0.3, S.lt)), half = U.lerp(470, nw.width / 2, k);
      c.globalAlpha = out; c.fillStyle = "#ff6ad5"; c.fillRect(nw.cx - half, nw.y + sz * 0.16, half * 2, 5);
    }
    c.restore();
  },
});
