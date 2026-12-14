// Whip Stack: a stacked lockup where every word whips in sideways on a motion-blur streak and settles dead soft.
VFX.style({
  id: "kn-whip-stack", name: "Whip Stack", bg: "kinetic", family: "kinetic",
  fonts: ["Poppins"],
  desc: "Big mixed-size caption lockup: the key word huge in colour, the rest small white, every word whipping in sideways on a smooth motion-blur streak and the whole stack whipping out when the phrase ends.",
  use: "Hooks and punchy talking-head lines; the signature kinetic caption for fast, satisfying reels.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 300 });
      const dir = pg.i % 2 ? -1 : 1, ke = U.inCubic(k);
      const exX = -ke * 1000 * dir, exV = k * k * 520 * dir;
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        L.rows.forEach((r, ri) => r.items.forEach(it => {
          const e = KN.wordK(it.w, lt, it.hero ? 0.55 : 0.38); if (e <= 0) return;
          const sg = it.hero ? (ri % 2 ? -dir : dir) : dir;
          const off = (1 - U.outExpo(e)) * (it.hero ? 560 : 220) * sg;
          const v = Math.pow(1 - e, 2.4) * (it.hero ? 480 : 170) * sg;
          KN.word(c, it.s, it.font, it.cx + off + exX, r.y, {
            a: Math.min(1, e * 3.2) * (1 - ke), fill: it.hero ? acc : ink, dx: -v - exV,
          });
        }));
      });
    }
  },
});
