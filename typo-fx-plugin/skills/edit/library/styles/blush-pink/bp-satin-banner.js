// Satin Banner: a raspberry satin ribbon banner with folded, notched tails unfurls across the
// frame; the words ride its curve in cream Didone capitals.
VFX.style({
  id: "bp-satin-banner", name: "Satin Banner", bg: "blush-pink", family: "layout",
  fonts: ["Bodoni Moda"],
  desc: "A shimmering raspberry satin ribbon with folded swallowtail ends unfurls across the frame and the words ride its curve in cream capitals.",
  use: "Announcements, launches, birthdays and celebratory lines.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const un = U.outCubic(U.inv(0.0, 0.5, lt));
    const cy = 1200, hw = 400 * un + 10, bh = 124, sag = 46;
    const yAt = x => cy - sag * Math.pow((x - 540) / 400, 2);
    c.save(); c.globalAlpha = out;
    // tails (behind), shown once unfurled
    const tailA = U.smooth(0.3, 0.55, lt);
    if (tailA > 0) {
      for (const sd of [-1, 1]) {
        const ex = 540 + sd * hw, ey = yAt(ex);
        const tx = ex + sd * 120 * tailA;
        c.beginPath();
        c.moveTo(ex - sd * 50, ey - bh / 2 + 34);
        c.lineTo(tx, ey - bh / 2 + 30); c.lineTo(tx - sd * 44, ey + 30); c.lineTo(tx, ey + bh / 2 + 34);
        c.lineTo(ex - sd * 50, ey + bh / 2 + 34); c.closePath();
        const g = c.createLinearGradient(0, ey - bh / 2, 0, ey + bh / 2 + 40);
        g.addColorStop(0, "#8e0f42"); g.addColorStop(0.5, "#b0185a"); g.addColorStop(1, "#7a0c37");
        c.fillStyle = g; c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fill();
        c.shadowColor = "transparent";
        // fold triangle
        c.beginPath(); c.moveTo(ex, ey + bh / 2); c.lineTo(ex - sd * 50, ey + bh / 2 + 34); c.lineTo(ex - sd * 50, ey + bh / 2 - 6); c.closePath();
        c.fillStyle = "#5e0a2b"; c.fill();
      }
    }
    // main band (curved)
    c.beginPath();
    const N = 30;
    for (let j = 0; j <= N; j++) { const x = 540 - hw + 2 * hw * j / N; const y = yAt(x) - bh / 2; j ? c.lineTo(x, y) : c.moveTo(x, y); }
    for (let j = N; j >= 0; j--) { const x = 540 - hw + 2 * hw * j / N; c.lineTo(x, yAt(x) + bh / 2); }
    c.closePath();
    const g = c.createLinearGradient(0, cy - sag - bh / 2, 0, cy + bh / 2);
    g.addColorStop(0, "#d23a74"); g.addColorStop(0.18, "#f27aa6"); g.addColorStop(0.36, "#c2185b"); g.addColorStop(0.7, "#a3124c"); g.addColorStop(0.9, "#d9467f"); g.addColorStop(1, "#a3124c");
    c.save(); c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = g; c.fill(); c.restore();
    // travelling satin sheen
    c.save(); c.clip();
    const sx = 540 - 600 + ((S.t * 0.35) % 1.6) * 900;
    const sh = c.createLinearGradient(sx - 160, 0, sx + 160, 0);
    sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,230,240,0.35)"); sh.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sh; c.fillRect(0, cy - 300, 1080, 500);
    c.restore();
    // stitched edges
    c.save(); c.setLineDash([10, 9]); c.strokeStyle = "rgba(255,225,236,0.55)"; c.lineWidth = 2;
    for (const off of [-bh / 2 + 12, bh / 2 - 12]) { c.beginPath(); for (let j = 0; j <= N; j++) { const x = 540 - hw + 14 + (2 * hw - 28) * j / N; const y = yAt(x) + off; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.restore();
    c.restore();
    if (un < 0.6) return;
    // words on the band
    const pages = U.pages(S.words, { max: 3, chars: 17 });
    const pg = U.pageAt(pages, lt);
    const txt = pg.words.map(w => w.w.toUpperCase()).join(" ");
    const sp = 6;
    let fs = 64; const fnt = s => U.font(s, "Bodoni Moda", 600);
    c.font = fnt(fs); c.letterSpacing = "0px";
    while (fs > 30 && c.measureText(txt).width + sp * txt.length > 700) { fs -= 2; c.font = fnt(fs); }
    const total = c.measureText(txt).width + sp * (txt.length - 1);
    let x = 540 - total / 2;
    c.textBaseline = "middle";
    for (const w of pg.words) {
      const s = w.w.toUpperCase();
      const ww = c.measureText(s).width + sp * s.length;
      const a = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.2, lt));
      if (a > 0) {
        c.save(); c.globalAlpha = out * a;
        c.fillStyle = w.emph ? "#ffe7a8" : "#fff4ea";
        c.shadowColor = "rgba(80,0,30,0.45)"; c.shadowBlur = 3; c.shadowOffsetY = 2;
        const mid = x + ww / 2;
        c.translate(0, (1 - a) * 14);
        // per-char on the curve
        let xx = x;
        for (const ch of s) {
          const cw = c.measureText(ch).width;
          const m = xx + cw / 2, u = (m - 540) / 400;
          c.save(); c.translate(m, yAt(m) + 4); c.rotate(Math.atan(-2 * sag * u / 400)); c.fillText(ch, -cw / 2, 0); c.restore();
          xx += cw + sp;
        }
        c.restore();
      }
      x += ww + c.measureText(" ").width;
    }
  },
});
