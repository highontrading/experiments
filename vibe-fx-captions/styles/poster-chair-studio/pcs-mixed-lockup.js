// Mixed Lockup: an editorial lockup that builds beside the sitter: giant ultra-condensed capitals for key words,
// italic serif for the rest, a tiny meta column, and a hand-drawn loop, star and note in tomato pencil.
VFX.style({
  id: "pcs-mixed-lockup", name: "Mixed Lockup", bg: "chair-studio", family: "layout", collection: "poster",
  fonts: ["Six Caps", "Instrument Serif", "Caveat", "Inter"],
  desc: "A designer's lockup builds beside the sitter: key words in giant ultra-condensed capitals, the rest in italic serif, with tiny meta text and a hand-drawn loop, star and note.",
  use: "Talking-head tips and quotes that should look art-directed rather than subtitled.",
  needs: [], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, E = PCS.edge(S), hero = PCS.heroSet(S);
    const isH = w => hero.has(w.i);
    const fontAt = (w, s) => isH(w) ? U.font(s, "Six Caps", 400) : U.font(s, "Instrument Serif", 400, "italic");
    const words = S.words.map(w => ({ ...w, w: isH(w) ? PCS.clean(w.w).toUpperCase() : w.w }));
    const x0 = 74, maxW = Math.max(380, Math.min(560, E.L(330, PCS.y(S, 1000)) - x0 - 30));
    const B = PCS.memo("mix|" + S.text + "|" + Math.round(maxW) + "|" + Math.round(PCS.y(S, 1045)), () => PCS.tiered(c, words, maxW, PCS.y(S, 1045) - 340, fontAt, { lhK: 0.92, gapK: 0.22, heroMax: 4.2, max: 120, isHero: isH, sp: 0 }));
    const top = 340;
    let heroBox = null;
    B.lines.forEach(ln => {
      const yb = top + ln.y + ln.size * (ln.hero ? 0.86 : 0.78);
      ln.words.forEach(w => {
        const e = U.outCubic(PCS.inn(w, S, ln.hero ? 0.4 : 0.3)); if (e <= 0) return;
        c.save(); c.globalAlpha = ex * U.clamp(e * 1.3); c.font = fontAt(w, ln.size); c.textBaseline = "alphabetic";
        c.fillStyle = ln.hero ? C.ink : C.ink;
        if (ln.hero) { c.beginPath(); c.rect(0, yb - ln.size * 0.9, S.W, ln.size); c.clip(); c.fillText(w.w, x0 + w.x, yb + (1 - e) * ln.size * 0.9); if (!heroBox) heroBox = { x: x0 + w.x, y: yb, w: w.width, h: ln.size * 0.8, w0: w }; }
        else c.fillText(w.w, x0 + w.x + (1 - e) * 20, yb);
        c.restore();
      });
    });
    // tiny meta column, rotated, at the left edge
    const a = U.smooth(0.1, 0.6, S.lt) * ex;
    c.save(); c.translate(52, top + 10); c.rotate(Math.PI / 2);
    PCS.meta(c, "STUDIO SESSIONS — N° " + String(S.index + 7).padStart(2, "0") + " — WALNUT, SLATE, LINEN", 0, 0, { size: 13, a: 0.6 * a, sp: 3 }); c.restore();
    // hand-drawn loop + note around the hero word
    if (heroBox) {
      const t = S.lt - heroBox.w0.t1;
      const pr = U.inOut(U.inv(0, 0.5, t));
      const cxh = heroBox.x + heroBox.w / 2, cyh = heroBox.y - heroBox.h / 2;
      PCS.strokePts(c, PCS.loop(cxh, cyh, heroBox.w / 2 + 34, heroBox.h / 2 + 30, 3), pr, { w: 4.5, col: C.tomato, a: 0.92 * ex });
      const n = U.outCubic(U.inv(0.35, 0.8, t));
      if (n > 0) {
        const nx = Math.min(heroBox.x + heroBox.w + 40, 600), ny = cyh - heroBox.h / 2 - 20;
        c.save(); c.globalAlpha = ex * n; c.fillStyle = C.tomato; c.font = U.font(46, "Caveat", 600); c.translate(nx, ny); c.rotate(-0.08);
        c.fillText("this one!", 0, 0); c.restore();
        PCS.star(c, nx - 18, ny - 40, 16, U.inv(0.5, 0.9, t), C.tomato, 3.5);
      }
    }
    PCS.grain(c, S, 0.1);
  },
});
