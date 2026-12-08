// Cast shadow: bold words hang in front of the backdrop and throw a long, soft, scene-lit shadow that slides behind the sitter.
VFX.style({
  id: "cs-cast-shadow", name: "Cast Shadow", bg: "chair-studio", family: "person",
  fonts: ["Hanken Grotesk"],
  desc: "Words float a little in front of the seamless and cast a long soft shadow down and to the right, matching the studio light, that passes behind the sitter.",
  use: "Statements that should feel physical and part of the room rather than pasted on.",
  needs: ["cut"],
  render(c, S) {
    const pg = CS.page(S, 3, 16); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const x0 = 80;
    c.letterSpacing = "-3px";
    const fAt = (w, s) => U.font(s, "Hanken Grotesk", w.emph ? 800 : 700);
    const size = 116 * CS.fitScale(c, S, pg.words, { x0, y0: 520, size: 116, lh: 114, gap: 60, fontAt: fAt, edge }), lh = size * 0.98;
    const font = w => fAt(w, size);
    const lines = CS.flow(c, S, pg.words, { x0, y0: 520, lh, maxW: 900, size, gap: 60, font, space: size * 0.22 });
    const L = U.layer("cs-cast"); L.c.letterSpacing = "-3px"; L.c.textBaseline = "alphabetic";
    lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.35, S.lt)); if (e <= 0) return;
      L.c.globalAlpha = U.clamp(e * 1.3); L.c.font = font(w); L.c.fillStyle = "#000";
      L.c.fillText(w.w, x0 + w.x, ln.y + (1 - e) * 20);
    }));
    // shadow grows as the word lands (word "lifts off" the wall)
    const lift = U.smooth(0, 0.6, S.lt);
    // contact shadow (tight) + long scene-lit shadow thrown right and down, stretched like late-afternoon window light
    c.save(); c.globalAlpha = 0.16 * ex; c.filter = "blur(4px)";
    c.setTransform(1, 0, 0, 1, 10 * lift, 12 * lift); c.drawImage(L.cv, 0, 0); c.restore();
    c.save(); c.globalAlpha = 0.24 * ex; c.filter = "blur(11px)";
    c.setTransform(1.22, 0.06, 0.55, 1.08, 210 * lift - 0.55 * 560 - 0.22 * 80, 70 * lift - 0.08 * 560 - 0.06 * 80);
    c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    // the words themselves, in front
    const T = U.layer("cs-cast2"); T.c.drawImage(L.cv, 0, 0); T.c.globalCompositeOperation = "source-in"; T.c.fillStyle = CS.ink; T.c.fillRect(0, 0, S.W, S.H);
    c.save(); c.globalAlpha = ex; c.drawImage(T.cv, 0, 0); c.restore();
    c.letterSpacing = "0px";
  },
});
