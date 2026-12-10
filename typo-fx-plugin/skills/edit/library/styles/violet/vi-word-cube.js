// Word cube: a glass cube with neon edges rolls upward a quarter turn for every spoken word, each face carrying the current word.
VFX.style({
  id: "vi-word-cube", name: "Word Cube", bg: "violet", family: "kinetic",
  fonts: ["Orbitron", "JetBrains Mono"],
  desc: "A dark glass cube with glowing edges rolls up a quarter turn on every word, so each spoken word arrives on a fresh face in 3D.",
  use: "Fast punchy lines, lists and countdown-style hooks where every word deserves its own beat.",
  needs: [],
  render(c, S) {
    const ws = S.words; if (!ws.length) return;
    const out = 1 - S.outP, inK = U.outBack(U.inv(0.0, 0.35, S.lt), 1.2);
    const act = U.activeIdx(ws, S.lt);
    // rotation (in quarter turns), animated on each word's beat
    let rot = -1;
    ws.forEach((w, i) => { rot += U.outBack(U.inv(w.t0 - 0.1, w.t0 + 0.2, S.lt), 1.6); });
    const cx = 540, cy = 1215, Wd = 860, h = 250, R = h / Math.SQRT2;
    const F = s => U.font(s, "Orbitron", 900);
    c.save(); c.globalAlpha = out * U.clamp(inK); c.translate(cx, cy); c.scale(0.9 + 0.1 * inK, 0.9 + 0.1 * inK);
    // shadow
    c.save(); c.fillStyle = "rgba(6,3,20,0.5)"; c.filter = "blur(24px)"; c.fillRect(-Wd / 2, -h / 2 + 30, Wd, h); c.restore();
    const D = 760, PZ = e => D / (D - R * Math.cos(e) + R * 0.7071);   // perspective factor, 1 at front
    const faces = [];
    for (let j = Math.floor(rot) - 1; j <= Math.ceil(rot) + 1; j++) {
      const a = (rot - j) * Math.PI / 2;
      const eT = a + Math.PI / 4, eB = a - Math.PI / 4;
      const pT = PZ(eT), pB = PZ(eB);
      const yt = -R * Math.sin(eT) * pT, yb = -R * Math.sin(eB) * pB;
      if (yb - yt <= 1) continue;
      faces.push({ j, a, yt, yb, pT, pB, z: Math.cos(a) });
    }
    faces.sort((p, q) => p.z - q.z).forEach(f => {
      const hh = f.yb - f.yt, sy = hh / h, mid = (f.yt + f.yb) / 2, shade = U.clamp(f.z);
      const wt = Wd / 2 * f.pT, wb = Wd / 2 * f.pB;
      c.save();
      c.beginPath(); c.moveTo(-wt, f.yt); c.lineTo(wt, f.yt); c.lineTo(wb, f.yb); c.lineTo(-wb, f.yb); c.closePath();
      const g = c.createLinearGradient(0, f.yt, 0, f.yb);
      g.addColorStop(0, `rgba(${40 + 50 * shade},${22 + 26 * shade},${86 + 70 * shade},0.94)`); g.addColorStop(1, `rgba(12,8,36,0.94)`);
      c.fillStyle = g; c.fill();
      c.shadowColor = "#b48cff"; c.shadowBlur = 22 * shade; c.strokeStyle = `rgba(214,200,255,${0.35 + 0.65 * shade})`; c.lineWidth = 3; c.lineJoin = "round"; c.stroke(); c.shadowBlur = 0;
      // top edge highlight line
      c.strokeStyle = `rgba(255,120,230,${0.6 * shade})`; c.beginPath(); c.moveTo(-wt + 20, f.yt + 6); c.lineTo(wt - 20, f.yt + 6); c.stroke();
      const w = ws[f.j];
      if (w && S.lt >= w.t0 - 0.1) {
        const t = w.w.toUpperCase();
        c.translate(0, mid); c.scale((f.pT + f.pB) / 2, sy);
        const size = U.fit(c, t, Wd - 120, 132, F, 30);
        c.font = F(size); c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = w.emph ? "#7ff8ff" : "#ffffff";
        c.shadowColor = w.emph ? "#3ff5ff" : "#c7b6ff"; c.shadowBlur = 24 * shade;
        c.globalAlpha = out * U.clamp(inK) * (0.2 + 0.8 * shade);
        c.fillText(t, 0, 6);
      }
      c.restore();
    });
    // progress ticks under the cube
    c.font = U.font(22, "JetBrains Mono", 500); c.textAlign = "center"; c.fillStyle = "rgba(199,182,255,0.75)";
    const n = ws.length, gap = 22;
    for (let i = 0; i < n; i++) { c.fillStyle = i <= act ? "#ff3fd8" : "rgba(199,182,255,0.3)"; c.fillRect(-((n - 1) * gap) / 2 + i * gap - 6, h / 2 + 46, 12, 4); }
    c.restore();
  },
});
