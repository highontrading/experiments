// Mission Patch: a big embroidered space-mission patch stitches itself onto his tee: twill
// background, satin-stitch rim with rim lettering, a stitched planet, and the line as satin letters.
VFX.style({
  id: "pvi-mission-patch", name: "Mission Patch", bg: "violet", collection: "poster", family: "format",
  fonts: ["Rubik Mono One", "Space Mono"],
  desc: "A large embroidered mission patch stitches itself onto his chest: woven twill, a satin-stitched rim with orbiting rim text, a stitched ringed planet, and the line filling the middle in raised satin-thread capitals.",
  use: "Team, crew and community lines; 'mission' statements and brand values.",
  needs: [], assets: PVI.A("twill.png", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), tw = S.img(PVI.T + "twill.png");
    const R = 330, cx = S.head.cx, cy = S.head.y1 + 24 + R;
    const k0 = U.outBack(U.inv(0, 0.4, S.lt), 1.4);
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.scale(k0, k0); c.rotate(-0.05);
    // shadow + base cloth
    c.save(); c.shadowColor = "rgba(8,2,30,0.55)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fillStyle = "#1d1360"; c.fill(); c.restore();
    // twill weave
    c.save(); c.beginPath(); c.arc(0, 0, R - 40, 0, Math.PI * 2); c.clip();
    const bg = c.createRadialGradient(-120, -160, 40, 0, 0, R); bg.addColorStop(0, "#3c2aa8"); bg.addColorStop(1, "#160d4a"); c.fillStyle = bg; c.fillRect(-R, -R, R * 2, R * 2);
    if (tw) { c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.65; c.fillStyle = c.createPattern(tw, "repeat"); c.fillRect(-R, -R, R * 2, R * 2); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
    // stitched stars
    c.fillStyle = C.cream; for (let i = 0; i < 26; i++) { const a = U.hash(i) * 6.28, r = 60 + U.hash(i * 3) * (R - 110); c.globalAlpha = 0.9; PVI.sparkleStart(c, Math.cos(a) * r, Math.sin(a) * r, 4 + U.hash(i * 7) * 7); }
    c.globalAlpha = 1;
    // stitched planet low right
    const pg = c.createLinearGradient(140, 150, 260, 300); pg.addColorStop(0, C.tang); pg.addColorStop(1, C.pink);
    c.beginPath(); c.arc(150, 190, 80, 0, Math.PI * 2); c.fillStyle = pg; c.fill();
    c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 2; for (let y = 110; y < 270; y += 7) { c.beginPath(); c.moveTo(60, y); c.lineTo(240, y - 30); c.stroke(); }
    c.restore();
    c.save(); c.translate(150, 190); c.rotate(-0.4); c.beginPath(); c.ellipse(0, 0, 140, 30, 0, 0, Math.PI * 2); c.strokeStyle = C.acid; c.lineWidth = 12; c.stroke(); c.restore();
    // satin rim: dense radial stitches
    const rimP = U.clamp(S.lt / 0.6);
    c.save(); c.lineWidth = 3;
    for (let i = 0; i < 360 * rimP; i += 1.2) {
      const a = -Math.PI / 2 + i / 180 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
      c.strokeStyle = i % 2.4 < 1.2 ? "#ffe94a" : "#f2d22e";
      c.beginPath(); c.moveTo(ca * (R - 44), sa * (R - 44)); c.lineTo(ca * (R - 2), sa * (R - 2)); c.stroke();
    }
    c.restore();
    c.restore();
    // the line: satin capitals in the middle
    const F = s => U.font(s, "Rubik Mono One", 400);
    const G = PVI.stack(c, S.words, { id: "msp", font: F, maxW: 500, maxH: 330, maxSize: 110, lh: 1.08, cy: cy - 30, cx: cx, gap: 0.3, upper: true, capH: 0.72 });
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.3, 0.04); if (k <= 0) return;
      c.font = F(w.size);
      // stitched in from left to right
      c.save(); c.beginPath(); c.rect(w.x - 6, w.base - w.size, (w.width + 12) * k, w.size * 1.3); c.clip();
      c.fillStyle = "#0c0628"; c.fillText(w.t, w.x + 3, w.base + 4);
      const g = c.createLinearGradient(0, w.base - w.size * 0.75, 0, w.base); g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, w.emph ? C.acid : "#f3ecff"); g.addColorStop(1, w.emph ? "#b8d400" : "#bfb3ea");
      c.fillStyle = g; c.fillText(w.t, w.x, w.base);
      // satin thread direction
      c.globalCompositeOperation = "source-atop"; c.strokeStyle = "rgba(60,40,120,0.18)"; c.lineWidth = 1.5;
      for (let x = w.x - w.size; x < w.x + w.width + w.size; x += 5) { c.beginPath(); c.moveTo(x, w.base + 4); c.lineTo(x + w.size * 0.5, w.base - w.size); c.stroke(); }
      c.restore();
    });
    c.restore();
    // rim lettering
    const rim = "✦ VIOLET MISSION ✦ CREW 2026 ✦ AD ASTRA ";
    c.save(); c.globalAlpha = out * U.clamp((S.lt - 0.3) / 0.4); c.translate(cx, cy); c.rotate(-0.05);
    c.font = U.font(26, "Space Mono", 700); c.fillStyle = "#1b1150"; c.textAlign = "center"; c.textBaseline = "middle";
    const lay = PVI.arcLayout(c, rim, R - 23, -Math.PI * 0.95, 3);
    lay.forEach(o => { c.save(); c.rotate(o.a); c.translate(R - 23, 0); c.rotate(Math.PI / 2); c.fillText(o.ch, 0, 0); c.restore(); });
    c.restore();
    PVI.grain(c, S, 0.1);
  },
});
