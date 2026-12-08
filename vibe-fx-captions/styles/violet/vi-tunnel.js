// Word tunnel: a neon tunnel rushes toward camera; each word flies out of the vanishing point to fill the frame, then blasts past as the next arrives.
VFX.style({
  id: "vi-tunnel", name: "Word Tunnel", bg: "violet", family: "kinetic",
  fonts: ["Turret Road"],
  desc: "Concentric neon frames stream toward the camera like a hyperspace tunnel; each word shoots out of the vanishing point to land big, then rushes past the lens as the next word arrives.",
  use: "High-tempo hooks, transitions and countdowns; maximum forward motion.",
  needs: [],
  render(c, S) {
    const ws = S.words; if (!ws.length) return;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.4, S.lt));
    const vx = 540, vy = 1180;
    c.save(); c.globalAlpha = out * inK;
    // tunnel frames
    const speed = 1.4, n = 9;
    for (let i = 0; i < n; i++) {
      const z = ((i / n + S.t * speed / n * 2) % 1);
      const s = Math.pow(z, 2.2) * 1.9 + 0.04;
      const w = 900 * s, h = 520 * s;
      c.globalAlpha = out * inK * U.clamp(z * 2) * U.clamp((1 - z) * 4) * 0.8;
      c.strokeStyle = i % 2 ? "#ff3fd8" : "#7a5cff"; c.lineWidth = 2 + 4 * z; c.shadowColor = c.strokeStyle; c.shadowBlur = 16;
      U.rr(c, vx - w / 2, vy - h / 2, w, h, 40 * s); c.stroke();
    }
    c.shadowBlur = 0;
    // words: z from far to near
    const act = U.activeIdx(ws, S.lt);
    const F = s => U.font(s, "Turret Road", 800);
    c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = Math.max(0, act - 1); i <= act; i++) {
      const w = ws[i]; if (!w) continue;
      const k = U.outExpo(U.inv(w.t0 - 0.1, w.t0 + 0.25, S.lt));
      const next = ws[i + 1];
      const away = next ? U.inCubic(U.inv(next.t0 - 0.1, next.t0 + 0.18, S.lt)) : 0;
      if (away >= 1) continue;
      const t = w.w.toUpperCase();
      const base = U.fit(c, t, 860, 170, F, 40);
      const sc = 0.05 + 0.95 * k + away * 3;
      c.save(); c.translate(vx, vy); c.scale(sc, sc);
      c.font = F(base); c.globalAlpha = out * inK * U.clamp(k * 3) * (1 - away);
      c.fillStyle = w.emph ? "#7ff8ff" : "#ffffff"; c.shadowColor = w.emph ? "#3ff5ff" : "#ff3fd8"; c.shadowBlur = 30;
      c.fillText(t, 0, 0); c.restore();
    }
    c.restore();
  },
});
