// Staggered fade-up: light grotesk words rise softly into a left-aligned block in the empty wall space.
VFX.style({
  id: "cs-fade-up", name: "Quiet Fade Up", bg: "chair-studio", family: "reveal",
  fonts: ["Inter"],
  desc: "Light Inter words drift up out of a soft blur one by one, building a calm left-aligned paragraph in the empty wall.",
  use: "Reflective, calm talking points where the words should feel considered, not shouted.",
  needs: [],
  render(c, S) {
    const x0 = 84, size = S.words.length > 9 ? 70 : 80, lh = size * 1.16;
    const font = w => U.font(size, "Inter", w.emph ? 600 : 300);
    const lines = CS.flow(c, S, S.words, { x0, y0: 470, lh, maxW: 700, size, gap: 46, font, space: size * 0.26 });
    const ex = CS.exit(S);
    c.textBaseline = "alphabetic";
    lines.forEach(ln => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.08, w.t0 + 0.5, S.lt); if (k <= 0) return;
      const e = U.outQuint(k);
      c.save();
      c.globalAlpha = U.clamp(e * 1.15) * ex;
      const blur = (1 - e) * 10; if (blur > 0.4) c.filter = `blur(${blur.toFixed(1)}px)`;
      c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y + (1 - e) * 34 - (1 - ex) * 18);
      c.restore();
    }));
  },
});
