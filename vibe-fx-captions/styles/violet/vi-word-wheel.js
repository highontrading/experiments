// Word wheel: a vertical picker drum; each new word rolls into the lit centre slot while spoken words rotate up and away over the top.
VFX.style({
  id: "vi-word-wheel", name: "Word Wheel", bg: "violet", family: "kinetic",
  fonts: ["Space Grotesk", "JetBrains Mono"],
  desc: "A vertical picker drum: every spoken word rolls up into a lit centre slot, and the previous words tilt back and fade over the top of the wheel.",
  use: "Lists, step-by-step tips and rhythmic voiceovers: the eye always knows the current word.",
  needs: [],
  render(c, S) {
    const ws = S.words; if (!ws.length) return;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.35, S.lt));
    let pos = -1;
    ws.forEach(w => { pos += U.outBack(U.inv(w.t0 - 0.08, w.t0 + 0.24, S.lt), 1.3); });
    const cy = VI.capY(S, 1230), R = 300, step = 0.42;        // radians per word
    const F = s => U.font(s, "Space Grotesk", 700);
    c.save(); c.globalAlpha = out * inK;
    // selection band
    const bh = 150;
    const g = c.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2);
    g.addColorStop(0, "rgba(255,63,216,0.0)"); g.addColorStop(0.5, "rgba(122,60,255,0.28)"); g.addColorStop(1, "rgba(255,63,216,0.0)");
    c.fillStyle = g; c.fillRect(70, cy - bh / 2, 940, bh);
    c.strokeStyle = "rgba(199,182,255,0.6)"; c.lineWidth = 2;
    [cy - bh / 2, cy + bh / 2].forEach(y => { c.beginPath(); c.moveTo(110, y); c.lineTo(970, y); c.stroke(); });
    // chevrons
    c.fillStyle = "#ff3fd8";
    [[96, 1], [984, -1]].forEach(([x, d]) => { c.beginPath(); c.moveTo(x, cy - 16); c.lineTo(x + 18 * d, cy); c.lineTo(x, cy + 16); c.closePath(); c.fill(); });
    c.textAlign = "center"; c.textBaseline = "middle";
    ws.forEach((w, i) => {
      if (S.lt < w.t0 - 0.08) return;
      const a = (i - pos) * step;                  // 0 = centre, negative = rotated up
      if (a < -1.45 || a > 1.2) return;
      const y = cy + R * Math.sin(a), sc = Math.cos(a);
      const t = w.w.toUpperCase();
      const size = U.fit(c, t, 820, 124, F, 30);
      c.save(); c.translate(540, y); c.scale(1, sc);
      c.font = F(size);
      const centre = U.clamp(1 - Math.abs(a) / step);
      c.globalAlpha = out * inK * U.clamp(0.15 + 0.85 * sc * sc) * (0.4 + 0.6 * centre);
      c.fillStyle = centre > 0.5 ? (w.emph ? "#3ff5ff" : "#ffffff") : "#c7b6ff";
      if (centre > 0.5) { c.shadowColor = w.emph ? "#3ff5ff" : "#a37dff"; c.shadowBlur = 30 * centre; }
      c.fillText(t, 0, 0);
      c.restore();
    });
    // index readout
    const act = Math.max(0, U.activeIdx(ws, S.lt));
    c.font = U.font(24, "JetBrains Mono", 500); c.fillStyle = "rgba(199,182,255,0.8)"; c.textAlign = "right";
    c.fillText(String(act + 1).padStart(2, "0") + " / " + String(ws.length).padStart(2, "0"), 970, cy + bh / 2 + 36);
    c.restore();
  },
});
