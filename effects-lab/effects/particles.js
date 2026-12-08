// Particles: a shaft of warm light cuts through the studio and the air fills with dust in three depths:
// fine motes behind him, brighter specks around him, and big defocused bokeh discs drifting past the lens.
FX.def("particles", {
  name: "Particles", cat: "decor",
  desc: "A warm shaft of light falls through the studio and the air fills with drifting dust in three depths: fine motes behind them, glinting specks around them and soft bokeh discs passing the lens.",
  use: "Atmosphere and pause beats: reveals, calm statements, product moments; whenever the shot should feel expensive and still.",
  needs: ["cut"],
  params: { density: 1 },   // dust amount multiplier (0.5 = half as many motes, 2 = twice as many)
  pre: 0.02, post: 0.12,
  sfx: [["pv-glow", 0.0, -18], ["pv-shimmer", 0.06, -20, 0.3], ["pv-pad", 0.1, -24], ["pv-shimmer", 0.6, -26, -0.4]],
  setup(L) {
    const dn = Math.max(0, +this.params.density || 0);
    const mk = (n, seed, f) => { const r = rng(seed); return [...Array(Math.round(n * dn))].map(() => f(r)); };
    // most of the dust sits in the light shaft (that's where you see it); the rest anywhere
    const S = [60, -260], Tt = [780, 1800], al = Math.hypot(Tt[0] - S[0], Tt[1] - S[1]), ux = (Tt[0] - S[0]) / al, uy = (Tt[1] - S[1]) / al;
    const place = (r) => { if (r() < 0.65) { const a = 500 + r() * 1700, w = 46 + a * 0.1, q = (r() + r() + r() - 1.5) * w * 1.2;
      return [S[0] + ux * a - uy * q, S[1] + uy * a + ux * q]; } return [r() * 1080, 380 + r() * 1300]; };
    const far = mk(170, 11, r => { const [x, y] = place(r); return { x, y, s: 0.9 + r() * 1.8, a: 0.45 + r() * 0.55, vx: 6 + r() * 14, vy: -8 - r() * 18, ph: r() * 6.28, w: 0.8 + r() * 1.6 }; });
    const mid = mk(56, 23, r => { const [x, y] = place(r); return { x, y, s: 2.2 + r() * 2.6, a: 0.5 + r() * 0.5, vx: 14 + r() * 24, vy: -14 - r() * 26, ph: r() * 6.28, w: 0.6 + r() * 1.2 }; });
    const near = mk(6, 47, r => { const [x, y] = place(r); return { x, y, s: 50 + r() * 56, a: 0.12 + r() * 0.1, vx: 40 + r() * 50, vy: -20 - r() * 30, ph: r() * 6.28, w: 0.4 + r() * 0.6 }; });
    return { far, mid, near };
  },
  frame(k, L, s) {
    L.cut(true);
    const e = k.env(0.28, 0.22, oCubic, iCubic);
    const t = k.lt + 0.6;                                   // particles are already in the air when the light finds them
    // beam: from high camera-left, falling across him toward the floor at right
    const S = [60, -260], Tt = [780, 1800];
    const ax = Tt[0] - S[0], ay = Tt[1] - S[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al;
    const beamAt = (x, y) => { const px = x - S[0], py = y - S[1], along = px * ux + py * uy, perp = Math.abs(px * -uy + py * ux);
      const w = 46 + along * 0.1; return Math.exp(-((perp / w) ** 2)) * clamp(along / 300); };
    const drawBeam = (c, alpha) => {
      const L0 = 2300, w0 = 40, w1 = 46 + L0 * 0.1;
      c.save(); c.filter = "blur(34px)"; c.globalCompositeOperation = "screen";
      const g = c.createLinearGradient(S[0], S[1], S[0] + ux * L0, S[1] + uy * L0);
      g.addColorStop(0, `rgba(255,238,214,${(0.42 * alpha).toFixed(3)})`);
      g.addColorStop(0.3, `rgba(255,234,208,${(0.22 * alpha).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(255,232,204,${(0.08 * alpha).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,228,200,0)");
      c.fillStyle = g; c.beginPath();
      c.moveTo(S[0] - uy * w0, S[1] + ux * w0); c.lineTo(S[0] + ux * L0 - uy * w1, S[1] + uy * L0 + ux * w1);
      c.lineTo(S[0] + ux * L0 + uy * w1, S[1] + uy * L0 - ux * w1); c.lineTo(S[0] + uy * w0, S[1] - ux * w0); c.closePath(); c.fill();
      c.restore();
    };
    const cb = L.cb, cf = L.cf;
    if (e > 0.002) {
      // wall glow + pool of light on the floor
      cb.save(); cb.globalCompositeOperation = "screen";
      const pg = cb.createRadialGradient(700, 1640, 10, 700, 1640, 380);
      pg.addColorStop(0, `rgba(255,232,204,${(0.13 * e).toFixed(3)})`); pg.addColorStop(1, "rgba(255,232,204,0)");
      cb.fillStyle = pg; cb.fillRect(250, 1200, 900, 720); cb.restore();
      drawBeam(cb, e);
      drawBeam(cf, e * 0.28);                               // a little of the haze sits in front of him too
    }
    const fade = (p) => e * clamp((k.lt + 0.05 - p.ph * 0.02) / 0.25);
    const pos = (p, par) => {
      let x = p.x + p.vx * t * par + Math.sin(t * p.w + p.ph) * 10 * par, y = p.y + p.vy * t * par + Math.cos(t * p.w * 0.8 + p.ph) * 8 * par;
      x = ((x % 1180) + 1180) % 1180 - 50; return [x, y];
    };
    // far motes: behind him, only really visible in the light
    cb.save(); cb.globalCompositeOperation = "screen";
    for (const p of s.far) { const [x, y] = pos(p, 1), b = beamAt(x, y);
      const a = fade(p) * p.a * (0.1 + 0.9 * b) * (0.75 + 0.25 * Math.sin(t * 3 + p.ph * 3));
      if (a < 0.01) continue;
      cb.fillStyle = `rgba(255,240,220,${a.toFixed(3)})`; cb.beginPath(); cb.arc(x, y, p.s, 0, 6.283); cb.fill(); }
    cb.restore();
    // mid specks: in front, soft glow, occasional glint when crossing the beam
    cf.save(); cf.globalCompositeOperation = "screen";
    for (const p of s.mid) { const [x, y] = pos(p, 1.4), b = beamAt(x, y);
      const a = fade(p) * p.a * (0.18 + 0.82 * b);
      if (a < 0.01) continue;
      const r = p.s * 2.4, g = cf.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,244,228,${a.toFixed(3)})`); g.addColorStop(0.35, `rgba(255,236,212,${(a * 0.5).toFixed(3)})`); g.addColorStop(1, "rgba(255,236,212,0)");
      cf.fillStyle = g; cf.fillRect(x - r, y - r, r * 2, r * 2);
      const gl = b * Math.max(0, Math.sin(t * 4.2 + p.ph * 5)) ** 12;   // brief glint
      if (gl > 0.05) { cf.strokeStyle = `rgba(255,246,232,${(gl * a).toFixed(3)})`; cf.lineWidth = 1.2;
        cf.beginPath(); cf.moveTo(x - 22, y); cf.lineTo(x + 22, y); cf.stroke(); }
    }
    // near bokeh: big, defocused, faster (parallax), a slightly brighter rim like real glass
    for (const p of s.near) { const [x, y] = pos(p, 2.2), b = beamAt(x, y);
      const a = fade(p) * p.a * (0.45 + 0.55 * b), r = p.s;
      const g = cf.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,226,190,${(a * 0.7).toFixed(3)})`); g.addColorStop(0.8, `rgba(255,228,196,${(a * 0.9).toFixed(3)})`);
      g.addColorStop(0.92, `rgba(255,232,204,${a.toFixed(3)})`); g.addColorStop(1, "rgba(255,232,204,0)");
      cf.filter = "blur(5px)"; cf.fillStyle = g; cf.beginPath(); cf.arc(x, y, r, 0, 6.283); cf.fill(); cf.filter = "none"; }
    cf.restore();
    // the camera breathes slightly forward, selling the depth
    L.cam({ s: 1 + 0.018 * ioSine(k.p) * e });
  },
});
