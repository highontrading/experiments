// Tinted Glass: the key word in giant see-through coloured glass behind the speaker; small words solid in front.
VFX.style({
  id: "kn-glass-tint", name: "Tinted Glass", bg: "kinetic", family: "person",
  fonts: ["Poppins"],
  desc: "The key word in giant caps made of tinted glass: you see the room through the letters, refracted and coloured, with a lit top edge and a crisp rim. It sits behind the speaker's head when there is room above it (in front, still see-through, on close-ups) while the small words land solid white in front. Letters pop in one by one; no blur.",
  use: "Hooks and big claims on any talking-head footage; the premium translucent caption look.",
  needs: ["cut"],
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 24);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 400, maxW: 1000, ratio: 0.24, minSmall: 60, maxSmall: 96, heroUpper: true, tuck: false, lead: 0.95 });
      const hi = L.rows.findIndex(r => r.hero); if (hi < 0) continue;
      const hero = L.rows[hi], ke = U.inCubic(k);
      const ideal = S.head.y0 + S.head.h * (S.opt.depth != null ? S.opt.depth : 0.45);
      const behind = S.opt.behind != null ? S.opt.behind : (ideal >= hero.asc + 230 && S.head.w < S.W * 0.22);   // room above a small head?
      const base = behind ? ideal : U.clamp(Math.max(S.head.y1 + 60, 860) + hero.asc, hero.asc + 230, 1440 - L.h + hero.y);
      const top = base - hero.y;
      const all = KN.items(L, top, S);
      const below = all.filter(x => x.row.y > hero.y);
      if (below.length && behind) {   // the words after the key word settle at chest height, in front
        const r0 = below[0].row, rl = below[below.length - 1].row;
        const by = KN.top(S, rl.y + rl.desc - (r0.y - r0.asc)) - (r0.y - r0.asc) - top;
        below.forEach(x => { x.y += by; });
      }
      const heroL = all.filter(x => x.hero).flatMap(x => KN.split(c, x));
      heroL.forEach(x => {
        const s0 = x.w.t0 - 0.08 + x.j * 0.035, e = U.inv(s0, s0 + 0.42, lt);
        x.a = U.clamp(e * 4) * (1 - ke); x.sc = (0.7 + 0.3 * KN.ease.back(e)) * (1 - 0.06 * ke); x.y += (1 - U.outCubic(e)) * 40 - ke * 70;
      });
      if (behind) { KN.glass(c, S, heroL, { tint: acc, tintA: S.opt.tintA != null ? S.opt.tintA : 1 }); S.person(c); }
      else KN.glass(c, S, heroL, { tint: acc, tintA: S.opt.tintA != null ? S.opt.tintA : 0.85, lift: 0.35 });
      all.filter(x => !x.hero).forEach(x => {
        const e = KN.wordK(x.w, lt, 0.36); x.a = U.clamp(e * 4) * (1 - ke);
        x.y += (1 - U.outExpo(e)) * 46 - ke * 70; x.sc = 0.92 + 0.08 * U.outExpo(e);
      });
      KN.shadow(c, 0.45, 16); KN.drawItems(c, all.filter(x => !x.hero), ink); KN.noShadow(c);
    }
  },
});
