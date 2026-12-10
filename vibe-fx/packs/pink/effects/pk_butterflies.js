// Butterflies: four drawn butterflies (claret, wine and cream wings with champagne veins) flutter around him with
// real wing folds, two behind him and two in front; one lands on his shoulder, rests, then lifts off with the rest.
FX.def("pk_butterflies", {
  name: "Butterflies", cat: "decor",
  desc: "Four illustrated butterflies in claret, wine and cream with champagne veins flutter around him, some behind and some in front, wings folding in 3D; one glides in and lands on his shoulder, breathes its wings, then they all lift away.",
  use: "Soft, romantic or 'butterflies in my stomach' beats, spring drops, glow-ups and anything delicate.",
  needs: ["cut", "head"],
  pre: 0.04, post: 0.12,
  sfx: [["pv-shimmer", 0.0, -20], ["swish", 0.06, -24, -0.4], ["swish", 0.2, -24, 0.4], ["pv-glow", 0.62, -20, 0.3], ["pv-pop3", 0.66, -24, 0.3], ["swish", 0.96, -22, 0.2]],
  setup(L) {
    const wingSVG = (id, A) => `<svg width="120" height="150" viewBox="0 -80 120 150" style="position:absolute;left:0;top:-80px;overflow:visible">
      <defs>
        <linearGradient id="${id}f" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${A.f0}"/><stop offset="1" stop-color="${A.f1}"/></linearGradient>
        <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${A.f0}"/><stop offset="1" stop-color="${A.h1}"/></linearGradient>
      </defs>
      <clipPath id="${id}ch"><path d="M0 6 C 30 12, 66 28, 60 58 C 50 76, 18 50, 0 16 Z"/></clipPath>
      <clipPath id="${id}cf"><path d="M0 2 C 14 -34, 66 -74, 100 -62 C 112 -38, 84 0, 0 8 Z"/></clipPath>
      <radialGradient id="${id}g" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".42"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
      <path d="M0 6 C 30 12, 66 28, 60 58 C 50 76, 18 50, 0 16 Z" fill="url(#${id}h)"/>
      <path d="M0 6 C 30 12, 66 28, 60 58 C 50 76, 18 50, 0 16 Z" fill="none" stroke="${A.edge}" stroke-opacity=".6" stroke-width="12" clip-path="url(#${id}ch)"/>
      <path d="M0 2 C 14 -34, 66 -74, 100 -62 C 112 -38, 84 0, 0 8 Z" fill="url(#${id}f)"/>
      <path d="M0 2 C 14 -34, 66 -74, 100 -62 C 112 -38, 84 0, 0 8 Z" fill="none" stroke="${A.edge}" stroke-opacity=".6" stroke-width="14" clip-path="url(#${id}cf)"/>
      <path d="M0 2 C 14 -34, 66 -74, 100 -62 C 112 -38, 84 0, 0 8 Z" fill="url(#${id}g)"/>
      <path d="M0 6 C 30 12, 66 28, 60 58 C 50 76, 18 50, 0 16 Z M0 2 C 14 -34, 66 -74, 100 -62 C 112 -38, 84 0, 0 8 Z" fill="none" stroke="${A.edge}" stroke-opacity=".8" stroke-width="1.1"/>
      <g fill="none" stroke="${A.vein}" stroke-opacity=".6" stroke-width=".9">
        <path d="M2 4 C 30 -20, 60 -44, 96 -58"/><path d="M4 5 C 34 -8, 62 -20, 92 -30"/><path d="M4 6 C 30 0, 56 -4, 80 -8"/>
        <path d="M3 10 C 22 22, 38 36, 52 56"/><path d="M3 9 C 26 16, 46 24, 58 40"/>
      </g>
      ${A.spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${A.spot}"/>`).join("")}
      ${[[60, -66, 2], [44, -58, 1.8], [104, -50, 1.8], [56, 62, 2], [40, 58, 1.6], [62, 46, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF7F0" fill-opacity=".8"/>`).join("")}
    </svg>`;
    const kinds = [
      { f0: "#5A1328", f1: "#A3304F", h1: "#8E2440", edge: "#2A0B14", vein: "#E2C18A", spot: "#FF5A1F", spots: [[84, -52, 4], [92, -40, 3], [74, -58, 3]] },
      { f0: "#E9D3C4", f1: "#FFF7F0", h1: "#F3E4DC", edge: "#8E2440", vein: "#B8894A", spot: "#8E2440", spots: [[86, -50, 4], [76, -58, 3]] },
      { f0: "#6E1A31", f1: "#C9707F", h1: "#B04A63", edge: "#3A0A19", vein: "#F3D9B0", spot: "#FFF7F0", spots: [[86, -50, 3.5], [92, -38, 3]] },
      { f0: "#4A0E20", f1: "#8E2440", h1: "#6E1A31", edge: "#2A0B14", vein: "#E2C18A", spot: "#FFF7F0", spots: [[88, -48, 3.5]] },
    ];
    const mk = (parent, i) => {
      const b = el("div", "abs", parent);
      b.style.cssText = "left:0;top:0;width:0;height:0;";
      const sh = el("div", "abs", b);   // soft claret cast shadow
      sh.style.cssText = "left:-70px;top:-40px;width:140px;height:90px;border-radius:50%;background:radial-gradient(closest-side,rgba(110,26,49,.28),rgba(110,26,49,0));";
      const R = el("div", "abs", b), Lw = el("div", "abs", b);
      R.style.cssText = Lw.style.cssText = "left:0;top:0;width:120px;height:0;transform-origin:0 0;";
      R.innerHTML = wingSVG(`bf${i}r`, kinds[i]); Lw.innerHTML = wingSVG(`bf${i}l`, kinds[i]);
      const body = el("div", "abs", b);
      body.innerHTML = `<svg width="40" height="110" viewBox="-20 -60 40 110" style="position:absolute;left:-20px;top:-60px;overflow:visible">
        <path d="M-1 -30 C -8 -48, -14 -54, -18 -58 M1 -30 C 8 -48, 14 -54, 18 -58" stroke="#2A0B14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="-18" cy="-58" r="2.4" fill="#2A0B14"/><circle cx="18" cy="-58" r="2.4" fill="#2A0B14"/>
        <ellipse cx="0" cy="-26" rx="5" ry="6" fill="#2A0B14"/><ellipse cx="0" cy="8" rx="4.6" ry="32" fill="#3A0A19"/>
        <ellipse cx="-1.5" cy="0" rx="1.4" ry="22" fill="#8E2440" opacity=".6"/></svg>`;
      return { b, R, L: Lw, sh };
    };
    // 0 lands on the shoulder (front), 1 front, 2 & 3 behind him
    const B = [mk(L.IF, 0), mk(L.IF, 1), mk(L.IB, 2), mk(L.IB, 3)];
    return { B };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const [cx, , , chin] = k.head;
    const land = [cx + 150, chin + 66];
    const bez = (P, u) => { const a = 1 - u; return [a * a * a * P[0][0] + 3 * a * a * u * P[1][0] + 3 * a * u * u * P[2][0] + u * u * u * P[3][0],
      a * a * a * P[0][1] + 3 * a * a * u * P[1][1] + 3 * a * u * u * P[2][1] + u * u * u * P[3][1]]; };
    // flight plans: [path control points, t start, t end, scale, depth blur, flap Hz, phase]
    const plans = [
      { P: [[1220, 240], [1000, 380], [860, 560], land], a: 0.0, b: 0.64, sc: 0.95, bl: 0, hz: 6.2, ph: 0.3 },
      { P: [[1180, 1380], [900, 1220], [820, 920], [1240, 560]], a: 0.08, b: 1.05, sc: 1.1, bl: 0, hz: 5.6, ph: 1.7 },
      { P: [[880, 430], [760, 600], [280, 520], [-160, 700]], a: 0.0, b: 1.1, sc: 0.62, bl: 1.2, hz: 7.0, ph: 0.9 },
      { P: [[160, 1260], [330, 1080], [120, 820], [300, 380]], a: 0.12, b: 1.15, sc: 0.55, bl: 1.6, hz: 7.4, ph: 2.4 },
    ];
    plans.forEach((pl, i) => {
      const o = s.B[i];
      let u = (lt - pl.a) / (pl.b - pl.a);
      let pos, vel, flap, rot, sc = pl.sc, op = 1;
      const wob = (q) => [Math.sin(q * 7.1 + i) * 14, Math.sin(q * 5.3 + i * 2) * 18];
      if (i === 0) {
        // glide in (ease out), perch, take off near the end
        const off = clamp((lt - (d - 0.22)) / 0.3);
        const ue = oCubic(clamp(u));
        pos = bez(pl.P, ue);
        const w = wob(lt); const settle = 1 - clamp(u);
        pos = [pos[0] + w[0] * settle, pos[1] + w[1] * settle];
        if (off > 0) { const oe = iCubic(off); pos = [pos[0] + oe * 420, pos[1] - oe * 900]; }
        const p2 = bez(pl.P, oCubic(clamp(u + 0.02)));
        vel = [p2[0] - pos[0], p2[1] - pos[1]];
        const perched = u >= 1 && off <= 0;
        // perched: slow breathing of the wings; flying: fast flaps
        flap = perched ? 0.55 + 0.4 * Math.cos((lt - pl.b) * 2 * Math.PI * 1.6) : Math.abs(Math.cos((lt * pl.hz + pl.ph) * Math.PI));
        rot = perched ? -12 : off > 0 ? 24 : clamp(Math.atan2(vel[0], -vel[1]) * 57.3, -50, 50) * settle;
        sc = pl.sc * (1 + 0.15 * (1 - clamp(u)));
        op = clamp(lt / 0.06);
      } else {
        const ue = ioSine(clamp(u));
        pos = bez(pl.P, ue);
        const w = wob(lt * 1.2);
        pos = [pos[0] + w[0], pos[1] + w[1]];
        const p2 = bez(pl.P, ioSine(clamp(u + 0.02)));
        vel = [p2[0] - pos[0] + 0.001, p2[1] - pos[1]];
        flap = Math.abs(Math.cos((lt * pl.hz + pl.ph) * Math.PI));
        rot = clamp(Math.atan2(vel[0], -vel[1]) * 57.3, -70, 70) * 0.6;
        op = clamp((lt - pl.a) / 0.06) * (1 - clamp((u - 0.92) / 0.08));
      }
      const f = 0.08 + 0.92 * flap;
      const shade = 0.72 + 0.28 * flap;   // wings darken as they fold edge-on
      o.R.style.transform = `scaleX(${f.toFixed(3)})`;
      o.L.style.transform = `scaleX(${(-f).toFixed(3)})`;
      o.R.style.filter = o.L.style.filter = `brightness(${shade.toFixed(3)})`;
      o.b.style.transform = `translate(${pos[0].toFixed(1)}px,${pos[1].toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      o.b.style.opacity = op.toFixed(3);
      o.b.style.filter = pl.bl > 0 ? `blur(${pl.bl}px)` : "none";
      o.sh.style.transform = `translate(${(18 + 10 * (1 - flap)).toFixed(1)}px,${(46).toFixed(1)}px) scale(${(0.5 + 0.5 * f).toFixed(3)},0.7)`;
      o.sh.style.opacity = i === 0 && lt > pl.b ? "0.9" : "0.55";
    });
  },
});
