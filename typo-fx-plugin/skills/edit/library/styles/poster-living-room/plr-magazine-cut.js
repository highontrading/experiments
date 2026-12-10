// Magazine Cut: whole words cut out of glossy magazines, printed in halftone with misregistered colour, glued above and below his face.
VFX.style({
  id: "plr-magazine-cut", name: "Magazine Cut", bg: "living-room", collection: "poster", family: "emphasis",
  fonts: ["Abril Fatface", "Anton", "Bowlby One"],
  desc: "Every spoken word is a big cut-out from a glossy magazine, printed in coarse halftone dots with a slipped colour plate and a rough white scissor border, glued on above and below his face; the key word is cut from a photo of the room.",
  use: "Fashion, culture and opinion lines; anything that should feel like a zine collage cover.",
  needs: [],
  assets: PLR.A("grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const FN = [(s) => U.font(s, "Abril Fatface", 400), (s) => U.font(s, "Anton", 400), (s) => U.font(s, "Bowlby One", 400)];
    const INK = [["#e2412a", "#2a64c4"], ["#1d1a1a", "#e8b13a"], ["#2a64c4", "#ef8fa8"], ["#e8b13a", "#e2412a"], ["#1d1a1a", "#e2412a"]];
    const L = P.memo("mc" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 6, fill: true, maxW: 900, maxH: 860, maxSize: 210, lh: 1.04, gap: 0.24,
      txt: w => P.bare(w.w).toUpperCase(), font: (s, w) => FN[w.i % 3](s),
    }));
    let y = 330, k = 0;
    L.lines.forEach((ln, li) => {
      y += ln.s * 1.04;
      y = P.skipHead(S, y, ln.s * 1.04, 690, 990);
      const lx = 540 - ln.width / 2 + P.j(li * 5 + S.seed, 25);
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = P.show(w, S.lt, 0.2); if (p <= 0) return;
        ms.font = it.f; const m = ms.measureText(it.t), pad = 26, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const ink = INK[(idx + S.seed) % INK.length];
        const cv = P.cache("mcw" + P.segKey(S) + idx + it.f + (w.emph ? "e" : ""), m.width + pad * 2, asc + desc + pad * 2, q => {
          const W = q.canvas.width, H = q.canvas.height, bx = pad, by = pad + asc;
          q.font = it.f; q.textBaseline = "alphabetic"; q.lineJoin = "round";
          // white scissor border (rough)
          q.fillStyle = "#fbf8f0"; q.strokeStyle = "#fbf8f0"; q.lineWidth = 22; q.strokeText(it.t, bx, by);
          for (let j = 0; j < 7; j++) { q.lineWidth = 18 + U.hash(j + idx) * 8; q.strokeText(it.t, bx + P.j(j * 3 + idx, 3), by + P.j(j * 5 + idx, 3)); }
          // halftone fill: dots clipped to the letters, two plates slightly off register
          const T = document.createElement("canvas"); T.width = W; T.height = H; const t = T.getContext("2d");
          const plate = (col, ox, oy, ang, rmax) => {
            t.save(); t.translate(W / 2, H / 2); t.rotate(ang); t.fillStyle = col;
            for (let yy = -H; yy < H; yy += 9) for (let xx = -W; xx < W; xx += 9) { const r = rmax * (0.75 + 0.25 * Math.sin((xx + yy) * 0.02 + idx)); t.beginPath(); t.arc(xx + ox, yy + oy, r, 0, 7); t.fill(); }
            t.restore();
          };
          if (w.emph) { t.filter = "brightness(0.75) contrast(1.4) saturate(1.3)"; t.drawImage(S.footage, 120 + U.hash(idx) * 300, 300 + U.hash(idx + 1) * 400, W * 1.2, H * 1.2, 0, 0, W, H); t.filter = "none"; t.globalCompositeOperation = "multiply"; t.fillStyle = "#e2412a"; t.fillRect(0, 0, W, H); t.globalCompositeOperation = "source-over"; }
          else { t.fillStyle = ink[0]; t.globalAlpha = 0.25; t.fillRect(0, 0, W, H); t.globalAlpha = 1; plate(ink[0], 0, 0, 0.26, 4.6); t.globalCompositeOperation = "multiply"; t.globalAlpha = 0.55; plate(ink[1], 3, 2, 1.1, 2.6); t.globalAlpha = 1; t.globalCompositeOperation = "source-over"; }
          t.globalCompositeOperation = "destination-in"; t.font = it.f; t.textBaseline = "alphabetic"; t.fillText(it.t, bx, by);
          q.drawImage(T, 0, 0);
          // misregistered key plate outline
          q.globalAlpha = 0.35; q.strokeStyle = ink[1]; q.lineWidth = 2; q.strokeText(it.t, bx + 4, by + 3); q.globalAlpha = 1;
        });
        const e = U.outBack(p, 2.4), rot = P.j(idx * 3.3 + S.seed, 0.06);
        const cx = lx + it.x + it.width / 2, cy = y - asc / 2 + desc / 2;
        c.save(); c.globalAlpha = out * U.clamp(p * 3); c.translate(cx, cy); c.rotate(rot + (1 - e) * 0.15); c.scale(1.2 - 0.2 * e, 1.2 - 0.2 * e);
        P.shadow(c, 14, 0.5, 7, 3); c.drawImage(cv, -cv.width / 2, -(pad + asc) + asc / 2 - desc / 2 + (asc + desc) / 2 - (asc + desc) / 2); P.noShadow(c);
        c.restore();
      });
    });
    P.grain(c, S, 0.08);
  },
});
