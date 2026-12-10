// Comet Trail: every word streaks in from the upper right as a comet, with a glowing head and a
// long tapering tail of sparks, and lands in the stack; the tail lingers then dissolves to dust.
VFX.style({
  id: "pvi-comet", name: "Comet Trail", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Krona One", "Space Mono"],
  desc: "Each word streaks in from the top corner as a comet with a white-hot head and a long tapering tail of mint and pink sparks, curving down past him to land in a wide stack, its tail lingering as glittering dust.",
  use: "Fast hooks, 'incoming' announcements and wins that should feel like a shooting star.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    c.save(); c.fillStyle = "rgba(10,5,34,0.35)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    const F = s => U.font(s, "Krona One", 400);
    const G = PVI.stack(c, S.words, { id: "cmt", font: F, maxW: 940, maxH: 560, maxSize: 150, lh: 1.04, top: 900, gap: 0.3, upper: true, capH: 0.72 });
    const fly = 0.36;
    // path: quadratic from the top-right off-screen to the word position
    const pos = (w, q) => {
      const sx = 1180 + (w.i % 3) * 40, sy = 120 - (w.i % 2) * 80, ex = w.x + w.width / 2, ey = w.base - w.size * 0.36;
      const mx = (sx + ex) / 2 + 220, my = (sy + ey) / 2 - 120;
      const a = 1 - q; return [a * a * sx + 2 * a * q * mx + q * q * ex, a * a * sy + 2 * a * q * my + q * q * ey];
    };
    c.save(); c.globalCompositeOperation = "screen";
    G.all.forEach((w, i) => {
      const ph = S.lt - (w.t0 - 0.1); if (ph <= 0) return;
      const q = U.clamp(ph / fly), qe = U.inOut(q) * 0.15 + q * 0.85;
      const tailLife = U.clamp(1 - (ph - fly) / 0.9);
      if (tailLife <= 0) return;
      // tail: samples back along the path
      const N = 26;
      for (let j = N; j >= 0; j--) {
        const qq = qe - j * 0.018; if (qq < 0) continue;
        const [x, y] = pos(w, qq), f = 1 - j / N;
        c.globalAlpha = out * tailLife * f * 0.8;
        const r = 4 + f * 22;
        const g = c.createRadialGradient(x, y, 0, x, y, r * 2);
        g.addColorStop(0, w.emph ? "rgba(240,255,120,1)" : "rgba(200,255,240,1)"); g.addColorStop(0.4, j % 2 ? "rgba(255,61,154,0.5)" : "rgba(94,242,194,0.5)"); g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
        // sparks
        if (j % 3 === 0) { c.fillStyle = "#fff"; c.fillRect(x + (U.hash(i * 9 + j) - 0.5) * 50, y + (U.hash(i * 5 + j) - 0.5) * 50, 3, 3); }
      }
    });
    c.restore();
    // words land
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach((w, i) => {
      const ph = S.lt - (w.t0 - 0.1); if (ph <= 0) return;
      const q = U.clamp(ph / fly);
      c.font = F(w.size);
      if (q < 1) {
        const [x, y] = pos(w, q * 0.15 + U.inOut(q) * 0.85);
        c.save(); c.globalAlpha = out * q; c.translate(x, y); c.scale(0.3 + 0.7 * q, 0.3 + 0.7 * q); c.fillStyle = "#fff"; c.shadowColor = C.mint; c.shadowBlur = 30; c.fillText(w.t, -w.width / 2, w.size * 0.36); c.restore();
      } else {
        const flash = U.clamp(1 - (ph - fly) / 0.3);
        c.save(); c.globalAlpha = out; c.lineJoin = "round"; c.strokeStyle = "#140a3c"; c.lineWidth = w.size * 0.14; c.strokeText(w.t, w.x, w.base);
        c.shadowColor = w.emph ? C.acid : C.mint; c.shadowBlur = 10 + 40 * flash;
        c.fillStyle = w.emph ? C.acid : "#f4f0ff"; c.fillText(w.t, w.x, w.base); c.restore();
      }
    });
    c.restore();
    PVI.grain(c, S, 0.1);
  },
});
