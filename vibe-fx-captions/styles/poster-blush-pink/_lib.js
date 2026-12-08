// Poster / blush-pink shared helpers (namespace window.PBP). Dreamy pop & tactile poster kit.
// Everything is a pure function of its inputs; the bitmap cache is keyed by those inputs, so no
// visible state is carried between frames (it only saves recomputing the same word bitmap).
(function () {
  const P = {};
  P.C = {
    blush: "#f4c3cc", blushD: "#e59aab", bubble: "#ff78b4", bubbleD: "#d83a7c", cherry: "#d3112e", cherryD: "#86061b",
    butter: "#ffe17d", butterD: "#e2b23a", mint: "#9fe3c6", mintD: "#3fae85", lilac: "#c6aef2", lilacD: "#7f5fc4",
    cream: "#fff3e3", creamD: "#ecd9c0", choc: "#4b2516", chocL: "#7b4a31", ink: "#3b0f22", white: "#ffffff",
  };
  P.TEX = "assets/tex/poster-blush-pink/";
  P.A = n => P.TEX + n;

  // ------------------------------------------------------------- basics ----
  const cache = new Map();
  P.cache = (key, fn) => {
    let v = cache.get(key);
    if (v !== undefined) { cache.delete(key); cache.set(key, v); return v; }
    v = fn(); cache.set(key, v);
    while (cache.size > 220) cache.delete(cache.keys().next().value);
    return v;
  };
  P.canvas = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  P.out = S => 1 - U.inCubic(S.outP);
  P.k = (w, lt, len = 0.22, lead = 0.05) => U.clamp((lt - (w.t0 - lead)) / len);
  P.on = (w, lt, lead = 0.05) => lt >= w.t0 - lead;
  P.strip = s => s.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9'!?.,]+$/g, "");
  P.bare = s => s.replace(/[^A-Za-z0-9'’&-]/g, "");
  P.rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  P.mix = (a, b, t) => { const A = P.rgb(a), B = P.rgb(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`; };
  P.key = S => S.words.map(w => w.w).join(" ");

  // ------------------------------------------------------------- layout ----
  // Lay out ALL the segment's words as a poster block. o:
  //  font(size, w) -> font string, upper, maxW, maxH, max, min (font px), lh (line height / size),
  //  scale(w) per-word size multiplier, gap (x size), cx, cy, align (center|left|right), maxLines
  // returns { size, lines:[{y, h, width, x0, words}], items:[{...w, txt, x, y, size, width, line}], top, bottom, w }
  P.layout = (c, words, o) => {
    const scale = o.scale || (() => 1);
    const txtOf = w => { if (o.txt) return o.txt(w); let t = w.w; if (o.upper) t = t.toUpperCase(); if (o.strip) t = P.bare(t) || t; return t; };
    const lhF = o.lh || 1.0, gapF = o.gap != null ? o.gap : 0.25;
    const maxW = o.maxW || 900, maxH = o.maxH || 1000;
    let best = null;
    for (let s = o.max || 220; s >= (o.min || 40); s -= 4) {
      const lines = []; let cur = null, ok = true;
      for (const w of words) {
        const sz = s * scale(w); c.font = o.font(sz, w); const t = txtOf(w);
        const ww = c.measureText(t).width + (o.pad || 0) * sz;
        if (ww > maxW) { ok = false; break; }
        const gap = gapF * sz;
        if (cur && cur.width + gap + ww <= maxW && !(o.breakAt && o.breakAt(w, cur))) {
          cur.words.push({ ...w, txt: t, size: sz, width: ww, x: cur.width + gap }); cur.width += gap + ww; cur.h = Math.max(cur.h, sz * lhF);
        } else {
          cur = { words: [{ ...w, txt: t, size: sz, width: ww, x: 0 }], width: ww, h: sz * lhF }; lines.push(cur);
        }
      }
      if (!ok) continue;
      if (o.maxLines && lines.length > o.maxLines) continue;
      const H = lines.reduce((a, l) => a + l.h, 0);
      if (H > maxH) continue;
      best = { size: s, lines, H }; break;
    }
    if (!best) { // fall back to the min size, one word per line squeezed
      const s = o.min || 40; const lines = words.map(w => { const sz = s * scale(w); c.font = o.font(sz, w); const t = txtOf(w); const ww = Math.min(maxW, c.measureText(t).width); return { words: [{ ...w, txt: t, size: sz, width: ww, x: 0 }], width: ww, h: sz * lhF }; });
      best = { size: s, lines, H: lines.reduce((a, l) => a + l.h, 0) };
    }
    const cx = o.cx != null ? o.cx : 540, cy = o.cy != null ? o.cy : 900;
    let y = (o.top != null ? (o.valign === "bottom" ? o.top + (o.maxH || 0) - best.H : o.valign === "middle" ? o.top + ((o.maxH || 0) - best.H) / 2 : o.top) : cy - best.H / 2);
    const items = []; let wmax = 0;
    best.lines.forEach((ln, li) => {
      const x0 = o.align === "left" ? cx : o.align === "right" ? cx - ln.width : cx - ln.width / 2;
      ln.x0 = x0; ln.top = y; ln.y = y + ln.h * (o.base != null ? o.base : 0.8); y += ln.h;
      wmax = Math.max(wmax, ln.width);
      ln.words.forEach(w => { w.x += x0; w.y = ln.y; w.line = li; items.push(w); });
    });
    return { size: best.size, lines: best.lines, items, top: best.lines[0].top, bottom: y, w: wmax };
  };

  // Split the line into a title block (first words) and a body block (the rest), choosing the
  // split that keeps both as big as possible. A/B are P.layout options (use top + maxH for each).
  P.split = (c, words, A, B, bias = 1) => {
    if (words.length < 2) return { a: P.layout(c, words, A), b: null, n: words.length };
    let best = null;
    for (let n = 1; n < words.length; n++) {
      const a = P.layout(c, words.slice(0, n), A); if (a.lines.length > (A.maxLines || 2)) continue;
      const b = P.layout(c, words.slice(n), B);
      const sc = Math.min(a.size * bias, b.size) + 0.02 * a.size;
      if (!best || sc > best.sc) best = { a, b, n, sc };
    }
    if (!best) { const a = P.layout(c, words.slice(0, 1), A), b = P.layout(c, words.slice(1), B); best = { a, b, n: 1 }; }
    best.items = best.a.items.concat(best.b ? best.b.items : []);
    return best;
  };

  // ------------------------------------------------------------ bitmaps ----
  // A word's white mask on a tight canvas. returns { cv, ox, oy, w, h } where (ox, oy) is the
  // offset from the text origin (left, alphabetic baseline) to the canvas top-left.
  P.mask = (txt, font, pad = 20, opt = {}) => P.cache(`mask|${txt}|${font}|${pad}|${opt.sp || 0}|${opt.stroke || 0}|${opt.skew || 0}`, () => {
    const t = P.canvas(4, 4).getContext("2d"); t.font = font; if (opt.sp) t.letterSpacing = opt.sp + "px";
    const m = t.measureText(txt);
    const L = Math.ceil(m.actualBoundingBoxLeft || 0), R = Math.ceil(m.actualBoundingBoxRight || m.width);
    const A = Math.ceil(m.actualBoundingBoxAscent), D = Math.ceil(m.actualBoundingBoxDescent);
    const sk = opt.skew || 0, st = opt.stroke || 0, ex = Math.abs(sk) * (A + D);
    const w = L + R + pad * 2 + ex + st * 2, h = A + D + pad * 2 + st * 2;
    const cv = P.canvas(w, h), c = cv.getContext("2d");
    c.font = font; if (opt.sp) c.letterSpacing = opt.sp + "px";
    c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineJoin = "round"; c.lineWidth = st * 2;
    const ox = -(L + pad + st + (sk < 0 ? ex : 0)), oy = -(A + pad + st);
    c.translate(-ox, -oy); if (sk) c.transform(1, 0, -sk, 1, 0, 0);
    c.fillText(txt, 0, 0); if (st) c.strokeText(txt, 0, 0);
    return { cv, ox, oy, w: cv.width, h: cv.height, adv: m.width, A, D };
  });

  // dilate a mask by r px (die-cut border / fat outline): stamps around a circle
  P.dilate = (key, mk, r, col = "#fff") => P.cache(`dil|${key}|${r}|${col}`, () => {
    const cv = P.canvas(mk.w + r * 2, mk.h + r * 2), c = cv.getContext("2d");
    const n = Math.max(12, Math.round(r * 1.2));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; c.drawImage(mk.cv, r + Math.cos(a) * r, r + Math.sin(a) * r); }
    c.drawImage(mk.cv, r, r);
    c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return { cv, ox: mk.ox - r, oy: mk.oy - r, w: cv.width, h: cv.height };
  });

  // soft shadow of a mask (cached): returns canvas same frame as mask padded by b*2
  P.shadow = (key, mk, b, col = "rgba(80,10,30,1)") => P.cache(`sh|${key}|${b}|${col}`, () => {
    const pad = b * 2, cv = P.canvas(mk.w + pad * 2, mk.h + pad * 2), c = cv.getContext("2d");
    c.filter = `blur(${b}px)`; c.drawImage(mk.cv, pad, pad); c.filter = "none";
    c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return { cv, ox: mk.ox - pad, oy: mk.oy - pad, w: cv.width, h: cv.height };
  });

  // texture pixels (declared asset image) as ImageData, cached
  P.texData = (S, name) => P.cache(`tex|${name}`, () => {
    const im = S.img(P.A(name)); if (!im) return null;
    const cv = P.canvas(im.width, im.height), c = cv.getContext("2d"); c.drawImage(im, 0, 0);
    return c.getImageData(0, 0, cv.width, cv.height);
  });
  // procedural value noise grid (no asset needed), tileable 256
  P.noiseData = (seed = 1) => P.cache(`nz|${seed}`, () => {
    const n = 256, cv = P.canvas(n, n), c = cv.getContext("2d");
    const im = c.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = U.hash(i * 0.731 + seed * 17.3) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0); return { cv, im };
  });

  // ------------------------------------------------- height-field shading ----
  // Turn a white mask into a lit 3D material (inflated vinyl, jelly, marshmallow, satin...).
  // o: blur (px), depth, profile ("round"|"soft"|"flat"), base [r,g,b] or albedo canvas (same size),
  //    light [x,y,z], amb, dif, spec, shin, spec2, shin2, specCol, rim [r,g,b], rimK,
  //    alpha: fn(h, nz) -> 0..1 multiplier (translucency), bump: {data(ImageData), sc, amp, ox, oy},
  //    ridges: {freq, amp, dir:[x,y]} adds piped stripes, deep [r,g,b] colour in the thick middle (jelly)
  P.lit = (key, mk, o) => P.cache(`lit|${key}`, () => {
    const w = mk.w, h = mk.h;
    const mc = mk.cv.getContext("2d").getImageData(0, 0, w, h).data;
    const bcv = P.canvas(w, h), bc = bcv.getContext("2d");
    bc.filter = `blur(${o.blur}px)`; bc.drawImage(mk.cv, 0, 0); bc.filter = "none";
    const bd = bc.getImageData(0, 0, w, h).data;
    const H = new Float32Array(w * h);
    let MA = null;
    if (o.fluff) { // fluffy/cloudy edge: threshold the blurred mask against noise
      const f = o.fluff, d = f.data, tw = d.width, th = d.height, sc = f.sc || 1;
      MA = new Uint8ClampedArray(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, tx = ((Math.floor((x + (f.ox || 0)) * sc) % tw) + tw) % tw, ty = ((Math.floor((y + (f.oy || 0)) * sc) % th) + th) % th;
        const n = d.data[(ty * tw + tx) * 4] / 255 - 0.5;
        const v = (bd[i * 4 + 3] / 255 + n * f.amp - (f.thr || 0.5)) / (f.soft || 0.06);
        MA[i] = U.clamp(v * 0.5 + 0.5) * 255;
      }
    }
    const mA = i => MA ? MA[i] : mc[i * 4 + 3];
    const prof = o.profile || "round";
    for (let i = 0; i < w * h; i++) {
      const m = mA(i) / 255; if (m <= 0) { H[i] = 0; continue; }
      let t = U.clamp((bd[i * 4 + 3] / 255 - 0.42) / 0.58);
      let v = prof === "round" ? Math.sqrt(1 - (1 - t) * (1 - t)) : prof === "soft" ? t * t * (3 - 2 * t) : prof === "pillow" ? Math.pow(t, 0.35) : t;
      H[i] = v * m;
    }
    if (o.bump && o.bump.data) {
      const d = o.bump.data, tw = d.width, th = d.height, sc = o.bump.sc || 1, amp = o.bump.amp || 0.1, ox = o.bump.ox || 0, oy = o.bump.oy || 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (H[i] <= 0) continue;
        const tx = ((Math.floor((x + ox) * sc) % tw) + tw) % tw, ty = ((Math.floor((y + oy) * sc) % th) + th) % th;
        H[i] += (d.data[(ty * tw + tx) * 4] / 255 - 0.5) * amp * (o.bump.edge ? Math.min(1, H[i] * 3) : 1);
      }
    }
    if (o.ridges) {
      const r = o.ridges, dx = r.dir ? r.dir[0] : 0, dy = r.dir ? r.dir[1] : 1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (H[i] <= 0) continue;
        const ph = (x * dx + y * dy) * r.freq + (r.warp ? Math.sin(x * 0.02 + y * 0.013) * r.warp : 0);
        H[i] += Math.abs(Math.sin(ph)) * r.amp * Math.min(1, H[i] * 2.5);
      }
    }
    if (o.hmod) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (H[i] > 0) H[i] = o.hmod(x, y, H[i]); }
    const out = bc.createImageData(w, h), od = out.data;
    const alb = o.albedo ? o.albedo.getContext("2d").getImageData(0, 0, w, h).data : null;
    const base = o.base || [255, 120, 180];
    let L = o.light || [-0.45, -0.65, 0.62]; const ll = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
    let Hv = [L[0], L[1], L[2] + 1]; const hl = Math.hypot(Hv[0], Hv[1], Hv[2]); Hv = [Hv[0] / hl, Hv[1] / hl, Hv[2] / hl];
    let L2 = o.light2 || [0.55, -0.35, 0.75]; const l2 = Math.hypot(L2[0], L2[1], L2[2]); L2 = [L2[0] / l2, L2[1] / l2, L2[2] / l2];
    let H2 = [L2[0], L2[1], L2[2] + 1]; const h2l = Math.hypot(H2[0], H2[1], H2[2]); H2 = [H2[0] / h2l, H2[1] / h2l, H2[2] / h2l];
    const depth = o.depth != null ? o.depth : o.blur * 1.2;
    const amb = o.amb != null ? o.amb : 0.42, dif = o.dif != null ? o.dif : 0.7;
    const ks = o.spec != null ? o.spec : 0.9, sh = o.shin || 60, ks2 = o.spec2 != null ? o.spec2 : 0.25, sh2 = o.shin2 || 8;
    const sc = o.specCol || [255, 255, 255], rim = o.rim, rk = o.rimK || 0, deep = o.deep;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, m = mA(i); if (!m) continue;
      let nx = (H[i - 1] - H[i + 1]) * depth, ny = (H[i - w] - H[i + w]) * depth, nz = 1;
      const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const d = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const s1 = Math.pow(Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]), sh);
      const s2 = Math.pow(Math.max(0, nx * H2[0] + ny * H2[1] + nz * H2[2]), sh2);
      let r, g, b;
      if (alb) { r = alb[i * 4]; g = alb[i * 4 + 1]; b = alb[i * 4 + 2]; } else { r = base[0]; g = base[1]; b = base[2]; }
      if (deep) { const t = H[i] * H[i]; r += (deep[0] - r) * t; g += (deep[1] - g) * t; b += (deep[2] - b) * t; }
      const lum = amb + dif * d;
      r *= lum; g *= lum; b *= lum;
      if (rim) { const f = Math.pow(1 - nz, 2) * rk; r += (rim[0] - r) * f; g += (rim[1] - g) * f; b += (rim[2] - b) * f; }
      const sp = ks * s1 + ks2 * s2;
      r += sc[0] * sp; g += sc[1] * sp; b += sc[2] * sp;
      od[i * 4] = r > 255 ? 255 : r; od[i * 4 + 1] = g > 255 ? 255 : g; od[i * 4 + 2] = b > 255 ? 255 : b;
      let a = m; if (o.alpha) a = m * U.clamp(o.alpha(H[i], nz, sp));
      od[i * 4 + 3] = a;
    }
    const cv = P.canvas(w, h); cv.getContext("2d").putImageData(out, 0, 0);
    return { cv, ox: mk.ox, oy: mk.oy, w, h };
  });

  // cumulus / cotton-candy letters: soft shaded puffs scattered over the glyph mask
  // o: r (puff radius), step, light "#fff", mid, dark, seed
  P.puffs = (key, mk, o) => P.cache(`puff|${key}`, () => {
    const pad = Math.ceil(o.r * 1.4), w = mk.w + pad * 2, h = mk.h + pad * 2;
    const md = mk.cv.getContext("2d").getImageData(0, 0, mk.w, mk.h).data;
    const cv = P.canvas(w, h), c = cv.getContext("2d");
    const pts = [], st = o.step || o.r * 0.55;
    for (let y = 0; y < mk.h; y += st) for (let x = 0; x < mk.w; x += st) {
      const jx = x + (U.hash(x * 1.3 + y * 7.1 + (o.seed || 0)) - 0.5) * st, jy = y + (U.hash(x * 3.7 + y * 2.3 + (o.seed || 0)) - 0.5) * st;
      const xi = Math.round(jx), yi = Math.round(jy);
      if (xi < 0 || yi < 0 || xi >= mk.w || yi >= mk.h) continue;
      if (md[(yi * mk.w + xi) * 4 + 3] > 128) pts.push([jx + pad, jy + pad, o.r * (0.55 + 0.6 * U.hash(x * 0.7 + y * 1.9))]);
    }
    // back-to-front: lower puffs first so upper ones overlap like cumulus
    pts.sort((a, b) => a[1] - b[1]);
    const shade = (x, y, r, a) => {
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
      g.addColorStop(0, o.light || "#ffffff"); g.addColorStop(0.5, o.mid || "#ffd0e4"); g.addColorStop(0.82, o.dark || "#d99ad0"); g.addColorStop(1, U.rgba(o.dark || "#d99ad0", 0));
      c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    };
    for (const p of pts) shade(p[0], p[1], p[2], 1);
    c.globalAlpha = 1;
    const out = P.canvas(w, h), oc = out.getContext("2d");
    oc.filter = `blur(${Math.max(1, o.r * (o.blur || 0.1)).toFixed(1)}px)`; oc.drawImage(cv, 0, 0); oc.filter = "none";
    return { cv: out, ox: mk.ox - pad, oy: mk.oy - pad, w, h };
  });

  // albedo canvas: mask filled with a texture/pattern (draw fn receives ctx, w, h)
  P.albedo = (key, mk, draw) => P.cache(`alb|${key}`, () => {
    const cv = P.canvas(mk.w, mk.h), c = cv.getContext("2d"); draw(c, mk.w, mk.h); return cv;
  });

  // draw a cached bitmap {cv, ox, oy} at text origin (x, y) with scale/rotation about pivot (px, py rel. origin)
  P.blit = (c, bm, x, y, sc = 1, rot = 0, pvx = 0, pvy = 0, sy = null) => {
    c.save(); c.translate(x + pvx, y + pvy); if (rot) c.rotate(rot); c.scale(sc, sy != null ? sy : sc);
    c.drawImage(bm.cv, bm.ox - pvx, bm.oy - pvy); c.restore();
  };

  // --------------------------------------------------------------- grain ----
  P.grainTile = () => P.cache("grainTile", () => {
    const n = 192, cv = P.canvas(n, n), c = cv.getContext("2d"), im = c.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = 128 + (U.hash(i * 1.37 + 3.1) + U.hash(i * 0.91 + 7.7) - 1) * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0); return cv;
  });
  // film grain over the frame (or a region). amt ~0.06..0.2
  P.grain = (c, S, amt = 0.1, mode = "overlay") => {
    const t = P.grainTile(); const pat = c.createPattern(t, "repeat");
    const f = Math.floor(S.t * 24);
    c.save(); c.globalCompositeOperation = mode; c.globalAlpha = amt;
    c.translate(-(f * 67 % 192), -(f * 131 % 192)); c.fillStyle = pat; c.fillRect(0, 0, 1080 + 192, 1920 + 192); c.restore();
  };

  // ------------------------------------------------------------- doodles ----
  // polyline helpers: shapes as point lists, drawn on with progress like a marker
  P.pts = {
    star: (x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) => { const p = []; for (let i = 0; i <= n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return p; },
    heart: (x, y, s, n = 48) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; p.push([x + s * 0.06 * 16 * Math.pow(Math.sin(t), 3), y - s * 0.06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return p; },
    circle: (x, y, rx, ry, turns = 1.15, rot = -2.2, seed = 1) => { const p = [], n = Math.round(60 * turns); for (let i = 0; i <= n; i++) { const t = rot + i / n * Math.PI * 2 * turns, j = 1 + 0.06 * U.noise1(i * 0.15 + seed * 9); p.push([x + Math.cos(t) * rx * j, y + Math.sin(t) * ry * j]); } return p; },
    squiggle: (x, y, w, amp = 14, waves = 4) => { const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60; p.push([x + t * w, y + Math.sin(t * Math.PI * 2 * waves) * amp]); } return p; },
    spiral: (x, y, r, turns = 2.5) => { const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80, a = t * Math.PI * 2 * turns; p.push([x + Math.cos(a) * r * t, y + Math.sin(a) * r * t]); } return p; },
    arrow: (x0, y0, x1, y1, bend = 0.3) => { const p = [], mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * my + t * t * y1]); } return p; },
  };
  P.drawPts = (c, pts, prog = 1) => {
    if (prog <= 0 || pts.length < 2) return;
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let rem = L * U.clamp(prog);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const d = seg[i - 1];
      if (rem >= d) c.lineTo(pts[i][0], pts[i][1]);
      else { const t = rem / d; c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t); }
      rem -= d;
    }
    c.stroke();
  };
  // marker: a slightly translucent double stroke so overlaps read as real ink
  P.marker = (c, pts, prog, col, w = 9, alpha = 0.92) => {
    c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = col;
    c.globalAlpha *= alpha; c.lineWidth = w; P.drawPts(c, pts, prog);
    c.globalAlpha *= 0.5; c.lineWidth = w * 0.55; c.translate(w * 0.12, -w * 0.1); P.drawPts(c, pts, prog);
    c.restore();
  };
  // four-point sparkle (filled), pops with k
  P.sparkle = (c, x, y, r, col = "#fff", rot = 0) => {
    if (r <= 0) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      c.quadraticCurveTo(0, 0, Math.cos(a) * r, Math.sin(a) * r);
      c.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  };
  P.heartPath = (c, x, y, s) => {
    c.beginPath();
    c.moveTo(x, y + s * 0.95);
    c.bezierCurveTo(x - s * 0.15, y + s * 0.8, x - s * 1.05, y + s * 0.25, x - s * 1.0, y - s * 0.3);
    c.bezierCurveTo(x - s * 0.95, y - s * 0.95, x - s * 0.2, y - s * 1.0, x, y - s * 0.45);
    c.bezierCurveTo(x + s * 0.2, y - s * 1.0, x + s * 0.95, y - s * 0.95, x + s * 1.0, y - s * 0.3);
    c.bezierCurveTo(x + s * 1.05, y + s * 0.25, x + s * 0.15, y + s * 0.8, x, y + s * 0.95);
    c.closePath();
  };
  // jagged torn-paper rectangle path
  P.tornRect = (c, x, y, w, h, seed = 1, j = 6) => {
    c.beginPath();
    const side = (x0, y0, x1, y1, s) => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9)); for (let i = 1; i <= n; i++) { const t = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), o = (U.hash(s + i * 1.7) - 0.5) * j; c.lineTo(x0 + (x1 - x0) * t + nx / l * o, y0 + (y1 - y0) * t + ny / l * o); } };
    c.moveTo(x, y); side(x, y, x + w, y, seed); side(x + w, y, x + w, y + h, seed + 3); side(x + w, y + h, x, y + h, seed + 7); side(x, y + h, x, y, seed + 11); c.closePath();
  };

  // ---------------------------------------------------------- footage fx ----
  // wash the footage with a colour (multiply / screen / color ...), optionally only the backdrop
  P.wash = (c, col, mode = "multiply", a = 1) => { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, 1080, 1920); c.restore(); };
  P.vignette = (c, a = 0.25, col = "80,10,30") => {
    const g = c.createRadialGradient(540, 860, 300, 540, 960, 1250); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
    c.save(); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  };
  // small helper: tiny grotesk meta text (dates, handles) with tracking
  P.meta = (c, txt, x, y, size = 22, col = "#3b0f22", align = "left", sp = 3, weight = 600, fam = "Inter") => {
    c.save(); c.font = U.font(size, fam, weight); c.fillStyle = col; c.textBaseline = "alphabetic"; U.spaced(c, txt, x, y, sp, align); c.restore();
  };

  window.PBP = P;
})();
