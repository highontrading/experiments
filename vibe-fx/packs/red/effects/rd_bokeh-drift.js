// Bokeh Drift: soft out-of-focus orbs of champagne and blush light drift past the lens, near ones big and soft, far ones small behind him.
FX.def("rd_bokeh-drift", {
  name: "Bokeh Drift", cat: "decor",
  desc: "Soft out-of-focus orbs of champagne, ivory and blush light drift across the lens in layers: large, soft discs float in front of him while smaller, crisper ones glide past behind.",
  use: "Dreamy, romantic, festive or 'golden hour' beats: adds depth and warmth without covering the subject.",
  needs: ["cut"],
  params: { count: 34, seed: 7 },
  pre: 0.04, post: 0.12,
  sfx: [["pv-pad", 0.0, -20], ["pv-shimmer", 0.04, -20], ["pv-glow", 0.4, -23, 0.3], ["pv-shimmer", 0.75, -25, -0.3]],
  setup(L) {
    const P = this.params, r = rng(P.seed);
    const cols = [[240, 216, 166], [248, 240, 226], [238, 196, 188], [240, 216, 166], [246, 226, 190]];
    const orbs = [];
    for (let i = 0; i < P.count; i++) {
      const z = r();                                    // 0 = far, 1 = near
      let x = r() * 1300 - 80, y = 380 + r() * 1300;
      const rad = lerp(14, 150, z * z) * (0.8 + 0.4 * r());
      // keep the biggest discs away from the face
      if (rad > 70 && y < 700 && x > 330 && x < 760) y += 520;
      orbs.push({ z, x, y, rad, c: cols[Math.floor(r() * cols.length)], a: lerp(0.78, 0.4, z) * (0.7 + 0.45 * r()),
        ph: r() * 6.28, vy: (r() - 0.5) * 30, del: r() * 0.22 });
    }
    orbs.sort((a, b) => a.z - b.z);
    const back = el("canvas", "", L.IB); back.width = 1080; back.height = 1920; back.style.mixBlendMode = "screen";
    const front = el("canvas", "", L.IF); front.width = 1080; front.height = 1920; front.style.mixBlendMode = "screen"; front.style.filter = "blur(2.5px)";
    return { orbs, back, front, bg: back.getContext("2d"), fg: front.getContext("2d") };
  },
  frame(k, L, s) {
    const ex = k.out(0.24, ioCubic);
    s.bg.clearRect(0, 0, 1080, 1920); s.fg.clearRect(0, 0, 1080, 1920);
    const drift = k.lt + 0.25 * oCubic(clamp(k.lt / 0.4));     // a little glide-in on entry
    for (const o of s.orbs) {
      const g = o.z > 0.42 ? s.fg : s.bg;
      const speed = lerp(90, 420, o.z);
      const x = o.x - speed * drift + 120 * (1 - k.inn(0.5, oCubic)) * o.z;
      const y = o.y - (30 + 60 * o.z) * drift + Math.sin(o.ph + k.lt * 2.2) * 8 + o.vy * k.lt;
      const ap = oCubic(clamp((k.lt - o.del) / 0.3)) * (1 - ex);
      const a = o.a * ap;
      if (a < 0.004) continue;
      // defocus: near discs have a soft wide edge, far ones a crisp edge and a brighter rim
      const R = o.rad * (1 + 0.06 * o.z * ex), soft = lerp(0.04, 0.22, o.z);
      const [cr, cg, cb] = o.c;
      const rg = g.createRadialGradient(x, y, 0, x, y, R);
      rg.addColorStop(0, `rgba(${cr},${cg},${cb},${(a * 0.55).toFixed(3)})`);
      rg.addColorStop(0.72 - soft, `rgba(${cr},${cg},${cb},${(a * 0.68).toFixed(3)})`);
      rg.addColorStop(0.94 - soft, `rgba(${cr},${cg},${cb},${(a * (o.z > 0.42 ? 0.8 : 1)).toFixed(3)})`);
      rg.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
    }
    L.cut(true);
    // the room drops a touch so the light reads warmer, and the lens breathes
    const ea = k.env(0.3, 0.24, ioSine, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.12 * ea).toFixed(3)}) contrast(${(1 + 0.04 * ea).toFixed(3)})` });
    L.cam({ s: 1 + 0.025 * ioSine(k.p) * (1 - ex), x: -10 * ioSine(k.p) * (1 - ex), ox: 540, oy: 960 });
  },
});
