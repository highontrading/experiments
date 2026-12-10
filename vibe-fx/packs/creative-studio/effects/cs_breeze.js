// Breeze: a sheer linen curtain billows in from the window on a gust, its folds glowing with transmitted sunlight,
// while soft bands of light ripple across the room; then the air settles and it drifts back out.
FX.def("cs_breeze", {
  name: "Breeze", cat: "decor",
  desc: "A sheer linen curtain billows in from the bright window on a gust, its folds glowing with sunlight, while soft rippling bands of light drift across the wall and floor, then the air settles and it slips back out.",
  use: "Calm, airy, 'fresh start' or slow-morning beats; adds life and a sense of place to a still shot.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["whoosh-long", 0.0, -20, 0.6], ["pv-shimmer", 0.12, -24, 0.5], ["pv-pad", 0.2, -26, 0.4], ["pv-reverse", 0.98, -24, 0.6]],
  setup(L) {
    const r = rng(731), motes = [];
    for (let i = 0; i < 26; i++) motes.push([r(), r(), r(), r()]);
    const oc = document.createElement("canvas"); oc.width = 1080; oc.height = 1920;
    return { motes, oc, og: oc.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, t = k.t, g = L.cb;
    L.cut(true);
    const enter = oCubic(clamp(lt / 0.34)), leave = ioCubic(clamp((lt - (d - 0.26)) / 0.3));
    const gust = enter * (1 - leave);
    if (gust <= 0.001 && lt > 0.1) return;
    // wind strength: gust + flutter
    const wind = gust * (0.85 + 0.15 * Math.sin(lt * 7.3) + 0.08 * Math.sin(lt * 13.1));
    const N = 40, M = 40, TOPY = -20;
    const hem = 1390 - wind * 150;
    const P = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); const row = [];
      const x0 = 1090 - u * (60 + 200 * gust);              // gathered near the window frame
      for (let j = 0; j <= M; j++) {
        const v = j / M, y = TOPY + (hem - TOPY + Math.sin(u * 9 + lt * 5) * 18 * v) * v;
        const belly = Math.pow(Math.sin(Math.PI * v * 0.8), 1.3);
        const wave = Math.sin(v * 5.2 - lt * 6.5 + u * 2.6) * 34 * v * wind;
        const dx = -wind * 430 * belly * (0.3 + 0.7 * u) + wave;
        row.push([x0 + dx, y + Math.sin(v * 3 - lt * 4 + u) * 10 * wind * v]);
      }
      P.push(row);
    }
    // light ripples on wall/floor (behind the curtain, behind him)
    g.save(); g.globalCompositeOperation = "screen";
    for (let b = 0; b < 5; b++) {
      const ph = (lt * 0.55 + b * 0.21) % 1, cx = 1080 - ph * 820, cy = 900 + b * 140 + Math.sin(lt * 3 + b) * 40;
      const a = 0.16 * gust * Math.sin(Math.PI * ph);
      g.save(); g.translate(cx, cy); g.rotate(-0.5); g.scale(1, 0.32);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, 380); rg.addColorStop(0, `rgba(255,226,180,${a.toFixed(3)})`); rg.addColorStop(1, "rgba(255,226,180,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 380, 0, 7); g.fill(); g.restore();
    }
    g.restore();
    // curtain: soft shadow it throws on the room (offset left/down), then the sheer panels
    g.save(); g.filter = "blur(26px)"; g.fillStyle = `rgba(40,22,8,${(0.16 * gust).toFixed(3)})`; g.beginPath();
    P[N - 1].forEach(([x, y], j) => j ? g.lineTo(x - 50, y + 30) : g.moveTo(x - 50, y + 30));
    for (let j = M; j >= 0; j--) g.lineTo(P[0][j][0] - 50, P[0][j][1] + 30);
    g.fill(); g.restore();
    const og = s.og; og.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < N - 1; i++) {
      const u = i / (N - 2);
      for (let j = 0; j < M; j++) {
        const v = j / M;
        const fold = Math.pow(0.5 + 0.5 * Math.sin(u * 2 * Math.PI * 2.3 + v * 2.2 - lt * 5.5 + Math.sin(u * 7 + lt) * 0.6), 1.6);
        const near = 1 - u * 0.5;                        // nearer the window glows brighter
        const edgeB = clamp((u - 0.82) / 0.18) * 0.22;
        const a = (0.17 + 0.42 * fold * near + edgeB + 0.05 * (1 - v)) * Math.min(1, gust * 1.4);
        const a1 = P[i][j], a2 = P[i + 1][j], b1 = P[i][j + 1], b2 = P[i + 1][j + 1];
        og.fillStyle = `rgba(${Math.round(244 + 11 * fold)},${Math.round(232 + 12 * fold)},${Math.round(210 + 14 * fold)},${a.toFixed(3)})`;
        og.beginPath(); og.moveTo(a1[0], a1[1]); og.lineTo(a2[0] + 0.6, a2[1]); og.lineTo(b2[0] + 0.6, b2[1] + 0.6); og.lineTo(b1[0], b1[1] + 0.6); og.closePath(); og.fill();
      }
    }
    g.save(); g.filter = "blur(3px)"; g.drawImage(s.oc, 0, 0); g.restore();
    // free leading edge: bright double-fold rim with a darker fold line just inside; weighted hem
    const edge = P[N - 1], inner = P[N - 4];
    g.save(); g.lineCap = g.lineJoin = "round";
    g.filter = "blur(1.4px)"; g.lineWidth = 5; g.strokeStyle = `rgba(255,246,230,${(0.8 * gust).toFixed(3)})`; g.beginPath();
    edge.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.filter = "blur(3px)"; g.lineWidth = 7; g.strokeStyle = `rgba(150,118,84,${(0.22 * gust).toFixed(3)})`; g.beginPath();
    inner.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.filter = "blur(1.2px)"; g.lineWidth = 11; g.strokeStyle = `rgba(250,240,222,${(0.62 * gust).toFixed(3)})`; g.beginPath();
    for (let i = 0; i < N; i++) { const [x, y] = P[i][M]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.filter = "none";
    // rod + gathered pleats where it hangs, top right (above the HUD scrim)
    const rg2 = g.createLinearGradient(0, 30, 0, 44); rg2.addColorStop(0, "#f3d9a6"); rg2.addColorStop(.5, "#a97b42"); rg2.addColorStop(1, "#5a3a1c");
    g.globalAlpha = Math.min(1, gust * 2); g.fillStyle = rg2; g.fillRect(800, 30, 290, 12); g.beginPath(); g.arc(800, 36, 9, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) { const x = 1076 - i * ((60 + 200 * gust) / 9); g.fillStyle = "rgba(244,235,221,.75)"; g.beginPath(); g.arc(x, 44, 6, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.restore();
    // the curtain's moving shadow + light rippling through it on the floor sun patch
    g.save(); g.filter = "blur(18px)";
    for (let b = 0; b < 5; b++) { const x = 1100 - ((lt * 0.9 + b * 0.21) % 1) * 420, dark = b % 2 === 0;
      g.fillStyle = dark ? `rgba(40,22,8,${(0.28 * gust).toFixed(3)})` : `rgba(255,232,196,${(0.2 * gust).toFixed(3)})`;
      g.beginPath(); g.moveTo(x - 40, 1250); g.lineTo(x + 40, 1250); g.lineTo(x - 20, 1460); g.lineTo(x - 110, 1460); g.closePath(); g.fill(); }
    g.restore();
    // dust motes drifting in the light
    s.motes.forEach(([a, b, c, e]) => {
      const x = 1060 - ((a + lt * (0.12 + c * 0.2)) % 1) * 640, y = 500 + b * 900 + Math.sin(lt * 2 + e * 6) * 20;
      const al = gust * (0.35 + 0.4 * c);
      g.fillStyle = `rgba(255,236,200,${al.toFixed(3)})`; g.beginPath(); g.arc(x, y, 1.2 + c * 1.8, 0, 7); g.fill();
    });
    g.restore();
    const swingBack = Math.sin(Math.PI * clamp((lt - (d - 0.3)) / 0.3));
    L.video({ filter: `brightness(${(1 - 0.07 * gust * (lt < d - 0.3 ? 1 : 0.5) + 0.07 * swingBack).toFixed(3)})` });
  },
});
