// Rule rise: each line rises out of a hairline rule (masked), Swiss list style with tiny timecodes.
VFX.style({
  id: "cs-rule-rise", name: "Rule Rise", bg: "chair-studio", family: "reveal",
  fonts: ["Hanken Grotesk", "IBM Plex Mono"],
  desc: "Hairline rules draw across the wall and each word slides up out of its rule as it is spoken, with tiny mono timecodes at the margin.",
  use: "Lists, steps and structured explanations that should feel organised.",
  needs: [],
  render(c, S) {
    const edge = CS.edge(S), ex = CS.exit(S), x0 = 84, size = 62, lh = 104;
    const font = w => U.font(size, "Hanken Grotesk", w.emph ? 700 : 500);
    const lines = CS.flow(c, S, S.words, { x0, y0: 520, lh, maxW: 860, size, gap: 50, font, space: size * 0.28 });
    // keep at most 5 lines on screen: scroll older lines up and away
    const visible = lines.filter(l => l.words.some(w => CS.seen(w, S, 0.1)));
    const shift = Math.max(0, visible.length - 5) * lh;
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => {
      const first = ln.words[0]; const k = S.lt - (first.t0 - 0.2);
      if (k <= 0) return;
      const y = ln.y - shift; if (y < 420) return;
      const ruleY = y + 18;
      const rw = U.outQuint(k / 0.6) * (ln.avail);
      c.save(); c.globalAlpha = ex;
      CS.hair(c, x0, ruleY, x0 + rw, ruleY, 1.5, CS.ink, 0.55);
      CS.meta(c, "00:" + (first.t0 + S.index * 4).toFixed(2).padStart(5, "0"), x0 + rw, ruleY + 26, { size: 14, a: 0.55 * U.clamp(k * 3), align: "right", sp: 1.5 });
      c.beginPath(); c.rect(0, y - size * 1.1, S.W, size * 1.1 + 16); c.clip();
      ln.words.forEach(w => {
        const e = U.outQuint(U.inv(w.t0 - 0.06, w.t0 + 0.42, S.lt)); if (e <= 0) return;
        c.font = font(w); c.fillStyle = w.emph ? CS.walnut : CS.ink;
        c.fillText(w.w, x0 + w.x, y + (1 - e) * size * 1.1);
      });
      c.restore();
    });
  },
});
