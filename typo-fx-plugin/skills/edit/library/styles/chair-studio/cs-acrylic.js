// Acrylic sign: a clear acrylic panel on four steel standoffs; printed words cast real shadows on the wall behind.
VFX.style({
  id: "cs-acrylic", name: "Acrylic Sign", bg: "chair-studio", family: "material",
  fonts: ["Instrument Sans", "IBM Plex Mono"],
  desc: "A clear acrylic panel floats off the wall on brushed-steel standoffs; graphite words printed on it cast soft offset shadows onto the backdrop.",
  use: "Studio, office, retail and brand content: signage that feels physical and expensive.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 4, 18), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const x = 74, y = 430, w = Math.min(560, edge(y, y + 330) - 40 - x), h = 330;
    const a = U.outCubic(U.inv(0, 0.45, S.lt)) * ex;
    const lift = (1 - a) * 30;
    c.font = U.font(66, "Instrument Sans", 700); const longest = Math.max(...pg.words.map(q => c.measureText(q.w).width));
    const size = Math.max(36, Math.min(66, 66 * (w - 90) / longest)), font = q => U.font(size, "Instrument Sans", q.emph ? 700 : 600);
    c.font = font({}); const lines = U.lines(c, pg.words, w - 90, size * 0.26, font).slice(0, 3);
    const ty = y + 120 + (3 - lines.length) * size * 0.5;
    const drawText = (dx, dy, col, alpha) => lines.forEach((ln, li) => ln.words.forEach(q => {
      const e = U.outCubic(U.inv(q.t0 - 0.08, q.t0 + 0.25, S.lt)); if (e <= 0) return;
      c.globalAlpha = alpha * e; c.font = font(q); c.fillStyle = col;
      c.fillText(q.w, x + 45 + q.x + dx, ty + li * size * 1.1 + dy);
    }));
    c.save(); c.textBaseline = "alphabetic";
    // panel shadow on wall
    c.save(); c.globalAlpha = a * 0.5; c.shadowColor = "rgba(30,45,60,0.35)"; c.shadowBlur = 28; c.shadowOffsetX = 18 + 3000; c.shadowOffsetY = 26;
    c.fillStyle = "#000"; c.fillRect(x - 3000, y, w, h); c.restore();
    // text shadows on wall: drawn once into a small layer, blurred once
    const TL = U.layer("cs-acr", 1080, 420), tc = TL.c; const oy = y - 20;
    tc.textBaseline = "alphabetic";
    lines.forEach((ln, li) => ln.words.forEach(q => { const e = U.outCubic(U.inv(q.t0 - 0.08, q.t0 + 0.25, S.lt)); if (e <= 0) return;
      tc.globalAlpha = e; tc.font = font(q); tc.fillStyle = "rgba(25,35,45,0.30)"; tc.fillText(q.w, x + 45 + q.x, ty + li * size * 1.1 - oy); }));
    c.globalAlpha = a; c.filter = "blur(5px)"; c.drawImage(TL.cv, 10, oy + 15); c.filter = "none";
    // panel body
    c.globalAlpha = a; c.translate(0, -lift);
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "rgba(255,255,255,0.42)"); g.addColorStop(0.45, "rgba(255,255,255,0.16)"); g.addColorStop(1, "rgba(255,255,255,0.28)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.fillStyle = "rgba(120,160,170,0.35)"; c.fillRect(x, y + h - 3, w, 3);   // green-ish acrylic edge
    // standoffs
    [[x + 26, y + 26], [x + w - 26, y + 26], [x + 26, y + h - 26], [x + w - 26, y + h - 26]].forEach(([sx, sy]) => {
      const rg = c.createRadialGradient(sx - 4, sy - 4, 1, sx, sy, 13); rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.5, "#b9c0c6"); rg.addColorStop(1, "#6b747c");
      c.fillStyle = rg; c.beginPath(); c.arc(sx, sy, 12, 0, Math.PI * 2); c.fill();
    });
    drawText(0, 0, CS.ink, a);
    CS.meta(c, "ROOM " + (101 + S.index), x + 45, y + 70, { size: 15, a: 0.6 * a, sp: 3 });
    c.restore();
  },
});
