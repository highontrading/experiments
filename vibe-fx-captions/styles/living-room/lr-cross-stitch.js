// Cross Stitch: a linen sampler; each word is embroidered stitch by stitch in thread, with a stitched border.
VFX.style({
  id: "lr-cross-stitch", name: "Cross Stitch", bg: "living-room", family: "material",
  fonts: ["Silkscreen"],
  desc: "A linen sampler panel where every word is embroidered in little cross stitches, filling in left to right as it is spoken.",
  use: "Home, family, crafts and wholesome advice: 'home is where...' energy.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 4, chars: 17 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const cell = 10, gw = 86, fpx = 8;   // grid columns
    // layout in grid units using the pixel font at 8px
    const G = U.layer("lr-xs-grid", 160, 40);
    G.c.font = `700 ${fpx}px "Silkscreen"`; G.c.textBaseline = "alphabetic";
    const sp = G.c.measureText(" ").width;
    const lines = []; let cur = [], x = 0;
    pg.words.forEach(w => { const t = w.w.toUpperCase(); const ww = Math.ceil(G.c.measureText(t).width); if (cur.length && x + sp + ww > gw - 6) { lines.push({ ws: cur, width: x }); cur = []; x = 0; } const xx = cur.length ? x + sp : 0; cur.push({ ...w, t, x: xx, width: ww }); x = xx + ww; });
    if (cur.length) lines.push({ ws: cur, width: x });
    const rowsPerLine = 9, gh = lines.length * rowsPerLine + 4;
    const pw = gw * cell, ph = gh * cell;
    const cx = 540, cy = 1280, X0 = cx - pw / 2, Y0 = cy - ph / 2;
    const ap = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.globalAlpha = ap * out; c.translate(0, (1 - ap) * 50);
    // linen panel
    LR.shadow(c, 40, 0.5, 18); c.fillStyle = "#e8dcc4"; c.fillRect(X0 - 30, Y0 - 30, pw + 60, ph + 60); LR.noShadow(c);
    LR.paper(c, X0 - 30, Y0 - 30, pw + 60, ph + 60, "#e9ddc6", 0.25);
    c.strokeStyle = "rgba(120,95,60,0.13)"; c.lineWidth = 1;
    c.beginPath();
    for (let i = 0; i <= gw; i++) { c.moveTo(X0 + i * cell, Y0 - 30); c.lineTo(X0 + i * cell, Y0 + ph + 30); }
    for (let j = 0; j <= gh; j++) { c.moveTo(X0 - 30, Y0 + j * cell); c.lineTo(X0 + pw + 30, Y0 + j * cell); }
    c.stroke();
    // stitched running border
    c.strokeStyle = "#a8432c"; c.lineWidth = 3; c.setLineDash([cell * 0.7, cell * 0.3]);
    c.strokeRect(X0 + cell, Y0 + cell, pw - 2 * cell, ph - 2 * cell); c.setLineDash([]);
    const stitch = (gx, gy, col, a) => {
      const x = X0 + gx * cell, y = Y0 + gy * cell, m = 1.6;
      c.globalAlpha = ap * out * a;
      c.strokeStyle = "rgba(40,25,10,0.35)"; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(x + m + 1, y + m + 1); c.lineTo(x + cell - m + 1, y + cell - m + 1); c.moveTo(x + cell - m + 1, y + m + 1); c.lineTo(x + m + 1, y + cell - m + 1); c.stroke();
      c.strokeStyle = col; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(x + m, y + m); c.lineTo(x + cell - m, y + cell - m); c.moveTo(x + cell - m, y + m); c.lineTo(x + m, y + cell - m); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x + cell - m, y + m); c.lineTo(x + m, y + cell - m); c.stroke();
    };
    c.lineCap = "round";
    lines.forEach((ln, li) => {
      const ox = Math.round((gw - ln.width) / 2), oy = 2 + li * rowsPerLine;
      ln.ws.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + Math.max(0.25, Math.min(0.5, w.t1 - w.t0)), S.lt); if (k <= 0) return;
        // rasterise the word
        const R = U.layer("lr-xs-word", 160, 12); R.c.font = `700 ${fpx}px "Silkscreen"`; R.c.fillStyle = "#000"; R.c.textBaseline = "alphabetic";
        R.c.fillText(w.t, 0, 9);
        const d = R.c.getImageData(0, 0, w.width + 1, 12).data;
        const col = w.emph ? "#b23a24" : "#2f4a3a";
        for (let gx = 0; gx <= w.width; gx++) {
          const colK = U.clamp((k * (w.width + 4) - gx) / 3);
          if (colK <= 0) break;
          for (let gy = 0; gy < 12; gy++) if (d[(gy * (w.width + 1) + gx) * 4 + 3] > 110) stitch(ox + w.x + gx, oy + gy - 1, col, colK);
        }
      });
    });
    // needle + thread tail on the active word
    c.restore();
  },
});
