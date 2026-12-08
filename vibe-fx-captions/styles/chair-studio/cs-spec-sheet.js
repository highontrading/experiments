// Spec sheet: the line is filed into a product specification table, one phrase per row with mono reference codes.
VFX.style({
  id: "cs-spec-sheet", name: "Spec Sheet", bg: "chair-studio", family: "format",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A product specification table builds on the wall: header rule, mono reference codes, and each spoken phrase entered as a new row with a hairline under it.",
  use: "Product breakdowns, feature lists, gear and setup videos.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 3, 16);
    const ex = CS.exit(S), edge = CS.edge(S);
    const x0 = 72, top = 400, rowH = 96;
    const W = Math.min(600, edge(top - 30, top + 60) - 40 - x0);
    const ha = U.outCubic(U.inv(0, 0.4, S.lt)) * ex;
    // header
    c.textBaseline = "alphabetic";
    c.globalAlpha = ha; c.fillStyle = CS.ink; c.font = U.font(24, "Inter", 700);
    U.spaced(c, "SPECIFICATION", x0, top, 4);
    CS.meta(c, "REF. CS-" + String(140 + S.index * 3), x0 + W, top + 48, { size: 13, a: 0.5 * ha, align: "right", sp: 2 });
    c.globalAlpha = ha; c.fillRect(x0, top + 16, W * U.outQuint(S.lt / 0.5), 3);
    // column labels
    CS.meta(c, "ITEM", x0, top + 48, { size: 13, a: 0.5 * ha, sp: 3 });
    CS.meta(c, "DESCRIPTION", x0 + 96, top + 48, { size: 13, a: 0.5 * ha, sp: 3 });
    const shown = pages.filter(p => S.lt >= p.t0 - 0.1);
    const start = Math.max(0, shown.length - 5);
    shown.slice(start).forEach((p, r) => {
      const y = top + 62 + r * rowH;
      const RW = Math.min(W, edge(y + 10, y + rowH) - 40 - x0);
      const k = U.inv(p.t0 - 0.1, p.t0 + 0.35, S.lt);
      // row rule
      c.globalAlpha = ex * 0.4; c.fillStyle = CS.ink; c.fillRect(x0, y + rowH, RW * U.outQuint(k), 1.2);
      CS.meta(c, String.fromCharCode(65 + ((p.i) % 26)) + "." + String(p.i + 1).padStart(2, "0"), x0, y + rowH * 0.62, { size: 16, a: 0.75 * ex * U.clamp(k * 2), sp: 2 });
      const fs = w => U.font(sz, "Inter", w.emph ? 600 : 400);
      let sz = 52; c.font = U.font(sz, "Inter", 500);
      sz = CS.fitSize(c, p.words.map(w => w.w).join(" "), RW - 100, 52, q => U.font(q, "Inter", 500), 30);
      let x = x0 + 96;
      p.words.forEach(w => {
        c.font = fs(w); const ww = c.measureText(w.w + " ").width;
        const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.3, S.lt));
        if (e > 0) { c.globalAlpha = ex * e; c.fillStyle = w.emph ? CS.walnut : CS.ink; c.fillText(w.w, x, y + rowH * 0.66 + (1 - e) * 14); }
        x += ww;
      });
    });
    c.globalAlpha = 1;
  },
});
