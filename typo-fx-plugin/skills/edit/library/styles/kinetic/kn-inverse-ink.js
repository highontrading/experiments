// Inverse Ink: every word turns what is under it into its negative; where words overlap they flip back.
VFX.style({
  id: "kn-inverse-ink", name: "Inverse Ink", bg: "kinetic", family: "inverse",
  fonts: ["Poppins"],
  desc: "A tight, overlapping lockup of a colour key word and white words; wherever the words overlap, the letters flip to their exact negative colour, so the stack looks cut and layered like print. Words rise in crisp and swap with a clean lift, no blur.",
  use: "Bold, graphic captions for creators who want something nobody else has; hooks and key lines.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.red), ink = KN.ink(S), lt = S.lt, pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.2)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 320, ratio: 0.38, lead: 0.62, tuck: false });
      const ke = U.inCubic(k), all = KN.items(L, KN.top(S, L.h), S);
      all.forEach(x => {
        const e = KN.wordK(x.w, lt, x.hero ? 0.5 : 0.36), ee = U.outExpo(e);
        x.a = U.clamp(e * 5) * (1 - ke); x.y += (1 - ee) * (x.hero ? 90 : 50) - ke * 80; x.sc = (x.hero ? 0.85 + 0.15 * KN.ease.back(e) : 1) * (1 - 0.05 * ke);
      });
      const hero = all.filter(x => x.hero), sm = all.filter(x => !x.hero);
      KN.shadow(c, 0.35, 18); KN.drawItems(c, hero, acc); KN.drawItems(c, sm, ink); KN.noShadow(c);
      // overlaps: small words over the key word print in the key word's negative
      const M = U.layer("kn-inv-mask", S.W, S.H); KN.drawItems(M.c, hero, "#000");
      const V = U.layer("kn-inv", S.W, S.H); KN.drawItems(V.c, sm, "#ffffff");
      V.c.globalCompositeOperation = "destination-in"; V.c.drawImage(M.cv, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "difference"; c.drawImage(V.cv, 0, 0); c.restore();
    }
  },
});
