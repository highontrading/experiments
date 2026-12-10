// Stair steps: words land one per tread on a hairline staircase that descends parallel to the sitter's lean.
VFX.style({
  id: "cs-stair-steps", name: "Stair Steps", bg: "chair-studio", family: "kinetic",
  fonts: ["Schibsted Grotesk"],
  desc: "Each word drops onto its own tread of a thin architectural staircase that steps down and left, echoing the diagonal of the seated pose.",
  use: "Build-ups and escalating points: each word is one step further.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 6, 30); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), size = 70, rowH = 104, y0 = 470;
    const font = w => U.font(size, "Schibsted Grotesk", w.emph ? 800 : 500);
    // right edge of each tread follows a diagonal clipped by the person
    const n = pg.words.length;
    const rows = pg.words.map((w, r) => {
      const y = y0 + r * rowH; c.font = font(w); const wd = c.measureText(w.w).width;
      const diag = 980 - r * 110;
      const right = Math.max(84 + wd + 30, Math.min(diag, edge(y - size, y + 20) - 40));
      return { w, y, wd, x: right - wd - 24, right };
    });
    c.textBaseline = "alphabetic";
    rows.forEach((r, i) => {
      const k = U.inv(r.w.t0 - 0.12, r.w.t0 + 0.3, S.lt); if (k <= 0) return;
      const e = U.outExpo(k);
      c.save(); c.globalAlpha = ex;
      // tread + riser hairlines
      const tL = r.x - 24, tR = r.right;
      c.strokeStyle = CS.ink; c.lineWidth = 2; c.globalAlpha = ex * 0.8;
      c.beginPath(); c.moveTo(tR, r.y + 16); c.lineTo(U.lerp(tR, tL, U.outCubic(k)), r.y + 16);
      if (i > 0) { const p = rows[i - 1]; c.moveTo(Math.min(p.x - 24, tR), p.y + 16); c.lineTo(Math.min(p.x - 24, tR), U.lerp(p.y + 16, r.y + 16, U.outCubic(k))); }
      c.stroke();
      c.globalAlpha = ex * U.clamp(k * 2.5); c.font = font(r.w); c.fillStyle = r.w.emph ? CS.walnut : CS.ink;
      c.fillText(r.w.w, r.x, r.y - (1 - e) * 46);
      c.restore();
    });
  },
});
