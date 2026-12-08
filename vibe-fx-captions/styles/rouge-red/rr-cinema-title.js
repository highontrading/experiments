// Cinema Title: letterbox bars close in, the grade goes filmic, and the line appears as a wide-tracked opening title.
VFX.style({
  id: "rr-cinema-title", name: "Cinema Title", bg: "rouge-red", family: "format",
  fonts: ["Cinzel"],
  desc: "Anamorphic letterbox bars slide in, the image settles into a darker filmic grade with grain, and each word fades up in widely tracked Roman capitals that keep slowly breathing apart.",
  use: "Openers, story intros and 'chapter' moments that should feel like the first frame of a film.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const bk = U.inOut(U.inv(0, 0.5, lt));
    c.fillStyle = `rgba(8,2,3,${0.22 * bk})`; c.fillRect(0, 0, S.W, S.H);
    RR.vignette(c, S, 0.55 * bk);
    RR.grain(c, S, 0.08 * bk);
    const barT = 300 * bk, barB = 400 * bk;
    c.fillStyle = "#000"; c.fillRect(0, 0, S.W, barT); c.fillRect(0, S.H - barB, S.W, barB);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const track = 18 + lt * 4;
    const fontFn = s => U.font(s, "Cinzel", 600);
    c.letterSpacing = track + "px";
    const fit = RR.fitLines(c, RR.up(pg.words), 920, 2, 96, fontFn, 36, 0.5);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 2.4;
    const yTop = 1290 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, fit.lines, S.W / 2, yTop, lh, cap, 0.62, S.words[0].t0);
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2 + track / 2, y = yTop + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const e = U.smooth(w.t0 - 0.05, w.t0 + 0.45, lt);
        c.save(); c.globalAlpha = a * e;
        if (e < 1) c.filter = `blur(${((1 - e) * 6).toFixed(1)}px)`;
        c.fillStyle = K.ivory; c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 18;
        c.fillText(w.w, x0 + w.x, y); c.restore();
      });
    });
    c.letterSpacing = "0px";
  },
});
