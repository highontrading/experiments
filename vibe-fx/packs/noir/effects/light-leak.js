// Light Leak: a warm film light leak blooms in from the left edge, burns across the frame (hot cream core, amber body,
// ember fringe, edge burn and a faint anamorphic streak) and flares out on the right. Screen-blended, never muddy.
FX.def("light-leak", {
  name: "Light Leak", cat: "camera",
  desc: "A warm film light leak blooms in from the edge of frame, burns across the shot with a hot cream core, amber body and ember fringe, and flares out the other side.",
  use: "Transitions, memories, dreamy or golden-hour moments; a warm wipe between two beats.",
  needs: [],
  params: { warmth: 1 },   // colour of the leak: 0 = neutral white light, 1 = warm amber/ember (default), up to 1.5 = deeper orange
  pre: 0.02, post: 0.12,
  sfx: [["pv-glow", 0.0, -16], ["pv-whoosh", 0.04, -22, -0.6], ["pv-shimmer", 0.3, -20, 0.2], ["pv-reverse", 0.86, -24, 0.6]],
  setup(L) {
    const cv = el("canvas", "", L.OV);
    cv.width = 540; cv.height = 960;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    const W = clamp(+this.params.warmth, 0, 1.5);
    // tint an "r,g,b" colour by the warmth: saturation is scaled around its luminance (exactly unchanged at 1)
    const tc = (c) => { if (W === 1) return c; const v = c.split(",").map(Number), y = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
      return v.map(ch => Math.round(clamp(y + (ch - y) * W, 0, 255))).join(","); };
    return { cv, g: cv.getContext("2d"), tc, W };
  },
  frame(k, L, s) {
    const g = s.g, Wc = 540, Hc = 960, tc = s.tc;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, Wc, Hc);
    const lt = k.lt, d = k.d;
    const bloom = oCubic(clamp((lt + 0.02) / 0.3));          // fast bloom in
    const fadeOut = 1 - iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const I = bloom * Math.max(0, fadeOut);
    if (I <= 0.001) { L.video({}); return; }
    const sweep = ioSine(clamp((lt + 0.05) / (d + 0.1)));    // travels the whole window
    g.globalCompositeOperation = "lighter";
    // an elliptical gradient blob (half-res canvas coordinates)
    const blob = (x, y, rx, ry, rot, stops, a) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx / ry, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, ry);
      stops.forEach(([o, c, al]) => gr.addColorStop(o, `rgba(${tc(c)},${(al * a).toFixed(4)})`));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ry, 0, 6.283); g.fill(); g.restore();
    };
    const warm = [[0, "255,214,160", 0.55], [0.35, "255,150,70", 0.38], [0.7, "255,90,31", 0.16], [1, "255,70,20", 0]];
    const core = [[0, "255,244,222", 0.75], [0.5, "255,214,160", 0.3], [1, "255,190,120", 0]];
    // primary leak sweeping left -> right, slightly diagonal
    const px = lerp(-120, 640, sweep), py = lerp(300, 420, sweep);
    blob(px, py, 360, 210, -0.5, warm, I);
    blob(px + 20, py + 10, 150, 90, -0.5, core, I * 0.85);
    // secondary amber body, lower and slower, drifting the other way up
    const sx = lerp(-60, 420, ioSine(clamp(lt / (d + 0.1)))), sy = lerp(780, 600, sweep);
    blob(sx, sy, 300, 240, 0.3, [[0, "255,170,90", 0.32], [0.6, "255,110,40", 0.14], [1, "255,90,31", 0]], I);
    // film edge burn on the side the leak is nearest to
    const eb = (side, a) => { const gr = g.createLinearGradient(side ? Wc : 0, 0, side ? Wc - 160 : 160, 0);
      gr.addColorStop(0, `rgba(${tc("255,120,50")},${(0.42 * a).toFixed(4)})`); gr.addColorStop(0.5, `rgba(${tc("255,90,31")},${(0.12 * a).toFixed(4)})`); gr.addColorStop(1, `rgba(${tc("255,90,31")},0)`);
      g.fillStyle = gr; g.fillRect(side ? Wc - 160 : 0, 0, 160, Hc); };
    eb(0, I * (1 - sweep) * 1.1); eb(1, I * sweep * 1.1);
    // faint anamorphic streak through the hot core
    const st = g.createLinearGradient(0, 0, Wc, 0);
    st.addColorStop(0, `rgba(${tc("255,200,150")},0)`); st.addColorStop(clamp(px / Wc, 0.05, 0.95), `rgba(${tc("255,226,190")},${(0.28 * I).toFixed(4)})`); st.addColorStop(1, `rgba(${tc("255,200,150")},0)`);
    g.fillStyle = st; g.fillRect(0, py + 6, Wc, 3);
    g.fillStyle = `rgba(${tc("255,214,170")},${(0.06 * I).toFixed(4)})`; g.fillRect(0, py + 2, Wc, 11);
    // overall exposure lift peaks as the core crosses the centre
    const peak = I * Math.exp(-(((sweep - 0.45) / 0.22) ** 2));
    g.fillStyle = `rgba(${tc("255,232,205")},${(0.07 * peak).toFixed(4)})`; g.fillRect(0, 0, Wc, Hc);
    g.globalCompositeOperation = "source-over";
    L.video({ filter: `brightness(${(1 + 0.06 * I + 0.06 * peak).toFixed(3)}) sepia(${(0.1 * I * s.W).toFixed(3)}) saturate(${(1 + 0.08 * I).toFixed(3)})` });
    L.grade({ vignette: 1 - 0.3 * peak });
  },
});
