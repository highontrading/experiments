// Grid snap: a faint 6-column grid appears; each word slides in and snaps to a column like a layout tool.
VFX.style({
  id: "cs-grid-snap", name: "Grid Snap", bg: "chair-studio", family: "kinetic",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A hairline six-column grid fades onto the wall and each word slides in and snaps hard to its column, marked by an orange snap point.",
  use: "Design-process, productivity and system content: structure you can see.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 6, 34); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const gx0 = 70, gx1 = 1010, cols = 6, gut = 20, cw = (gx1 - gx0 - gut * (cols - 1)) / cols;
    const colX = i => gx0 + i * (cw + gut);
    const ga = U.smooth(0, 0.4, S.lt) * ex;
    // grid
    c.save(); c.strokeStyle = CS.ink; c.lineWidth = 1;
    for (let i = 0; i < cols; i++) { c.globalAlpha = 0.13 * ga; c.strokeRect(colX(i) + 0.5, 360.5, cw, 1100); }
    c.restore();
    const size = 66, rowH = 100, y0 = 470;
    c.font = U.font(size, "Inter", 500); c.textBaseline = "alphabetic";
    const act = CS.act(S);
    pg.words.forEach((w, r) => {
      const y = y0 + r * rowH;
      const tw = (c.font = U.font(size, "Inter", w.emph ? 700 : 500), c.measureText(w.w).width);
      const lim = edge(y - size, y + 10) - 30;
      let col = [0, 2, 1, 3, 0, 2][r % 6];
      while (col > 0 && colX(col) + tw > lim) col--;
      const tx = colX(col);
      const k = U.inv(w.t0 - 0.1, w.t0 + 0.22, S.lt); if (k <= 0) return;
      const e = U.outExpo(k);
      const fromX = tx + (r % 2 ? 1 : -1) * cw * 1.4;
      c.save(); c.globalAlpha = U.clamp(k * 3) * ex;
      c.fillStyle = CS.ink; c.fillText(w.w, U.lerp(fromX, tx, e), y);
      // baseline guide + snap point
      c.globalAlpha = 0.35 * ex; c.fillRect(gx0, y + 14, S.W - 140, 1);
      const live = w.i === act ? 1 : 0;
      c.globalAlpha = ex * (0.25 + 0.75 * live); c.fillStyle = live ? CS.orange : CS.ink;
      c.fillRect(tx - 5, y + 9, 10, 10);
      if (live) CS.meta(c, `COL ${col + 1}  ROW ${r + 1}`, tx + 18, y + 40, { size: 14, col: CS.orange, a: e, sp: 2 });
      c.restore();
    });
  },
});
