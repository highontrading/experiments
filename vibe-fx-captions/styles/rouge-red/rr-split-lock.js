// Split Lock: each word arrives cut in two: top half from the left, bottom half from the right, locking on a red seam.
VFX.style({
  id: "rr-split-lock", name: "Split Lock", bg: "rouge-red", family: "kinetic",
  fonts: ["Anton"],
  desc: "Every word is sliced horizontally; the top half slides in from the left and the bottom half from the right, snapping together along a blood-red seam.",
  use: "Confident statements and brand taglines that should feel precise and engineered.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 18 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Anton", 400);
    const fit = RR.fitLines(c, RR.up(pg.words), 880, 2, 150, fontFn, 70, 0.22);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap + fit.size * 0.3;
    const yTop = 1260 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.38, S.words[0].t0);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt, 0.08)) return;
        const k = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.16, lt));
        const off = (1 - k) * 260, x = x0 + w.x, mid = y - cap * 0.5;
        c.globalAlpha = a * U.clamp(k * 2.5);
        c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 18;
        c.fillStyle = K.cream;
        c.save(); c.beginPath(); c.rect(x - 10, y - cap - 20, w.width + 20, cap * 0.5 + 18); c.clip(); c.fillText(w.w, x - off, y); c.restore();
        c.save(); c.beginPath(); c.rect(x - 10, mid + 2, w.width + 20, cap * 0.5 + 20); c.clip(); c.fillText(w.w, x + off, y); c.restore();
        c.shadowBlur = 0;
        // seam
        const sk = U.pulse(lt, w.t0 + 0.06, 0.5);
        c.fillStyle = K.blood; c.fillRect(x - 6, mid - 1, (w.width + 12), 4 * (0.4 + sk));
      });
    });
  },
});
