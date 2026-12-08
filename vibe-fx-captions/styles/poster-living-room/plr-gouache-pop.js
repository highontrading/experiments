// Gouache Pop: fat letters painted in flat matte gouache bounce in one by one above and below his head,
// each with pooled edges, dry-brush streaks and a misregistered ink outline like a hand-painted kids' book poster.
VFX.style({
  id: "plr-gouache-pop", name: "Gouache Pop", bg: "living-room", collection: "poster", family: "kinetic",
  fonts: ["Lilita One", "Courier Prime"],
  desc: "Chunky letters painted in flat matte gouache (tomato, mustard, sage, sky, blush) bounce into place one by one with squash and stretch, framing his face above and below; every letter shows dry-brush streaks, pooled pigment at the edges and a slightly off-register ink outline, and the key word sits on a hand-painted mustard swash.",
  use: "Playful tips, kids and family, food, creativity and upbeat 'you can do this' lines.",
  needs: [],
  assets: PLR.A("brush.png", "tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const COLS = ["#e4572e", "#f2b134", "#86ad86", "#6aa6d8", "#ef9fae", "#f4ead3"];
    const DARK = { "#e4572e": "#a7341a", "#f2b134": "#c27d12", "#86ad86": "#55805a", "#6aa6d8": "#3b72a8", "#ef9fae": "#c8687b", "#f4ead3": "#c9b893" };
    const ms = U.layer("plr-measure", 8, 8).c;
    const font = s => U.font(s, "Lilita One", 400);
    const L = P.memo("gp" + P.segKey(S), () => P.flow(ms, S.words, { maxW: 920, maxH: 860, size: 210, min: 70, font: s => font(s), lh: 1.02, gap: 0.22, txt: w => P.bare(w.w).toUpperCase(), ls: s => s * 0.02 }));
    const s = L.s, lh = L.lh;
    // baselines: start high on the wall, jump past his face
    const [, y0] = S.map(540, 284);
    let y = y0;
    const ys = L.lines.map(() => { y += lh; y = P.skipHead(S, y, lh, 690, 1030); return y; });
    const br = P.img(S, "brush.png"), tooth = P.img(S, "tooth.png");
    const g = U.layer("plr-gp").c;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2, by = ys[li];
      ln.items.forEach(it => {
        const w = it.w, idx = k++, t = it.t, n = t.length;
        g.font = it.f; ms.font = it.f;
        // painted swash under the key word
        if (w.emph) {
          const sp = U.inv(w.t0 - 0.1, w.t0 + 0.25, S.lt);
          if (sp > 0) {
            const sw = it.width + s * 0.5, sx = lx + it.x - s * 0.25;
            const cv = P.cache("gpsw" + P.segKey(S) + idx, sw, s * 0.6, q => {
              q.fillStyle = "#f2b134"; q.beginPath(); q.moveTo(0, s * 0.3);
              for (let x = 0; x <= sw; x += 12) q.lineTo(x, s * 0.12 + Math.sin(x * 0.02) * s * 0.06 + P.j(x, 4));
              for (let x = sw; x >= 0; x -= 12) q.lineTo(x, s * 0.5 + Math.sin(x * 0.017 + 1) * s * 0.05 + P.j(x + 9, 5));
              q.closePath(); q.fill();
              if (br) { q.globalCompositeOperation = "destination-out"; q.globalAlpha = 0.55; q.fillStyle = P.pat(q, br, 0.6, idx * 40); q.fillRect(0, 0, sw, s * 0.6); }
            });
            g.save(); g.beginPath(); g.rect(sx, by - s, sw * U.outCubic(sp), s * 2); g.clip(); g.drawImage(cv, sx, by - s * 0.42); g.restore();
          }
        }
        const d = Math.max(0.18, Math.min(0.4, w.t1 - w.t0));
        let x = lx + it.x;
        [...t].forEach((ch, j) => {
          const cw = ms.measureText(ch).width;
          const h = idx * 17 + j * 5 + S.seed;
          const t0 = w.t0 - 0.06 + d * j / n, p = U.inv(t0, t0 + 0.42, S.lt);
          if (p > 0) {
            const col = w.emph ? "#e4572e" : COLS[(idx * 2 + j * 3 + S.seed) % 5], dk = DARK[col];
            const mm = ms.measureText(ch), asc = mm.actualBoundingBoxAscent, desc = Math.max(0, mm.actualBoundingBoxDescent), pad = Math.ceil(s * 0.12);
            const cv = P.cache("gpl" + ch + col + Math.round(s) + (h % 3), cw + pad * 2, asc + desc + pad * 2, q => {
              q.font = it.f; q.textBaseline = "alphabetic"; q.fillStyle = col; q.fillText(ch, pad, pad + asc);
              q.globalCompositeOperation = "source-atop";
              // pigment pools at the edges
              q.strokeStyle = dk; q.globalAlpha = 0.55; q.lineWidth = s * 0.07; q.filter = `blur(${Math.max(1, s * 0.012)}px)`; q.strokeText(ch, pad, pad + asc); q.filter = "none";
              // dry-brush streaks
              if (br) { q.globalAlpha = 0.28; q.fillStyle = P.pat(q, br, 0.5, (h % 3) * 130, 0, 90); q.fillRect(0, 0, q.canvas.width, q.canvas.height); }
              q.globalAlpha = 0.18; q.fillStyle = "#fffaf0"; q.fillRect(0, 0, q.canvas.width, (pad + asc) * 0.35);
              q.globalAlpha = 1; q.globalCompositeOperation = "source-over";
              if (tooth) P.erode(q, tooth, 0.3, 0.5, h * 13, h * 7);
            });
            // bounce: drop, squash on landing, stretch back
            const e = U.inv(0, 0.45, p), land = U.inv(0.45, 1, p);
            const dy = -(1 - U.outCubic(e)) * s * 0.9;
            const sq = p < 0.45 ? 1 + 0.12 * e : 1 + Math.sin(land * Math.PI * 2) * 0.16 * (1 - land);
            const bob = Math.sin(S.t * 2.2 + idx + j * 0.6) * s * 0.012;
            const rot = P.j(h, 0.07);
            g.save(); g.translate(x + cw / 2, by + dy + bob); g.rotate(rot); g.scale(1 / Math.sqrt(sq), sq);
            g.globalAlpha = U.clamp(e * 4);
            g.drawImage(cv, -cw / 2 - pad, -asc - pad);
            // off-register ink outline
            g.font = it.f; g.lineJoin = "round"; g.strokeStyle = "rgba(28,22,18,0.85)"; g.lineWidth = Math.max(2, s * 0.022);
            g.strokeText(ch, -cw / 2 + s * 0.028, s * 0.02);
            g.restore();
          }
          x += cw + it.ls;
        });
      });
    });
    // gouache splatter dots around the key word moment
    const ew = S.words.find(w => w.emph) || S.words[S.words.length - 1];
    const spp = U.inv(ew.t0, ew.t0 + 0.2, S.lt);
    if (spp > 0) for (let q = 0; q < 14; q++) {
      const ang = U.hash(q * 3.1 + S.seed) * 6.28, rr = 380 + U.hash(q * 1.7) * 140;
      const [px, py] = [540 + Math.cos(ang) * rr * 1.1, (ys[0] || 600) + 120 + Math.sin(ang) * rr * 0.45];
      if (py > 690 && py < 1030) continue;
      g.fillStyle = COLS[q % 5]; g.globalAlpha = 0.9 * spp; g.beginPath(); g.arc(px, py, 5 + U.hash(q * 9.9) * 11, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    P.relight(g, S, 0.6);
    c.save(); c.globalAlpha = out; P.shadow(c, 14, 0.35, 6, 2); c.drawImage(g.canvas, 0, 0); P.noShadow(c); c.restore();
    P.grain(c, S, 0.06);
  },
});
