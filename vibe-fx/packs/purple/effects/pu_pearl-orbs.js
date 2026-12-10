// Pearl Orbs: two tilted rings of iridescent pearls spin up around him, passing behind his body and in front of it; one golden pearl.
FX.def("pu_pearl-orbs", {
  name: "Pearl Orbs", cat: "decor",
  desc: "Two tilted rings of glossy, iridescent pearls spin up around him, sliding behind his body and sweeping past in front with depth, soft violet shadows and one golden pearl, then spiral away.",
  use: "Luxury, jewellery and 'elevated' moments, or to make a plain stand-up shot feel precious.",
  needs: ["cut", "head"],
  params: { count: 16 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -16], ["pv-whoosh", 0.04, -20, -0.4], ["pv-glass", 0.3, -21, 0.4], ["pv-chime", 0.5, -20, -0.2], ["pv-reverse", 0.95, -20]],
  setup(L) { return {}; },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, [hx] = k.head;
    const ex = k.out(0.22, iCubic);
    const rings = [
      { y: 790, a: 370, b: 84, tilt: -9, n: 8, w: 1.9, ph: 0.3, rr: 38 },
      { y: 1190, a: 340, b: 72, tilt: 11, n: 7, w: -2.2, ph: 1.4, rr: 33 },
    ];
    const items = [];
    rings.forEach((R, ri) => {
      const grow = spring(lt - 0.02 - ri * 0.07, 0.68, 11);
      const sc = (0.55 + 0.45 * grow) * (1 + 0.5 * ex);
      const spin = R.w * lt + Math.sign(R.w) * 2.6 * (1 - oExpo(clamp((lt - ri * 0.07) / 0.6))) + Math.sign(R.w) * 2.2 * iCubic(ex);
      const tr = Math.PI / 180 * R.tilt, ct = Math.cos(tr), st = Math.sin(tr);
      const cx = hx + 4, cy = R.y;
      const proj = (th) => { const lx = R.a * sc * Math.cos(th), ly = R.b * sc * Math.sin(th);
        return [cx + lx * ct - ly * st, cy + lx * st + ly * ct, Math.sin(th)]; };
      // orbit hairline: back half behind him, front half in front
      const ha = clamp(grow * 1.2) * (1 - ex) * 0.85;
      if (ha > 0.01) for (const [ctx, a0, a1] of [[L.cb, Math.PI, 2 * Math.PI], [L.cf, 0, Math.PI]]) {
        ctx.save(); ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const p = proj(lerp(a0, a1, i / 60)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.strokeStyle = `rgba(245,241,250,${(0.22 * ha).toFixed(3)})`; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
      }
      for (let i = 0; i < R.n; i++) {
        const born = clamp((lt - 0.03 - ri * 0.06 - i * 0.022) / 0.3);
        if (born <= 0) continue;
        const th = R.ph + (i / R.n) * Math.PI * 2 + spin;
        const [x, y, z] = proj(th);
        const size = R.rr * (p => (0.84 + 0.18 * ((i * 37) % 5) / 4))() * (ri === 0 && i === 3 ? 1.12 : 1) * (1 + 0.28 * z) * oBack(born, 2.2) * (1 - 0.6 * ex);
        items.push({ x, y, z, r: size, gold: ri === 0 && i === 3, a: clamp(born * 3) * (1 - ex), th, proj, w: R.w, sc });
      }
    });
    items.sort((p, q) => p.z - q.z);
    for (const p of items) {
      const c = p.z > 0 ? L.cf : L.cb;
      if (p.r < 0.5 || p.a < 0.01) continue;
      c.save(); c.globalAlpha = p.a;
      // light trail along the orbit
      c.beginPath();
      for (let j = 0; j <= 14; j++) { const q = p.proj(p.th - Math.sign(p.w) * 0.34 * j / 14); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
      const t0 = p.proj(p.th - Math.sign(p.w) * 0.34);
      const lg = c.createLinearGradient(p.x, p.y, t0[0], t0[1]);
      lg.addColorStop(0, p.gold ? "rgba(255,200,120,.16)" : "rgba(245,241,250,.13)"); lg.addColorStop(1, "rgba(245,241,250,0)");
      c.strokeStyle = lg; c.lineWidth = p.r * 1.3; c.lineCap = "round"; c.stroke();
      pearl(c, p.x, p.y, p.r, p.gold, p.z);
      c.restore();
    }
    function pearl(c, x, y, r, gold, z) {
      c.save();
      c.shadowColor = "rgba(8,4,28,.55)"; c.shadowBlur = r * 1.2; c.shadowOffsetY = r * 0.6; c.shadowOffsetX = r * 0.15;
      const g = c.createRadialGradient(x - 0.3 * r, y - 0.36 * r, r * 0.02, x - 0.05 * r, y - 0.05 * r, r * 1.08);
      const st = gold ? ["#FFF0CF", "#FFDFA0", "#F7B656", "#D48A2C", "#8A4E1C", "#4E2C12"]
                      : ["#F4F0F8", "#EEE9F3", "#DCD4E8", "#B2A5D6", "#6A59B8", "#3A2F80"];
      [0, 0.14, 0.45, 0.72, 0.9, 1].forEach((o, i) => g.addColorStop(o, st[i]));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
      // orient: a faint rose / peach overtone band
      const ov = c.createLinearGradient(x - r, y - r * 0.2, x + r, y + r * 0.6);
      ov.addColorStop(0, "rgba(255,220,240,0)"); ov.addColorStop(0.45, gold ? "rgba(255,245,215,.28)" : "rgba(255,214,232,.26)");
      ov.addColorStop(0.62, gold ? "rgba(255,210,150,.12)" : "rgba(214,226,255,.16)"); ov.addColorStop(1, "rgba(255,220,240,0)");
      c.fillStyle = ov; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      // floor bounce: a soft pearl crescent at the bottom
      const bo = c.createRadialGradient(x + 0.1 * r, y + 1.25 * r, r * 0.2, x + 0.1 * r, y + 1.25 * r, r * 0.75);
      bo.addColorStop(0, gold ? "rgba(255,230,180,.55)" : "rgba(235,228,255,.55)"); bo.addColorStop(1, "rgba(235,228,255,0)");
      c.fillStyle = bo; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();
      // speculars: a crisp window glint and a broad soft sheen
      const sh = c.createRadialGradient(x - 0.32 * r, y - 0.38 * r, 0, x - 0.32 * r, y - 0.38 * r, r * 0.55);
      sh.addColorStop(0, "rgba(255,255,255,.55)"); sh.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = sh; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,255,255,.98)";
      c.save(); c.translate(x - 0.36 * r, y - 0.44 * r); c.rotate(-0.55);
      c.beginPath(); c.ellipse(0, 0, r * 0.26, r * 0.13, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(r * 0.05, r * 0.02, r * 0.4, r * 0.22, 0, 0, Math.PI * 2); c.fill(); c.restore();
      c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x + 0.3 * r, y + 0.5 * r, r * 0.06, 0, Math.PI * 2); c.fill();
      if (z < 0) { c.fillStyle = `rgba(22,16,52,${(-z * 0.22).toFixed(3)})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  },
});
