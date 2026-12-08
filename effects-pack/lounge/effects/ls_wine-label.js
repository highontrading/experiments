// Wine Label: a dark glass bottle rises onto the sofa seat beside him; a letterpress label with an engraved crest and
// vintage year slides in flat, then wraps around the bottle's curve (per-column cylindrical mapping), and the bottle turns.
FX.def("ls_wine-label", {
  name: "Wine Label", cat: "text",
  desc: "A dark glass wine bottle rises onto the velvet beside him; a cream letterpress label with an engraved crest and an amber vintage year slides in flat, wraps around the glass, and turns with the bottle in the lamp light.",
  use: "Ideas that get better with time, premium positioning, 'aged to perfection' or vintage moments, or a classy quote title.",
  needs: [],
  params: { house: "Domaine Lamp Hour", line1: "Worth the", line2: "Wait", year: "2026", foot: "GRAND CRU · 750 ML · 13.5% VOL" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18, -0.5], ["pv-thump", 0.16, -17, -0.5], ["paper", 0.12, -20, -0.4], ["pv-swipe", 0.32, -19, -0.4], ["pv-glass", 0.44, -17, -0.4], ["pv-shimmer", 0.62, -23, -0.3], ["pv-whoosh", 0.98, -21, -0.4]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    return { cv, lab: null };
  },
  makeLabel() {
    const P = this.params, LW = 540, LH = 300;
    const c = document.createElement("canvas"); c.width = LW; c.height = LH; const g = c.getContext("2d"), r = rng(31);
    const bg = g.createLinearGradient(0, 0, 0, LH); bg.addColorStop(0, "#F3EAD7"); bg.addColorStop(1, "#E4D6BB");
    g.fillStyle = bg; g.fillRect(0, 0, LW, LH);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,95,60" : "255,255,255"},${(r() * 0.07).toFixed(3)})`; g.fillRect(r() * LW, r() * LH, 1 + r() * 2, 1); }
    const ink = "#24180F", cx = LW / 2;
    g.strokeStyle = "rgba(36,24,15,.75)"; g.lineWidth = 1.5; g.strokeRect(14, 12, LW - 28, LH - 24);
    g.strokeStyle = "rgba(36,24,15,.35)"; g.lineWidth = 0.8; g.strokeRect(20, 18, LW - 40, LH - 36);
    // engraved crest: ring, monogram, laurel sprigs
    g.save(); g.translate(cx, 64);
    g.strokeStyle = ink; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 0.7; g.beginPath(); g.arc(0, 0, 23, 0, Math.PI * 2); g.stroke();
    g.fillStyle = ink; g.font = "italic 400 28px Serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LH", 0, 1);
    [-1, 1].forEach(sd => { g.save(); g.scale(sd, 1);
      const B = (t) => [(1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * 64 + t * t * 60, (1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 12 + t * t * -26];
      g.lineWidth = 1.1; g.beginPath(); g.moveTo(34, 20); g.quadraticCurveTo(64, 12, 60, -26); g.stroke();
      for (let i = 0; i < 7; i++) { const t = 0.08 + i * 0.13, p0 = B(t), p1 = B(t + 0.01), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        [-1, 1].forEach(side => { g.save(); g.translate(p0[0], p0[1]); g.rotate(ang + side * 0.75); g.beginPath();
          g.moveTo(0, 0); g.quadraticCurveTo(4, -3.2, 9, 0); g.quadraticCurveTo(4, 3.2, 0, 0); g.fillStyle = ink; g.fill(); g.restore(); }); }
      g.restore(); });
    g.restore();
    g.fillStyle = "rgba(36,24,15,.72)"; g.font = "500 13px Mono"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    const sp = (t, x, y, ls) => { const w = [...t].reduce((a, ch) => a + g.measureText(ch).width + ls, -ls); let xx = x - w / 2; [...t].forEach(ch => { g.textAlign = "left"; g.fillText(ch, xx, y); xx += g.measureText(ch).width + ls; }); };
    sp(P.house.toUpperCase(), cx, 116, 4);
    g.fillStyle = ink; g.textAlign = "center"; g.font = "400 50px Serif"; g.fillText(P.line1, cx, 170);
    g.font = "italic 400 74px Serif"; g.fillText(P.line2, cx, 230);
    g.strokeStyle = "rgba(36,24,15,.45)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(cx - 96, 250); g.lineTo(cx - 38, 250); g.moveTo(cx + 38, 250); g.lineTo(cx + 96, 250); g.stroke();
    g.fillStyle = "#E07A22"; g.font = "700 18px Mono"; sp(P.year, cx, 257, 3);
    g.fillStyle = "rgba(36,24,15,.6)"; g.font = "500 11px Mono"; sp(P.foot, cx, 280, 2.2);
    return { c, LW, LH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.lab) s.lab = this.makeLabel();
    const c = s.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    const rin = spring(lt, 0.66, 13), rout = iCubic(clamp((lt - (d - 0.19)) / 0.19));
    const oy = (1 - rin) * 340 + rout * 380, al = clamp(lt / 0.08) * (1 - rout);
    if (al <= 0.003) return;
    const BX = 232, R = 140, TOP = 588, SH0 = 820, SH1 = 950, BOT = 1478, NW = 40;
    c.globalAlpha = al; c.translate(0, oy);
    // contact shadow on the seat cushion (falls right, away from the left lamp)
    c.save(); c.translate(BX + 30, BOT + 2); c.scale(1, 0.12); const cs = c.createRadialGradient(0, 0, 0, 0, 0, 230);
    cs.addColorStop(0, `rgba(16,10,4,${(0.6 * (1 - (1 - rin) * 2)).toFixed(3)})`); cs.addColorStop(1, "rgba(16,10,4,0)");
    c.fillStyle = cs; c.beginPath(); c.arc(0, 0, 230, 0, Math.PI * 2); c.fill(); c.restore();
    // bottle silhouette
    const path = () => { c.beginPath();
      c.moveTo(BX - NW, TOP + 24); c.lineTo(BX - NW, SH0);
      c.bezierCurveTo(BX - NW, SH0 + 70, BX - R, SH1 - 60, BX - R, SH1 + 10);
      c.lineTo(BX - R, BOT - 16); c.quadraticCurveTo(BX - R, BOT, BX - R + 16, BOT);
      c.lineTo(BX + R - 16, BOT); c.quadraticCurveTo(BX + R, BOT, BX + R, BOT - 16);
      c.lineTo(BX + R, SH1 + 10); c.bezierCurveTo(BX + R, SH1 - 60, BX + NW, SH0 + 70, BX + NW, SH0);
      c.lineTo(BX + NW, TOP + 24); c.closePath(); };
    const glass = c.createLinearGradient(BX - R, 0, BX + R, 0);
    glass.addColorStop(0, "#0E0B06"); glass.addColorStop(0.16, "#2A2312"); glass.addColorStop(0.24, "#3B3018"); glass.addColorStop(0.34, "#1C170C");
    glass.addColorStop(0.7, "#14110A"); glass.addColorStop(0.93, "#2A2416"); glass.addColorStop(1, "#0C0905");
    path(); c.fillStyle = glass; c.fill();
    // warm lamp reflection (left) and a parchment rim (right), clipped to the glass
    c.save(); path(); c.clip();
    const turn = lerp(-0.35, 0.18, ioSine(clamp((lt - 0.48) / 0.5)));
    const hx = BX - R * 0.62 + turn * 30;
    const hl = c.createLinearGradient(hx - 16, 0, hx + 16, 0);
    hl.addColorStop(0, "rgba(255,190,120,0)"); hl.addColorStop(0.5, "rgba(255,200,140,.62)"); hl.addColorStop(1, "rgba(255,190,120,0)");
    c.fillStyle = hl; c.fillRect(hx - 16, TOP, 32, BOT - TOP);
    c.fillStyle = "rgba(246,238,223,.16)"; c.fillRect(BX + R * 0.8, SH1, 6, BOT - SH1 - 20);
    const vg = c.createLinearGradient(0, SH0, 0, BOT); vg.addColorStop(0, "rgba(255,220,170,.08)"); vg.addColorStop(0.3, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(8,5,2,.45)");
    c.fillStyle = vg; c.fillRect(BX - R, SH0, 2 * R, BOT - SH0);
    const nh = c.createLinearGradient(BX - NW, 0, BX + NW, 0);
    nh.addColorStop(0.2, "rgba(255,200,140,0)"); nh.addColorStop(0.32, "rgba(255,200,140,.4)"); nh.addColorStop(0.44, "rgba(255,200,140,0)");
    c.fillStyle = nh; c.fillRect(BX - NW, TOP, NW * 2, SH0 - TOP + 60);
    c.restore();
    // foil capsule (walnut with a brass band) and lip
    const fg = c.createLinearGradient(BX - NW - 4, 0, BX + NW + 4, 0);
    fg.addColorStop(0, "#1A110B"); fg.addColorStop(0.3, "#5B3A24"); fg.addColorStop(0.45, "#7A5136"); fg.addColorStop(1, "#160E08");
    c.fillStyle = fg; c.beginPath(); c.roundRect(BX - NW - 4, TOP, (NW + 4) * 2, 190, [10, 10, 4, 4]); c.fill();
    const bg2 = c.createLinearGradient(BX - NW - 4, 0, BX + NW + 4, 0);
    bg2.addColorStop(0, "#6E5228"); bg2.addColorStop(0.35, "#F1D9A4"); bg2.addColorStop(1, "#5E4420");
    c.fillStyle = bg2; c.fillRect(BX - NW - 4, TOP + 150, (NW + 4) * 2, 10);
    c.fillStyle = "rgba(246,238,223,.5)"; c.font = "500 11px Mono"; c.textAlign = "center"; c.fillText("LH", BX, TOP + 60);
    // label: flat card slides in, then wraps the cylinder
    const lab = s.lab, LY = 1050;
    const lin = oExpo(clamp((lt - 0.08) / 0.26));
    const w = ioCubic(clamp((lt - 0.3) / 0.24));
    const rot = (1 - w) * 0 + w * turn;
    if (lin > 0.001) {
      const slide = (1 - lin) * -420, lift = (1 - lin) * 30;
      // flat label casts a soft shadow onto the glass before it wraps
      if (w < 1) { c.fillStyle = `rgba(10,6,2,${(0.35 * (1 - w) * lin).toFixed(3)})`; c.filter = "blur(10px)"; c.fillRect(BX - lab.LW / 2 + slide + 18, LY + 24, lab.LW, lab.LH); c.filter = "none"; }
      const ST = 2, cols = [];
      for (let sx = 0; sx <= lab.LW; sx += ST) {
        const phi = (sx - lab.LW / 2) / R + rot, cz = Math.cos(phi);
        cols.push({ sx, phi, cz, x: BX + lerp(sx - lab.LW / 2 + slide, R * Math.sin(phi), w) });
      }
      for (let i = 0; i < cols.length - 1; i++) {
        const A = cols[i], Bc = cols[i + 1], cz = (A.cz + Bc.cz) / 2, phi = (A.phi + Bc.phi) / 2;
        let a = 1; if (w > 0 && cz < 0.05) a = lerp(1, 0, clamp(w * 1.6)) * clamp((cz + 1) * 2);
        const cw = Bc.x - A.x;
        if (a <= 0.01 || cw <= 0.05) continue;
        const yo = w * 16 * Math.max(cz, 0) - lift;
        c.globalAlpha = al * a;
        c.drawImage(lab.c, A.sx, 0, ST, lab.LH, A.x, LY + yo, cw + 0.4, lab.LH);
        const shade = w * Math.pow(1 - Math.max(cz, 0), 1.4) * 0.85;
        const spec = w * (phi < -0.2 && phi > -1.2 ? Math.sin((phi + 1.2) / 1.0 * Math.PI) * 0.2 : 0);
        if (shade > 0.01) { c.fillStyle = `rgba(20,12,5,${shade.toFixed(3)})`; c.fillRect(A.x, LY + yo, cw, lab.LH); }
        if (spec > 0.01) { c.fillStyle = `rgba(255,214,160,${spec.toFixed(3)})`; c.fillRect(A.x, LY + yo, cw, lab.LH); }
      }
      c.globalAlpha = al;
    }
    c.globalAlpha = 1;
  },
});
