// Neon Bloom: the key word blooms out of a soft glow in a two-tone gradient, breathing with the voice.
VFX.style({
  id: "kn-neon-bloom", name: "Neon Bloom", bg: "kinetic", family: "emphasis",
  fonts: ["Poppins"],
  desc: "A stacked lockup where the key word blooms out of a blurred neon glow in a pink-to-violet gradient and keeps a soft halo that breathes with the voice; the small words land white with a faint glow.",
  use: "Nightlife, music, beauty and tech reels; dark or colourful footage where a glow reads well.",
  render(c, S) {
    const a1 = KN.acc(S, KN.C.pink), a2 = KN.acc2(S, KN.C.violet), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.3)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 290 });
      const ke = U.inCubic(k), amp = S.amp();
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        L.rows.forEach(r => r.items.forEach(it => {
          const e = KN.wordK(it.w, lt, it.hero ? 0.65 : 0.4); if (e <= 0) return;
          const ee = U.outQuint(e), a = Math.min(1, e * 2.4) * (1 - ke);
          if (it.hero) {
            const g = c.createLinearGradient(-it.width / 2, 0, it.width / 2, 0); g.addColorStop(0, a1); g.addColorStop(1, a2);
            KN.word(c, it.s, it.font, it.cx, r.y, { a, fill: g, blur: (1 - ee) * 16 + ke * 20, sc: 0.9 + 0.1 * ee + ke * 0.06, pivot: it.asc * 0.5,
              glow: { col: U.rgba(a1, 0.85), b: 26 + 40 * (1 - ee) + 18 * amp, twice: true }, shadow: false });
          } else KN.word(c, it.s, it.font, it.cx, r.y, { a, fill: ink, blur: (1 - ee) * 8 + ke * 12, glow: { col: U.rgba(a2, 0.55), b: 18 } });
        }));
      });
    }
  },
});
