// Echo Trail: the key word zooms in with a stack of coloured echoes that collapse into it.
VFX.style({
  id: "kn-echo-trail", name: "Echo Trail", bg: "kinetic", family: "kinetic",
  fonts: ["Poppins"],
  desc: "The key word zooms in from small while a stack of translucent coloured echoes rushes in from larger sizes and collapses into it, leaving a faint echo outline; small words fade up in white.",
  use: "Big numbers, product names and hook words that need a satisfying arrival; music and hype reels.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.lime), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.26)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 290 });
      const ke = U.inCubic(k);
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        L.rows.forEach(r => r.items.forEach(it => {
          const e = KN.wordK(it.w, lt, it.hero ? 0.7 : 0.4); if (e <= 0) return;
          const ee = U.outExpo(e), a = Math.min(1, e * 2.4) * (1 - ke);
          if (it.hero) {
            for (let i = 4; i >= 1; i--) {
              const sc = 1 + i * (0.06 + 0.22 * (1 - ee)) + ke * i * 0.2;
              KN.word(c, it.s, it.font, it.cx, r.y, { a: a * (0.07 + 0.2 * (1 - ee)) * (1 - i * 0.16), fill: acc, sc, pivot: it.asc * 0.5, shadow: false,
                blur: i * 1.5 * (1 - ee) });
            }
            KN.word(c, it.s, it.font, it.cx, r.y, { a, fill: acc, sc: 0.55 + 0.45 * ee + ke * 0.1, pivot: it.asc * 0.5 });
          } else KN.word(c, it.s, it.font, it.cx, r.y + (1 - ee) * 24, { a, fill: ink, blur: ke * 10 });
        }));
      });
    }
  },
});
