// Inverse Bars: each line sits on a black bar that grows word by word; the spoken word flips to a blood-red block.
VFX.style({
  id: "rr-inverse-bars", name: "Inverse Bars", bg: "rouge-red", family: "inverse",
  fonts: ["Anton"],
  desc: "Heavy condensed caps on black bars that extend word by word; the word being spoken flips to a solid blood-red block.",
  use: "Default punchy caption for talking-head reels where every word must read instantly.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const pages = U.pages(S.words, { max: 5, chars: 22 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const size = 104, fontFn = s => U.font(s, "Anton", 400);
    const fit = RR.fitLines(c, RR.up(pg.words), 860, 2, size, fontFn, 60);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), padX = fit.size * 0.2, padY = fit.size * 0.16, lh = cap + padY * 2 + 10;
    const act = U.activeIdx(S.words, lt);
    const yTop = 1250 - (fit.lines.length - 1) * lh / 2;
    const a = RR.out(S);
    c.globalAlpha = a; c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      // bar grows to the right edge of the last spoken word
      let right = x0 - padX, any = false;
      ln.words.forEach(w => { const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.12, lt)); if (k > 0) { any = true; const prevR = w.x > 0 ? x0 + w.x - c.measureText(" ").width : x0 - padX; right = Math.max(right, U.lerp(prevR, x0 + w.x + w.width + padX, k)); } });
      if (!any) return;
      const ky = U.outCubic(U.inv(ln.words[0].t0 - 0.06, ln.words[0].t0 + 0.12, lt));
      c.fillStyle = K.ink;
      const bh = (cap + padY * 2) * ky;
      c.fillRect(x0 - padX, y - cap - padY + (cap + padY * 2 - bh) / 2, right - (x0 - padX), bh);
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const isAct = w.i === act;
        if (isAct) {
          const k = U.outBack(U.inv(w.t0 - 0.03, w.t0 + 0.14, lt), 2.2);
          c.fillStyle = K.blood;
          const ex = 8 + 6 * k;
          c.fillRect(x0 + w.x - padX * 0.6, y - cap - padY - ex * 0.5 + (1 - k) * cap * 0.5, w.width + padX * 1.2, (cap + padY * 2 + ex) * U.clamp(k, 0, 1.2));
        }
        const wa = U.inv(w.t0 - 0.04, w.t0 + 0.06, lt);
        c.globalAlpha = a * wa;
        c.fillStyle = K.cream;
        c.fillText(w.w, x0 + w.x, y + (1 - U.outCubic(wa)) * 14);
        c.globalAlpha = a;
      });
    });
  },
});
