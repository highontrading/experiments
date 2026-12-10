// Synthwave: a scrolling neon grid floor and striped sunset behind him; the words land in sunset-chrome italics with a cyan rim.
VFX.style({
  id: "vi-synthwave", name: "Synthwave", bg: "violet", family: "layout",
  fonts: ["Audiowide"],
  desc: "An eighties outrun scene builds behind him: striped sunset, magenta perspective grid rushing toward camera, and the words slashing in as sunset-gradient italics with a cyan rim.",
  use: "Retro, music, gaming and nostalgia reels, or any line that should feel like a VHS cover.",
  needs: ["cut"],
  render(c, S) {
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.5, S.lt));
    const hz = 1060;                                      // horizon
    c.save(); c.globalAlpha = out * inK;
    // sun
    const sr = 250, sx = 540, sy = hz - 40;
    c.save(); c.beginPath(); c.rect(0, 0, 1080, hz); c.clip();
    const sg = c.createLinearGradient(0, sy - sr, 0, sy + sr * 0.3);
    sg.addColorStop(0, "#ffe66b"); sg.addColorStop(0.5, "#ff7a59"); sg.addColorStop(1, "#ff2fa8");
    c.shadowColor = "#ff4fb0"; c.shadowBlur = 80;
    c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fillStyle = sg; c.fill(); c.shadowBlur = 0;
    // stripes cut out of the sun
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 7; i++) { const y = sy - sr * 0.15 + i * 32 + ((S.t * 20) % 32), h = 4 + i * 2.6; c.fillRect(sx - sr, y, sr * 2, h); }
    c.restore();
    // grid floor
    c.save(); c.beginPath(); c.rect(0, hz, 1080, 1920 - hz); c.clip();
    const fg = c.createLinearGradient(0, hz, 0, 1920); fg.addColorStop(0, "rgba(20,4,40,0.7)"); fg.addColorStop(1, "rgba(30,0,50,0.85)");
    c.fillStyle = fg; c.fillRect(0, hz, 1080, 1920 - hz);
    c.strokeStyle = "#ff3fd8"; c.lineWidth = 3; c.shadowColor = "#ff3fd8"; c.shadowBlur = 14;
    c.beginPath();
    for (let i = -14; i <= 14; i++) { c.moveTo(540 + i * 18, hz); c.lineTo(540 + i * 260, 1920); }
    const sc = (S.t * 0.9) % 1;
    for (let k = 0; k < 14; k++) { const z = (k + 1 - sc); const y = hz + 900 / (z * z * 0.5 + 0.6) - 100; if (y > hz && y < 1920) { c.moveTo(0, y); c.lineTo(1080, y); } }
    c.stroke(); c.shadowBlur = 0;
    // horizon glow
    const hg = c.createLinearGradient(0, hz, 0, hz + 120); hg.addColorStop(0, "rgba(255,90,220,0.6)"); hg.addColorStop(1, "rgba(255,90,220,0)");
    c.fillStyle = hg; c.fillRect(0, hz, 1080, 120);
    c.restore();
    c.restore();
    S.person(c);
    // words
    const { pg } = VI.page(S, { max: 3, chars: 16 });
    if (!pg) return;
    const F = s => U.font(s, "Audiowide", 400);
    const b = VI.block(c, pg.words, { font: F, size: 120, maxW: 860, maxLines: 2, lh: 1.05, cy: VI.capY(S, 1290), upper: true });
    const sz = b.size;
    c.save(); c.globalAlpha = out; c.font = F(sz); c.textBaseline = "alphabetic";
    VI.allWords(b).forEach(w => {
      const k = U.outQuint(U.inv(w.t0 - 0.05, w.t0 + 0.25, S.lt)); if (k <= 0) return;
      c.save(); c.translate(w.x + (1 - k) * -120, w.y); c.transform(1, 0, -0.2, 1, 0, 0);
      c.globalAlpha = out * U.clamp(k * 1.5);
      const g = c.createLinearGradient(0, -sz * 0.8, 0, 0);
      g.addColorStop(0, "#fff7b0"); g.addColorStop(0.45, "#ffb35a"); g.addColorStop(0.55, "#ff4f9a"); g.addColorStop(1, "#c03cff");
      c.lineJoin = "round"; c.lineWidth = sz * 0.1; c.strokeStyle = "#12062a"; c.strokeText(w.w, 0, 0);
      c.shadowColor = "#3ff5ff"; c.shadowBlur = 18; c.lineWidth = sz * 0.035; c.strokeStyle = "#3ff5ff"; c.strokeText(w.w, 0, 0); c.shadowBlur = 0;
      c.fillStyle = g; c.fillText(w.w, 0, 0);
      // speed streak on entry
      if (k < 1) { c.globalAlpha = out * (1 - k); c.fillStyle = "#ffffff"; c.fillRect(-600 * (1 - k), -sz * 0.35, 600 * (1 - k), 4); }
      c.restore();
    });
    c.restore();
  },
});
