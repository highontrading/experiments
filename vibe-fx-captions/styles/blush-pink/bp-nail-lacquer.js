// Nail Lacquer: cherry-red polish letters painted on in three brush strokes (centre, then the
// two sides), finished with a wet high-gloss shine that glides across.
VFX.style({
  id: "bp-nail-lacquer", name: "Nail Lacquer", bg: "blush-pink", family: "material",
  fonts: ["Shrikhand"],
  desc: "Each word is painted on like nail polish in three brush strokes, then sealed with a wet, high-gloss cherry shine that glides across it.",
  use: "Nails, beauty swatches, colour talk and glossy product moments.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Shrikhand", 400);
    const size = BP.fitWords(c, S.words, 820, 136, F, 60);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 860, lh: size * 1.16, cy: 820, gap: size * 0.3 });
    if (!L) return;
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.06; if (dt <= 0) continue;
      const pad = size * 0.4, lw = Math.ceil(w.width + pad * 2), lh = Math.ceil(size * 1.7), by = size * 1.15;
      const Ly = U.layer("bp_nail" + (w.i % 6), lw, lh), x = Ly.c;
      x.font = F(size); x.textBaseline = "alphabetic";
      const col = w.emph ? "#e0115f" : "#c8102e";
      // lacquer body with depth
      const g = x.createLinearGradient(0, by - size, 0, by + size * 0.2);
      g.addColorStop(0, w.emph ? "#ff4d8d" : "#f0284a"); g.addColorStop(0.55, col); g.addColorStop(1, w.emph ? "#8c0b3c" : "#7e0a1d");
      x.fillStyle = g; x.fillText(w.w, pad, by);
      x.globalCompositeOperation = "source-atop";
      // wet highlights: soft top band + glossy sweep
      const hg = x.createLinearGradient(0, by - size * 0.85, 0, by - size * 0.35);
      hg.addColorStop(0, "rgba(255,255,255,0.65)"); hg.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = hg; x.fillRect(0, 0, lw, by - size * 0.35);
      const sx = (U.inv(0.3, 1.1, dt) * 1.6 - 0.3) * lw;
      x.save(); x.translate(sx, 0); x.rotate(0.35); x.fillStyle = "rgba(255,255,255,0.7)"; x.fillRect(-14, -50, 22, lh + 100); x.fillStyle = "rgba(255,255,255,0.3)"; x.fillRect(16, -50, 8, lh + 100); x.restore();
      x.globalCompositeOperation = "destination-in";
      // three brush strokes: centre, left, right
      const s1 = U.inOut(U.inv(0, 0.14, dt)), s2 = U.inOut(U.inv(0.1, 0.24, dt)), s3 = U.inOut(U.inv(0.18, 0.32, dt));
      const third = lw / 3;
      x.fillStyle = "#000";
      x.beginPath();
      const stroke = (x0, x1, k) => { if (k <= 0) return; const h = lh * k; x.moveTo(x0, lh); x.lineTo(x1, lh); x.lineTo(x1, lh - h); x.quadraticCurveTo((x0 + x1) / 2, lh - h - 30, x0, lh - h); x.closePath(); };
      stroke(third - 6, third * 2 + 6, s1); stroke(-2, third + 6, s2); stroke(third * 2 - 6, lw + 2, s3);
      x.fill();
      c.save(); c.globalAlpha = out;
      c.shadowColor = "rgba(90,0,20,0.35)"; c.shadowBlur = 16; c.shadowOffsetY = 8;
      c.drawImage(Ly.cv, w.x - pad, w.y - by);
      c.restore();
    }
  },
});
