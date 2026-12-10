// Record Sleeve: a worn 12-inch LP sleeve with him on the cover, the spoken line set as the album title behind his head.
VFX.style({
  id: "plr-record-sleeve", name: "Record Sleeve", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Archivo Black", "Courier Prime", "Archivo"],
  desc: "A well-loved 12-inch record sleeve fills the frame with him as the cover star; the line stacks up as a huge album title behind his head, with ring wear, scuffed corners and a second-hand price sticker.",
  use: "Music, taste, 'my all-time favourites', release announcements and moody statements.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const SZ = 960, X0 = 60, Y0 = 380;
    const L = P.memo("rsl" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 5, fill: true, maxW: SZ - 90, maxH: SZ * 0.6, maxSize: 230, lh: 0.9, gap: 0.2,
      txt: w => P.bare(w.w).toUpperCase(), font: (s) => U.font(s, "Archivo Black", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.35, S.lt));
    const g = U.layer("plr-rsl", SZ, SZ).c;
    // cover photo: crop around him, warm faded print
    const hb = S.head, side = Math.max(hb.h / 0.2, 700), sx = hb.cx - side / 2, sy = hb.y0 - side * 0.4;
    g.filter = "saturate(0.8) contrast(1.15) brightness(0.9)";
    g.drawImage(S.footage, sx, sy, side, side, 0, 0, SZ, SZ); g.filter = "none";
    g.fillStyle = "rgba(25,18,40,0.35)"; g.fillRect(0, 0, SZ, SZ);
    // title behind him
    let k = 0;
    const top = 40;
    L.lines.forEach(ln => {
      const lx = (SZ - ln.width) / 2;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const p = P.show(w, S.lt, 0.2); if (p <= 0) return;
        g.save(); g.globalAlpha = U.clamp(p * 2); g.font = it.f;
        g.fillStyle = w.emph ? "#ff6a3d" : "#f4ead4";
        const dy = (1 - U.outCubic(p)) * 30;
        g.fillText(it.t, lx + it.x, top + ln.y + dy); g.restore();
      });
    });
    // him in front of the title
    g.drawImage(S.personCanvas, sx, sy, side, side, 0, 0, SZ, SZ);
    // print grade
    g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,160,90,0.45)"; g.fillRect(0, 0, SZ, SZ);
    g.globalCompositeOperation = "source-over";
    // ring wear + worn edges + crumple
    const rg = g.createRadialGradient(SZ / 2, SZ / 2, SZ * 0.4, SZ / 2, SZ / 2, SZ * 0.47);
    rg.addColorStop(0, "rgba(255,255,255,0)"); rg.addColorStop(0.55, "rgba(255,250,240,0.16)"); rg.addColorStop(0.8, "rgba(255,250,240,0.06)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg; g.fillRect(0, 0, SZ, SZ);
    const cr = P.img(S, "crumple.jpg"); if (cr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.25; g.fillStyle = P.pat(g, cr, 1.3); g.fillRect(0, 0, SZ, SZ); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    g.strokeStyle = "rgba(255,250,240,0.5)"; g.lineWidth = 3;
    for (let i = 0; i < 60; i++) { const t = U.hash(i * 3.3), side2 = i % 4, L2 = 6 + U.hash(i) * 30; g.beginPath(); if (side2 === 0) { g.moveTo(t * SZ, 1); g.lineTo(t * SZ + L2, 2); } else if (side2 === 1) { g.moveTo(SZ - 1, t * SZ); g.lineTo(SZ - 2, t * SZ + L2); } else if (side2 === 2) { g.moveTo(t * SZ, SZ - 1); g.lineTo(t * SZ + L2, SZ - 2); } else { g.moveTo(1, t * SZ); g.lineTo(2, t * SZ + L2); } g.stroke(); }
    // meta
    g.fillStyle = "#f4ead4"; g.font = U.font(22, "Archivo", 700); g.letterSpacing = "6px"; g.textAlign = "right"; g.fillText("STEREO", SZ - 34, SZ - 34);
    g.textAlign = "left"; g.font = U.font(20, "Courier Prime", 700); g.letterSpacing = "2px"; g.fillText("LR-0712 · 33⅓", 34, SZ - 34); g.letterSpacing = "0px";
    // compose on screen with a little tilt and drop in
    c.save(); c.globalAlpha = out * a; c.translate(X0 + SZ / 2, Y0 + SZ / 2 + (1 - a) * 80); c.rotate(-0.025);
    P.shadow(c, 50, 0.6, 24, 6); c.fillStyle = "#222"; c.fillRect(-SZ / 2, -SZ / 2, SZ, SZ); P.noShadow(c);
    c.drawImage(g.canvas, -SZ / 2, -SZ / 2);
    // price sticker
    const pa = U.outBack(U.inv(0.3, 0.6, S.lt), 2);
    if (pa > 0) {
      c.save(); c.translate(SZ / 2 - 110, SZ / 2 - 150); c.rotate(0.2); c.scale(pa, pa);
      P.shadow(c, 6, 0.4, 3); c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fillStyle = "#f2a23a"; c.fill(); P.noShadow(c);
      c.fillStyle = "#1b1612"; c.textAlign = "center"; c.font = U.font(18, "Archivo", 800); c.fillText("USED", 0, -16); c.font = U.font(36, "Archivo Black", 400); c.fillText("$3.99", 0, 22);
      c.restore();
    }
    c.restore();
    P.grain(c, S, 0.09);
  },
});
