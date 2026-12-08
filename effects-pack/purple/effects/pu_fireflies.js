// Fireflies: warm saffron fireflies drift and blink around him in three depth layers while the studio dims to dusk.
FX.def("pu_fireflies", {
  name: "Fireflies", cat: "decor",
  desc: "The studio dims to dusk and warm saffron fireflies drift and blink around him in depth: tiny sharp ones on the backdrop behind, soft bokeh ones floating past the lens, each casting a faint glow on the paper.",
  use: "Dreamy, romantic or 'magic hour' beats, soft intros and outros, or any moment that should feel warm and alive.",
  needs: ["cut"],
  params: { count: 48 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -18], ["pv-pad", 0.04, -22], ["pv-glow", 0.3, -22, -0.3], ["pv-tick2", 0.46, -26, 0.4], ["pv-tick", 0.64, -26, -0.4], ["pv-glow", 0.8, -24, 0.3]],
  setup(L) {
    const mk = (size, stops) => { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
      const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([o, col]) => gr.addColorStop(o, col));
      g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; };
    const fly = mk(128, [[0, "rgba(255,248,228,1)"], [0.07, "rgba(255,236,190,1)"], [0.16, "rgba(255,196,102,.6)"], [0.4, "rgba(255,181,71,.16)"], [1, "rgba(255,181,71,0)"]]);
    const bokeh = mk(128, [[0, "rgba(255,214,150,.5)"], [0.55, "rgba(255,190,96,.36)"], [0.8, "rgba(255,181,71,.16)"], [1, "rgba(255,181,71,0)"]]);
    const pool = mk(128, [[0, "rgba(255,181,71,.22)"], [0.5, "rgba(255,181,71,.07)"], [1, "rgba(255,181,71,0)"]]);
    const r = rng(6262);
    const flies = [];
    for (let i = 0; i < 48; i++) {
      const layer = i < 18 ? 0 : i < 36 ? 1 : 2;      // 0 far, 1 mid (both behind him), 2 near (in front, bokeh)
      let x, y;
      for (let tries = 0; tries < 20; tries++) {
        x = 60 + r() * 960; y = (layer === 2 ? 420 : 380) + r() * 1140;
        const inFace = Math.abs(x - 540) < 150 && y < 640;
        const onBody = layer === 2 && Math.abs(x - 560) < 120 && y < 1150;
        if (!inFace && !onBody) break;
      }
      flies.push({ layer, x, y, ax: 18 + r() * 40, ay: 14 + r() * 30, w1: 1.2 + r() * 1.8, w2: 0.8 + r() * 1.4, p1: r() * 6.28, p2: r() * 6.28,
        rise: 20 + r() * 40, per: 0.55 + r() * 0.5, ph: r(), tin: r() * 0.22, tout: r() * 0.14, sz: [16, 30, 92][layer] * (0.75 + r() * 0.5) });
    }
    const dusk = el("div", "abs", L.IB);
    dusk.style.cssText = "inset:0;width:1080px;height:1920px;background:radial-gradient(110% 70% at 50% 45%, rgba(13,10,28,0) 40%, rgba(13,10,28,.55) 100%);";
    return { fly, bokeh, pool, flies, dusk };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const env = k.env(0.3, 0.22, oCubic, ioCubic);
    L.cut(true);
    // dusk: the studio light drops a little so the glow reads (back to neutral by t1)
    L.video({ filter: `brightness(${(1 - 0.2 * env).toFixed(3)}) saturate(${(1 - 0.08 * env).toFixed(3)})` });
    s.dusk.style.opacity = env.toFixed(3);
    const pos = (f, tt) => [f.x + Math.sin(tt * f.w1 + f.p1) * f.ax + Math.sin(tt * f.w2 * 1.7 + f.p2) * f.ax * 0.35,
      f.y + Math.cos(tt * f.w2 + f.p2) * f.ay - tt * f.rise];
    const draw = (g, f) => {
      const ain = oCubic(clamp((lt - f.tin) / 0.18)), aout = 1 - clamp((lt - (D - 0.2 + f.tout * 0.6)) / 0.12);
      const vis_ = ain * Math.max(0, aout);
      if (vis_ <= 0) return;
      const bp = ((lt / f.per + f.ph) % 1);
      const blink = 0.22 + 0.78 * Math.pow(Math.max(0, Math.sin(bp * Math.PI)), 2.2);
      const a = vis_ * blink;
      const [x, y] = pos(f, lt);
      g.globalCompositeOperation = "lighter";
      if (f.layer === 2) {
        g.globalAlpha = Math.min(1, a * 1.15);
        g.drawImage(s.bokeh, x - f.sz / 2, y - f.sz / 2, f.sz, f.sz);
      } else {
        // light pool on the paper behind (mid layer only)
        if (f.layer === 1) { g.globalAlpha = a * 0.8; const ps = f.sz * 7; g.drawImage(s.pool, x - ps / 2, y - ps / 2 + 10, ps, ps); }
        // faint trail
        for (let j = 3; j >= 1; j--) { const [tx, ty] = pos(f, lt - j * 0.035); const ts = f.sz * (1 - j * 0.18);
          g.globalAlpha = a * 0.16 * (4 - j) / 3; g.drawImage(s.fly, tx - ts, ty - ts, ts * 2, ts * 2); }
        g.globalAlpha = a; const S = f.sz * 2 * (0.9 + 0.2 * blink);
        g.drawImage(s.fly, x - S / 2, y - S / 2, S, S);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    };
    for (const f of s.flies) draw(f.layer === 2 ? L.cf : L.cb, f);
  },
});
