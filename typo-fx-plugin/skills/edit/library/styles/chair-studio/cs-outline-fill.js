// Outline fill: wide grotesk capitals draw on as hairline outlines, then fill solid from the baseline up.
VFX.style({
  id: "cs-outline-fill", name: "Outline Fill", bg: "chair-studio", family: "reveal",
  fonts: ["Archivo", "IBM Plex Mono"],
  desc: "Extended capitals trace themselves as thin outlines, then flood solid from the baseline; key words stay hollow in signal orange.",
  use: "Bold statements that still need to feel architectural and light.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 2, 14); if (!pg) return;
    const edge = CS.edge(S), ex = CS.exit(S), x0 = 84;
    let y = 520;
    c.textBaseline = "alphabetic"; c.lineJoin = "round";
    pg.words.forEach(w => {
      const txt = w.w.toUpperCase();
      const avail = Math.min(900, edge(y - 40, y + 140) - 44 - x0);
      c.fontStretch = "ultra-expanded";
      const size = CS.fitSize(c, txt, avail, 150, s => U.font(s, "Archivo", 800), 50);
      c.font = U.font(size, "Archivo", 800);
      const base = y + size * 0.74, tw = c.measureText(txt).width;
      const k = S.lt - (w.t0 - 0.05);
      if (k > 0) {
        c.save(); c.globalAlpha = ex;
        // stroke draw-on
        const d = U.outCubic(k / 0.45), L = size * 7;
        c.setLineDash([L * d, L]); c.lineWidth = Math.max(2, size / 60);
        c.strokeStyle = w.emph ? CS.orange : CS.ink;
        c.strokeText(txt, x0, base);
        c.setLineDash([]);
        // fill rises
        if (!w.emph) {
          const f = U.inOut(U.inv(0.28, 0.75, k));
          if (f > 0) {
            c.beginPath(); c.rect(x0 - 10, base + size * 0.05 - (size * 0.85) * f, tw + 20, size); c.clip();
            c.fillStyle = CS.ink; c.fillText(txt, x0, base);
          }
        }
        c.restore();
      }
      y += size * 0.92;
    });
    c.fontStretch = "normal";
    // tiny meta caption under the stack
    const a = U.outCubic(U.inv(pg.t0, pg.t0 + 0.4, S.lt)) * ex;
    CS.meta(c, "OUTLINE  /  FILL", x0, y + 50, { size: 16, a: 0.6 * a, sp: 4 });
  },
});
