// Stitch Banner: a huge linen banner hangs on the wall behind him and the line is cross-stitched onto it, cell by cell.
VFX.style({
  id: "plr-stitch-banner", name: "Stitch Banner", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Press Start 2P"],
  desc: "A wall-sized linen banner on a wooden dowel hangs behind him, and every spoken word is cross-stitched onto it in chunky pixel letters, the stitches sweeping in column by column in red and navy thread.",
  use: "Homely wisdom, slow-living, craft and 'made by hand' lines; anything that should feel patient and lovingly made.",
  needs: ["cut"],
  assets: PLR.A("linen.jpg", "wood.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    // banner in raw scene coords
    const BX = 70, BY = 250, BW = 940, BH = 900, IN = 46;
    let [ox, oy] = S.map(0, 0), z = S.zoom;
    if (z > 1.02) { ox = 0; oy = 0; z = 1; }   // punch-in: keep the banner whole instead of scaling it off the frame
    // the stitched block stays above his head (in banner space)
    const avail = Math.max(260, Math.min(BH - IN * 2 - 40, (S.head.y0 - oy) / z + 30 - BY - IN - 20));
    const lay = P.memo("sb" + P.segKey(S), () => {
      const words = S.words.map(w => w.w.toUpperCase());
      for (let cell = 16; cell >= 7; cell--) {
        const cols = Math.floor((BW - IN * 2) / (cell * 8));
        const lines = []; let cur = [], len = 0;
        words.forEach((t, i) => { const n = t.length; if (cur.length && len + 1 + n > cols) { lines.push({ ws: cur, len }); cur = []; len = 0; } cur.push(i); len += (cur.length > 1 ? 1 : 0) + n; });
        if (cur.length) lines.push({ ws: cur, len });
        if (Math.max(...lines.map(l => l.len)) <= cols && lines.length * 10 * cell <= avail) return { cell, cols, lines };
      }
      return null;
    });
    if (!lay) return;
    const cell = lay.cell;
    const g = U.layer("plr-sb").c;
    g.setTransform(z, 0, 0, z, ox, oy);
    // banner (cached): linen, aida holes, hem stitch, dowel
    const ban = P.cache("sbban" + cell, BW + 40, BH + 80, q => {
      q.translate(20, 50);
      P.shadow(q, 26, 0.5, 14, 4);
      q.beginPath(); q.moveTo(0, 0); q.lineTo(BW, 0); q.lineTo(BW, BH - 40); q.lineTo(BW / 2, BH); q.lineTo(0, BH - 40); q.closePath();
      q.fillStyle = "#e6dac0"; q.fill(); P.noShadow(q);
      q.save(); q.clip();
      const lin = P.img(S, "linen.jpg"); if (lin) { q.globalCompositeOperation = "multiply"; q.fillStyle = P.pat(q, lin, 0.9); q.fillRect(0, 0, BW, BH); q.globalCompositeOperation = "source-over"; }
      q.fillStyle = "rgba(90,70,40,0.18)";
      for (let y = IN; y < BH - IN; y += cell) for (let x = IN; x < BW - IN; x += cell) q.fillRect(x - 1, y - 1, 2, 2);
      const gr = q.createLinearGradient(0, 0, BW, 0); gr.addColorStop(0, "rgba(60,40,20,0.18)"); gr.addColorStop(0.2, "rgba(0,0,0,0)"); gr.addColorStop(0.8, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(60,40,20,0.22)");
      q.fillStyle = gr; q.fillRect(0, 0, BW, BH);
      // soft folds
      for (let k = 1; k < 5; k++) { const fx = BW * k / 5 + P.j(k, 30); const fg = q.createLinearGradient(fx - 40, 0, fx + 40, 0); fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(0.5, "rgba(60,40,20,0.10)"); fg.addColorStop(0.55, "rgba(255,250,235,0.10)"); fg.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = fg; q.fillRect(fx - 40, 0, 80, BH); }
      q.restore();
      // running-stitch hem
      q.strokeStyle = "#b8432c"; q.lineWidth = 4; q.setLineDash([14, 10]);
      q.beginPath(); q.moveTo(18, 18); q.lineTo(BW - 18, 18); q.lineTo(BW - 18, BH - 50); q.lineTo(BW / 2, BH - 16); q.lineTo(18, BH - 50); q.closePath(); q.stroke(); q.setLineDash([]);
      // dowel + twine
      q.strokeStyle = "rgba(70,50,30,0.85)"; q.lineWidth = 3; q.beginPath(); q.moveTo(-6, -8); q.lineTo(BW / 2, -46); q.lineTo(BW + 6, -8); q.stroke();
      P.shadow(q, 10, 0.5, 6);
      const wd = P.img(S, "wood.jpg"); q.fillStyle = wd ? P.pat(q, wd, 0.5) : "#a9784a"; U.rr(q, -16, -14, BW + 32, 24, 12); q.fill(); P.noShadow(q);
      const dg = q.createLinearGradient(0, -14, 0, 10); dg.addColorStop(0, "rgba(255,240,210,0.35)"); dg.addColorStop(1, "rgba(40,20,5,0.35)"); q.fillStyle = dg; U.rr(q, -16, -14, BW + 32, 24, 12); q.fill();
    });
    const ba = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = out * ba;
    g.drawImage(ban, BX - 20, BY - 50 - (1 - ba) * 40);
    // stitched words (cached per word), revealed column by column
    const tw = U.layer("plr-sb-m", 400, 16).c;
    const totalH = lay.lines.length * 10 * cell;
    const y0 = BY + IN + 20 + Math.max(0, (avail - 40 - totalH) * 0.4);
    lay.lines.forEach((ln, li) => {
      const lw = ln.len * 8 * cell;
      let x = BX + (BW - lw) / 2;
      x = BX + IN + Math.round((x - BX - IN) / cell) * cell;
      const y = y0 + li * 10 * cell;
      ln.ws.forEach(wi => {
        const w = S.words[wi], t = w.w.toUpperCase();
        const thread = w.emph ? "#c4362a" : (li % 2 ? "#24426e" : "#2c2a3a");
        const cv = P.cache("sbw" + P.segKey(S) + wi + "_" + cell, t.length * 8 * cell + 8, 8 * cell + 8, q => {
          tw.clearRect(0, 0, 400, 16); tw.font = '8px "Press Start 2P"'; tw.textBaseline = "top"; tw.fillStyle = "#000"; tw.fillText(t, 0, 0);
          const id = tw.getImageData(0, 0, t.length * 8, 8).data;
          for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < t.length * 8; xx++) {
            if (id[(yy * t.length * 8 + xx) * 4 + 3] < 110) continue;
            const sx = xx * cell + 4, sy = yy * cell + 4, m = cell * 0.14, r = U.hash(xx * 7.1 + yy * 3.3 + wi) * 0.12;
            q.lineCap = "round"; q.lineWidth = cell * 0.34;
            q.strokeStyle = "rgba(0,0,0,0.25)"; q.beginPath(); q.moveTo(sx + m + 1, sy + m + 2); q.lineTo(sx + cell - m + 1, sy + cell - m + 2); q.moveTo(sx + cell - m + 1, sy + m + 2); q.lineTo(sx + m + 1, sy + cell - m + 2); q.stroke();
            q.strokeStyle = thread; q.beginPath(); q.moveTo(sx + m, sy + m); q.lineTo(sx + cell - m, sy + cell - m); q.stroke();
            q.globalAlpha = 0.9 + r; q.beginPath(); q.moveTo(sx + cell - m, sy + m); q.lineTo(sx + m, sy + cell - m); q.stroke(); q.globalAlpha = 1;
            q.strokeStyle = "rgba(255,255,255,0.28)"; q.lineWidth = cell * 0.09; q.beginPath(); q.moveTo(sx + cell - m - 1, sy + m + 1); q.lineTo(sx + m + 1, sy + cell - m - 2); q.stroke();
          }
        });
        const d = Math.max(0.25, Math.min(0.5, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt);
        if (p > 0) {
          const colsN = t.length * 8, shown = Math.ceil(colsN * p);
          g.save(); g.beginPath(); g.rect(x - 4, y - 4, shown * cell + 4, 8 * cell + 12); g.clip(); g.drawImage(cv, x - 4, y - 4); g.restore();
        }
        x += (t.length + 1) * 8 * cell;
      });
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.8);
    c.drawImage(g.canvas, 0, 0);
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
