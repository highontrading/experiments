// Depth Behind: the key word, giant, pulls focus behind the speaker's head; the small words sit in front.
VFX.style({
  id: "kn-depth-behind", name: "Depth Behind", bg: "kinetic", family: "person",
  fonts: ["Poppins"],
  desc: "The key word in giant colour caps racks into focus behind the speaker's head and shoulders, the person cutting in front of it, while the small words land crisp in front; the words after it settle at chest height.",
  use: "Hooks, big claims and reveals where the speaker should feel inside the typography.",
  needs: ["cut"],
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 24);
    for (const { pg, k } of KN.flow(S, pages, 0.3)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 420, maxW: 1010, ratio: 0.24, minSmall: 60, maxSmall: 96, heroUpper: true, tuck: false, lead: 0.92 });
      const hi = L.rows.findIndex(r => r.hero); if (hi < 0) continue;
      const hero = L.rows[hi], ke = U.inCubic(k);
      // hero baseline just over the face so the head and shoulders cut in front of the letters
      const base = Math.max(hero.asc + 260, S.head.y0 + S.head.h * 0.72);
      const top = base - hero.y;
      const above = L.rows.slice(0, hi + 1), below = L.rows.slice(hi + 1);
      const drawRow = (r, y0) => r.items.forEach(it => {
        const e = KN.wordK(it.w, lt, it.hero ? 0.7 : 0.4); if (e <= 0) return;
        const ee = U.outExpo(e);
        if (it.hero) KN.word(c, it.s, it.font, S.W / 2 + it.cx, y0 + r.y, {
          a: Math.min(1, e * 2) * (1 - ke), fill: acc, blur: (1 - ee) * 22 + ke * 18, sc: 1.16 - 0.16 * ee + ke * 0.08, pivot: it.asc * 0.5, shadow: false });
        else KN.word(c, it.s, it.font, S.W / 2 + it.cx, y0 + r.y + (1 - ee) * 30, {
          a: Math.min(1, e * 2.5) * (1 - ke), fill: ink, blur: (1 - ee) * 6 });
      });
      drawRow(hero, top);
      S.person(c);
      above.filter(r => !r.hero).forEach(r => drawRow(r, top));
      if (below.length) {
        const bh = below[below.length - 1].y + below[below.length - 1].desc - (below[0].y - below[0].asc);
        const by = KN.top(S, bh) - (below[0].y - below[0].asc);
        below.forEach(r => drawRow(r, by));
      }
    }
  },
});
