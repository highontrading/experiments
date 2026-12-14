// Letter Cascade: the key word's letters drop in from above one after another on short streaks and bounce soft.
VFX.style({
  id: "kn-letter-cascade", name: "Letter Cascade", bg: "kinetic", family: "kinetic",
  fonts: ["Poppins"],
  desc: "The key word's letters fall into place one after another, each on a short vertical motion streak with a soft springy landing, under small white words that fade up; the stack drops away when the phrase ends.",
  use: "Energetic list items, reveals and punchlines; good on music and comedy reels.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.yellow), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.24)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 290 });
      const ke = U.inCubic(k), exY = ke * 520, exV = k * k * 300;
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        L.rows.forEach(r => r.items.forEach(it => {
          if (it.hero) {
            KN.letters(c, it.s, it.font).forEach(l => {
              const s0 = it.w.t0 - 0.08 + l.j * 0.04, e = U.inv(s0, s0 + 0.55, lt); if (e <= 0) return;
              const eb = U.outBack(U.outCubic(e), 2.0);
              const v = Math.pow(1 - e, 2.2) * 340;
              KN.word(c, l.ch, it.font, it.cx + l.cx, r.y - (1 - eb) * 300 + exY, { a: Math.min(1, e * 3) * (1 - ke), fill: acc, dy: v + exV });
            });
          } else {
            const e = KN.wordK(it.w, lt, 0.4); if (e <= 0) return;
            const ee = U.outExpo(e);
            KN.word(c, it.s, it.font, it.cx, r.y + exY, { a: Math.min(1, e * 2.5) * (1 - ke), fill: ink, sc: 0.85 + 0.15 * ee, pivot: it.asc * 0.5, dy: exV });
          }
        }));
      });
    }
  },
});
