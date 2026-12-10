// Linocut: a block-print poster pasted on the wall; each spoken word is carved out of the black ink block.
VFX.style({
  id: "plr-linocut", name: "Linocut Print", bg: "living-room", collection: "poster", family: "reveal",
  fonts: ["Ultra", "Courier Prime"],
  desc: "A hand-pulled linocut poster is pasted on the wall behind him: a rough black ink block with gouge marks, and each spoken word is carved out of it in fat slab letters, the key word overprinted in tomato red.",
  use: "Craft, values and slow-made statements; lines that deserve a printmaker's weight.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "wear.png", "speckle.png", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const PX = 80, PY = 300, PW = 920, PH = 860;          // paper sheet (screen coords)
    const BX = PX + 46, BY = PY + 46, BW = PW - 92, BH = PH - 170;
    const L = P.memo("lc" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 6, fill: true, maxW: BW - 80, maxH: BH - 70, maxSize: 190, lh: 1.04, gap: 0.24,
      txt: w => P.bare(w.w).toUpperCase(), font: (s) => U.font(s, "Ultra", 400),
    }));
    const lay = U.layer("plr-lc"); const g = lay.c;
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    P.paper(g, PX, PY, PW, PH, { seed: 77, tex: P.img(S, "paper.jpg"), sides: "", crumple: P.img(S, "crumple.jpg"), crA: 0.4, shadow: [22, 0.5, 10, 3] });
    // ink block with gouges (cached)
    const blk = P.cache("lcblk" + P.segKey(S), BW + 20, BH + 20, q => {
      P.tornPath(q, 10, 10, BW, BH, 5, { jag: 3, step: 12 });
      q.fillStyle = "#1d1915"; q.fill();
      // gouge marks: parallel wavy cuts, denser toward the edges of the block (classic linocut background)
      q.globalCompositeOperation = "destination-out"; q.lineCap = "round";
      for (let y = 22; y < BH; y += 15) {
        let x = 10;
        while (x < BW) {
          const len = 30 + U.hash(x * 0.37 + y * 1.3) * 120, gap = 20 + U.hash(x * 0.11 + y * 0.7) * 90;
          const edge = Math.min(x, BW - x, y, BH - y);
          if (U.hash(x * 0.5 + y * 2.1) < 0.75 - Math.min(0.6, edge / 260)) {
            q.lineWidth = 1.6 + U.hash(x + y) * 2.4; q.beginPath();
            for (let t = 0; t <= 1.001; t += 0.1) { const xx = x + len * t, yy = y + Math.sin((xx + y * 3) * 0.012) * 6 + Math.sin(t * Math.PI) * -2; t ? q.lineTo(xx, yy) : q.moveTo(xx, yy); }
            q.stroke();
          }
          x += len + gap;
        }
      }
      const wr = P.img(S, "wear.png"); if (wr) P.erode(q, wr, 0.35, 1.3, 30, 60);
    });
    g.globalCompositeOperation = "multiply"; g.drawImage(blk, BX - 10, BY - 10); g.globalCompositeOperation = "source-over";
    // carved words
    const paperTex = P.img(S, "paper.jpg"), spk = P.img(S, "speckle.png");
    const top = BY + 40 + (BH - 70 - L.height) / 2;
    let k = 0;
    L.lines.forEach(ln => {
      const lx = BX + BW / 2 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = P.show(w, S.lt, 0.2); if (p <= 0) return;
        ms.font = it.f; const m = ms.measureText(it.t), pad = 16, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const cv = P.cache("lcw" + P.segKey(S) + idx + it.f, m.width + pad * 2, asc + desc + pad * 2, q => {
          q.font = it.f; q.textBaseline = "alphabetic";
          // slightly wobbly carved letters
          let x = pad; [...it.t].forEach((ch, j) => { q.save(); q.translate(x, pad + asc); q.rotate(P.j(idx * 13 + j, 0.025)); q.fillStyle = "#000"; q.fillText(ch, 0, P.j(idx * 7 + j, 2)); q.restore(); x += q.measureText(ch).width; });
          q.globalCompositeOperation = "source-in";
          if (w.emph) { q.fillStyle = "#d9452b"; q.fillRect(0, 0, q.canvas.width, q.canvas.height); }
          else { q.fillStyle = "#efe4cc"; q.fillRect(0, 0, q.canvas.width, q.canvas.height); if (paperTex) { q.globalCompositeOperation = "source-atop"; q.globalAlpha = 0.6; q.fillStyle = P.pat(q, paperTex, 1, -idx * 70, 0); q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalAlpha = 1; } }
          q.globalCompositeOperation = "source-atop"; if (spk) { q.fillStyle = P.pat(q, spk, 1.6, idx * 40, idx * 20); q.globalAlpha = 0.45; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalAlpha = 1; }
          q.globalCompositeOperation = "source-over";
          const wr = P.img(S, "wear.png"); if (w.emph && wr) P.erode(q, wr, 0.5, 0.9, idx * 60, 0);
        });
        const x = lx + it.x - pad, y = top + ln.y - asc - pad;
        // carve reveal: a gouge sweeps across the word
        const e = U.outCubic(p);
        g.save(); g.beginPath(); g.rect(x, y, cv.width * e, cv.height); g.clip();
        if (w.emph) { g.globalCompositeOperation = "source-over"; g.drawImage(cv, x + 3, y + 2); }
        else g.drawImage(cv, x, y);
        g.restore();
      });
    });
    // footer: printed edition note in pencil
    g.globalAlpha = a * 0.75; g.fillStyle = "#4a4038"; g.font = U.font(22, "Courier Prime", 400, "italic");
    g.fillText("3/25", PX + 50, PY + PH - 50); g.textAlign = "right"; g.fillText("block print, living room", PX + PW - 50, PY + PH - 50); g.textAlign = "left";
    g.globalAlpha = 1;
    P.tape(g, PX + 40, PY + 10, 120, 38, -0.7, { seed: 4 }); P.tape(g, PX + PW - 40, PY + 10, 120, 38, 0.7, { seed: 8 });
    P.relight(g, S, 0.9);
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.08);
  },
});
