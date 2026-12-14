// Color Sweep: big white lines where colour pours through each word, feathered, exactly as it is spoken.
VFX.style({
  id: "kn-color-sweep", name: "Color Sweep", bg: "kinetic", family: "emphasis",
  fonts: ["Poppins"],
  desc: "Two or three lines of big heavy white words; a feathered gradient of colour sweeps through each word as it is spoken and the word gives a small soft pop, so the whole line fills in time with the voice.",
  use: "CTAs, quotes and full sentences that need to be read in full; karaoke-style energy without the boxes.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.amber), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 6, 26);
    for (const { pg, k } of KN.flow(S, pages, 0.26)) {
      const fontFn = q => KN.sans(q, 900);
      const ws = pg.words.map(w => ({ ...w, w: KN.bare(w.w) }));
      let size = 150, lines;
      for (;;) { c.font = fontFn(size); lines = U.lines(c, ws, 920, size * 0.26); if ((lines.length <= 3 && Math.max(...lines.map(l => l.width)) <= 920) || size <= 70) break; size -= 6; }
      c.font = fontFn(size); const asc = c.measureText("Hg").actualBoundingBoxAscent, lh = size * 1.0;
      const h = lh * (lines.length - 1) + asc;
      const ke = U.inCubic(k), top = KN.top(S, h);
      const pin = U.outCubic(U.inv(pg.t0 - 0.06, pg.t0 + 0.3, lt));
      lines.forEach((ln, li) => ln.words.forEach(w => {
        const cx = S.W / 2 - ln.width / 2 + w.x + w.width / 2, by = top + asc + li * lh;
        const len = Math.max(0.18, Math.min(0.45, w.t1 - w.t0)), p = U.inv(w.t0 - 0.04, w.t0 - 0.04 + len, lt);
        const f = 0.45, pos = U.lerp(-f, 1, p);
        const g = c.createLinearGradient(-w.width / 2, 0, w.width / 2, 0);
        g.addColorStop(0, p > 0 ? acc : ink); g.addColorStop(U.clamp(pos), p > 0 ? acc : ink); g.addColorStop(U.clamp(pos + f), ink); g.addColorStop(1, ink);
        const pop = U.pulse(lt, w.t0 - 0.04, 0.3);
        KN.word(c, w.w, fontFn(size), cx, by + (1 - pin) * 40 - ke * 30, {
          a: (0.55 + 0.45 * Math.min(1, p * 3 + (lt > w.t1 ? 1 : 0))) * pin * (1 - ke), fill: g, sc: 1 + 0.08 * pop, pivot: asc * 0.5, blur: (1 - pin) * 10 + ke * 14 });
      }));
    }
  },
});
