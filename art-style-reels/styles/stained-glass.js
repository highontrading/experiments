// Stained glass: lead -> glass -> light -> bloom -> post.
// Lead came draws the window, glass fills each pane, the sun rises behind it,
// the glass flower blooms and pours coloured light across the floor.
"use strict";

(() => {
  const PH = [0, 2.6, 4.6, 7.0, 9.4]; // phase starts; sound uses the same numbers
  const CX = 540, SPRING = 700, BOTTOM = 1460, FC = [540, 760]; // window centre line, arch springing, sill, flower centre

  // ---------- window geometry ----------
  // pointed (gothic) arch: two arcs of radius r, centres 120 px either side of the centre line
  function arch(inset) {
    const r = 500 - inset, pts = [], left = 160 + inset, right = 920 - inset, bot = BOTTOM - inset;
    pts.push([left, bot]);
    for (let y = bot - 40; y > SPRING; y -= 40) pts.push([left, y]);
    const a0 = Math.acos(-120 / r), a1 = Math.acos(120 / r);
    for (let k = 0; k <= 24; k++) { const a = lerp(Math.PI, a0, k / 24); pts.push([660 + r * Math.cos(a), SPRING - r * Math.sin(a)]); }
    for (let k = 1; k <= 24; k++) { const a = lerp(a1, 0, k / 24); pts.push([420 + r * Math.cos(a), SPRING - r * Math.sin(a)]); }
    for (let y = SPRING + 40; y < bot; y += 40) pts.push([right, y]);
    pts.push([right, bot]);
    for (let x = right - 40; x > left; x -= 40) pts.push([x, bot]);
    return pts;
  }
  function resample(pts, n) { // n points evenly spaced along a closed polygon
    const P = [...pts, pts[0]], seg = []; let tot = 0;
    for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); tot += l; }
    const out = []; let i = 0, acc = 0;
    for (let k = 0; k < n; k++) { const s = (k / n) * tot; while (acc + seg[i] < s) { acc += seg[i]; i++; } const u = seg[i] ? (s - acc) / seg[i] : 0; out.push([lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]); }
    return out;
  }
  function inside(p, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function clipHalf(pl, a, b) { // keep the part of polygon pl closer to site a than to site b
    const nx = b[0] - a[0], ny = b[1] - a[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, f = (p) => (p[0] - mx) * nx + (p[1] - my) * ny, o = [];
    for (let i = 0; i < pl.length; i++) { const p = pl[i], q = pl[(i + 1) % pl.length], fp = f(p), fq = f(q);
      if (fp <= 0) o.push(p); if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const u = fp / (fp - fq); o.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u)]); } }
    return o;
  }
  const centroid = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };

  const OUTER = arch(0), INNER = arch(46);
  let BORDER = [], CELLS = [], glassTex, wallTex, glow, gctx, rays, rctx;
  const MAXD = 820;

  function setup() {
    // border band: the strip between the outer and inner arch, cut into small panes
    const K = 40, o = resample(OUTER, K * 4), n = resample(INNER, K * 4);
    const BCOL = [[176, 28, 40], [226, 150, 30], [176, 28, 40], [40, 60, 170]];
    for (let k = 0; k < K; k++) { const a = k * 4, b = (k + 1) * 4, op = [], ip = [];
      for (let j = a; j <= b; j++) { op.push(o[j % o.length]); ip.push(n[j % n.length]); }
      const pts = [...op, ...ip.reverse()], c = centroid(pts);
      BORDER.push({ pts, col: BCOL[k % 4], c, d: Math.hypot(c[0] - FC[0], c[1] - FC[1]) }); }
    // background: a jittered-grid Voronoi tessellation inside the inner arch
    const r = rng(21), sites = [];
    for (let y = 280; y < 1414; y += 92) for (let x = 210; x < 874; x += 92) { const p = [x + (r() - 0.5) * 70 + ((y / 92) % 2) * 30, y + (r() - 0.5) * 70]; if (inside(p, INNER)) sites.push(p); }
    const BLUES = [[24, 64, 168], [18, 104, 178], [36, 44, 132], [16, 132, 158], [70, 40, 150], [28, 84, 190]];
    for (const [i, s] of sites.entries()) {
      let cell = INNER.slice();
      for (const [j, q] of sites.entries()) if (i !== j && Math.hypot(q[0] - s[0], q[1] - s[1]) < 260) { cell = clipHalf(cell, s, q); if (cell.length < 3) break; }
      if (cell.length < 3) continue;
      const c = centroid(cell), d = Math.hypot(c[0] - FC[0], c[1] - FC[1]);
      let col = BLUES[Math.floor(r() * BLUES.length)];
      if (d < 360 && r() < 0.5) col = [30, 150, 170]; // a teal halo round the flower
      if (r() < 0.06) col = [214, 150, 36];            // the odd amber pane
      CELLS.push({ pts: cell, col, c, d, seed: r() * 100 });
    }
    // streaky, seedy glass texture (for multiply)
    let tx; [glassTex, tx] = mk(W, H);
    { const img = tx.createImageData(W, H), d = img.data, rr = rng(4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4;
        const v = 225 + 22 * noise2(x / 9 + noise2(x / 200, y / 200) * 4, y / 160) + 10 * noise2(x / 60, y / 60) + (rr() - 0.5) * 8;
        d[i] = d[i + 1] = d[i + 2] = clamp(v, 0, 255); d[i + 3] = 255; }
      tx.putImageData(img, 0, 0);
      for (let k = 0; k < 500; k++) { const x = rr() * W, y = rr() * H, s = 1 + rr() * 3; tx.strokeStyle = "rgba(255,255,255,0.5)"; tx.lineWidth = 0.8; tx.beginPath(); tx.arc(x, y, s, 0, Math.PI * 2); tx.stroke(); } }
    // stone wall, sill and tiled floor
    let wx; [wallTex, wx] = mk(W, H);
    { const img = wx.createImageData(W, H), d = img.data, rr = rng(8);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, n = noise2(x / 50, y / 50) * 9 + (rr() - 0.5) * 10;
        d[i] = 40 + n; d[i + 1] = 33 + n; d[i + 2] = 29 + n; d[i + 3] = 255; }
      wx.putImageData(img, 0, 0);
      for (let row = 0, y = 0; y < 1500; row++, y += 96) { let x = -((row * 97) % 180);
        while (x < W) { const w = 150 + rr() * 120; wx.fillStyle = `rgba(${rr() < 0.5 ? "255,240,220" : "0,0,0"},${0.02 + rr() * 0.05})`; wx.fillRect(x + 3, y + 3, w - 6, 90);
          wx.fillStyle = "rgba(0,0,0,0.45)"; wx.fillRect(x, y, w, 4); wx.fillRect(x, y, 4, 96); x += w; } }
      // floor: perspective tiles toward a vanishing point
      const fy = 1500, g = wx.createLinearGradient(0, fy, 0, H); g.addColorStop(0, "#15100d"); g.addColorStop(1, "#2a211b");
      wx.fillStyle = g; wx.fillRect(0, fy, W, H - fy);
      wx.strokeStyle = "rgba(0,0,0,0.55)"; wx.lineWidth = 3;
      for (let k = -14; k <= 14; k++) { wx.beginPath(); wx.moveTo(CX + k * 70, fy); wx.lineTo(CX + k * 260, H); wx.stroke(); }
      for (let k = 1; k < 8; k++) { const y = fy + Math.pow(k / 8, 1.7) * (H - fy); wx.beginPath(); wx.moveTo(0, y); wx.lineTo(W, y); wx.stroke(); }
      // window recess (deep shadow) and stone trim around the arch
      wx.save(); poly(wx, arch(-34)); wx.fillStyle = "#0d0a09"; wx.fill(); wx.restore();
      wx.lineWidth = 26; wx.strokeStyle = "#5a4c40"; poly(wx, arch(-30)); wx.stroke();
      wx.lineWidth = 4; wx.strokeStyle = "rgba(255,230,200,0.18)"; poly(wx, arch(-42)); wx.stroke();
      // sill
      wx.fillStyle = "#6a5a4b"; wx.fillRect(110, BOTTOM - 4, 860, 26); wx.fillStyle = "#3a3029"; wx.fillRect(120, BOTTOM + 22, 840, 24); }
    [glow, gctx] = mk(W / 2, H / 2); [rays, rctx] = mk(W / 2, H / 2);
  }

  // ---------- the glass flower (rebuilt each frame so it can bloom) ----------
  function petal(c, ang, r0, R, wd) {
    const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx;
    const B = [c[0] + dx * r0, c[1] + dy * r0], T = [c[0] + dx * R, c[1] + dy * R], m = R * 0.55 + r0 * 0.45;
    const Lc = [c[0] + dx * m + px * wd, c[1] + dy * m + py * wd], Rc = [c[0] + dx * m - px * wd, c[1] + dy * m - py * wd];
    const a = quad(B, Lc, T, 12), b = quad(T, Rc, B, 12);
    return [[...a, B], [...b, T].reverse()]; // two halves split by the vein
  }
  function flower(t) {
    const bl = eback(prog(t, PH[3] + 0.1, PH[3] + 1.7)), sway = Math.sin(t * 1.3) * 0.04 * prog(t, PH[3], PH[3] + 1);
    const panes = [];
    // stem and leaves
    const stem = [...quad([FC[0] - 13, FC[1] + 40], [FC[0] - 40, 1150], [FC[0] - 15, 1414], 16), ...quad([FC[0] + 15, 1414], [FC[0] - 12, 1150], [FC[0] + 13, FC[1] + 40], 16)];
    panes.push({ pts: stem, col: [40, 120, 50], k: 0 });
    const leaf = (base, ang, len, wdt, k) => { const a = ang + sway * (k % 2 ? 1 : -1); for (const [h, half] of petal(base, a, 0, len * lerp(0.85, 1, bl), wdt).entries()) panes.push({ pts: half, col: h ? [60, 150, 60] : [30, 100, 45], k }); };
    leaf([FC[0] - 22, 1210], Math.PI * 1.12, 230, 58, 1);
    leaf([FC[0] - 12, 1320], -Math.PI * 0.1, 200, 50, 2);
    leaf([FC[0] - 28, 1080], Math.PI * 0.95 + 0.3, 150, 38, 3);
    // outer petals, inner petals, centre
    const NO = 10, rotO = lerp(-0.22, 0, bl), rotI = lerp(0.3, 0, bl);
    for (let i = 0; i < NO; i++) { const a = -Math.PI / 2 + rotO + (i / NO) * Math.PI * 2;
      for (const [h, half] of petal(FC, a, 44, 285 * lerp(0.72, 1, bl), 74 * lerp(0.8, 1, bl)).entries()) panes.push({ pts: half, col: h ? [236, 84, 150] : [186, 36, 112], k: 4 + i }); }
    for (let i = 0; i < NO; i++) { const a = -Math.PI / 2 + rotI + ((i + 0.5) / NO) * Math.PI * 2;
      for (const [h, half] of petal(FC, a, 40, 196 * lerp(0.68, 1, bl), 52 * lerp(0.8, 1, bl)).entries()) panes.push({ pts: half, col: h ? [252, 140, 50] : [222, 72, 40], k: 14 + i }); }
    const rc = 58 * lerp(0.85, 1, bl);
    for (let i = 0; i < 8; i++) { const a0 = (i / 8) * Math.PI * 2 + rotI, a1 = ((i + 1) / 8) * Math.PI * 2 + rotI, pts = [FC];
      for (let k = 0; k <= 6; k++) { const a = lerp(a0, a1, k / 6); pts.push([FC[0] + Math.cos(a) * rc, FC[1] + Math.sin(a) * rc]); }
      panes.push({ pts, col: i % 2 ? [255, 210, 60] : [240, 160, 30], k: 24 + i }); }
    for (const p of panes) { p.c = centroid(p.pts); p.d = Math.hypot(p.c[0] - FC[0], p.c[1] - FC[1]); }
    return { panes, bl };
  }


  // the window: background panes, their texture and lead, then the flower pane by pane
  // (fill, texture, lead) so petals in front hide the lead of petals behind them
  function makeWindow(t, F, light, bloom, sun) {
    const allBack = [...BORDER, ...CELLS];
    const fillAt = (p) => (p.k !== undefined ? PH[1] + 0.05 + p.d / MAXD * 0.9 : PH[1] + 0.05 + p.d / MAXD * 1.4);
    const bright = (p) => {
      const ds = Math.hypot(p.c[0] - sun[0], p.c[1] - sun[1]);
      return 0.34 + light * (0.4 + 0.55 * Math.exp(-ds / 420)) + bloom * (p.k >= 4 ? 0.14 : 0.03) + 0.04 * Math.sin(t * 2 + (p.seed || p.k || 0));
    };
    const fill = (c, p, forGlow) => {
      const f = prog(t, fillAt(p), fillAt(p) + 0.35); if (f <= 0) return false;
      c.globalAlpha = eout(f) * (forGlow ? 1 : 0.96); c.fillStyle = rgba(lit(p.col, bright(p))); poly(c, p.pts); c.fill();
      if (!forGlow && f < 1) { c.globalAlpha = (1 - f) * 0.55; c.fillStyle = "#fff6e0"; c.fill(); }
      c.globalAlpha = 1; return true;
    };
    const texA = prog(t, PH[1], PH[1] + 0.8);
    const pass = (c, pts, f, close, wdt, sheen) => { c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "#17151a"; c.lineWidth = wdt; partial(c, pts, f, close);
      if (sheen) { c.save(); c.translate(-1.5, -1.5); c.strokeStyle = "rgba(150,140,150,0.45)"; c.lineWidth = 2.2; partial(c, pts, f, close); c.restore(); } };
    return (c, forGlow) => {
      const wdt = forGlow ? 12 : 10, sheen = !forGlow;
      c.save(); poly(c, OUTER); c.clip();
      for (const p of allBack) fill(c, p, forGlow);
      if (!forGlow && texA > 0) { c.globalCompositeOperation = "multiply"; c.globalAlpha = texA; c.drawImage(glassTex, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
      c.restore();
      for (const p of CELLS) pass(c, p.pts, eio(prog(t, 1.25 + p.d / MAXD * 1.1, 1.65 + p.d / MAXD * 1.1)), true, wdt, sheen);
      for (const [k, p] of BORDER.entries()) pass(c, [p.pts[0], p.pts[p.pts.length - 1]], eio(prog(t, 0.55 + k * 0.012, 0.8 + k * 0.012)), false, wdt, sheen);
      for (const p of F.panes) {
        if (fill(c, p, forGlow) && !forGlow && texA > 0) {
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p.pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
          x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1;
          c.save(); poly(c, p.pts); c.clip(); c.globalCompositeOperation = "multiply"; c.globalAlpha = texA; c.drawImage(glassTex, x0, y0, w, h, x0, y0, w, h); c.restore();
        }
        pass(c, p.pts, eio(prog(t, 0.75 + p.k * 0.035, 1.25 + p.k * 0.035)), true, wdt, sheen);
      }
      c.lineWidth = wdt * 1.4; c.strokeStyle = "#17151a"; partial(c, OUTER, eio(prog(t, 0.05, 0.85)), true); partial(c, INNER, eio(prog(t, 0.15, 0.9)), true);
    };
  }

  // ---------- light ----------
  const sunAt = (t) => { const u = eio(prog(t, PH[2], PH[3] + 0.6)); return [lerp(200, 560, u), lerp(1500, 640, u)]; };
  function lit(col, b) { const hot = Math.max(0, b - 1) * 150; return [Math.min(255, col[0] * b + hot), Math.min(255, col[1] * b + hot), Math.min(255, col[2] * b + hot)]; }

  function draw(ctx, t) {
    const light = eio(prog(t, PH[2], PH[2] + 1.6)), bloom = eio(prog(t, PH[3], PH[3] + 1.2)), sun = sunAt(t);
    const F = flower(t), drawWindow = makeWindow(t, F, light, bloom, sun);

    ctx.drawImage(wallTex, 0, 0);
    // warm spill on the wall round the window once the sun is up
    if (light > 0) { const g = ctx.createRadialGradient(CX, 800, 300, CX, 800, 980); g.addColorStop(0, `rgba(255,180,110,${0.22 * light})`); g.addColorStop(1, "rgba(255,180,110,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1500); ctx.globalCompositeOperation = "source-over"; }

    // empty window: cool, dim daylight behind clear glass
    ctx.save(); poly(ctx, OUTER); ctx.clip();
    const sky = ctx.createLinearGradient(0, 215, 0, BOTTOM); sky.addColorStop(0, "#5d6a82"); sky.addColorStop(1, "#39424f");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (light > 0) { const g = ctx.createRadialGradient(sun[0], sun[1], 10, sun[0], sun[1], 700); g.addColorStop(0, `rgba(255,240,200,${light})`); g.addColorStop(1, "rgba(255,200,150,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    drawWindow(ctx, false);

    // glow pass: the lit glass at half size, blurred and added; then coloured god rays and the floor pool
    if (light > 0) {
      gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.clearRect(0, 0, W / 2, H / 2); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      drawWindow(gctx, true);
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.32 * light + 0.12 * bloom; ctx.filter = "blur(22px)"; ctx.drawImage(glow, 0, 0, W, H); ctx.restore();
      // rays: the window zoomed out from the sun in many faint copies
      const ray = clamp(light * 0.55 + bloom * 0.6);
      rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, W / 2, H / 2); rctx.globalCompositeOperation = "lighter";
      const sx = sun[0] / 2, sy = (sun[1] - 120) / 2;
      for (let k = 1; k <= 18; k++) { const s = 1 + k * 0.05; rctx.globalAlpha = 0.075 * (1 - k / 19);
        rctx.setTransform(s, 0, 0, s * 1.08, sx * (1 - s), sy * (1 - s * 1.08)); rctx.drawImage(glow, 0, 0); }
      rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.globalCompositeOperation = "source-over"; rctx.globalAlpha = 1;
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = ray * 0.8; ctx.filter = "blur(6px)"; ctx.drawImage(rays, 0, 0, W, H); ctx.restore();
      // the window's colours lying on the floor, flipped and squashed into perspective
      ctx.save(); ctx.beginPath(); ctx.rect(0, BOTTOM + 46, W, H); ctx.clip(); ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.25 * light + 0.45 * bloom; ctx.filter = "blur(9px)";
      ctx.setTransform(1.45, 0, 0, -0.36, CX - CX * 1.45, BOTTOM + 70 + BOTTOM * 0.36); ctx.drawImage(glow, 0, 0, W, H); ctx.restore();
      // dust in the beams
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const dr = rng(33);
      for (let k = 0; k < 90; k++) { const x0 = 120 + dr() * 840, y0 = 700 + dr() * 1150, sp = 6 + dr() * 16, ph = dr() * 10;
        const x = x0 + Math.sin(t * 0.5 + ph) * 25, y = ((y0 - 700 + t * sp) % 1150) + 700, tw = 0.5 + 0.5 * Math.sin(t * 2 + ph * 3);
        if (inside([x, y], OUTER)) continue;
        ctx.fillStyle = `rgba(255,230,190,${ray * (0.12 + 0.35 * tw)})`; ctx.beginPath(); ctx.arc(x, y, 1 + dr() * 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }

  window.STYLE = {
    id: "stained-glass", names: ["lead", "glass", "light", "bloom", "post"], PH, setup, draw,
    caption: "ONE WINDOW  ·  FIVE PASSES  ·  ALL CODE",
    text: [246, 236, 220], accent: [255, 186, 90], glowText: [255, 150, 200], vignette: 0.45,
  };
})();
