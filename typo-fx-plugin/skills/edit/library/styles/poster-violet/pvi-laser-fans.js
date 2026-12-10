// Laser Fans: festival lasers in haze: fans of thin green, pink and violet beams sweep from behind
// him, and every word is traced by a laser as a glowing outline that then fills with light.
VFX.style({
  id: "pvi-laser-fans", name: "Laser Fans", bg: "violet", collection: "poster", family: "reveal",
  fonts: ["Audiowide", "Space Mono"],
  desc: "The studio fills with stage haze while fans of thin mint, pink and violet laser beams sweep from behind him; every word is traced by a laser as a glowing outline and then floods with light.",
  use: "Club, festival and launch-night lines; high-energy reveals.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.fillStyle = `rgba(6,3,20,${0.6 * k0})`; c.fillRect(0, 0, 1080, 1920);
    // haze
    const hz = c.createRadialGradient(540, 1500, 50, 540, 1300, 1000); hz.addColorStop(0, "rgba(140,110,255,0.35)"); hz.addColorStop(1, "rgba(140,110,255,0)"); c.fillStyle = hz; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    // beams: two fans from the floor behind him
    c.save(); c.globalCompositeOperation = "screen";
    const fans = [[S.body.cx - 60, S.map(0, 1480)[1], C.mint, 1], [S.body.cx + 60, S.map(0, 1480)[1], C.pink, -1]];
    fans.forEach(([fx, fy, col, dir], f) => {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + dir * (Math.sin(S.t * 1.1 + f) * 0.5) + (i - 4) * 0.12;
        const x2 = fx + Math.cos(a) * 2200, y2 = fy + Math.sin(a) * 2200;
        c.globalAlpha = k0 * (0.5 + 0.3 * Math.sin(S.t * 7 + i));
        c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 14;
        c.beginPath(); c.moveTo(fx, fy); c.lineTo(x2, y2); c.stroke();
      }
    });
    c.restore();
    // words: laser-traced outline then fill
    const F = s => U.font(s, "Audiowide", 400);
    const G = PVI.stack(c, S.words, { id: "lsr", font: F, maxW: 960, maxH: 840, maxSize: 210, lh: 1.0, top: 320, gap: 0.24, upper: true, capH: 0.72 });
    c.save(); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    G.all.forEach((w, i) => {
      const ph = S.lt - (w.t0 - 0.04); if (ph <= 0) return;
      const trace = U.clamp(ph / 0.3), fill = U.clamp((ph - 0.2) / 0.3);
      c.font = F(w.size); const col = w.emph ? C.acid : [C.mint, "#ff7ad0", "#b59cff"][i % 3];
      const per = w.width * 4.5;
      c.save(); c.globalAlpha = out; c.setLineDash([per * trace, per]); c.lineDashOffset = 0;
      c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 18;
      c.strokeText(w.t, w.x, w.base); c.setLineDash([]);
      if (fill > 0) { c.globalAlpha = out * fill * 0.9; c.fillStyle = "#ffffff"; c.shadowBlur = 30; c.fillText(w.t, w.x, w.base); c.globalAlpha = out * fill * 0.35; c.fillStyle = col; c.fillText(w.t, w.x, w.base); }
      c.restore();
      // laser tracer dot
      if (trace < 1) { c.save(); c.globalAlpha = out; c.fillStyle = "#fff"; c.shadowColor = col; c.shadowBlur = 30; c.beginPath(); c.arc(w.x + w.width * trace, w.base - w.size * 0.36, 9, 0, Math.PI * 2); c.fill(); c.restore(); }
    });
    c.restore();
    S.person(c);
    // laser light spilling on him
    c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.18 * k0 * (0.7 + 0.3 * Math.sin(S.t * 6)); c.filter = "sepia(1) hue-rotate(250deg) saturate(4)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    PVI.grain(c, S, 0.12);
  },
});
