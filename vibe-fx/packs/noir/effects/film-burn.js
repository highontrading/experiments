// Film Burn: a warm light leak blooms in from the edge, burns white-hot across the frame with film flicker, gate weave
// and dust, then recedes and leaves the shot clean.
FX.def("film-burn", {
  name: "Film Burn", cat: "camera",
  desc: "A warm film burn blooms in from the right edge: ember and amber light leaks roll across the frame, flare white-hot with flicker, gate weave and dust, then burn away to leave the shot clean.",
  use: "Transitions, finales and nostalgic beats: a warm analogue flare that hides a cut or closes a story.",
  needs: [],
  pre: 0.0, post: 0.08,
  sfx: [["pv-riser", 0.0, -22], ["pv-whoosh", 0.14, -17], ["pv-glow", 0.4, -16], ["pv-shimmer", 0.5, -21], ["pv-reverse", 1.15, -23]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    const lo = document.createElement("canvas"); lo.width = 216; lo.height = 384;     // low-res buffer = soft, organic light
    const dust = el("canvas", "", L.OV); dust.width = 1080; dust.height = 1920;
    dust.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;";
    return { cv, g: cv.getContext("2d"), lo, lg: lo.getContext("2d"), dust, dg: dust.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // burn intensity envelope: blooms fast, peaks, recedes, with a small after-flare
    const main = oCubic(clamp(lt / 0.42)) * (1 - ioCubic(clamp((lt - 0.62) / 0.6)));
    const after = Math.sin(clamp((lt - 1.0) / 0.42) * Math.PI) * 0.35;
    const flick = 0.88 + 0.12 * Math.sin(lt * 61) * Math.sin(lt * 23 + 1.3);
    const I = clamp((main + after) * flick) * (1 - clamp((lt - (d - 0.12)) / 0.12));
    // sweep: the hot zone travels from the right edge across to the left
    const sw = ioSine(clamp(lt / 1.2));
    const g = s.lg, W2 = 216, H2 = 384;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W2, H2);
    g.fillStyle = "#000"; g.fillRect(0, 0, W2, H2);
    g.globalCompositeOperation = "screen";     // screen, not add: no clipping to neon yellow
    const blob = (x, y, r, a, cols) => {
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      cols.forEach(([o, c]) => rg.addColorStop(o, c.replace("A", a.toFixed(3))));
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    const hot = [[0, "rgba(255,238,218,A)"], [0.22, "rgba(255,158,96,A)"], [0.55, "rgba(255,90,31,A)"], [0.8, "rgba(110,20,4,A)"], [1, "rgba(60,8,0,0)"]];
    const warm = [[0, "rgba(255,128,64,A)"], [0.5, "rgba(230,72,22,A)"], [1, "rgba(80,12,0,0)"]];
    const r = rng(7);
    for (let i = 0; i < 7; i++) {
      const ph = r() * 6.28, sp = 0.6 + r() * 1.4, oy = r();
      const x = lerp(W2 + 30, 40, sw) + Math.sin(lt * sp * 3 + ph) * 22 + (r() - 0.5) * 70;
      const y = oy * H2 + Math.sin(lt * sp * 2 + ph * 2) * 30;
      const rad = (55 + r() * 70) * (0.6 + 0.6 * I);
      blob(x, y, rad * (i < 3 ? 0.8 : 1), (i < 3 ? 0.6 + r() * 0.3 : 0.3 + r() * 0.3) * I, i < 3 ? hot : warm);
    }
    // vertical leak band along the right gate edge
    const band = g.createLinearGradient(W2, 0, W2 - 90, 0);
    band.addColorStop(0, `rgba(255,120,50,${(0.8 * I).toFixed(3)})`); band.addColorStop(0.4, `rgba(255,90,31,${(0.35 * I).toFixed(3)})`); band.addColorStop(1, "rgba(255,90,31,0)");
    g.fillStyle = band; g.fillRect(0, 0, W2, H2);
    // white-hot core wash at the peak
    const core = clamp((I - 0.7) / 0.3);
    if (core > 0) { g.fillStyle = `rgba(255,232,212,${(0.4 * core).toFixed(3)})`; g.fillRect(0, 0, W2, H2); }
    // upscale to the frame (smooth) and screen over the footage
    const c = s.g; c.clearRect(0, 0, 1080, 1920);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.filter = "blur(10px)"; c.drawImage(s.lo, -20, -20, 1120, 1960); c.filter = "none";
    s.cv.style.opacity = I > 0.002 ? 1 : 0;
    // footage: gentle warm overexposure + gate weave while burning
    L.video({ filter: `brightness(${(1 + 0.22 * I).toFixed(3)}) sepia(${(0.25 * I).toFixed(3)}) contrast(${(1 - 0.06 * I).toFixed(3)})` });
    if (I > 0.01) { const rw = rng(k.F * 7 + 3); L.cam({ x: (rw() - 0.5) * 3 * I, y: (rw() - 0.5) * 4 * I, s: 1 + 0.012 * I, ox: 540, oy: 960 }); }
    // dust + a hairline scratch (on film, they flicker frame to frame)
    const dg = s.dg; dg.clearRect(0, 0, 1080, 1920);
    if (I > 0.15) {
      const rd = rng(k.F * 131 + 17);
      dg.fillStyle = "rgba(20,16,12,.55)";
      for (let i = 0; i < 9; i++) { const x = rd() * 1080, y = rd() * 1920, rr = 1 + rd() * 3.5;
        dg.globalAlpha = I * (0.3 + rd() * 0.5); dg.beginPath(); dg.ellipse(x, y, rr, rr * (0.6 + rd()), rd() * 3, 0, Math.PI * 2); dg.fill(); }
      if (rd() > 0.45) { dg.globalAlpha = 0.35 * I; dg.fillStyle = "rgba(242,237,227,1)"; dg.fillRect(120 + rd() * 840, 0, 1.4, 1920); }
      dg.globalAlpha = 1;
    }
  },
});
