// Studio Cat: an elegant ink-line cat pads along the top of the piano in front of the books, pauses for a long
// stretch, then curls up into a loaf with its tail wrapped round, and fades away like ink drying.
FX.def("cs_studio-cat", {
  name: "Studio Cat", cat: "decor",
  desc: "An elegant brush-ink cat pads along the top of the piano in front of the book stacks, stops for a long front-paw stretch, then curls up into a neat ball with its tail wrapped round, a tiny vermilion collar tag catching the light, before fading like drying ink.",
  use: "Cosy, calm, 'make yourself at home' or end-of-video beats; a charming sign-off for creative and lifestyle content.",
  needs: ["cut"],
  params: {},
  pre: 0.02, post: 0.12,
  sfx: [["pv-pop3", 0.0, -22, -0.6], ["pv-tick", 0.12, -27, -0.6], ["pv-tick2", 0.26, -27, -0.6], ["pv-tick", 0.4, -27, -0.6], ["pv-glow", 0.62, -23, -0.6], ["pv-pad", 0.92, -24, -0.6], ["pv-chime", 1.2, -25, -0.6]],
  setup() { const oc = document.createElement("canvas"); oc.width = 1080; oc.height = 800; return { oc, o: oc.getContext("2d") }; },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = L.cb, GY = 650;
    L.cut(true);
    const walkEnd = 0.5;
    const X = -110 + 320 * ioSine(clamp(lt / walkEnd) * 0.5 + 0.5) * 0 + 320 * clamp(lt / walkEnd);
    const st = ioCubic(clamp((lt - 0.5) / 0.14)) * (1 - ioCubic(clamp((lt - 0.8) / 0.12)));   // long front-paw stretch, held
    const cu = ioCubic(clamp((lt - 0.86) / 0.24));                                            // curl up
    const A = clamp(lt / 0.08) * (1 - oCubic(clamp((lt - (d - 0.2)) / 0.17)));
    if (A <= 0) return;
    const walking = lt < walkEnd + 0.02, ph = lt * 15;
    const bob = walking ? Math.sin(ph * 2) * 2.4 : 0, und = walking ? Math.sin(ph * 2 + 1) * 3 : 0;
    const sh = [X + 70 + st * 30, GY - 74 + st * 46 + bob], hip = [X - 56, GY - 76 - st * 34 - und];
    const head = [X + 114 + st * 52, GY - 104 + st * 78 + bob * 0.6];
    const ball = [X + 6, GY - 36];
    const H = [lerp(head[0], ball[0] + 50, cu), lerp(head[1], ball[1] - 4, cu)];
    const mid = [(sh[0] + hip[0]) / 2, (sh[1] + hip[1]) / 2], dx = sh[0] - hip[0], dy = sh[1] - hip[1], len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const pts = [], N = 32;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, al = Math.cos(a), pe = Math.sin(a);
      const th = (23 + 6 * al) * (pe > 0 ? 1 + 0.22 * (1 - al * al) : 0.9);
      const sag = pe > 0 ? 0 : -4 * (1 - al * al);   // slight spine curve
      const px = mid[0] + ux * al * (len / 2 + 22) + nx * (pe * th + sag), py = mid[1] + uy * al * (len / 2 + 22) + ny * (pe * th + sag);
      const bx = ball[0] + Math.cos(a) * 60, by = ball[1] + Math.sin(a) * 35;
      pts.push([lerp(px, bx, cu), lerp(py, by, cu)]);
    }
    // walk cycle: diagonal pairs (near-hind with far-fore, far-hind with near-fore)
    const sw = (o) => walking ? Math.sin(ph + o) * 18 : 0, lift = (o) => walking ? Math.max(0, Math.cos(ph + o)) * 9 : 0;
    const hind = (o, dxx) => { const paw = [hip[0] + dxx + sw(o) - 2, GY - lift(o)];
      return [[hip[0] + dxx + 6, hip[1] + 12], [hip[0] + dxx + 22 + sw(o) * 0.4, hip[1] + 34], [hip[0] + dxx - 10 + sw(o) * 0.7, GY - 22 - lift(o) * 0.6], paw]; };
    const fore = (o, dxx) => { const paw = [sh[0] + dxx + 6 + sw(o) + st * 86, GY - lift(o)];
      return [[sh[0] + dxx - 4, sh[1] + 10], [sh[0] + dxx - 8 + sw(o) * 0.3 + st * 30, sh[1] + 34 - st * 6], paw]; };
    const far = [hind(Math.PI, 8), fore(0, -6)], near = [hind(0, 0), fore(Math.PI, 4)];
    const tw = Math.sin(lt * 4.5 - 0.6) * 14;
    const tail = [[lerp(hip[0] - 18, ball[0] - 54, cu), lerp(hip[1] - 6, ball[1] + 14, cu)],
      [lerp(hip[0] - 76, ball[0] - 70, cu), lerp(hip[1] + 8 - st * 10, ball[1] + 50, cu)],
      [lerp(hip[0] - 50 + tw, ball[0] + 20, cu), lerp(hip[1] - 96 + st * 30, ball[1] + 48, cu)],
      [lerp(hip[0] - 98 + tw * 1.5, ball[0] + 66, cu), lerp(hip[1] - 120 + st * 40, ball[1] + 22, cu)]];
    const o = s.o, OY = 300;   // offscreen covers y 300..1100
    const leg = (P, ex, col) => { o.strokeStyle = o.fillStyle = col; o.lineCap = o.lineJoin = "round";
      for (let i = 0; i < P.length - 1; i++) { o.lineWidth = (i === 0 ? 15 : i === 1 ? 10 : 7.5) + ex; o.beginPath(); o.moveTo(P[i][0], P[i][1] - OY); o.lineTo(P[i + 1][0], P[i + 1][1] - OY); o.stroke(); }
      const pw = P[P.length - 1]; o.beginPath(); o.ellipse(pw[0] + 4, pw[1] - 4 - OY, 8 + ex / 2, 4.5 + ex / 2, 0, 0, 7); o.fill(); };
    const shape = (ex, col, which) => {
      o.strokeStyle = o.fillStyle = col; o.lineCap = o.lineJoin = "round";
      if (which === "far") { if (cu < 0.98) { o.globalAlpha = 1 - cu; far.forEach(P => leg(P, ex, col)); o.globalAlpha = 1; } return; }
      if (cu < 0.98) { o.globalAlpha = 1 - cu; near.forEach(P => leg(P, ex, col)); o.globalAlpha = 1; }
      for (let i = 0; i < 20; i++) { const t1 = i / 20, t2 = (i + 1) / 20;
        const B = (t) => { const m = 1 - t; return [0, 1].map(j => m * m * m * tail[0][j] + 3 * m * m * t * tail[1][j] + 3 * m * t * t * tail[2][j] + t * t * t * tail[3][j]); };
        const p1 = B(t1), p2 = B(t2); o.lineWidth = 13 - 9 * t1 + ex * (1 - 0.6 * t1); o.beginPath(); o.moveTo(p1[0], p1[1] - OY); o.lineTo(p2[0], p2[1] - OY); o.stroke(); }
      o.beginPath();
      for (let i = 0; i <= N; i++) { const p0 = pts[(i - 1 + N) % N], p1 = pts[i % N], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
        if (i === 0) o.moveTo(p1[0], p1[1] - OY);
        o.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6 - OY, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6 - OY, p2[0], p2[1] - OY); }
      o.fill(); if (ex) { o.lineWidth = ex * 1.6; o.stroke(); }
      const nk0 = [lerp(sh[0] + 4, ball[0] + 30, cu), lerp(sh[1] - 10, ball[1] - 4, cu)];
      o.lineWidth = 28 + ex; o.beginPath(); o.moveTo(nk0[0], nk0[1] - OY); o.lineTo(H[0] - 6, H[1] + 6 - OY); o.stroke();
      const fl = 1 - cu * 0.35;
      const ear = (exo, tip) => { o.beginPath(); o.moveTo(H[0] + exo - 12, H[1] - 10 - OY); o.quadraticCurveTo(H[0] + exo + tip[0] - 3, H[1] + tip[1] + 10 - OY, H[0] + exo + tip[0], H[1] + tip[1] - OY); o.quadraticCurveTo(H[0] + exo + tip[0] + 5, H[1] + tip[1] + 14 - OY, H[0] + exo + 12, H[1] - 13 - OY); o.closePath(); o.fill(); if (ex) { o.lineWidth = ex * 0.9; o.stroke(); } };
      ear(-9, [-7, -38 * fl]); ear(12, [7, -36 * fl]);
      o.beginPath(); o.ellipse(H[0], H[1] - OY, 24, 21, 0.1, 0, 7); o.fill(); if (ex) { o.lineWidth = ex * 1.4; o.stroke(); }
      o.beginPath(); o.ellipse(H[0] + 19, H[1] + 7 - OY, 11.5, 8.5, 0.2, 0, 7); o.fill(); if (ex) { o.lineWidth = ex * 1.2; o.stroke(); }
    };
    const INK = "#1d140d", WASH = "#F1E6D3";
    o.clearRect(0, 0, 1080, 800);
    shape(4, INK, "far"); shape(0, "#E2D3BB", "far");
    shape(4.5, INK, "near"); shape(0, WASH, "near");
    g.save(); g.globalAlpha = A;
    // contact shadow on the books + cast shadow on the wall (down-left, away from the window)
    g.save(); g.filter = "blur(7px)"; g.fillStyle = "rgba(18,10,4,.5)"; g.beginPath(); g.ellipse(lerp(X + 10, ball[0] + 6, cu), GY + 1, lerp(118, 82, cu), 6, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.globalAlpha = A * 0.22; g.filter = "brightness(0) blur(9px)"; g.drawImage(s.oc, -34, OY - 26); g.restore();
    g.drawImage(s.oc, 0, OY);
    // face: almond ink eyes (closed arcs once resting), nose, whisker hairlines, the vermilion collar tag
    g.strokeStyle = g.fillStyle = INK; g.lineCap = "round";
    if (cu < 0.4 && st < 0.5) { g.save(); g.translate(H[0] + 9, H[1] - 3); g.rotate(-0.2); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -5, 6, 0); g.quadraticCurveTo(0, 5, -6, 0); g.fill(); g.restore(); }
    else { g.lineWidth = 2.4; g.beginPath(); g.arc(H[0] + 9, H[1] - 4, 5, 0.3, Math.PI - 0.3); g.stroke(); }
    g.beginPath(); g.moveTo(H[0] + 27, H[1] + 3); g.lineTo(H[0] + 31, H[1] + 3); g.lineTo(H[0] + 29, H[1] + 6); g.fill();
    g.lineWidth = 1; g.strokeStyle = "rgba(29,20,13,.7)";
    g.beginPath(); g.moveTo(H[0] + 24, H[1] + 10); g.quadraticCurveTo(H[0] + 40, H[1] + 6, H[0] + 54, H[1] + 8); g.moveTo(H[0] + 24, H[1] + 13); g.quadraticCurveTo(H[0] + 40, H[1] + 14, H[0] + 52, H[1] + 19); g.stroke();
    g.fillStyle = "#E4572E"; g.beginPath(); g.arc(lerp(sh[0] + 30, ball[0] + 38, cu), lerp(sh[1] - 4, ball[1] + 8, cu), 4, 0, 7); g.fill();
    if (cu > 0.9) { const z = clamp((lt - 1.1) / 0.16); g.globalAlpha = A * z; g.font = "italic 400 34px Serif"; g.fillStyle = "#F4EBDD"; g.shadowColor = "rgba(23,17,12,.85)"; g.shadowBlur = 8;
      g.fillText("z", H[0] + 26, H[1] - 44 - z * 10); g.font = "italic 400 26px Serif"; g.fillText("z", H[0] + 46, H[1] - 70 - z * 14); }
    g.restore();
  },
});
