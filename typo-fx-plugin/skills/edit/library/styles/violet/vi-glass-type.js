// Glass type: the letters are cut from thick clear glass, refracting a magnified, blurred slice of the scene behind with bright bevelled edges.
VFX.style({
  id: "vi-glass-type", name: "Glass Type", bg: "violet", family: "material",
  fonts: ["Unbounded"],
  desc: "Chunky letters made of thick clear glass: each refracts a magnified, frosted slice of the scene behind it, with bright bevelled rims and a soft specular highlight, sliding up as it is spoken.",
  use: "Premium tech, UI/UX and Apple-style product content where the caption should feel like an object.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = s => U.font(s, "Unbounded", 700);
    const b = VI.block(c, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { font: F, size: 150, maxW: 920, maxLines: 2, lh: 1.0, cy: VI.capY(S, 1220) });
    const sz = b.size, out = 1 - S.outP;
    const T = U.layer("vi-glass-t"); const tc = T.c; tc.font = F(sz); tc.textBaseline = "alphabetic";
    const pos = [];
    VI.allWords(b).forEach(w => {
      const k = U.outBack(U.inv(w.t0 - 0.05, w.t0 + 0.32, S.lt), 1.2); if (k <= 0) return;
      const y = w.y + (1 - k) * sz * 0.5; pos.push({ w, y, k });
      tc.globalAlpha = U.clamp(k * 2); tc.fillStyle = "#fff"; tc.fillText(w.w, w.x, y);
    });
    if (!pos.length) return;
    // refraction: magnified + blurred + brightened footage inside the letters (band-sized layers keep filters cheap)
    const BY = Math.max(0, Math.floor(b.top - 140)), BH = Math.min(1920 - BY, Math.ceil(b.bottom - b.top + 300));
    const R = U.layer("vi-glass-r", 540, Math.ceil(BH / 2)); const rc = R.c;
    rc.filter = "blur(3px) brightness(1.55) saturate(1.3)";
    const cy = (b.top + b.bottom) / 2, m = 1.18;
    // source rect = band shrunk around cy by m (magnify)
    const sy0 = cy - (cy - BY) / m, sh0 = BH / m, sx0 = 540 - 540 / m, sw0 = 1080 / m;
    rc.drawImage(S.footage, sx0, sy0, sw0, sh0, 0, 0, 540, BH / 2); rc.filter = "none";
    rc.fillStyle = "rgba(220,210,255,0.18)"; rc.fillRect(0, 0, 540, BH);
    const R2 = U.layer("vi-glass-r2", 1080, BH); R2.c.drawImage(R.cv, 0, 0, 1080, BH);
    R2.c.globalCompositeOperation = "destination-in"; R2.c.drawImage(T.cv, 0, BY, 1080, BH, 0, 0, 1080, BH); R2.c.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out;
    // contact shadow
    c.save(); c.filter = "blur(20px) brightness(0)"; c.globalAlpha = out * 0.5; c.drawImage(T.cv, 0, BY, 1080, BH, 0, BY + 18, 1080, BH); c.restore();
    c.drawImage(R2.cv, 0, BY);
    // rims: dark outer, bright inner bevel
    c.font = F(sz); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    pos.forEach(({ w, y, k }) => {
      c.globalAlpha = out * U.clamp(k * 2);
      c.lineWidth = 3; c.strokeStyle = "rgba(20,10,50,0.55)"; c.strokeText(w.w, w.x, y + 2);
      const g = c.createLinearGradient(0, y - sz * 0.8, 0, y);
      g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(255,255,255,0.25)"); g.addColorStop(1, "rgba(190,240,255,0.8)");
      c.lineWidth = 2.5; c.strokeStyle = g; c.strokeText(w.w, w.x, y);
    });
    // specular sweep
    const S2 = U.layer("vi-glass-s", 1080, BH); const sc = S2.c; sc.drawImage(T.cv, 0, BY, 1080, BH, 0, 0, 1080, BH); sc.globalCompositeOperation = "source-in";
    const gx = 200 + ((S.lt * 0.35) % 1) * 1000;
    const sg = sc.createLinearGradient(gx - 160, b.top - BY, gx + 160, b.bottom - BY);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.45)"); sg.addColorStop(1, "rgba(255,255,255,0)");
    sc.fillStyle = sg; sc.fillRect(0, 0, 1080, BH);
    c.globalAlpha = out; c.drawImage(S2.cv, 0, BY);
    c.restore();
  },
});
