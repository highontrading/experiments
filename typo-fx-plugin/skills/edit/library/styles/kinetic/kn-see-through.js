// See-Through Stack: translucent words stacked so they overlap; you see each caption, and the room, through the next.
VFX.style({
  id: "kn-see-through", name: "See-Through Stack", bg: "kinetic", family: "layout",
  fonts: ["Poppins"],
  desc: "Translucent words stacked tightly so they overlap: the colour key word and the white words are see-through, so the overlaps and the room show through every letter. Words glide in from alternating sides and settle without blur; the key word tucks behind the speaker.",
  use: "Dense, layered captions with depth; lifestyle, fashion and storytelling reels.",
  needs: ["cut"],
  render(c, S) {
    const acc = KN.acc(S, KN.C.hot), ink = KN.ink(S), lt = S.lt, pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 330, ratio: 0.4, lead: 0.62, tuck: false });
      const ke = U.inCubic(k), all = KN.items(L, KN.top(S, L.h, S.opt.where || "chest"), S);
      all.forEach((x, i) => {
        const e = KN.wordK(x.w, lt, 0.5), ee = U.outExpo(e), side = i % 2 ? -1 : 1;
        x.a = U.clamp(e * 4) * (1 - ke); x.x += (1 - ee) * 260 * side - ke * 120 * side; x.y -= ke * 40;
      });
      const hero = all.filter(x => x.hero), sm = all.filter(x => !x.hero);
      c.save(); c.globalAlpha = 0.7; KN.drawItems(c, hero, acc); c.restore();
      S.person(c, 0.55);                      // the key word sits half behind the speaker
      c.save(); c.globalAlpha = 0.78; KN.drawItems(c, sm, ink); c.restore();
      c.save(); KN.drawItems(c, hero, "rgba(255,255,255,0.5)", "stroke", 2); c.restore();
    }
  },
});
