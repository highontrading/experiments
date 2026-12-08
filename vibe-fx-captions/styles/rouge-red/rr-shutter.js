// Shutter Split: a blood-red shutter slams over each word's slot, then splits top and bottom to expose the word.
VFX.style({
  id: "rr-shutter", name: "Shutter Split", bg: "rouge-red", family: "reveal",
  fonts: ["Syncopate", "Inter"],
  desc: "Wide geometric caps hide behind blood-red shutters that snap shut over each word's slot and then split open vertically like a camera shutter to reveal it.",
  use: "Product drops, launches and reveals where each word should feel unveiled.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 16 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Syncopate", 700);
    const fit = RR.fitLines(c, RR.up(pg.words), 900, 3, 104, fontFn, 40, 0.4);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 2.0, pad = fit.size * 0.22;
    const yTop = 1270 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.4, S.words[0].t0);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt, 0.12)) return;
        const x = x0 + w.x;
        const close = U.outCubic(U.inv(w.t0 - 0.12, w.t0 - 0.02, lt));   // shutter slides in
        const open = U.inOut(U.inv(w.t0 + 0.02, w.t0 + 0.24, lt));       // and splits
        const top = y - cap - pad, h = cap + pad * 2;
        // the word (under the shutter)
        if (open > 0) {
          c.globalAlpha = a; c.fillStyle = K.cream;
          c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 16;
          c.fillText(w.w, x, y); c.shadowBlur = 0;
        }
        // shutter halves
        if (open < 1) {
          const half = h / 2 * (1 - open);
          const bw = (w.width + pad * 2) * close;
          c.globalAlpha = a; c.fillStyle = K.blood;
          c.fillRect(x - pad, top, bw, half);
          c.fillRect(x - pad, top + h - half, bw, half);
          c.fillStyle = K.ink; c.fillRect(x - pad, top + half - 2, bw, open > 0 ? 3 : 0);
        }
      });
    });
  },
});
