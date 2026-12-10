// Mask Rise: words rise out of a hard horizon line in tracked Didone caps, a gold hairline drawing under each line.
VFX.style({
  id: "rr-mask-rise", name: "Mask Rise", bg: "rouge-red", family: "reveal",
  fonts: ["Bodoni Moda"],
  desc: "High-contrast Didone capitals rise one by one from behind an invisible horizon, settling with a slow ease above a champagne hairline that draws itself across.",
  use: "Luxury, fashion and premium product reels that need quiet confidence instead of noise.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 5, chars: 22 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = (s, w) => U.font(s, "Bodoni Moda", w && w.emph ? 500 : 700, w && w.emph ? "italic" : "normal");
    c.letterSpacing = "3px";
    const ws = RR.up(pg.words).map(w => w.emph ? { ...w, w: pg.words.find(x => x.i === w.i).w.replace(/^./, m => m.toUpperCase()) } : w);
    let size = 128, lines;
    for (;;) { c.font = fontFn(size); lines = U.lines(c, ws, 880, size * 0.32, w => fontFn(size, w)); if ((lines.length <= 2 && Math.max(...lines.map(l => l.width)) <= 880) || size < 56) break; size -= 4; }
    c.font = fontFn(size);
    const cap = RR.cap(c), lh = cap + size * 0.62;
    const yTop = 1320 - (lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    RR.scrimLines(c, S, lines, S.W / 2, yTop, lh, cap, 0.42, S.words[0].t0);
    lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + li * lh;
      // hairline
      const first = ln.words[0], last = ln.words[ln.words.length - 1];
      const hk = U.inOut(U.inv(first.t0 - 0.05, last.t0 + 0.35, lt));
      if (hk > 0) { c.globalAlpha = a * 0.9; c.fillStyle = K.champ; const hw = (ln.width + 60) * hk; c.fillRect(S.W / 2 - hw / 2, y + size * 0.18, hw, 2); }
      ln.words.forEach(w => {
        if (!RR.on(w, lt, 0.05)) return;
        const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.38, lt));
        c.save(); c.beginPath(); c.rect(x0 + w.x - 20, y - cap - size * 0.4, w.width + 40, cap + size * 0.4 + size * 0.12); c.clip();
        c.globalAlpha = a; c.font = fontFn(size, w);
        c.fillStyle = w.emph ? K.champ : K.cream;
        c.shadowColor = "rgba(10,0,2,0.5)"; c.shadowBlur = 14;
        c.fillText(w.w, x0 + w.x, y + (1 - k) * (cap + size * 0.2));
        c.restore();
      });
    });
    c.letterSpacing = "0px";
  },
});
