// Lens Reflection: a whip-zoom lands on his sunglasses; a Riviera sunset (ember sun, claret sea, cream serif word) is
// reflected in both lenses with convex distortion, a slow sinking sun and a sliding glass glint, then whips back out.
FX.def("pk_lens-reflection", {
  name: "Lens Reflection", cat: "person",
  desc: "A whip-zoom lands on his sunglasses and a Riviera sunset appears reflected in both lenses: bowed horizon, ember sun sinking into a glittering claret sea and a cream serif word, all bent by the convex glass with a glint sliding across before the camera whips back out.",
  use: "Destinations, dreams, 'what he's seeing' and mood beats: a cinematic way to put a place or a word in the subject's eyes.",
  needs: ["head"],
  params: { word: "Riviera", foot: 18 },
  pre: 0.02, post: 0.1,
  sfx: [["whoosh-fast", 0.0, -15], ["zoom", 0.06, -20], ["pv-glow", 0.3, -21], ["pv-shimmer", 0.42, -20, 0.2], ["pv-pad", 0.5, -25], ["pv-reverse", 0.94, -18], ["whoosh-fast", 1.04, -19]],
  setup(L) {
    const P = this.params;
    const cv = el("canvas", "", L.OV); cv.width = W; cv.height = H; cv.style.cssText = "position:absolute;left:0;top:0;";
    // offscreen scene buffer (the thing being reflected), redrawn each frame (sun + glitter move)
    const sc = document.createElement("canvas"); sc.width = 720; sc.height = 360;
    const lb = document.createElement("canvas"); lb.width = 400; lb.height = 260;
    return { cv, g: cv.getContext("2d"), sc, sg: sc.getContext("2d"), lb, lg: lb.getContext("2d"), word: P.word, F0: P.foot,
      lenses: [[479.8, 437.6, 40.4, 27.4, 5], [539.8, 437.4, 41, 27.8, 5]],
      // measured sunglasses position per footage frame (the head nods; the track box does not)
      GY: [442.7, 442.7, 442.7, 442.6, 442.6, 442.2, 442.2, 442.2, 441.8, 441.8, 441.6, 441.6, 440.8, 440.2, 439.6, 438.2, 437.2, 436.0, 434.6, 433.2, 431.9, 430.8, 429.8, 429.3, 428.7, 428.7, 428.8, 428.8, 429.3, 430.0, 430.5, 431.1, 431.8, 432.6],
      GX: [533.0, 533.0, 532.5, 532.5, 532.0, 531.5, 531.2, 531.0, 530.5, 530.5, 530.0, 530.0, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.5, 529.0, 528.5, 527.5, 527.0, 526.0, 525.0, 524.0, 522.5, 521.0, 519.0, 517.0] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // ---- camera: whip in, slow push, whip out (scale in log space)
    const SMAX = 5.6;
    const a1 = clamp(lt / 0.13), a2 = clamp((lt - 0.13) / 0.24);
    const b1 = clamp((lt - (d - 0.24)) / 0.12), b2 = clamp((lt - (d - 0.12)) / 0.12);
    let ls;
    if (lt < 0.13) ls = lerp(0, Math.log(1.9), iCubic(a1));
    else if (lt < d - 0.24) ls = lerp(Math.log(1.9), Math.log(SMAX), oExpo(a2)) + 0.05 * ioSine(clamp((lt - 0.37) / (d - 0.61)));
    else if (lt < d - 0.12) ls = lerp(Math.log(SMAX) + 0.05, Math.log(1.9), iCubic(b1));
    else ls = lerp(Math.log(1.9), 0, oExpo(b2));
    const S = Math.exp(ls);
    const blur = lt < 0.13 ? 16 * iCubic(a1) : lt < 0.37 ? 16 * (1 - oCubic(a2)) : lt < d - 0.12 ? 16 * iCubic(b1) : 16 * (1 - oCubic(b2));
    const zoomed = lt >= 0.12 && lt < d - 0.12;
    // frontal footage while we are close (the cut hides inside the whip blur)
    const f = s.F0 + Math.min(12, Math.floor(Math.max(0, lt - 0.12) * 14));
    if (zoomed) L.foot(f);
    const ox = 530, oy = 449;
    const ty = 400 * clamp((ls) / Math.log(SMAX));
    L.cam({ s: S, ox, oy, y: ty, blur: blur > 0.05 ? blur : 0 });
    if (!zoomed) return;
    // ---- the reflected scene
    const sg = s.sg, SW = 720, SH = 360, hz = 214;
    const sky = sg.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, "#C98A97"); sky.addColorStop(0.45, "#EBAA9C"); sky.addColorStop(1, "#FBD9B4");
    sg.fillStyle = sky; sg.fillRect(0, 0, SW, hz);
    const sunP = ioSine(clamp((lt - 0.25) / (d - 0.4)));
    const sx = 430, sy = hz - 34 + sunP * 40;
    const glow = sg.createRadialGradient(sx, sy, 0, sx, sy, 220);
    glow.addColorStop(0, "rgba(255,190,140,.85)"); glow.addColorStop(1, "rgba(255,190,140,0)");
    sg.fillStyle = glow; sg.fillRect(0, 0, SW, hz);
    sg.save(); sg.beginPath(); sg.rect(0, 0, SW, hz); sg.clip();
    sg.fillStyle = "#FF5A1F"; sg.beginPath(); sg.arc(sx, sy, 46, 0, Math.PI * 2); sg.fill();
    sg.restore();
    // distant headland silhouette
    sg.fillStyle = "#7A2A3C"; sg.beginPath(); sg.moveTo(0, hz); sg.bezierCurveTo(40, hz - 22, 90, hz - 28, 150, hz - 12); sg.bezierCurveTo(180, hz - 5, 200, hz - 3, 220, hz); sg.closePath(); sg.fill();
    const sea = sg.createLinearGradient(0, hz, 0, SH);
    sea.addColorStop(0, "#A0485A"); sea.addColorStop(0.35, "#6E2236"); sea.addColorStop(1, "#2E0A16");
    sg.fillStyle = sea; sg.fillRect(0, hz, SW, SH - hz);
    // sun path glitter
    const rr = rng(31 + Math.floor(lt * 30));
    for (let i = 0; i < 70; i++) {
      const y = hz + 4 + Math.pow(rr(), 1.6) * (SH - hz - 10), spread = 18 + (y - hz) * 0.7;
      const x = sx + (rr() - .5) * 2 * spread, w = 6 + rr() * 22 * (1 - (y - hz) / 300);
      sg.fillStyle = `rgba(255,${180 + Math.floor(rr() * 60)},${120 + Math.floor(rr() * 80)},${(0.35 + rr() * 0.5).toFixed(2)})`;
      sg.fillRect(x - w / 2, y, w, 2.2);
    }
    // the word, settling in
    const wa = oCubic(clamp((lt - 0.36) / 0.3));
    sg.globalAlpha = wa; sg.fillStyle = "#FFF7F0";
    sg.font = "italic 400 76px Serif"; sg.textAlign = "center"; sg.textBaseline = "alphabetic";
    sg.fillText(s.word, 270 - (1 - wa) * 30, 150);
    sg.globalAlpha = 1;
    // ---- map into each lens on screen with convex distortion
    const dx = s.GX[f] - s.GX[20], dy = s.GY[f] - s.GY[20];
    const toS = (wx, wy) => [ox + S * (wx - ox), oy + ty + S * (wy - oy)];
    const rIn = oCubic(clamp((lt - 0.2) / 0.2)) * (1 - iCubic(clamp((lt - (d - 0.26)) / 0.12)));
    if (rIn <= 0.001) return;
    const gl = ioSine(clamp((lt - 0.4) / 0.62));
    s.lenses.forEach((Lz, li) => {
      const [p0x, p0y] = toS(Lz[0] + dx, Lz[1] + dy);
      const lw = Lz[2] * S, lh = Lz[3] * S, lr = Lz[4] * S;
      g.save();
      g.beginPath(); g.roundRect(p0x, p0y, lw, lh, [lr, lr, lr * 1.6, lr * 1.6]); g.clip();
      const lg = s.lg, BW = Math.ceil(lw) + 2, BH = Math.ceil(lh) + 2;
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, s.lb.width, s.lb.height);
      // strips: horizon bows toward the centre, edges compress
      const N = 48, off = li ? 70 : 0, srcW = 470;
      for (let i = 0; i < N; i++) {
        const u0 = i / N, u1 = (i + 1) / N, um = (u0 + u1) / 2, c = 1 - Math.pow(2 * um - 1, 2);
        const m = (u) => 0.5 + 0.5 * Math.sin((u - 0.5) * Math.PI * 0.92) / Math.sin(Math.PI * 0.46);
        const sx0 = off + u0 * srcW, sw = srcW / N;
        const x0 = m(u0) * lw, x1 = m(u1) * lw;
        const vs = 1 + 0.12 * c, bow = -0.1 * c * lh;
        const hh = lh * 1.25 * vs;
        lg.drawImage(s.sc, sx0, 0, sw, SH, x0, (lh - hh) / 2 + bow, (x1 - x0) + 0.8, hh);
      }
      g.globalAlpha = rIn * 0.8; g.globalCompositeOperation = "screen";
      g.filter = "blur(0.8px)"; g.drawImage(s.lb, 0, 0, BW, BH, p0x, p0y, BW, BH); g.filter = "none";
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = rIn;
      // glass: dark rim vignette + sliding glint + top highlight
      const vg = g.createRadialGradient(p0x + lw * .5, p0y + lh * .45, lw * 0.2, p0x + lw * .5, p0y + lh * .5, lw * 0.7);
      vg.addColorStop(0, "rgba(20,4,10,0)"); vg.addColorStop(1, "rgba(20,4,10,.55)");
      g.fillStyle = vg; g.fillRect(p0x, p0y, lw, lh);
      const gx = p0x - lw * 0.6 + gl * lw * 2.2 + li * lw * 0.15;
      const gg = g.createLinearGradient(gx - 40, 0, gx + 40, 0);
      gg.addColorStop(0, "rgba(255,247,240,0)"); gg.addColorStop(0.5, "rgba(255,247,240,.32)"); gg.addColorStop(1, "rgba(255,247,240,0)");
      g.fillStyle = gg; g.save(); g.translate(gx, p0y + lh / 2); g.transform(1, 0, -0.5, 1, 0, 0); g.translate(-gx, -(p0y + lh / 2)); g.fillRect(gx - 60, p0y, 120, lh); g.restore();
      g.restore();
    });
  },
});
