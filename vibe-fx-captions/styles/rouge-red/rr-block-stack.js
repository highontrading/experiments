// Block Stack: each word gets its own solid block, stacked in a stepped column; the spoken block inverts to cream.
VFX.style({
  id: "rr-block-stack", name: "Block Stack", bg: "rouge-red", family: "inverse",
  fonts: ["Archivo"],
  desc: "Words drop in as separate solid black slabs of ultra-wide caps stacked in a stepped column; the slab being spoken inverts to cream with blood-red type.",
  use: "Bold statements, rules and lists where each word deserves its own weight.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    c.fontStretch = "expanded";
    const ws = RR.up(pg.words);
    let size = 124;
    const fontFn = s => U.font(s, "Archivo", 900);
    c.font = fontFn(size);
    const maxWord = Math.max(...ws.map(w => c.measureText(w.w).width));
    const step = 64, maxIndent = step * (ws.length - 1);
    if (maxWord + maxIndent + 60 > 900) size = Math.max(44, size * (900 - maxIndent - 60) / maxWord);
    c.font = fontFn(size);
    const cap = RR.cap(c), padX = size * 0.28, padY = size * 0.24, bh = cap + padY * 2, gapY = 10;
    const totalH = ws.length * bh + (ws.length - 1) * gapY;
    // centre the stepped column horizontally
    const widths = ws.map(w => c.measureText(w.w).width + padX * 2);
    const span = Math.max(...widths.map((wd, k) => wd + k * step));
    const left = S.W / 2 - span / 2;
    const yTop = 1270 - totalH / 2;
    const act = U.activeIdx(S.words, lt);
    c.textBaseline = "alphabetic";
    ws.forEach((w, k) => {
      if (!RR.on(w, lt, 0.06)) return;
      const e = U.outQuint(U.inv(w.t0 - 0.06, w.t0 + 0.14, lt));
      const x = left + k * step, y = yTop + k * (bh + gapY);
      const isAct = w.i === act;
      c.save(); c.globalAlpha = a;
      c.translate(x - (1 - e) * 120, y);
      c.beginPath(); c.rect(0, 0, widths[k] * e, bh); c.clip();
      c.fillStyle = isAct ? K.cream : K.ink; c.fillRect(0, 0, widths[k], bh);
      c.fillStyle = isAct ? K.blood : K.cream;
      c.fillText(w.w, padX, padY + cap);
      c.restore();
    });
  },
});
