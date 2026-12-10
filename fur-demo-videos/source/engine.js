// FUR demo films — procedural render engine (canvas 2D, deterministic per time t)
(function () {
  const E = {};
  E.C = {
    gold: '#EDBA1C', goldSoft: '#E9C25A', goldDeep: '#B8860B', maroon: '#45111C', maroonDeep: '#2A0A11',
    wine: '#6B1A2A', olive: '#3C7241', cream: '#FDF0E9', ivory: '#FBF6EE', ink: '#353434', grey: '#5A5656',
  };
  E.FLAG = ['#3E6FA3', '#EFE9DC', '#B5432F', '#4E7D4A', '#E3B23C'];

  // ---------- math ----------
  E.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  E.lerp = (a, b, t) => a + (b - a) * t;
  E.prog = (t, a, b) => E.clamp((t - a) / (b - a));
  E.smooth = (x) => { x = E.clamp(x); return x * x * (3 - 2 * x); };
  E.outCubic = (x) => 1 - Math.pow(1 - E.clamp(x), 3);
  E.inOutCubic = (x) => { x = E.clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  E.outExpo = (x) => { x = E.clamp(x); return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  E.inOutSine = (x) => -(Math.cos(Math.PI * E.clamp(x)) - 1) / 2;
  // window: fade in over [a, a+fi], fade out over [b-fo, b]
  E.win = (t, a, b, fi = 0.8, fo = 0.8) => E.smooth(E.prog(t, a, a + fi)) * (1 - E.smooth(E.prog(t, b - fo, b)));

  E.rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; };
  const hash = (i, seed) => { let x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  E.noise1 = (x, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return E.lerp(hash(i, seed), hash(i + 1, seed), u) * 2 - 1; };
  E.fbm1 = (x, seed = 0, oct = 5) => { let a = 0.5, s = 0, f = 1; for (let o = 0; o < oct; o++) { s += a * E.noise1(x * f, seed + o * 17); f *= 2.03; a *= 0.5; } return s; };

  // ---------- colour ----------
  const hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  E.mix = (a, b, t) => { const A = hex(a), B = hex(b); const c = A.map((v, i) => Math.round(E.lerp(v, B[i], E.clamp(t)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  E.rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  E.mixPal = (p, q, t) => p.map((c, i) => E.mix(c, q[i], t));

  // ---------- setup ----------
  E.init = (w, h) => {
    E.W = w; E.H = h;
    const cv = document.getElementById('c'); cv.width = w; cv.height = h;
    E.cv = cv; E.ctx = cv.getContext('2d');
    E.layers = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
    // grain tiles
    E.grain = [];
    for (let k = 0; k < 6; k++) {
      const g = document.createElement('canvas'); g.width = 384; g.height = 384;
      const gx = g.getContext('2d'); const im = gx.createImageData(384, 384); const r = E.rng(1000 + k * 77);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      gx.putImageData(im, 0, 0); E.grain.push(g);
    }
    E.ridges = {};
    return E.ctx;
  };
  // render a scene into an offscreen layer and composite with alpha
  E.layer = (idx, alpha, fn, ctx = E.ctx) => {
    if (alpha <= 0.001) return;
    const L = E.layers[idx], lx = L.getContext('2d');
    lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
    lx.clearRect(0, 0, E.W, E.H); fn(lx); lx.restore();
    ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(L, 0, 0); ctx.restore();
  };
  E.camera = (ctx, scale, ox = 0, oy = 0) => { ctx.translate(E.W / 2 + ox, E.H / 2 + oy); ctx.scale(scale, scale); ctx.translate(-E.W / 2, -E.H / 2); };

  // ---------- finishing ----------
  E.finish = (ctx, t, opt = {}) => {
    const W = E.W, H = E.H;
    // vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(20,5,8,${opt.vignette ?? 0.42})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // grain
    const g = E.grain[Math.floor(t * 24) % E.grain.length];
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = opt.grain ?? 0.07;
    const pat = ctx.createPattern(g, 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
    // fade from/to black
    const fb = opt.fade ?? 0; if (fb > 0) { ctx.fillStyle = `rgba(0,0,0,${fb})`; ctx.fillRect(0, 0, W, H); }
  };

  // ---------- skies & landscape ----------
  E.sky = (ctx, stops, y0 = 0, y1 = E.H) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, E.W, E.H);
  };
  E.PAL = {
    night: ['#0B0710', '#1A0C17', '#2A111C', '#3A1820'],
    predawn: ['#1B1026', '#3D1A2E', '#7A2E33', '#C2603A'],
    dawn: ['#4C2140', '#A3473F', '#E58B4A', '#F6C57A'],
    morning: ['#9FB7C9', '#D9CBB4', '#F3D9A9', '#FBE9C8'],
    mist: ['#C9D3D6', '#E3E1D7', '#F2E8D8', '#FBF2E4'],
  };
  E.stars = (ctx, t, alpha, seed = 7, n = 260, yMax = 0.7) => {
    if (alpha <= 0) return; const r = E.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = r() * E.W, y = r() * E.H * yMax, s = 0.4 + r() * 1.4, ph = r() * 6.28;
      const tw = 0.55 + 0.45 * Math.sin(t * (0.8 + r() * 1.6) + ph);
      ctx.fillStyle = `rgba(255,240,220,${alpha * tw * (0.35 + 0.65 * (1 - y / (E.H * yMax)))})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
    }
  };
  E.sun = (ctx, x, y, r, a = 1, col = '#FFE2A0') => {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r * 9);
    g.addColorStop(0, E.rgba('#FFD58A', 0.55 * a)); g.addColorStop(0.25, E.rgba('#F6A85A', 0.22 * a)); g.addColorStop(1, 'rgba(246,168,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, E.W, E.H);
    g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, E.rgba('#FFF6DE', a)); g.addColorStop(0.7, E.rgba(col, a)); g.addColorStop(1, E.rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  };
  // ridge profile (cached), returns array of heights 0..1 sampled per 4px over a wide span
  const ridge = (seed, rough, peaks) => {
    const key = seed + '_' + rough + '_' + peaks; if (E.ridges[key]) return E.ridges[key];
    const N = 1400, arr = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const x = i / N * peaks;
      let v = E.fbm1(x, seed, 6) * 0.65 + Math.abs(E.fbm1(x * 0.5, seed + 9, 3)) * 0.55;
      v += Math.pow(Math.abs(E.noise1(x * 2.2, seed + 3)), 1.5) * rough * 0.3;
      arr[i] = v;
    }
    E.ridges[key] = arr; return arr;
  };
  // mountain layer: baseY = y of average ridge, amp = height variation, colTop/colBot fill gradient, snow (0..1)
  E.mountain = (ctx, o) => {
    const { seed = 1, baseY, amp, colTop, colBot, shift = 0, rough = 1, peaks = 6, snow = 0, snowCol = '#F4EEE6', haze = 0, hazeCol = '#FFFFFF' } = o;
    const arr = ridge(seed, rough, peaks), N = arr.length, span = E.W * 2.2;
    const ys = [];
    ctx.beginPath(); ctx.moveTo(0, E.H);
    for (let x = 0; x <= E.W + 8; x += 6) {
      const u = ((x + shift + E.W * 0.6) / span) * N; const i = Math.floor(u) % N, f = u - Math.floor(u);
      const v = E.lerp(arr[(i + N) % N], arr[(i + 1 + N) % N], f);
      const y = baseY - v * amp; ys.push([x, y]); ctx.lineTo(x, y);
    }
    ctx.lineTo(E.W, E.H); ctx.closePath();
    const minY = baseY - amp * 1.1;
    const g = ctx.createLinearGradient(0, minY, 0, E.H); g.addColorStop(0, colTop); g.addColorStop(Math.min(0.999, (baseY + amp * 0.6 - minY) / (E.H - minY)), colBot); g.addColorStop(1, colBot);
    ctx.fillStyle = g; ctx.fill();
    if (snow > 0) {
      ctx.save(); ctx.clip();
      const sl = baseY - amp * 0.35;
      ctx.beginPath(); ctx.moveTo(0, E.H);
      ys.forEach(([x, y]) => ctx.lineTo(x, y + 2));
      for (let k = ys.length - 1; k >= 0; k--) { const [x, y] = ys[k]; const depth = Math.max(0, sl - y) * 0.55 + 6 * E.noise1(x * 0.05, seed); ctx.lineTo(x, Math.min(sl, y + depth)); }
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, minY, 0, sl); sg.addColorStop(0, E.rgba(snowCol, snow)); sg.addColorStop(1, E.rgba(snowCol, snow * 0.15));
      ctx.fillStyle = sg; ctx.fill(); ctx.restore();
    }
    if (haze > 0) { // atmospheric haze at the base of the layer
      const hg = ctx.createLinearGradient(0, baseY - amp * 0.3, 0, baseY + amp * 0.9);
      hg.addColorStop(0, E.rgba(hazeCol, 0)); hg.addColorStop(1, E.rgba(hazeCol, haze)); ctx.fillStyle = hg; ctx.fillRect(0, baseY - amp * 0.3, E.W, E.H);
    }
  };
  E.mistBand = (ctx, t, y, h, a, col = '#FFFFFF', seed = 3) => {
    for (let k = 0; k < 3; k++) {
      const off = (t * (8 + k * 5) + k * 400) % (E.W * 1.6);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, E.rgba(col, a)); g.addColorStop(1, E.rgba(col, 0));
      ctx.save(); ctx.translate(-E.W * 0.3 + off, y + Math.sin(t * 0.2 + k) * 10); ctx.scale(E.W * 0.7, h); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.283); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(-E.W * 1.1 + off, y + 20 + Math.cos(t * 0.2 + k) * 10); ctx.scale(E.W * 0.6, h * 0.8); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.283); ctx.fill(); ctx.restore();
    }
  };

  // ---------- prayer flags ----------
  E.prayerFlags = (ctx, t, o) => {
    const { x0, y0, x1, y1, sag = 60, n = 15, fw = 54, fh = 66, alpha = 1, wind = 1, seed = 1, line = 'rgba(40,25,20,0.8)', shade = 0 } = o;
    const P = (u) => { const x = E.lerp(x0, x1, u), y = E.lerp(y0, y1, u) + sag * 4 * u * (1 - u) + Math.sin(t * 0.9 + seed) * sag * 0.06 * 4 * u * (1 - u); return [x, y]; };
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.strokeStyle = line; ctx.lineWidth = Math.max(1, fw * 0.035); ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const [x, y] = P(k / 60); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n; const [x, y] = P(u); const [xa] = P(u - 0.5 / n * 0.85); const [xb] = P(u + 0.5 / n * 0.85);
      const w = Math.min(fw, xb - xa); const col = E.FLAG[i % 5]; const S = 6;
      const ph = t * 2.4 * wind + i * 0.7 + seed;
      // cloth: strips across width, each with sway displacement growing to the bottom
      for (let s = 0; s < S; s++) {
        const a0 = s / S, a1 = (s + 1) / S;
        const dx = (a) => Math.sin(ph + a * 2.2) * 7 * wind; const dy = (a) => Math.cos(ph * 0.8 + a * 3) * 3 * wind;
        const xl = x - w / 2 + a0 * w, xr = x - w / 2 + a1 * w;
        ctx.beginPath();
        ctx.moveTo(xl, y); ctx.lineTo(xr, y);
        ctx.lineTo(xr + dx(a1) * 1.3 + wind * 10, y + fh + dy(a1));
        ctx.lineTo(xl + dx(a0) * 1.3 + wind * 10, y + fh + dy(a0));
        ctx.closePath();
        const lum = 0.86 + 0.14 * Math.sin(ph + a0 * 2.2 + 1.2);
        ctx.fillStyle = E.mix(col, lum > 0.93 ? '#FFFFFF' : '#000000', Math.abs(lum - 0.93) * 2.2 + shade);
        ctx.fill();
      }
      // faint printed text lines (wind horse block print suggestion)
      ctx.strokeStyle = 'rgba(30,20,20,0.18)'; ctx.lineWidth = 1;
      for (let l = 0; l < 4; l++) { const yy = y + fh * (0.3 + l * 0.14); const sw = Math.sin(ph + 1.1) * 7 * wind * (yy - y) / fh * 1.3 + wind * 10 * (yy - y) / fh; ctx.beginPath(); ctx.moveTo(x - w * 0.32 + sw, yy); ctx.lineTo(x + w * 0.32 + sw, yy); ctx.stroke(); }
    }
    ctx.restore();
  };

  // ---------- butter lamp ----------
  E.lamp = (ctx, t, x, y, s = 1, a = 1, flameA = 1) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
    // glow
    const fl = 1 + 0.06 * E.noise1(t * 7, 4) + 0.04 * E.noise1(t * 13, 9);
    let g = ctx.createRadialGradient(0, -70, 0, 0, -70, 520 * fl);
    g.addColorStop(0, `rgba(255,196,110,${0.55 * flameA})`); g.addColorStop(0.3, `rgba(240,150,60,${0.16 * flameA})`); g.addColorStop(1, 'rgba(240,150,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -70, 520 * fl, 0, 6.283); ctx.fill();
    // cup body (brass)
    const bg = ctx.createLinearGradient(-60, 0, 60, 0);
    bg.addColorStop(0, '#5A3A12'); bg.addColorStop(0.35, '#D8A944'); bg.addColorStop(0.5, '#F6D88A'); bg.addColorStop(0.7, '#B9862E'); bg.addColorStop(1, '#4A2E0E');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(-62, -30); ctx.bezierCurveTo(-60, 10, -30, 22, -12, 26); ctx.lineTo(-10, 60); ctx.bezierCurveTo(-30, 66, -42, 74, -44, 84); ctx.lineTo(44, 84); ctx.bezierCurveTo(42, 74, 30, 66, 10, 60); ctx.lineTo(12, 26); ctx.bezierCurveTo(30, 22, 60, 10, 62, -30); ctx.closePath(); ctx.fill();
    // rim + ghee
    ctx.fillStyle = '#7A5418'; ctx.beginPath(); ctx.ellipse(0, -30, 62, 11, 0, 0, 6.283); ctx.fill();
    const gg = ctx.createRadialGradient(0, -30, 0, 0, -30, 58); gg.addColorStop(0, `rgba(255,226,150,${0.6 + 0.4 * flameA})`); gg.addColorStop(1, '#C88D2A');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, -29, 56, 8, 0, 0, 6.283); ctx.fill();
    // rim highlight from flame
    ctx.strokeStyle = `rgba(255,230,170,${0.5 * flameA})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, -30, 62, 11, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    // wick
    ctx.strokeStyle = '#2A1A10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -44); ctx.stroke();
    if (flameA > 0) {
      const sway = E.noise1(t * 3.1, 2) * 5, h = (70 + 8 * E.noise1(t * 5, 6)) * (0.4 + 0.6 * flameA);
      ctx.save(); ctx.globalAlpha = a * flameA;
      const fg = ctx.createRadialGradient(0, -44 - h * 0.35, 2, 0, -44 - h * 0.35, h * 0.75);
      fg.addColorStop(0, '#FFFBEA'); fg.addColorStop(0.35, '#FFE08A'); fg.addColorStop(0.75, 'rgba(255,150,40,0.85)'); fg.addColorStop(1, 'rgba(230,90,20,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(0, -40);
      ctx.bezierCurveTo(-19, -52, -14, -44 - h * 0.6, sway, -44 - h); ctx.bezierCurveTo(14, -44 - h * 0.6, 19, -52, 0, -40); ctx.fill();
      ctx.fillStyle = 'rgba(120,150,255,0.35)'; ctx.beginPath(); ctx.ellipse(0, -46, 5, 8, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  // ---------- particles (golden motes) ----------
  E.motes = (ctx, t, o = {}) => {
    const { n = 70, seed = 5, x0 = 0, x1 = E.W, y0 = 0, y1 = E.H, col = '#FFD27A', a = 1, size = 1, speed = 1, rise = 1 } = o;
    if (a <= 0) return; const r = E.rng(seed);
    for (let i = 0; i < n; i++) {
      const bx = x0 + r() * (x1 - x0), by = r(), sp = (0.02 + r() * 0.05) * speed, ph = r() * 6.28, sz = (0.8 + r() * 2.6) * size, depth = r();
      const yy = y1 - (((by + t * sp * rise) % 1 + 1) % 1) * (y1 - y0);
      const xx = bx + Math.sin(t * 0.5 + ph) * 22 * (0.5 + depth);
      const edge = Math.sin(Math.PI * (y1 - yy) / (y1 - y0));
      const al = a * edge * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph)));
      const gr = ctx.createRadialGradient(xx, yy, 0, xx, yy, sz * 4);
      gr.addColorStop(0, E.rgba(col, al)); gr.addColorStop(0.3, E.rgba(col, al * 0.4)); gr.addColorStop(1, E.rgba(col, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(xx, yy, sz * 4, 0, 6.283); ctx.fill();
    }
  };

  // ---------- polylines / line art ----------
  E.bez = (p0, p1, p2, p3, n = 24) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; out.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } return out; };
  E.arcPts = (cx, cy, r, a0, a1, n = 64) => { const o = []; for (let i = 0; i <= n; i++) { const a = E.lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  E.drawPoly = (ctx, pts, p = 1) => {
    if (p <= 0 || pts.length < 2) return;
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * E.clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const d = seg[i - 1]; if (rem >= d) { ctx.lineTo(pts[i][0], pts[i][1]); rem -= d; } else { const f = rem / d; ctx.lineTo(E.lerp(pts[i - 1][0], pts[i][0], f), E.lerp(pts[i - 1][1], pts[i][1], f)); break; } }
    ctx.stroke();
  };
  // draw a list of polylines staggered by progress
  E.drawSet = (ctx, set, p, stagger = 0.5) => { const n = set.length; set.forEach((pts, i) => { const a = (i / n) * stagger, b = a + (1 - stagger); E.drawPoly(ctx, pts, E.inOutSine(E.prog(p, a, b))); }); };

  E.lotusSet = (cx, cy, s) => {
    const set = [];
    const petal = (ang, len, wid, base = [cx, cy]) => {
      const tip = [base[0] + Math.sin(ang) * len * s, base[1] - Math.cos(ang) * len * s];
      const nx = Math.cos(ang) * wid * s, ny = Math.sin(ang) * wid * s;
      const m1 = [base[0] + (tip[0] - base[0]) * 0.45 - nx, base[1] + (tip[1] - base[1]) * 0.45 - ny];
      const m2 = [base[0] + (tip[0] - base[0]) * 0.45 + nx, base[1] + (tip[1] - base[1]) * 0.45 + ny];
      return E.bez(base, m1, [tip[0] - nx * 0.2, tip[1] - ny * 0.2], tip, 20).concat(E.bez(tip, [tip[0] + nx * 0.2, tip[1] + ny * 0.2], m2, base, 20).slice(1));
    };
    set.push(petal(0, 150, 46));
    [-0.42, 0.42].forEach((a) => set.push(petal(a, 135, 40)));
    [-0.9, 0.9].forEach((a) => set.push(petal(a, 115, 36)));
    [-1.3, 1.3].forEach((a) => set.push(petal(a, 92, 30)));
    // base waterline
    set.push([[cx - 200 * s, cy + 14 * s], [cx + 200 * s, cy + 14 * s]]);
    set.push([[cx - 130 * s, cy + 30 * s], [cx + 130 * s, cy + 30 * s]]);
    return set;
  };
  E.mandalaSet = (cx, cy, R, petals = 16) => {
    const set = [];
    [1, 0.82, 0.56, 0.34, 0.16].forEach((k) => set.push(E.arcPts(cx, cy, R * k, -Math.PI / 2, Math.PI * 1.5, 120)));
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * 6.283, a2 = a + 6.283 / petals;
      const p0 = [cx + Math.cos(a) * R * 0.56, cy + Math.sin(a) * R * 0.56], p3 = [cx + Math.cos(a2) * R * 0.56, cy + Math.sin(a2) * R * 0.56];
      const am = (a + a2) / 2; const tip = [cx + Math.cos(am) * R * 0.8, cy + Math.sin(am) * R * 0.8];
      set.push(E.bez(p0, [cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72], tip, tip, 10).concat(E.bez(tip, tip, [cx + Math.cos(a2) * R * 0.72, cy + Math.sin(a2) * R * 0.72], p3, 10)));
      const q0 = [cx + Math.cos(a) * R * 0.16, cy + Math.sin(a) * R * 0.16]; const qt = [cx + Math.cos(am) * R * 0.33, cy + Math.sin(am) * R * 0.33]; const q3 = [cx + Math.cos(a2) * R * 0.16, cy + Math.sin(a2) * R * 0.16];
      set.push(E.bez(q0, qt, qt, q3, 12));
    }
    return set;
  };
  E.mandalaDots = (ctx, cx, cy, R, n, a, col, rot = 0, rr = 3) => { ctx.fillStyle = E.rgba(col, a); for (let i = 0; i < n; i++) { const an = rot + (i / n) * 6.283; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * R, cy + Math.sin(an) * R, rr, 0, 6.283); ctx.fill(); } };

  // ---------- typography ----------
  E.F = { disp: '"Cormorant Garamond"', body: '"Libre Baskerville"', tib: '"Noto Serif Tibetan"' };
  E.text = (ctx, str, x, y, o = {}) => {
    const { size = 40, font = E.F.body, weight = 400, italic = false, color = '#FFFFFF', align = 'center', track = 0, a = 1, blur = 0, dy = 0, shadow = 0, base = 'alphabetic' } = o;
    if (a <= 0.003) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base;
    ctx.letterSpacing = track + 'px'; ctx.fillStyle = color;
    if (blur > 0.2) ctx.filter = `blur(${blur}px)`;
    if (shadow) { ctx.shadowColor = `rgba(0,0,0,${shadow})`; ctx.shadowBlur = size * 0.5; ctx.shadowOffsetY = 2; }
    // letterSpacing adds trailing space; compensate for centered text
    const comp = align === 'center' ? track / 2 : 0;
    ctx.fillText(str, x + comp, y + dy); ctx.restore();
  };
  // animated reveal: fade + rise + de-blur
  E.rtext = (ctx, str, x, y, t, t0, o = {}) => {
    const { dur = 1.1, out = 1e9, outDur = 0.7, rise = 18 } = o;
    const p = E.outCubic(E.prog(t, t0, t0 + dur)); const q = 1 - E.smooth(E.prog(t, out, out + outDur));
    E.text(ctx, str, x, y, { ...o, a: (o.a ?? 1) * p * q, blur: (1 - p) * 10 + (1 - q) * 6, dy: (1 - p) * rise - (1 - q) * 8 });
  };
  // word-by-word reveal with wrapping; timings: array of word-start times or perWord
  E.layoutWords = (ctx, str, o) => {
    const { size, font = E.F.body, weight = 400, italic = false, maxW, track = 0 } = o;
    ctx.save(); ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; ctx.letterSpacing = track + 'px';
    const words = str.split(' '); const sp = ctx.measureText(' ').width; const lines = [[]]; let lw = 0;
    words.forEach((w, wi) => { const st = o.wordStyle ? o.wordStyle(w, wi) : null; if (st) ctx.font = `${(st.italic ?? italic) ? 'italic ' : ''}${weight} ${size}px ${font}`; const ww = ctx.measureText(w).width; if (st) ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ w, ww }); lw += ww + sp; });
    ctx.restore(); return { lines, sp };
  };
  E.rwords = (ctx, str, cx, cy, t, t0, o = {}) => {
    const { size = 60, lh = 1.3, perWord = 0.12, dur = 0.9, out = 1e9, outDur = 0.8, align = 'center', starts = null } = o;
    const { lines, sp } = E.layoutWords(ctx, str, o);
    const totalH = lines.length * size * lh; let y = cy - totalH / 2 + size * 0.85; let k = 0;
    const q = 1 - E.smooth(E.prog(t, out, out + outDur));
    lines.forEach((ln) => {
      const lw = ln.reduce((s, w) => s + w.ww, 0) + sp * (ln.length - 1);
      let x = align === 'center' ? cx - lw / 2 : cx;
      ln.forEach((w) => {
        const st = starts ? starts(k) : t0 + k * perWord; const p = E.outCubic(E.prog(t, st, st + dur));
        const ws = o.wordStyle ? o.wordStyle(w.w, k) : null; E.text(ctx, w.w, x, y, { ...o, ...(ws || {}), align: 'left', a: (o.a ?? 1) * p * q, blur: (1 - p) * 8 + (1 - q) * 5, dy: (1 - p) * 14 });
        x += w.ww + sp; k++;
      });
      y += size * lh;
    });
  };
  E.countWords = (s) => s.split(' ').length;
  // hairline rule that grows from centre, with a small diamond
  E.rule = (ctx, cx, y, w, p, col = E.C.gold, a = 1, diamond = true) => {
    if (p <= 0 || a <= 0) return; const e = E.inOutCubic(p);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - w / 2 * e, y); ctx.lineTo(cx - 14, y); ctx.moveTo(cx + 14, y); ctx.lineTo(cx + w / 2 * e, y); ctx.stroke();
    if (diamond) { ctx.fillStyle = col; ctx.translate(cx, y); ctx.rotate(Math.PI / 4); const d = 5 * E.outCubic(E.prog(p, 0.3, 1)); ctx.fillRect(-d, -d, d * 2, d * 2); }
    ctx.restore();
  };
  // logo with emblem pop + wordmark wipe
  E.logo = (ctx, img, cx, cy, w, p, a = 1) => {
    if (!img || p <= 0 || a <= 0) return; const h = w * img.height / img.width; const x = cx - w / 2, y = cy - h / 2;
    const split = 0.225; // emblem fraction of width
    ctx.save(); ctx.globalAlpha *= a;
    const pe = E.outCubic(E.prog(p, 0, 0.45)); const sc = 0.85 + 0.15 * pe;
    ctx.save(); ctx.globalAlpha *= pe; const ex = x + w * split / 2, ey = y + h / 2; ctx.translate(ex, ey); ctx.scale(sc, sc); ctx.translate(-ex, -ey);
    ctx.drawImage(img, 0, 0, img.width * split, img.height, x, y, w * split, h); ctx.restore();
    const pw = E.inOutCubic(E.prog(p, 0.3, 1));
    ctx.save(); ctx.beginPath(); ctx.rect(x + w * split, y - 10, w * (1 - split) * pw, h + 20); ctx.clip();
    ctx.globalAlpha *= E.prog(p, 0.3, 0.6);
    ctx.drawImage(img, img.width * split, 0, img.width * (1 - split), img.height, x + w * split, y, w * (1 - split), h); ctx.restore();
    ctx.restore();
  };
  E.loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

  window.E = E;
})();
