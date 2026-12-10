// Dimension lines: each phrase is a measured dimension from the frame edge to the sitter's silhouette.
VFX.style({
  id: "cs-dimension", name: "Dimension Lines", bg: "chair-studio", family: "person",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "Architectural dimension lines run from the wall edge to the sitter's outline at eye, shoulder and elbow height; each phrase sits in the gap of its line with a mono measurement.",
  use: "Explainers about detail, proportion or precision; fashion and fit content.",
  needs: ["cut"],
  render(c, S) {
    const pages = CS.pages(S, 3, 16);
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S);
    const x0 = 76, gapY = 150;
    const y0 = Math.max(400, head.y0 + head.h * 0.42);
    const shown = pages.filter(p => S.lt >= p.t0 - 0.15);
    const start = Math.max(0, shown.length - 4);
    shown.slice(start).forEach((p, r) => {
      const y = y0 + r * gapY;
      const xe = Math.min(1000, edge(y - 10, y + 10) - 14);
      const k = U.inv(p.t0 - 0.15, p.t0 + 0.35, S.lt);
      const L = xe - x0;
      // text size fits the line gap
      const txt = p.words.map(w => w.w).join(" ");
      const size = CS.fitSize(c, txt, L - 70, 58, q => U.font(q, "Inter", 500), 28);
      c.font = U.font(size, "Inter", 500); const tw = c.measureText(txt).width;
      const tx = x0 + (L - tw) / 2;
      const d = U.outCubic(k);
      c.save(); c.globalAlpha = ex;
      c.strokeStyle = CS.ink; c.lineWidth = 1.6;
      // extension lines
      c.beginPath(); c.moveTo(x0, y - 26 * d); c.lineTo(x0, y + 26 * d); c.moveTo(xe, y - 26 * d); c.lineTo(xe, y + 26 * d); c.stroke();
      // dimension line with a gap for the text
      const mid = x0 + L / 2, half = (L / 2) * d;
      c.beginPath(); c.moveTo(mid - half, y); c.lineTo(Math.min(tx - 16, mid), y); c.moveTo(Math.max(tx + tw + 16, mid), y); c.lineTo(mid + half, y); c.stroke();
      if (d > 0.95) { CS.tick(c, x0, y, 8, 2); CS.tick(c, xe, y, 8, 2); }
      // measurement
      CS.meta(c, String(Math.round(L * 0.94)) + " MM", mid, y + 36, { size: 14, a: 0.6 * U.clamp(k * 2), align: "center", sp: 2 });
      // words
      let x = tx;
      p.words.forEach(w => {
        const s = w.w + " "; c.font = U.font(size, "Inter", w.emph ? 700 : 500); const ww = c.measureText(s).width;
        const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.22, S.lt));
        if (e > 0) { c.globalAlpha = ex * e; c.fillStyle = w.emph ? CS.orange : CS.ink; c.fillText(w.w, x, y + size * 0.34 + (1 - e) * 10); }
        x += ww;
      });
      // contact dot on the silhouette
      c.globalAlpha = ex * d; c.fillStyle = CS.orange; c.beginPath(); c.arc(xe, y, 4.5, 0, Math.PI * 2); c.fill();
      c.restore();
    });
  },
});
