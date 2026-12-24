// 02 ONE DOT: a ball travels through a line world; each thing it touches makes one sound. The camera follows it.
"use strict";
const R = 24, GRAV = 3300, Y0 = 1010;
let N = [], CAM = [];
function ball(t) {                       // world position of the dot, plus how squashed / visible it is
  if (t < N[0][0]) { const u = t / N[0][0]; return { x: 0, y: lerp(-400, -R, u * u), v: 1 }; }
  let i = 0; while (i < N.length - 1 && N[i + 1][0] <= t) i++;
  const [t0, x0, y0] = N[i], n = N[i + 1];
  if (!n) { const u = t - t0; return { x: x0, y: y0 - R + 160 * u + 900 * u * u, v: 1 }; }
  const T = n[0] - t0, u = (t - t0) / T, x = lerp(x0, n[1], u), y = lerp(y0, n[2], u), h = GRAV * T * T / 8, k = n[3];
  const arcY = (hh) => y - 4 * hh * u * (1 - u) - R;
  if (k === "arc") return { x, y: arcY(Math.min(h, 470)), v: 1 };
  if (k === "under") return { x, y: y + 4 * 120 * u * (1 - u) - R, v: 0.55 };
  if (k === "slide") { const q = N[i][4] === "chute" ? eIn(u) * 0.6 + u * 0.4 : u; return { x: lerp(x0, n[1], q), y: lerp(y0, n[2], q) - R, v: 1, spin: q * 14 }; }
  if (k === "pipe") return { x, y: y - R, v: 0 };
  if (k === "warp") { const q = eIO(u); return { x: lerp(x0, n[1], q), y: lerp(y0, n[2], q) - R, v: u < 0.12 ? 1 - u / 0.12 : 0 }; }
  if (k === "hang") { const q = clamp((u - 0.36) / 0.64), hh = 150; return { x: lerp(x0, n[1], q), y: lerp(y0, n[2], q * q) - 4 * hh * q * (1 - q) * 0.6 - R, v: 1 }; }
  if (k === "climb") { const q = Math.pow(u, 1.7); return { x: lerp(x0, n[1], q), y: rampY(q), v: 1, spin: q * 30 }; }
  if (k === "roll") return { x: lerp(x0, n[1], u), y: y - R, v: 1, spin: u * 10 };
  if (k === "fall") { const q = u; return { x: lerp(x0, n[1], eOut(q * 0.9) / eOut(0.9)), y: lerp(y0, n[2], q * q) - R - 4 * 230 * q * (1 - q), v: 1 }; }
  return { x, y: y - R, v: 1 };
}
const rampY = (q) => lerp(90, -560, Math.pow(q, 2.1)) - R;
window.setup = () => {
  N = TL.nodes; const n = Math.round(TL.dur * 60) + 120, x = [], y = [];
  for (let f = 0; f < n; f++) { const b = ball(Math.min(f / 60, 32.1)); x.push(b.x); y.push(b.y); }
  const sm = (a, k) => { const o = a.slice(); for (let p = 0; p < 2; p++) { for (let i = 1; i < n; i++) o[i] = o[i - 1] + (o[i] - o[i - 1]) * k; for (let i = n - 2; i >= 0; i--) o[i] = o[i + 1] + (o[i] - o[i + 1]) * k; } return o; };
  const sx = sm(x, 0.08), sy = sm(y, 0.085); for (let i = 0; i < n; i++) CAM.push([sx[i], sy[i]]);
};
const ground = (x, y, w, a = 1) => line(x - w / 2, y, x + w / 2, y, 5, a);
const OBJ = {
  pad(u, n) { const d = u >= 0 ? 12 * Math.sin(u * 26) * decay(u, 0.12) : 0; line(-58, d, 58, d, 8); line(0, d + 4, 0, 420, 2, 0.35); ripple(0, 0, u, 40, 130); },
  spring(u) { const s = u >= 0 ? Math.sin(u * 30) * decay(u, 0.25) * 34 : 0, p = []; for (let i = 0; i <= 10; i++) p.push([i % 2 ? 38 : -38, s + 10 + (i / 10) * (130 - s)]); line(-70, s, 70, s, 8); poly(p, 1, 5); line(-90, 142, 90, 142, 6); },
  bell(u) { const r = u >= 0 ? Math.sin(u * 24) * decay(u, 0.5) * 0.3 : 0; g.save(); g.translate(0, -110); g.rotate(r); poly([[0, -90], [0, -20]], 1, 3, 0.6); poly([[-62, 84], [-48, 62], [-42, 10], [-22, -16], [0, -22], [22, -16], [42, 10], [48, 62], [62, 84]], 1, 5, 1, true); circle(0, 100, 11, 0, 1); g.restore(); for (let i = 0; i < 3; i++) ripple(0, -60, u - i * 0.12, 90, 260, 0.9, 3); },
  water(u) { const p = []; for (let i = 0; i <= 80; i++) { const x = -250 + i * 6.25 + 90, d = Math.abs(x); p.push([x, u >= 0 ? Math.sin(d / 16 - u * 16) * 22 * decay(u, 0.6) * Math.exp(-d / 150) : Math.sin(x / 40 + u * 2) * 3]); } poly(p, 1, 5); for (let r = 1; r < 5; r++) line(-150 + r * 14, r * 40, 330 - r * 14, r * 40, 3, 0.3 - r * 0.05); if (u >= 0) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.2 + 0.6 * i / 8), v = 300 + hash(i) * 240; circle(Math.cos(a) * v * u, Math.sin(a) * v * u + 900 * u * u, 7 * (1 - clamp(u / 0.6)), 0, 1); } },
  bubble(u) { if (u < 0) { if (u > -0.6) circle(0, -R, 40 + 16 * (1 + u / 0.6) + Math.sin(u * 20) * 3, clamp((u + 0.6) * 4), 0, 4); } else burst(0, -R, u, 16, 58, 130, 0.4, 5); },
  chute(u) { line(-10, 2, 440, 332, 6); line(-10, 2, -10, 700, 2, 0.35); line(215, 168, 215, 700, 2, 0.35); for (let i = 0; i < 9; i++) line(20 + i * 48, 24 + i * 36, 30 + i * 48, 14 + i * 36, 3, 0.5); },
  wall(u) { const d = u >= 0 ? 14 * decay(u, 0.12) : 0; ground(-70, 4, 200); box(56 + d, -90, 56, 190, 10, 1, u >= 0 ? decay(u, 0.2) : 0, 5); if (u >= 0) for (let i = 0; i < 3; i++) { const a = u * 3 + i * 2.1; star4(56 + Math.cos(a) * 80, -230 + Math.sin(a) * 24, 20, 1 - clamp(u / 1)); } },
  switch(u) { const on = sine(u / 0.08); box(0, 52, 90, 130, 14, 1, 0, 5); box(0, lerp(36, 66, on), 44, 58, 8, 1, 1, 0); line(0, 118, 0, 420, 2, 0.35); g.save(); g.translate(0, -330); if (on > 0) { fade(on * 0.5, () => { const gr = g.createRadialGradient(0, 0, 10, 0, 0, 300); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 300, 0, 7); g.fill(); }); } circle(0, 0, 48, 1, on, 5); line(0, -54, 0, -420, 4, 0.7); box(0, -60, 36, 26, 5, 1, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; line(Math.cos(a) * 70, Math.sin(a) * 70, Math.cos(a) * 98, Math.sin(a) * 98, 5, on); } g.restore(); },
  coin(u) { const up = u >= 0 ? eOut(u / 0.4) * 130 : 0, a = u >= 0 ? 1 - clamp((u - 0.3) / 0.35) : 1, sp = Math.abs(Math.cos(u * (u >= 0 ? 16 : 3))); fade(a, () => { g.save(); g.translate(0, -66 - up); g.scale(Math.max(0.12, sp), 1); circle(0, 0, 40, 1, 0, 6); circle(0, 0, 26, 0.7, 0, 3); g.restore(); }); line(-46, 6, 46, 6, 7); line(0, 8, 0, 500, 2, 0.35); burst(0, -80, u, 10, 50, 110, 0.35, 4); },
  pipein(u) { poly([[-70, -74], [-20, -52], [370, -52]], 1, 6); poly([[-70, 26], [-20, 4], [370, 4]], 1, 6); if (u > -1.1 && u < 0) for (let i = 0; i < 9; i++) { const p = (u * 1.6 + i / 9 + 9) % 1, a = (i - 4) * 0.25, d = lerp(230, 60, p); line(-40 - Math.cos(a) * d, -24 + Math.sin(a) * d, -40 - Math.cos(a) * (d + 34), -24 + Math.sin(a) * (d + 34), 3, Math.sin(Math.PI * p)); } if (u >= 0 && u < 0.95) { const x = lerp(0, 370, u / 0.95); circle(x, -24, 22, 0, 0.35); for (let i = 1; i < 5; i++) circle(x - i * 26, -24, 20 - i * 3, 0, 0.2 - i * 0.04); } },
  pipeout(u) { poly([[0, -58], [26, -74]], 1, 6); poly([[0, 10], [26, 26]], 1, 6); line(26, -74, 26, 26, 6, u < 0 ? 1 : 0.25); burst(40, -24, u, 14, 50, 170, 0.45, 5); if (u >= 0) for (let i = 0; i < 12; i++) { const a = -1 + hash(i) * 1.1, v = 330 + hash(i, 2) * 340; circle(30 + Math.cos(a) * v * u, -24 + Math.sin(a) * v * u + 600 * u * u, 6 * (1 - clamp(u / 0.8)), 1, 0, 3); } },
  star(u) { const s = u >= 0 ? 1 + 0.7 * decay(u, 0.18) : 1 + 0.06 * Math.sin(u * 5); star4(0, -R, 74 * s, u >= 0 ? 1 - clamp((u - 0.5) / 0.6) : 0.9); for (let i = 0; i < 3; i++) ripple(0, -R, u - i * 0.14, 60, 330, 1.1, 3); },
  drum(u) { const d = u >= 0 ? 16 * decay(u, 0.1) * Math.cos(u * 60) : 0; g.save(); g.strokeStyle = WHITE; g.lineWidth = 5; g.beginPath(); g.ellipse(0, d + 8, 60, 14, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, 108, 60, 14, 0, 0, Math.PI); g.stroke(); g.restore(); line(-60, 8, -60, 108, 5); line(60, 8, 60, 108, 5); for (let i = 0; i < 4; i++) line(-60 + i * 30, 22, -45 + i * 30, 112, 2, 0.5); ripple(0, 8, u, 60, 170, 0.45, 5); },
  key(u, n, c) { const w = c === "enter" ? 210 : 94, d = u >= 0 ? 16 * decay(u, 0.09) : 0; box(0, 50 + d, w, 90, 16, 1, u >= 0 ? decay(u, 0.35) : 0, 5); txt(c, 0, 52 + d, c === "enter" ? 38 : 46, u >= 0 && u < 0.2 ? "#000" : WHITE, BODY, 600); line(-w / 2 - 8, 116, w / 2 + 8, 116, 5); },
  portal(u, n) { const out = n[3] === "warp", o = out ? sine((u + 0.5) / 0.3) * (1 - sine((u - 0.4) / 0.4)) : sine((u + 1.2) / 0.4) * (1 - sine((u - 0.7) / 0.3)); fade(o, () => { for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -R); g.strokeStyle = WHITE; g.lineWidth = 5 - i * 0.7; g.globalAlpha *= 1 - i * 0.17; g.setLineDash([60 - i * 8, 16]); g.lineDashOffset = u * 260 * (i % 2 ? 1 : -1); g.beginPath(); g.ellipse(0, 0, 56 - i * 9, 120 - i * 20, 0, 0, 7); g.stroke(); g.restore(); } }); burst(0, -R, u, 18, 80, 200, 0.5, 4); },
  band(u) { const s = u < 0 && u > -0.42 ? eIn((u + 0.42) / 0.42) * 70 : u >= 0 ? 70 * Math.cos(u * 30) * decay(u, 0.2) : 0; const p = []; for (let i = 0; i <= 30; i++) p.push([-130 + i * 8.7, s * Math.sin(Math.PI * i / 30)]); poly(p, 1, 7); line(-130, -20, -130, 150, 7); line(130, -20, 130, 150, 7); },
  frame(u) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poly([[a * 170, b * 120 - R - b * 40], [a * 170, b * 120 - R], [a * 130, b * 120 - R]], 1, 6); circle(120, -122, 9, 0, u < 0 && Math.floor(u * 4) % 2 ? 1 : 0.2); fade(decay(u, 0.1), () => { g.fillStyle = WHITE; g.fillRect(-170, -144, 340, 240); }); if (u >= 0 && u < 0.4) box(0, -R, 340, 240, 4, 1, 0, 8); },
  anvil(u) { const d = u >= 0 ? 6 * Math.sin(u * 60) * decay(u, 0.1) : 0; g.save(); g.translate(d, 0); poly([[-120, 6], [70, 6], [70, 34], [22, 52], [22, 92], [62, 116], [-62, 116], [-22, 92], [-22, 52], [-60, 40], [-120, 24]], 1, 6, 1, true); g.restore(); if (u >= 0) for (let i = 0; i < 16; i++) { const a = -Math.PI * hash(i), v = 420 + hash(i, 1) * 420, x = Math.cos(a) * v * u, y = Math.sin(a) * v * u + 1000 * u * u; line(x, y, x - Math.cos(a) * 18, y - Math.sin(a) * 18, 4, 1 - clamp(u / 0.55)); } },
  zip(u) { const L = 440, p = clamp(u / 0.75); for (let i = 0; i <= 26; i++) { const x = i * L / 26, op = x / L < p ? 1 : 0, q = clamp((p * L - x) / 90) * 26; line(x, 4 + (i % 2 ? 8 : 0) - 0 + q * 0, x + 9, 4 + (i % 2 ? 8 : 0), 7, 0); line(x, 6 - 0 * op, x, 24, 6); line(x + 8, 30 + q, x + 8, 48 + q, 6); } line(-10, 4, L + 10, 4, 6); poly([[-10, 52 + 26 * clamp(p * 4)], [p * L, 52 + 26 * clamp(p * 4)], [Math.min(L, p * L + 60), 52], [L + 10, 52]], 1, 5); if (p < 1) box(p * L, 30, 40, 58, 10, 1, 1); },
  zipend(u) { },
  door(u) { const on = E("n30").onsets, ks = on.map((o) => o - E("n30").hit), last = 0.75, op = eIO((u - last) / 0.4); let k = 0; for (const o of ks) k = Math.max(k, decay(u - o, 0.08)); ground(-10, 6, 260); g.save(); g.translate(92, 6); g.transform(lerp(1, 0.22, op), -0.35 * op, 0, 1, 0, 0); g.translate(k * 7, 0); g.strokeStyle = WHITE; g.lineWidth = 6; g.strokeRect(-150 + 0, -330, 0.01, 0); g.strokeRect(-46, -330, 150, 330); g.strokeRect(-24, -306, 106, 120); g.strokeRect(-24, -160, 106, 130); circle(-22, -174, 9, 0, 1); g.restore(); for (const o of ks) if (u - o > 0 && u - o < 0.3) for (let i = 0; i < 3; i++) line(24, -90 - i * 30, -10 - (u - o) * 130, -110 - i * 44, 5, 1 - (u - o) / 0.3); },
  ramp(u) { const p = []; for (let i = 0; i <= 50; i++) { const q = i / 50; p.push([q * 730, rampY(q) + R - 90 + 4]); } poly(p, 1, 7); for (let i = 1; i < 12; i++) { const q = i / 12; line(q * 730, rampY(q) + R - 90, q * 730, 700, 2, 0.35); } if (u > 0 && u < 2) for (let i = 0; i < 14; i++) line(-200 + hash(i) * 900, -640 + i * 60, -200 + hash(i) * 900 + 60 + u * 60, -640 + i * 60 - 40, 3, 0.22 * u); },
  lip() { },
  ground(u) { line(-330, 4, 520, 4, 7); if (u >= 0) { fade(1 - clamp(u / 2.4), () => { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + 0.84 * i / 8), l = (130 + hash(i) * 170) * eOut(u / 0.18); poly([[0, 6], [Math.cos(a) * l * 0.5 + 14, 6 + Math.sin(a) * l * 0.4], [Math.cos(a) * l, 6 + Math.sin(a) * l * 0.8]], 1, 5); } }); for (let i = 0; i < 4; i++) ripple(0, 0, u - i * 0.13, 40, 640, 1.1, 6 - i); burst(0, 0, u, 28, 70, 380, 0.6, 6); } },
  tick(u) { ripple(0, 2, u, 12, 54, 0.35, 3); },
  edge(u) { line(-240 + 10, 4, 40, 4, 7); line(40, 4, 40, 700, 7); for (let i = 1; i < 9; i++) line(40, i * 70, 0, i * 70 + 36, 3, 0.4); },
  hoop(u) { const k = u >= 0 ? decay(u, 0.4) : 0; g.save(); g.strokeStyle = WHITE; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 92, 18, 0, 0, 7); g.stroke(); g.restore(); for (let i = 0; i <= 6; i++) { const x = -84 + i * 28, x2 = x * 0.62 + Math.sin(u * 14 + i) * 8 * k; line(x, 8, x2, 150 + k * 20, 3, 0.85); if (i < 6) line(x, 8, (-84 + (i + 1) * 28) * 0.62, 150 + k * 20, 3, 0.5); } line(92, 0, 210, 0, 8); line(210, -260, 210, 700, 8); box(206, -120, 14, 250, 4, 1, 1); for (let i = 0; i < 4; i++) ripple(0, 20, u - i * 0.15, 100, 420, 1.2, 4); if (u >= 0) for (let i = 0; i < 22; i++) { const a = -Math.PI * hash(i, 4), v = 260 + hash(i, 5) * 420, uu = u * 0.9; star4(Math.cos(a) * v * uu, Math.sin(a) * v * uu + 330 * uu * uu, 10 + hash(i, 6) * 16, 1 - clamp(uu / 1.5)); } },
};
const SC = window.SC = {};
SC.main = (t) => {
  const f = Math.min(CAM.length - 1, Math.round(t * 60)), [cx, cy] = CAM[f], b = ball(t), boom = E("n34").hit;
  const sh = t >= boom ? decay(t - boom, 0.18) * 20 : 0, z = 1.06;
  g.save(); g.beginPath(); g.rect(0, 520, W, 840); g.clip();
  g.translate(CX - 40 + Math.sin(t * 71) * sh, 975 + Math.cos(t * 83) * sh); g.scale(z, z); g.translate(-cx, -cy);
  // faint depth: dots that drift slower than the world
  for (let i = 0; i < 70; i++) { const px = ((hash(i) * 1500 - cx * 0.75) % 1500 + 1500) % 1500 - 750 + cx, py = cy - 460 + hash(i, 2) * 960; circle(px, py, 1.6 + hash(i, 3) * 1.8, 0, 0.28); }
  N.forEach((n, i) => { if (Math.abs(n[1] - cx) > 1500) return; const [k, c] = n[4].split(":"); g.save(); g.translate(n[1], n[2]); OBJ[k](t - n[0], n, c); g.restore(); });
  // trail
  for (let i = 14; i > 0; i--) { const q = ball(Math.max(0, t - i * 0.012)); if (q.v > 0.9 && b.v > 0.9) circle(q.x, q.y, R * (1 - i / 16), 0, 0.09); }
  let near = 9, vy = 0; for (const n of N) near = Math.min(near, Math.abs(t - n[0]));
  const sq = Math.max(0, 1 - near / 0.05) * 0.28;
  if (b.v > 0.01) fade(b.v, () => { g.save(); g.translate(b.x, b.y + sq * R); g.scale(1 + sq, 1 - sq); glow(28, 0.8, () => circle(0, 0, R, 0, 1)); g.restore(); });
  g.restore();
  for (const [y0, y1] of [[520, 590], [1360, 1300]]) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
  const n = N.filter((q) => q[0] <= t).length;
  if (n) txt(`${String(n).padStart(2, "0")} / ${N.length}`, 990, 566, 32, WHITE, BODY, 600, "right");
};
