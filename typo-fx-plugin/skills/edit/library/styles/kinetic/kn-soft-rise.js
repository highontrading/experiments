// Soft Rise: each word rises out of its own line from below, defocused, and lands in slow motion. ASMR calm.
VFX.style({
  id: "kn-soft-rise", name: "Soft Rise", bg: "kinetic", family: "reveal",
  fonts: ["Poppins"],
  desc: "A stacked lockup where every word glides up out of an invisible line mask, blurred at first and coming into focus as it settles; the phrase drifts up and dissolves when it ends. Slow, smooth, satisfying.",
  use: "Calm, aesthetic and storytelling reels; any line that should feel smooth and premium rather than loud.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.periwinkle), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.34)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 280, ratio: 0.38 });
      const ke = U.inOut(k);
      KN.frame(c, S, L, KN.top(S, L.h) - ke * 50, KN.breathe(S, pg, 0.02), () => {
        L.rows.forEach(r => {
          c.save(); c.beginPath(); c.rect(-S.W, r.y - r.asc * 1.35 - 40, S.W * 2, r.asc * 1.35 + r.desc + 70); c.clip();
          r.items.forEach(it => {
            const e = KN.wordK(it.w, lt, it.hero ? 0.7 : 0.5); if (e <= 0) return;
            const ee = U.outQuint(e);
            KN.word(c, it.s, it.font, it.cx, r.y + (1 - ee) * (it.asc + it.desc + 30), {
              a: Math.min(1, e * 2.2) * (1 - ke), fill: it.hero ? acc : ink, blur: (1 - ee) * 9 + ke * 16,
            });
          });
          c.restore();
        });
      });
    }
  },
});
