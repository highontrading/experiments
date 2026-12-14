// Serif Mix: a heavy rounded sans with the key word in a fat italic serif, its letters rolling in one by one.
VFX.style({
  id: "kn-serif-mix", name: "Serif Mix", bg: "kinetic", family: "layout",
  fonts: ["Poppins", "Playfair Display"],
  desc: "Mixed-font lockup: small heavy white sans words overlapping a giant black-italic serif key word in warm orange or yellow, whose letters roll up into place one after another.",
  use: "Lifestyle, fashion, food and storytelling reels that want a magazine feel with kinetic energy.",
  render(c, S) {
    const ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.26)) {
      const acc = KN.acc(S, pg.i % 2 ? KN.C.yellow : KN.C.orange);
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 300, heroFont: KN.serif, ratio: 0.33, lead: 0.74 });
      const ke = U.inCubic(k);
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        const all = L.rows.flatMap(r => r.items.map(it => ({ r, it })));
        all.filter(x => x.it.hero).forEach(({ r, it }) => {
          KN.letters(c, it.s, it.font).forEach(l => {
            const e = U.inv(it.w.t0 - 0.06 + l.j * 0.032, it.w.t0 - 0.06 + l.j * 0.032 + 0.5, lt); if (e <= 0) return;
            const eb = U.outBack(e, 1.3);
            KN.word(c, l.ch, it.font, it.cx + l.cx, r.y + (1 - eb) * 70 - ke * 30, {
              a: Math.min(1, e * 2.5) * (1 - ke), fill: acc, blur: (1 - U.outCubic(e)) * 8 + ke * 10, rot: (1 - eb) * 0.22, pivot: it.asc * 0.4 });
          });
        });
        all.filter(x => !x.it.hero).forEach(({ r, it }) => {
          const e = KN.wordK(it.w, lt, 0.4); if (e <= 0) return;
          const ee = U.outExpo(e);
          KN.word(c, it.s, it.font, it.cx, r.y + (1 - ee) * 26 - ke * 30, { a: Math.min(1, e * 2.5) * (1 - ke), fill: ink, blur: ke * 10 });
        });
      });
    }
  },
});
