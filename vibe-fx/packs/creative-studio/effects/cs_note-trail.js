// Note Trail: engraved notes printed on little torn scraps of cream manuscript paper peel off the sheet music on the
// piano one after another and drift up in a loose flocking ribbon, tumbling, over his head and out toward the window.
FX.def("cs_note-trail", {
  name: "Note Trail", cat: "decor",
  desc: "Engraved notes on little torn scraps of cream manuscript paper peel off the sheet music on the piano one after another and drift up in a loose, tumbling ribbon over his head and out toward the window light, each scrap with its own depth, shadow and paper edge.",
  use: "Music, rhythm, flow and 'in the zone' moments; anything playful or melodic, especially near an instrument.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.02, -18, -0.5], ["pv-chime", 0.06, -19, -0.4], ["paper", 0.16, -21, -0.3], ["pv-tick", 0.24, -24, -0.1], ["paper", 0.32, -22, 0.1], ["pv-shimmer", 0.46, -21, 0.3], ["paper", 0.6, -23, 0.4]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    return { cv, g: cv.getContext("2d"), sprites: null, path: null };
  },
  // paper scraps with engraved glyphs (built on the first frame, once fonts are ready)
  build(s) {
    const glyphs = ["♪", "♩", "♫", "♯", "♬", "♪", "♭", "♩", "♫", "♪", "♮", "♬", "♩", "♪", "♫"];
    const r = rng(311);
    s.sprites = glyphs.map((ch, i) => {
      const W = 120, H = 140, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      const pts = [], n = 18, cx = W / 2, cy = H / 2, rx = 38 + r() * 8, ry = 46 + r() * 8;
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, kk = 0.86 + r() * 0.16;
        const ca = Math.cos(a), sa = Math.sin(a);
        pts.push([cx + Math.sign(ca) * Math.pow(Math.abs(ca), 0.4) * rx * kk, cy + Math.sign(sa) * Math.pow(Math.abs(sa), 0.4) * ry * kk]); }
      const shape = (dx, dy) => { g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath(); };
      shape(-1.5, 2); g.fillStyle = "#B9A584"; g.fill();                      // paper thickness
      shape(0, 0);
      const fg = g.createLinearGradient(0, 0, W, H); fg.addColorStop(0, "#EFE4D0"); fg.addColorStop(0.7, "#F7EFE2"); fg.addColorStop(1, "#FFF8EC");
      g.fillStyle = fg; g.fill();
      g.save(); shape(0, 0); g.clip();
      g.strokeStyle = "rgba(255,252,244,.9)"; g.lineWidth = 3; shape(1.5, -0.5); g.stroke();   // window-side edge light
      for (let q = 0; q < 40; q++) { g.fillStyle = `rgba(120,90,60,${(r() * 0.08).toFixed(3)})`; g.fillRect(r() * W, r() * H, 4 + r() * 10, 1); }
      g.strokeStyle = "rgba(42,29,19,.28)"; g.lineWidth = 1;                  // fragment of the stave it was torn from
      for (let l = 0; l < 5; l++) { const y = 44 + l * 13; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.restore();
      g.fillStyle = i === 4 ? "#E4572E" : "#1E150E";
      g.font = "64px 'DejaVu Sans'"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(ch, cx + 2, cy + 4);
      return c;
    });
    const K = [[210, 830], [250, 700], [350, 612], [500, 578], [660, 612], [800, 630], [950, 560], [1180, 450]];
    const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t;
      return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
    const pts = [];
    for (let i = 0; i < K.length - 1; i++) { const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
      for (let j = 0; j < 30; j++) pts.push(cr(p0, p1, p2, p3, j / 30)); }
    pts.push(K[K.length - 1]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    s.path = { pts, cum, len: cum[cum.length - 1] };
    const r2 = rng(97);
    s.notes = glyphs.map(() => ({ t0: 0.02 + r2() * 0.02, dur: 0.95 + r2() * 0.25, lat: -70 + r2() * 85, z: r2(), spin: (r2() - .5) * 5, flip: 3 + r2() * 5, ph: r2() * 6.28,
      sx: 150 + r2() * 160, sy: 770 + r2() * 100 }));
    s.notes.forEach((n, i) => { n.t0 += i * 0.034; });
  },
  at(s, a) { const { pts, cum, len } = s.path; a = clamp(a, 0, len); let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < a) lo = m; else hi = m; }
    const f = (a - cum[lo]) / Math.max(1e-3, cum[hi] - cum[lo]);
    return [lerp(pts[lo][0], pts[hi][0], f), lerp(pts[lo][1], pts[hi][1], f), Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0])]; },
  frame(k, L, s) {
    if (!s.sprites) this.build(s);
    const g = s.g, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.filter = "none";
    if (lt >= d + 0.1) return;
    const fade = 1 - clamp((lt - (d - 0.1)) / 0.16);
    const order = s.notes.map((n, i) => i).sort((a, b) => s.notes[a].z - s.notes[b].z);   // far scraps first
    for (const i of order) {
      const n = s.notes[i], t = lt - n.t0; if (t <= 0) continue;
      const u = clamp(t / n.dur);
      const peel = oCubic(clamp(t / 0.14));
      const [px, py, an] = this.at(s, ioSine(u) * s.path.len);
      const join = oCubic(clamp(t / 0.3));                       // from its spot on the sheet music into the ribbon
      const lat = n.lat * join + Math.sin(lt * 4 + n.ph) * 10;
      const x = lerp(n.sx, px - Math.sin(an) * lat, join), y = lerp(n.sy, py + Math.cos(an) * lat, join);
      const sc = lerp(0.42, 0.8, n.z) * (0.55 + 0.45 * peel);
      const rot = n.spin * t + Math.sin(lt * 3 + n.ph) * 0.25;
      const flipX = Math.cos(n.flip * t + n.ph);                 // tumbling in depth
      const blur = n.z > 0.8 ? (n.z - 0.8) * 9 : 0;             // nearest scraps a touch out of focus
      const a = fade * clamp(t / 0.06);
      g.save(); g.globalAlpha = a * 0.35; g.translate(x - 16 * sc - 10 * n.z, y + 22 * sc + 12 * n.z); g.rotate(rot);
      g.scale(sc * Math.max(0.25, Math.abs(flipX)), sc * (0.4 + 0.6 * peel));
      g.filter = "blur(6px) brightness(0)"; g.drawImage(s.sprites[i], -60, -70); g.restore();
      g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(sc * Math.max(0.12, Math.abs(flipX)), sc * (0.4 + 0.6 * peel));
      const f = [blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : "", flipX < 0 ? "brightness(.82)" : ""].filter(Boolean).join(" ");
      g.filter = f || "none";
      g.drawImage(s.sprites[i], -60, -70); g.restore();
    }
    g.filter = "none"; g.globalAlpha = 1;
  },
});
