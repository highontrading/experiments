// Axis split: words alternate either side of a vertical hairline axis, sliding out from it, a symmetric Swiss composition.
VFX.style({
  id: "cs-axis-split", name: "Axis Split", bg: "chair-studio", family: "kinetic",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A vertical hairline axis drops down the wall and each word slides out from it, alternating left and right, building an asymmetric Swiss column.",
  use: "Comparisons, this-versus-that lines and rhythmic, list-like statements.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 4, 30); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const top = 450, rowH = 96, n = pg.words.length;
    let Lw = 0; pg.words.forEach((w, r) => { if (r % 2 === 0) { c.font = U.font(66, "Inter", w.emph ? 800 : 600); Lw = Math.max(Lw, c.measureText(w.w).width); } });
    const eMin = Math.min(edge(top, top + rowH * n), 900);
    const A = Math.round(U.clamp(76 + Lw + 22, 200, Math.max(200, eMin - 190)));
    const d = U.inOut(U.inv(0, 0.5, S.lt));
    CS.hair(c, A, top - 60, A, top - 60 + (rowH * n + 20) * d, 2, CS.ink, 0.85 * ex);
    c.globalAlpha = ex * d; c.fillStyle = CS.orange; c.fillRect(A - 6, top - 66, 12, 12); c.globalAlpha = 1;
    c.textBaseline = "alphabetic";
    // one size for the whole page: the largest that lets every word fit its side
    let size = 66;
    pg.words.forEach((w, r) => {
      const y = top + r * rowH + 40, left = r % 2 === 0;
      const room = left ? A - 22 - 74 : Math.min(edge(y - 60, y + 10) - 40, 1000) - A - 22;
      size = Math.min(size, CS.fitSize(c, w.w, room, 66, q => U.font(q, "Inter", w.emph ? 800 : 600), 30));
    });
    pg.words.forEach((w, r) => {
      const y = top + r * rowH + 40, left = r % 2 === 0;
      const e = U.outExpo(U.inv(w.t0 - 0.08, w.t0 + 0.32, S.lt)); if (e <= 0) return;
      c.save(); c.beginPath(); left ? c.rect(0, y - size, A - 4, size * 1.3) : c.rect(A + 4, y - size, S.W, size * 1.3); c.clip();
      c.globalAlpha = ex; c.font = U.font(size, "Inter", w.emph ? 800 : 600); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      const tw = c.measureText(w.w).width;
      const off = (1 - e) * (tw + 30);
      c.fillText(w.w, left ? A - 22 - tw + off : A + 22 - off, y);
      c.restore();
      CS.meta(c, String(r + 1).padStart(2, "0"), left ? A + 14 : A - 14, y - size * 0.55, { size: 13, a: 0.5 * ex * e, align: left ? "left" : "right", sp: 1 });
    });
  },
});
