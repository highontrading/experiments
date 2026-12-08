// Silk Flow: a sheet of lacquer-red silk is thrown up from behind the paper roll, billows behind him in slow travelling folds
// with a rose sheen, and his shadow falls across it before the silk collapses back down.
FX.def("rd_silk-flow", {
  name: "Silk Flow", cat: "decor",
  desc: "A sheet of deep lacquer-red silk is thrown up behind him, billows in slow travelling folds with a soft rose sheen and his shadow across it, then collapses back behind the paper roll.",
  use: "Fashion, fragrance and beauty beats, reveals and soft transitions that should feel tactile and expensive.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -14], ["swoosh-up", 0.02, -22], ["pv-pad", 0.15, -22], ["pv-shimmer", 0.3, -22, 0.3], ["whoosh-long", 0.78, -22, -0.2]],
  setup(L) { const off = document.createElement("canvas"); off.width = 1080; off.height = 1920; return { imgs: new Map(), off, og: off.getContext("2d") }; },
  img(s, u) { let i = s.imgs.get(u); if (!i) { i = new Image(); i.src = u; s.imgs.set(u, i); } return i; },
  frame(k, L, s) {
    L.cut(true);
    const t = k.lt, g = L.cb;
    // top edge height: thrown up (spring), billowing, then falling with gravity
    const rise = spring(t - 0.0, 0.62, 9.5);
    const fall = iQuad(clamp((t - 0.78) / 0.42));
    const H = 1020 * rise * (1 - fall);           // sheet height above the seam
    const SEAM = 1585;
    if (H < 2) { L.video({}); return; }
    const NU = 150, NV = 64;
    const A = 70 * (0.5 + 0.5 * rise);
    const top = (u) => SEAM - H * (0.86 + 0.1 * Math.sin(Math.PI * 2 * (u * 1.25) - t * 4.2) + 0.05 * Math.sin(Math.PI * 2 * (u * 2.9) + t * 3.1) - 0.06 * Math.abs(u - 0.5));
    const Z = (u, v) => A * (Math.sin(Math.PI * 2 * (1.45 * u + 0.75 * v) - t * 5.2) + 0.55 * Math.sin(Math.PI * 2 * (2.4 * u - 0.45 * v) + t * 3.4) + 0.18 * Math.sin(Math.PI * 2 * (5.2 * u + 1.3 * v) - t * 6.5)) * (0.35 + 0.65 * v);
    const P = (u, v) => {
      const tp = top(u), y = lerp(tp, SEAM + 10, v * v * 0.25 + v * 0.75);
      const sway = (1 - v) * 40 * Math.sin(t * 2.4 + u * 3) + fall * (1 - v) * 120;
      return [lerp(-140, 1220, u) + sway + Z(u, v) * 0.35, y];
    };
    // grid
    const pts = [];
    for (let j = 0; j <= NV; j++) { const row = []; for (let i = 0; i <= NU; i++) row.push(P(i / NU, j / NV)); pts.push(row); }
    // soft shadow of the sheet on the wall
    g.save(); g.filter = "blur(26px)"; g.fillStyle = "rgba(20,0,4,.45)";
    g.beginPath(); g.moveTo(pts[0][0][0] + 30, pts[0][0][1] + 40);
    for (let i = 1; i <= NU; i++) g.lineTo(pts[0][i][0] + 30, pts[0][i][1] + 40);
    g.lineTo(1300, SEAM); g.lineTo(-200, SEAM); g.closePath(); g.fill(); g.restore();
    // shaded quads (into an offscreen canvas, smoothed, then clipped to the crisp outline)
    const G = g; const o = s.og; o.clearRect(0, 0, 1080, 1920);
    const Lx = -0.35, Ly = -0.62, Lz = 0.7, ln = Math.hypot(Lx, Ly, Lz);
    const Hx = Lx / ln, Hy = Ly / ln, Hz = Lz / ln + 1, hn = Math.hypot(Hx, Hy, Hz);
    const du = 1 / NU, dv = 1 / NV;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const u = (i + 0.5) * du, v = (j + 0.5) * dv;
      const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
      const dzdx = (Z(u + du * 0.5, v) - Z(u - du * 0.5, v)) / Math.max(1, b[0] - a[0]);
      const dzdy = (Z(u, v + dv * 0.5) - Z(u, v - dv * 0.5)) / Math.max(1, d[1] - a[1]);
      let nx = -dzdx, ny = -dzdy, nz = 1; const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
      const dif = Math.max(0, (nx * Lx + ny * Ly + nz * Lz) / ln);
      const sp = Math.pow(Math.max(0, (nx * Hx + ny * Hy + nz * Hz) / hn), 38);
      // lacquer silk: oxblood in the folds, lacquer red body, rose sheen on the crests
      const sh = clamp((dif - 0.55) / 0.45);
      let r = lerp(40, 138, sh), gg = lerp(5, 20, sh), bb = lerp(10, 32, sh);
      r += sp * 95; gg += sp * 62; bb += sp * 62;
      const depth = 1 - 0.25 * v;   // darker toward the seam
      o.fillStyle = `rgb(${Math.min(255, r * depth) | 0},${Math.min(255, gg * depth) | 0},${Math.min(255, bb * depth) | 0})`;
      o.strokeStyle = o.fillStyle; o.lineWidth = 1.2;
      o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.lineTo(c[0], c[1]); o.lineTo(d[0], d[1]); o.closePath(); o.fill(); o.stroke();
    }
    g.save(); g.beginPath(); g.moveTo(pts[0][0][0], pts[0][0][1]);
    for (let i = 1; i <= NU; i++) g.lineTo(pts[0][i][0], pts[0][i][1]);
    g.lineTo(pts[NV][NU][0], pts[NV][NU][1]); for (let i = NU; i >= 0; i--) g.lineTo(pts[NV][i][0], pts[NV][i][1]); g.closePath(); g.clip();
    g.filter = "blur(2px)"; g.drawImage(s.off, 0, 0); g.filter = "blur(7px)"; g.globalAlpha = 0.85; g.drawImage(s.off, 0, 0); g.restore();
    // hem catching the key light
    g.lineWidth = 2.2; g.strokeStyle = "rgba(233,185,181,.55)"; g.beginPath();
    pts[0].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    // his shadow falls across the silk only
    const im = this.img(s, L.cutUrl(k.ft));
    const shade = () => { g.save(); g.globalCompositeOperation = "source-atop"; g.filter = "brightness(0) blur(18px)"; g.globalAlpha = 0.5;
      g.drawImage(im, 26, 14, 1080, 1920); g.restore(); };
    if (im.complete && im.naturalWidth) shade();
    else { const key = `rd_silk:${k.F}`; loaded.set(key, im.decode().catch(() => {}).then(shade)); L.need(key); }
    // the wall loses a little light where the silk takes it
    L.video({ filter: `brightness(${(1 - 0.08 * rise * (1 - fall)).toFixed(3)})` });
  },
});
