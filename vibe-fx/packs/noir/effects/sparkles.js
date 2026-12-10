// Sparkles: fine four-point specular glints catch on his sunglasses and wallet chain, like light on jewellery in a product film.
FX.def("sparkles", {
  name: "Sparkles", cat: "decor",
  desc: "Crisp four-point specular glints flare and rotate on the corners of their sunglasses and along the silver wallet chain, with a few tiny twinkles drifting around them: light catching jewellery, not glitter.",
  use: "Fashion details, 'clean' or 'fresh' moments, product close-ups: whenever something should look polished.",
  needs: ["head"],
  pre: 0.02, post: 0.08,
  sfx: [["pv-shimmer", 0.02, -16, 0.2], ["pv-glass", 0.16, -22, 0.4], ["pv-tick2", 0.36, -24, -0.2], ["pv-glass", 0.5, -22, 0.4], ["pv-shimmer", 0.66, -21, -0.1], ["pv-glass", 0.84, -23, 0.2]],
  setup(L) {
    // tiny ambient twinkles (fixed offsets, deterministic)
    const r = rng(777), tw = [];
    for (let i = 0; i < 9; i++) tw.push({ head: true, dx: (i % 2 ? 1 : -1) * (120 + r() * 170), dy: (r() - 0.5) * 300, s: 9 + r() * 12, ph: r(), sp: 1.6 + r() * 1.4 });
    for (let i = 0; i < 6; i++) tw.push({ head: false, dx: 600 + r() * 180, dy: 1210 + r() * 150, s: 8 + r() * 10, ph: r(), sp: 1.8 + r() * 1.4 });
    return { tw };
  },
  frame(k, L, s) {
    const c = L.cf;
    const [hx, ht] = k.head;
    const dxb = hx - 554;     // chain follows the body sway
    const env = k.env(0.06, 0.16, oCubic, iCubic);
    // glint: [x, y, size, start, life]
    const G = [
      [hx + 52, ht + 92, 170, 0.03, 0.46],
      [702 + dxb, 1334, 78, 0.15, 0.34],
      [654 + dxb, 1262, 52, 0.25, 0.3],
      [hx - 74, ht + 98, 96, 0.34, 0.38],
      [736 + dxb, 1318, 60, 0.48, 0.32],
      [hx - 6, ht + 106, 64, 0.6, 0.32],
      [680 + dxb, 1312, 104, 0.68, 0.34],
      [hx + 50, ht + 94, 84, 0.82, 0.3],
      [hx - 70, ht + 100, 64, 0.88, 0.28],
    ];
    c.save();
    c.globalCompositeOperation = "lighter";
    const star = (x, y, size, amp, rot) => {
      if (amp <= 0.002) return;
      const Lg = size * amp, w = Math.max(1.2, size * 0.028) * (0.6 + 0.4 * amp);
      c.save(); c.translate(x, y); c.rotate(rot);
      // bloom
      let g = c.createRadialGradient(0, 0, 0, 0, 0, Lg * 0.42);
      g.addColorStop(0, `rgba(255,246,232,${(0.55 * amp).toFixed(3)})`); g.addColorStop(0.35, `rgba(255,226,196,${(0.16 * amp).toFixed(3)})`); g.addColorStop(1, "rgba(255,220,190,0)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, Lg * 0.42, 0, Math.PI * 2); c.fill();
      // long cross spikes + short diagonals, tapered
      g = c.createRadialGradient(0, 0, 0, 0, 0, Lg);
      g.addColorStop(0, "rgba(255,252,246,1)"); g.addColorStop(0.18, "rgba(255,244,228,.85)"); g.addColorStop(0.55, "rgba(255,232,206,.25)"); g.addColorStop(1, "rgba(255,230,200,0)");
      c.fillStyle = g;
      const spike = (len, ww) => { c.beginPath(); c.moveTo(-len, 0); c.quadraticCurveTo(0, -ww, len, 0); c.quadraticCurveTo(0, ww, -len, 0); c.fill(); };
      spike(Lg, w * 2); c.rotate(Math.PI / 2); spike(Lg * 0.78, w * 2);
      c.rotate(Math.PI / 4); spike(Lg * 0.3, w * 1.1); c.rotate(Math.PI / 2); spike(Lg * 0.3, w * 1.1);
      // hot core
      c.fillStyle = `rgba(255,255,255,${(0.95 * amp).toFixed(3)})`; c.beginPath(); c.arc(0, 0, Math.max(1.5, size * 0.035), 0, Math.PI * 2); c.fill();
      c.restore();
    };
    for (const [x, y, size, st, life] of G) {
      const p = (k.lt - st) / life;
      if (p <= 0 || p >= 1) continue;
      const amp = (p < 0.28 ? oExpo(p / 0.28) : 1 - ioSine((p - 0.28) / 0.72)) * env;
      star(x, y, size, amp, (-12 + 38 * oCubic(p)) * Math.PI / 180);
    }
    // ambient twinkles
    for (const t of s.tw) {
      const ph = (k.lt * t.sp + t.ph) % 1;
      const a = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 6) * env * clamp((k.lt - 0.1) / 0.2);
      const x = t.head ? hx + t.dx : t.dx + dxb, y = t.head ? ht + 100 + t.dy : t.dy;
      star(x, y, t.s * 2.4, a * 0.8, 0);
    }
    c.restore();
  },
});
