// Wayfinding: a museum/airport style sign panel with a pictogram arrow that points at the sitter.
VFX.style({
  id: "cs-wayfinding", name: "Wayfinding Sign", bg: "chair-studio", family: "format",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A graphite wayfinding sign slides onto the wall with a white arrow pointing at the sitter; each phrase appears like a gallery direction sign.",
  use: "Pointing the viewer at something: 'look at this', product reveals, tours and how-tos.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 3, 15), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S);
    const y = 540, h = 330;
    const right = Math.min(edge(y, y + h) - 40, 560), x = 70, w = right - x;
    const sl = U.outQuint(U.inv(0.0, 0.45, S.lt)), so = U.inCubic(S.outP);
    c.save();
    c.translate(-(1 - sl) * (w + 90) - so * (w + 90), 0);
    c.shadowColor = "rgba(20,26,30,0.25)"; c.shadowBlur = 24; c.shadowOffsetY = 10;
    c.fillStyle = CS.ink; c.fillRect(x, y, w, h);
    c.shadowColor = "transparent";
    // arrow tile on the right of the panel
    const ax = x + w - 112, ay = y + 28;
    c.fillStyle = "#ffffff"; c.fillRect(ax, ay, 84, 84);
    c.fillStyle = CS.ink; c.beginPath();
    c.moveTo(ax + 18, ay + 36); c.lineTo(ax + 44, ay + 36); c.lineTo(ax + 44, ay + 20); c.lineTo(ax + 70, ay + 42); c.lineTo(ax + 44, ay + 64); c.lineTo(ax + 44, ay + 48); c.lineTo(ax + 18, ay + 48); c.closePath(); c.fill();
    // category strip
    c.fillStyle = CS.orange; c.fillRect(x, y, 10, h);
    CS.meta(c, "GALLERY  " + String.fromCharCode(65 + S.index % 5) + (S.index + 1), x + 40, y + 54, { size: 17, col: "#ffffff", a: 0.7, sp: 3 });
    // text
    c.font = U.font(64, "Inter", 700); const longest = Math.max(...pg.words.map(q => c.measureText(q.w).width));
    const size = Math.max(36, Math.min(64, 64 * (w - 70) / longest)), font = q => U.font(size, "Inter", q.emph ? 700 : 600);
    c.font = font({});
    const lines = U.lines(c, pg.words, w - 70, size * 0.26, font);
    const shown = lines.slice(0, 2);
    c.beginPath(); c.rect(x, y + 118, w, h - 118); c.clip();
    shown.forEach((ln, li) => ln.words.forEach(q => {
      const e = U.outQuint(U.inv(q.t0 - 0.08, q.t0 + 0.3, S.lt)); if (e <= 0) return;
      c.globalAlpha = U.clamp(e * 1.5); c.font = font(q); c.fillStyle = "#ffffff";
      c.fillText(q.w, x + 40 + q.x, y + 196 + li * size * 1.08 + (1 - e) * 36);
    }));
    c.restore();
  },
});
