// Pixel Bloom: a script word opens in a glowing pill, then a heavy word assembles out of gradient pixel blocks
// that flicker in around it, letter by letter, under a neon bloom; it dissolves back into pixels on the way out.
FX.def("pixel-bloom", {
  name: "Pixel Bloom", cat: "text",
  desc: "A script word stretches open inside a glowing pill on their chest, then a heavy word builds itself letter by letter out of flickering gradient pixel blocks with a neon bloom, the shot dimming to its colour; it breaks back into pixels to leave.",
  use: "Naming a look, a vibe, a product or a feeling ('Golden Hour', 'Fresh Green'): a title that should glow like a sign.",
  needs: [],
  params: { script: "Golden", word: "Hour", accent: "FFB21F", accent2: "FF5A2B" },
  pre: 0.02, post: 0.12, dur: 3.4,
  sfx: [["mfx-pop", 0.0, -15, 0], ["mfx-pixel", 0.12, -12, 0], ["mfx-bloom", 0.18, -16, 0], ["mfx-blip", 0.22, -20, -0.3],
        ["mfx-blip-hi", 0.34, -20, 0.1], ["mfx-blip", 0.46, -21, 0.3], ["mfx-shimmer", 0.7, -22, 0], ["mfx-scatter", 3.12, -17, 0.2]],
  setup(L) {
    const A = "#" + this.params.accent, B = "#" + this.params.accent2;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const halo = el("div", "abs", root);
    halo.style.cssText = `width:1100px;height:700px;left:-10px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(A, .5)}, ${rgba(B, .18)} 55%, transparent);mix-blend-mode:screen`;
    const pill = el("div", "abs mg-pill", root);
    pill.style.cssText += `;height:96px;padding:0 44px;background:linear-gradient(180deg, ${lighten(A, .35)}, ${A});font-family:var(--script);font-size:66px;color:#141008;box-shadow:0 0 0 3px ${rgba(lighten(A, .6), .9)}, 0 0 40px ${rgba(A, .8)}, 0 0 90px ${rgba(A, .5)}`;
    const ptx = el("span", "", pill, this.params.script); ptx.style.cssText = "display:inline-block;transform:translateY(4px)";
    const word = el("div", "abs", root);
    word.style.cssText = `font-family:var(--sans);font-weight:900;font-size:176px;letter-spacing:-.03em;white-space:pre;line-height:1`;
    const chars = splitChars(word, this.params.word);
    chars.forEach((c, i) => { c.style.backgroundImage = `linear-gradient(90deg, ${B}, ${A})`; c.style.webkitBackgroundClip = "text"; c.style.color = "transparent";
      c.style.backgroundSize = `${chars.length * 100}% 100%`; c.style.backgroundPosition = `${(i / Math.max(1, chars.length - 1)) * 100}% 0`; });
    const pix = el("div", "abs", root); pix.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const r = rng(77), G = 34, blocks = [];
    for (let i = 0; i < 70; i++) {
      const b = el("div", "abs", pix), sz = G * (r() < 0.25 ? 2 : 1);
      blocks.push({ b, sz, li: Math.floor(r() * chars.length), gx: r(), gy: r(), dl: r() * 0.12, life: 0.16 + r() * 0.2, a: 0.45 + r() * 0.55, c: r() });
    }
    return { root, halo, pill, ptx, word, chars, blocks, A, B, w: null };
  },
  frame(k, L, s) {
    const cy = (k.head[1] + k.head[3]) / 2 + 40, out = seg(k.t, k.t1 - 0.32, k.t1);
    if (!s.w) { s.w = s.chars.map(c => c.offsetWidth); s.ww = s.word.offsetWidth; s.pw = s.pill.offsetWidth; }
    // shot dims and takes the colour
    L.video({ filter: `brightness(${(1 - 0.28 * k.env(0.3, 0.3)).toFixed(3)}) saturate(${(1 + 0.25 * k.env(0.3, 0.3)).toFixed(3)})` });
    s.halo.style.top = `${cy - 350}px`;
    s.halo.style.opacity = (0.9 * oCubic(seg(k.lt, 0.1, 0.6)) * (1 - iCubic(out)) * (0.94 + 0.06 * Math.sin(k.t * 9))).toFixed(3);
    // script pill: stretches open from its centre (width then text), springs
    const po = spring(k.lt, 0.6, 15), pw = s.pw * clamp(po, 0, 1.15);
    s.pill.style.left = `${540 - s.pw / 2}px`; s.pill.style.top = `${cy - 150}px`;
    s.pill.style.transform = `rotate(-4deg) scaleX(${Math.max(0.02, pw / s.pw).toFixed(4)})`;
    s.ptx.style.opacity = seg(k.lt, 0.08, 0.2).toFixed(3);
    s.pill.style.opacity = (clamp(k.lt / 0.05) * (1 - oCubic(seg(out, 0.4, 1)))).toFixed(3);
    s.pill.style.filter = out > 0 ? `blur(${(out * 8).toFixed(1)}px)` : "none";
    // heavy word: letters resolve left to right as their pixels peak
    const x0 = 540 - s.ww / 2, top = cy - 40;
    s.word.style.left = `${x0}px`; s.word.style.top = `${top}px`;
    const n = s.chars.length;
    let x = x0; const lx = s.w.map(w => { const a = x; x += w; return a; });
    const lt = (i) => 0.16 + i * 0.11, rlt = (i) => k.t1 - 0.3 + i * 0.05;
    s.chars.forEach((c, i) => {
      const a = seg(k.lt, lt(i) + 0.1, lt(i) + 0.22), b = seg(k.t, rlt(i), rlt(i) + 0.12);
      const on = a * (1 - b);
      c.style.opacity = on.toFixed(3);
      c.style.filter = `${glow(s.A, 0.55 + 0.25 * Math.sin(k.t * 7 + i))} blur(${((1 - a) * 6 + b * 6).toFixed(2)}px)`;
    });
    // pixel blocks on a fixed grid around each letter: appear just before it, flicker, die as it lands
    const G = 34;
    s.blocks.forEach((q) => {
      const ta = lt(q.li) + q.dl - 0.04, tr = rlt(q.li) + q.dl * 0.6;
      const u = (k.lt - ta) / q.life, v = (k.t - tr) / (q.life * 0.8);
      const on = (u > 0 && u < 1) ? bell(u) : (v > 0 && v < 1) ? bell(v) : 0;
      if (on <= 0.01) { q.b.style.display = "none"; return; }
      q.b.style.display = "block";
      const cxl = lx[q.li] + s.w[q.li] / 2, spread = 1.6 * G * 3;
      const gx = Math.round((cxl + (q.gx - 0.5) * spread * 2.2) / G) * G, gy = Math.round((top + 88 + (q.gy - 0.5) * 300) / G) * G;
      const flick = (Math.floor(k.F / 2 + q.c * 7) % 3) ? 1 : 0.55;
      const col = mixHex(s.B, s.A, clamp((gx - x0) / Math.max(1, s.ww)));
      q.b.style.cssText = `display:block;left:${gx}px;top:${gy}px;width:${q.sz}px;height:${q.sz}px;background:${col};opacity:${(on * q.a * flick).toFixed(3)};box-shadow:0 0 18px ${rgba(col, .8)}`;
    });
  },
});
