// Confetti: two hidden cannons fire thin paper strips and foil squares from the lower corners; they bloom up
// across the frame, tumble in 3D with foil glints and flutter down in depth (far pieces behind him, near ones
// soft and out of focus in front).
FX.def("confetti", {
  name: "Confetti", cat: "decor",
  desc: "Two hidden cannons fire thin ivory, gold and ember paper strips and foil squares from the lower corners; they bloom across the frame and tumble down in 3D with foil glints, far pieces passing behind the speaker and near ones soft and out of focus.",
  use: "Wins, launches, milestones and 'we did it' beats: a celebration that still feels expensive.",
  needs: ["cut"],
  params: { count: 130 },   // number of pieces, 0-400
  pre: 0.0, post: 0.1,
  sfx: [["pv-pop2", 0.0, -13, -0.6], ["pv-pop3", 0.05, -13, 0.6], ["pv-whoosh", 0.03, -21], ["pv-shimmer", 0.16, -18], ["sparkle", 0.42, -26]],
  setup(L) {
    const r = rng(4242), N = Math.max(0, Math.min(400, Math.round(+this.params.count) || 0));
    const cols = [];
    const P = [];
    for (let i = 0; i < N; i++) {
      const side = i % 2 ? 1 : -1;
      const z = r();
      const u = r();
      const kind = r() < 0.72 ? "strip" : "foil";
      const c = u < 0.55 ? "ivory" : u < 0.88 ? "gold" : "ember";
      const zs = 0.6 + z * 0.9;
      P.push({
        side, z, zs, kind, c,
        delay: (side > 0 ? 0.04 : 0) + r() * 0.1,
        x0: side < 0 ? -60 - r() * 40 : 1140 + r() * 40, y0: 1960 + r() * 80,
        vx: (500 + r() * 2300) * -side, vy: -(4200 + r() * 3400),
        k: 3.3 + r() * 0.9,
        w: kind === "strip" ? 8 + r() * 5 : 15 + r() * 6, h: kind === "strip" ? 34 + r() * 26 : 15 + r() * 6,
        th0: r() * 6.28, om: (r() - 0.5) * 9, ph0: r() * 6.28, fl: 5 + r() * 9,
        A: 14 + r() * 30, wob: 3 + r() * 4, wph: r() * 6.28,
      });
    }
    // near, out-of-focus pieces go on their own canvas, blurred once by CSS (much cheaper than per-piece filters)
    const near = el("canvas", "", L.IF); near.width = 1080; near.height = 1920; near.style.filter = "blur(6px)";
    return { P, near, nctx: near.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = clamp((k.t - (k.t1 - 0.18)) / 0.18);
    const fade = 1 - iCubic(ex);
    const g = 1700;
    const COL = { ivory: [242, 237, 227], gold: [201, 164, 106], ember: [255, 90, 31] };
    L.cut(true);
    s.nctx.setTransform(1, 0, 0, 1, 0, 0); s.nctx.clearRect(0, 0, 1080, 1920);
    // sort far -> near so near pieces overlap far ones
    const list = [];
    for (const p of s.P) {
      const t = lt - p.delay;
      if (t <= 0) continue;
      const kk = p.k, vtY = g / kk;
      const e = (1 - Math.exp(-kk * t)) / kk;
      let x = p.x0 + p.vx * e;
      let y = p.y0 + vtY * t + (p.vy - vtY) * e;
      // flutter grows in as the piece slows down
      const fl = clamp(t / 0.45);
      x += Math.sin(t * p.wob + p.wph) * p.A * fl;
      // depth: parallax about the frame centre
      const zs = p.zs;
      x = 540 + (x - 540) * (0.8 + 0.3 * p.z);
      if (y > 2050 || x < -120 || x > 1200) continue;
      list.push({ p, x, y, t, zs });
    }
    list.sort((a, b) => a.p.z - b.p.z);
    for (const it of list) {
      const { p, x, y, t, zs } = it;
      const ctx = p.z < 0.55 ? L.cb : p.z > 0.84 ? s.nctx : L.cf;
      const th = p.th0 + p.om * t;
      const ph = p.ph0 + p.fl * t;
      const cf = Math.cos(ph);
      const face = Math.abs(cf);
      let [R, G, B] = COL[p.c];
      // lighting: dimmer when edge-on, foil glints near face-on
      let lum = 0.45 + 0.55 * face;
      if (p.kind === "foil" || p.c === "gold") lum += Math.pow(face, 18) * 0.9;
      const depthDim = 0.6 + 0.4 * p.z;
      const m = lum * depthDim;
      R = Math.min(255, R * m + (lum > 1 ? (lum - 1) * 255 : 0)); G = Math.min(255, G * m + (lum > 1 ? (lum - 1) * 255 : 0)); B = Math.min(255, B * m + (lum > 1 ? (lum - 1) * 230 : 0));
      ctx.save();
      ctx.globalAlpha = fade * clamp(t / 0.05);
      ctx.translate(x, y);
      ctx.rotate(th);
      const w = p.w * zs, h = p.h * zs;
      if (p.kind === "strip") ctx.scale(1, Math.max(0.06, face) * Math.sign(cf || 1));
      else ctx.scale(Math.max(0.08, face), 1);
      ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
      if (p.kind === "strip") {
        // thin paper strip with a faint crease down the middle
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = `rgba(0,0,0,${(0.18 * (1 - face)).toFixed(3)})`;
        ctx.fillRect(0, -h / 2, w / 2, h);
      } else {
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }
    L.cb.filter = L.cf.filter = "none"; L.cb.globalAlpha = L.cf.globalAlpha = 1;
  },
});
