// Ransom Note: every letter cut from a different magazine, glued in crooked on paper chips.
VFX.style({
  id: "prr-ransom-note", name: "Ransom Note", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Anton", "Bodoni Moda", "Archivo Black", "Alfa Slab One", "Abril Fatface", "Special Elite", "Rubik Mono One", "Bebas Neue"],
  desc: "Each word is spelled out in letters cut from different magazines and newspapers, every chip its own font, paper and colour, glued slightly crooked with a shadow as it is spoken.",
  use: "Mischievous teasers, secrets and confessions; anything with a cheeky, collage-zine edge.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const FONTS = [["Anton", 400, "normal", 1.0], ["Bodoni Moda", 900, "italic", 0.95], ["Archivo Black", 400, "normal", 0.85], ["Alfa Slab One", 400, "normal", 0.82],
      ["Abril Fatface", 400, "normal", 0.95], ["Special Elite", 400, "normal", 0.95], ["Rubik Mono One", 400, "normal", 0.72], ["Bebas Neue", 400, "normal", 1.1]];
    const PAPERS = [["#f3ead8", "#141012"], ["#141012", "#f3ead8"], ["#e2f43a", "#141012"], ["#2448d8", "#f7efdf"], ["#ec4a2c", "#f7efdf"], ["#d9d4c7", "#141012"], ["#f7efdf", "#c8161d"]];
    const words = S.words.map(w => ({ ...w, w: w.w }));
    const layout = size => {
      const chips = [];
      words.forEach(w => {
        let x = 0; const cs = [];
        [...w.w].forEach((ch, j) => {
          const h = U.hash(w.i * 31.7 + j * 7.3 + S.seed * 3);
          const f = FONTS[Math.floor(h * FONTS.length)], pp = PAPERS[Math.floor(U.hash(h * 91 + 3) * PAPERS.length)];
          const s = size * f[3] * (0.9 + U.hash(h * 13) * 0.25);
          const up = U.hash(h * 5) > 0.45 ? ch.toUpperCase() : ch.toLowerCase();
          c.font = U.font(s, f[0], f[1], f[2]);
          const m = c.measureText(up), cw = m.width + size * 0.18;
          cs.push({ ch: up, f, pp, s, x, cw, r: (U.hash(h * 17) - 0.5) * 0.22, dy: (U.hash(h * 23) - 0.5) * size * 0.16, j });
          x += cw - size * 0.02;
        });
        chips.push({ w, cs, width: x });
      });
      // wrap
      const lines = []; let cur = [], cw = 0; const gap = size * 0.32;
      chips.forEach(ch => { if (cur.length && cw + gap + ch.width > 950) { lines.push({ ws: cur, width: cw }); cur = []; cw = 0; } ch.x = cur.length ? cw + gap : 0; cw = ch.x + ch.width; cur.push(ch); });
      if (cur.length) lines.push({ ws: cur, width: cw });
      return lines;
    };
    let size = 120, lines;
    for (;;) { lines = layout(size); if (lines.length * size * 1.35 <= 560 || size < 50) break; size -= 6; }
    const lh = size * 1.35, top = Math.max(S.head.y1 + 260, 1460 - lines.length * lh) + size * 0.5;
    lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2;
      ln.ws.forEach(ch => {
        if (!PRR.on(ch.w, lt)) return;
        ch.cs.forEach(l => {
          const k = U.inv(ch.w.t0 - 0.03 + l.j * 0.03, ch.w.t0 + 0.06 + l.j * 0.03, lt);
          if (k <= 0) return;
          const cx = x0 + ch.x + l.x + l.cw / 2, cy = top + li * lh + l.dy;
          c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(l.r); const sc = 1 + 0.3 * (1 - U.outBack(k)); c.scale(sc, sc);
          c.font = U.font(l.s, l.f[0], l.f[1], l.f[2]);
          const m = c.measureText(l.ch), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
          const pad = size * 0.1, yb = (a - d) / 2;
          c.shadowColor = "rgba(10,0,2,0.45)"; c.shadowBlur = 8; c.shadowOffsetY = 5; c.shadowOffsetX = 3;
          PRR.tornPath(c, -l.cw / 2, yb - a - pad, l.cw, a + d + pad * 2, l.j + ch.w.i * 9, 2, 7);
          c.fillStyle = l.pp[0]; c.fill(); c.shadowColor = "transparent";
          c.fillStyle = l.pp[1]; c.textAlign = "center"; c.fillText(l.ch, 0, yb);
          c.restore();
        });
      });
    });
    PRR.grain(c, S, 0.22);
  },
});
