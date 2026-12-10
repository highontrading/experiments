// Bubble Pop: each word floats up inside an iridescent soap bubble and pops on its beat with a
// ring of droplets, leaving the word in place; un-popped bubbles drift around him.
VFX.style({
  id: "pvi-bubble-pop", name: "Bubble Pop", bg: "violet", collection: "poster", family: "reveal",
  fonts: ["Fredoka", "Caveat"],
  desc: "Iridescent soap bubbles drift up around him, each carrying a word inside; on the beat a bubble pops with a ring of droplets and leaves its word hanging in place, building a soft rounded lockup.",
  use: "Light, playful, kids-and-family or 'pop' moments; gentle reveals.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Fredoka", 700);
    const G = PVI.stack(c, S.words, { id: "bbp", font: F, maxW: 920, maxH: 600, maxSize: 190, lh: 1.02, cy: 1140, gap: 0.3, capH: 0.72 });
    const bubble = (x, y, r, a) => {
      c.save(); c.globalAlpha = a;
      const g = c.createRadialGradient(x, y, r * 0.6, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.02)"); g.addColorStop(0.8, "rgba(200,180,255,0.12)"); g.addColorStop(1, "rgba(255,255,255,0.4)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      const cg = c.createConicGradient(S.t * 0.8, x, y);
      ["#ff9ad5", "#ffe36b", "#8cf5ff", "#c9a2ff", "#ff9ad5"].forEach((col, i) => cg.addColorStop(i / 4, col));
      c.strokeStyle = cg; c.lineWidth = Math.max(3, r * 0.05); c.globalAlpha = a * 0.75; c.stroke();
      c.globalAlpha = a * 0.9; c.fillStyle = "rgba(255,255,255,0.85)";
      c.beginPath(); c.ellipse(x - r * 0.42, y - r * 0.45, r * 0.18, r * 0.09, -0.7, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + r * 0.35, y + r * 0.42, r * 0.05, 0, Math.PI * 2); c.fill();
      c.restore();
    };
    // ambient bubbles
    for (let i = 0; i < 10; i++) {
      const ph = (U.hash(i * 3.3) + S.t * (0.05 + U.hash(i) * 0.05)) % 1;
      bubble(80 + U.hash(i * 7.1) * 920 + Math.sin(S.t + i) * 20, 1700 - ph * 1500, 20 + U.hash(i * 2) * 50, out * 0.8 * Math.sin(Math.PI * ph));
    }
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach((w, i) => {
      const cx = w.x + w.width / 2, cy = w.base - w.size * 0.36, R = Math.max(w.width * 0.62, w.size * 0.75);
      const pop = w.t0 + 0.06, lt = S.lt;
      if (lt < pop - 0.45) return;
      if (lt < pop) {
        // floating in, word faint inside
        const q = U.outCubic(U.inv(pop - 0.45, pop, lt));
        const y = cy + (1 - q) * 220, x = cx + Math.sin(lt * 5 + i) * 10 * (1 - q);
        c.save(); c.globalAlpha = out * 0.65; c.font = F(w.size); c.fillStyle = "#fff"; c.fillText(w.w, x - w.width / 2, y + w.size * 0.36); c.restore();
        bubble(x, y, R * (0.9 + 0.1 * q), out * q);
      } else {
        const ph = lt - pop;
        // pop ring + droplets
        if (ph < 0.35) {
          const q = ph / 0.35;
          c.save(); c.globalAlpha = out * (1 - q); c.strokeStyle = "#fff"; c.lineWidth = 3; c.setLineDash([4, 14]);
          c.beginPath(); c.arc(cx, cy, R * (1 + q * 0.5), 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
          for (let j = 0; j < 14; j++) { const a = j / 14 * 6.28 + i, d = R * (1 + q * 0.9); c.fillStyle = ["#ff9ad5", "#8cf5ff", "#ffe36b"][j % 3]; c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d + q * q * 60, 5 * (1 - q) + 2, 0, Math.PI * 2); c.fill(); }
          c.restore();
        }
        const e = U.outBack(U.clamp(ph / 0.25), 2.5);
        c.save(); c.globalAlpha = out; c.translate(cx, cy); c.scale(e, e);
        c.font = F(w.size); c.shadowColor = "rgba(20,6,60,0.5)"; c.shadowBlur = 16; c.shadowOffsetY = 8;
        c.fillStyle = w.emph ? C.acid : "#ffffff"; c.fillText(w.w, -w.width / 2, w.size * 0.36);
        c.restore();
      }
    });
    c.restore();
    PVI.grain(c, S, 0.08);
  },
});
