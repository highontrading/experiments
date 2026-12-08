// Glitter Script: chunky script letters are sprinkled full of rose-gold glitter that settles
// into place, twinkling, with star glints popping around the line.
VFX.style({
  id: "bp-glitter-script", name: "Glitter Script", bg: "blush-pink", family: "material",
  fonts: ["Lily Script One"],
  desc: "Chunky script letters fill up with sprinkled rose-gold and champagne glitter that twinkles, while four-point star glints pop around the line.",
  use: "Party looks, sparkle products, celebrations and festive hooks.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Lily Script One", 400);
    const size = BP.fitWords(c, S.words, 820, 138, F, 60);
    const L = BP.page(c, S, { max: 3, chars: 15, font: F(size), maxW: 860, lh: size * 1.1, cy: 1190, gap: size * 0.26 });
    if (!L) return;
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.06; if (dt <= 0) continue;
      const pad = size * 0.4, lw = Math.ceil(w.width + pad * 2), lh = Math.ceil(size * 1.75), by = size * 1.2;
      const Ly = U.layer("bp_glit" + (w.i % 6), lw, lh), x = Ly.c;
      x.font = F(size); x.textBaseline = "alphabetic";
      const fill = U.smooth(0.05, 0.4, dt);
      // base metallic
      const g = x.createLinearGradient(0, by - size, 0, by);
      if (w.emph) { g.addColorStop(0, "#ffb3cf"); g.addColorStop(0.5, "#e2306f"); g.addColorStop(1, "#8e0f42"); }
      else { g.addColorStop(0, "#fff1c8"); g.addColorStop(0.45, "#e2b356"); g.addColorStop(1, "#9a6a22"); }
      x.globalAlpha = fill; x.lineJoin = "round"; x.strokeStyle = "#5a1430"; x.lineWidth = 7; x.strokeText(w.w, pad, by);
      x.fillStyle = g; x.fillText(w.w, pad, by); x.globalAlpha = 1;
      x.globalCompositeOperation = fill > 0.02 ? "source-atop" : "source-over";
      if (fill <= 0.02) { x.fillStyle = "rgba(0,0,0,0.004)"; x.fillText(w.w, pad, by); x.globalCompositeOperation = "source-atop"; }
      // glitter specks (deterministic); each lands at its own time and twinkles
      const n = Math.floor(lw * lh / 45);
      for (let k = 0; k < n; k++) {
        const sd = w.i * 977 + k * 1.37;
        const px = U.hash(sd) * lw, py = U.hash(sd + 0.5) * lh;
        const land = U.hash(sd + 0.9) * 0.35;
        if (dt < land) continue;
        const tw = 0.45 + 0.55 * Math.max(0, Math.sin(S.t * (4 + U.hash(sd + 2) * 6) + k));
        const r = 1 + U.hash(sd + 3) * 2.2;
        const hue = U.hash(sd + 4);
        x.fillStyle = hue < 0.4 ? `rgba(255,252,240,${tw})` : hue < 0.7 ? `rgba(255,190,205,${tw})` : `rgba(140,90,30,${tw * 0.8})`;
        x.fillRect(px, py, r, r);
      }
      x.globalCompositeOperation = "source-over";
      c.save(); c.globalAlpha = out;
      c.shadowColor = "rgba(74,16,38,0.45)"; c.shadowBlur = 10; c.shadowOffsetY = 5;
      c.drawImage(Ly.cv, w.x - pad, w.y - by);
      c.restore();
      // star glints
      for (let j = 0; j < 3; j++) {
        const sd = w.i * 13 + j * 5.1;
        const t0 = 0.15 + U.hash(sd) * 0.9, per = 1.2;
        const ph = ((dt - t0) % per + per) % per;
        if (dt < t0) continue;
        const k = U.pulse(ph, 0, 0.45);
        if (k <= 0) continue;
        BP.sparkle(c, w.x + U.hash(sd + 1) * w.width, w.y - size * U.rnd(sd + 2, 0.1, 0.9), 22 * k * out, "#fffaf0", ph * 2);
      }
    }
  },
});
