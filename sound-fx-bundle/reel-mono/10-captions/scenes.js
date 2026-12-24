// 10 CAPTIONS: nothing is on screen until it makes a sound. Act one is a dark room, act two a cinema.
"use strict";
const FL = 1290;
// visibility of a thing: draws on at its sound, glows, then rests dim until the light goes on
const vis = (k, t, rest = 0.34) => { const u = U(k, t); return u < 0 ? 0 : Math.max(sine(u / 0.15) * decay(u - 0.9, 0.7) * (u < 0.9 ? 1 : 1), u < 0.9 ? sine(u / 0.15) : 0, rest); };
const dr = (k, t, d = 0.7) => eOut(U(k, t) / d);
const SC = window.SC = {};
function room(t) {
  const lit = t >= E("on").hit && t < E("off").hit ? 1 : 0, uL = U("on", t), up = Math.max(lit, 0);
  const A = (k, rest) => Math.max(vis(k, t, rest), lit);
  const open = eIO((t - 11.0) / 0.55) * (1 - 0.0), gust = env(t, 11.0, 13.2, 0.4, 0.9);
  if (lit) { const f = clamp(uL / 0.05); g.save(); g.globalAlpha *= f; const gr = g.createRadialGradient(440, 1000, 20, 440, 1000, 620); gr.addColorStop(0, "rgba(255,255,255,0.30)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 540, W, 810); g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.moveTo(388, 988); g.lineTo(492, 988); g.lineTo(600, 1098); g.lineTo(280, 1098); g.fill(); g.restore(); }
  // window and rain
  const w = A("rain", 0.55), d = dr("rain", t);
  fade(w, () => { poly([[80, 590], [330, 590], [330, 900], [80, 900]], d, 5, 1, true); poly([[205, 590], [205, 900]], d, 3); poly([[80, 745], [330, 745]], d, 3); line(64, 912, 346, 912, 6, d);
    const ra = t < 8.3 ? 1 : 1 - sine((t - 8.3) / 1.2) * 0.85; g.save(); g.beginPath(); g.rect(84, 594, 242, 302); g.clip(); for (let i = 0; i < 46; i++) { const sp = 700 + hash(i) * 500, y = 560 + ((t * sp + hash(i, 2) * 400) % 400), x = 70 + hash(i, 3) * 300 - (y - 560) * 0.12; line(x, y, x - 4, y + 26 + hash(i, 4) * 18, 2.2, (0.3 + 0.6 * hash(i, 5)) * d * ra); } g.restore(); });
  // clock
  fade(A("clock"), () => { const n = E("clock").onsets.filter((o) => o <= Math.min(t, 5.0)).length, k = dr("clock", t, 0.5), l = E("clock").onsets.filter((o) => o <= t).pop() || t; arc(500, 672, 74, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(500 + Math.cos(a) * 60, 672 + Math.sin(a) * 60, 500 + Math.cos(a) * 66, 672 + Math.sin(a) * 66, 3, k); } const a = -Math.PI / 2 + (n + (n ? back(clamp((t - l) / 0.12)) - 1 : 0)) * Math.PI / 30 + 0.6; line(500, 672, 500 + Math.cos(a) * 56, 672 + Math.sin(a) * 56, 3, k); line(500, 672, 500 - 30, 672 - 22, 6, k); line(500, 672, 500 + 12, 672 - 46, 5, k); circle(500, 672, 6, 0, k); });
  // table, phone, lamp
  const buzz = E("phone").onsets.length && t > E("phone").hit && t < E("phone").hit + 1.24 ? clamp(level(t) * 3) : 0;
  fade(A("phone"), () => { const k = dr("phone", t); poly([[300, 1100], [690, 1100]], k, 7); poly([[330, 1100], [330, FL]], k, 5); poly([[660, 1100], [660, FL]], k, 5); const x = 590 + Math.sin(t * 190) * 6 * buzz; at(x, 1086, 1, () => { box(0, 0, 100, 16, 6, 1, buzz > 0.05 ? 1 : 0.1, 4); }); for (let i = 0; i < 3; i++) { arc(590, 1070, 62 + i * 26, -Math.PI * 0.78, -Math.PI * 0.22, 4, buzz * (1 - i * 0.28)); } });
  fade(lit, () => { poly([[404, 924], [476, 924], [506, 988], [374, 988]], 1, 5, 1, true); line(440, 988, 440, 1088, 5); line(406, 1096, 474, 1096, 8); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.moveTo(404, 924); g.lineTo(476, 924); g.lineTo(506, 988); g.lineTo(374, 988); g.fill(); });
  // footsteps walk to the door
  E("steps").onsets.slice(0, 4).forEach((o, i) => { const u = t - o; if (u < 0) return; const x = 150 + i * 160, a = Math.max(lit * 0.5, 0.3 + 0.7 * decay(u, 0.6)) * (t > 10.2 && !lit ? 0.6 : 1); fade(a, () => { g.save(); g.translate(x, FL + 26 + (i % 2 ? 16 : -2)); g.scale(1, 0.42); g.fillStyle = WHITE; g.beginPath(); g.ellipse(14, 0, 34, 20, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-36, 0, 15, 15, 0, 0, 7); g.fill(); g.restore(); }); g.save(); g.translate(x, FL + 26); g.scale(1, 0.3); ripple(0, 0, u, 40, 130, 0.5, 5); g.restore(); });
  line(60, FL, 1020, FL, 4, Math.max(0.5 * sine((t - 6.4) / 0.4), lit));
  // door
  const kn = E("knock").onsets, hot = Math.max(0, ...kn.map((o) => decay(t - o, 0.09)));
  fade(A("knock"), () => { const k = dr("knock", t, 0.5); poly([[748, FL], [748, 760], [972, 760], [972, FL]], k, 6); fade(open * 0.9, () => { g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(752, 764, 216, FL - 766); for (let i = 0; i < 5; i++) circle(780 + hash(i) * 160, 800 + hash(i, 2) * 160, 3, 0, 1); circle(910, 830, 26, 0, 1); });
    g.save(); g.translate(760, 772); g.transform(lerp(1, 0.2, open), -0.3 * open, 0, 1, hot * 5, 0); g.fillStyle = "#000"; g.fillRect(0, 0, 200, FL - 776); g.strokeStyle = WHITE; g.globalAlpha *= k; g.lineWidth = 5; g.strokeRect(0, 0, 200, FL - 776); g.lineWidth = 3; g.strokeRect(30, 34, 140, 180); g.strokeRect(30, 248, 140, 220); circle(178, 262, 9, 0, 1); g.restore();
    for (const o of kn) { const u = t - o; if (u > 0 && u < 0.35) for (let i = 0; i < 3; i++) line(736 - eOut(u / 0.35) * 60, 960 + (i - 1) * 46, 706 - eOut(u / 0.35) * 60, 960 + (i - 1) * 62, 5, 1 - u / 0.35); } const ul = U("lock", t); ripple(938, 1034, ul, 14, 90, 0.45, 5); });
  // wind and flying pages
  for (let i = 0; i < 9; i++) { const p = ((t - 11) * (0.55 + hash(i) * 0.3) + hash(i, 2)) % 1, x = lerp(820, -160, p), y = 780 + i * 52, pts = []; for (let q = 0; q <= 14; q++) pts.push([x + q * 16, y + Math.sin((x + q * 16) / 70 + i) * 14]); poly(pts, 1, 3, gust * 0.7 * Math.sin(Math.PI * p)); }
  for (let i = 0; i < 4; i++) { const u = t - 11.5 - i * 0.16, q = clamp(u / 2.0); if (u < 0 || q >= 1) continue; const x = lerp(500, 120 + i * 60, eOut(q)), y = 1060 - Math.sin(Math.PI * q) * (300 - i * 40) + q * 190; g.save(); g.translate(x, y); g.rotate(u * 3 + i); g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(u * 6 + i))); g.fillStyle = "#000"; g.strokeStyle = WHITE; g.lineWidth = 4; g.beginPath(); g.rect(-34, -44, 68, 88); g.fill(); g.stroke(); for (let l = 0; l < 4; l++) line(-20, -24 + l * 16, 20, -24 + l * 16, 3, 0.7); g.restore(); }
  fade(decay(uL, 0.08) * (uL >= 0 ? 0.6 : 0), () => { g.fillStyle = WHITE; g.fillRect(0, 540, W, 810); });
}
function cinema(t) {
  const up = U("proj", t), us = U("stop", t), ue = t - 26.6, X = CX, Y = 805, SW = 800, SH = 420, on = up < 0 ? 0 : us > 0.9 ? Math.max(0, sine(ue / 0.3)) : 1;
  const flick = us > 0 && us < 0.9 ? 1 : 0.88 + 0.12 * hash(Math.floor(t * 18));
  // beam
  fade(on * flick * (us > 0 && ue < 0 ? 1 - us : 1), () => { const gr = g.createLinearGradient(0, 1340, 0, 820); gr.addColorStop(0, "rgba(255,255,255,0.34)"); gr.addColorStop(1, "rgba(255,255,255,0.03)"); g.fillStyle = gr; g.beginPath(); g.moveTo(CX - 8, 1345); g.lineTo(CX + 8, 1345); g.lineTo(X + SW / 2, Y + SH / 2); g.lineTo(X - SW / 2, Y + SH / 2); g.fill(); });
  poly([[X - SW / 2, Y - SH / 2], [X + SW / 2, Y - SH / 2], [X + SW / 2, Y + SH / 2], [X - SW / 2, Y + SH / 2]], eOut(up / 0.6), 5, 1, true);
  g.save(); g.beginPath(); g.rect(X - SW / 2, Y - SH / 2, SW, SH); g.clip(); g.translate(X, Y);
  const cd = [["c3", "3"], ["c2", "2"], ["c1", "1"]].filter(([k]) => t >= E(k).hit).pop();
  if (up > 0.4 && t < E("sea").hit) { circle(0, 0, 150, 0.8, 0, 4); circle(0, 0, 130, 0.5, 0, 3); line(-400, 0, 400, 0, 2, 0.5); line(0, -210, 0, 210, 2, 0.5); if (cd) { const u = U(cd[0], t); g.save(); g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 460, -Math.PI / 2, -Math.PI / 2 + u / 0.9 * 6.283); g.fill(); g.restore(); head(cd[1], 0, 0, 250); } }
  if (t >= E("sea").hit && us < 0.95) { const ub = U("braam", t), v = us > 0 ? 25.4 + us - us * us / 2 : t, big = eIO(ub / 1.0); at(0, us > 0 ? Math.sin(us * 40) * 20 * (1 - us) + us * us * 300 : 0, 0.92, () => {
      circle(-330, -128, 44, 1, 0, 4);
      if (big > 0) { const k = 1 + 0.03 * Math.sin(v * 3); g.save(); g.translate(lerp(240, 0, big) + Math.sin(v * 2) * 8, 185); g.scale(1, Math.max(0.01, big) * k); g.strokeStyle = WHITE; g.lineCap = g.lineJoin = "round"; g.lineWidth = 5;
        g.beginPath(); g.moveTo(480, 60); g.lineTo(480, -330); g.bezierCurveTo(330, -400, 120, -385, 40, -262); g.bezierCurveTo(26, -232, 52, -214, 78, -230); g.bezierCurveTo(128, -258, 196, -216, 192, -150); g.bezierCurveTo(186, -70, 60, -14, -170, 6); g.bezierCurveTo(-270, 14, -380, 24, -480, 34); g.lineTo(-480, 60); g.closePath(); g.fillStyle = "#000"; g.fill(); g.stroke();
        g.lineWidth = 3; g.globalAlpha *= 0.65; for (let q = 0; q < 4; q++) { const d = q * 58; g.beginPath(); g.moveTo(480, -285 + d * 1.1); g.bezierCurveTo(380, -340 + d * 1.1, 262 + d * 0.5, -300 + d, 250 + d * 0.62, -170 + d * 0.5); g.bezierCurveTo(240 + d * 0.7, -90 + d * 0.3, 190 + d, -40 + d * 0.1, 90 + d * 1.2, 0); g.stroke(); } g.restore();
        for (let i = 0; i < 16; i++) { const f = (v * 0.8 + hash(i)) % 1; circle(70 - hash(i, 2) * 90 + Math.sin(i) * 20, 185 - 250 * big + f * 150 - 20, 2.5 + hash(i, 3) * 4, 0, big * (1 - f)); } }
      for (let r = 0; r < 5; r++) poly(Array.from({ length: 61 }, (_, i) => { const x = -450 + i * 15; return [x, 90 + r * 38 + Math.sin(x / 62 + v * 2 + r) * (8 + r * 2)]; }), 1, 3.5, 0.45 + r * 0.13);
      const bx = -210 + Math.sin(v * 0.7) * 16, by = 78 + Math.sin(v * 2 + 1) * 9 - big * 20; g.save(); g.translate(bx, by); g.rotate(Math.sin(v * 2) * 0.08 - big * 0.12); g.fillStyle = "#000"; g.beginPath(); g.moveTo(-54, 0); g.lineTo(54, 0); g.lineTo(34, 28); g.lineTo(-34, 28); g.closePath(); g.fill(); g.strokeStyle = WHITE; g.lineWidth = 5; g.stroke(); line(0, 0, 0, -92, 5); poly([[6, -88], [54, -14], [6, -14]], 1, 4, 1, true); g.restore();
    });
    if (us > 0) for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,255,255,${0.12 + 0.2 * hash(i, Math.floor(t * 20))})`; g.fillRect(-400, ((i * 61 + us * 900) % 420) - 210, 800, 8 + hash(i) * 14); } }
  if (ue > 0) fade(sine(ue / 0.3), () => txt("The End", 0, 6, 150, WHITE, SERIF, 400));
  for (let i = 0; i < 2; i++) if (up > 0 && hash(Math.floor(t * 12), i) > 0.6) line(-380 + hash(Math.floor(t * 12), i + 3) * 760, -210, -380 + hash(Math.floor(t * 12), i + 3) * 760, 210, 1.5, 0.35);
  g.restore();
  // the audience, seen from behind
  const uc = U("clap", t), blink = t > 27.0 && t < 29.6;
  fade(sine((t - 17.0) / 0.6), () => { for (let i = 0; i < 7; i++) { const x = 114 + i * 142, j = uc > 0 ? Math.abs(Math.sin(uc * 11 + i * 1.7)) * 16 * sine((4.7 - uc) / 0.6) : 0, y = 1226 - j + (i % 2) * 14, tilt = t > 23 && t < 25.4 ? -10 * sine((t - 23) / 0.4) : 0;
      g.fillStyle = "#000"; g.strokeStyle = WHITE; g.lineWidth = 4.5; g.beginPath(); g.arc(x, y + tilt, 40, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 66, 1352); g.quadraticCurveTo(x - 62, y + 46, x, y + 46); g.quadraticCurveTo(x + 62, y + 46, x + 66, 1352); g.fill(); g.stroke();
      if (uc > 0) { const c = Math.abs(Math.sin(uc * 13 + i * 2.1)), a = sine((uc - i * 0.12) / 0.3); fade(a, () => { const hy = y - 72; for (const s of [-1, 1]) { g.save(); g.translate(x + s * (7 + 24 * c), hy); g.rotate(s * (0.12 + 0.35 * c)); box(0, 0, 18, 46, 9, 1, 1, 0); g.restore(); } if (c < 0.25) for (let q = -1; q <= 1; q++) line(x + q * 16, hy - 34, x + q * 26, hy - 50, 4, 1); }); } } });
  if (blink) { const n = E("crick").onsets, l = n.filter((o) => o <= t).pop() || 0, k = decay(t - l, 0.16); for (let i = 0; i < 3; i++) { arc(908, 1140, 24 + i * 22, -1.1, 0.2, 4, k * (1 - i * 0.28)); arc(172, 1140, 24 + i * 22, Math.PI - 0.2, Math.PI + 1.1, 4, k * (1 - i * 0.28)); } }
}
SC.main = (t) => { g.save(); g.beginPath(); g.rect(0, 540, W, 812); g.clip(); if (t < E("off").hit) room(t); else if (t >= 16.4) cinema(t); g.restore(); };
