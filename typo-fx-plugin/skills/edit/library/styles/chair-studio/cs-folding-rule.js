// Folding rule: a boxwood carpenter's rule unfolds segment by segment, one word printed on each leaf.
VFX.style({
  id: "cs-folding-rule", name: "Folding Rule", bg: "chair-studio", family: "kinetic",
  fonts: ["Familjen Grotesk", "IBM Plex Mono"],
  desc: "A pale boxwood folding ruler swings open leaf by leaf around brass rivets, each leaf carrying the word being spoken over its millimetre scale.",
  use: "DIY, craft, interior and design content, or any list that unfolds step by step.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 4, 24); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const size = 66, hgt = 106, x0 = 84; let y = 520;
    const font = w => U.font(size, "Familjen Grotesk", w.emph ? 700 : 600);
    // leaves: lay out left to right, wrapping into rows
    const leaves = []; let x = x0;
    pg.words.forEach(w => {
      c.font = font(w); const L = Math.max(150, c.measureText(w.w).width + 56);
      if (x > x0 && x + L > Math.min(1000, edge(y, y + hgt) - 30)) { x = x0; y += hgt + 54; }
      leaves.push({ w, x, y, L }); x += L;
    });
    c.textBaseline = "alphabetic";
    leaves.forEach((lf, i) => {
      const k = S.lt - (lf.w.t0 - 0.12); if (k <= 0) return;
      const ang = (1 - U.outBack(U.clamp(k / 0.42), 1.4)) * -Math.PI / 2;    // swings down from vertical
      c.save(); c.globalAlpha = ex * U.clamp(k * 5);
      c.translate(lf.x, lf.y + hgt / 2); c.rotate(ang);
      // leaf body
      c.shadowColor = "rgba(27,34,39,0.22)"; c.shadowBlur = 14; c.shadowOffsetY = 6;
      c.fillStyle = "#efe4cc"; U.rr(c, 0, -hgt / 2, lf.L, hgt, 6); c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = "rgba(94,58,36,0.45)"; c.lineWidth = 1.5; c.stroke();
      // mm ticks along top edge
      c.fillStyle = "rgba(27,34,39,0.75)";
      for (let t = 10; t < lf.L - 6; t += 8) { const ti = Math.round(t / 8); c.fillRect(t, -hgt / 2, 1.2, ti % 5 === 0 ? 14 : 7); }
      c.font = U.font(11, "IBM Plex Mono", 500); c.fillText(String((i + 1) * 10), lf.L - 30, hgt / 2 - 10);
      c.font = font(lf.w); c.fillStyle = lf.w.emph ? CS.orange : CS.ink;
      c.fillText(lf.w.w, 22, size * 0.42);
      // brass rivet at the joint
      c.fillStyle = "#b08a4a"; c.beginPath(); c.arc(10, 0, 5.5, 0, Math.PI * 2); c.fill();
      c.restore();
    });
  },
});
