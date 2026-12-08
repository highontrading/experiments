// Woven Type: the camera tilts down to the Persian rug and a word weaves itself into it in perspective: wool weft threads
// shuttle across row by row, passing over and under the rug's warp, under his legs; then the threads pull out and we tilt back.
FX.def("cs_woven-type", {
  name: "Woven Type", cat: "text",
  desc: "The camera dips to the Persian rug and a word weaves itself into the pile in true perspective: cream wool threads shuttle across row by row like a loom, passing over and under the rug's warp with a vermilion border thread, tucked under his legs, then pull back out.",
  use: "Craft, heritage and 'made by hand' titles, or any word that should feel stitched into the place rather than laid on top.",
  needs: ["cut"],
  params: { word: "MADE" },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -19, 0.2], ["pv-typing", 0.12, -20, 0.3], ["pv-swipe", 0.18, -22, 0.4], ["pv-shimmer", 0.5, -22, 0.3], ["pv-reverse", 0.86, -21, 0.3]],
  setup(L) {
    const word = (this.params.word || "MADE").toUpperCase();
    const TW = 1240, TH = 400;
    // mirror strip that continues the rug below the frame while the camera is tilted down (sits under the caption area)
    const mir = el("div", "abs", L.IB);
    mir.style.cssText = "left:0;top:1920px;width:1080px;height:1920px;transform:scaleY(-1);transform-origin:50% 0;top:3840px;";
    mir.style.top = "3840px"; mir.style.filter = "blur(9px) brightness(.85)";
    const tc = el("div", "abs", L.IB); tc.style.cssText = "left:0;top:1780px;width:1080px;height:200px;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);-webkit-mask-image:linear-gradient(180deg,transparent,#000 70%);mask-image:linear-gradient(180deg,transparent,#000 70%);";
    const mfade = el("div", "abs", L.IB); mfade.style.cssText = "left:0;top:1920px;width:1080px;height:320px;background:linear-gradient(180deg, rgba(20,10,4,.1), rgba(20,10,4,.6));";
    // the woven texture lives on a canvas laid on the floor plane
    const stage = el("div", "abs", L.IB);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1100px;perspective-origin:560px 1100px;";
    const cv = el("canvas", "", stage); cv.width = TW; cv.height = TH;
    cv.style.cssText = `position:absolute;left:${712 - TW / 2}px;top:${1690 - TH / 2}px;width:${TW}px;height:${TH}px;transform-origin:50% 50%;`;
    const g = cv.getContext("2d");
    // letter mask
    const mk = document.createElement("canvas"); mk.width = TW; mk.height = TH;
    const m = mk.getContext("2d");
    m.fillStyle = "#000"; m.textAlign = "center"; m.textBaseline = "middle";
    let fs = 300; m.font = `900 ${fs}px 'Inter Display', Inter, sans-serif`;
    while (m.measureText(word).width > TW - 120 && fs > 120) { fs -= 10; m.font = `900 ${fs}px 'Inter Display', Inter, sans-serif`; }
    m.fillText(word, TW / 2, TH / 2 - 10);
    const shade = rng(91);
    return { tc, mfade, mir, stage, cv, g, mk, TW, TH, fs, word, seed: shade() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g, TW = s.TW, TH = s.TH;
    // camera: tilt down to the rug, hold, tilt back up to rest exactly at t1
    const down = oCubic(clamp(lt / 0.3)), up = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const tilt = Math.min(down, 1 - up) * (lt <= d ? 1 : 0);
    L.cam({ y: -280 * tilt });
    L.frameEl(s.mir);
    s.mir.style.display = s.mfade.style.display = s.tc.style.display = tilt > 0.001 ? "block" : "none";
    L.cut(true);
    // the font may not be measured until it loads: redraw the mask once
    if (!s.ok) { const m = s.mk.getContext("2d"); m.clearRect(0, 0, TW, TH); m.font = `900 ${s.fs}px 'Inter Display', Inter, sans-serif`;
      m.textAlign = "center"; m.textBaseline = "middle"; m.fillText(s.word, TW / 2, TH / 2 - 10); s.ok = document.fonts.check(`900 40px 'Inter Display'`); }
    // weave: rows of weft threads shuttle across (alternating direction), over-under against a 22 px warp
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, TW, TH);
    const ROW = 9, WARP = 18, rows = Math.ceil(TH / ROW);
    const out = clamp((lt - (d - 0.24)) / 0.18);
    for (let r = 0; r < rows; r++) {
      const y = r * ROW;
      const t0 = 0.08 + (r / rows) * 0.34;
      const p = oCubic(clamp((lt - t0) / 0.2));
      const po = iCubic(clamp(out * 1.6 - (1 - r / rows) * 0.6));
      const ltr = r % 2 === 0;
      let a = 0, b = TW * p;                 // revealed span
      if (!ltr) { a = TW * (1 - p); b = TW; }
      if (po > 0) { if (ltr) a = Math.max(a, TW * po); else b = Math.min(b, TW * (1 - po)); }
      if (b - a < 1) continue;
      for (let x = 0; x < TW; x += WARP) {
        const over = ((x / WARP) + r) % 2 === 0;
        if (!over) continue;
        const x0 = Math.max(x, a), x1 = Math.min(x + WARP * 2 - 4, b);   // an over-float spans two warps
        if (x1 - x0 < 2) continue;
        // round wool: a tiny vertical gradient on each float, shade at its ends where it dives under
        const gr = g.createLinearGradient(0, y, 0, y + ROW - 1);
        gr.addColorStop(0, "#FBF2E2"); gr.addColorStop(0.45, "#EFE2CB"); gr.addColorStop(1, "#B9A27F");
        g.fillStyle = gr;
        g.beginPath(); g.roundRect(x0, y + 1, x1 - x0, ROW - 2, 4); g.fill();
        g.fillStyle = "rgba(60,36,18,.22)"; g.fillRect(x0, y + 1, 3, ROW - 2); g.fillRect(x1 - 3, y + 1, 3, ROW - 2);
      }
      // the shuttle: a bright head on the leading end of the thread while it travels
      if (p > 0 && p < 1) { const hx = ltr ? b : a; g.fillStyle = "rgba(255,244,226,.95)"; g.beginPath(); g.ellipse(hx, y + ROW / 2, 9, 5, 0, 0, 7); g.fill(); }
    }
    // keep only the letters (plus a soft fibre halo)
    g.globalCompositeOperation = "destination-in"; g.drawImage(s.mk, 0, 0);
    // vermilion border thread under the word, woven the same way
    g.globalCompositeOperation = "source-over";
    const bp = oCubic(clamp((lt - 0.36) / 0.3)) * (1 - iCubic(clamp(out * 1.4)));
    if (bp > 0) { const y = TH - 34, len = (TW - 260) * bp, x0 = 130;
      for (let x = 0; x < len; x += WARP * 2) { const w = Math.min(WARP + 10, len - x);
        const gr = g.createLinearGradient(0, y, 0, y + 12); gr.addColorStop(0, "#F07A50"); gr.addColorStop(0.5, "#E4572E"); gr.addColorStop(1, "#9C3416");
        g.fillStyle = gr; g.beginPath(); g.roundRect(x0 + x, y, w, 12, 5); g.fill(); } }
    // threads sit IN the pile: soft contact shadow on the far side (away from the window), rug haze over everything
    g.globalCompositeOperation = "destination-over";
    g.save(); g.filter = "blur(3px)"; g.globalAlpha = 0.6; g.drawImage(g.canvas, -3, 4); g.restore();
    g.globalCompositeOperation = "source-atop";
    const lg = g.createLinearGradient(0, 0, TW, 0); lg.addColorStop(0, "rgba(40,22,10,.28)"); lg.addColorStop(0.6, "rgba(255,230,190,0)"); lg.addColorStop(1, "rgba(255,226,180,.18)");
    g.fillStyle = lg; g.fillRect(0, 0, TW, TH);
    g.globalCompositeOperation = "source-over";
    // lay it on the floor along the rug's long axis
    s.cv.style.transform = `rotateX(58deg) rotateZ(-39deg) scale(0.5)`;
    s.cv.style.opacity = Math.min(clamp(lt / 0.05), 1 - clamp((lt - d) / 0.05)).toFixed(3);
  },
});
