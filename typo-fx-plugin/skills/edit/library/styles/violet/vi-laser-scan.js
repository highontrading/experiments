// Laser scan: a vertical cyan laser sweeps along the line with the voice, etching each word in white-hot light that cools to lavender behind it.
VFX.style({
  id: "vi-laser-scan", name: "Laser Etch", bg: "violet", family: "reveal",
  fonts: ["Krona One"],
  desc: "A vertical cyan laser sweeps across the line in time with the voice, etching the letters white-hot as it passes; they cool to lavender behind it while sparks fly off the beam.",
  use: "Tech reveals, product features and precision topics: the line is literally cut as it is spoken.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    if (!pg) return;
    const F = s => U.font(s, "Krona One", 400);
    const b = VI.block(c, pg.words, { font: F, size: 82, maxW: 900, maxLines: 2, lh: 1.5, cy: VI.capY(S, 1225), upper: true });
    const sz = b.size, out = 1 - S.outP;
    const ws = VI.allWords(b);
    // beam x on each word: from left edge at t0 to right edge at t0 + span
    const prog = w => U.inv(w.t0 - 0.05, w.t0 - 0.05 + Math.max(0.22, Math.min(0.45, w.t1 - w.t0)), S.lt);
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic";
    let beam = null;
    ws.forEach(w => {
      const p = prog(w); if (p <= 0) return;
      const bx = w.x + (w.width + 8) * p;
      if (p < 1) beam = { x: bx, y: w.y, w };
      c.save(); c.beginPath(); c.rect(w.x - 10, w.y - sz * 1.1, (bx - w.x) + 10, sz * 1.5); c.clip();
      // cooling gradient: hot near the beam
      const cool = U.inv(w.t0, w.t0 + 0.9, S.lt);
      const g = c.createLinearGradient(bx - 260, 0, bx, 0);
      const base = w.emph ? "#3ff5ff" : "#c7b6ff";
      g.addColorStop(0, base); g.addColorStop(0.75, cool >= 1 ? base : "#ffffff"); g.addColorStop(1, "#ffffff");
      c.fillStyle = p >= 1 ? (cool >= 1 ? base : g) : g;
      c.shadowColor = w.emph ? "#3ff5ff" : "#8f6bff"; c.shadowBlur = 14 + 30 * (1 - cool);
      c.fillText(w.w, w.x, w.y);
      c.restore();
    });
    if (beam) {
      const x = beam.x, y0 = beam.y - sz * 1.15, y1 = beam.y + sz * 0.4;
      c.globalCompositeOperation = "lighter";
      const g = c.createLinearGradient(x - 30, 0, x + 30, 0);
      g.addColorStop(0, "rgba(63,245,255,0)"); g.addColorStop(0.5, "rgba(63,245,255,0.55)"); g.addColorStop(1, "rgba(63,245,255,0)");
      c.fillStyle = g; c.fillRect(x - 30, y0 - 140, 60, y1 - y0 + 280);
      c.fillStyle = "#eaffff"; c.shadowColor = "#3ff5ff"; c.shadowBlur = 24; c.fillRect(x - 2, y0 - 140, 4, y1 - y0 + 280);
      // hot spot + sparks
      const hy = beam.y - sz * 0.35;
      c.beginPath(); c.arc(x, hy, 9, 0, 7); c.fill();
      for (let i = 0; i < 14; i++) {
        const fr = Math.floor(S.lt * 30), a = -Math.PI * (0.15 + 0.7 * U.hash(i * 3.3 + fr)), d = 20 + 90 * U.hash(i * 7.1 + fr);
        c.fillStyle = i % 3 ? "#ffffff" : "#ff7ae6";
        c.fillRect(x + Math.cos(a) * d * -1, hy + Math.sin(a) * d * (i % 2 ? 1 : -0.6), 3, 3);
      }
      c.globalCompositeOperation = "source-over";
    }
    c.restore();
  },
});
