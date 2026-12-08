// Noir Grade: the shot drops to hard black-and-white film noir; only the words keep the colour: blood-red, tall and thin.
VFX.style({
  id: "rr-noir-grade", name: "Noir Grade", bg: "rouge-red", family: "material",
  fonts: ["Six Caps", "Inter"],
  desc: "The footage snaps to grainy high-contrast black and white like a noir still, and the line rises in towering hairline-condensed caps, the only red left in the frame.",
  use: "Suspense, confession and 'the truth about' lines; moody storytelling hooks.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const g0 = U.outCubic(U.inv(0, 0.25, lt)) * (1 - U.inCubic(S.outP));
    if (g0 > 0.01) {
      c.save(); c.globalAlpha = g0; c.filter = "grayscale(1) contrast(1.55) brightness(0.82)"; c.drawImage(S.footage, 0, 0); c.restore();
      c.globalAlpha = g0; RR.vignette(c, S, 0.65); c.globalAlpha = 1;
      RR.grain(c, S, 0.12 * g0);
    }
    const pages = U.pages(S.words, { max: 4, chars: 22 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Six Caps", 400);
    c.letterSpacing = "6px";
    const fit = RR.fitLines(c, RR.up(pg.words), 900, 2, 330, fontFn, 120, 0.12);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap + 30;
    const yBot = 1450;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yBot - (fit.lines.length - 1 - li) * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.outQuint(U.inv(w.t0 - 0.04, w.t0 + 0.3, lt));
        c.save(); c.beginPath(); c.rect(x0 + w.x - 10, y - cap - 6, w.width + 20, cap + 12); c.clip();
        c.globalAlpha = a; c.fillStyle = w.emph ? "#ff2a3d" : "#e0142e";
        c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 20;
        c.fillText(w.w, x0 + w.x, y + (1 - k) * cap);
        c.restore();
      });
    });
    c.letterSpacing = "0px";
  },
});
