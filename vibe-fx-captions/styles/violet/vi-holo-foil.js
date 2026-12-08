// Holographic foil: rounded heavy type in shifting iridescent foil with a fine diffraction texture and a sheen that rolls as words tilt in.
VFX.style({
  id: "vi-holo-foil", name: "Holo Foil", bg: "violet", family: "material",
  fonts: ["Tilt Warp"],
  desc: "Chunky rounded words printed in iridescent holographic foil: pastel rainbow that shifts as each word tilts in, fine diffraction lines and a rolling white sheen.",
  use: "Beauty-tech, fashion drops, Y2K aesthetics and anything that should shimmer.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 15 });
    if (!pg) return;
    const F = s => U.font(s, "Tilt Warp", 400);
    const b = VI.block(c, pg.words, { font: F, size: 138, maxW: 900, maxLines: 2, lh: 1.0, cy: VI.capY(S, 1225) });
    const sz = b.size, out = 1 - S.outP;
    const L = U.layer("vi-holo"); const lc = L.c; lc.font = F(sz); lc.textBaseline = "alphabetic";
    const ws = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.04);
    ws.forEach(w => {
      const k = U.outBack(U.inv(w.t0 - 0.04, w.t0 + 0.32, S.lt), 1.3);
      const tilt = 1 - U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.5, S.lt));
      const shift = S.lt * 0.6 + w.i * 0.35 + tilt * 1.4;
      const g = lc.createLinearGradient(w.x - 200 + Math.sin(shift) * 260, w.y - sz, w.x + w.width + 200 + Math.cos(shift) * 260, w.y + sz * 0.3);
      const hues = [190, 250, 300, 340, 50, 150, 200];
      hues.forEach((h, j) => g.addColorStop(j / (hues.length - 1), VI.hsl(h + shift * 40, 95, 80)));
      lc.save(); lc.translate(w.cx, w.y - sz * 0.35); lc.transform(U.clamp(k, 0, 1.2) * (1 - tilt * 0.3), tilt * 0.25, -tilt * 0.4, 1, 0, (1 - k) * 40); lc.translate(-w.cx, -(w.y - sz * 0.35));
      lc.globalAlpha = U.clamp(k * 2); lc.fillStyle = g; lc.fillText(w.w, w.x, w.y);
      lc.restore();
    });
    // diffraction lines + sheen
    lc.globalCompositeOperation = "source-atop";
    lc.strokeStyle = "rgba(255,255,255,0.18)"; lc.lineWidth = 1.5; lc.beginPath();
    for (let x = -800; x < 1080; x += 7) { lc.moveTo(x, b.top - 80); lc.lineTo(x + 520, b.bottom + 80); } lc.stroke();
    const sx = ((S.lt * 0.55) % 1.6 - 0.3) * 1400 - 150;
    const sg = lc.createLinearGradient(sx - 120, 0, sx + 120, 0);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.75)"); sg.addColorStop(1, "rgba(255,255,255,0)");
    lc.save(); lc.transform(1, 0, -0.5, 1, 600, 0); lc.fillStyle = sg; lc.fillRect(sx - 120, b.top - 100, 240, b.bottom - b.top + 200); lc.restore();
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out;
    c.save(); c.filter = "blur(18px) brightness(0)"; c.globalAlpha = out * 0.55; c.drawImage(L.cv, 0, 12); c.restore();
    c.drawImage(L.cv, 0, 0);
    c.restore();
  },
});
