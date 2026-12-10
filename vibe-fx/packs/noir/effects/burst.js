// Burst: a graphic starburst detonates from his open palm: streaking rays, a shock ring, flying chips, then an echo pulse.
FX.def("burst", {
  name: "Burst", cat: "decor",
  desc: "A crisp graphic starburst detonates from their open palm: ivory rays streak outward with ember sparks, a shock ring expands, chips tumble away and a smaller echo pulse follows.",
  use: "Punctuation for a reveal, a 'boom' line or a big number: anywhere a beat needs an impact.",
  needs: ["head"],
  params: { x: 450, y: 770 },   // burst origin in frame px (1080x1920), e.g. on the open palm
  pre: 0.02, post: 0.08,
  sfx: [["pv-thump", 0.04, -11], ["pv-shimmer", 0.06, -18], ["pv-pop3", 0.55, -17], ["pv-glow", 0.56, -24]],
  setup(L) {
    const r = rng(9137);
    const rays = [...Array(36)].map((_, i) => ({ a: i / 36 * Math.PI * 2 + (r() - 0.5) * 0.12, R: (i % 2 ? 300 : 520) + r() * 320, w: (i % 2 ? 1.6 : 2.6) + r() * 2,
      del: r() * 0.05, ember: i % 12 === 3, long: r() }));
    const chips = [...Array(22)].map((_, i) => ({ a: r() * Math.PI * 2, R: 220 + r() * 380, kind: i % 3, s: 6 + r() * 8, spin: (r() - 0.5) * 10,
      del: 0.02 + r() * 0.06, ember: i === 5 || i === 16 }));
    const echo = [...Array(20)].map((_, i) => ({ a: (i + 0.5) / 20 * Math.PI * 2, R: 200 + r() * 140 }));
    return { rays, chips, echo, ox: +this.params.x, oy: +this.params.y };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d; let g = L.cb;
    L.cut(true);
    const ox = s.ox, oy = s.oy;
    const fade = 1 - k.out(0.2, iCubic);
    // tiny camera kick on impact
    const kick = Math.exp(-9 * Math.max(0, lt - 0.04)) * Math.sin(Math.max(0, lt - 0.04) * 30) * (lt > 0.04 ? 1 : 0);
    L.cam({ s: 1 + 0.012 * kick, ox, oy });
    g.save();
    g.lineCap = "round";
    // flash core (in front, at the palm)
    g.restore(); g = L.cf; g.save();
    const fl = clamp((lt - 0.03) / 0.04) * Math.exp(-8 * Math.max(0, lt - 0.07));
    if (fl > 0.01) {
      const rg = g.createRadialGradient(ox, oy, 0, ox, oy, 260);
      rg.addColorStop(0, `rgba(255,250,240,${(0.85 * fl).toFixed(3)})`); rg.addColorStop(0.25, `rgba(255,220,190,${(0.35 * fl).toFixed(3)})`); rg.addColorStop(1, "rgba(255,200,160,0)");
      g.globalCompositeOperation = "screen"; g.fillStyle = rg; g.fillRect(ox - 260, oy - 260, 520, 520); g.globalCompositeOperation = "source-over";
    }
    g.restore(); g = L.cb; g.save(); g.lineCap = "round";
    // shock ring
    const rp = clamp((lt - 0.04) / 0.55);
    if (rp > 0 && rp < 1) {
      g.strokeStyle = `rgba(242,237,227,${(0.75 * (1 - rp) * fade).toFixed(3)})`; g.lineWidth = lerp(5, 0.6, rp);
      g.beginPath(); g.arc(ox, oy, 40 + 420 * oExpo(rp), 0, Math.PI * 2); g.stroke();
      g.strokeStyle = `rgba(242,237,227,${(0.25 * (1 - rp) * fade).toFixed(3)})`; g.lineWidth = 1;
      g.beginPath(); g.arc(ox, oy, 30 + 300 * oExpo(clamp(rp * 1.2)), 0, Math.PI * 2); g.stroke();
    }
    // rays: head shoots out, tail chases it so each ray is a travelling streak
    for (const ry of s.rays) {
      const t = lt - 0.04 - ry.del; if (t <= 0) continue;
      const ph = oExpo(clamp(t / 0.42)), pt = oQuint(clamp((t - 0.06) / 0.5));
      const rh = 30 + ry.R * ph, rt = 30 + ry.R * pt * (0.92 + 0.08 * ry.long);
      if (rh - rt < 1) continue;
      const ca = Math.cos(ry.a), sa = Math.sin(ry.a);
      // keep the HUD clear: upward rays stop short of the title band
      if (sa < -0.05) { const lim = (oy - 390) / -sa; if (rt >= lim) continue; }
      const a = clamp(1.2 - pt) * fade;
      g.strokeStyle = ry.ember ? `rgba(255,90,31,${a.toFixed(3)})` : `rgba(242,237,227,${(0.92 * a).toFixed(3)})`;
      g.lineWidth = ry.w * (ry.ember ? 1.5 : 1) * (1 - 0.5 * pt);
      const rh2 = sa < -0.05 ? Math.min(rh, (oy - 390) / -sa) : rh;
      g.beginPath(); g.moveTo(ox + ca * rt, oy + sa * rt); g.lineTo(ox + ca * rh2, oy + sa * rh2); g.stroke();
    }
    // chips: dots, diamonds and plus marks tumbling outward with drag
    for (const c of s.chips) {
      const t = lt - 0.04 - c.del; if (t <= 0) continue;
      const p = oExpo(clamp(t / 0.7)), rr = 50 + c.R * p + 60 * t;   // burst, then a slow drift
      const x = ox + Math.cos(c.a) * rr, y = oy + Math.sin(c.a) * rr + 40 * t * t;   // a little gravity
      const a = clamp(Math.min(t / 0.05, (1.12 - t) / 0.3)) * fade * clamp((y - 370) / 50);
      if (a <= 0) continue;
      g.save(); g.translate(x, y); g.rotate(c.spin * t);
      g.fillStyle = c.ember ? `rgba(255,90,31,${a.toFixed(3)})` : `rgba(242,237,227,${(0.9 * a).toFixed(3)})`;
      g.strokeStyle = g.fillStyle; g.lineWidth = 2;
      const z = c.s * (1 - 0.3 * p);
      if (c.kind === 0) { g.beginPath(); g.arc(0, 0, z * 0.45, 0, Math.PI * 2); g.fill(); }
      else if (c.kind === 1) { g.beginPath(); g.moveTo(0, -z); g.lineTo(z * 0.55, 0); g.lineTo(0, z); g.lineTo(-z * 0.55, 0); g.closePath(); g.fill(); }
      else { g.beginPath(); g.moveTo(-z, 0); g.lineTo(z, 0); g.moveTo(0, -z); g.lineTo(0, z); g.stroke(); }
      g.restore();
    }
    // echo pulse
    const ep = clamp((lt - 0.53) / 0.45);
    if (ep > 0 && ep < 1) {
      g.strokeStyle = `rgba(242,237,227,${(0.55 * (1 - ep) * fade).toFixed(3)})`; g.lineWidth = 1.5;
      g.beginPath(); g.arc(ox, oy, 20 + 260 * oExpo(ep), 0, Math.PI * 2); g.stroke();
      for (const e of s.echo) {
        const h = 24 + e.R * oExpo(ep), tl = 24 + e.R * oQuint(clamp((ep - 0.12) / 0.88));
        g.strokeStyle = `rgba(242,237,227,${(0.8 * (1 - ep) * fade).toFixed(3)})`; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(ox + Math.cos(e.a) * tl, oy + Math.sin(e.a) * tl); g.lineTo(ox + Math.cos(e.a) * h, oy + Math.sin(e.a) * h); g.stroke();
      }
    }
    // the starburst glyph (in front): a 14-point star springs open at the palm, turns, then collapses into the echo pulse
    g.restore(); g = L.cf; g.save();
    const col = iCubic(clamp((lt - 0.42) / 0.13));
    const sp = spring(lt - 0.05, 0.5, 16) * (1 - col);
    const ga = clamp((lt - 0.05) / 0.06) * (1 - col);
    if (ga > 0.01 && sp > 0.01) {
      const star = (P, Ro, Ri, rot) => { g.beginPath();
        for (let i = 0; i < P * 2; i++) { const rr = i % 2 ? Ri : Ro, a = rot + i * Math.PI / P; i ? g.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr) : g.moveTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr); }
        g.closePath(); };
      g.lineJoin = "miter";
      star(14, 128 * sp, 78 * sp, lt * 0.8); g.strokeStyle = `rgba(242,237,227,${(0.95 * ga).toFixed(3)})`; g.lineWidth = 2.2; g.stroke();
      star(14, 92 * sp, 64 * sp, -lt * 0.5 + 0.11); g.strokeStyle = `rgba(242,237,227,${(0.4 * ga).toFixed(3)})`; g.lineWidth = 1.2; g.stroke();
    }
    const da = Math.min(clamp((lt - 0.05) / 0.06), 1 - clamp((lt - 0.56) / 0.1));
    if (da > 0.01) { const dr = 7 * (1 + 0.5 * Math.sin(clamp((lt - 0.5) / 0.12) * Math.PI));
      g.fillStyle = `rgba(255,90,31,${da.toFixed(3)})`; g.beginPath(); g.arc(ox, oy, dr, 0, Math.PI * 2); g.fill(); }
    g.restore();
  },
});
