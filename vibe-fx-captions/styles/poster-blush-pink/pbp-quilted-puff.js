// Quilted Puff: words are sewn like a puffer jacket: mint nylon letters quilted into diamond
// pillows with cream top-stitching, each one puffing up as it is said.
VFX.style({
  id: "pbp-quilted-puff", name: "Quilted Puff", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Titan One", "Inter"],
  desc: "Each word puffs up as a quilted puffer-jacket letter in mint or lilac nylon, with diamond-stitched pillows, cream top-stitching and a soft satin sheen.",
  use: "Fashion, streetwear and cosy winter content; anything that should feel soft and padded.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Titan One", 400);
    const lay = P.cache(`qp-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 990, maxH: 860, max: 240, min: 60, lh: 0.92, gap: 0.16, top: 600, valign: "middle", scale: w => w.emph ? 1.1 : 1 }));
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= 0) return;
      const cell = Math.max(26, w.size * 0.24);
      const base = w.emph ? [196, 170, 246] : [150, 228, 198];
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.14));
      const key = `qp|${w.txt}|${w.size}|${w.emph}`;
      const diamond = (x, y) => { const u = (x + y) / cell, v = (x - y) / cell; const fu = Math.abs(u - Math.round(u)), fv = Math.abs(v - Math.round(v)); return Math.min(fu, fv); };
      const alb = P.albedo(key, mk, (g, W, H) => {
        g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, W, H);
        g.strokeStyle = "rgba(255,250,236,0.95)"; g.lineWidth = Math.max(1.5, w.size * 0.012); g.setLineDash([w.size * 0.035, w.size * 0.025]);
        for (let k = -H; k < W + H; k += cell) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - H, H); g.stroke(); g.beginPath(); g.moveTo(k, H); g.lineTo(k - H, 0); g.stroke(); }
        // shift by half a cell so the stitch sits in the groove
      });
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.06), depth: w.size * 0.2, profile: "pillow", albedo: alb,
        hmod: (x, y, h) => h * (0.62 + 0.38 * Math.sqrt(U.clamp(diamond(x - mk.ox * 0, y) * 2.2))),
        amb: 0.46, dif: 0.66, spec: 0.35, shin: 18, spec2: 0.3, shin2: 5, rim: base.map(v => v * 0.45), rimK: 0.8 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.06), "rgb(90,30,60)");
      const sp = U.spring(t, 12, 0.4), sc = 0.6 + 0.4 * sp;
      c.save(); c.globalAlpha = out * 0.35 * U.clamp(t * 4);
      P.blit(c, sh, w.x + 6, w.y + w.size * 0.1, sc, 0, w.width / 2, -w.size * 0.35);
      c.globalAlpha = out * U.clamp(t * 6);
      P.blit(c, lit, w.x, w.y, sc, 0, w.width / 2, -w.size * 0.35, sc * (1 + (1 - sp) * 0.15));
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "100% DOWN-FILLED LETTERS", 70, lay.top - 22, 20, C.ink, "left", 4);
    P.meta(c, "MACHINE WASH COLD", 1010, lay.top - 22, 20, C.ink, "right", 4);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
