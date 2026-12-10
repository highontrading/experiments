// Poster Chair Studio: shared helpers for the poster collection. Everything lives under window.PCS.
// Never calls VFX.style. Caches below are pure functions of their keys (deterministic).
(function () {
  const P = {};
  // ---- palette -----------------------------------------------------------------------
  P._ids = 0;
  P.C = {
    wall: "#c4d0d8", wallLt: "#dde5ea", slate: "#6f8597", slateDk: "#3d5163", slateDp: "#26333f",
    white: "#f7f3ec", cream: "#efe8da", walnut: "#8a5a3c", walnutDk: "#5a3722",
    ink: "#1b2227", graphite: "#2b3238", grey: "#8c959b",
    tomato: "#e8452c", cobalt: "#2347d6", lime: "#cde23a", butter: "#f4d675",
  };
  P.TEX = n => "assets/tex/poster-chair-studio/" + n;
  P.ALL_TEX = ["grain.png", "paper.jpg", "marble.jpg", "cloudnoise.jpg", "plaster.jpg", "sky.jpg", "roller.jpg", "grunge.jpg", "silk.jpg"].map(P.TEX);

  // ---- scene anchors in RAW clip coords (static camera) --------------------------------
  P.SC = {
    seatY: 1212, backTop: [802, 926], wallFloor: 1400, floorBack: 1430, legsY: 1500, footY: 1612,
    headTop: 520, chairR: 840,
  };
  P.LEGS = [
    [[616, 1262], [661, 1262], [650, 1578], [629, 1578]],
    [[562, 1262], [594, 1262], [579, 1472], [560, 1472]],
    [[786, 1250], [814, 1250], [840, 1507], [821, 1507]],
    [[790, 1215], [820, 1215], [818, 1262], [786, 1262]],
  ];
  P.CHAIR = P.LEGS.concat([[[418, 1226], [600, 1214], [790, 1200], [822, 1215], [822, 1268], [600, 1272], [420, 1268]]]);
  // redraw footage inside raw-coord polygons (chair legs over things placed behind them)
  P.occlude = (c, S, polys = P.LEGS) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath();
    for (const poly of polys) poly.forEach(([x, y], i) => { const [a, b] = S.map(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); });
    c.clip(); c.drawImage(S.footage, 0, 0); c.restore();
  };
  P.y = (S, y) => S.map(0, y)[1];
  P.x = (S, x) => S.map(x, 0)[0];
  P.head = S => S.head;


  // ---- person silhouette profile (from the matte, downsampled) ------------------------------
  P.RAW_LEFT = [[515, 575, 600], [575, 715, 566], [715, 760, 505], [760, 800, 462], [800, 1015, 438], [1015, 1090, 296],
    [1090, 1200, 132], [1200, 1300, 280], [1300, 1540, 240], [1540, 1625, 196]];
  P.profile = S => {
    const m = S.matte, cols = 108, rows = 192;
    if (!m) return null;
    const L = U.layer("pcs-mprof", cols, rows); L.c.drawImage(m, 0, 0, cols, rows);
    const d = L.c.getImageData(0, 0, cols, rows).data;
    const left = new Array(rows).fill(cols), right = new Array(rows).fill(-1);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (d[(y * cols + x) * 4 + 3] > 60) { if (left[y] === cols) left[y] = x; right[y] = x; }
    return { left, right, sx: S.W / cols, sy: S.H / rows, rows, cols };
  };
  // edge(S) -> {L(y0,y1): screen x of the person's left edge in that band (W if none), R(y0,y1): right edge (0 if none)}
  P.edge = S => {
    const pr = P.profile(S);
    const band = (arr, y0, y1, fn, init) => { let v = init; for (let r = Math.max(0, Math.floor(y0 / pr.sy)); r <= Math.min(pr.rows - 1, Math.floor(y1 / pr.sy)); r++) v = fn(v, arr[r]); return v; };
    return {
      L: (y0, y1 = y0) => {
        if (pr) { const v = band(pr.left, y0, y1, Math.min, pr.cols); return v >= pr.cols ? S.W : v * pr.sx; }
        let x = S.W; for (const [a, b, rx] of P.RAW_LEFT) { if (P.y(S, b) >= y0 && P.y(S, a) <= y1) x = Math.min(x, P.x(S, rx)); } return x;
      },
      R: (y0, y1 = y0) => {
        if (pr) { const v = band(pr.right, y0, y1, Math.max, -1); return v < 0 ? 0 : (v + 1) * pr.sx; }
        return P.x(S, 840);
      },
    };
  };


  // first screen y (scanning down from y0) where the person occupies any column in [x0,x1]; H if none
  P.freeBelow = (S, x0, x1, y0) => {
    const pr = P.profile(S);
    if (!pr) { const hd = S.head, bd = S.body; if (x1 < bd.x0 || x0 > bd.x1) return S.H; return Math.max(y0, (x1 < hd.x0 || x0 > hd.x1) ? hd.y1 : hd.y0); }
    for (let r = Math.max(0, Math.floor(y0 / pr.sy)); r < pr.rows; r++) if (pr.left[r] * pr.sx <= x1 && (pr.right[r] + 1) * pr.sx >= x0) return r * pr.sy;
    return S.H;
  };

  // cloud-sculpted text: mask -> billowy cloud bitmap (cached). o: {size, puff (blur px), light}
  P.cloud = (S, key, mask, o = {}) => P.memo("cloud|" + key, () => {
    const w = mask.width, h = mask.height, s = o.size || 200;
    const bl = P.canvas(w, h), bx = bl.getContext("2d");
    bx.filter = `blur(${Math.round(s * (o.puff || 0.05))}px)`; bx.drawImage(mask, 0, 0);
    const bd = bx.getImageData(0, 0, w, h).data;
    bx.clearRect(0, 0, w, h); bx.filter = `blur(${Math.round(s * (o.puff || 0.05) * 2.6)}px)`; bx.drawImage(mask, 0, 0);
    const bd2 = bx.getImageData(0, 0, w, h).data;
    const nz = P.texPixels(S, "cloudnoise.jpg");
    const N = w * h, Dn = new Float32Array(N);
    const ns = (o.noiseScale || 1.6) * 200 / s;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; let n = 0.5;
      if (nz) {
        const tx = Math.floor(x * ns + (o.seed || 0) * 97) % nz.w, ty = Math.floor(y * ns + (o.seed || 0) * 41) % nz.h;
        const ux = Math.floor(x * ns * 0.35 + (o.seed || 0) * 53) % nz.w, uy = Math.floor(y * ns * 0.35 + 200) % nz.h;
        n = nz.d[(ty * nz.w + tx) * 4] / 255 * 0.55 + nz.d[(uy * nz.w + ux) * 4] / 255 * 0.45;
      }
      Dn[i] = (bd[i * 4 + 3] * 0.6 + bd2[i * 4 + 3] * 0.4) / 255 * 1.25 + (n - 0.5) * (o.rough || 0.7);
    }
    // smooth height for normals
    const out = P.canvas(w, h), ox = out.getContext("2d"), img = ox.createImageData(w, h), d = img.data;
    const L = o.light || [-0.25, -0.85, 0.55], ll = Math.hypot(...L);
    const lo = o.lo || 0.42, hi = o.hi || 0.66, k = o.k || 6;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, v = Dn[i];
      let a = (v - lo) / (hi - lo); if (a <= 0) continue; if (a > 1) a = 1; a = a * a * (3 - 2 * a);
      const gx = (Dn[i + 1] - Dn[i - 1]) * k, gy = (Dn[i + w] - Dn[i - w]) * k;
      const nl = Math.hypot(gx, gy, 1), ndl = Math.max(0, (-gx * L[0] - gy * L[1] + L[2]) / nl / ll);
      const core = Math.min(1, Math.max(0, (v - hi) * 2.2));                 // denser interior: slightly shadowed
      let sh = 0.62 + 0.5 * ndl - core * 0.12;
      const r = (o.col || [252, 252, 255]), sc = o.shadowCol || [150, 170, 196];
      const t = Math.min(1, Math.max(0, sh));
      d[i * 4] = sc[0] + (r[0] - sc[0]) * t; d[i * 4 + 1] = sc[1] + (r[1] - sc[1]) * t; d[i * 4 + 2] = sc[2] + (r[2] - sc[2]) * t;
      d[i * 4 + 3] = a * 255;
    }
    ox.putImageData(img, 0, 0);
    return out;
  });


  // paint coverage: mask -> RGBA paint bitmap with roller streaks, rough edges and a few drips (cached)
  P.paint = (S, key, mask, { color = [232, 69, 44], tex = "roller.jpg", rough = 0.5, edge = 3, drips = 3, texScale = 1, seed = 1, cover = 0.9 } = {}) => P.memo("paint|" + key + "|" + color, () => {
    const w = mask.width, h = mask.height;
    const bl = P.canvas(w, h), bx = bl.getContext("2d"); bx.filter = `blur(${edge}px)`; bx.drawImage(mask, 0, 0);
    // drips: thin runs from the bottom of letters
    bx.filter = "none"; bx.fillStyle = "#000";
    const md = mask.getContext("2d").getImageData(0, 0, w, h).data;
    for (let k = 0; k < drips; k++) {
      const x = Math.floor(U.rnd(seed * 13 + k * 7.3, 0.1, 0.9) * w);
      let yb = -1; for (let y = h - 1; y >= 0; y--) if (md[(y * w + x) * 4 + 3] > 128) { yb = y; break; }
      if (yb < 0) continue;
      const L = U.rnd(seed * 3 + k * 1.7, 0.12, 0.35) * h, r = U.rnd(seed + k * 9.1, 2.5, 5);
      bx.fillRect(x - r * 0.6, yb - 4, r * 1.2, L); bx.beginPath(); bx.arc(x, yb + L, r, 0, 7); bx.fill();
    }
    const bd = bx.getImageData(0, 0, w, h).data;
    const tx = P.texPixels(S, tex), nz = P.texPixels(S, "grunge.jpg");
    const out = P.canvas(w, h), ox = out.getContext("2d"), img = ox.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, m = bd[i * 4 + 3] / 255; if (m < 0.02) continue;
      let t = 0.8, n = 0.5;
      if (tx) { const u = Math.floor(x * texScale + seed * 131) % tx.w, v = Math.floor(y * texScale * 0.5 + seed * 37) % tx.h; t = tx.d[(v * tx.w + u) * 4] / 255; }
      if (nz) { const u = Math.floor(x * 0.7 + seed * 71) % nz.w, v = Math.floor(y * 0.7) % nz.h; n = nz.d[(v * nz.w + u) * 4] / 255; }
      const v = m * 1.15 + (n - 0.5) * rough;
      let a = (v - 0.45) / 0.2; a = a < 0 ? 0 : a > 1 ? 1 : a;
      a *= Math.min(1, cover * (0.55 + 0.6 * t));
      d[i * 4] = color[0]; d[i * 4 + 1] = color[1]; d[i * 4 + 2] = color[2]; d[i * 4 + 3] = a * 255;
    }
    ox.putImageData(img, 0, 0);
    return out;
  });
  P.rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  // ---- timing ----------------------------------------------------------------------------
  P.exit = S => 1 - U.inCubic(S.outP);
  P.inn = (w, S, len = 0.3, lead = 0.06) => U.inv(w.t0 - lead, w.t0 - lead + len, S.lt);   // raw 0..1
  P.on = (w, S, lead = 0.06) => S.lt >= w.t0 - lead;
  P.act = S => U.activeIdx(S.words, S.lt);
  P.clean = s => s.replace(/[*]/g, "");
  P.strip = s => s.replace(/[,.;:!?]+$/, "");
  P.up = s => s.toUpperCase();

  // ---- deterministic cache (content is a pure function of the key) -------------------------
  const cache = new Map();
  P.memo = (key, fn) => {
    if (cache.has(key)) return cache.get(key);
    const v = fn(); cache.set(key, v);
    if (cache.size > 160) cache.delete(cache.keys().next().value);
    return v;
  };
  P.canvas = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };

  // ---- layout ---------------------------------------------------------------------------
  // greedy wrap of all words; fontAt(w, size); returns {lines, size, lh, height, width}
  P.wrap = (c, words, size, maxW, fontAt, { gapK = 0.26, lhK = 0.9, sp = 0, text = w => w.w } = {}) => {
    const lines = []; let cur = { words: [], width: 0 };
    c.letterSpacing = sp + "px";
    const gap = size * gapK;
    for (const w of words) {
      c.font = fontAt(w, size); const ww = c.measureText(text(w)).width;
      const x = cur.words.length ? cur.width + gap : 0;
      if (cur.words.length && x + ww > maxW) { lines.push(cur); cur = { words: [], width: 0 }; }
      const xx = cur.words.length ? cur.width + gap : 0;
      cur.words.push({ ...w, x: xx, width: ww, size }); cur.width = xx + ww;
    }
    if (cur.words.length) lines.push(cur);
    c.letterSpacing = "0px";
    const lh = size * lhK;
    return { lines, size, lh, height: lines.length * lh, width: Math.max(...lines.map(l => l.width)) };
  };
  // largest size so the wrapped block fits maxW x maxH (and at most maxLines)
  P.fitBlock = (c, words, maxW, maxH, fontAt, o = {}) => {
    let lo = o.min || 30, hi = o.max || 400, best = null;
    for (let k = 0; k < 14; k++) {
      const s = (lo + hi) / 2, b = P.wrap(c, words, s, maxW, fontAt, o);
      const ok = b.height <= maxH && (!o.maxLines || b.lines.length <= o.maxLines) && b.width <= maxW + 1;
      if (ok) { best = b; lo = s; } else hi = s;
    }
    return best || P.wrap(c, words, lo, maxW, fontAt, o);
  };
  // size so a single string fits width
  P.fitW = (c, s, maxW, size, fontFn, sp = 0) => {
    c.letterSpacing = sp + "px"; c.font = fontFn(size); const w = c.measureText(s).width; c.letterSpacing = "0px";
    return w <= maxW ? size : size * maxW / w;
  };

  // tiered layout: emphasised words get their own full-width line (sized to maxW, capped at heroMax x base),
  // the rest wrap greedily at the base size; base size is searched so the whole stack fits maxH.
  // returns {lines:[{words, width, size, lh, y(top)}], height}
  P.tiered = (c, words, maxW, maxH, fontAt, { lhK = 0.86, gapK = 0.24, sp = 0, heroMax = 2.2, min = 30, max = 260, heroK = 1, isHero = w => w.emph } = {}) => {
    const build = s => {
      const out = []; let cur = null;
      const flush = () => { if (cur && cur.words.length) out.push(cur); cur = null; };
      c.letterSpacing = sp + "px";
      for (const w of words) {
        if (isHero(w)) {
          flush(); c.font = fontAt(w, 100); const ww = c.measureText(w.w).width;
          const hs = Math.min(s * heroMax, 100 * maxW / ww);
          c.font = fontAt(w, hs);
          out.push({ words: [{ ...w, x: 0, width: c.measureText(w.w).width, size: hs }], width: c.measureText(w.w).width, size: hs, hero: true });
          continue;
        }
        if (!cur) cur = { words: [], width: 0, size: s };
        c.font = fontAt(w, s); const ww = c.measureText(w.w).width, gap = s * gapK;
        if (cur.words.length && cur.width + gap + ww > maxW) { flush(); cur = { words: [], width: 0, size: s }; }
        const x = cur.words.length ? cur.width + gap : 0; cur.words.push({ ...w, x, width: ww, size: s }); cur.width = x + ww;
      }
      flush(); c.letterSpacing = "0px";
      let y = 0; out.forEach(l => { l.lh = l.size * lhK; l.y = y; y += l.lh; });
      return { lines: out, height: y, width: Math.max(...out.map(l => l.width)) };
    };
    let lo = min, hi = max, best = null;
    for (let k = 0; k < 14; k++) { const s = (lo + hi) / 2, b = build(s); if (b.height <= maxH && b.width <= maxW + 1) { best = b; lo = s; } else hi = s; }
    return best || build(min);
  };

  // indices of hero words: the script's key words, else the longest word
  P.heroSet = S => {
    const e = S.words.filter(w => w.emph).map(w => w.i);
    if (e.length) return new Set(e.slice(0, 2));
    let b = S.words[0]; S.words.forEach(w => { if (P.strip(w.w).length > P.strip(b.w).length) b = w; });
    return new Set([b.i]);
  };

  // flow words through rectangular zones in order ({x,y,w,h,align}). Hero words take their own line,
  // sized min(s*heroK, zone width). Base size s is searched so everything fits. Returns
  // {s, lines:[{zone, y(baseline), size, hero, width, x0, words:[{...w, x(abs), width, size}]}]}
  P.zoneFlow = (c, words, zones, fontAt, { lhK = 0.9, gapK = 0.25, sp = 0, heroK = 2, isHero = w => false, min = 24, max = 240, capK = 0.74 } = {}) => {
    const build = s => {
      const lines = []; let wi = 0;
      c.letterSpacing = sp + "px";
      for (let zi = 0; zi < zones.length && wi < words.length; zi++) {
        const z = zones[zi]; let yy = z.y;
        while (wi < words.length) {
          const w0 = words[wi]; let ln, n = 0;
          if (isHero(w0)) {
            c.font = fontAt(w0, 100); const w100 = c.measureText(w0.w).width;
            const hs = Math.min(s * heroK, 100 * z.w / w100); c.font = fontAt(w0, hs); const ww = c.measureText(w0.w).width;
            if (hs < s * 0.9) break;                          // hero would shrink below body size: try next zone
            ln = { words: [{ ...w0, x: 0, width: ww, size: hs }], width: ww, size: hs, hero: true }; n = 1;
          } else {
            ln = { words: [], width: 0, size: s };
            for (let j = wi; j < words.length; j++) {
              const w = words[j]; if (isHero(w)) break;
              c.font = fontAt(w, s); const ww = c.measureText(w.w).width, x = ln.words.length ? ln.width + s * gapK : 0;
              if (x + ww > z.w) break;
              ln.words.push({ ...w, x, width: ww, size: s }); ln.width = x + ww; n++;
            }
            if (!n) break;                                     // word too wide for this zone
          }
          if (yy + ln.size * lhK > z.y + z.h + 0.5) break;
          ln.zone = zi; ln.y = yy + ln.size * capK; yy += ln.size * lhK;
          ln.x0 = z.align === "center" ? z.x + (z.w - ln.width) / 2 : z.align === "right" ? z.x + z.w - ln.width : z.x;
          ln.words.forEach(w => { w.x += ln.x0; }); lines.push(ln); wi += n;
        }
      }
      c.letterSpacing = "0px";
      return wi >= words.length ? { s, lines } : null;
    };
    let lo = min, hi = max, best = null;
    for (let k = 0; k < 14; k++) { const s = (lo + hi) / 2, b = build(s); if (b) { best = b; lo = s; } else hi = s; }
    return best || build(min) || { s: min, lines: [] };
  };

  // standard zones around the sitter: a full-width band from `top` down to `bandEnd` (screen y), then a
  // left column beside the torso down to raw y `colEnd`; optional right strip beside the chair.
  P.zonesAround = (S, { top = 300, bandEnd = null, colEnd = 1030, gap = 36, x0 = 60, x1 = 1020, align = "left", bandAlign = "center", right = false, split = true } = {}) => {
    const hd = S.head, E = P.edge(S);
    const be = bandEnd != null ? bandEnd : hd.y1;
    const ce = P.y(S, colEnd);
    const zs = [{ x: x0, y: top, w: x1 - x0, h: be - top, align: bandAlign }];
    // beside the head and neck the wall is wider than beside the torso: two column zones
    const mid = split ? Math.min(ce, Math.max(be + 60, hd.y1 + 20)) : be;
    if (split && mid > be + 40) zs.push({ x: x0, y: be, w: Math.max(260, Math.min(x1 - x0, E.L(be, mid) - gap - x0)), h: mid - be, align });
    zs.push({ x: x0, y: mid, w: Math.max(260, Math.min(x1 - x0, E.L(mid, ce) - gap - x0)), h: ce - mid, align });
    if (right) { const rx = Math.max(E.R(be, ce), P.x(S, 845)) + gap; if (x1 - rx > 150) zs.push({ x: rx, y: be, w: x1 - rx, h: P.y(S, 1450) - be, align: "left" }); }
    return zs;
  };
  P.zkey = zs => zs.map(z => [z.x, z.y, z.w, z.h].map(Math.round).join(",")).join(";");
  // memoised block layout keyed by text + params
  P.block = (c, S, key, words, maxW, maxH, fontAt, o) => P.memo("blk|" + key + "|" + S.text + "|" + maxW + "|" + maxH, () => P.fitBlock(c, words, maxW, maxH, fontAt, o));

  // ---- glyph masks -----------------------------------------------------------------------
  // render text into its own canvas with padding; returns {cv, w, h, ox, base} (draw at x-ox, y-base)
  P.textCanvas = (text, font, { pad = 40, sp = 0, color = "#000", stretchX = 1 } = {}) => P.memo("tc|" + text + "|" + font + "|" + pad + "|" + sp + "|" + color + "|" + stretchX, () => {
    const m = P.canvas(4, 4).getContext("2d"); m.font = font; m.letterSpacing = sp + "px";
    const mt = m.measureText(text);
    const asc = Math.ceil(mt.actualBoundingBoxAscent), dsc = Math.ceil(mt.actualBoundingBoxDescent);
    const left = Math.ceil(mt.actualBoundingBoxLeft), wid = Math.ceil((mt.actualBoundingBoxRight + left) * stretchX);
    const cv = P.canvas(wid + pad * 2, asc + dsc + pad * 2), x = cv.getContext("2d");
    x.font = font; x.letterSpacing = sp + "px"; x.fillStyle = color; x.textBaseline = "alphabetic";
    x.setTransform(stretchX, 0, 0, 1, pad + left * stretchX, 0); x.fillText(text, 0, pad + asc);
    return { cv, w: cv.width, h: cv.height, ox: pad + left * stretchX, base: pad + asc, asc, dsc, adv: mt.width * stretchX, ink: wid };
  });

  // ---- image texture sampling ------------------------------------------------------------
  const texData = {};
  P.texPixels = (S, name) => {
    if (texData[name]) return texData[name];
    const im = S.img(P.TEX(name)); if (!im) return null;
    const cv = P.canvas(im.width, im.height), x = cv.getContext("2d"); x.drawImage(im, 0, 0);
    return (texData[name] = { w: cv.width, h: cv.height, d: x.getImageData(0, 0, cv.width, cv.height).data, cv });
  };
  P.pattern = (c, S, name) => { const im = S.img(P.TEX(name)); return im ? c.createPattern(im, "repeat") : null; };

  // ---- relief shading: turn a glyph mask into a lit 3D-ish object ------------------------------
  // o: {bevel px, profile 'round'|'chisel'|'pillow'|'flat', depth (normal strength), light [lx,ly,lz],
  //     color [r,g,b] or tex name (+texScale, texOff), amb, diff, spec, shin, ao, rim}
  P.relief = (S, key, src, o = {}) => P.memo("rel|" + key, () => {
    const w = src.width, h = src.height;
    const sx = src.getContext("2d").getImageData(0, 0, w, h).data;
    const N = w * h, A = new Float32Array(N), D = new Float32Array(N);
    const B = o.bevel || 12, INF = 1e6;
    for (let i = 0; i < N; i++) { A[i] = sx[i * 4 + 3] / 255; D[i] = A[i] > 0.5 ? INF : 0; }
    // chamfer distance (inside), two passes
    const a1 = 1, a2 = 1.414;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!D[i]) continue; let v = D[i];
      if (x > 0) v = Math.min(v, D[i - 1] + a1); else v = Math.min(v, a1);
      if (y > 0) { v = Math.min(v, D[i - w] + a1); if (x > 0) v = Math.min(v, D[i - w - 1] + a2); if (x < w - 1) v = Math.min(v, D[i - w + 1] + a2); } else v = Math.min(v, a1);
      D[i] = v;
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x; if (!D[i]) continue; let v = D[i];
      if (x < w - 1) v = Math.min(v, D[i + 1] + a1); else v = Math.min(v, a1);
      if (y < h - 1) { v = Math.min(v, D[i + w] + a1); if (x < w - 1) v = Math.min(v, D[i + w + 1] + a2); if (x > 0) v = Math.min(v, D[i + w - 1] + a2); } else v = Math.min(v, a1);
      D[i] = v;
    }
    // height
    const prof = o.profile || "round", H = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let t = Math.min(1, (D[i] - 0.5 + A[i] * 0.5) / B); if (t < 0) t = 0;
      H[i] = prof === "chisel" ? t : prof === "pillow" ? t * t * (3 - 2 * t) : prof === "flat" ? Math.min(1, t * 3) : Math.sqrt(1 - (1 - t) * (1 - t));
    }
    if (o.hmod) o.hmod(H, w, h, D);
    const L = o.light || [-0.5, -0.62, 0.6], ll = Math.hypot(...L), lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
    const hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);                  // half vector (viewer at +z)
    const dep = (o.depth || 1) * B;
    const tex = o.tex ? P.texPixels(S, o.tex) : null, ts = o.texScale || 1, [tox, toy] = o.texOff || [0, 0];
    const col = o.color || [240, 240, 240];
    const amb = o.amb != null ? o.amb : 0.55, dif = o.diff != null ? o.diff : 0.55, spc = o.spec || 0, shin = o.shin || 24;
    const out = P.canvas(w, h), ox = out.getContext("2d"), img = ox.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (A[i] <= 0.01) continue;
      const xl = x > 0 ? H[i - 1] : 0, xr = x < w - 1 ? H[i + 1] : 0, yu = y > 0 ? H[i - w] : 0, yd = y < h - 1 ? H[i + w] : 0;
      let nx = -(xr - xl) * dep * 0.5, ny = -(yd - yu) * dep * 0.5, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const ndl = Math.max(0, nx * lx + ny * ly + nz * lz);
      const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hl);
      let r = col[0], g = col[1], b = col[2];
      if (tex) {
        const tx = (((Math.floor(x * ts + tox) % tex.w) + tex.w) % tex.w), ty = (((Math.floor(y * ts + toy) % tex.h) + tex.h) % tex.h), k = (ty * tex.w + tx) * 4;
        if (o.texMul) { const f = tex.d[k] / 255; r *= f * o.texMul + (1 - o.texMul); g *= f * o.texMul + (1 - o.texMul); b *= f * o.texMul + (1 - o.texMul); }
        else { r = tex.d[k]; g = tex.d[k + 1]; b = tex.d[k + 2]; }
      }
      let sh = amb + dif * ndl;
      if (o.ao) sh *= 1 - o.ao * (1 - Math.min(1, D[i] / (B * 0.6)));
      const sp = spc * Math.pow(ndh, shin) * 255;
      d[i * 4] = Math.min(255, r * sh + sp); d[i * 4 + 1] = Math.min(255, g * sh + sp); d[i * 4 + 2] = Math.min(255, b * sh + sp);
      d[i * 4 + 3] = A[i] * 255;
    }
    ox.putImageData(img, 0, 0);
    return out;
  });


  // 3D solid letters: extruded side/top faces + relief-shaded front face. T = P.textCanvas(...)
  // draws at (x - T.ox, baseY - T.base). o: {depth, dir:[dx,dy] per step, sideA, sideB (front->back colours), face: relief opts, key}
  P.solid = (c, S, T, x, baseY, o = {}) => {
    const dep = o.depth || 30, [dx, dy] = o.dir || [0.25, -1];
    const ex = P.memo("ext|" + o.key + "|" + dep + "|" + dx + "|" + dy + "|" + (o.sideA || "") + (o.sideB || ""), () => {
      const steps = Math.max(2, Math.round(dep * Math.hypot(dx, dy) / 1.2));
      const offX = Math.max(0, -dx * dep), offY = Math.max(0, -dy * dep);
      const cv = P.canvas(T.w + Math.abs(dx * dep) + 2, T.h + Math.abs(dy * dep) + 2), x2 = cv.getContext("2d");
      const tmp = P.canvas(T.w, T.h), tx = tmp.getContext("2d");
      const sa = P.rgb(o.sideA || "#9d968a"), sb = P.rgb(o.sideB || "#ded8cc");
      for (let k = steps; k >= 1; k--) {
        const f = k / steps;
        tx.globalCompositeOperation = "source-over"; tx.clearRect(0, 0, T.w, T.h); tx.drawImage(T.cv, 0, 0);
        tx.globalCompositeOperation = "source-in";
        tx.fillStyle = `rgb(${Math.round(U.lerp(sa[0], sb[0], f))},${Math.round(U.lerp(sa[1], sb[1], f))},${Math.round(U.lerp(sa[2], sb[2], f))})`; tx.fillRect(0, 0, T.w, T.h);
        x2.drawImage(tmp, offX + dx * dep * f, offY + dy * dep * f);
      }
      return { cv, offX, offY };
    });
    const X = x - T.ox, Y = baseY - T.base;
    c.drawImage(ex.cv, X - ex.offX, Y - ex.offY);
    const face = P.relief(S, "solid|" + o.key, T.cv, o.face || { bevel: 6, profile: "chisel", color: [240, 236, 228], tex: "plaster.jpg", texMul: 0.5 });
    c.drawImage(face, X, Y);
  };
  // tint a mask canvas to a solid colour (cached)
  P.tint = (key, src, color) => P.memo("tint|" + key + "|" + color, () => {
    const cv = P.canvas(src.width, src.height), x = cv.getContext("2d");
    x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = color; x.fillRect(0, 0, cv.width, cv.height);
    return cv;
  });
  // extrusion: stack `steps` copies of the side colour going (dx,dy) per step behind the face
  P.extrude = (c, side, x, y, steps, dx, dy, alpha = 1) => {
    c.save(); c.globalAlpha *= alpha;
    for (let k = steps; k >= 1; k--) c.drawImage(side, x + dx * k, y + dy * k);
    c.restore();
  };
  // soft shadow of a canvas: transform [a,b,c,d,e,f] applied around (x,y)
  P.shadow = (c, cv, x, y, { blur = 12, alpha = 0.3, color = "#1d2833", m = [1, 0, 0, 1, 0, 0] } = {}) => {
    const T = U.layer("pcs-sh", cv.width, cv.height); T.c.drawImage(cv, 0, 0); T.c.globalCompositeOperation = "source-in"; T.c.fillStyle = color; T.c.fillRect(0, 0, cv.width, cv.height); const sh = T.cv;
    c.save(); c.globalAlpha *= alpha; c.filter = `blur(${blur}px)`;
    c.transform(m[0], m[1], m[2], m[3], x + m[4], y + m[5]); c.drawImage(sh, 0, 0); c.restore();
  };
  // contact shadow ellipse on the floor
  P.contact = (c, cx, cy, rx, ry, a = 0.35, col = "29,40,51") => {
    c.save(); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`);
    c.translate(cx, cy); c.scale(rx, ry); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
  };

  // ---- grain / print finish --------------------------------------------------------------
  P.grain = (c, S, amt = 0.18, mode = "overlay", scale = 1) => {
    const pat = P.pattern(c, S, "grain.png"); if (!pat) return;
    const k = Math.floor(S.t * 24), ox = Math.floor(U.hash(k) * 512), oy = Math.floor(U.hash(k + 7) * 512);
    c.save(); c.setTransform(scale, 0, 0, scale, -ox, -oy); c.globalCompositeOperation = mode; c.globalAlpha = amt;
    c.fillStyle = pat; c.fillRect(ox / scale, oy / scale, S.W / scale + 4, S.H / scale + 4); c.restore();
  };
  P.vignette = (c, S, a = 0.25, col = "20,26,32") => {
    const g = c.createRadialGradient(S.W / 2, S.H * 0.45, S.H * 0.25, S.W / 2, S.H * 0.45, S.H * 0.75);
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
    c.save(); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); c.restore();
  };

  // ---- small text ------------------------------------------------------------------------
  P.meta = (c, s, x, y, { size = 17, col = P.C.ink, a = 0.75, sp = 2.5, align = "left", fam = "Inter", wt = 600, style = "normal" } = {}) => {
    c.save(); c.globalAlpha *= a; c.fillStyle = col; c.font = U.font(size, fam, wt, style); c.textBaseline = "alphabetic";
    const w = U.spaced(c, s, x, y, sp, align); c.restore(); return w;
  };

  // ---- hand-drawn marks (draw on with progress 0..1) ------------------------------------------
  P.strokePts = (c, pts, prog, { w = 5, col = P.C.tomato, a = 1 } = {}) => {
    if (prog <= 0 || pts.length < 2) return;
    let total = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    let left = total * U.clamp(prog);
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const l = seg[i - 1];
      if (left >= l) c.lineTo(pts[i][0], pts[i][1]);
      else { const f = left / l; c.lineTo(U.lerp(pts[i - 1][0], pts[i][0], f), U.lerp(pts[i - 1][1], pts[i][1], f)); }
      left -= l;
    }
    c.stroke(); c.restore();
  };
  // loose ellipse loop (1.15 turns), seed for wobble
  P.loop = (cx, cy, rx, ry, seed = 1, turns = 1.15, rot = -0.08) => {
    const pts = [], n = 64;
    for (let i = 0; i <= n * turns; i++) {
      const a = -2.2 + i / n * Math.PI * 2, j = 1 + 0.05 * U.noise1(seed * 9 + i * 0.18) + i / n * 0.04;
      const x = Math.cos(a) * rx * j, y = Math.sin(a) * ry * j;
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return pts;
  };
  P.arrowPts = (x0, y0, x1, y1, bend = 0.25, seed = 1) => {
    const pts = [], mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1 + U.noise1(seed + i * 0.3) * 1.5]); }
    return pts;
  };
  P.arrowHead = (c, pts, prog, { w = 5, col = P.C.tomato, size = 22 } = {}) => {
    if (prog < 0.97) return; const n = pts.length, [x1, y1] = pts[n - 1], [x0, y0] = pts[n - 4];
    const a = Math.atan2(y1 - y0, x1 - x0);
    P.strokePts(c, [[x1 - Math.cos(a - 0.5) * size, y1 - Math.sin(a - 0.5) * size], [x1, y1], [x1 - Math.cos(a + 0.5) * size, y1 - Math.sin(a + 0.5) * size]], 1, { w, col });
  };
  P.star = (c, x, y, r, prog, col = P.C.tomato, w = 4) => {
    const pts = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    P.strokePts(c, pts, prog, { w, col });
  };

  // ---- grade helpers -----------------------------------------------------------------------
  P.regrade = (c, S, filter, alpha = 1) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha; c.filter = filter; c.drawImage(S.footage, 0, 0); c.restore(); };
  // colour-tint the footage (multiply/screen) for duotones etc.
  P.wash = (c, S, color, mode = "multiply", a = 1) => { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = color; c.fillRect(0, 0, S.W, S.H); c.restore(); };

  window.PCS = P;
})();
