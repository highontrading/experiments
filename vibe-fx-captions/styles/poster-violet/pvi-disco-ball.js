// Disco Ball: letters tiled in tiny mirror facets that twinkle as the light turns, with grout lines,
// star glints, and moving disco light spots sweeping across the wall and over him.
VFX.style({
  id: "pvi-disco-ball", name: "Disco Ball", bg: "violet", collection: "poster", family: "material",
  fonts: ["Paytone One"],
  desc: "Words built from hundreds of tiny mirror tiles that twinkle silver, lilac and pink as the light turns, with grout lines and star glints, while disco-ball light spots drift across the wall and over him.",
  use: "Party, nightlife and celebration lines; Friday-night energy.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.fillStyle = `rgba(10,4,32,${0.45 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    // light spots on the wall + him
    c.save(); c.globalCompositeOperation = "screen";
    for (let i = 0; i < 46; i++) {
      const a = U.hash(i) * 6.28 + S.t * 0.35, r = 200 + U.hash(i * 3) * 900;
      const x = 540 + Math.cos(a) * r * 0.8, y = 900 + Math.sin(a * 1.3) * r * 0.75;
      const col = [C.lilac, "#ff9ad5", "#9af7ff", "#fff"][i % 4];
      c.globalAlpha = k0 * (0.35 + 0.4 * U.hash(i * 7)); c.fillStyle = col;
      c.beginPath(); c.ellipse(x, y, 9 + U.hash(i * 5) * 10, 6 + U.hash(i * 5) * 7, a, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    const F = s => U.font(s, "Paytone One", 400);
    const G = PVI.stack(c, S.words, { id: "dsc", font: F, maxW: 950, maxH: 640, maxSize: 230, lh: 0.95, cy: 1080, gap: 0.2, upper: true, capH: 0.74 });
    const L = U.layer("pvi-dsc"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.fillStyle = "#000";
    const shown = G.all.filter(w => PVI.k(w, S.lt, 0.2) > 0);
    shown.forEach(w => { const k = PVI.k(w, S.lt, 0.2); lc.globalAlpha = 1; lc.font = F(w.size); lc.save(); lc.translate(w.x + w.width / 2, w.base); lc.scale(1, U.outBack(k, 2)); lc.fillText(w.t, -w.width / 2, 0); lc.restore(); });
    // mirror tiles
    lc.globalCompositeOperation = "source-atop";
    const ts = 14, ft = Math.floor(S.t * 7);
    if (shown.length) {
      const y0 = Math.floor((G.top - 20) / ts) * ts, y1 = G.bottom + 30;
      for (let y = y0; y < y1; y += ts) for (let x = 40; x < 1040; x += ts) {
        const h = U.hash(x * 0.71 + y * 1.37), tw = U.hash(h * 97 + ft * 0.13 + Math.floor(x / 140));
        const v = 120 + h * 110 + (tw > 0.93 ? 120 : 0) + 35 * Math.sin(S.t * 2 + x * 0.01 - y * 0.008);
        const tint = h > 0.86 ? [255, 150, 210] : h > 0.74 ? [180, 160, 255] : h > 0.66 ? [160, 250, 255] : [255, 255, 255];
        lc.fillStyle = `rgb(${Math.min(255, v * tint[0] / 255) | 0},${Math.min(255, v * tint[1] / 255) | 0},${Math.min(255, v * tint[2] / 255) | 0})`;
        lc.fillRect(x, y, ts - 2, ts - 2);
        lc.fillStyle = "rgba(20,10,40,0.85)"; lc.fillRect(x + ts - 2, y, 2, ts); lc.fillRect(x, y + ts - 2, ts, 2);
      }
      // emphasis words tinted acid
      shown.forEach(w => { if (!w.emph) return; lc.globalCompositeOperation = "source-atop"; lc.fillStyle = "rgba(230,255,58,0.5)"; lc.fillRect(w.x - 10, w.base - w.size, w.width + 20, w.size * 1.2); });
      // ball shading: darker toward the bottom of each line
      shown.forEach(w => { const g = lc.createLinearGradient(0, w.base - w.size * 0.75, 0, w.base); g.addColorStop(0, "rgba(255,255,255,0.15)"); g.addColorStop(1, "rgba(20,8,60,0.45)"); lc.fillStyle = g; lc.fillRect(w.x - 10, w.base - w.size, w.width + 20, w.size * 1.1); });
    }
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.shadowColor = "rgba(6,2,24,0.6)"; c.shadowBlur = 26; c.shadowOffsetY = 12; c.drawImage(L.cv, 0, 0); c.restore();
    // glints
    c.save(); c.fillStyle = "#fff"; c.shadowColor = "#fff"; c.shadowBlur = 14;
    shown.forEach((w, i) => { for (let j = 0; j < 2; j++) { const ph = (S.t * 1.2 + U.hash(i * 3 + j * 7)) % 1, tw = Math.sin(Math.PI * U.clamp(ph * 2.5)); if (tw <= 0) continue; c.globalAlpha = out * tw; PVI.sparkleStart(c, w.x + U.hash(i + j * 5) * w.width, w.base - U.hash(i * 2 + j) * w.size * 0.7, 30 * tw); } });
    c.restore();
    PVI.grain(c, S, 0.08);
  },
});
