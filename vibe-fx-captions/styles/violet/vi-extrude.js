// 3D extrude: heavy caps with a deep perspective extrusion that grows out of the wall as each word lands; the vanishing point drifts.
VFX.style({
  id: "vi-extrude", name: "Deep Extrude", bg: "violet", family: "material",
  fonts: ["Rubik Mono One"],
  desc: "Heavy capitals pull a deep violet-to-magenta 3D extrusion out of the wall as each word lands, while the vanishing point slowly drifts like a turning camera.",
  use: "Big statements and hooks: gives a single line real physical weight and depth.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 13 });
    if (!pg) return;
    const F = s => U.font(s, "Rubik Mono One", 400);
    const b = VI.block(c, pg.words, { font: F, size: 104, maxW: 860, maxLines: 2, lh: 1.25, cy: VI.capY(S, 1210), upper: true });
    const sz = b.size, out = 1 - S.outP;
    // vanishing point drifts slowly
    const vpx = 540 + Math.sin(S.t * 0.6) * 420, vpy = 760 + Math.cos(S.t * 0.45) * 140;
    c.save(); c.font = F(sz); c.textBaseline = "alphabetic"; c.globalAlpha = out;
    const ws = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.04);
    const N = 22;
    for (const pass of [0, 1]) ws.forEach(w => {
      const k = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.4, S.lt));
      const pop = U.outBack(U.inv(w.t0 - 0.04, w.t0 + 0.22, S.lt), 2);
      const depth = 0.2 * k;                                   // fraction toward vanishing point
      const cx = w.cx, cy = w.y - sz * 0.38;
      c.save(); c.translate(cx, cy); c.scale(pop, pop); c.translate(-cx, -cy);
      if (pass === 0) for (let i = N; i >= 1; i--) {
        const f = depth * i / N;
        const dx = (vpx - cx) * f, dy = (vpy - cy) * f;
        const s = 1 - f * 0.9;
        const tcol = i / N;
        c.fillStyle = w.emph ? `rgb(${Math.round(20 + 40 * (1 - tcol))},${Math.round(80 + 140 * (1 - tcol))},${Math.round(120 + 110 * (1 - tcol))})`
                             : `rgb(${Math.round(40 + 200 * (1 - tcol))},${Math.round(14 + 30 * (1 - tcol))},${Math.round(70 + 120 * (1 - tcol))})`;
        c.save(); c.translate(cx + dx, cy + dy); c.scale(s, s); c.translate(-cx, -cy);
        c.fillText(w.w, w.x, w.y); c.restore();
      }
      if (pass === 0) { c.restore(); return; }
      // front face
      const g = c.createLinearGradient(0, w.y - sz * 0.75, 0, w.y);
      if (w.emph) { g.addColorStop(0, "#eaffff"); g.addColorStop(1, "#5ff4ff"); }
      else { g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d8c9ff"); }
      c.fillStyle = g; c.fillText(w.w, w.x, w.y);
      c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,0.7)"; c.strokeText(w.w, w.x, w.y);
      c.restore();
    });
    c.restore();
  },
});
