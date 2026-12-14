// Stretch Snap: words arrive stretched wide and blurred, then snap to shape on a soft spring.
VFX.style({
  id: "kn-stretch-snap", name: "Stretch Snap", bg: "kinetic", family: "kinetic",
  fonts: ["Poppins"],
  desc: "Each word lands horizontally stretched and soft-focused, then snaps to its true width on an elastic spring with a tiny squash; the key word is huge in cyan, the rest small white.",
  use: "Tech, gaming and hype lines, product names and anything that should feel springy and satisfying.",
  render(c, S) {
    const acc = KN.acc(S, KN.C.cyan), ink = KN.ink(S), lt = S.lt;
    const pages = KN.pages(S, 4, 22);
    for (const { pg, k } of KN.flow(S, pages, 0.22)) {
      const L = KN.lockup(c, pg.words, { maxHeroes: S.opt.heroes || 1, hero: 300 });
      const ke = U.inCubic(k);
      KN.frame(c, S, L, KN.top(S, L.h), KN.breathe(S, pg), () => {
        L.rows.forEach(r => r.items.forEach(it => {
          const t = lt - (it.w.t0 - 0.06); if (t <= 0) return;
          const sp = U.spring(t, it.hero ? 16 : 20, 0.42), e = U.clamp(t / 0.12);
          const stretch = (it.hero ? 1.5 : 0.9) * (1 - sp);
          KN.word(c, it.s, it.font, it.cx, r.y, {
            a: e * (1 - ke), fill: it.hero ? acc : ink, sx: Math.max(0.2, 1 + stretch + ke * 1.8), sy: Math.max(0.2, 1 - 0.3 * stretch - ke * 0.6),
            blur: Math.max(0, 1 - sp) * 10 + ke * 14, pivot: it.asc * 0.45 });
        }));
      });
    }
  },
});
