// Emoji Rain (premium): custom-drawn, chip-like glyphs (heart, star, flame) tumble down in three depth planes,
// tiny and soft behind him, crisp in the middle, huge and out of focus in front, with motion smear.
FX.def("emoji-rain", {
  name: "Emoji Rain", cat: "decor",
  desc: "Custom-drawn glossy chips (ivory hearts, gold stars, ember flames) tumble down in three planes of depth: soft and tiny behind them, crisp mid-air, huge and out of focus right in front of the lens.",
  use: "Celebration, hype and 'the comments went crazy' beats: the tasteful replacement for a stock emoji shower.",
  needs: ["cut"],
  params: { glyphs: ["heart", "star", "flame"] },   // any of "heart", "star", "flame" (unknown names are ignored)
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -17], ["pv-pop3", 0.1, -24, -0.4], ["pv-pop", 0.22, -25, 0.4], ["pv-glow", 0.24, -22], ["pv-pop2", 0.38, -25, -0.2], ["pv-pop3", 0.54, -26, 0.3], ["pv-pop", 0.7, -27, -0.3]],
  setup(L) {
    const heart = new Path2D("M50 90 C 22 70, 5 52, 5 32 C 5 17, 16 7, 29 7 C 39 7, 46 13, 50 22 C 54 13, 61 7, 71 7 C 84 7, 95 17, 95 32 C 95 52, 78 70, 50 90 Z");
    const star = new Path2D(); { const R = 46, r = 20;
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; const x = 50 + Math.cos(a) * rr, y = 53 + Math.sin(a) * rr; i ? star.lineTo(x, y) : star.moveTo(x, y); }
      star.closePath(); }
    const flame = new Path2D("M52 4 C 60 22, 82 36, 82 62 C 82 82, 68 96, 50 96 C 32 96, 18 82, 18 62 C 18 48, 25 40, 33 31 C 35 41, 39 47, 45 50 C 42 34, 44 18, 52 4 Z");
    const inner = new Path2D("M50 92 C 41 92, 35 85, 35 76 C 35 66, 44 60, 49 50 C 55 61, 65 68, 65 78 C 65 86, 58 92, 50 92 Z");
    const kinds = {
      heart: { p: heart, c: ["#FBF8F2", "#E6DED0", "#B9AF9F"], edge: "#8F877A" },
      star: { p: star, c: ["#F3E6C8", "#D8BC86", "#A9844C"], edge: "#7C5F33", round: true },
      flame: { p: flame, c: ["#FFC08F", "#FF6A2C", "#C2360C"], edge: "#7E2306", inner },
    };
    const S = 160, PAD = 40, BL = [0, 2.5, 7, 14];
    const sprite = (kd, blur, dark) => {
      const cv = document.createElement("canvas"); cv.width = cv.height = S + PAD * 2; const g = cv.getContext("2d");
      g.filter = blur ? `blur(${blur}px)` : "none";
      g.translate(PAD, PAD); g.scale(S / 100, S / 100);
      const fillP = (path, fs) => { g.fillStyle = fs; g.fill(path); if (kd.round) { g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = fs; g.stroke(path); } };
      if (dark) { fillP(kd.p, "#0A0A0B"); return cv; }
      // extruded edge (thickness), then the face with directional light
      g.save(); g.translate(0, 4.5); fillP(kd.p, kd.edge); g.restore();
      const lg = g.createLinearGradient(10, 5, 85, 95); lg.addColorStop(0, kd.c[0]); lg.addColorStop(0.55, kd.c[1]); lg.addColorStop(1, kd.c[2]);
      fillP(kd.p, lg);
      g.save(); g.clip(kd.p);
      if (kd.inner) { const ig = g.createLinearGradient(40, 55, 60, 95); ig.addColorStop(0, "#FFE9D6"); ig.addColorStop(1, "#FFB07A"); g.fillStyle = ig; g.fill(kd.inner); }
      const rg = g.createRadialGradient(32, 24, 2, 32, 24, 46); rg.addColorStop(0, "rgba(255,255,255,.75)"); rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg; g.fillRect(0, 0, 100, 100);
      g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.35)"; g.stroke(kd.p);
      g.restore();
      return cv;
    };
    const SP = {}; for (const [n, kd] of Object.entries(kinds)) SP[n] = { b: BL.map(b => sprite(kd, b, false)), d: BL.map(b => sprite(kd, b, true)) };
    // particles in three planes
    const gl = (Array.isArray(this.params.glyphs) ? this.params.glyphs : String(this.params.glyphs).split(",")).map(g => String(g).trim().toLowerCase());
    const mixAll = ["heart", "star", "heart", "flame", "star", "heart", "flame"];   // weighted mix
    const names = mixAll.filter(n => gl.includes(n)).length ? mixAll.filter(n => gl.includes(n)) : mixAll;
    const parts = [];
    const add = (plane, n, seed) => { const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const p = { plane, back: plane === 0 || (plane === 1 && i % 2 === 0), kind: names[Math.floor(r() * names.length)], x: 0, y0: 0, size: 0, v: 0, rot0: r() * 6.28, spin: (r() - 0.5) * 5, flip0: r() * 6.28, flipV: 3 + r() * 5, sway: 10 + r() * 30, swayF: 1.5 + r() * 2, ph: r() * 6.28 };
        if (plane === 0) { p.x = 70 + r() * 940; p.size = 44 + r() * 30; p.v = 820 + r() * 320; p.blur = 2; p.alpha = 0.55; }
        if (plane === 1) { p.x = 80 + r() * 920; p.size = 84 + r() * 46; p.v = 1300 + r() * 500; p.blur = 0; p.alpha = 1; }
        if (plane === 2) { const side = i % 2; p.x = side ? 840 + r() * 220 : 20 + r() * 220; p.size = 180 + r() * 70; p.v = 2200 + r() * 500; p.blur = 3; p.alpha = 0.85; }
        p.y0 = -p.size * 0.4 - r() * (plane === 2 ? 2000 : plane === 1 ? 1750 : 1000);
        parts.push(p);
      } };
    add(0, 18, 911); add(1, 14, 2333); add(2, 4, 4567);
    return { SP, parts, S, PAD };
  },
  frame(k, L, s) {
    L.cut(true);                                   // far plane falls behind him
    const lt = k.lt;
    const fade = 1 - k.out(0.2, iCubic);
    const fin = clamp(lt / 0.05);
    for (const p of s.parts) {
      const g = p.back ? L.cb : L.cf;
      const tt = lt;
      const y = p.y0 + p.v * tt + 260 * tt * tt;                 // slight acceleration
      const vy = p.v + 520 * tt;
      if (y < -p.size * 1.6 || y > 1920 + p.size) continue;
      const x = p.x + Math.sin(tt * p.swayF + p.ph) * p.sway;
      const rot = p.rot0 + p.spin * tt;
      const fl = Math.cos(p.flip0 + p.flipV * tt);              // tumble: 3D flip around the vertical axis
      const sp = s.SP[p.kind], sc = p.size / s.S, dim = (s.S + s.PAD * 2) * sc;
      const bIdx = p.plane === 2 ? 2 : p.plane === 0 ? 1 : 0;
      const a = p.alpha * fade * fin;
      // motion blur: sub-frame samples over a half-frame shutter
      const n = p.plane === 2 ? 12 : p.plane === 1 ? 9 : 4, shut = vy / 30 * 0.45;
      g.save();
      for (let j = 0; j < n; j++) {
        const oy = (j / (n - 1 || 1) - 0.5) * shut;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.translate(x, y + oy); g.rotate(rot); g.scale(Math.max(0.08, Math.abs(fl)), 1);
        g.globalAlpha = Math.min(1, a * 2.2 / n);
        g.drawImage(sp.b[bIdx], -dim / 2, -dim / 2, dim, dim);
        g.globalAlpha = Math.min(1, a * 2.2 / n) * (1 - Math.abs(fl)) * 0.55;
        g.drawImage(sp.d[bIdx], -dim / 2, -dim / 2, dim, dim);
      }
      g.restore();
    }
    L.cb.globalAlpha = 1; L.cf.globalAlpha = 1;
  },
});
