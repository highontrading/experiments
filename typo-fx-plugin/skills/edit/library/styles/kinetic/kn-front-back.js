// Front & Back: the key word weaves through the speaker, alternate letters behind (glass) and in front (solid).
VFX.style({
  id: "kn-front-back", name: "Front & Back", bg: "kinetic", family: "person",
  fonts: ["Poppins"],
  desc: "The key word is threaded through the speaker: every other letter sits behind them in tinted glass and the rest in front in solid colour, so the word weaves around the body. Letters drop in one by one with a soft bounce, small words in white above. Crisp, no blur.",
  use: "Hooks and punchlines where the speaker should feel physically inside the caption.",
  needs: ["cut"],
  render(c, S) {
    const acc = KN.acc(S, KN.C.yellow), ink = KN.ink(S), lt = S.lt, pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: 1, hero: 360, maxW: 1000, ratio: 0.28, heroUpper: true, tuck: false, lead: 0.92 });
      const hi = L.rows.findIndex(r => r.hero); if (hi < 0) continue;
      const hero = L.rows[hi], ke = U.inCubic(k);
      const base = U.clamp(S.opt.y != null ? S.opt.y * S.H : S.head.y1 + hero.asc * 1.05 + 20 + (S.head.w > S.W * 0.22 ? S.head.h * 0.3 : 0), hero.asc + 260, 1440);
      const top = base - hero.y, all = KN.items(L, top, S);
      const below = all.filter(x => x.row.y > hero.y); below.forEach(x => { x.y += 30; });
      const letters = all.filter(x => x.hero).flatMap(x => KN.split(c, x));
      letters.forEach(x => {
        const s0 = x.w.t0 - 0.08 + x.j * 0.04, e = U.inv(s0, s0 + 0.5, lt);
        x.a = U.clamp(e * 4) * (1 - ke); x.y += -(1 - KN.ease.back(U.outCubic(e))) * 160 + ke * 60;
      });
      const backL = letters.filter(x => x.j % 2 === 0), frontL = letters.filter(x => x.j % 2 === 1);
      KN.glass(c, S, backL, { tint: acc, shadow: 0.2 });
      S.person(c);
      KN.shadow(c, 0.4, 16); KN.drawItems(c, frontL, acc);
      const sm = all.filter(x => !x.hero);
      sm.forEach(x => { const e = KN.wordK(x.w, lt, 0.36); x.a = U.clamp(e * 4) * (1 - ke); x.y += (1 - U.outExpo(e)) * 40 - ke * 60; });
      KN.drawItems(c, sm, ink); KN.noShadow(c);
    }
  },
});
