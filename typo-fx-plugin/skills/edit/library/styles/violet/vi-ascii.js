// ASCII render: the spoken word is drawn huge out of monospace characters (density ramp), rendering in top to bottom; the full line runs small beneath.
VFX.style({
  id: "vi-ascii", name: "ASCII Render", bg: "violet", family: "format",
  fonts: ["JetBrains Mono", "Space Grotesk"],
  desc: "Each spoken word is rendered huge out of tiny monospace characters on a density ramp, printing in top to bottom in a cyan-to-magenta gradient, with the full line in small type beneath.",
  use: "Coding, hacker, AI and internet-culture reels; a nerdy flex that still reads instantly.",
  needs: [],
  render(c, S) {
    const ws = S.words; if (!ws.length) return;
    const out = 1 - S.outP, act = U.activeIdx(ws, S.lt);
    const cols = 76, cell = 12, rows = 18, rh = 18;
    const X0 = 540 - cols * cell / 2, Y0 = 1060;
    const ramp = " .:-=+*#%@";
    if (act >= 0) {
      const w = ws[act], t = w.w.toUpperCase().replace(/[^A-Z0-9'!?&]/g, "") || w.w;
      const L = U.layer("vi-ascii", cols, rows); const lc = L.c;
      const F = s => U.font(s, "Space Grotesk", 700);
      const ar = cell / rh;                         // squash vertically so letters keep their proportions on non-square cells
      let fs = 24; lc.font = F(fs); while (fs > 6 && lc.measureText(t).width > cols - 3) { fs -= 1; lc.font = F(fs); }
      lc.fillStyle = "#fff"; lc.textAlign = "center"; lc.textBaseline = "middle";
      lc.save(); lc.translate(cols / 2, rows / 2 + 0.5); lc.scale(1, ar); lc.fillText(t, 0, 1); lc.restore();
      const d = lc.getImageData(0, 0, cols, rows).data;
      const prog = U.inv(w.t0 - 0.04, w.t0 + 0.2, S.lt);
      c.save(); c.globalAlpha = out; c.font = U.font(cell * 1.5, "JetBrains Mono", 800); c.textAlign = "center"; c.textBaseline = "middle";
      // dark plate
      c.fillStyle = "rgba(8,5,22,0.5)"; U.rr(c, X0 - 20, Y0 - 20, cols * cell + 40, rows * rh + 40, 16); c.fill();
      for (let y = 0; y < rows; y++) {
        if (y / rows > prog * 1.05) break;
        for (let x = 0; x < cols; x++) {
          const a = d[(y * cols + x) * 4 + 3] / 255;
          const flick = U.hash(x * 3 + y * 17 + Math.floor(S.lt * 12)) * 0.08;
          if (a + flick < 0.12) continue;
          const ch = ramp[Math.min(ramp.length - 1, Math.floor((a + flick) * ramp.length))];
          const tt = x / cols;
          c.fillStyle = w.emph ? `rgb(255,${Math.round(220 - 120 * tt)},${Math.round(120 + 100 * tt)})` : `rgb(${Math.round(63 + 192 * tt)},${Math.round(245 - 180 * tt)},${Math.round(255 - 40 * tt)})`;
          c.fillText(ch, X0 + x * cell + cell / 2, Y0 + y * rh + rh * 0.5);
        }
      }
      c.restore();
    }
    // small line beneath
    const { pg } = VI.page(S, { max: 6, chars: 30 });
    const f2 = s => U.font(s, "JetBrains Mono", 600);
    const b = VI.block(c, pg.words, { font: f2, size: 36, maxW: 860, maxLines: 2, lh: 1.25, cy: Y0 + rows * rh + 70 });
    c.save(); c.font = f2(b.size); c.textBaseline = "alphabetic"; c.globalAlpha = out;
    VI.allWords(b).forEach(w => { if (S.lt < w.t0 - 0.03) return; c.fillStyle = w.i === act ? "#ffffff" : "rgba(199,182,255,0.75)"; c.fillText(w.w, w.x, w.y); });
    c.restore();
  },
});
