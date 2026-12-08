// Difference Type: giant wide caps blended in difference mode, so they invert whatever passes beneath them.
VFX.style({
  id: "rr-difference", name: "Difference Type", bg: "rouge-red", family: "material",
  fonts: ["Archivo"],
  desc: "Massive ultra-wide caps are blended in difference mode over the speaker: they turn ice-mint over the red studio, ink-dark over the white tee and bright over the black trousers.",
  use: "Art-direction-heavy reels and design content where the type should interact with the image.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 16 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    c.fontStretch = "expanded";
    const fontFn = s => U.font(s, "Archivo", 900);
    const ws = RR.up(pg.words);
    // one word per line, each fit to the width, stacked
    const rows = ws.map(w => { const s = Math.min(330, U.fit(c, w.w, 940, 330, fontFn, 70)); c.font = fontFn(s); return { w, s, cap: RR.cap(c), wd: c.measureText(w.w).width }; });
    const gapY = 26;
    const total = rows.reduce((n, r) => n + r.cap, 0) + gapY * (rows.length - 1);
    let y = Math.max(360, 1000 - total / 2);
    c.save(); c.globalCompositeOperation = "difference"; c.textBaseline = "alphabetic";
    rows.forEach(r => {
      y += r.cap;
      if (RR.on(r.w, lt)) {
        const k = U.outExpo(U.inv(r.w.t0 - 0.03, r.w.t0 + 0.3, lt));
        c.font = fontFn(r.s); c.fillStyle = `rgba(255,255,255,${a})`;
        c.save(); c.beginPath(); c.rect(0, y - r.cap - 10, S.W, r.cap + 30); c.clip();
        c.fillText(r.w.w, S.W / 2 - r.wd / 2 + (1 - k) * (r.w.i % 2 ? 300 : -300), y);
        c.restore();
      }
      y += gapY;
    });
    c.restore(); c.fontStretch = "normal";
  },
});
