// Hex reveal: each word is uncovered through a honeycomb of hexagon cells that pop open in a wave, outlined in cyan as they open.
VFX.style({
  id: "vi-hex-reveal", name: "Hex Reveal", bg: "violet", family: "reveal",
  fonts: ["Russo One"],
  desc: "Each word is uncovered through a honeycomb: hexagonal cells pop open in a quick left-to-right wave, glowing cyan at their edges, until the solid word remains.",
  use: "Sci-fi, crypto, gaming and tech-explainer reels; a clean, techy reveal.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 15 });
    if (!pg) return;
    const F = s => U.font(s, "Russo One", 400);
    const b = VI.block(c, pg.words, { font: F, size: 124, maxW: 900, maxLines: 2, lh: 1.06, cy: VI.capY(S, 1230), upper: true });
    const sz = b.size, out = 1 - S.outP, r = Math.max(14, sz * 0.15), hw = r * Math.sqrt(3);
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic";
    const hex = (x, y, rr) => { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); };
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.06) return;
      const top = w.y - sz * 0.85, bot = w.y + sz * 0.1;
      const cells = [];
      for (let row = 0, y = top; y < bot + r; row++, y += r * 1.5) for (let x = w.x - hw + (row % 2) * hw / 2; x < w.x + w.width + hw; x += hw) {
        const d = (x - w.x) / Math.max(1, w.width), h = U.hash(x * 0.13 + y * 0.71 + w.i);
        const p = U.outBack(U.inv(w.t0 - 0.06 + d * 0.2 + h * 0.08, w.t0 + 0.1 + d * 0.2 + h * 0.08, S.lt), 1.6);
        cells.push({ x, y, p });
      }
      const done = cells.every(q => q.p >= 1);
      // persistent faint honeycomb plate behind the word
      c.save(); c.strokeStyle = "rgba(63,245,255,0.22)"; c.lineWidth = 1.5; c.fillStyle = "rgba(14,8,40,0.35)";
      c.beginPath(); cells.forEach(q => { if (q.p > 0) hex(q.x, q.y, r * Math.min(1, q.p) * 0.96); }); c.fill(); c.stroke(); c.restore();
      c.save();
      if (!done) { c.beginPath(); cells.forEach(q => { if (q.p > 0) hex(q.x, q.y, r * 1.04 * q.p); }); c.clip(); }
      c.shadowColor = "rgba(8,4,30,0.6)"; c.shadowBlur = 20; c.shadowOffsetY = 8;
      c.fillStyle = w.emph ? "#7ff8ff" : "#ffffff"; c.fillText(w.w, w.x, w.y);
      c.restore();
      // outlines of opening cells
      c.save(); c.strokeStyle = "#3ff5ff"; c.lineWidth = 2; c.shadowColor = "#3ff5ff"; c.shadowBlur = 8;
      cells.forEach(q => { if (q.p > 0 && q.p < 1) { c.globalAlpha = out * (1 - q.p) * 1.2; c.beginPath(); hex(q.x, q.y, r * q.p); c.stroke(); } });
      c.restore();
    });
    c.restore();
  },
});
