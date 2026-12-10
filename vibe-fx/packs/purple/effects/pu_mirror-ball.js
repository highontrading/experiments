// Mirror Ball: a faceted mirror ball drops in on a chain, the studio dims, and its light spots sweep over the backdrop, the floor and him.
FX.def("pu_mirror-ball", {
  name: "Mirror Ball", cat: "decor",
  desc: "The studio lights drop as a hand-built faceted mirror ball lowers in on a chain and spins, throwing pearl and lilac light spots that sweep across the violet backdrop, the floor and him.",
  use: "Party, launch, celebration or 'let's go' beats; any moment that should suddenly feel like a night out.",
  needs: [],
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -17, 0.4], ["pv-thump", 0.24, -15, 0.3], ["pv-shimmer", 0.28, -17, 0], ["pv-glass", 0.5, -21, 0.4], ["pv-shimmer", 0.72, -22, -0.3], ["pv-reverse", 0.98, -21, 0.3]],
  setup(L) {
    const r = rng(606), spots = [];
    for (let i = 0; i < 170; i++) spots.push({ lon: r() * Math.PI * 2, lat: (r() - 0.5) * 1.9, s: 0.45 + Math.pow(r(), 2) * 1.1, lil: r() < 0.3, f: r() });
    return { spots };
  },
  frame(k, L, s) {
    const ex = k.out(0.24, iCubic);
    // ball position: spring drop on its chain, lifts out on exit
    const drop = spring(k.lt - 0.02, 0.62, 13);
    const BX = 846, BY = lerp(-170, 492, drop) - ex * 720, R = 114;
    const lights = clamp((k.lt - 0.14) / 0.22) * (1 - ex);
    const dim = oCubic(clamp(k.lt / 0.25)) * (1 - ex);
    L.video({ filter: `brightness(${(1 - 0.4 * dim).toFixed(3)}) saturate(${(1 + 0.2 * dim).toFixed(3)}) contrast(${(1 + 0.08 * dim).toFixed(3)})` });
    const phi = k.lt * 2.4;   // spin
    const c = L.cf;
    c.save();
    // lilac club wash so the dimmed room (and his tee) take on the light's colour
    if (dim > 0.002) { c.fillStyle = `rgba(110,91,214,${(0.16 * dim).toFixed(3)})`; c.fillRect(0, 0, 1080, 1920); }
    // ---- light spots + haze beams
    if (lights > 0.002) {
      c.globalCompositeOperation = "lighter";
      for (const p of s.spots) {
        const a = p.lon + phi, cz = Math.cos(a);
        if (cz < 0.05) continue;
        const edge = clamp((cz - 0.05) / 0.35);
        let x = 540 + 980 * Math.sin(a) * Math.cos(p.lat), y = 960 + 980 * Math.sin(p.lat);
        const onFloor = y > 1500;
        if (onFloor) y = 1500 + (y - 1500) * 0.55;
        if (y < 40 || y > 1990 || x < -60 || x > 1140) continue;
        const rad = 13 * p.s * (onFloor ? 1.3 : 1);
        const v = 2.4 * 980 * cz * Math.cos(p.lat);         // horizontal speed px/s -> motion streak
        const st = clamp(v / 2600, 0, 0.6);
        const twk = 0.75 + 0.25 * Math.sin(k.lt * 21 + p.f * 40);
        const al = lights * edge * twk * (0.55 + 0.45 * p.s / 1.5);
        c.save();
        c.translate(x, y); c.scale(1 + st, onFloor ? 0.42 : 1);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rad);
        const col = p.lil ? "205,190,255" : "250,247,255";
        g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(0.32, `rgba(${col},${0.85 * al})`); g.addColorStop(0.5, `rgba(${col},${0.25 * al})`); g.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, rad, 0, 7); c.fill();
        c.restore();
      }
      // a few faint haze beams from the ball
      c.filter = "blur(6px)";
      s.spots.slice(0, 14).forEach(p => {
        const a = p.lon + phi, cz = Math.cos(a); if (cz < 0.3 || p.s < 1.0) return;
        const x = 540 + 980 * Math.sin(a) * Math.cos(p.lat), y = 960 + 980 * Math.sin(p.lat);
        const G = c.createLinearGradient(BX, BY, x, y);
        G.addColorStop(0, `rgba(230,222,255,${0.16 * lights * cz})`); G.addColorStop(1, "rgba(230,222,255,0)");
        c.fillStyle = G; c.beginPath(); c.moveTo(BX - 6, BY); c.lineTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(BX + 6, BY); c.closePath(); c.fill();
      });
      c.filter = "none";
      c.globalCompositeOperation = "source-over";
    }
    // ---- chain
    if (BY > -R - 20) {
      c.strokeStyle = "rgba(220,211,240,.7)"; c.lineWidth = 2;
      c.setLineDash([7, 4]); c.beginPath(); c.moveTo(BX, -10); c.lineTo(BX, BY - R + 2); c.stroke(); c.setLineDash([]);
      // ---- the ball
      { const H = c.createRadialGradient(BX, BY, R * 0.8, BX, BY, R * 2.4);
        H.addColorStop(0, `rgba(205,190,255,${0.22 * lights})`); H.addColorStop(1, "rgba(205,190,255,0)");
        c.fillStyle = H; c.beginPath(); c.arc(BX, BY, R * 2.4, 0, 7); c.fill(); }
      c.save();
      c.shadowColor = "rgba(8,4,28,.6)"; c.shadowBlur = 50; c.shadowOffsetY = 24;
      c.fillStyle = "#120D2A"; c.beginPath(); c.arc(BX, BY, R, 0, 7); c.fill();
      c.restore();
      c.save(); c.beginPath(); c.arc(BX, BY, R, 0, 7); c.clip();
      const NB = 15, NL = 30, rr = rng(77);
      const tile = [];
      for (let i = 0; i < NB; i++) for (let j = 0; j < NL; j++) tile.push(rr());
      for (let i = 0; i < NB; i++) {
        const la0 = -Math.PI / 2 + Math.PI * i / NB, la1 = -Math.PI / 2 + Math.PI * (i + 1) / NB;
        for (let j = 0; j < NL; j++) {
          const lo0 = phi * 0.9 + Math.PI * 2 * j / NL, lo1 = lo0 + Math.PI * 2 / NL;
          const mid = (lo0 + lo1) / 2, cz = Math.cos(mid) * Math.cos((la0 + la1) / 2);
          if (cz <= 0) continue;
          const pr = (la, lo) => [BX + R * Math.cos(la) * Math.sin(lo), BY + R * Math.sin(la)];
          const inset = 0.07;
          const lA = lerp(la0, la1, inset), lB = lerp(la0, la1, 1 - inset), oA = lerp(lo0, lo1, inset), oB = lerp(lo0, lo1, 1 - inset);
          const q = [pr(lA, oA), pr(lA, oB), pr(lB, oB), pr(lB, oA)];
          const t = tile[i * NL + j];
          // lighting: key from upper-left + random mirror reflections of the room
          const nx = Math.cos((la0 + la1) / 2) * Math.sin(mid), ny = Math.sin((la0 + la1) / 2);
          const key = clamp(-0.55 * nx - 0.6 * ny + 0.55 * cz);
          const flick = Math.pow(clamp(Math.sin(k.lt * 9 + t * 50) * 0.5 + 0.5), 6);
          let col;
          const m = clamp(key * 0.8 + t * 0.5 - 0.15);
          if (t > 0.94 || flick > 0.9) col = `rgba(252,250,255,1)`;
          else if (t > 0.82) col = `rgb(${Math.round(lerp(150, 236, m))},${Math.round(lerp(136, 228, m))},${Math.round(lerp(220, 255, m))})`;
          else col = `rgb(${Math.round(lerp(22, 120, m))},${Math.round(lerp(16, 100, m))},${Math.round(lerp(52, 210, m))})`;
          c.fillStyle = col; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let m = 1; m < 4; m++) c.lineTo(q[m][0], q[m][1]); c.closePath(); c.fill();
        }
      }
      // spherical shading + rim
      let g = c.createRadialGradient(BX - R * 0.35, BY - R * 0.4, R * 0.1, BX, BY, R * 1.05);
      g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(0.55, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(8,4,28,.6)");
      c.fillStyle = g; c.fillRect(BX - R, BY - R, R * 2, R * 2);
      c.restore();
      c.strokeStyle = "rgba(245,241,250,.25)"; c.lineWidth = 1.5; c.beginPath(); c.arc(BX, BY, R, 0, 7); c.stroke();
      // cap
      c.fillStyle = "#DCD3F0"; c.fillRect(BX - 9, BY - R - 10, 18, 14);
      // one saffron star glint
      const gl = Math.sin(clamp((k.lt - 0.32) / 0.5) * Math.PI) * (1 - ex);
      if (gl > 0.01) {
        const gx = BX - R * 0.42, gy = BY - R * 0.38, L2 = 70 * gl;
        c.globalCompositeOperation = "lighter";
        const G = c.createRadialGradient(gx, gy, 0, gx, gy, 34 * gl);
        G.addColorStop(0, `rgba(255,236,200,${gl})`); G.addColorStop(0.4, `rgba(255,181,71,${0.6 * gl})`); G.addColorStop(1, "rgba(255,181,71,0)");
        c.fillStyle = G; c.beginPath(); c.arc(gx, gy, 34 * gl, 0, 7); c.fill();
        c.strokeStyle = `rgba(255,214,150,${0.9 * gl})`; c.lineWidth = 2;
        c.beginPath(); c.moveTo(gx - L2, gy); c.lineTo(gx + L2, gy); c.moveTo(gx, gy - L2 * 0.7); c.lineTo(gx, gy + L2 * 0.7); c.stroke();
        c.globalCompositeOperation = "source-over";
      }
    }
    c.restore();
  },
});
