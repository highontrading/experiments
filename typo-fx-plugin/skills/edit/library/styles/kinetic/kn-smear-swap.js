// Smear Swap: one or two big words at a time; each new phrase streaks in from the right as the last streaks out left.
VFX.style({
  id: "kn-smear-swap", name: "Smear Swap", bg: "kinetic", family: "kinetic",
  fonts: ["Poppins"],
  desc: "One or two big words at a time ride a continuous left-flowing current: every new phrase streaks in from the right on a leaning motion smear while the last one streaks out to the left.",
  use: "Fast-talking reels, lists and rapid-fire lines where the captions should flow like a carousel.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.hot), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 2, 14);
    for (const { pg, k } of KN.flow(S, pages, 0.2)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 260, ratio: 0.5, maxSmall: 150, tuck: false });
      const ke = U.inCubic(k), exX = -ke * 1100, exV = k * k * 700;
      KN.frame(c, S, L, KN.top(S, L.h), 1, () => {
        L.rows.forEach(r => r.items.forEach(it => {
          const e = KN.wordK(it.w, lt, 0.45); if (e <= 0) return;
          const off = (1 - U.outExpo(e)) * 700, v = Math.pow(1 - e, 2.2) * 560;
          const lean = U.clamp((v + exV) / 2600, 0, 0.35);
          KN.word(c, it.s, it.font, it.cx + off + exX, r.y, { a: Math.min(1, e * 3) * (1 - ke), fill: it.hero ? acc : ink, dx: -v - exV, skew: -lean });
        }));
      });
    }
  },
});
