// 08 EDIT: monitor on the left, the SOUND FX bin on the right, a three-lane timeline below. The cursor builds the edit.
"use strict";
const MX = 385, MY = 772, MW = 610, MH = 400, BX = 855, BW_ = 290, TX = 80, TW = 920, PPS = TW / 7;
const LY = [1172, 1245, 1312], LH = [66, 66, 54];
const SHOTS = [["city", 0, 1.75], ["portrait", 1.75, 3.3], ["mountains", 3.3, 5.0], ["title", 5.0, 7.0]];
function film(v) {
  const k = SHOTS.findIndex((s) => v < s[2]), i = k < 0 ? 3 : k, [name, a] = SHOTS[i], u = v - a, s = 0.72;
  if (name === "title") {
    const sh = decay(u, 0.14) * 16; g.save(); g.translate(Math.sin(u * 88) * sh, Math.cos(u * 73) * sh);
    for (let q = 0; q < 3; q++) ripple(0, 0, u - q * 0.12, 60, 420, 1.0, 4);
    at(0, 0, lerp(1.5, 1, eOut(u / 0.16)), () => head("DAY ONE", 0, 0, 210));
    for (let q = 0; q < 7; q++) star4((hash(q) - 0.5) * 540, (hash(q, 2) - 0.5) * 320, 12 + hash(q, 3) * 20, Math.sin(Math.PI * clamp((u - 0.7 - q * 0.06) / 0.7)));
    g.restore(); return fade(decay(u, 0.07), () => { g.fillStyle = WHITE; g.fillRect(-400, -300, 800, 600); });
  }
  const slide = i ? eOut(u / 0.2) : 1; g.save(); g.translate(lerp(640, 0, slide), 0);
  const fr = name === "portrait" && u > 0.75, uu = fr ? 0.75 : u;
  at(0, 0, (s + (name === "mountains" ? 0.10 * Math.pow(clamp(u / 1.7), 2.5) : 0.015 * u)) * (fr ? 0.86 : 1), () => { if (fr) { g.fillStyle = "#1c1c1c"; g.fillRect(-440, -290, 880, 580); box(0, 0, 880, 580, 6, 1, 0, 8); } SHOT[name](uu + a); });
  if (slide < 1) for (let q = 0; q < 10; q++) line(-500, -180 + q * 38, 400, -180 + q * 38, 2, 0.5 * (1 - slide) * hash(q));
  if (name === "city") at(0, -140, back((u - 0.6) / 0.22, 2.2), () => { box(0, 0, 250, 62, 31, 0, 1); txt("6:00 am", 0, 2, 36, "#000", BODY, 650); });
  g.restore(); if (fr) fade(decay(u - 0.75, 0.08), () => { g.fillStyle = WHITE; g.fillRect(-400, -300, 800, 600); });
}
const SC = window.SC = {};
SC.main = (t) => {
  const B = TL.build; let run = -1; TL.runs.forEach((r, i) => { if (t >= r[0] - 0.12 && t < r[0] + 7.0) run = i; });
  // where the playhead is
  let v = 0, playing = false;
  B.forEach((b) => { if (b.from !== null && t >= b.drop) { v = b.from + clamp(t - b.play, 0, b.to - b.from); playing = t >= b.play && t < b.play + b.to - b.from; } });
  if (t >= 14.45) { v = lerp(v, 0, eIO((t - 14.45) / 0.2)); playing = false; } if (t >= TL.runs[0][0] + 7) v = 6.99; if (t >= 26.05) v = lerp(6.99, 0, eIO((t - 26.05) / 0.25)); if (t >= TL.runs[1][0] + 7) v = 6.99;
  if (run >= 0) { v = clamp(t - TL.runs[run][0], 0, 6.99); playing = t >= TL.runs[run][0]; }
  // monitor
  g.save(); g.beginPath(); g.roundRect(MX - MW / 2, MY - MH / 2, MW, MH, 22); g.clip(); g.translate(MX, MY); film(v); g.restore();
  box(MX, MY, MW, MH, 22, playing ? 1 : 0.5, 0, 3);
  // bin
  box(BX, MY, BW_, MH, 22, 0.5, 0.03, 3); head("SOUND FX", BX, MY - 156, 58);
  const second = t > 21.75, list = second ? [6, 7, 8] : [0, 1, 2, 3, 4, 5], sw = sine((t - 21.75) / 0.3);
  list.forEach((i, r) => {
    const b = B[i], used = t >= b.grab, y = MY - 96 + r * 54, sel = t > b.t + 0.2 && t < b.grab + 0.05; const s = P[b.sound], nm = b.name || (b.name = TL.events.find((e) => e.sound === b.sound).label);
    fade((second ? sw : 1) * (used ? 0.25 : 1), () => { if (sel) box(BX, y, BW_ - 24, 48, 12, 0, 1); txt(nm, BX - 124, y, 24, sel ? "#000" : WHITE, BODY, 550, "left"); if (nm.length < 15) wave(b.sound, BX + 62, y, 64, 26, 1, { n: 12, color: sel ? "#000" : WHITE }); });
  });
  // timeline: ruler, picture lane, sound lanes
  for (let s = 0; s <= 28; s++) { const x = TX + s * PPS / 4, mj = s % 4 === 0; g.fillStyle = mj ? "#6a6a6a" : "#333"; g.fillRect(x - 1, 1028 - (mj ? 14 : 8), 2, mj ? 14 : 8); }
  SHOTS.forEach(([n, a, b], i) => { const x0 = TX + a * PPS, w = (b - a) * PPS; g.save(); g.beginPath(); g.roundRect(x0 + 2, 1040, w - 4, 84, 10); g.fillStyle = "#151515"; g.fill(); g.strokeStyle = v >= a && v < b ? WHITE : "#5a5a5a"; g.lineWidth = 2.5; g.stroke(); g.clip(); if (n === "title") head("DAY ONE", x0 + w / 2, 1082, 56, "#d0d0d0"); else at(x0 + w / 2, 1084, 0.16, () => SHOT[n](1)); g.restore(); });
  LY.forEach((y, l) => { g.fillStyle = "#0d0d0d"; g.beginPath(); g.roundRect(TX, y - LH[l] / 2, TW, LH[l], 10); g.fill(); });
  const geo = (i) => { const ref = E(`run${i < 6 ? 0 : 1}c${i}`), r0 = TL.runs[i < 6 ? 0 : 1][0], st = ref.start - r0; return { x: TX + st * PPS, w: Math.max(34, Math.min(ref.len, 7 - st) * PPS), st, len: ref.len, name: ref.label, secs: ref.secs }; };
  const clip = (i, x, y, h, lit, prog) => { const G = geo(i), b = B[i]; g.save(); g.beginPath(); g.roundRect(x, y - h / 2, G.w, h, 10); g.fillStyle = `rgb(${lit ? 58 : 34},${lit ? 58 : 34},${lit ? 58 : 34})`; g.fill(); g.strokeStyle = WHITE; g.lineWidth = lit ? 3.5 : 2; g.globalAlpha *= lit ? 1 : 0.75; g.stroke(); g.clip(); const pk = P[b.sound], N = Math.max(4, Math.round(G.w / 7)); for (let k = 0; k < N; k++) { const val = pk[Math.min(pk.length - 1, Math.floor(k / N * Math.min(1, G.len / G.secs) * pk.length))], q = Math.max(3, val * h * 0.78); g.fillStyle = k / N <= prog ? WHITE : "rgba(255,255,255,0.45)"; g.fillRect(x + 5 + k * (G.w - 10) / N, y - q / 2, 4, q); } g.restore(); };
  let cur = null;
  B.forEach((b, i) => {
    const G = geo(i), y = LY[b.lane], h = LH[b.lane];
    if (t >= b.drop) { const u = t - b.drop, on = playing && v >= G.st && v < G.st + G.len; const jump = decay(u, 0.07) * 8; clip(i, G.x, y - jump, h, on || u < 0.15, on ? (v - G.st) / G.len : (playing && v > G.st ? 1 : 0)); if (u < 0.35) box(G.x + G.w / 2, y, G.w + 40 * eOut(u / 0.35), h + 34 * eOut(u / 0.35), 16, 1 - u / 0.35); }
    const row = (i % 6), by = MY - 96 + row * 54, bx = BX + 70;
    if (t >= b.t && t < b.drop + 0.12) {
      const px0 = i === 0 ? 760 : (i === 6 ? 700 : TX + geo(i - 1).x * 0 + geo(i - 1).x - TX + 40), py0 = i === 0 ? 1000 : (i === 6 ? 1060 : LY[B[i - 1].lane]);
      let cx, cy; if (t < b.grab) { const k = eIO((t - b.t) / (b.grab - b.t - 0.05)); cx = lerp(px0, bx, k); cy = lerp(py0, by + 8, k); }
      else { const k = eIO((t - b.grab) / (b.drop - b.grab)); cx = lerp(bx, G.x + Math.min(40, G.w * 0.5), k); cy = lerp(by + 8, y + 4, k) - Math.sin(Math.PI * k) * 26; if (t < b.drop) { fade(0.35 * k, () => box(G.x + G.w / 2, y, G.w, h, 10, 1, 0.1, 2)); g.save(); g.shadowColor = "#000"; g.shadowBlur = 30; clip(i, cx - Math.min(40, G.w * 0.5), cy, h, true, 0); g.restore(); } }
      cur = [cx, cy, t >= b.grab && t < b.drop ? 1 : 0, sine((t - b.t) / 0.1) * (1 - sine((t - b.drop) / 0.12))];
    }
  });
  // playhead
  const x = TX + v * PPS; glow(playing ? 18 : 6, 0.8, () => { g.fillStyle = WHITE; g.fillRect(x - 2, 1012, 4, 332); g.beginPath(); g.moveTo(x - 13, 1004); g.lineTo(x + 13, 1004); g.lineTo(x + 13, 1016); g.lineTo(x, 1030); g.lineTo(x - 13, 1016); g.fill(); });
  if (cur) cursor(cur[0], cur[1], cur[2], cur[3]);
};
