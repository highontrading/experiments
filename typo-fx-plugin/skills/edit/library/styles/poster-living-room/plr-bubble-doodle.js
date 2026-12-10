// Bubble Doodle: notebook-margin bubble letters drawn big on the wall behind him, inked outline first, then coloured in with highlighter.
VFX.style({
  id: "plr-bubble-doodle", name: "Bubble Doodle", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Bagel Fat One"],
  desc: "Fat notebook-margin bubble letters are doodled on the wall behind him: each word is inked as a black marker outline, then coloured in with streaky highlighter, with a hatched 3D shadow, shine marks and little sparkles on the key word.",
  use: "School, study, fun facts, teen energy and playful 'doodle it out' lines.",
  needs: ["cut"],
  assets: PLR.A("tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const HL = ["#f6f05a", "#ff8fc7", "#7ef0a0", "#7cc8ff", "#ffb35a"];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("bd" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 5, fill: true, maxW: 900, maxH: 560, maxSize: 200, lh: 1.02, gap: 0.2,
      txt: w => P.bare(w.w).toLowerCase(), font: (s) => U.font(s, "Bagel Fat One", 400),
    }));
    const g = U.layer("plr-bd").c;
    const top = 330;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.25, Math.min(0.45, w.t1 - w.t0));
        const p1 = U.inv(w.t0 - 0.05, w.t0 + d * 0.6, S.lt); if (p1 <= 0) return;
        const p2 = U.inv(w.t0 + d * 0.3, w.t0 + d + 0.15, S.lt);
        const hl = w.emph ? "#ff8fc7" : HL[(idx + S.seed) % HL.length];
        ms.font = it.f; const m = ms.measureText(it.t), pad = 30, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const key = "bd" + P.segKey(S) + idx + it.f;
        const lw = Math.max(4, ln.s * 0.045);
        const fill = P.cache(key + "f", m.width + pad * 2, asc + desc + pad * 2, q => {
          const W = q.canvas.width, H = q.canvas.height;
          // hatched 3D shadow (offset down-right)
          q.save(); q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = "#000"; q.fillText(it.t, pad + lw * 2.2, pad + asc + lw * 2.2);
          q.globalCompositeOperation = "source-in"; q.strokeStyle = "#1b1714"; q.lineWidth = 2.5; for (let x = -H; x < W; x += 7) { q.beginPath(); q.moveTo(x, H); q.lineTo(x + H, 0); q.stroke(); } q.restore();
          // highlighter fill: streaky horizontal passes
          const T = document.createElement("canvas"); T.width = W; T.height = H; const t = T.getContext("2d");
          t.globalAlpha = 0.85; t.fillStyle = hl; for (let y = 0; y < H; y += 14) t.fillRect(0, y + P.j(y + idx, 2), W, 16);
          t.globalAlpha = 0.25; t.fillStyle = "#000"; for (let y = 0; y < H; y += 14) t.fillRect(0, y + 12, W, 2);
          t.globalAlpha = 1; t.globalCompositeOperation = "destination-in"; t.font = it.f; t.textBaseline = "alphabetic"; t.fillText(it.t, pad, pad + asc);
          q.globalCompositeOperation = "destination-out"; q.font = it.f; q.textBaseline = "alphabetic"; q.fillText(it.t, pad, pad + asc); q.globalCompositeOperation = "source-over";
          q.drawImage(T, 0, 0);
          // shine marks
          q.strokeStyle = "rgba(255,255,255,0.9)"; q.lineWidth = lw * 0.9; q.lineCap = "round";
          q.font = it.f; let x = pad; [...it.t].forEach((ch, j) => { const cw = q.measureText(ch).width; if (j % 2 === 0) { q.beginPath(); q.moveTo(x + cw * 0.22, pad + asc * 0.3); q.lineTo(x + cw * 0.22, pad + asc * 0.5); q.stroke(); } x += cw; });
        });
        const outline = P.cache(key + "o", m.width + pad * 2, asc + desc + pad * 2, q => {
          q.font = it.f; q.textBaseline = "alphabetic"; q.lineJoin = "round"; q.strokeStyle = "#17130f"; q.lineWidth = lw; q.strokeText(it.t, pad, pad + asc);
          q.lineWidth = lw * 0.5; q.globalAlpha = 0.5; q.strokeText(it.t, pad + 1.5, pad + asc + 1); q.globalAlpha = 1;
        });
        const x = lx + it.x - pad, y = top + ln.y - asc - pad, rot = P.j(idx * 1.7 + S.seed, 0.035);
        g.save(); g.translate(x + fill.width / 2, y + fill.height / 2); g.rotate(rot); g.translate(-fill.width / 2, -fill.height / 2);
        if (p2 > 0) { g.save(); g.beginPath(); g.rect(0, 0, fill.width * U.outCubic(p2), fill.height); g.clip(); g.drawImage(fill, 0, 0); g.restore(); }
        g.save(); g.beginPath(); g.rect(0, 0, fill.width * U.outCubic(p1), fill.height); g.clip(); g.drawImage(outline, 0, 0); g.restore();
        g.restore();
        if (w.emph && p2 >= 1) { const sp = U.inv(w.t0 + d + 0.15, w.t0 + d + 0.6, S.lt); P.strokes(g, P.shSpark(x + fill.width - 10, y + 20, 22, idx), sp, { col: "#17130f", w: 5 }); P.strokes(g, P.shSpark(x + 10, y + fill.height - 20, 16, idx + 3), sp, { col: "#17130f", w: 4 }); }
      });
    });
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(g, tt, 0.15, 0.8);
    P.relight(g, S, 0.6);
    c.save(); c.globalAlpha = out; c.drawImage(g.canvas, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
