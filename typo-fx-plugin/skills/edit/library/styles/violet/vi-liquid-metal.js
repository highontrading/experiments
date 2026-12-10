// Liquid metal: each word drips in as mercury droplets that fall, merge (metaball threshold) and wobble into molten chrome letters.
VFX.style({
  id: "vi-liquid-metal", name: "Liquid Metal", bg: "violet", family: "material",
  fonts: ["Archivo Black"],
  desc: "Letters fall in as mercury droplets that fuse together like liquid metal, then settle into polished molten-chrome words with a gentle wobble.",
  use: "Futuristic product, fashion and music reels; anything that should feel fluid and premium.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = s => U.font(s, "Archivo Black", 400);
    const b = VI.block(c, pg.words.map(w => ({ ...w, w: w.w.toLowerCase() })), { font: F, size: 132, maxW: 900, maxLines: 2, lh: 1.02, cy: VI.capY(S, 1230) });
    const sz = b.size, out = 1 - S.outP;
    const by0 = Math.max(0, Math.floor(b.top - 200)), bh = Math.ceil(b.bottom - b.top + 280);
    const K = 2, sw = 540, sh = Math.ceil(bh / K);
    const A = U.layer("vi-lm-a", sw, sh), Bm = U.layer("vi-lm-b", sw, sh);
    A.c.fillStyle = Bm.c.fillStyle = "#fff"; A.c.textBaseline = Bm.c.textBaseline = "alphabetic";
    let lc = A.c;
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.1) return;
      lc.font = F(sz / K);
      let x = w.x;
      [...w.w].forEach((ch, j) => {
        const cw = lc.measureText(ch).width * K;
        const t = U.inv(w.t0 - 0.1 + j * 0.03, w.t0 + 0.25 + j * 0.03, S.lt);
        if (t <= 0) { x += cw; return; }
        const fall = Math.pow(1 - t, 2) * sz * 1.4;
        const wob = (1 - U.inv(0, 0.9, S.lt - w.t0 - j * 0.03)) * Math.sin((S.lt - w.t0) * 22 + j) * 0.08;
        const sc = 0.35 + 0.65 * U.outBack(t, 2.2);
        const settle = U.inv(0.6, 1, t) * (1 - Math.abs(wob) * 6);
        lc = settle > 0.92 ? A.c : Bm.c; lc.font = F(sz / K);
        lc.save(); lc.translate((x + cw / 2) / K, (w.y - sz * 0.35 - fall - by0) / K); lc.scale(sc * (1 + wob), sc * (1 - wob));
        lc.fillText(ch, -cw / 2 / K, sz * 0.35 / K); lc.restore();
        // trailing droplet
        if (t < 1) { lc = Bm.c; lc.beginPath(); lc.arc((x + cw / 2) / K, (w.y - sz * 0.9 - fall * 1.6 - by0) / K, sz * 0.09 / K * (1 - t), 0, 7); lc.fill(); }
        x += cw;
      });
    });
    const L = U.layer("vi-lm", sw, sh); lc = L.c;
    lc.filter = "blur(0.7px)"; lc.drawImage(A.cv, 0, 0); lc.filter = "blur(3px)"; lc.drawImage(Bm.cv, 0, 0); lc.filter = "none";
    // alpha threshold -> gooey merge
    const id = lc.getImageData(0, 0, sw, sh), d = id.data;
    for (let i = 3; i < d.length; i += 4) { const a = d[i]; d[i] = a < 112 ? 0 : a > 136 ? 255 : (a - 112) * 10.6; }
    lc.putImageData(id, 0, 0);
    // chrome fill
    lc.globalCompositeOperation = "source-in";
    const g = lc.createLinearGradient(0, 0, 0, sh);
    const lines = b.lines.map(l => (l.y - by0) / K);
    g.addColorStop(0, "#3a3360");
    lines.forEach(y => {
      const f = v => U.clamp(v / sh);
      g.addColorStop(f(y - sz * 0.85 / K), "#ffffff"); g.addColorStop(f(y - sz * 0.55 / K), "#cfc8f0"); g.addColorStop(f(y - sz * 0.42 / K), "#4a3f7c");
      g.addColorStop(f(y - sz * 0.36 / K), "#120c2a"); g.addColorStop(f(y - sz * 0.18 / K), "#6a5fb0"); g.addColorStop(f(y - sz * 0.02 / K), "#c4f4ff"); g.addColorStop(f(y + 6 / K), "#ffffff");
    });
    lc.fillStyle = g; lc.fillRect(0, 0, sw, sh);
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out;
    c.save(); c.filter = "blur(10px) brightness(0)"; c.globalAlpha = out * 0.6; c.drawImage(L.cv, 0, by0 + 14, 1080, sh * K); c.restore();
    c.imageSmoothingQuality = "high"; c.drawImage(L.cv, 0, by0, 1080, sh * K);
    c.restore();
  },
});
