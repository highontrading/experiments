// Gradient mesh: huge tight lowercase filled with a slowly flowing mesh of saturated violet / magenta / cyan / tangerine blobs.
VFX.style({
  id: "vi-gradient-mesh", name: "Gradient Mesh", bg: "violet", family: "material",
  fonts: ["Sora"],
  desc: "Big, tightly set lowercase words filled with a living gradient mesh: soft blobs of magenta, cyan, violet and tangerine drift through the letters, with a matching glow behind.",
  use: "Creative, design and brand-y content: the modern product-launch look in one caption.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = s => U.font(s, "Sora", 800);
    const b = VI.block(c, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { font: F, size: 150, maxW: 920, maxLines: 2, lh: 0.95, cy: VI.capY(S, 1215), gap: 0.24 });
    const sz = b.size, out = 1 - S.outP;
    const T = U.layer("vi-mesh-t"); const tc = T.c; tc.font = F(sz); tc.textBaseline = "alphabetic"; tc.letterSpacing = (-0.03 * sz) + "px";
    VI.allWords(b).forEach(w => {
      const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.35, S.lt)); if (k <= 0) return;
      tc.save(); tc.globalAlpha = U.clamp(k * 1.6); tc.translate(w.x, w.y + (1 - k) * sz * 0.35); tc.fillStyle = "#fff"; tc.fillText(w.w, 0, 0); tc.restore();
    });
    // mesh
    const M = U.layer("vi-mesh-m"); const mc = M.c;
    const y0 = b.top - 40, y1 = b.bottom + 40;
    mc.fillStyle = "#6a2cff"; mc.fillRect(0, y0, 1080, y1 - y0);
    const blobs = [["#ff3fd8", 0.0], ["#3ff5ff", 1.7], ["#ff9a3f", 3.1], ["#b26bff", 4.4], ["#ff5f8a", 5.6]];
    blobs.forEach(([col, ph], i) => {
      const x = 540 + Math.sin(S.t * 0.5 + ph) * 420, y = (y0 + y1) / 2 + Math.cos(S.t * 0.7 + ph * 1.3) * (y1 - y0) * 0.45;
      const r = 300 + 80 * Math.sin(S.t + i);
      const g = mc.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col); g.addColorStop(1, U.rgba(col, 0));
      mc.fillStyle = g; mc.fillRect(0, y0, 1080, y1 - y0);
    });
    mc.globalCompositeOperation = "destination-in"; mc.drawImage(T.cv, 0, 0); mc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out;
    c.save(); c.filter = "blur(26px)"; c.globalAlpha = out * 0.65; c.globalCompositeOperation = "screen"; c.drawImage(M.cv, 0, 0); c.restore();
    c.save(); c.filter = "blur(10px) brightness(0.15)"; c.globalAlpha = out * 0.5; c.drawImage(T.cv, 0, 8); c.restore();
    c.drawImage(M.cv, 0, 0);
    c.restore();
  },
});
