// Construction Paper: bulletin-board letters scissor-cut from coloured construction paper, pinned one by one onto the wall behind him.
VFX.style({
  id: "plr-paper-letters", name: "Construction Paper", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Rubik Mono One"],
  desc: "Chunky bulletin-board letters scissor-cut from coloured construction paper are pinned to the wall behind him one letter at a time, each slightly crooked, lifting off the wall with a soft shadow and a push pin.",
  use: "Classroom, teaching, back-to-basics and friendly explainer lines.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const COLS = ["#e0472c", "#f0b43a", "#4d93d6", "#6fa65a", "#ee8fb0", "#f07a2e", "#8a62c9"];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("pl" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 5, fill: true, maxW: 930, maxH: 640, maxSize: 170, lh: 1.12, gap: 0.42,
      txt: w => P.bare(w.w).toUpperCase(), font: (s) => U.font(s, "Rubik Mono One", 400), ls: (s) => s * 0.08,
    }));
    const g = U.layer("plr-pl").c;
    const pt = P.img(S, "paper.jpg");
    const top = 330;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++, t = it.t, n = t.length;
        const d = Math.max(0.16, Math.min(0.34, w.t1 - w.t0));
        g.font = it.f; g.letterSpacing = "0px";
        let x = lx + it.x;
        [...t].forEach((ch, j) => {
          const cw = g.measureText(ch).width;
          const t0 = w.t0 - 0.05 + d * j / n, p = U.inv(t0, t0 + 0.12, S.lt);
          const h = idx * 31 + j * 7 + S.seed;
          if (p > 0) {
            const col = w.emph ? "#e0472c" : COLS[(idx * 3 + j + S.seed) % COLS.length];
            const key = "plc" + ch + col + Math.round(ln.s);
            const m = ms; ms.font = it.f; const mm = ms.measureText(ch), asc = mm.actualBoundingBoxAscent, desc = mm.actualBoundingBoxDescent, pad = 14;
            const cv = P.cache(key, cw + pad * 2, asc + desc + pad * 2, q => {
              q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = col; q.strokeStyle = col; q.lineJoin = "miter"; q.lineWidth = ln.s * 0.035;
              q.fillText(ch, pad, pad + asc); q.strokeText(ch, pad, pad + asc);
              q.globalCompositeOperation = "source-atop";
              if (pt) { q.globalAlpha = 0.4; q.fillStyle = P.pat(q, pt, 0.5, U.hash(ch.charCodeAt(0)) * 300); q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalAlpha = 1; }
              q.globalCompositeOperation = "source-atop";
              const gr = q.createLinearGradient(0, 0, q.canvas.width, q.canvas.height); gr.addColorStop(0, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); q.fillStyle = gr; q.fillRect(0, 0, q.canvas.width, q.canvas.height);
            });
            const e = U.outBack(p, 2), rot = P.j(h, 0.09), dy = P.j(h + 2, ln.s * 0.05);
            const cx = x + cw / 2, cy = top + ln.y - asc / 2 + dy;
            g.save(); g.translate(cx, cy - (1 - e) * 24); g.rotate(rot); g.scale(1.1 - 0.1 * e, 1.1 - 0.1 * e); g.globalAlpha = U.clamp(p * 3);
            P.shadow(g, 10, 0.5, 7, 5); g.drawImage(cv, -cv.width / 2, -(pad + asc / 2)); P.noShadow(g);
            g.restore();
            if (p > 0.6) P.pin(g, cx + P.j(h + 4, cw * 0.15), cy - asc * 0.32, 8, ["#f2f0ea", "#d63a28", "#2f6fd0"][h % 3]);
          }
          x += cw + it.ls;
        });
      });
    });
    P.relight(g, S, 0.8);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
