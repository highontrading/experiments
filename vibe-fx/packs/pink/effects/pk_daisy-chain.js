// Daisy Chain: illustrated daisies (wine stems, cream petals, champagne hearts) grow up along the floor line in a wave,
// some behind his legs and some in front, open their petals, sway, then fold and sink back.
FX.def("pk_daisy-chain", {
  name: "Daisy Chain", cat: "decor",
  desc: "A border of illustrated daisies grows up along the paper sweep in a wave from the centre outwards: wine-ink stems uncurl, leaves unfold, buds swell and burst into cream petals around champagne hearts, one with an ember heart, some behind his legs and some in front, sway, then fold shut and sink away.",
  use: "Spring drops, soft or romantic moments, 'growth' messages, or simply to dress the bottom of a still shot.",
  needs: ["cut"],
  params: { count: 17 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.02, -22], ["pv-glow", 0.1, -20], ["pv-pop", 0.32, -24, -0.5], ["pv-pop2", 0.38, -24, 0.5], ["pv-pop3", 0.45, -24, -0.2], ["pv-chime", 0.55, -22, 0.3], ["pv-reverse", 0.98, -24]],
  setup(L) {
    const R = rng(4242), N = this.params.count;
    const ds = [];
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const x = 30 + u * 1020 + (R() - 0.5) * 40;
      const inLegs = x > 400 && x < 730;
      const front = inLegs ? i % 2 === 0 : R() < 0.35;
      const s = front ? 1.12 : 0.82 + R() * 0.25;
      ds.push({ x, root: 1560 + R() * 50 + (front ? 30 : 0), h: (150 + R() * 190) * (inLegs && !front ? 1.2 : 1) * s, r: (34 + R() * 18) * s,
        bend: (R() - 0.5) * 70, tilt: (R() - 0.5) * 0.5, front, del: Math.abs(u - 0.5) * 0.36 + R() * 0.05, ph: R() * 6, n: 13 + Math.floor(R() * 4) });
    }
    ds.sort((a, b) => a.root - b.root);
    ds[Math.floor(N * 0.3)].ember = true;
    return { ds };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, ex = k.out(0.22, iCubic);
    const wine = "#6E1A31";
    for (const d of s.ds) {
      const c = d.front ? L.cf : L.cb;
      const a = lt - d.del;
      const grow = oCubic(clamp(a / 0.32));
      if (grow <= 0.001) continue;
      const open = oBack(clamp((a - 0.26) / 0.3), 1.8) * (1 - iCubic(clamp(ex * 1.6)));
      const sway = Math.sin(lt * 3.2 + d.ph) * 5 * clamp(a / 0.4);
      const x0 = d.x, y0 = d.root, x2 = d.x + d.bend + sway, y2 = d.root - d.h;
      const cx = d.x - d.bend * 0.3, cy = d.root - d.h * 0.55;
      const P = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y2];
      // soft contact shadow on the floor
      c.save();
      c.globalAlpha = 0.22 * grow * (1 - ex); c.fillStyle = "#6E1A31"; c.filter = "blur(6px)";
      c.beginPath(); c.ellipse(x0, y0 + 4, 26 * grow, 6, 0, 0, Math.PI * 2); c.fill(); c.filter = "none"; c.globalAlpha = 1;
      c.globalAlpha = 1 - ex; c.translate(0, ex * 90);
      // stem (grows from the root)
      c.lineCap = "round"; c.strokeStyle = wine; c.lineWidth = Math.max(3, d.r * 0.13);
      c.beginPath(); c.moveTo(x0, y0);
      const steps = 24; for (let j = 1; j <= steps; j++) { const p = P(j / steps * grow); c.lineTo(p[0], p[1]); }
      c.stroke();
      // leaves
      [[0.28, -1], [0.46, 1]].forEach(([u, side], li) => {
        const lg = oBack(clamp((grow - u - 0.05) / 0.25), 1.6); if (lg <= 0) return;
        const p = P(u), q = P(u + 0.02), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + side * 0.95;
        const len = d.r * 1.5 * lg, w = d.r * 0.36 * lg;
        c.save(); c.translate(p[0], p[1]); c.rotate(ang);
        c.fillStyle = li ? "#8E2440" : wine;
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -w, len, 0); c.quadraticCurveTo(len * 0.45, w, 0, 0); c.fill();
        c.strokeStyle = "rgba(255,247,240,.35)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(2, 0); c.lineTo(len * 0.85, 0); c.stroke();
        c.restore();
      });
      // head
      if (grow > 0.85) {
        const hp = P(grow), hs = clamp((grow - 0.85) / 0.15);
        const R0 = d.r * (0.35 + 0.65 * clamp(open, 0, 1.2)) * hs;
        c.save(); c.translate(hp[0], hp[1]); c.rotate(d.tilt + sway * 0.01); c.scale(1, 0.86);
        // drop shadow of the flower head
        c.save(); c.globalAlpha = 0.22; c.fillStyle = "#6E1A31"; c.filter = "blur(8px)";
        c.beginPath(); c.arc(4, 10, R0 * 1.0 + 4, 0, Math.PI * 2); c.fill(); c.restore(); c.globalAlpha = 1 - ex;
        for (let layer = 0; layer < 2; layer++) {
          for (let j = 0; j < d.n; j++) {
            const aj = (j + layer * 0.5) / d.n * Math.PI * 2;
            const ang = -Math.PI / 2 + (aj - Math.PI) * clamp(open, 0, 1.15) * 0.98 + (1 - clamp(open)) * 0;
            const Lp = R0 * (layer ? 0.92 : 1), W = d.r * 0.2 * hs;
            c.save(); c.rotate(ang + Math.PI / 2);
            c.beginPath(); c.ellipse(0, -Lp * 0.55, W * (0.7 + 0.3 * clamp(open)), Lp * 0.52, 0, 0, Math.PI * 2);
            const g = c.createLinearGradient(0, 0, 0, -Lp);
            g.addColorStop(0, layer ? "#EBC9C4" : "#F6DCD8"); g.addColorStop(0.35, layer ? "#F7E9E1" : "#FFF7F0"); g.addColorStop(1, "#FFFFFF");
            c.fillStyle = g; c.fill();
            c.strokeStyle = "rgba(110,26,49,.42)"; c.lineWidth = 1.2; c.stroke();
            c.beginPath(); c.moveTo(0, -Lp * 0.2); c.lineTo(0, -Lp * 0.8); c.strokeStyle = "rgba(201,112,127,.35)"; c.lineWidth = 1; c.stroke();
            c.restore();
          }
        }
        // heart
        const hr = d.r * 0.3 * hs * (0.75 + 0.25 * clamp(open));
        const hg = c.createRadialGradient(-hr * 0.35, -hr * 0.4, hr * 0.1, 0, 0, hr);
        if (d.ember) { hg.addColorStop(0, "#FFB08A"); hg.addColorStop(0.55, "#FF5A1F"); hg.addColorStop(1, "#C23A0C"); }
        else { hg.addColorStop(0, "#F4DDAE"); hg.addColorStop(0.55, "#D9B272"); hg.addColorStop(1, "#A57C43"); }
        c.fillStyle = hg; c.beginPath(); c.arc(0, 0, hr, 0, Math.PI * 2); c.fill();
        c.fillStyle = d.ember ? "rgba(150,40,10,.45)" : "rgba(122,90,46,.5)";
        for (let j = 0; j < 14; j++) { const rr = hr * 0.62 * Math.sqrt((j + 0.5) / 14), aa = j * 2.4; c.beginPath(); c.arc(Math.cos(aa) * rr, Math.sin(aa) * rr, Math.max(0.8, hr * 0.07), 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
      c.restore();
    }
  },
});
