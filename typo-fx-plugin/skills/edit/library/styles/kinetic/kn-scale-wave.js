// Scale Wave: a soft swell runs through the key word's letters as it is spoken, then it breathes with the voice.
VFX.style({
  id: "kn-scale-wave", name: "Scale Wave", bg: "kinetic", family: "voice",
  fonts: ["Poppins"],
  desc: "A stacked lockup where a smooth swell rolls through the key word letter by letter as it is spoken, then the word gently breathes with the loudness of the voice; small words float up in white.",
  use: "Satisfying ASMR-style captions for beauty, food, lifestyle and chill talking reels.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.hot), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.3)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 280 });
      const ke = U.inOut(k), amp = S.amp();
      KN.frame(c, S, L, KN.top(S, L.h) - ke * 40, KN.breathe(S, pg, 0.02), () => {
        L.rows.forEach(r => r.items.forEach(it => {
          const e = KN.wordK(it.w, lt, 0.45); if (e <= 0) return;
          const ee = U.outQuint(e), a = Math.min(1, e * 2.5) * (1 - ke);
          if (!it.hero) { KN.word(c, it.s, it.font, it.cx, r.y + (1 - ee) * 30, { a, fill: ink, blur: (1 - ee) * 6 + ke * 12 }); return; }
          const on = lt >= it.w.t0 && lt <= it.w.t1 + 0.4 ? amp : 0;
          KN.letters(c, it.s, it.font).forEach(l => {
            const wave = U.pulse(lt, it.w.t0 - 0.02 + l.j * 0.05, 0.38);
            KN.word(c, l.ch, it.font, it.cx + l.cx, r.y + (1 - ee) * 40, { a, fill: acc, sc: 1 + 0.3 * wave + 0.05 * on, pivot: 0, blur: (1 - ee) * 8 + ke * 12 });
          });
        }));
      });
    }
  },
});
