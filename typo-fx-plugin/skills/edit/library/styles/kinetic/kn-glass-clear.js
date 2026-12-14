// Clear Glass: a big clear-glass key word in front of the speaker, bending the picture behind it like a lens.
VFX.style({
  id: "kn-glass-clear", name: "Clear Glass", bg: "kinetic", family: "material",
  fonts: ["Poppins"],
  desc: "The key word as a slab of clear glass at chest height: the footage behind it is magnified and bent like through a lens, with a cool lit top, bright rim and soft drop shadow. The letters spring in one after another and the small words rise in solid white. Pin-sharp, no blur.",
  use: "Premium, calm and tech reels; product names, key terms and anything that should feel glossy.",
  render(c, S) {
    const tint = S.opt.accent || (S.brand ? S.pal.accent : "#b9d3f0"), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 300, ratio: 0.34 });
      const ke = U.inCubic(k), all = KN.items(L, KN.top(S, L.h), S);
      const heroL = all.filter(x => x.hero).flatMap(x => KN.split(c, x));
      heroL.forEach(x => {
        const s0 = x.w.t0 - 0.08 + x.j * 0.03, e = U.inv(s0, s0 + 0.45, lt);
        x.a = U.clamp(e * 4) * (1 - ke); x.sc = 0.55 + 0.45 * KN.ease.back(e) - 0.05 * ke; x.y -= ke * 70;
      });
      KN.glass(c, S, heroL, { tint, tintA: 0.45, mag: 1.16, dy: -18, rim: 0.95, hi: 0.6, shadow: 0.4, lift: 0.3, edge: 0.3 });
      const sm = all.filter(x => !x.hero);
      sm.forEach(x => { const e = KN.wordK(x.w, lt, 0.36); x.a = U.clamp(e * 4) * (1 - ke); x.y += (1 - U.outExpo(e)) * 40 - ke * 70; });
      KN.shadow(c, 0.45, 16); KN.drawItems(c, sm, ink); KN.noShadow(c);
    }
  },
});
