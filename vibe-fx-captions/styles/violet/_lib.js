// VIOLET background shared helpers (window.VI). Loaded for every render: no VFX.style here.
(function () {
  const VI = {};
  VI.C = {
    lav: "#c7b6ff", violet: "#8b5cff", ev: "#7a3cff", cyan: "#3ff5ff", mag: "#ff3fd8",
    pink: "#ff6ad5", indigo: "#1a1240", deep: "#0c0820", chrome: "#e8e6f2", white: "#ffffff", lime: "#c6ff3f",
  };
  const SAFE = { x0: 70, x1: 1010, y0: 330, y1: 1480 };
  VI.SAFE = SAFE;

  // pages of the segment + the current one
  // Balanced pages: split at clause punctuation, then cut each clause into evenly sized pages
  // (no one-word orphans). opt: { chars (target max chars per page), max (max words) }
  VI.pages = (words, opt = {}) => {
    const chars = opt.chars || 18, max = opt.max || 4;
    const clauses = []; let cur = [];
    words.forEach(w => { cur.push(w); if (/[,.!?:;]$/.test(w.w)) { clauses.push(cur); cur = []; } });
    if (cur.length) clauses.push(cur);
    // merge tiny clauses (one short word) into the next/prev
    for (let i = 0; i < clauses.length; i++) {
      const len = clauses[i].reduce((n, x) => n + x.w.length + 1, -1);
      if (clauses.length > 1 && clauses[i].length === 1 && len <= 6) {
        if (i + 1 < clauses.length) { clauses[i + 1] = clauses[i].concat(clauses[i + 1]); clauses.splice(i, 1); i--; }
        else { clauses[i - 1] = clauses[i - 1].concat(clauses[i]); clauses.splice(i, 1); }
      }
    }
    const pages = [];
    for (const cl of clauses) {
      const len = cl.reduce((n, x) => n + x.w.length + 1, -1);
      let n = Math.max(Math.ceil(Math.max(1, len - 3) / chars), Math.ceil(cl.length / max));
      n = Math.min(n, cl.length);
      // split into n parts minimising the longest part (DP over split points)
      const L = cl.map(w => w.w.length + 1), m = cl.length;
      const seg = (a, b) => { let s = -1; for (let q = a; q < b; q++) s += L[q]; return s; };
      const memo = {};
      const best = (a, k) => {          // split cl[a..] into k parts -> [cost, cuts]
        const key = a + "," + k; if (memo[key]) return memo[key];
        if (k === 1) { const l = seg(a, m); return memo[key] = [l * l + Math.max(0, l - chars) * 60, []]; }
        let r = [1e9, []];
        for (let b = a + 1; b <= m - k + 1; b++) { const sub = best(b, k - 1); const l = seg(a, b); const cost = l * l + Math.max(0, l - chars) * 60 + sub[0]; if (cost < r[0]) r = [cost, [b].concat(sub[1])]; }
        return memo[key] = r;
      };
      const cuts = best(0, n)[1].concat([m]); let a = 0;
      cuts.forEach(b => { pages.push(cl.slice(a, b)); a = b; });
    }
    return pages.map((ws, i) => ({ i, words: ws, t0: ws[0].t0, t1: ws[ws.length - 1].t1 }));
  };
  // page on screen: the old page holds until 0.02 s before the next page's first word, so there is never a blank frame
  VI.pageAt = (pages, lt) => { let p = pages[0]; for (const q of pages) if (lt >= q.t0 - 0.02) p = q; return p; };
  VI.page = (S, opt) => { const pages = VI.pages(S.words, opt); return { pages, pg: VI.pageAt(pages, S.lt) }; };

  // Lay out words centred around (cx, cy). fontFn(size) -> font string.
  // Shrinks until <= maxLines and every word fits. Returns { size, lh, lines:[{y, x0, width, words:[{..., x, width, cx}]}], top, bottom }
  VI.block = (c, words, o) => {
    const maxW = o.maxW || 900, maxLines = o.maxLines || 2, lhK = o.lh || 1.05, upper = !!o.upper;
    const ws = words.map(w => ({ ...w, w: upper ? w.w.toUpperCase() : w.w }));
    let size = o.size || 110, lines;
    const gapK = o.gap != null ? o.gap : null;
    for (;;) {
      c.font = o.font(size);
      if (o.track) c.letterSpacing = (o.track * size) + "px";
      const gap = gapK != null ? gapK * size : null;
      lines = U.lines(c, ws, maxW, gap, o.wordFont ? (w => o.wordFont(w, size)) : null);
      const widest = Math.max(...lines.map(l => l.width));
      if ((lines.length <= maxLines && widest <= maxW) || size <= (o.min || 30)) break;
      size -= 4;
    }
    let lh = size * lhK, n = lines.length;
    const cx = o.cx != null ? o.cx : 540;
    let cy = o.cy != null ? o.cy : 1200;
    const cap = VI._cap;
    if (cap && o.cy === cap.v && o.hemFit !== false) {
      const minTop = cap.hem + 14, maxBot = 1474, size0 = size;
      for (let it = 0; it < 12; it++) {
        const top = cy - (n - 1) * lh / 2 - size * 0.8, bot = cy + (n - 1) * lh / 2 + size * 0.25;
        if (top >= minTop) break;
        const room = maxBot - bot;
        if (room > 0) { cy += Math.min(room, minTop - top); continue; }
        if (size <= size0 * 0.72) break;
        size -= 6; c.font = o.font(size); if (o.track) c.letterSpacing = (o.track * size) + "px";
        lines = U.lines(c, ws, maxW, gapK != null ? gapK * size : null, o.wordFont ? (w => o.wordFont(w, size)) : null);
        lh = size * lhK; n = lines.length;
      }
    }
    const align = o.align || "center";
    const out = lines.map((l, i) => {
      const y = cy - (n - 1) * lh / 2 + i * lh;
      const x0 = align === "left" ? cx : align === "right" ? cx - l.width : cx - l.width / 2;
      return { y, x0, width: l.width, words: l.words.map(w => ({ ...w, x: x0 + w.x, cx: x0 + w.x + w.width / 2 })) };
    });
    if (o.track) c.letterSpacing = "0px";
    return { size, lh, lines: out, top: cy - (n - 1) * lh / 2 - size * 0.8, bottom: cy + (n - 1) * lh / 2 + size * 0.25 };
  };
  VI.allWords = b => b.lines.flatMap(l => l.words.map(w => ({ ...w, y: l.y })));

  // glow passes (big blur first). draw() must paint the shape with current fillStyle/strokeStyle.
  VI.glow = (c, draw, color, blurs = [40, 18, 6]) => {
    c.save(); c.shadowColor = color;
    for (const b of blurs) { c.shadowBlur = b; draw(); }
    c.restore();
  };

  // scramble glyph for seed / time
  const GL = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@*+=<>/\\";
  VI.glyph = (seed) => GL[Math.floor(U.hash(seed) * GL.length) % GL.length];

  // chrome vertical gradient between y0 and y1
  VI.chrome = (c, y0, y1, tint = "#c7b6ff") => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.28, "#d9d6e8"); g.addColorStop(0.47, "#6f6a8c");
    g.addColorStop(0.5, "#1d1838"); g.addColorStop(0.56, "#3a3466"); g.addColorStop(0.75, tint); g.addColorStop(1, "#ffffff");
    return g;
  };

  // darkening vignette band behind text for legibility
  VI.scrim = (c, y0, y1, a = 0.5, color = "12,8,32") => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.3, `rgba(${color},${a})`); g.addColorStop(0.7, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g; c.fillRect(0, y0, 1080, y1 - y0);
  };

  // HSL helper
  VI.hsl = (h, s = 100, l = 60, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;

  // --- raised-hand finder: skin-coloured pixels near/above shoulder level, away from the face.
  // Works on a small downsampled copy of the (screen-aligned) footage. Returns {x,y,n,ok}.
  VI.hand = (S) => {
    const sw = 108, sh = 192, k = 10;
    const L = U.layer("vi-hand", sw, sh);
    L.c.drawImage(S.footage, 0, 0, sw, sh);
    const hd = S.head, hw = Math.max(60, hd.w);
    const y0 = Math.max(0, Math.floor((hd.y0 - hw * 1.1) / k)), y1 = Math.min(sh - 1, Math.floor((hd.y1 + hw * 1.6) / k));
    if (y1 <= y0) return { ok: false, x: hd.cx, y: hd.cy, n: 0 };
    const data = L.c.getImageData(0, y0, sw, y1 - y0 + 1).data;
    let mdata = null;
    const m = S.matte;
    if (m) { const M = U.layer("vi-hand-m", sw, sh); M.c.drawImage(m, 0, 0, sw, sh); mdata = M.c.getImageData(0, y0, sw, y1 - y0 + 1).data; }
    let sx = 0, sy = 0, n = 0, minY = 1e9;
    const fx0 = hd.cx - hw * 0.85, fx1 = hd.cx + hw * 0.85, neckY = hd.y1 + hw * 0.55;
    for (let yy = 0; yy <= y1 - y0; yy++) for (let xx = 0; xx < sw; xx++) {
      const X = xx * k + 5, Y = (yy + y0) * k + 5;
      if (X > fx0 && X < fx1 && Y < neckY + hw * 0.4) continue;     // face + neck
      const o = (yy * sw + xx) * 4, r = data[o], g = data[o + 1], b = data[o + 2];
      if (mdata && mdata[o + 3] < 100) continue;
      if (r > 95 && r > g + 12 && r > b + 8 && g > b - 25 && r - b < 120 && r < 252) { sx += X; sy += Y; n++; if (Y < minY) minY = Y; }
    }
    if (n < 5) return { ok: false, x: hd.cx, y: hd.cy, n };
    return { ok: true, x: sx / n, y: sy / n, top: minY, n };
  };

  window.VI = VI;
})();
// Caption baseline that follows the shirt hem: the default spot (over the dark trousers) at zoom 1.0,
// pushed down when the engine punches in so white type never lands on the white tee.
window.VI.capY = (S, base = 1230) => {
  // the shirt hem sits at y ~1095 of the raw clip (he stands in place); map it through the engine zoom
  const hem = S.map(540, 1095)[1];
  const v = base + U.clamp(hem - 1105, -60, 120);
  window.VI._cap = { v, hem };
  return v;
};
