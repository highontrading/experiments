// Love Letter: a blush envelope opens, a cream note slides up out of it and the line is
// penned onto it in flowing script; a wax heart seal stamps down on the key word.
VFX.style({
  id: "bp-love-letter", name: "Love Letter", bg: "blush-pink", family: "format",
  fonts: ["Parisienne"],
  desc: "A blush envelope flips open, a cream note slides up out of it and the words are penned on in flowing script, sealed with a stamped wax heart on the key word.",
  use: "Heartfelt messages, letters to your audience, Valentine's and gratitude posts.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const ex = 150, ew = 780, ey = 1180, eh = 300;
    const flap = U.inOut(U.inv(0.0, 0.3, lt));       // 0 closed -> 1 open
    const rise = U.outCubic(U.inv(0.18, 0.7, lt));
    const cw = 700, ch = 600, cx = 540 - cw / 2, cyTop = U.lerp(ey + 20, ey - ch + 90, rise);
    c.save(); c.globalAlpha = out;
    c.translate(0, (1 - U.outCubic(U.inv(0, 0.3, lt))) * 80);
    // envelope back
    c.save(); c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 36; c.shadowOffsetY = 16;
    c.fillStyle = "#e9a3b4"; c.fillRect(ex, ey, ew, eh); c.restore();
    // open flap (behind the card when open)
    if (flap > 0.5) {
      const k = (flap - 0.5) * 2;
      c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + ew, ey); c.lineTo(540, ey - 200 * k); c.closePath();
      c.fillStyle = "#e391a6"; c.fill();
    }
    // card
    c.save(); c.beginPath(); c.rect(0, 0, 1080, ey + eh * 0.5); c.clip();
    c.save(); c.shadowColor = "rgba(74,16,38,0.2)"; c.shadowBlur = 20; c.shadowOffsetY = 6;
    c.fillStyle = "#fffaf3"; c.fillRect(cx, cyTop, cw, ch); c.restore();
    c.strokeStyle = "rgba(194,24,91,0.18)"; c.lineWidth = 2;
    for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(cx + 50, cyTop + 40 + k * 78); c.lineTo(cx + cw - 50, cyTop + 40 + k * 78); c.stroke(); }
    c.strokeStyle = "rgba(194,24,91,0.35)"; c.strokeRect(cx + 18, cyTop + 18, cw - 36, ch - 36);
    // script
    if (rise > 0.3) {
      const F = s => U.font(s, "Parisienne", 400);
      const pages = U.pages(S.words, { max: 6, chars: 30 });
      const pg = U.pageAt(pages, lt);
      const size = BP.fitWords(c, pg.words, cw - 140, 88, F, 40);
      const L = BP.block(c, pg.words, { font: F(size), maxW: cw - 130, lh: 78, cx: 540, cy: cyTop + 40 + 78 * 2.2, base: 0.88 }, pg);
      c.font = F(size); c.textBaseline = "alphabetic";
      for (const w of L.items) {
        const dt = lt - w.t0 + 0.05; if (dt <= 0) continue;
        const k = U.inOut(dt / Math.max(0.22, w.w.length * 0.05));
        c.save(); c.beginPath(); c.rect(w.x - 15, w.y - size * 1.2, (w.width + 30) * k, size * 1.7); c.clip();
        c.fillStyle = w.emph ? C.rasp : C.berry; c.fillText(w.w, w.x, w.y); c.restore();
      }
      // wax seal on the key word
      const e = pg.words.find(w => w.emph);
      if (e) {
        const it = L.items.find(x => x.i === e.i);
        const k = U.inv(e.t0 + 0.15, e.t0 + 0.35, lt);
        if (it && k > 0) {
          const sx = Math.min(cx + cw - 70, it.x + it.width + 46), sy = it.y - size * 0.3;
          const sc = 1 + (1 - U.outCubic(k)) * 1.2;
          c.save(); c.translate(sx, sy); c.scale(sc, sc); c.globalAlpha = out * U.clamp(k * 2); c.rotate(-0.2);
          c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
          c.beginPath(); for (let j = 0; j <= 24; j++) { const a = j / 24 * Math.PI * 2, r = 42 + Math.sin(j * 2.7) * 3.5; j ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); }
          c.closePath(); c.fillStyle = "#a3123f"; c.fill(); c.shadowColor = "transparent";
          c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.strokeStyle = "rgba(255,150,180,0.4)"; c.lineWidth = 2; c.stroke();
          BP.heartPath(c, 0, 2, 17); c.fillStyle = "#7a0c2e"; c.fill();
          c.restore();
        }
      }
    }
    c.restore();
    // envelope front pocket
    c.beginPath(); c.moveTo(ex, ey); c.lineTo(540, ey + eh * 0.55); c.lineTo(ex + ew, ey); c.lineTo(ex + ew, ey + eh); c.lineTo(ex, ey + eh); c.closePath();
    const g = c.createLinearGradient(0, ey, 0, ey + eh); g.addColorStop(0, "#f7c1cd"); g.addColorStop(1, "#eeaabb"); c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(160,40,80,0.18)"; c.lineWidth = 2; c.beginPath(); c.moveTo(ex, ey + eh); c.lineTo(540, ey + eh * 0.55); c.lineTo(ex + ew, ey + eh); c.stroke();
    // closed flap (in front) while closing
    if (flap <= 0.5) {
      const k = 1 - flap * 2;
      c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + ew, ey); c.lineTo(540, ey + 220 * k); c.closePath();
      c.fillStyle = "#f3b3c3"; c.fill();
    }
    c.restore();
  },
});
