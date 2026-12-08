// Latte Art: a round top-down inset unfolds out of his mug; inside, a stream of steamed milk pours into glossy crema
// and wiggles a rosetta into being, the pull-through draws it into a leaf, then the inset folds back into the mug.
FX.def("cs_latte-art", {
  name: "Latte Art", cat: "decor",
  desc: "A round, top-down inset unfolds out of his mug: a thin stream of steamed milk pours into glossy crema and wiggles a layered rosetta into being, the pull-through draws it into a leaf, then the cup view folds back into his mug.",
  use: "Coffee, craft and barista content, 'the details matter', process moments or any warm, satisfying beat.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.1,
  sfx: [["pv-pop", 0.0, -19], ["pv-glass", 0.04, -22], ["bubble", 0.18, -22], ["pv-pad", 0.2, -24], ["pv-swipe", 0.72, -22], ["pv-chime", 0.84, -21], ["pv-reverse", 0.96, -20]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:600px;top:906px;width:340px;text-align:center;font:500 22px var(--mono);letter-spacing:.22em;color:var(--bone);white-space:nowrap;text-shadow:0 2px 10px rgba(23,15,9,.6)";
    lab.innerHTML = `ROSETTA <span style="opacity:.5">·</span> 8 LAYERS`;
    return { cv, g: cv.getContext("2d"), lab };
  },
  frame(k, L, s) {
    const g = s.g, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const live = lt < d + 0.06; vis(s.lab, live);
    if (!live) return;
    // inset travels from the mug to the free space and back
    const MUG = [664, 1050], C = [770, 660], R = 190;
    const op = lt < 0.24 ? oBack(clamp(lt / 0.24), 1.2) : 1;
    const cl = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const q = clamp(op * (1 - cl), 0, 1.08);
    if (q <= 0.002) { fx(s.lab, 0); return; }
    const cx = lerp(MUG[0], C[0], Math.min(q, 1)), cy = lerp(MUG[1], C[1], Math.min(q, 1)), sc = q;
    // tether from the mug
    g.strokeStyle = `rgba(244,235,221,${(0.55 * clamp(q)).toFixed(3)})`; g.lineWidth = 1.5; g.setLineDash([2, 6]);
    g.beginPath(); g.moveTo(MUG[0] + 10, MUG[1] - 24); g.quadraticCurveTo(cx - 80, (MUG[1] + cy) / 2 + 40, cx - R * sc * 0.5, cy + R * sc * 0.86); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(cx, cy); g.scale(sc, sc);
    // saucer shadow + saucer
    g.save(); g.shadowColor = "rgba(20,10,4,.6)"; g.shadowBlur = 50; g.shadowOffsetX = -14; g.shadowOffsetY = 26;
    const sa = g.createRadialGradient(40, -40, 20, 0, 0, R);
    sa.addColorStop(0, "#FBF6EC"); sa.addColorStop(0.7, "#EDE2D0"); sa.addColorStop(1, "#CDBDA4");
    g.fillStyle = sa; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
    // cup rim (thick ceramic) + inner wall
    const rimR = R * 0.8, inR = R * 0.68;
    const rim = g.createLinearGradient(-rimR, -rimR, rimR, rimR);
    rim.addColorStop(0, "#E2D6C2"); rim.addColorStop(0.55, "#FFFDF8"); rim.addColorStop(1, "#D9CAB2");
    g.save(); g.shadowColor = "rgba(40,22,10,.35)"; g.shadowBlur = 18; g.shadowOffsetX = -6; g.shadowOffsetY = 10;
    g.fillStyle = rim; g.beginPath(); g.arc(0, 0, rimR, 0, 7); g.fill(); g.restore();
    // handle
    g.fillStyle = "#EDE2D0"; g.beginPath(); g.ellipse(rimR + 22, 20, 30, 16, 0.3, 0, 7); g.fill();
    g.fillStyle = "#CDBDA4"; g.beginPath(); g.ellipse(rimR + 24, 22, 14, 6, 0.3, 0, 7); g.fill();
    // coffee surface
    g.save(); g.beginPath(); g.arc(0, 0, inR, 0, 7); g.clip();
    const cr = g.createRadialGradient(10, -10, 4, 0, 0, inR);
    cr.addColorStop(0, "#B07A48"); cr.addColorStop(0.55, "#8C5A30"); cr.addColorStop(0.9, "#5E3A1C"); cr.addColorStop(1, "#3C2410");
    g.fillStyle = cr; g.fillRect(-inR, -inR, inR * 2, inR * 2);
    // crema speckle (deterministic)
    const r = rng(77);
    for (let i = 0; i < 160; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * inR; g.fillStyle = `rgba(${r() < .5 ? "220,170,110" : "70,40,18"},${(0.12 + r() * 0.18).toFixed(2)})`;
      g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1 + r() * 2.2, 0, 7); g.fill(); }
    // rosetta layers appear bottom -> top while the pour sways
    const P0 = 0.18, P1 = 0.72;
    const pour = clamp((lt - P0) / (P1 - P0));
    const pull = ioCubic(clamp((lt - 0.72) / 0.14));
    const milk = "#F6EEE0";
    // the leaf: grows from the base upward as the pitcher walks back
    const Y0 = 92, Y1 = -104;
    const reach = lerp(Y0 + 10, Y1, oCubic(pour));
    const TOP = Math.min(reach, Y0 - 40);
    const hw = (y) => { const u = clamp((Y0 - y) / (Y0 - TOP)); return 92 * Math.pow(Math.sin(Math.PI * u), 0.55) * (1 - 0.38 * u) * clamp((Y0 - TOP) / 120, 0.5, 1); };
    const grow = 0.55 + 0.45 * oCubic(pour);
    g.save();
    
    // crema halo where milk spreads
    g.fillStyle = "rgba(196,150,100,.55)"; g.filter = "blur(6px)";
    g.beginPath(); for (let y = Y0; y >= TOP; y -= 3) g.lineTo(hw(y) * grow + 7, y); for (let y = TOP; y <= Y0; y += 3) g.lineTo(-hw(y) * grow - 7, y); g.fill();
    g.filter = "blur(1.2px)"; g.fillStyle = milk;
    g.beginPath(); for (let y = Y0; y >= TOP; y -= 3) g.lineTo(hw(y) * grow + Math.sin(y * 0.2 + lt * 10) * 1.5, y); for (let y = TOP; y <= Y0; y += 3) g.lineTo(-hw(y) * grow + Math.sin(y * 0.2 - lt * 10) * 1.5, y); g.fill();
    // crema ribs: thin arches, dragged into chevrons by the pull-through
    g.filter = "blur(.8px)"; g.lineCap = "round";
    for (let i = 0; i < 11; i++) {
      const yi = Y0 - 16 - i * 16; if (yi < TOP + 22) break;
      const w = hw(yi) * grow * 0.96, sw = Math.sin(lt * 14 + i * 1.3) * 2.5 * (1 - pull);
      g.beginPath();
      for (let j = 0; j <= 24; j++) { const u = j / 12 - 1, x = u * w;
        const y = yi - 16 * (1 - u * u) + pull * 16 * (1 - Math.abs(u)) + Math.sin(u * 6 + i) * 1.2;
        if (j) g.lineTo(x + sw, y); else g.moveTo(x + sw, y); }
      g.strokeStyle = `rgba(140,88,44,${(0.75 - i * 0.03).toFixed(3)})`; g.lineWidth = 3.4 - i * 0.18; g.stroke();
    }
    g.filter = "none";
    g.restore();
    // heart at the top
    const top = clamp((pour - 0.9) / 0.1);
    if (top > 0) { g.save(); g.filter = "blur(1px)"; g.fillStyle = milk; g.beginPath(); g.ellipse(0, Y1 - 8, 20 * top, 16 * top, 0, 0, 7); g.fill(); g.restore(); }
    // pull-through: a fine line drawn down through the leaf
    if (pull > 0) { g.save(); g.filter = "blur(.6px)"; g.strokeStyle = "rgba(246,238,224,.95)"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(0, Y1 - 14); g.lineTo(0, Y1 - 14 + (Y0 + 20 - Y1) * pull); g.stroke(); g.restore(); }
    // soft glossy highlight from the window
    const hl = g.createRadialGradient(inR * 0.45, -inR * 0.45, 0, inR * 0.45, -inR * 0.45, inR * 0.6);
    hl.addColorStop(0, "rgba(255,248,236,.22)"); hl.addColorStop(1, "rgba(255,248,236,0)");
    g.fillStyle = hl; g.fillRect(-inR, -inR, inR * 2, inR * 2);
    g.restore();
    // inner-wall shadow ring
    g.strokeStyle = "rgba(60,36,16,.35)"; g.lineWidth = 6; g.beginPath(); g.arc(-3, 3, inR + 2, 0, 7); g.stroke();
    // pour stream (from the pitcher above, slightly to the left of the leaf as it sways)
    if (lt > P0 - 0.04 && lt < 0.76) {
      const sx = Math.sin(lt * 14) * 2.5, sy = lerp(Y0 - 10, Y1 + 10, oCubic(pour));
      const sa2 = clamp((lt - (P0 - 0.04)) / 0.05) * (1 - clamp((lt - 0.7) / 0.06));
      g.globalAlpha = sa2;
      const st = g.createLinearGradient(-6, 0, 6, 0); st.addColorStop(0, "#E9DFCF"); st.addColorStop(0.6, "#FFFDF8"); st.addColorStop(1, "#DCCFB9");
      const sp = g.createRadialGradient(sx + 2, sy - 2, 0, sx, sy, 14);
      sp.addColorStop(0, "rgba(255,253,248,1)"); sp.addColorStop(0.5, "rgba(246,238,224,.9)"); sp.addColorStop(1, "rgba(246,238,224,0)");
      g.fillStyle = sp; g.beginPath(); g.arc(sx, sy, 14, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
    g.restore();
    fx(s.lab, clamp((lt - 0.84) / 0.1) * (1 - clamp(cl * 3)), 0, `translateY(${((1 - clamp((lt - 0.84) / 0.12)) * 10).toFixed(1)}px)`);
  },
});
