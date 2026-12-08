// Chrome type: heavy wide caps in polished chrome (horizon reflection), each word rises in and a specular glint sweeps across it.
VFX.style({
  id: "vi-chrome", name: "Chrome Type", bg: "violet", family: "material",
  fonts: ["Unbounded"],
  desc: "Wide, heavy capitals in mirror-polished chrome with a horizon reflection; each word rises into place and a bright glint sweeps across it.",
  use: "Product launches, tech drops and anything that should feel expensive and Y2K-futuristic.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 14 });
    if (!pg) return;
    const F = s => U.font(s, "Unbounded", 900);
    const b = VI.block(c, pg.words, { font: F, size: 118, maxW: 900, maxLines: 2, lh: 1.08, cy: VI.capY(S, 1240), upper: true });
    const out = 1 - S.outP, sz = b.size;
    const L = U.layer("vi-chrome");
    const lc = L.c; lc.font = F(sz); lc.textBaseline = "alphabetic";
    const ws = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.05);
    // shadow + dark rim on main canvas
    c.save(); c.font = F(sz); c.globalAlpha = out;
    ws.forEach(w => {
      const k = U.outBack(U.inv(w.t0 - 0.05, w.t0 + 0.28, S.lt), 1.4);
      const dy = (1 - k) * sz * 0.5;
      c.globalAlpha = out * U.clamp(k * 2);
      c.shadowColor = "rgba(8,4,30,0.75)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
      c.lineJoin = "round"; c.lineWidth = sz * 0.11; c.strokeStyle = "#0e0a24"; c.strokeText(w.w, w.x, w.y + dy);
      c.shadowColor = "transparent";
      c.lineWidth = sz * 0.05; c.strokeStyle = "#b9b0e6"; c.strokeText(w.w, w.x, w.y + dy);
      // chrome fill in the layer
      lc.globalAlpha = U.clamp(k * 2);
      lc.fillStyle = VI.chrome(lc, w.y + dy - sz * 0.74, w.y + dy + sz * 0.02, w.emph ? "#ff9cf0" : "#9fd8ff");
      lc.fillText(w.w, w.x, w.y + dy);
    });
    c.restore();
    // glints, clipped to the letters
    lc.globalCompositeOperation = "source-atop"; lc.globalAlpha = 1;
    ws.forEach(w => {
      const g = U.inv(w.t0 + 0.1, w.t0 + 0.7, S.lt); if (g <= 0 || g >= 1) return;
      const x = w.x - sz + (w.width + sz * 2) * U.inOut(g);
      const gr = lc.createLinearGradient(x - sz * 0.5, 0, x + sz * 0.5, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      lc.save(); lc.translate(x, w.y); lc.transform(1, 0, -0.45, 1, 0, 0); lc.translate(-x, -w.y);
      lc.fillStyle = gr; lc.fillRect(x - sz * 0.5, w.y - sz, sz, sz * 1.2); lc.restore();
    });
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    // star sparkle on the newest word
    const nw = ws[ws.length - 1];
    if (nw) {
      const sp = U.pulse(S.lt, nw.t0 + 0.25, 0.45);
      if (sp > 0) {
        const x = nw.x + nw.width - sz * 0.15, y = nw.y - sz * 0.72, r = sz * 0.45 * sp;
        c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "#ffffff"; c.shadowColor = "#d9ccff"; c.shadowBlur = 20;
        c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r * 0.22, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r * 0.22, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
        c.beginPath(); c.moveTo(x - r * 0.7, y); c.quadraticCurveTo(x, y, x, y - r * 0.12); c.quadraticCurveTo(x, y, x + r * 0.7, y); c.quadraticCurveTo(x, y, x, y + r * 0.12); c.quadraticCurveTo(x, y, x - r * 0.7, y); c.fill();
        c.restore();
      }
    }
  },
});
