// Wave Banner: a printed festival banner hangs on two ropes behind him and ripples in the wind;
// the line is screen-printed onto the cloth and the folds shade and bend the letters.
VFX.style({
  id: "pvi-wave-banner", name: "Wave Banner", bg: "violet", collection: "poster", family: "material",
  fonts: ["Alfa Slab One", "Space Mono"],
  desc: "A hot-pink fabric banner hangs on two ropes on the wall behind him and ripples in a slow breeze; the line is screen-printed onto it in cream slab capitals that bend and shade with every fold.",
  use: "Celebrations, slogans and rally-cry lines; welcome and announcement hooks.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Alfa Slab One", 400);
    const BX0 = 40, BX1 = 1040, BY0 = 330;
    const G = PVI.stack(c, S.words, { id: "wbn", font: F, maxW: 880, maxH: 640, maxSize: 190, lh: 1.0, top: 70, gap: 0.24, upper: true, capH: 0.72, cx: 500 });
    const BH = Math.max(320, G.bottom + 50);
    const drop = U.outBack(U.inv(0, 0.5, S.lt), 1.2);
    // flat banner texture
    const L = U.layer("pvi-wbn", 1000, 760), lc = L.c;
    lc.fillStyle = "#ff3d9a"; lc.fillRect(0, 0, 1000, BH);
    lc.fillStyle = "#1b1150"; lc.fillRect(0, 0, 1000, 26); lc.fillRect(0, BH - 26, 1000, 26);
    lc.fillStyle = C.acid; for (let x = 20; x < 1000; x += 60) { lc.beginPath(); lc.arc(x, 13, 6, 0, Math.PI * 2); lc.fill(); }
    lc.font = U.font(18, "Space Mono", 700); lc.fillStyle = C.acid; lc.letterSpacing = "6px"; lc.fillText("VIOLET OPEN AIR  ✦  MAIN STAGE  ✦  ALL WEEKEND", 30, BH - 7); lc.letterSpacing = "0px";
    lc.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.12, 0.02); if (k <= 0) return;
      lc.font = F(w.size); lc.globalAlpha = k;
      lc.fillStyle = "rgba(60,0,40,0.35)"; lc.fillText(w.t, w.x + 4, w.base + 5);
      lc.fillStyle = w.emph ? C.acid : C.cream; lc.fillText(w.t, w.x, w.base);
    });
    lc.globalAlpha = 1;
    PVI.erode(lc, S, 0.35, 185, 1000, 760);
    // ropes
    c.save(); c.globalAlpha = drop; c.strokeStyle = "#e9dcc4"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-10, 250); c.quadraticCurveTo(20, BY0 - 30, BX0 + 10, BY0 + 6); c.moveTo(1090, 250); c.quadraticCurveTo(1060, BY0 - 30, BX1 - 10, BY0 + 6); c.stroke(); c.restore();
    // cloth: vertical strips, displaced + shaded by the wave slope
    const st = 5, amp = 18, t = S.t;
    const wave = x => Math.sin(x * 0.011 - t * 2.1) * amp + Math.sin(x * 0.027 + t * 1.3) * amp * 0.35;
    const slope = x => (wave(x + 2) - wave(x - 2)) / 4;
    c.save(); c.globalAlpha = out * U.clamp(drop * 1.5);
    c.translate(0, -(1 - drop) * 120);
    // drop shadow of the banner on the wall
    c.save(); c.fillStyle = "rgba(8,2,30,0.35)"; c.filter = "blur(16px)"; c.fillRect(BX0 + 20, BY0 + 30, BX1 - BX0, BH); c.restore();
    for (let x = 0; x < 1000; x += st) {
      const sx = BX0 + x, edge = Math.min(1, Math.min(x, 1000 - x) / 160);
      const dy = wave(sx) * edge;
      const scaleY = 1 + Math.abs(slope(sx)) * 0.02;
      c.drawImage(L.cv, x, 0, st, BH, sx, BY0 + dy, st + 0.6, BH * scaleY);
      const sl = slope(sx) * edge;
      c.fillStyle = sl > 0 ? `rgba(255,255,255,${Math.min(0.35, sl * 0.5)})` : `rgba(20,0,30,${Math.min(0.5, -sl * 0.7)})`;
      c.fillRect(sx, BY0 + dy, st + 0.6, BH * scaleY);
    }
    c.restore();
    S.person(c);
    PVI.grain(c, S, 0.12);
  },
});
