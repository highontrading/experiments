// Diagonal Cascade: words step down a diagonal staircase in black slanted caps, joined by a blood-red guide line.
VFX.style({
  id: "rr-diagonal", name: "Diagonal Cascade", bg: "rouge-red", family: "layout",
  fonts: ["Archivo Black"],
  desc: "Each word lands one step lower and further right on a steep diagonal, heavy slanted ink-black caps tracing a staircase across the frame along a thin blood-red guide line.",
  use: "Sequences, progressions and 'step by step' lines that should read as forward motion.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 5, chars: 26 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Archivo Black", 400);
    const ws = RR.up(pg.words), n = ws.length;
    let size = 112;
    c.font = fontFn(size);
    const wds = () => ws.map(w => c.measureText(w.w).width);
    let wd = wds();
    const dx = (k) => k * (n > 1 ? Math.min(150, 360 / (n - 1)) : 0);
    while (size > 50 && Math.max(...wd.map((x, k) => x + dx(k))) > 880) { size -= 6; c.font = fontFn(size); wd = wds(); }
    const cap = RR.cap(c), dy = cap * 1.38;
    const x0 = S.W / 2 - Math.max(...wd.map((x, k) => x + dx(k))) / 2;
    const y0 = 880 - ((n - 1) * dy) / 2 + 140;
    // guide line
    const last = U.activeIdx(pg.words, lt);
    c.textBaseline = "alphabetic";
    ws.forEach((w, k) => {
      if (!RR.on(w, lt)) return;
      const e = U.outQuint(U.inv(w.t0 - 0.04, w.t0 + 0.2, lt));
      const x = x0 + dx(k), y = y0 + k * dy;
      c.globalAlpha = a; c.fillStyle = K.blood;
      c.fillRect(x - 30, y + 14, (wd[k] + 60) * e, 5);
      c.save(); c.globalAlpha = a * U.clamp(e * 2); c.translate(x + (1 - e) * -50, y); c.transform(1, 0, -0.2, 1, 0, 0);
      c.fillStyle = w.emph ? K.cream : K.ink;
      c.fillText(w.w, 0, 0); c.restore();
    });
  },
});
