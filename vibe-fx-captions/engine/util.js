// VIBE FX Captions: shared helpers for every caption style (window.U).
// All styles are pure functions of time: no state carried between frames.
(function () {
  const U = {};
  U.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.inv = (a, b, x) => U.clamp((x - a) / (b - a));          // 0..1 progress of x between a and b
  U.smooth = (a, b, x) => { const t = U.inv(a, b, x); return t * t * (3 - 2 * t); };
  U.outCubic = t => 1 - Math.pow(1 - U.clamp(t), 3);
  U.inCubic = t => Math.pow(U.clamp(t), 3);
  U.inOut = t => { t = U.clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  U.outQuint = t => 1 - Math.pow(1 - U.clamp(t), 5);
  U.outExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * U.clamp(t)));
  U.outBack = (t, s = 1.70158) => { t = U.clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
  U.outElastic = t => { t = U.clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1; };
  // damped spring from 0 to 1; k = stiffness-ish, z = damping
  U.spring = (t, k = 14, z = 0.45) => { if (t <= 0) return 0; return 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t); };
  U.pulse = (t, at, len = 0.25) => { const x = (t - at) / len; return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x); };
  U.hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  U.rnd = (seed, a = 0, b = 1) => a + (b - a) * U.hash(seed);
  U.noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return U.lerp(U.hash(i), U.hash(i + 1), u) * 2 - 1; };

  // font string: U.font(96, "Anton") or U.font(80, "Playfair Display", 700, "italic")
  U.font = (size, family, weight = 700, style = "normal") => `${style} ${weight} ${Math.round(size)}px "${family}"`;

  U.rr = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  // shrink a font size until text fits maxW. fontFn(size) -> font string
  U.fit = (c, text, maxW, size, fontFn, min = 10) => {
    let s = size; c.font = fontFn(s);
    while (s > min && c.measureText(text).width > maxW) { s -= 2; c.font = fontFn(s); }
    return s;
  };

  // Lay words out in lines no wider than maxW with the CURRENT ctx.font (or wordFont(w) per word).
  // Returns [{ words: [{...w, x, width}], width }], x measured from line start.
  U.lines = (c, words, maxW, gap = null, wordFont = null) => {
    const out = []; let cur = { words: [], width: 0 };
    const sp = gap != null ? gap : c.measureText(" ").width;
    for (const w of words) {
      if (wordFont) c.font = wordFont(w);
      const ww = c.measureText(w.w).width;
      const nx = cur.words.length ? cur.width + sp : 0;
      if (cur.words.length && nx + ww > maxW) { out.push(cur); cur = { words: [], width: 0 }; }
      const x = cur.words.length ? cur.width + sp : 0;
      cur.words.push({ ...w, x, width: ww }); cur.width = x + ww;
    }
    if (cur.words.length) out.push(cur);
    return out;
  };

  // Group a segment's words into caption pages (what's on screen together).
  // max words per page, max chars, and a break after , . ! ? : ;
  U.pages = (words, { max = 3, chars = 18, breakPunct = true } = {}) => {
    const pages = []; let cur = [];
    const flush = () => { if (cur.length) pages.push(cur); cur = []; };
    words.forEach(w => {
      const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
      if (cur.length && (cur.length >= max || len > chars)) flush();
      cur.push(w);
      if (breakPunct && /[,.!?:;]$/.test(w.w)) flush();
    });
    flush();
    return pages.map((ws, i) => ({ i, words: ws, t0: ws[0].t0, t1: ws[ws.length - 1].t1 }));
  };
  // the page on screen at local time lt (holds the last page until the end)
  U.pageAt = (pages, lt) => { let p = pages[0]; for (const q of pages) if (lt >= q.t0 - 0.06) p = q; return p; };
  // index of the word being spoken at lt (-1 before the first word)
  U.activeIdx = (words, lt) => { let k = -1; words.forEach((w, i) => { if (lt >= w.t0) k = i; }); return k; };
  // 0..1 progress of a word's own reveal, starting at its t0
  U.wordIn = (w, lt, len = 0.22) => U.inv(w.t0 - 0.04, w.t0 - 0.04 + len, lt);
  U.upper = s => s.toUpperCase();
  U.clean = s => s.replace(/[*]/g, "");

  // draw text with letter spacing (px); returns width. align: left|center|right
  U.spaced = (c, s, x, y, sp, align = "left", stroke = false) => {
    c.save(); c.letterSpacing = sp + "px"; c.textAlign = align;
    stroke ? c.strokeText(s, x, y) : c.fillText(s, x, y);
    const w = c.measureText(s).width; c.restore(); return w;
  };

  // offscreen canvas pool (keyed so styles can reuse one per name)
  const pool = {};
  U.layer = (key, w = 1080, h = 1920) => {
    let cv = pool[key];
    if (!cv || cv.width !== w || cv.height !== h) { cv = pool[key] = document.createElement("canvas"); cv.width = w; cv.height = h; }
    const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; c.shadowBlur = 0; c.shadowColor = "transparent";
    return { cv, c };
  };

  // hex -> rgba string
  U.rgba = (hex, a = 1) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  window.U = U;
})();
