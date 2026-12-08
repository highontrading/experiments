// Music Box: a tiny brass music-box movement on a walnut plinth sits on the piano; its pinned cylinder turns, pins
// pluck the steel comb teeth (each tooth flicks and rings), and engraved notes float up into the air from the comb.
FX.def("cs_music-box", {
  name: "Music Box", cat: "decor",
  desc: "A tiny brass music-box movement on a walnut plinth sits on the piano: its pinned cylinder turns, pins pluck the steel comb teeth one by one, each tooth flicks and rings, and little engraved notes drift up from the comb into the sunlit air.",
  use: "Nostalgia, childhood, sweetness, 'little things' or music moments: a delicate, mechanical, analogue beat.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.0, -20, -0.5], ["pv-chime", 0.18, -18, -0.5], ["ding", 0.36, -24, -0.5], ["pv-chime", 0.52, -21, -0.4], ["pv-shimmer", 0.66, -22, -0.3], ["ding", 0.8, -25, -0.5]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 560; cv.height = 420; cv.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;";
    const r = rng(31337), pins = [];
    for (let i = 0; i < 84; i++) pins.push([r() * 6.283, Math.floor(r() * 18)]);
    // walnut grain texture
    const wt = document.createElement("canvas"); wt.width = 420; wt.height = 140; const wg = wt.getContext("2d"), r2 = rng(902);
    const bg = wg.createLinearGradient(0, 0, 0, 140); bg.addColorStop(0, "#4A3220"); bg.addColorStop(1, "#2E1E12"); wg.fillStyle = bg; wg.fillRect(0, 0, 420, 140);
    for (let i = 0; i < 70; i++) { const y = r2() * 140; wg.strokeStyle = `rgba(${r2() < 0.55 ? "12,6,2" : "255,214,160"},${(0.05 + r2() * 0.08).toFixed(3)})`; wg.lineWidth = 0.5 + r2() * 1.6;
      wg.beginPath(); wg.moveTo(0, y); for (let x = 0; x <= 420; x += 14) wg.lineTo(x, y + Math.sin(x * 0.02 + i * 1.3) * 4 + Math.sin(x * 0.07 + i) * 1.2); wg.stroke(); }
    return { cv, c: cv.getContext("2d"), pins, wt };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = s.c;
    const S = 1.08, TX = 25, TY = 290;                       // canvas -> screen; plinth front lands on the piano top (y ~ 650)
    const inP = clamp(spring(lt, 0.6, 14), 0, 1.15), outP = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const al = clamp(lt / 0.06) * (1 - outP);
    s.cv.style.transform = `translate(${TX}px,${(TY + (1 - inP) * 60 + outP * 30).toFixed(1)}px) scale(${(S * (0.93 + 0.07 * Math.min(1, inP))).toFixed(3)})`;
    s.cv.style.filter = "contrast(.97) saturate(.94)"; s.cv.style.opacity = al.toFixed(3);
    const push = ioCubic(clamp((lt - 0.02) / 0.25)) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.28)));
    L.cam({ s: 1 + 0.25 * push, ox: 200, oy: 600 });
    c.clearRect(0, 0, 560, 420);
    const poly = (pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
    // plinth geometry (oblique, from slightly above)
    const FL = 60, FR = 450, FY = 316, BL = 84, BR = 438, BY = 222, FH = 28;
    // contact shadow on the piano top, falling left (window is right)
    c.save(); c.filter = "blur(10px)"; c.fillStyle = "rgba(20,10,3,.7)"; poly([[FL - 30, FY + FH + 2], [FR + 6, FY + FH + 2], [FR - 10, FY + FH + 16], [FL - 50, FY + FH + 18]]); c.fill(); c.restore();
    c.save(); c.filter = "blur(3px)"; c.fillStyle = "rgba(14,6,2,.75)"; c.fillRect(FL - 4, FY + FH - 2, FR - FL + 6, 6); c.restore();
    // walnut plinth: top + front with grain
    c.save(); poly([[BL, BY], [BR, BY], [FR, FY], [FL, FY]]); c.clip(); c.drawImage(s.wt, FL, BY, FR - FL, FY - BY);
    const tg = c.createLinearGradient(FL, 0, FR, 0); tg.addColorStop(0, "rgba(14,6,2,.4)"); tg.addColorStop(0.65, "rgba(255,220,170,0)"); tg.addColorStop(1, "rgba(255,220,170,.22)");
    c.fillStyle = tg; c.fillRect(0, 0, 560, 420); c.restore();
    c.save(); poly([[FL, FY], [FR, FY], [FR, FY + FH], [FL, FY + FH]]); c.clip(); c.drawImage(s.wt, 0, 40, 420, 60, FL, FY, FR - FL, FH);
    const fg = c.createLinearGradient(0, FY, 0, FY + FH); fg.addColorStop(0, "rgba(10,5,2,.2)"); fg.addColorStop(1, "rgba(10,5,2,.6)"); c.fillStyle = fg; c.fillRect(0, FY, 560, FH);
    const fh = c.createLinearGradient(FL, 0, FR, 0); fh.addColorStop(0, "rgba(10,5,2,.35)"); fh.addColorStop(0.8, "rgba(255,226,180,0)"); fh.addColorStop(1, "rgba(255,226,180,.16)"); c.fillStyle = fh; c.fillRect(0, FY, 560, FH); c.restore();
    c.fillStyle = "rgba(255,230,190,.45)"; c.fillRect(FL, FY - 0.5, FR - FL, 1.6);
    c.strokeStyle = "rgba(255,230,190,.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(FR, FY); c.lineTo(BR, BY); c.stroke();
    // brass bedplate with bevel + four slotted screws
    const BP = [[BL + 22, BY + 8], [BR - 14, BY + 8], [FR - 22, FY - 10], [FL + 26, FY - 10]];
    c.save(); c.shadowColor = "rgba(10,5,2,.6)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
    const bp = c.createLinearGradient(0, BY + 8, 0, FY - 8); bp.addColorStop(0, "#9A6E3A"); bp.addColorStop(0.55, "#CFA670"); bp.addColorStop(1, "#7E5830"); poly(BP, bp); c.restore();
    const bh = c.createLinearGradient(FL, 0, FR, 0); bh.addColorStop(0, "rgba(20,10,4,.3)"); bh.addColorStop(0.75, "rgba(255,240,210,0)"); bh.addColorStop(0.93, "rgba(255,244,220,.4)"); bh.addColorStop(1, "rgba(255,244,220,.1)"); poly(BP, bh);
    c.strokeStyle = "rgba(255,240,210,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(BP[3][0], BP[3][1]); c.lineTo(BP[2][0], BP[2][1]); c.stroke();
    const screw = (x, y, r0, a) => { const g = c.createRadialGradient(x - r0 * 0.3, y - r0 * 0.4, 0.5, x, y, r0); g.addColorStop(0, "#FFF0D2"); g.addColorStop(0.5, "#B8915C"); g.addColorStop(1, "#5A3E1E");
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r0, r0 * 0.62, 0, 0, 6.283); c.fill(); c.strokeStyle = "rgba(30,16,6,.85)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - Math.cos(a) * r0 * 0.8, y - Math.sin(a) * r0 * 0.5); c.lineTo(x + Math.cos(a) * r0 * 0.8, y + Math.sin(a) * r0 * 0.5); c.stroke(); };
    screw(BL + 36, BY + 16, 5, 0.6); screw(BR - 28, BY + 16, 5, 2.1); screw(FL + 44, FY - 20, 6, 1.2); screw(FR - 40, FY - 20, 6, 0.2);
    // pinned cylinder
    const CX0 = 118, CX1 = 372, CY = 196, CR = 38;
    const spin = lt * 4.2;
    const sup = (x) => { const g2 = c.createLinearGradient(x - 9, 0, x + 9, 0); g2.addColorStop(0, "#7E5830"); g2.addColorStop(0.6, "#F3D9A6"); g2.addColorStop(1, "#9A6E3A"); c.fillStyle = g2;
      c.beginPath(); c.moveTo(x - 10, BY + 30); c.lineTo(x - 7, CY - 6); c.arc(x, CY - 6, 7, Math.PI, 0); c.lineTo(x + 10, BY + 30); c.closePath(); c.fill();
      c.fillStyle = "#3A2410"; c.beginPath(); c.arc(x, CY - 2, 3, 0, 6.283); c.fill(); };
    c.save(); c.filter = "blur(7px)"; c.fillStyle = "rgba(30,14,4,.6)"; c.beginPath(); c.ellipse((CX0 + CX1) / 2 - 16, CY + CR + 6, (CX1 - CX0) / 2 + 12, 12, 0, 0, 6.283); c.fill(); c.restore();
    sup(CX0 - 16);
    const cg = c.createLinearGradient(0, CY - CR, 0, CY + CR);
    cg.addColorStop(0, "#5A3E1E"); cg.addColorStop(0.12, "#B8915C"); cg.addColorStop(0.26, "#FFF4DC"); cg.addColorStop(0.34, "#E9C68E"); cg.addColorStop(0.6, "#A97B42"); cg.addColorStop(0.86, "#5E4020"); cg.addColorStop(1, "#2E1E10");
    c.fillStyle = cg; c.fillRect(CX0, CY - CR, CX1 - CX0, CR * 2);
    // fine turning marks (fixed, catch light) + window-side brightening
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(${i % 2 ? "255,240,210" : "40,22,8"},.05)`; c.fillRect(CX0, CY - CR + i * 5.4, CX1 - CX0, 1); }
    const cs2 = c.createLinearGradient(CX0, 0, CX1, 0); cs2.addColorStop(0, "rgba(20,10,4,.38)"); cs2.addColorStop(0.6, "rgba(255,240,210,0)"); cs2.addColorStop(0.9, "rgba(255,246,226,.3)"); cs2.addColorStop(1, "rgba(255,246,226,.12)");
    c.fillStyle = cs2; c.fillRect(CX0, CY - CR, CX1 - CX0, CR * 2);
    // collars at both ends
    [CX0 + 3, CX1 - 3].forEach(x => { const g = c.createLinearGradient(x - 4, 0, x + 4, 0); g.addColorStop(0, "#5A3E1E"); g.addColorStop(0.5, "#F3D9A6"); g.addColorStop(1, "#7E5830"); c.fillStyle = g; c.fillRect(x - 4, CY - CR - 1, 8, CR * 2 + 2); });
    // pins: raised steel, travel down the front face toward the comb
    const TEETH = 18, TW = (CX1 - CX0 - 20) / TEETH;
    const plucked = new Float32Array(TEETH);
    for (const [ph, ti] of s.pins) {
      const a = ((ph + spin) % 6.283 + 6.283) % 6.283;           // 0 = top, PI/2 = front-centre
      const px = CX0 + 10 + (ti + 0.5) * TW;
      if (a > 0.12 && a < Math.PI - 0.25) {
        const py = CY - Math.cos(a) * CR, lit = Math.sin(a), L2 = 2.2 + 2.6 * lit;
        c.strokeStyle = `rgba(30,18,8,${(0.55 * lit).toFixed(3)})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px + 0.8, py + 1); c.lineTo(px + 1.6, py + L2 * 0.5 + 1.4); c.stroke();
        c.strokeStyle = "#8E8A84"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - L2 * Math.cos(a) * 0.9 + 0.01); c.stroke();
        const spec = Math.exp(-((a - 0.72) ** 2) * 18);         // passes through the fixed highlight band
        c.fillStyle = `rgba(255,255,250,${(0.4 + 0.6 * spec).toFixed(3)})`; c.beginPath(); c.arc(px, py - L2 * Math.cos(a) * 0.9, 1.3 + 0.9 * spec, 0, 6.283); c.fill();
      }
      const since = ((a - 2.35) + 6.283) % 6.283, tSince = since / 4.2;
      if (tSince < 0.35) plucked[ti] = Math.max(plucked[ti], Math.exp(-tSince * 10));
    }
    // fixed specular band across the cylinder (pins move through it)
    c.save(); c.globalCompositeOperation = "screen"; const sb = c.createLinearGradient(0, CY - CR * 0.82, 0, CY - CR * 0.42);
    sb.addColorStop(0, "rgba(255,240,210,0)"); sb.addColorStop(0.5, "rgba(255,246,226,.55)"); sb.addColorStop(1, "rgba(255,240,210,0)"); c.fillStyle = sb; c.fillRect(CX0 + 8, CY - CR * 0.82, CX1 - CX0 - 16, CR * 0.4); c.restore();
    c.fillStyle = "#B8915C"; c.beginPath(); c.ellipse(CX1, CY, 8, CR, 0, 0, 6.283); c.fill();
    c.fillStyle = "rgba(255,244,220,.55)"; c.beginPath(); c.ellipse(CX1 + 1.5, CY - 5, 3.5, CR * 0.72, 0, 0, 6.283); c.fill();
    sup(CX1 + 16);
    // steel comb: slanted root block (bass end longer), tapered teeth pointing back to the cylinder
    const tipY = CY + CR * 0.74, rootY = (i) => FY - 26 - (i / (TEETH - 1)) * 26;
    c.save(); c.filter = "blur(3px)"; c.fillStyle = "rgba(24,12,4,.55)"; poly([[CX0 + 4, rootY(0) + 18], [CX1 - 2, rootY(TEETH - 1) + 18], [CX1 - 10, tipY + 12], [CX0 + 6, tipY + 12]]); c.fill(); c.restore();
    for (let i = 0; i < TEETH; i++) {
      const x = CX0 + 10 + i * TW + 0.7, w = TW - 1.4, ry = rootY(i);
      const p = plucked[i], vib = p * Math.sin(lt * 150 + i * 1.7) * 3.2 - p * 1.2;
      const ty = tipY + vib;
      const tg2 = c.createLinearGradient(x, 0, x + w, 0); tg2.addColorStop(0, "#5A6168"); tg2.addColorStop(0.18, "#9AA1A8"); tg2.addColorStop(0.82, "#8C949C"); tg2.addColorStop(1, "#3A4048");
      c.fillStyle = tg2; c.beginPath(); c.moveTo(x, ry); c.lineTo(x + w, ry); c.lineTo(x + w * 0.78, ty); c.lineTo(x + w * 0.22, ty); c.closePath(); c.fill();
      const bl = c.createLinearGradient(0, ty, 0, ry); bl.addColorStop(0, "rgba(20,26,34,.45)"); bl.addColorStop(0.55, "rgba(255,255,255,.08)"); bl.addColorStop(1, "rgba(255,255,255,.3)"); c.fillStyle = bl; c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x + w - 1.2, ty + 2, 0.8, ry - ty - 2);
      if (p > 0.05) { c.save(); c.globalCompositeOperation = "screen"; c.shadowColor = "rgba(255,246,226,.9)"; c.shadowBlur = 8;
        c.fillStyle = `rgba(255,250,236,${(0.9 * p).toFixed(3)})`; c.fillRect(x + w * 0.36, ty + 1, w * 0.28, (ry - ty) * 0.75);
        c.beginPath(); c.arc(x + w / 2, ty + 1, 2.4 * p + 0.6, 0, 6.283); c.fill(); c.restore(); }
    }
    const blk = c.createLinearGradient(0, -1, 0, 1); blk.addColorStop(0, "#E9ECEE"); blk.addColorStop(1, "#4A5058");
    c.save(); c.fillStyle = "#5E666E"; poly([[CX0 - 4, rootY(0) - 2], [CX1 + 4, rootY(TEETH - 1) - 2], [CX1 + 4, rootY(TEETH - 1) + 16], [CX0 - 4, rootY(0) + 16]]); c.fill();
    const bg2 = c.createLinearGradient(CX0, 0, CX1, 0); bg2.addColorStop(0, "rgba(20,24,30,.35)"); bg2.addColorStop(0.85, "rgba(255,255,255,.05)"); bg2.addColorStop(1, "rgba(255,255,255,.3)"); c.fillStyle = bg2; c.fill(); c.restore();
    c.strokeStyle = "rgba(240,244,246,.75)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(CX0 - 4, rootY(0) - 1.5); c.lineTo(CX1 + 4, rootY(TEETH - 1) - 1.5); c.stroke();
    [[CX0 + 18, rootY(1) + 8], [CX1 - 18, rootY(TEETH - 2) + 8]].forEach(([x, y]) => { const g = c.createRadialGradient(x - 1.5, y - 2, 0.5, x, y, 5.5); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#9AA2AA"); g.addColorStop(1, "#2E343A");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 5.5, 0, 6.283); c.fill(); c.strokeStyle = "rgba(20,24,30,.9)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 4, y + 1); c.lineTo(x + 4, y - 1); c.stroke(); });
    // governor: worm + two-blade air brake, motion-blurred
    const gx = BR - 34, gy = BY + 50, fa = lt * 55;
    c.fillStyle = "#7E5830"; c.fillRect(gx - 2, gy - 26, 4, 44);
    c.save(); c.translate(gx, gy - 12);
    for (let q = 0; q < 6; q++) { const aa = fa - q * 0.09, w2 = 24 * Math.cos(aa), al2 = 0.42 * (1 - q / 6);
      c.fillStyle = `rgba(233,198,142,${al2.toFixed(3)})`; c.fillRect(Math.min(0, w2), -9, Math.abs(w2), 16); c.fillRect(Math.min(0, -w2), -9, Math.abs(w2), 16); }
    c.fillStyle = "rgba(233,198,142,.18)"; c.beginPath(); c.ellipse(0, -1, 25, 9, 0, 0, 6.283); c.fill();
    c.fillStyle = "#F3D9A6"; c.beginPath(); c.arc(0, -1, 3, 0, 6.283); c.fill(); c.restore();
    for (let i = 0; i < 6; i++) { const yy = gy + 6 + ((i * 4 + lt * 60) % 24); c.fillStyle = `rgba(255,236,200,${(0.25 + 0.3 * Math.sin(i)).toFixed(3)})`; c.fillRect(gx - 4, yy, 8, 1.2); }
    // fine grain over the metal
    c.save(); c.globalCompositeOperation = "source-atop"; const nr = rng(k.F * 7 + 3);
    for (let i = 0; i < 1500; i++) { c.fillStyle = nr() < 0.5 ? "rgba(0,0,0,.1)" : "rgba(255,240,220,.07)"; c.fillRect(nr() * 560, 140 + nr() * 220, 1.4, 1.4); }
    c.restore();
    // notes: one per pluck, engraved cream glyphs rising toward the window, gone before the HUD band
    const note = (kind, sc) => {
      c.save(); c.scale(sc, sc);
      c.beginPath(); c.ellipse(0, 0, 7.5, 5.2, -0.42, 0, 6.283); c.fill();
      c.fillRect(5.4, -30, 2.2, 29);
      if (kind === 1) { c.beginPath(); c.moveTo(7.6, -30); c.bezierCurveTo(17, -22, 18, -14, 12, -6); c.bezierCurveTo(14, -14, 12, -20, 7.6, -22); c.fill(); }
      if (kind === 2) { c.save(); c.translate(18, -6); c.beginPath(); c.ellipse(0, 0, 7.5, 5.2, -0.42, 0, 6.283); c.fill(); c.fillRect(5.4, -30, 2.2, 29); c.restore();
        c.beginPath(); c.moveTo(5.4, -30); c.lineTo(25.6, -36); c.lineTo(25.6, -30); c.lineTo(5.4, -24); c.fill(); }
      c.restore(); };
    const NT = [[0.14, 4, 1], [0.27, 11, 2], [0.39, 7, 1], [0.5, 14, 0], [0.61, 2, 2], [0.72, 9, 1], [0.82, 16, 1]];
    NT.forEach(([t0, ti, kind], n) => {
      const age = lt - t0; if (age < 0) return;
      const life = Math.min(0.62, d - 0.2 - t0), p = age / life; if (p > 1 || life <= 0) return;
      const x = CX0 + 10 + (ti + 0.5) * TW + oCubic(p) * 150 + Math.sin(age * 6 + n) * 7;
      const y = tipY - 14 - oCubic(p) * 62 + Math.sin(age * 9 + n * 2) * 3;
      const a = Math.min(1, p * 5) * (1 - iCubic(clamp((p - 0.45) / 0.55))) * al;
      c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(Math.sin(age * 5 + n) * 0.22);
      const sc = 0.95 + 0.2 * oCubic(p);
      c.save(); c.translate(2, 3); c.filter = "blur(2px)"; c.fillStyle = "rgba(20,10,3,.55)"; note(kind, sc); c.restore();
      c.fillStyle = n === 3 ? "#E4572E" : "#F4EBDD"; note(kind, sc);
      c.restore();
    });
  },
});
