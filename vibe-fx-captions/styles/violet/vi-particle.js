// Particle form: a swirl of glowing particles streams in and condenses into each word, which then sharpens into solid type.
VFX.style({
  id: "vi-particle", name: "Particle Form", bg: "violet", family: "reveal",
  fonts: ["Exo 2"],
  desc: "Thousands of glowing cyan particles spiral in from a vortex and condense into each word on its beat before it sharpens into solid white type.",
  use: "AI, science, data and magic-moment reels where words should materialise out of thin air.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 15 });
    if (!pg) return;
    const F = s => U.font(s, "Exo 2", 800);
    const b = VI.block(c, pg.words, { font: F, size: 124, maxW: 900, maxLines: 2, lh: 1.05, cy: VI.capY(S, 1230), upper: true });
    const sz = b.size, out = 1 - S.outP, K = 4;
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic";
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.25) return;
      const k = U.inv(w.t0 - 0.25, w.t0 + 0.25, S.lt);
      const solid = U.smooth(w.t0 + 0.1, w.t0 + 0.4, S.lt);
      if (solid < 1) {
        const ww = Math.ceil(w.width / K) + 2, hh = Math.ceil(sz * 1.1 / K);
        const L = U.layer("vi-pt", ww, hh); L.c.font = F(sz / K); L.c.textBaseline = "alphabetic"; L.c.fillStyle = "#fff";
        L.c.fillText(w.w, 1, hh * 0.8);
        const d = L.c.getImageData(0, 0, ww, hh).data;
        c.globalCompositeOperation = "lighter";
        for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) {
          if (d[(y * ww + x) * 4 + 3] < 120) continue;
          const h = U.hash(x * 3.7 + y * 11.3 + w.i), e = U.inOut(U.clamp((k - h * 0.35) / 0.65));
          const tx = w.x + x * K - K, ty = w.y - hh * 0.8 * K + y * K;
          const ang = h * 6.28 + (1 - e) * 4, rad = (1 - e) * (180 + 260 * U.hash(h * 9));
          const px = tx + Math.cos(ang) * rad, py = ty + Math.sin(ang) * rad * 0.6;
          c.globalAlpha = out * U.clamp(k * 4) * (1 - solid) * (0.5 + 0.5 * e);
          c.fillStyle = h > 0.8 ? "#ff6ad5" : "#7ff8ff";
          c.fillRect(px, py, K - 1, K - 1);
        }
        c.globalCompositeOperation = "source-over";
      }
      if (solid > 0) {
        c.save(); c.globalCompositeOperation = "lighter";
        for (let q = 0; q < 26; q++) {
          const h = U.hash(q * 5.3 + w.i * 17), life = ((S.lt * (0.3 + h * 0.4) + h) % 1);
          const px = w.x + U.hash(q * 2.1 + w.i) * w.width, py = w.y - sz * 0.4 + (U.hash(q * 9.7) - 0.5) * sz * 1.3 - life * 60;
          c.globalAlpha = out * solid * Math.sin(life * Math.PI) * 0.8; c.fillStyle = h > 0.7 ? "#ff6ad5" : "#7ff8ff";
          c.fillRect(px, py, 3, 3);
        }
        c.restore();
        c.globalAlpha = out * solid; c.font = F(sz);
        c.shadowColor = w.emph ? "#ff3fd8" : "#3ff5ff"; c.shadowBlur = 10 + 30 * (1 - solid);
        c.fillStyle = w.emph ? "#ffd2f6" : "#ffffff"; c.fillText(w.w, w.x, w.y); c.shadowBlur = 0;
      }
    });
    c.restore();
  },
});
