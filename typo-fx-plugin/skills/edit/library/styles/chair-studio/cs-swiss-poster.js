// Swiss poster: rules, a three-column row of tiny meta text, and tight bold lowercase that slots into the grid.
VFX.style({
  id: "cs-swiss-poster", name: "Swiss Poster", bg: "chair-studio", family: "layout",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "An International-Style poster builds on the wall: full-width hairline rules, tiny three-column meta text and tight bold lowercase phrases snapping in under the rule.",
  use: "Brand, studio and portfolio reels that should look art-directed and systematic.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 3, 16), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const L = 70, R = 1010, r1 = 372;
    const a = U.outCubic(U.inv(0.0, 0.4, S.lt)) * ex;
    // top rule + meta row
    c.fillStyle = CS.ink;
    c.globalAlpha = a; c.fillRect(L, r1, (R - L) * U.outQuint(S.lt / 0.5), 3);
    const cols = [L, L + 330, L + 640];
    const meta = ["CHAIR STUDIO", "SERIES " + String.fromCharCode(65 + (S.index % 6)) + " / 2026", "55.68 N  12.57 E"];
    cols.forEach((x, i) => CS.meta(c, meta[i], x, r1 + 30, { size: 16, a: 0.8 * U.smooth(0.1 + i * 0.08, 0.4 + i * 0.08, S.lt) * ex, sp: 2.5 }));
    c.globalAlpha = a * 0.6; c.fillRect(L, r1 + 48, R - L, 1);
    // big lowercase, current page
    const x0 = L - 4;
    c.letterSpacing = "-5px";
    const fAt = (w, s) => U.font(s, "Inter", w.emph ? 800 : 700);
    const size = 112 * CS.fitScale(c, S, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { x0, y0: r1 + 48 + 96, size: 112, lh: 105, gap: 40, fontAt: fAt }), lh = size * 0.94;
    const font = w => fAt(w, size);
    const lines = CS.flow(c, S, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { x0, y0: r1 + 48 + size * 0.86, lh, maxW: 900, size, gap: 40, font, space: size * 0.22 });
    c.textBaseline = "alphabetic";
    let lastY = r1 + 60;
    lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outExpo(U.inv(w.t0 - 0.08, w.t0 + 0.28, S.lt)); if (e <= 0) return;
      c.save(); c.beginPath(); c.rect(0, ln.y - size * 0.9, S.W, size * 1.12); c.clip();
      c.globalAlpha = ex; c.font = font(w); c.fillStyle = w.emph ? CS.orange : CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y + (1 - e) * size);
      c.restore(); lastY = Math.max(lastY, ln.y);
    }));
    c.letterSpacing = "0px";
    // lower rule + page index
    const ry = lastY + 44, ra = U.outQuint(U.inv(pg.t0 - 0.05, pg.t0 + 0.4, S.lt)) * ex;
    const rr = Math.min(R, edge(ry - 5, ry + 5) - 30);
    c.globalAlpha = ra; c.fillStyle = CS.ink; c.fillRect(L, ry, (rr - L) * ra, 1.5);
    CS.meta(c, String(pg.i + 1).padStart(2, "0") + " / " + String(pages.length).padStart(2, "0"), L, ry + 28, { size: 15, a: 0.7 * ra, sp: 2 });
    c.globalAlpha = 1;
  },
});
