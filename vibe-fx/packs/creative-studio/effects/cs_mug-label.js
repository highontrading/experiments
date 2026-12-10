// Mug Label: the camera pushes in on his white mug while a printed paper label winds around it in true cylindrical
// perspective (text compresses at the edges, lit from the window), drifts a few degrees, then spins off as we pull back.
FX.def("cs_mug-label", {
  name: "Mug Label", cat: "text",
  desc: "The camera pushes in on his coffee mug as a cream paper label winds around it in true cylindrical perspective, its printed serif wordmark sweeping round the curve under the window light, then it spins away as the shot pulls back.",
  use: "Branding a product in hand, naming a blend, a brand or a series on any cup, can or bottle the subject is holding.",
  needs: [],
  params: { word: "Studio", line: "HOUSE ROAST", num: "Nº 07" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["paper", 0.08, -16, 0.2], ["pv-tick", 0.36, -24, 0.2], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    return { cv, ctx: cv.getContext("2d"), tex: null };
  },
  // the label texture is built on the first frame, once the web fonts are loaded (setup runs before them)
  build(s) {
    // label texture: one full turn of the cylinder, 8 px per world px
    const R = 33, S8 = 8, TW = Math.round(2 * Math.PI * R * S8), TH = 46 * S8;
    const tex = document.createElement("canvas"); tex.width = TW; tex.height = TH;
    const g = tex.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 0, TH);
    grd.addColorStop(0, "#F1E6D3"); grd.addColorStop(0.5, "#F6EDE0"); grd.addColorStop(1, "#E9DCC6");
    g.fillStyle = grd; g.fillRect(0, 0, TW, TH);
    const r = rng(77);   // paper fibre
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? "120,90,60" : "255,250,240"},${(0.04 + r() * 0.07).toFixed(3)})`;
      g.fillRect(r() * TW, r() * TH, 2 + r() * 14, 1 + r() * 1.5); }
    const ink = "#2A1D13";
    // rules
    g.fillStyle = ink; g.fillRect(0, 22, TW, 5); g.fillRect(0, 34, TW, 2); g.fillRect(0, TH - 27, TW, 5); g.fillRect(0, TH - 36, TW, 2);
    const P = this.params;
    const lam = (deg) => deg / 360 * TW;    // label-local angle -> texture x
    // centre block around lambda = 120 deg
    const cx = lam(120);
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = ink;
    g.font = "500 30px Mono"; if (g.letterSpacing !== undefined) g.letterSpacing = "9px";
    g.fillText(P.line, cx, 92);
    if (g.letterSpacing !== undefined) g.letterSpacing = "0px";
    g.font = "italic 400 156px Serif"; g.fillText(P.word, cx, 240);
    // vermilion stamp dot + number
    g.fillStyle = "#E4572E"; g.beginPath(); g.arc(cx - 120, 300, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = ink; g.font = "500 30px Mono"; if (g.letterSpacing !== undefined) g.letterSpacing = "8px";
    g.textAlign = "left"; g.fillText(P.num + " · 250 ML", cx - 96, 311);
    // secondary small mark on the back of the label
    g.textAlign = "center"; g.font = "italic 400 70px Serif"; g.fillStyle = "rgba(42,29,19,.85)";
    g.fillText("est. in the studio", lam(285), 200);
    g.font = "500 26px Mono"; g.fillText("— WARM · SLOW · 35MM —", lam(285), 262);
    if (g.letterSpacing !== undefined) g.letterSpacing = "0px";
    Object.assign(s, { tex, TW, TH, R });
  },
  frame(k, L, s) {
    if (!s.tex) this.build(s);
    const g = s.ctx, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (lt >= d + 0.02) return;
    // tracked mug (template-matched on the footage; drift of a few px while he laughs)
    const DX = [0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,1,2,3,4,4,3,3,2,2,3,4];
    const DY = [0,0,0,0,0,0,-1,-1,-1,-1,0,0,0,0,0,0,0,0,0,0,0,2,3,4,5,5,4,4,4,5,7,8];
    const fi = clamp(k.ft, 0, 31);
    const mx = 666.5 + DX[fi], top = 1043 + DY[fi], bot = top + 44;   // label band on the cylinder (world)
    const R = s.R;
    // camera: push in on the mug, settle, pull back decisively
    const pin = ioCubic(clamp(lt / 0.34)), pout = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    const z = pin * (1 - pout);
    const S = 1 + 2.2 * z + 0.08 * z * clamp((lt - 0.34) / 0.6);   // slow creep while held
    const ox = mx, oy = (top + bot) / 2, tx = (580 - ox) * z, ty = (1030 - oy) * z;
    L.cam({ s: S, ox, oy, x: tx, y: ty });
    // label rotation: leading edge winds on from the back right, then drifts and finally spins away
    const wind = oExpo(clamp((lt - 0.04) / 0.46));
    const drift = clamp((lt - 0.3) / 0.8);
    const spin = iCubic(clamp((lt - (d - 0.24)) / 0.24));
    const phi = 200 * wind + 48 * ioSine(drift) + 160 * spin;
    const edge = 100 - phi;                       // world angle of leading edge (0 = facing camera, + = screen right)
    const LEN = 344;                             // label length in degrees (small seam)
    const alpha = clamp(lt / 0.06) * (1 - clamp((lt - (d - 0.1)) / 0.1));
    if (alpha <= 0) return;
    const sx = (wx) => ox + (wx - ox) * S + tx, sy = (wy) => oy + (wy - oy) * S + ty;
    const cxs = sx(mx), rs = R * S;
    const ryT = 5.2, ryB = 6.6;                  // ellipse curvature of top/bottom label edge (camera looks slightly down)
    g.globalAlpha = alpha; s.cv.style.filter = `blur(${(0.22 * S).toFixed(2)}px)`;
    const DEG = 180 / Math.PI;
    const x0 = Math.ceil(cxs - rs + 0.5), x1 = Math.floor(cxs + rs - 0.5);
    for (let X = x0; X < x1; X++) {
      const n0 = clamp((X - cxs) / rs, -1, 1), n1 = clamp((X + 1 - cxs) / rs, -1, 1);
      const th0 = Math.asin(n0) * DEG, th1 = Math.asin(n1) * DEG, thm = (th0 + th1) / 2;
      const l0 = th0 - edge, l1 = th1 - edge;
      if (l1 <= 0 || l0 >= LEN) continue;
      const a0 = Math.max(l0, 0), a1 = Math.min(l1, LEN);
      const u0 = (a0 / 360) * s.TW, u1 = (a1 / 360) * s.TW;
      const c = Math.cos(thm / DEG);
      const yT = sy(top + ryT * c), yB = sy(bot + ryB * c);
      const xa = X + (a0 - l0) / (l1 - l0), xw = (a1 - a0) / (l1 - l0);
      g.drawImage(s.tex, u0, 0, Math.max(u1 - u0, 0.5), s.TH, xa, yT, xw + 0.35, yB - yT);
      // lighting: window at screen right -> lambert + soft sheen, edges fall off
      const lam = Math.max(0, Math.cos((thm - 38) / DEG));
      const shade = 0.55 * Math.pow(1 - lam, 1.4) + 0.22 * Math.pow(Math.abs(n0), 5);
      g.fillStyle = `rgba(52,30,14,${shade.toFixed(3)})`; g.fillRect(xa, yT, xw + 0.35, yB - yT);
      const sheen = Math.exp(-Math.pow((thm - 44) / 11, 2)) * 0.16;
      if (sheen > 0.01) { g.fillStyle = `rgba(255,246,232,${sheen.toFixed(3)})`; g.fillRect(xa, yT, xw + 0.35, yB - yT); }
      // leading edge: thin cast shadow onto the ceramic just ahead of it
      const de = edge - thm;
      if (de > 0 && de < 7) { g.fillStyle = `rgba(40,22,10,${(0.22 * (1 - de / 7)).toFixed(3)})`; g.fillRect(X, yT, 1, yB - yT); }
    }
    // top & bottom label edges: paper thickness + contact shadow on the ceramic
    g.lineWidth = Math.max(1, S * 0.5);
    const edgeLine = (wy, ry, col, off) => {
      g.beginPath(); let st = false;
      for (let X = x0; X <= x1; X += 2) {
        const n = clamp((X - cxs) / rs, -1, 1), th = Math.asin(n) * DEG, l = th - edge;
        if (l < 0 || l > LEN) { st = false; continue; }
        const y = sy(wy + ry * Math.cos(th / DEG)) + off;
        if (!st) { g.moveTo(X, y); st = true; } else g.lineTo(X, y);
      }
      g.strokeStyle = col; g.stroke();
    };
    edgeLine(bot, ryB, "rgba(40,22,10,.28)", S * 0.9);
    edgeLine(top, ryT, "rgba(255,248,236,.55)", 0);
    g.globalAlpha = 1;
  },
});
