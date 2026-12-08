// Cobalt block: a solid Swiss-poster block of cobalt on the grid, white grotesk set inside it.
VFX.style({
  id: "cs-cobalt-block", name: "Cobalt Block", bg: "chair-studio", family: "inverse",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A cobalt rectangle wipes onto the wall like a Swiss poster block; white words build inside it and each new phrase slides up.",
  use: "Announcements and key takeaways that need a confident, graphic block of colour.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 4, 18), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const bx = 70, by = 420, pad = 40;
    const bw = Math.min(560, edge(by, by + 420) - 40 - bx);
    // size so that the longest single word still fits inside the block
    let size = 72; c.font = U.font(100, "Inter", 700);
    const longest = Math.max(...S.words.map(w => c.measureText(w.w).width)) / 100;
    size = Math.max(40, Math.min(size, (bw - pad * 2) / longest));
    const lh = size * 1.1;
    const font = w => U.font(size, "Inter", w.emph ? 700 : 500);
    // block height fits the longest page
    let maxLines = 1; pages.forEach(p => { c.font = font({}); maxLines = Math.max(maxLines, U.lines(c, p.words, bw - pad * 2, size * 0.26, font).length); });
    const bh = pad * 2 + 60 + maxLines * lh;
    const wi = U.inOut(U.inv(0.0, 0.45, S.lt)), wo = U.inCubic(S.outP);
    c.save();
    c.beginPath(); c.rect(bx + bw * wo, by, bw * (wi - wo), bh); c.clip();
    c.fillStyle = CS.cobalt; c.fillRect(bx, by, bw, bh);
    CS.meta(c, "N° " + String(S.index + 1).padStart(2, "0"), bx + pad, by + pad + 14, { size: 17, col: "#ffffff", a: 0.8, sp: 3 });
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(bx + bw - pad - 9, by + pad + 8, 9, 0, Math.PI * 2); c.fill();
    // text: current page slides up from below the previous
    c.beginPath(); c.rect(bx, by + pad + 40, bw, bh - pad - 40); c.clip();
    const drawPage = (p, dy, alpha) => {
      c.font = font({}); const lines = U.lines(c, p.words, bw - pad * 2, size * 0.26, font);
      lines.forEach((ln, li) => ln.words.forEach(w => {
        const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.35, S.lt)); if (e <= 0) return;
        c.globalAlpha = alpha * U.clamp(e * 1.5); c.font = font(w); c.fillStyle = "#ffffff";
        c.fillText(w.w, bx + pad + w.x, by + pad + 60 + size * 0.8 + li * lh + dy + (1 - e) * 30);
      }));
    };
    const prev = pages[pg.i - 1];
    const sw = U.outQuint(U.inv(pg.t0 - 0.08, pg.t0 + 0.3, S.lt));
    if (prev && sw < 1) drawPage(prev, -sw * bh * 0.6, 1 - sw);
    drawPage(pg, 0, 1);
    c.restore();
  },
});
