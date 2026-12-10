// Foil Balloon: rose-gold foil balloon letters inflate on their word, then bob on curly
// strings, each letter on its own float.
VFX.style({
  id: "bp-foil-balloon", name: "Foil Balloons", bg: "blush-pink", family: "material",
  fonts: ["Modak"],
  desc: "Each letter is a puffy rose-gold foil balloon that inflates on its word and bobs on a curly string with its own lazy float.",
  use: "Birthdays, milestones, celebrations and party energy.",
  needs: [],
  render(c, S) {
    const lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Modak", 400);
    const size = BP.fitWords(c, S.words.map(w => ({ w: w.w.toUpperCase() })), 900, 168, F, 70);
    const L = BP.page(c, S, { max: 2, chars: 11, font: F(size), maxW: 920, lh: size * 1.25, cy: 700, upper: true, gap: size * 0.3 });
    if (!L) return;
    c.font = F(size); c.textBaseline = "alphabetic";
    // strings first (behind)
    const letters = [];
    for (const w of L.items) {
      let x = w.x;
      [...w.w].forEach((ch, j) => {
        const cw = c.measureText(ch).width;
        const dt = lt - w.t0 + 0.05 - j * 0.035;
        if (dt > 0 && ch.trim()) letters.push({ ch, x, cw, y: w.y, dt, j, w });
        x += cw;
      });
    }
    const pos = l => {
      const inf = U.spring(l.dt, 13, 0.38);
      const ph = l.w.i * 1.7 + l.j * 0.9;
      const bob = Math.sin(S.t * 2.2 + ph) * 10 + (1 - U.clamp(l.dt / 0.5)) * 60;
      const sway = Math.sin(S.t * 1.6 + ph * 1.3) * 0.06;
      return { inf, bob, sway, cx: l.x + l.cw / 2, cy: l.y - size * 0.36 + bob };
    };
    c.save(); c.globalAlpha = out * 0.8; c.lineWidth = 2.5; c.strokeStyle = "rgba(160,120,50,0.95)";
    for (const l of letters) {
      const p = pos(l); if (p.inf <= 0.05) continue;
      const sx = p.cx, sy = p.cy + size * 0.38 * U.clamp(p.inf);
      c.beginPath(); c.moveTo(sx, sy);
      for (let k = 1; k <= 10; k++) c.lineTo(sx + Math.sin(k * 1.4 + S.t * 3 + l.j) * 7, sy + k * 16);
      c.stroke();
    }
    c.restore();
    for (const l of letters) {
      const p = pos(l); if (p.inf <= 0) continue;
      const sc = Math.max(0, p.inf);
      c.save(); c.globalAlpha = out * U.clamp(sc * 2);
      c.translate(p.cx, p.cy); c.rotate(p.sway); c.scale(sc * (1 + 0.04 * Math.sin(S.t * 3 + l.j)), sc);
      const x = -l.cw / 2, y = size * 0.36;
      // foil gradient
      const g = c.createLinearGradient(-l.cw / 2, -size * 0.6, l.cw / 2, size * 0.4);
      g.addColorStop(0, "#ffd0de"); g.addColorStop(0.22, "#ef6f9b"); g.addColorStop(0.45, "#c2185b");
      g.addColorStop(0.62, "#ff9cc0"); g.addColorStop(0.8, "#d42a6c"); g.addColorStop(1, "#8e0f42");
      c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 22; c.shadowOffsetY = 14;
      c.fillStyle = g; c.fillText(l.ch, x, y);
      c.shadowColor = "transparent";
      // crinkle rim + highlight
      c.lineWidth = 3; c.strokeStyle = "rgba(110,10,50,0.7)"; c.strokeText(l.ch, x, y);
      c.save(); c.translate(-3, -4); c.globalAlpha *= 0.55; c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,0.9)";
      c.beginPath(); c.rect(-l.cw / 2 - 10, -size, l.cw * 0.6, size * 0.75); c.clip(); c.strokeText(l.ch, x, y); c.restore();
      c.restore();
    }
  },
});
