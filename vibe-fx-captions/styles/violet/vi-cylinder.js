// Cylinder wrap: the line is wrapped around a slowly turning glass cylinder; it rotates so the spoken word faces you, earlier words wrap round the back.
VFX.style({
  id: "vi-cylinder", name: "Cylinder Wrap", bg: "violet", family: "kinetic",
  fonts: ["Syncopate"],
  desc: "Wide capitals wrapped around an invisible rotating cylinder: the drum turns to bring each spoken word to the front while earlier words curve away and show mirrored through the back.",
  use: "Brand statements, slogans and loops: a 3D signature move for intros.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 5, chars: 24 });
    if (!pg) return;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.4, S.lt));
    const size = 76, F = U.font(size, "Syncopate", 700);
    c.font = F;
    const R = 400, cy = VI.capY(S, 1225), tilt = 50, track = size * 0.12, wordGap = size * 0.9;
    // place characters along the circumference (arc length = width)
    const chars = []; let s = 0;
    pg.words.forEach((w, wi) => {
      const t = w.w.toUpperCase(); const w0 = s;
      [...t].forEach(ch => { const cw = c.measureText(ch).width + track; chars.push({ ch, s: s + cw / 2, w }); s += cw; });
      w.s0 = w0; w.s1 = s; s += wordGap;
    });
    // rotation: the active word's centre comes to the front
    let target = 0;
    pg.words.forEach((w, i) => { const k = U.outBack(U.inv(w.t0 - 0.12, w.t0 + 0.3, S.lt), 1.1); const mid = (w.s0 + w.s1) / 2; if (i === 0) target = mid; else target += (mid - target) * k; });
    target += Math.sin(S.t * 0.7) * 8;
    c.save(); c.globalAlpha = out * inK; c.textAlign = "center"; c.textBaseline = "middle";
    // rings
    c.strokeStyle = "rgba(199,182,255,0.35)"; c.lineWidth = 2;
    [-size * 0.85, size * 0.85].forEach(dy => { c.beginPath(); c.ellipse(540, cy + dy, R, tilt, 0, 0, Math.PI * 2); c.stroke(); });
    const draw = (back) => chars.forEach(ch => {
      if (S.lt < ch.w.t0 - 0.05) return;
      const th = (ch.s - target) / R; const cos = Math.cos(th), sin = Math.sin(th);
      if (back ? cos >= 0 : cos < 0) return;
      const appear = U.outCubic(U.inv(ch.w.t0 - 0.05, ch.w.t0 + 0.2, S.lt));
      c.save(); c.translate(540 + R * sin, cy + tilt * cos); c.scale(cos, 1);
      c.font = F;
      if (back) { c.fillStyle = "rgba(199,182,255,0.28)"; }
      else {
        const hot = ch.w.emph ? "#3ff5ff" : "#ffffff";
        c.fillStyle = hot; c.shadowColor = ch.w.emph ? "#3ff5ff" : "#9a7bff"; c.shadowBlur = 20 * cos;
      }
      c.globalAlpha = out * inK * appear * (back ? 1 : 0.35 + 0.65 * cos);
      c.fillText(ch.ch, 0, (1 - appear) * 30); c.restore();
    });
    draw(true);
    // glass body
    const g = c.createLinearGradient(540 - R, 0, 540 + R, 0);
    g.addColorStop(0, "rgba(20,10,60,0.0)"); g.addColorStop(0.5, "rgba(20,10,60,0.35)"); g.addColorStop(1, "rgba(20,10,60,0.0)");
    c.fillStyle = g; c.fillRect(540 - R, cy - size * 0.85, R * 2, size * 1.7);
    draw(false);
    c.restore();
  },
});
