// Lenticular: a ridged lenticular postcard floats in front of him; each word flips into view through
// the ridges as if the card were tilted, and the printed words keep flipping between two colourways.
VFX.style({
  id: "pvi-lenticular", name: "Lenticular", bg: "violet", collection: "poster", family: "reveal",
  fonts: ["Chonburi", "Space Mono"],
  desc: "A ridged lenticular postcard floats in front of him; each word flips into view strip by strip as if the card were being tilted, and the printed line keeps shimmering between a pink-on-acid and a mint-on-indigo colourway.",
  use: "Retro-tech, collectible and 'two sides' lines; anything with a twist.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const X0 = 70, Y0 = 860, CW = 940, CH = 600;
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    const F = s => U.font(s, "Chonburi", 400);
    const G = PVI.stack(c, S.words, { id: "lnt", font: F, maxW: CW - 100, maxH: CH - 140, maxSize: 150, lh: 1.0, cy: Y0 + CH / 2 + 10, gap: 0.24, upper: false, capH: 0.7 });
    // the two prints
    const print = (key, bg, ink, pat) => {
      const L = U.layer(key, CW, CH), lc = L.c;
      if (Array.isArray(bg)) { const g = lc.createLinearGradient(0, 0, CW, CH); bg.forEach((col, i) => g.addColorStop(i / (bg.length - 1), col)); lc.fillStyle = g; } else lc.fillStyle = bg;
      lc.fillRect(0, 0, CW, CH);
      lc.fillStyle = pat; for (let y = 20; y < CH; y += 46) for (let x = 20 + (y / 46 % 2) * 23; x < CW; x += 46) { PVI.sparkleStart(lc, x, y, 7); }
      lc.textBaseline = "alphabetic"; lc.fillStyle = ink;
      G.all.forEach(w => { lc.font = F(w.size); lc.fillText(w.w, w.x - X0, w.base - Y0); });
      return L.cv;
    };
    const A = print("pvi-lnt-a", C.acid, C.pink, "rgba(255,61,154,0.25)");
    const B = print("pvi-lnt-b", "#22125e", C.mint, "rgba(94,242,194,0.25)");
    const blank = print("pvi-lnt-c", ["#c9b8ff", "#ffb3e6", "#ffd9a0"], "rgba(0,0,0,0)", "rgba(40,20,110,0.3)");
    // per-strip view: which print shows in each ridge (tilt wave sweeps across)
    const ridge = 12, tilt = Math.sin(S.t * 1.4) * 0.5 + 0.5;
    c.save(); c.globalAlpha = k0 * out; c.translate(0, (1 - k0) * 80);
    c.save(); c.shadowColor = "rgba(8,2,30,0.6)"; c.shadowBlur = 40; c.shadowOffsetY = 24; c.fillStyle = "#000"; c.fillRect(X0, Y0, CW, CH); c.restore();
    for (let x = 0; x < CW; x += ridge) {
      // which words cover this strip, and their reveal progress
      const sxp = X0 + x;
      const flip = (U.clamp(tilt * 1.4 - 0.2 + (x / CW - 0.5) * 0.5));
      // base: blank, then word prints where revealed
      c.drawImage(blank, x, 0, ridge, CH, sxp, Y0, ridge, CH);
      const src = flip > 0.5 ? A : B;
      G.all.forEach(w => {
        if (sxp + ridge < w.x - 20 || sxp > w.x + w.width + 20) return;
        const k = PVI.k(w, S.lt, 0.35, 0.05);
        const rel = (sxp - w.x) / Math.max(1, w.width);
        if (k <= 0 || rel > k * 1.3 - 0.15 + (U.hash(x * 0.37) - 0.5) * 0.2) return;
        const y0 = w.base - w.size * 0.95 - Y0, h = w.size * 1.25;
        c.drawImage(src, x, y0, ridge, h, sxp, Y0 + y0, ridge, h);
      });
      // ridge shading
      const g = c.createLinearGradient(sxp, 0, sxp + ridge, 0);
      g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(0.4, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,30,0.22)");
      c.fillStyle = g; c.fillRect(sxp, Y0, ridge, CH);
    }
    // gloss sweep
    c.globalCompositeOperation = "screen";
    const gx = X0 - 300 + tilt * (CW + 600);
    const gg = c.createLinearGradient(gx - 160, Y0, gx + 160, Y0 + CH); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(0.5, "rgba(255,255,255,0.35)"); gg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gg; c.fillRect(X0, Y0, CW, CH);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "rgba(27,17,80,0.8)"; c.font = U.font(18, "Space Mono", 700); c.letterSpacing = "4px"; c.fillText("LENTICULAR  ·  TILT ME", X0 + 24, Y0 + CH - 22);
    c.restore();
    PVI.grain(c, S, 0.08);
  },
});
