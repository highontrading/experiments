// Blackout: two newspaper clippings above and below his face; the spoken words are already hidden in the article,
// and as he says each one a fat black marker redacts everything around it until only his line is left.
VFX.style({
  id: "plr-blackout", name: "Blackout Poem", bg: "living-room", collection: "poster", family: "inverse",
  fonts: ["Libre Caslon Text", "UnifrakturMaguntia", "Courier Prime"],
  desc: "Two torn newspaper clippings are pasted above and below his face, set in big serif type; his words are already hidden in the article, and as he speaks a fat black marker blacks out everything around each one, pencil boxes the words he keeps and the key word turns tomato, until the page is mostly black with only his line left.",
  use: "Cutting the noise, simplifying, editing down, focus and 'here is what actually matters' lines.",
  needs: [],
  assets: PLR.A("newsprint.jpg", "crumple.jpg", "brush.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const Z = [{ x: 62, y: 262, w: 956, h: 420, top: 70 }, { x: 62, y: 1030, w: 956, h: 520, top: 24 }];
    const FILL = ["the", "council", "said", "on", "tuesday", "that", "weather", "markets", "residents", "local", "after", "a", "report", "plans", "for", "new", "roads", "which", "was", "announced", "late", "by", "officials", "in", "spring", "while", "prices", "rose", "again", "near", "the", "station", "and", "parking", "remains", "under", "review", "as", "of", "Friday"];
    const font = s => U.font(s, "Libre Caslon Text", 400);
    const LAY = P.memo("bo" + P.segKey(S), () => {
      const toks = []; let f = Math.floor(U.hash(S.seed * 1.3) * FILL.length);
      S.words.forEach((w, i) => {
        const nf = i === 0 ? 1 : 1 + Math.floor(U.hash(i * 4.1 + S.seed) * 2.2);
        for (let q = 0; q < nf; q++) toks.push({ t: FILL[f++ % FILL.length], kill: w });
        toks.push({ t: w.w, w });
      });
      const last = S.words[S.words.length - 1];
      toks.push({ t: FILL[f++ % FILL.length], kill: last, tail: true }, { t: FILL[f++ % FILL.length] + ".", kill: last, tail: true });
      const cap = Z.map(z => z), W = 956 - 70;
      for (let s = 112; s >= 40; s -= 2) {
        const lh = s * 1.18, sp = s * 0.28; ms.font = font(s);
        const nA = Math.floor((Z[0].h - Z[0].top - 20) / lh), nB = Math.floor((Z[1].h - Z[1].top - 20) / lh);
        const lines = []; let cur = [], cw = 0;
        toks.forEach(tk => { const ww = ms.measureText(tk.t).width; if (cur.length && cw + sp + ww > W) { lines.push({ items: cur, width: cw }); cur = []; cw = 0; } tk.x = cur.length ? cw + sp : 0; tk.width = ww; cw = tk.x + ww; cur.push(tk); });
        if (cur.length) lines.push({ items: cur, width: cw });
        if (lines.length <= nA + nB) {
          // justify (not the last line of each clipping or the very last line)
          lines.forEach((l, li) => {
            l.zone = li < nA ? 0 : 1; l.row = li < nA ? li : li - nA;
            const lastInZone = li === nA - 1 || li === lines.length - 1;
            if (!lastInZone && l.items.length > 1) { const extra = (W - l.width) / (l.items.length - 1); l.items.forEach((tk, k) => { tk.x += extra * k; }); }
          });
          return { s, lh, lines };
        }
      }
      return null;
    });
    if (!LAY) return;
    const { s, lh, lines } = LAY;
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    const g = U.layer("plr-bo").c;
    g.globalAlpha = a;
    const np = P.img(S, "newsprint.jpg"), cr = P.img(S, "crumple.jpg"), br = P.img(S, "brush.png");
    Z.forEach((z, zi) => {
      if (zi === 1 && !lines.some(l => l.zone === 1)) return;
      g.save(); g.translate(z.x + z.w / 2, z.y + z.h / 2); g.rotate(zi ? 0.012 : -0.016); g.translate(-(z.x + z.w / 2), -(z.y + z.h / 2));
      P.paper(g, z.x, z.y, z.w, z.h, { seed: 70 + zi * 9, tex: np, col: "#ece6d6", sides: "tblr", jag: 6, crumple: cr, crA: 0.35, shadow: [20, 0.5, 9, 3] });
      if (!zi) {
        g.fillStyle = "#1a1714"; g.font = U.font(40, "UnifrakturMaguntia", 400); g.textAlign = "center"; g.fillText("The Sofa Gazette", 540, z.y + 46);
        g.fillRect(z.x + 30, z.y + 58, z.w - 60, 2); g.font = U.font(14, "Courier Prime", 700); g.textAlign = "left"; g.fillText("VOL. XII   EVENING EDITION", z.x + 34, z.y + 76);
        g.textAlign = "right"; g.fillText("PRICE TWO CENTS", z.x + z.w - 34, z.y + 76); g.textAlign = "left";
      } else { g.fillStyle = "#1a1714"; g.font = U.font(14, "Courier Prime", 700); g.fillText("CONTINUED FROM PAGE ONE", z.x + 34, z.y + 22); }
      g.restore();
    });
    // the article text, then marker and pencil
    g.textBaseline = "alphabetic"; g.font = font(s);
    const asc = s * 0.74, dsc = s * 0.22;
    lines.forEach(l => {
      const z = Z[l.zone], by = z.y + z.top + 10 + (l.row + 1) * lh - lh * 0.2, rot = l.zone ? 0.012 : -0.016;
      l.items.forEach((tk, k) => {
        const x = z.x + 35 + tk.x;
        g.save(); g.translate(z.x + z.w / 2, z.y + z.h / 2); g.rotate(rot); g.translate(-(z.x + z.w / 2), -(z.y + z.h / 2));
        if (tk.w) {
          const w = tk.w, kp = U.inv(w.t0 - 0.05, w.t0 + 0.25, S.lt);
          if (w.emph && kp > 0) { g.fillStyle = "#e0472c"; g.globalAlpha = a * U.clamp(kp * 2); g.fillRect(x - 8, by - asc - 6, tk.width + 16, asc + dsc + 12); g.globalAlpha = a; }
          g.fillStyle = w.emph && kp > 0 ? "#fbf3e2" : "#1d1a17"; g.font = font(s); g.fillText(tk.t, x, by);
          if (kp > 0) P.strokes(g, [[[x - 10, by - asc - 9], [x + tk.width + 12, by - asc - 11], [x + tk.width + 10, by + dsc + 9], [x - 12, by + dsc + 10], [x - 9, by - asc - 14]]], kp, { col: "rgba(40,36,32,0.8)", w: 3 });
        } else {
          g.fillStyle = "#2a2622"; g.font = font(s); g.fillText(tk.t, x, by);
          const kw = tk.kill, kt = tk.tail ? kw.t1 + 0.1 : kw.t0 - 0.12, bp = U.inv(kt, kt + 0.22, S.lt);
          if (bp > 0) {
            // marker bar, joined to a neighbouring filler bar on the same line
            const nx = l.items[k + 1], joinR = nx && !nx.w ? (nx.x - tk.x - tk.width) : 10;
            const bw = (tk.width + 10 + joinR) * U.outCubic(bp), bx = x - 10, y0 = by - asc - 10, bh = asc + dsc + 20;
            g.fillStyle = "#121110"; g.beginPath(); g.moveTo(bx + P.j(k * 3 + l.row, 3), y0 + P.j(k + 1, 4));
            for (let q = 1; q <= 6; q++) g.lineTo(bx + bw * q / 6, y0 + P.j(k * 7 + q, 4));
            for (let q = 6; q >= 0; q--) g.lineTo(bx + bw * q / 6 + (q === 6 ? 4 : 0), y0 + bh + P.j(k * 5 + q + 40, 4));
            g.closePath(); g.fill();
            if (br) { g.save(); g.clip(); g.globalAlpha = a * 0.22; g.fillStyle = P.pat(g, br, 0.5, k * 50, l.row * 30); g.globalCompositeOperation = "screen"; g.fillRect(bx, y0, bw + 6, bh); g.restore(); }
          }
        }
        g.restore();
      });
    });
    g.globalAlpha = 1;
    P.relight(g, S, 0.75);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.08);
  },
});
