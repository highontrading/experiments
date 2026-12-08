// Paper Collage: he is rebuilt from torn magazine, newsprint and kraft-paper scraps that flutter in, settle into his shape
// (slightly mis-registered, like a real cut-and-paste collage), then peel away toward the window.
FX.def("cs_paper-collage", {
  name: "Paper Collage", cat: "person",
  desc: "Torn scraps of kraft paper, newsprint and old magazine pages flutter in from all sides and settle into his shape, rebuilding him as a hand-glued collage with white torn edges and soft paper shadows, then peel away one by one toward the window.",
  use: "Openers and 'made by hand' moments: crafty, analogue or DIY topics, or any beat about building yourself up piece by piece.",
  needs: ["cut", "head"],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["paper", 0.0, -14, -0.2], ["pv-swipe", 0.06, -20, 0.2], ["paper", 0.18, -18, 0.3], ["pv-pop3", 0.34, -22], ["paper", 0.86, -16, 0.25], ["pv-whoosh", 0.92, -21, 0.4]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext("2d");
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    const octx = off.getContext("2d");
    const msk = document.createElement("canvas"); msk.width = 1080; msk.height = 1920;
    const mctx = msk.getContext("2d");
    // decode the cut-out frames of the window up front so frame() can draw synchronously
    const cache = {};
    const f0 = Math.floor((L.item.t0 - 0.05) * 24), f1 = Math.ceil((L.item.t1 + 0.15) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(359, f1); f++) {
      const u = L.cutUrl(f); L.need(u); const im = new Image(); im.src = u; im.decode().catch(() => {}); cache[f] = im; }
    // paper fibre tile (warm, subtle)
    const fib = document.createElement("canvas"); fib.width = fib.height = 256;
    { const g = fib.getContext("2d"), r = rng(77); g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256, l = 3 + r() * 14, a = r() * Math.PI;
        g.strokeStyle = r() < .5 ? `rgba(90,60,30,${(.05 + r() * .08).toFixed(3)})` : `rgba(255,248,235,${(.06 + r() * .1).toFixed(3)})`;
        g.lineWidth = .6 + r() * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    // the body region (hand-fit to his pose) so scraps only fly to where he is
    const inside = (x, y) => {
      if ((x - 428) ** 2 / 120 ** 2 + (y - 790) ** 2 / 125 ** 2 < 1) return true;            // head
      if (y > 880 && y < 1330 && x > 270 && x < 760 - (y < 1000 ? 60 : 0)) return true;      // torso + chair back
      if (x > 640 && x < 830 && y > 1040 && y < 1150) return true;                            // arm / mug hand
      // thigh: from the hips (520, 1210) out to the knee (1000, 1240); shin: knee down to the bottom-right corner
      if (x > 500 && x < 1010 && Math.abs(y - lerp(1215, 1250, clamp((x - 500) / 500))) < 105) return true;
      const tt = clamp((y - 1250) / 360), sx = lerp(985, 1050, tt);
      return y > 1200 && y < 1640 && Math.abs(x - sx) < 85;
    };
    // scraps: a jittered grid of torn polygons
    const r = rng(4242), S = [];
    const TYPES = ["kraft", "news", "mag", "mag", "sepia", "news", "kraft", "mag"];
    for (let gy = 680; gy < 1660; gy += 92) for (let gx = 250; gx < 1100; gx += 96) {
      const cx = gx + (r() - .5) * 46, cy = gy + (r() - .5) * 40;
      if (!inside(cx, cy)) continue;
      const rw = 64 + r() * 34, rh = 58 + r() * 34, n = 18, pts = [];
      const a0 = r() * 0.6 - 0.3;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2;
        // squarish torn shape: superellipse + tear jitter
        const c = Math.cos(a), s = Math.sin(a), e = 0.42;
        const px = Math.sign(c) * Math.pow(Math.abs(c), e) * rw, py = Math.sign(s) * Math.pow(Math.abs(s), e) * rh;
        const j = 1 + (r() - .5) * 0.16;
        pts.push([px * j * Math.cos(a0) - py * j * Math.sin(a0), px * j * Math.sin(a0) + py * j * Math.cos(a0)]); }
      const side = r() < .5 ? -1 : 1, fromTop = r() < .35;
      S.push({ cx, cy, pts, type: TYPES[Math.floor(r() * TYPES.length)],
        // flight: start far off-shot, with spin
        sx: fromTop ? (r() - .5) * 900 : side * (700 + r() * 500), sy: fromTop ? -900 - r() * 500 : (r() - .5) * 700 - 250,
        sr: (r() - .5) * 220, rest: (r() - .5) * 13, dx: (r() - .5) * 22, dy: (r() - .5) * 18,
        delay: r() * 0.2 + (cy - 680) / 980 * 0.06, ph: r() * 6.28, br: 0.92 + r() * 0.16,
        edge: r() < .55, ex: (r() - .5) * 9, ey: 2 + r() * 5, pdel: 0, line: r() < .14 });
    }
    // one vermilion scrap (the accent): the one nearest his chest
    let best = 0, bd = 1e9; S.forEach((p, i) => { const d = (p.cx - 610) ** 2 + (p.cy - 1150) ** 2; if (d < bd) { bd = d; best = i; } });
    S[best].type = "verm"; S[best].pts = S[best].pts.map(([x, y]) => [x * 0.72, y * 0.72]); S[best].edge = true;
    // peel order: top first, sweeping down toward the window side
    S.forEach(p => { p.pdel = clamp((p.cy - 680) / 980) * 0.07 + (1 - clamp((p.cx - 250) / 830)) * 0.03 + r() * 0.03; });
    // draw order: later arrivals on top
    S.sort((a, b) => (a.type === "verm") - (b.type === "verm") || a.delay - b.delay);
    // newsprint halftone dot screen
    const dt = document.createElement("canvas"); dt.width = dt.height = 8;
    { const g = dt.getContext("2d"); g.fillStyle = "rgba(255,255,255,0)"; g.clearRect(0, 0, 8, 8); g.fillStyle = "rgba(60,40,24,.55)"; g.beginPath(); g.arc(4, 4, 1.7, 0, 7); g.fill(); }
    const dots = ctx.createPattern(dt, "repeat");
    return { dots, cv, ctx, off, octx, msk, mctx, cache, S, fib };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, f = k.ft;
    const ctx = s.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1080, 1920);
    const live = lt >= 0 && lt < d + 0.06;
    if (!live) return;
    const ok = (m) => m && m.complete && m.naturalWidth > 0;
    let im = s.cache[f];
    if (!ok(im)) { for (let q = 1; q < 6 && !ok(im); q++) im = ok(s.cache[f - q]) ? s.cache[f - q] : s.cache[f + q]; }
    L.need(L.cutUrl(f));
    if (!ok(im)) return;
    // the room recedes a touch so the paper reads
    const env = k.env(0.25, 0.22);
    L.video({ filter: `brightness(${(1 - 0.1 * env).toFixed(3)}) saturate(${(1 - 0.18 * env).toFixed(3)})` });
    const FILT = { kraft: "sepia(.85) saturate(1.35) brightness(.86) contrast(1.15)", news: "grayscale(1) contrast(1.45) brightness(1.08)",
      mag: "saturate(1.2) contrast(1.12) brightness(1.02)", sepia: "sepia(.55) contrast(1.05) brightness(1.04)",
      verm: "grayscale(1) contrast(1.3) brightness(1.15)" };
    const TINT = { kraft: "rgba(176,132,82,.42)", news: "rgba(236,222,198,.30)", mag: null, sepia: "rgba(214,180,130,.16)", verm: "rgba(228,87,46,.92)" };
    const BACK = { kraft: "#B48A5A", news: "#EFE4D2", mag: "#F4EBDD", sepia: "#E6D6BC", verm: "#E4572E" };
    const settled = [], flying = [];
    for (const p of s.S) {
      // arrival: fast spring with a little overshoot, then a soft flutter; departure: peel up and away to the right
      const a = lt - p.delay;
      if (a <= 0) continue;
      const sp = spring(a, 0.62, 15), fl = clamp(a / 0.34);
      const pe = clamp((lt - (d - 0.33) - p.pdel) / 0.19);
      if (pe >= 1) continue;
      const pE = iCubic(pe);
      const flutter = (1 - clamp(a / 0.6)) * 3.2 * Math.sin(a * 22 + p.ph);
      const x = p.cx + p.dx + p.sx * (1 - sp) + pE * (260 + p.cy * 0.12), y = p.cy + p.dy + p.sy * (1 - sp) - pE * (380 + (p.cx - 250) * 0.2);
      const rot = (p.rest + p.sr * (1 - sp) + flutter + pE * 70) * Math.PI / 180;
      const sc = 1 + pE * 0.55 + (1 - oCubic(fl)) * 0.35;
      const lift = Math.max(1 - oCubic(fl), pE);   // 0 = glued down, 1 = in the air
      const q = { p, x, y, rot, sc, lift, peelY: 1 - 0.75 * Math.sin(pe * Math.PI * 0.5) * pe };
      (lift > 0.02 ? flying : settled).push(q);
    }
    const path = (g, q, grow) => { g.beginPath(); q.p.pts.forEach(([px, py], i) => { const X = px * grow, Y = py * grow; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    const drawScrap = (g, q, shadow) => {
      const p = q.p;
      g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(q.sc, q.sc * q.peelY);
      // soft paper shadow (falls down-left, away from the window), bigger when lifted
      if (shadow) { g.save(); g.shadowColor = `rgba(24,12,4,${(0.42 + 0.1 * q.lift).toFixed(3)})`; g.shadowBlur = 6 + 34 * q.lift;
        g.shadowOffsetX = -(3 + 26 * q.lift); g.shadowOffsetY = 4 + 40 * q.lift; path(g, q, 1.03); g.fillStyle = BACK[p.type]; g.fill(); g.restore(); }
      // torn white core peeking out on one side
      if (p.edge) { g.save(); g.translate(p.ex, p.ey); path(g, q, 1.0); g.fillStyle = "#F6EEE1"; g.fill(); g.restore(); }
      path(g, q, 1.0); g.fillStyle = BACK[p.type]; g.fill();
      // the image of his body, cut from this scrap's spot
      g.save(); path(g, q, 1.0); g.clip();
      g.rotate(-p.rest * Math.PI / 180);
      const bx = p.cx - 120, by = p.cy - 120;
      g.filter = `${FILT[p.type]} brightness(${p.br.toFixed(3)})`;
      g.drawImage(im, bx, by, 240, 240, -120 - p.dx * 0.6, -120 - p.dy * 0.6, 240, 240);
      g.filter = "none";
      if (TINT[p.type]) { g.globalCompositeOperation = p.type === "verm" ? "multiply" : "multiply"; g.fillStyle = TINT[p.type]; g.fillRect(-140, -140, 280, 280); }
      g.globalCompositeOperation = "source-over";
      // newsprint fragments: a few fine printed rules
      if (p.type === "news") { g.globalCompositeOperation = "multiply"; g.globalAlpha = .34; g.fillStyle = s.dots; g.fillRect(-140, -140, 280, 280); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      if (p.line) { g.fillStyle = "rgba(23,17,12,.28)"; for (let i = 0; i < 4; i++) g.fillRect(-50, -34 + i * 14, 70 + (i % 2) * 22, 3); }
      g.globalAlpha = 0.9; g.drawImage(s.fib, (p.ph * 30) % 120, (p.ph * 17) % 120, 140, 140, -70, -70, 140, 140); g.globalAlpha = 1;
      // window light: a soft highlight on the right edge, shade on the left
      const lg = g.createLinearGradient(-70, 0, 70, 0);
      lg.addColorStop(0, "rgba(40,22,8,.16)"); lg.addColorStop(.6, "rgba(255,240,215,0)"); lg.addColorStop(1, `rgba(255,236,205,${(0.14 + 0.2 * q.lift).toFixed(3)})`);
      g.fillStyle = lg; g.fillRect(-140, -140, 280, 280);
      g.restore();
      g.restore();
    };
    // settled scraps: composite, then trim to a slightly dilated silhouette so the outline stays him
    const o = s.octx; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1080, 1920);
    settled.forEach(q => drawScrap(o, q, true));
    const m = s.mctx; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; m.drawImage(im, Math.cos(a) * 6, Math.sin(a) * 6, 1080, 1920); }
    o.globalCompositeOperation = "destination-in"; o.drawImage(s.msk, 0, 0); o.globalCompositeOperation = "source-over";
    // contact shadow of the glued collage on the room (falls down-left, away from the window)
    ctx.save(); ctx.globalAlpha = 0.5; ctx.filter = "blur(9px) brightness(0.12) sepia(1)"; ctx.drawImage(s.off, -9, 12); ctx.restore();
    ctx.filter = "none"; ctx.globalAlpha = 1;
    ctx.drawImage(s.off, 0, 0);
    // scraps in the air are drawn untrimmed, with their full torn shape
    flying.sort((a, b) => a.lift - b.lift).forEach(q => drawScrap(ctx, q, true));
  },
});
