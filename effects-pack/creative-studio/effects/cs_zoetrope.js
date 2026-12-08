// Zoetrope: a brass-and-walnut zoetrope drum rises onto the piano top and spins up; through its slits his laugh plays
// as a looping strip of tiny frames (strobing like the real Victorian toy), then it spins down and drops away.
FX.def("cs_zoetrope", {
  name: "Zoetrope", cat: "person",
  desc: "A brass-and-walnut zoetrope drum rises onto the piano top and spins up; through its slits his own laugh plays as a looping strip of tiny cream-paper frames that strobe like the Victorian toy, then it spins down and drops away.",
  use: "Loops, 'on repeat', animation, the origin of motion pictures or any playful beat that replays a moment.",
  needs: ["cut"],
  params: { from: 180, step: 4, frames: 12 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -20, -0.5], ["pv-thump", 0.14, -18, -0.5], ["pv-riser", 0.18, -23, -0.5], ["tick-tock", 0.3, -24, -0.5], ["pv-shimmer", 0.5, -22, -0.4], ["pv-reverse", 0.98, -21, -0.5], ["pv-swipe", 1.16, -21, -0.5]],
  setup(L) {
    const P = this.params;
    const cv = el("canvas", "", L.IF); cv.width = 360; cv.height = 420; cv.style.cssText = "position:absolute;left:0;top:0;";
    const off = document.createElement("canvas"); off.width = 360; off.height = 420;
    const urls = Array.from({ length: P.frames }, (_, i) => L.cutUrl(P.from + i * P.step));
    const imgs = urls.map(u => { const im = new Image(); im.src = u; return im; });
    // walnut texture
    const wt = document.createElement("canvas"); wt.width = 256; wt.height = 160; const wg = wt.getContext("2d"), r = rng(77);
    const bg = wg.createLinearGradient(0, 0, 0, 160); bg.addColorStop(0, "#4A3220"); bg.addColorStop(1, "#2A1B10"); wg.fillStyle = bg; wg.fillRect(0, 0, 256, 160);
    for (let i = 0; i < 40; i++) { const y = r() * 160; wg.strokeStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,214,160"},${(0.04 + r() * 0.06).toFixed(3)})`; wg.lineWidth = 0.6 + r() * 1.4;
      wg.beginPath(); wg.moveTo(0, y); for (let x = 0; x <= 256; x += 16) wg.lineTo(x, y + Math.sin(x * 0.03 + i) * 3); wg.stroke(); }
    return { cv, c: cv.getContext("2d"), off, og: off.getContext("2d"), urls, imgs, wt, N: P.frames };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = s.c, og = s.og;
    s.urls.forEach(u => L.need(u));
    const END = d - 0.14;                                         // everything gone by here (clean last frames)
    const inP = clamp(spring(lt, 0.6, 13), 0, 1.15);
    const outP = iCubic(clamp((lt - (END - 0.2)) / 0.2));
    if (lt > END) { s.cv.style.display = "none"; return; }
    s.cv.style.display = "block";
    s.cv.style.transform = `translate(10px,${(300 + (1 - inP) * 90 + outP * 160).toFixed(1)}px)`;
    s.cv.style.opacity = (clamp(lt / 0.06) * (1 - clamp(outP * 1.4))).toFixed(3);
    // rotation: angle = integral of speed (spin up 0.16..0.5, hold, spin down from END-0.45)
    const W = 13;                                                 // rad/s at full speed
    const u0 = 0.16, u1 = 0.5, v0 = END - 0.45, v1 = END - 0.1;
    const ang = (t) => { if (t <= u0) return 0; let a = 0;
      const t1 = Math.min(t, u1); a += W * ((t1 - u0) ** 2) / (2 * (u1 - u0));
      if (t > u1) a += W * (Math.min(t, v0) - u1);
      if (t > v0) { const t2 = Math.min(t, v1), dd = v1 - v0; a += W * ((t2 - v0) - ((t2 - v0) ** 2) / (2 * dd)); }
      return a; };
    const rot = ang(lt), speed = (ang(lt + 0.01) - rot) / 0.01;
    c.clearRect(0, 0, 360, 420);
    const CX = 180, TOP = 110, HW = 150, WH = 120, RY = 60;          // drum: centre x, rim y, radius, wall height, ellipse ry
    // shadow on the piano top
    const sg = c.createRadialGradient(165, 372, 10, 165, 372, 180); sg.addColorStop(0, "rgba(24,12,4,.6)"); sg.addColorStop(1, "rgba(24,12,4,0)");
    c.save(); c.translate(165, 372); c.scale(1, 0.16); c.translate(-165, -372); c.fillStyle = sg; c.fillRect(-20, 200, 380, 360); c.restore();
    const brass = (x0, x1) => { const g2 = c.createLinearGradient(x0, 0, x1, 0); g2.addColorStop(0, "#6E4E2A"); g2.addColorStop(0.35, "#C9A06A"); g2.addColorStop(0.72, "#FFF0D2"); g2.addColorStop(1, "#A97B42"); return g2; };
    // walnut base + brass pedestal
    c.fillStyle = "#24170D"; c.beginPath(); c.ellipse(CX, 366, 96, 18, 0, 0, 6.283); c.fill();
    c.fillStyle = c.createPattern(s.wt, "repeat"); c.fillRect(CX - 96, 344, 192, 22);
    c.fillStyle = "#4A3220"; c.beginPath(); c.ellipse(CX, 344, 96, 18, 0, 0, 6.283); c.fill();
    c.fillStyle = "rgba(255,226,180,.14)"; c.beginPath(); c.ellipse(CX + 20, 340, 60, 9, 0, 0, 6.283); c.fill();
    c.fillStyle = brass(CX - 13, CX + 13); c.fillRect(CX - 11, TOP + WH + 20, 22, 344 - (TOP + WH + 20));
    c.fillStyle = brass(CX - 42, CX + 42); c.beginPath(); c.ellipse(CX, 338, 42, 9, 0, 0, 6.283); c.fill();
    // interior (dark), then the far inner wall with the picture strip, strobed: cards sit almost still while frames advance
    c.fillStyle = "#140D07"; c.beginPath(); c.ellipse(CX, TOP, HW, RY, 0, 0, 6.283); c.fill();
    const N = s.N, step = 2 * Math.PI / N;
    const k0 = Math.floor(rot / step), ph = (rot - k0 * step) * 0.25;       // residual drift (strobe)
    const sx = 250, sy = 640, sw = 560, shh = 660;
    c.save(); c.beginPath(); c.ellipse(CX, TOP, HW - 3, RY - 2, 0, 0, 6.283); c.clip();
    for (let j = 0; j < N; j++) {
      const a = j * step + ph;                            // a = 0: back centre
      const z = Math.cos(a); if (z < 0.12) continue;      // far half only
      const x = CX + Math.sin(a) * (HW - 6), yTop = TOP - RY * z + 4;
      const w = 66 * z, h = 88;
      c.fillStyle = `rgb(${(214 + 20 * z) | 0},${(198 + 20 * z) | 0},${(170 + 18 * z) | 0})`; c.fillRect(x - w / 2, yTop, w, h);
      const fi = ((k0 + j) % N + N) % N, im2 = s.imgs[fi];
      if (im2 && im2.complete && im2.naturalWidth) { c.globalAlpha = 0.55 + 0.45 * z; c.drawImage(im2, sx, sy, sw, shh, x - w / 2 + 2, yTop + 4, w - 4, h - 8); c.globalAlpha = 1; }
      c.fillStyle = `rgba(20,10,4,${(0.55 * (1 - z)).toFixed(3)})`; c.fillRect(x - w / 2, yTop, w, h);
    }
    // inner shadow toward the rim
    const ish = c.createRadialGradient(CX, TOP - 10, HW * 0.3, CX, TOP, HW); ish.addColorStop(0, "rgba(10,5,2,0)"); ish.addColorStop(1, "rgba(10,5,2,.55)");
    c.fillStyle = ish; c.fillRect(CX - HW, TOP - RY, HW * 2, RY * 2);
    c.restore();
    // what the eye sees through the near slits: the far wall's strip, strobed into one moving figure
    c.save(); c.beginPath(); c.ellipse(CX, TOP, HW, RY, 0, 0, Math.PI); c.lineTo(CX - HW, TOP + WH); c.ellipse(CX, TOP + WH, HW, RY, 0, Math.PI, 0, true); c.closePath(); c.clip();
    c.fillStyle = "#120B06"; c.fillRect(0, 0, 360, 420);
    for (let q = -2; q <= 2; q++) {
      const cx2 = CX + q * 64 + Math.sin(rot * 0.5) * 2, fi2 = ((k0 + q + 6) % N + N) % N, im3 = s.imgs[fi2];
      const zz = 1 - Math.abs(q) * 0.16, y2 = TOP + RY * 0.86 + 4;
      c.fillStyle = `rgb(${(200 + 34 * zz) | 0},${(184 + 34 * zz) | 0},${(156 + 30 * zz) | 0})`; c.fillRect(cx2 - 30, y2, 60, 78);
      if (im3 && im3.complete && im3.naturalWidth) c.drawImage(im3, sx, sy, sw, shh, cx2 - 28, y2 + 3, 56, 72);
      c.fillStyle = `rgba(16,8,3,${(0.25 + Math.abs(q) * 0.18).toFixed(3)})`; c.fillRect(cx2 - 30, y2, 60, 78);
    }
    c.restore();
    // near wall with slits (upper band), lit from the window side
    const wall = document.createElement("canvas"); wall.width = 360; wall.height = 420; const wg = wall.getContext("2d");
    wg.fillStyle = wg.createPattern(s.wt, "repeat");
    wg.beginPath(); wg.ellipse(CX, TOP, HW, RY, 0, 0, Math.PI); wg.lineTo(CX - HW, TOP + WH); wg.ellipse(CX, TOP + WH, HW, RY, 0, Math.PI, 0, true); wg.closePath(); wg.fill();
    const sh2 = wg.createLinearGradient(CX - HW, 0, CX + HW, 0);
    sh2.addColorStop(0, "rgba(10,5,2,.62)"); sh2.addColorStop(0.35, "rgba(10,5,2,.15)"); sh2.addColorStop(0.72, "rgba(255,226,180,.12)"); sh2.addColorStop(0.86, "rgba(255,236,200,.32)"); sh2.addColorStop(1, "rgba(10,5,2,.42)");
    wg.globalCompositeOperation = "source-atop"; wg.fillStyle = sh2; wg.fillRect(0, 0, 360, 420);
    wg.globalCompositeOperation = "destination-out";
    wg.fillStyle = "#000";
    const NS = 12;
    for (let i = 0; i < NS; i++) {
      const a = rot + (i + 0.5) * 2 * Math.PI / NS;
      const z = Math.cos(a); if (z <= 0.08) continue;
      const x = CX + Math.sin(a) * HW, w = 13 * z, yb = TOP + RY * z;
      wg.fillRect(x - w / 2, yb + 8, w, 66);
    }
    wg.globalCompositeOperation = "source-over";
    const rim = (y, h) => { wg.fillStyle = brass(CX - HW, CX + HW); wg.beginPath(); wg.ellipse(CX, y, HW + 1, RY + 1, 0, 0, Math.PI); wg.lineTo(CX - HW - 1, y + h); wg.ellipse(CX, y + h, HW + 1, RY + 1, 0, Math.PI, 0, true); wg.closePath(); wg.fill(); };
    rim(TOP - 2, 6); rim(TOP + WH - 8, 10);
    // vermilion leader mark on the lower band (rotates with the drum)
    const ls = rot + 0.3, lz = Math.cos(ls);
    if (lz > 0.1) { const lx = CX + Math.sin(ls) * HW; wg.fillStyle = "#E4572E"; wg.fillRect(lx - 9 * lz, TOP + WH + RY * lz - 6, 18 * lz, 8); }
    const mb = clamp((speed - 5) / 10);
    if (mb > 0.01) wg.filter = "none";
    c.save(); if (mb > 0.01) c.filter = `blur(${(mb * 0.9).toFixed(2)}px)`; c.drawImage(wall, 0, 0); c.restore();
    // far rim edge (brass)
    c.strokeStyle = brass(CX - HW, CX + HW); c.lineWidth = 4; c.beginPath(); c.ellipse(CX, TOP, HW, RY, 0, Math.PI, 2 * Math.PI); c.stroke();
    // spindle cap
    c.fillStyle = brass(CX - 8, CX + 8); c.beginPath(); c.ellipse(CX, TOP + 14, 8, 3, 0, 0, 6.283); c.fill();
  },
});
