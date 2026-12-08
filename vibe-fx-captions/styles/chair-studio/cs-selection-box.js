// Selection box: a design-tool selection snaps around the sitter's head, with redline spacing to the caption's text box.
VFX.style({
  id: "cs-selection-box", name: "Selection Box", bg: "chair-studio", family: "person",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A design-app selection frame with handles tracks the sitter's head; the caption sits in its own selected text box, joined by an orange redline that shows the spacing in pixels.",
  use: "Design, creator-tool and tutorial content; behind-the-scenes of making things.",
  needs: ["cut"],
  render(c, S) {
    const pages = CS.pages(S, 3, 16), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), head = CS.head(S), edge = CS.edge(S);
    const blue = "#2f6bff";
    const sel = (x, y, w, h, a, label) => {
      c.save(); c.globalAlpha = a; c.strokeStyle = blue; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      c.fillStyle = "#ffffff";
      [[x, y], [x + w / 2, y], [x + w, y], [x, y + h / 2], [x + w, y + h / 2], [x, y + h], [x + w / 2, y + h], [x + w, y + h]].forEach(([hx, hy]) => { c.fillRect(hx - 6, hy - 6, 12, 12); c.strokeRect(hx - 6, hy - 6, 12, 12); });
      if (label) { c.font = U.font(18, "Inter", 600); const tw = c.measureText(label).width; c.fillStyle = blue; U.rr(c, x + w / 2 - tw / 2 - 10, y + h + 14, tw + 20, 30, 4); c.fill(); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(label, x + w / 2, y + h + 35); }
      c.restore();
    };
    // head selection (snaps in)
    const k = U.outBack(U.inv(0.05, 0.4, S.lt), 1.2);
    const pad = 18 * (2 - k);
    const hx = head.x0 - pad, hy = head.y0 - pad, hw = head.w + pad * 2, hh = head.h + pad * 2;
    sel(hx, hy, hw, hh, ex * U.clamp(k * 2), `Head  ${Math.round(head.w)} × ${Math.round(head.h)}`);
    // text box
    const tx = 84, ty = 470;
    const maxW = Math.min(820, hx - 90 - tx);
    c.font = U.font(62, "Inter", 700); const longest = Math.max(...pg.words.map(q => c.measureText(q.w).width));
    const size = Math.round(Math.max(34, Math.min(62, 62 * maxW / longest))), font = w => U.font(size, "Inter", w.emph ? 700 : 500);
    c.font = font({}); const lines = U.lines(c, pg.words, maxW, size * 0.26, font);
    const bw = Math.max(...lines.map(l => l.width)) + 28, bh = lines.length * size * 1.15 + 20;
    const ta = U.smooth(pg.t0 - 0.1, pg.t0 + 0.15, S.lt) * ex;
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.08, w.t0 + 0.2, S.lt)); if (e <= 0) return;
      c.globalAlpha = ex * e; c.font = font(w); c.fillStyle = CS.ink;
      c.fillText(w.w, tx + 14 + w.x, ty + 10 + size * 0.86 + li * size * 1.15);
    }));
    c.globalAlpha = 1;
    sel(tx, ty, bw, bh, ta, null);
    CS.meta(c, "Text  /  Inter Medium  " + size, tx, ty - 14, { size: 14, col: blue, a: ta, sp: 1, fam: "Inter", wt: 600 });
    // redline: spacing between text box and head selection
    const ry = Math.min(ty + bh / 2, hy + hh / 2);
    const x1 = tx + bw, x2 = hx;
    if (x2 - x1 > 40) {
      const ra = U.smooth(pg.t0 + 0.05, pg.t0 + 0.35, S.lt) * ex;
      c.save(); c.globalAlpha = ra; c.strokeStyle = CS.orange; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x1 + 6, ry); c.lineTo(x2 - 6, ry); c.moveTo(x1 + 6, ry - 8); c.lineTo(x1 + 6, ry + 8); c.moveTo(x2 - 6, ry - 8); c.lineTo(x2 - 6, ry + 8); c.stroke();
      c.font = U.font(16, "Inter", 700); const lab = String(Math.round(x2 - x1)); const tw = c.measureText(lab).width;
      c.fillStyle = CS.orange; U.rr(c, (x1 + x2) / 2 - tw / 2 - 8, ry - 13, tw + 16, 26, 4); c.fill();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(lab, (x1 + x2) / 2, ry + 6);
      c.restore();
    }
  },
});
