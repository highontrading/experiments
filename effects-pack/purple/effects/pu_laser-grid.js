// Laser Grid: laser beams from two emitters sweep the studio, tracing a grid on the backdrop and a perspective grid on the floor, behind him.
FX.def("pu_laser-grid", {
  name: "Laser Grid", cat: "decor",
  desc: "Thin lilac laser beams fan out from two emitters through studio haze, tracing a glowing grid across the backdrop and a perspective grid on the floor behind him; a saffron scan line sweeps it before it cuts out.",
  use: "Tech, gaming, music or 'entering the system' beats: a show-lighting moment that turns the plain studio into a stage.",
  needs: ["cut"],
  pre: 0.02, post: 0.08,
  sfx: [["pv-riser", 0.0, -22], ["pv-whoosh", 0.04, -18, -0.4], ["pv-swipe", 0.16, -19, 0.4], ["pv-shimmer", 0.34, -19], ["pv-glow", 0.5, -18], ["pv-reverse", 0.94, -20]],
  setup(L) {
    const cv = el("canvas", "", L.IB);
    cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;" +
      "-webkit-mask-image:radial-gradient(80% 62% at 50% 56%,#000 45%,rgba(0,0,0,.38) 100%);mask-image:radial-gradient(80% 62% at 50% 56%,#000 45%,rgba(0,0,0,.38) 100%);";
    const dim = el("div", "abs", L.IB);   // darkens the paper a touch so the light reads (multiply-ish)
    dim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 45%,rgba(13,10,28,.10),rgba(13,10,28,.42));";
    L.IB.insertBefore(dim, cv);
    return { cv, g: cv.getContext("2d"), dim };
  },
  frame(k, L, s) {
    const g = s.g, lt = k.lt, d = k.d;
    L.cut(true);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1080, 1920);
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const dimA = k.env(0.25, 0.2);
    s.dim.style.opacity = dimA.toFixed(3);
    g.globalCompositeOperation = "lighter";
    const SEAM = 1508, VP = [540, 1040];
    const wallY = [], wallX = [];
    for (let y = SEAM - 128; y > 60; y -= 128) wallY.push(y);
    for (let x = 60; x <= 1020; x += 120) wallX.push(x);
    const flicker = (i) => 0.86 + 0.14 * Math.sin(lt * 53 + i * 2.1);
    const line = (x1, y1, x2, y2, a, w = 1.6, col = "220,211,255") => {
      if (a <= 0.003) return;
      g.strokeStyle = `rgba(${col},${(a * 0.10).toFixed(3)})`; g.lineWidth = w * 9; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = `rgba(${col},${(a * 0.22).toFixed(3)})`; g.lineWidth = w * 3.2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = `rgba(245,241,250,${(a * 0.85).toFixed(3)})`; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    };
    const dot = (x, y, r, a, col = "235,228,255") => {
      if (a <= 0.003) return;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); gr.addColorStop(0.25, `rgba(${col},${(a * 0.35).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    const gA = (1 - exE);
    // ---- haze: a soft volumetric glow over the paper
    const hz = g.createRadialGradient(540, 820, 40, 540, 820, 900);
    const ha = 0.16 * k.env(0.3, 0.2);
    hz.addColorStop(0, `rgba(185,168,242,${ha.toFixed(3)})`); hz.addColorStop(1, "rgba(185,168,242,0)");
    g.fillStyle = hz; g.fillRect(0, 0, 1080, 1920);
    const EL = [-30, 230], ER = [1110, 230];
    // ---- horizontal wall lines, traced by beams from the LEFT emitter (sweeping left -> right)
    wallY.forEach((y, j) => {
      const p = oCubic(clamp((lt - 0.04 - j * 0.035) / 0.36));
      if (p <= 0) return;
      const xe = lerp(0, 1080, p);
      line(0, y, xe, y, gA * flicker(j) * 0.8, 1.4);
      const beamA = (p < 1 ? 1 : Math.max(0, 1 - (lt - 0.04 - j * 0.035 - 0.36) / 0.25)) * gA;
      line(EL[0], EL[1], xe, y, beamA * 0.45, 1.0);
      if (p < 1) dot(xe, y, 46, beamA * 0.9);
    });
    // ---- vertical wall lines, traced by beams from the RIGHT emitter (sweeping top -> down)
    wallX.forEach((x, i) => {
      const p = oCubic(clamp((lt - 0.1 - i * 0.028) / 0.36));
      if (p <= 0) return;
      const ye = lerp(40, SEAM, p);
      line(x, 40, x, ye, gA * flicker(i + 9) * 0.7, 1.3);
      const beamA = (p < 1 ? 1 : Math.max(0, 1 - (lt - 0.1 - i * 0.028 - 0.36) / 0.25)) * gA;
      line(ER[0], ER[1], x, ye, beamA * 0.4, 1.0);
      if (p < 1) dot(x, ye, 42, beamA * 0.85);
    });
    // ---- seam line (bright) + floor perspective grid, revealed from the seam toward camera
    const fp = oCubic(clamp((lt - 0.22) / 0.4));
    if (fp > 0) {
      line(0, SEAM, 1080, SEAM, gA * 0.95, 1.8);
      const yMax = lerp(SEAM, 1920, fp);
      for (let x = -900; x <= 1980; x += 120) {           // rays from the vanishing point
        const t = (yMax - VP[1]) / (SEAM - VP[1]);
        const xb = VP[0] + (x - VP[0]) * t;
        line(x, SEAM, xb, yMax, gA * 0.6, 1.2);
      }
      [0.07, 0.17, 0.31, 0.5, 0.76].forEach((q, i) => {    // depth lines, perspective spaced
        const y = SEAM + (1920 - SEAM) * q;
        if (y > yMax) return;
        line(0, y, 1080, y, gA * 0.55 * (0.7 + 0.3 * q), 1.2 + q);
      });
    }
    // ---- emitter flares
    const ea = k.env(0.1, 0.22) * (1 - exE);
    dot(EL[0] + 30, EL[1], 140, 0.55 * ea); dot(ER[0] - 30, ER[1], 140, 0.55 * ea);
    // ---- saffron scan line sweeps down the wall and over the floor (the one warm hit)
    const sc = ioCubic(clamp((lt - 0.5) / 0.42));
    if (sc > 0 && sc < 1) {
      const y = lerp(60, 1900, sc);
      const a = Math.sin(sc * Math.PI) * gA;
      const band = g.createLinearGradient(0, y - 90, 0, y + 90);
      band.addColorStop(0, "rgba(255,181,71,0)"); band.addColorStop(0.5, `rgba(255,181,71,${(a * 0.16).toFixed(3)})`); band.addColorStop(1, "rgba(255,181,71,0)");
      g.fillStyle = band; g.fillRect(0, y - 90, 1080, 180);
      line(0, y, 1080, y, a * 0.9, 2.2, "255,181,71");
      g.strokeStyle = `rgba(255,181,71,${(a * 0.9).toFixed(3)})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke();
    }
    g.globalCompositeOperation = "source-over";
  },
});
