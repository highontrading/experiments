// SOUND FX grain reel 10: 'Comedy is timing.' Meme & Reaction sounds played straight on frosted glass over a
// liquid teal flow. Every chapter runs a thin edit ruler: the playhead meets each hit exactly on time.
"use strict";
const SC = {};

function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
// ---------------------------------------------------------------- the timing ruler
const RY = 1372, RX0 = 262, RX1 = 958;
function tc(t) { const s = Math.max(0, t), ss = Math.floor(s), cc = Math.floor((s - ss) * 100); return `00:${String(ss).padStart(2, "0")}.${String(cc).padStart(2, "0")}`; }
function ruler(keys, a0, a1, t, sc, o = {}) {
  const k = sine((t - sc.t0 - (o.delay ?? 0.3)) / 0.6) * (o.a ?? 1);
  if (k <= 0.003) return;
  const X = (tt) => lerp(RX0, RX1, clamp((tt - a0) / (a1 - a0)));
  g.save(); g.globalAlpha *= k;
  text(tc(t), 90, RY + 1, 24, { align: "left", weight: 500, alpha: 0.75, spacing: 1 });
  line(RX0, RY, RX1, RY, 1.5, 0.28);
  for (let s = Math.ceil(a0 * 4) / 4; s <= a1 + 1e-6; s += 0.25) { const big = Math.abs(s - Math.round(s)) < 1e-3; line(X(s), RY - (big ? 9 : 4), X(s), RY + (big ? 9 : 4), 1.2, big ? 0.45 : 0.22); }
  const px = X(t);
  line(RX0, RY, px, RY, 2, 0.75);
  keys.forEach((key) => {
    const h = E(key).hit, x = X(h), u = t - h;
    if (u < 0) { ring(x, RY, 6, 1.5, 0.6); return; }
    dot(x, RY, 6.5, 1, 10);
    if (u < 0.7) ring(x, RY, 7 + eOut(u / 0.7) * 26, 1.5, 0.8 * (1 - u / 0.7));
  });
  line(px, RY - 26, px, RY + 26, 2, 0.95);
  g.save(); g.fillStyle = WHITE; g.beginPath(); g.moveTo(px - 8, RY - 34); g.lineTo(px + 8, RY - 34); g.lineTo(px, RY - 24); g.closePath(); g.fill(); g.restore();
  if (o.after) o.after(X);
  g.restore();
}
// a line of words with one italic word, laid out from a left x; returns the widths
function words(list, x, y, size, a = 1, o = {}) {
  let cx = x; const gap = size * 0.26;
  for (const w of list) { text(w.s, cx, y, size, { font: SERIF, italic: w.italic, align: "left", alpha: a * (w.a ?? 1), glow: o.glow, shadow: o.shadow }); cx += width(w.s, size, SERIF, 400, w.italic) + gap; }
  return cx - gap - x;
}

// ---------------------------------------------------------------- hook: the word arrives late, on purpose
SC.hook = (t, sc) => {
  reveal([{ s: "Comedy" }, { s: "is" }], CX, 720, 132, -0.75, t);
  // the pause: three dots wait where the punchline goes
  const hb = E("hbonk").hit;
  [0.85, 1.25, 1.65].forEach((at, i) => {
    const k = sine((t - at) / 0.3), gone = clamp((t - hb + 0.16) / 0.35);
    if (k <= 0) return;
    const x = CX - 60 + i * 60 + gone * (i - 1) * 260, y = 880 - gone * 70 * (1 - Math.abs(i - 1) * 0.3) + gone * gone * 220;
    dot(x, y + (1 - k) * 12, 9, k * (1 - gone), 6);
  });
  // "timing." drops in and bonks onto the line
  const fall = clamp((t - (hb - 0.32)) / 0.32), u = t - hb;
  if (fall > 0) {
    const y = lerp(640, 880, eIn(fall));
    g.save(); g.beginPath(); g.rect(0, 800, W, 400); g.clip();   // drops in through a slot under the first line
    const sq = u >= 0 ? 0.2 * Math.exp(-u / 0.12) * Math.cos(u * 26) : -0.12 * fall;   // stretched in the fall, squashed on the bonk
    g.save(); g.translate(CX, y + 70); g.scale(1 + sq * 0.8, 1 - sq); g.globalAlpha *= clamp(fall * 3);
    text("timing.", 0, -70, 156, { font: SERIF, italic: true, glow: u >= 0 ? 0.25 * Math.exp(-u / 0.6) + 0.08 : 0 });
    g.restore(); g.restore();
    if (u >= 0 && u < 0.6) for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, d = eOut(u / 0.4); line(CX + s * (232 + d * 30), 930, CX + s * (262 + d * 60), 924 - d * 10, 2.5, 0.8 * (1 - u / 0.6)); }
  }
  const up = U("hpill", t);
  if (up > -0.05) {
    const s = back(up / 0.32, 1.7);
    g.save(); g.translate(CX, 1130); g.scale(s, s); glass(0, 0, 330, 76, 38, { tint: 0.14 });
    speaker(-112, 0, 1, 1, t); text("Sound on", 18, 1, 28, { weight: 500, shadow: false }); g.restore();
  }
  ruler(["h1", "hbonk"], 0, 4.2, t, sc, { delay: -1, after: (X) => {
    const k = sine((t - hb - 0.1) / 0.4); if (k <= 0) return;
    const x0 = X(E("h1").hit) + 14, x1 = X(hb) - 14, y = RY - 40;
    g.save(); g.globalAlpha *= k;
    line(x0, y, x1, y, 1.5, 0.7); line(x0, y - 7, x0, y + 7, 1.5, 0.7); line(x1, y - 7, x1, y + 7, 1.5, 0.7);
    text(`the pause  ·  ${(hb - E("h1").hit).toFixed(2)} s`, (x0 + x1) / 2, y - 26, 24, { weight: 500, alpha: 0.85 });
    g.restore();
  } });
};
function speaker(x, y, s, a, t) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = WHITE;
  g.beginPath(); g.moveTo(-18, -7); g.lineTo(-8, -7); g.lineTo(4, -17); g.lineTo(4, 17); g.lineTo(-8, 7); g.lineTo(-18, 7); g.closePath(); g.fill();
  g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 2; i++) { g.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 6 - i)); g.beginPath(); g.arc(6, 0, 10 + i * 9, -0.8, 0.8); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- 01 bounce: a glass ball with perfect timing
const FLOOR = 1180, BR = 80;
function glassBall(x, yb, sx, sy, a = 1) {   // yb = where the ball's bottom is; squash about that point
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, yb); g.scale(sx, sy);
  glass(0, -BR, BR * 2, BR * 2, BR, { tint: 0.2 });
  g.save(); g.globalAlpha *= 0.7; g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(-BR * 0.3, -BR * 1.4, BR * 0.3, BR * 0.17, -0.6, 0, 7); g.fill(); g.restore();
  g.save(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; g.beginPath(); g.arc(0, -BR, BR - 12, 0.4, 1.9); g.stroke(); g.restore();
  g.restore();
}
function ballState(t) {
  const I = [E("b1").hit, E("b2").hit, E("b3").hit], rest = I[2] + 0.36;
  const H = (dt) => 380 * dt * dt;
  let h = 0, sq = 0;
  if (t < I[0]) { const u = clamp((t - (I[0] - 0.5)) / 0.5); h = 380 * (1 - u * u) + (u <= 0 ? 6 * Math.sin(t * 5) : 0); sq = -0.08 * u * u; }
  else {
    const seg = [[I[0], I[1]], [I[1], I[2]], [I[2], rest]];
    for (const [a, b] of seg) if (t >= a && t < b) { const u = (t - a) / (b - a); h = H(b - a) * 4 * u * (1 - u); }
    const amp = [0.3, 0.22, 0.32, 0.06];
    [...I, rest].forEach((at, i) => { const u = t - at; if (u >= 0) sq += amp[i] * Math.exp(-u / (i === 2 ? 0.22 : 0.07)) * Math.cos(u * (i === 2 ? 30 : 34)); });
  }
  return { h, sq };
}
function pressAt(t) {   // the glass press: returns its bottom edge y
  const s = E("squeak").hit, k = E("honk").hit, top = FLOOR - 2 * BR;
  if (t < s - 0.24) return 880;
  if (t < s) return lerp(880, top, eIn((t - (s - 0.24)) / 0.24));
  if (t < s + 0.2) return top + 2 * BR * 0.28 * eOut((t - s) / 0.06);
  if (t < k - 0.22) return lerp(top + 2 * BR * 0.28, 900, eOut((t - s - 0.2) / 0.32));
  if (t < k) return lerp(900, top, eIn((t - (k - 0.22)) / 0.22));
  if (t < k + 0.52) return top + 2 * BR * 0.42 * eOut((t - k) / 0.08);
  return lerp(top + 2 * BR * 0.42, 760, eOut((t - k - 0.52) / 0.4));
}
SC.bounce = (t, sc) => {
  chapter("01", "Bounce", t, sc.t0);
  reveal([{ s: "Let" }, { s: "it" }, { s: "bounce.", italic: true }], CX, 540, 120, sc.t0 + 0.45, t);
  const fk = sine((t - sc.t0 - 0.5) / 0.6);
  line(CX - 340 * fk, FLOOR, CX + 340 * fk, FLOOR, 1.5, 0.55);
  const ba = sine((t - (E("b1").hit - 0.85)) / 0.35);
  const s = E("squeak").hit, k = E("honk").hit, z = E("zip").hit;
  let { h, sq } = ballState(t), x = CX, sx = 1 + sq * 0.8, sy = 1 - sq, yb = FLOOR - h;
  // squeezed by the press
  const pb = pressAt(t), pa = sine((t - (s - 0.7)) / 0.4) * (1 - sine((t - k - 0.6) / 0.4));
  if (t > s - 0.7 && pb > FLOOR - 2 * BR) { const c = (pb - (FLOOR - 2 * BR)) / (2 * BR); sy = 1 - c; sx = 1 + c * 0.85; }
  [s + 0.2, k + 0.52].forEach((rel) => { const u = t - rel; if (u >= 0 && u < 0.8) { const j = 0.12 * Math.exp(-u / 0.16) * Math.sin(u * 34); sy *= 1 + j; sx *= 1 - j * 0.8; } });
  // zip: lean back, then gone
  let ga = 1;
  if (t > z - 0.34 && t < z) { const u = eOut((t - (z - 0.34)) / 0.3); x -= 46 * u; sx *= 1 - 0.1 * u; sy *= 1 + 0.08 * u; }
  if (t >= z) { const u = (t - z) / 0.16; x = CX - 46 + eIn(u) * 900; sx *= 1 + 1.4 * clamp(u * 2) ; sy *= 1 - 0.3 * clamp(u * 2); ga = 1 - clamp((u - 0.7) / 0.3); }
  // shadow
  if (ba > 0 && ga > 0) { const near = 1 - clamp(h / 520); g.save(); g.globalAlpha *= ba * ga * (0.18 + 0.32 * near); g.fillStyle = "#000"; g.filter = "blur(8px)"; g.beginPath(); g.ellipse(x, FLOOR + 4, BR * sx * (0.55 + 0.45 * near), 10, 0, 0, 7); g.fill(); g.restore(); }
  glassBall(x, yb, sx, sy, ba * ga);
  // the press
  if (pa > 0.003) {
    g.save(); g.globalAlpha *= pa;
    glass(CX, pb - 22, 230, 44, 22, { tint: 0.24 });
    line(CX, pb - 44, CX, pb - 44 - 300, 2, 0.35);
    g.restore();
  }
  // impact ticks on the floor at each landing
  ["b1", "b2", "b3"].forEach((key) => { const u = U(key, t); if (u < 0 || u > 0.5) return; const d = eOut(u / 0.5); for (const side of [-1, 1]) line(CX + side * (BR + 14 + d * 30), FLOOR - 6 - d * 16, CX + side * (BR + 30 + d * 50), FLOOR - 10 - d * 30, 2.5, 0.85 * (1 - u / 0.5)); });
  // zip trail + dust
  const uz = t - z;
  if (uz >= 0 && uz < 0.6) {
    const fa = 1 - uz / 0.6, head = Math.min(W + 40, CX - 46 + eIn(uz / 0.16) * 900);
    [-26, 0, 26].forEach((dy, i) => line(CX - 90 + i * 30 + eOut(uz / 0.6) * 260, FLOOR - BR + dy, head - 60, FLOOR - BR + dy, 3, fa * (i === 1 ? 0.9 : 0.55)));
    for (let i = 0; i < 9; i++) dot(CX - 46 - 30 - hash(i, 4) * 60 - eOut(uz / 0.6) * 60, FLOOR - 6 - hash(i, 7) * 40 * eOut(uz / 0.6), 2 + hash(i, 2) * 3, 0.6 * fa);
  }
  if (t > z + 0.45) reveal([{ s: "…and" }, { s: "it's" }, { s: "gone.", italic: true }], CX, FLOOR - 74, 58, z + 0.55, t, { alpha: 0.85, stagger: 0.16 });
  ruler(["b1", "b2", "b3", "squeak", "honk", "zip"], 4.9, 11.4, t, sc);
};

// ---------------------------------------------------------------- 02 quiz: wrong, right, ba-dum-tss
const QCY = 815, QW = 880, QH = 650, ROWY = [830, 940, 1050], ANS = ["The visuals", "The timing", "The font"];
function cursorAt(t) {
  const a = E("clickA").hit, b = E("clickB").hit, pA = [CX + 150, ROWY[0] + 8], pB = [CX + 150, ROWY[1] + 8];
  if (t < a - 0.55) { const k = eOut((t - (a - 1.15)) / 0.6); return { x: lerp(CX + 420, pA[0], k), y: lerp(1220, pA[1], k), a: sine((t - (a - 1.15)) / 0.3) }; }
  if (t < b - 0.6) return { x: pA[0], y: pA[1], a: 1 };
  if (t < b) { const k = eIO((t - (b - 0.6)) / 0.5); return { x: pA[0], y: lerp(pA[1], pB[1], k), a: 1 }; }
  return { x: pB[0], y: pB[1], a: 1 - sine((t - b - 0.6) / 0.4) };
}
function checkMark(x, y, k, s = 1) {
  if (k <= 0) return;
  const P = [[-14, 0], [-4, 11], [16, -12]];
  g.save(); g.strokeStyle = "#0b2626"; g.lineWidth = 4.5; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x + P[0][0] * s, y + P[0][1] * s);
  const L1 = 0.4, q = clamp(k / L1); g.lineTo(x + lerp(P[0][0], P[1][0], q) * s, y + lerp(P[0][1], P[1][1], q) * s);
  if (k > L1) { const q2 = clamp((k - L1) / (1 - L1)); g.lineTo(x + lerp(P[1][0], P[2][0], q2) * s, y + lerp(P[1][1], P[2][1], q2) * s); }
  g.stroke(); g.restore();
}
SC.quiz = (t, sc) => {
  chapter("02", "Quiz", t, sc.t0);
  const ci = E("card_in"), co = E("card_out");
  const kin = sine((t - ci.start - 0.05) / 0.62), kout = sine((t - co.start) / 0.55);
  if (kin <= 0) return;
  // rimshot: ba, dum, tss. The card takes a little hit on each
  const rs = E("rim").start, RIM = [0, 0.18, 0.4];
  let bump = 0, tilt = 0;
  RIM.forEach((o, i) => { const u = t - rs - o; if (u >= 0) { bump += (i === 2 ? 4 : 7) * Math.exp(-u / 0.08); if (i === 2) tilt = 0.012 * Math.exp(-u / 0.25) * Math.cos(u * 22); } });
  g.save(); g.globalAlpha *= kin * (1 - kout);
  g.translate(CX, QCY + (1 - kin) * 120 + kout * 160 + bump); g.rotate(tilt);
  glass(0, 0, QW, QH, 50, { tint: 0.12 });
  const L = -QW / 2 + 60, top = -QH / 2;
  text("QUIZ", L, top + 62, 24, { align: "left", weight: 600, alpha: 0.65, spacing: 5, shadow: false });
  text("1 / 1", QW / 2 - 60, top + 62, 24, { align: "right", weight: 500, alpha: 0.65, shadow: false });
  words([{ s: "What" }, { s: "makes" }], L, top + 150, 70, 1, { shadow: false });
  words([{ s: "a" }, { s: "meme" }, { s: "land?", italic: true }], L, top + 230, 70, 1, { shadow: false });
  const ub = U("buzz", t), uc = U("correct", t);
  ANS.forEach((s, i) => {
    const ry = ROWY[i] - QCY, ra = sine((t - ci.start - 0.45 - i * 0.1) / 0.4);
    if (ra <= 0) return;
    let dx = 0, rowA = 1, fill = 0;
    if (i === 0 && ub >= 0) { dx = 16 * Math.exp(-ub / 0.22) * Math.sin(ub * 62); rowA = lerp(1, 0.5, sine((ub - 0.3) / 0.4)); }
    if (i === 1 && uc >= 0) fill = 0.86 * sine(uc / 0.22);
    if (i === 2 && uc >= 0) rowA = lerp(1, 0.55, sine(uc / 0.4));
    g.save(); g.globalAlpha *= ra * rowA; g.translate(dx, (1 - ra) * 20);
    glass(0, ry, QW - 120, 92, 46, { tint: 0.1, fill });
    const lx = -QW / 2 + 110, dark = fill / 0.86;
    ring(lx, ry, 24, 1.8, 0.8 * (1 - dark));
    if (dark > 0) { g.save(); g.globalAlpha *= dark; g.strokeStyle = "#0b2626"; g.lineWidth = 1.8; g.beginPath(); g.arc(lx, ry, 24, 0, 7); g.stroke(); g.restore(); }
    for (const [col, al] of [[WHITE, 1 - dark], ["#0b2626", dark]]) {
      if (al <= 0.003) continue;
      text("ABC"[i], lx, ry + 1, 24, { weight: 600, shadow: false, color: col, alpha: al });
      text(s, lx + 50, ry + 1, 36, { align: "left", weight: 500, shadow: false, color: col, alpha: al });
    }
    if (i === 0 && ub >= 0) {   // strike + cross
      const k = eOut(ub / 0.3), tw = width(s, 36, SANS, 500);
      line(lx + 46, ry + 2, lx + 46 + (tw + 8) * k, ry + 2, 3, 0.9);
      const xx = QW / 2 - 120, kk = eOut((ub - 0.05) / 0.25);
      if (kk > 0) { line(xx - 13 * kk, ry - 13 * kk, xx + 13 * kk, ry + 13 * kk, 3.5, 1); line(xx + 13 * kk, ry - 13 * kk, xx - 13 * kk, ry + 13 * kk, 3.5, 1); }
    }
    if (i === 1 && uc >= 0) checkMark(QW / 2 - 120, ry, eOut((uc - 0.08) / 0.35), 1.1);
    g.restore();
  });
  // the correct burst
  if (uc >= 0 && uc < 1.2) {
    const ry = ROWY[1] - QCY;
    ring(QW / 2 - 120, ry, 24 + eOut(uc / 1.0) * 120, 1.5, 0.7 * (1 - uc / 1.2));
    [[-70, -66, 16], [40, -74, 12], [86, 44, 14]].forEach(([ox, oy, r], j) => { const u = uc - 0.1 - j * 0.08; if (u > 0) star4(QW / 2 - 120 + ox, ry + oy, r * (0.6 + 0.4 * Math.exp(-u / 0.3)), Math.max(0, 1 - u / 0.9)); });
  }
  // pointer
  const cu = cursorAt(t), press = Math.max(t >= E("clickA").hit ? Math.exp(-(t - E("clickA").hit) / 0.1) : 0, t >= E("clickB").hit ? Math.exp(-(t - E("clickB").hit) / 0.1) : 0);
  if (cu.a > 0.003) {
    const px = cu.x - CX, py = cu.y - QCY;
    g.save(); g.globalAlpha *= cu.a;
    ring(px, py, 26 - 6 * press, 2, 0.55); dot(px, py, 11 * (1 - 0.25 * press), 0.95, 10);
    if (press > 0.05) ring(px, py, 26 + (1 - press) * 30, 1.5, press * 0.8);
    g.restore();
  }
  g.restore();
  // ba · dum · tss.
  g.save(); g.globalAlpha *= 1 - kout;
  const BD = [{ s: "ba" }, { s: "dum" }, { s: "tss.", italic: true }], gap = 30, sz = 64;
  const ws = BD.map((w) => width(w.s, sz, SERIF, 400, w.italic)), tot = ws.reduce((a, b) => a + b, 0) + gap * 2;
  let bx = CX - tot / 2;
  BD.forEach((w, i) => {
    const u = t - rs - RIM[i], k = sine(u / 0.16);
    if (k > 0) { const s = back(u / 0.22, 2); g.save(); g.translate(bx + ws[i] / 2, 1248); g.scale(s, s); text(w.s, 0, 0, sz, { font: SERIF, italic: w.italic, alpha: k * 0.95, glow: i === 2 ? 0.2 * Math.exp(-u / 0.5) : 0 }); g.restore(); }
    bx += ws[i] + gap;
  });
  g.restore();
  ruler(["buzz", "correct", "rim"], 12.6, 19.4, t, sc);
};

// ---------------------------------------------------------------- 03 slide: the hype meter
const DCX = CX, DCY = 1150, DR = 290, PY = 1000, PW = 840, PH = 540;
function hype(t) {
  const up = E("up"), dn = E("down"), sc = E("scratch"), wb = E("wobble");
  if (t < up.start) return 0.06 + 0.01 * Math.sin(t * 3);
  if (t < up.start + 1.0) return lerp(0.06, 1, sine((t - up.start) / 1.0));
  if (t < dn.start) return 1 + 0.008 * Math.sin(t * 46);
  if (t < dn.start + 1.08) return lerp(1, 0.03, eIO((t - dn.start) / 1.08));
  if (t < sc.start) return 0.03;
  if (t < sc.start + 0.4) { const u = (t - sc.start) / 0.4; return clamp(lerp(0.03, 1, u) + 0.07 * Math.sin(u * 38)); }
  if (t < wb.start) return 1;
  const u = t - wb.start;
  return lerp(1, 0.62, sine(u / 1.4)) + 0.2 * Math.sin(u * Math.PI * 2 * 1.9) * Math.exp(-u / 0.9);
}
function rewindGlyph(x, y, s, a) { g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; for (const o of [0, 16]) { g.beginPath(); g.moveTo(x + o * s, y - 10 * s); g.lineTo(x + o * s - 16 * s, y); g.lineTo(x + o * s, y + 10 * s); g.closePath(); g.fill(); } g.restore(); }
SC.slide = (t, sc) => {
  chapter("03", "Slide", t, sc.t0);
  const nw = E("nowhere").hit, sr = E("scratch"), uw = U("wobble", t), us = t - sr.start;
  const woozy = uw >= 0 ? Math.sin(uw * Math.PI * 2 * 1.6) * Math.exp(-uw / 1.1) : 0;
  // headline: "Going viral." -> "Going nowhere." -> scratch -> "Going viral."
  const hk = sine((t - sc.t0 - 0.6) / 0.6), SPLIT = 452, HY = 540, HS = 118;
  g.save(); g.globalAlpha *= hk;
  g.translate(CX, HY); g.transform(1, 0, -0.18 * woozy, 1, 0, 0); g.rotate(0.03 * woozy); g.translate(-CX, -HY);
  text("Going", SPLIT, HY, HS, { font: SERIF, align: "right" });
  const vIn1 = sine((t - sc.t0 - 0.85) / 0.55), vOut = sine((t - (nw - 0.2)) / 0.28), nIn = sine((t - nw + 0.05) / 0.45);
  const rewinding = us >= 0 && us < 0.42, back2 = us >= 0.42;
  const sx = SPLIT + HS * 0.26;
  if (!back2) {
    if (vIn1 * (1 - vOut) > 0.003) text("viral.", sx, HY + (1 - vIn1) * 20, HS, { font: SERIF, italic: true, align: "left", alpha: vIn1 * (1 - vOut), blur: (1 - vIn1) * 14 + vOut * 16 });
    if (nIn > 0.003) {
      if (!rewinding) text("nowhere.", sx, HY + (1 - nIn) * 20, HS, { font: SERIF, italic: true, align: "left", alpha: nIn, blur: (1 - nIn) * 14 });
      else {   // scrubbing back and forth: smeared ghosts
        const u = us / 0.42, jit = Math.sin(u * 40) * 34 * (1 - u) + u * 60;
        for (let j = 0; j < 4; j++) text("nowhere.", sx + jit - j * 22 * Math.sign(Math.cos(u * 40)), HY, HS, { font: SERIF, italic: true, align: "left", alpha: (1 - u) * (j ? 0.25 : 0.9), blur: j * 3, shadow: false });
      }
    }
  } else {
    const k = sine((us - 0.42) / 0.3);
    text("viral.", sx, HY, HS, { font: SERIF, italic: true, align: "left", alpha: k, blur: (1 - k) * 10, glow: 0.12 * k });
  }
  g.restore();
  // the meter panel
  const ud = U("dial_in", t), pk = sine((ud + 0.1) / 0.55);
  if (pk <= 0.003) { ruler(["up", "down", "nowhere", "scratch", "wobble"], 20.3, 27.4, t, sc); return; }
  g.save(); g.globalAlpha *= pk; g.translate(CX, PY + (1 - pk) * 140); g.rotate(0.035 * woozy); g.translate(-CX, -PY);
  glass(CX, PY, PW, PH, 50, { tint: 0.12 });
  const L = CX - PW / 2 + 60, T = PY - PH / 2;
  text("HYPE METER", L, T + 58, 24, { align: "left", weight: 600, spacing: 5, alpha: 0.65, shadow: false });
  const live = 0.5 + 0.5 * Math.sin(t * 5);
  dot(CX + PW / 2 - 132, T + 58, 6, 0.5 + 0.5 * live, 8); text("live", CX + PW / 2 - 60, T + 58, 24, { align: "right", weight: 500, alpha: 0.7, shadow: false });
  // dial
  const v = hype(t), ang = Math.PI + clamp(v, -0.05, 1.05) * Math.PI;
  g.save(); g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 6; g.beginPath(); g.arc(DCX, DCY, DR, Math.PI, Math.PI * 2); g.stroke();
  g.strokeStyle = WHITE; g.shadowColor = "rgba(255,255,255,0.6)"; g.shadowBlur = 14; g.beginPath(); g.arc(DCX, DCY, DR, Math.PI, Math.max(Math.PI + 0.001, ang)); g.stroke();
  g.restore();
  for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI, big = i % 5 === 0, r0 = DR - 22, r1 = DR - (big ? 50 : 36); line(DCX + Math.cos(a) * r0, DCY + Math.sin(a) * r0, DCX + Math.cos(a) * r1, DCY + Math.sin(a) * r1, big ? 2.5 : 1.5, (i / 20 <= v ? 0.95 : 0.4)); }
  // needle: an arrow
  const nl = DR - 76, nx = DCX + Math.cos(ang) * nl, ny = DCY + Math.sin(ang) * nl;
  line(DCX, DCY, nx, ny, 5, 1);
  g.save(); g.translate(nx, ny); g.rotate(ang); g.fillStyle = WHITE; g.beginPath(); g.moveTo(24, 0); g.lineTo(-6, -15); g.lineTo(-6, 15); g.closePath(); g.fill(); g.restore();
  glass(DCX, DCY, 56, 56, 28, { tint: 0.35 }); dot(DCX, DCY, 8, 1, 8);
  const pct = Math.round(clamp(v) * 100);
  text(`${pct}%`, CX + PW / 2 - 60, T + PH - 62, 64, { font: SERIF, align: "right", shadow: false });
  text("HYPE", L, T + PH - 58, 24, { align: "left", weight: 600, spacing: 5, alpha: 0.65, shadow: false });
  // rewind badge on the scratch
  if (us >= -0.05 && us < 1.1) {
    const k = sine((us + 0.05) / 0.12) * (1 - sine((us - 0.75) / 0.35)), s = 0.9 + 0.1 * k;
    g.save(); g.translate(CX, T + 58); g.scale(s, s); g.globalAlpha *= k;
    glass(0, 0, 210, 58, 29, { tint: 0.26 }); rewindGlyph(-52, 0, 1, 1); text("Rewind", 22, 1, 26, { weight: 600, shadow: false });
    g.restore();
  }
  g.restore();
  ruler(["up", "down", "nowhere", "scratch", "wobble"], 20.3, 27.4, t, sc);
};

// ---------------------------------------------------------------- 04 ta-da: pop, reveal, and the empty beat
const NECK_Y = 1160;
function confetti(t, t0) {
  const tau = t - t0; if (tau < 0 || tau > 2.6) return;
  const kd = 1.8, G = 900, fade = 1 - clamp((tau - 1.6) / 0.9);
  for (let i = 0; i < 70; i++) {
    const vx = (hash(i, 1) - 0.5) * 1100, vy = -(750 + hash(i, 2) * 650), e = 1 - Math.exp(-kd * tau);
    const x = CX + (vx / kd) * e + Math.sin(tau * (4 + hash(i, 3) * 4) + i) * 22 * clamp(tau * 2);
    const y = NECK_Y - 120 + (vy / kd) * e + (G / kd) * (tau - e / kd);
    const a = fade * clamp(tau * 10) * (0.55 + 0.45 * hash(i, 4));
    if (a <= 0.003 || y < 300 || y > 1400) continue;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(tau * (3 + hash(i, 5) * 6) + i); g.fillStyle = WHITE;
    if (i % 3 === 0) { g.beginPath(); g.arc(0, 0, 4 + hash(i, 6) * 3, 0, 7); g.fill(); }
    else { const s = Math.abs(Math.cos(tau * 6 + i)); g.fillRect(-7, -3.5 * s - 0.5, 14, 7 * s + 1); }
    g.restore();
  }
}
function chirp(x, y, u, dir) {   // a cricket's chirp: three small arcs fanning out
  if (u < 0 || u > 0.9) return;
  const a = sine(u / 0.1) * (1 - clamp((u - 0.3) / 0.6));
  for (let j = 0; j < 3; j++) { const r = 18 + j * 18 + eOut(u / 0.5) * 12; g.save(); g.globalAlpha *= a * (1 - j * 0.22); g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.arc(x, y, r, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); g.restore(); }
  dot(x, y, 4, a, 6);
}
SC.tada = (t, sc) => {
  chapter("04", "Ta-da", t, sc.t0);
  const ck = E("cork").hit, td = E("tada").hit, em = E("empty").hit, cr = E("crickets");
  // wait for it…
  g.save(); g.globalAlpha *= 1 - sine((t - ck + 0.05) / 0.22);
  reveal([{ s: "Wait" }, { s: "for" }, { s: "it…", italic: true }], CX, 560, 118, E("wait").hit - 0.05, t);
  g.restore();
  // the bottle
  const bk = sine((t - (ck - 1.0)) / 0.5) * (1 - sine((t - ck - 0.45) / 0.5));
  if (bk > 0.003) {
    g.save(); g.globalAlpha *= bk; g.translate(0, (1 - bk) * 60);
    glass(CX, NECK_Y, 160, 220, 40, { tint: 0.14 });
    line(CX - 40, NECK_Y - 70, CX - 40, NECK_Y + 70, 2, 0.35);
    g.restore();
  }
  const uc = t - ck;
  if (t > ck - 1.0) {
    let cy = NECK_Y - 152, rot = 0, a = sine((t - (ck - 1.0)) / 0.5);
    if (uc < 0) { const w = clamp((t - (ck - 0.75)) / 0.75); rot = 0.09 * w * Math.sin((t - ck) * Math.PI * 2 * (3 + 7 * w)); cy -= 12 * w * w; }
    else { cy = NECK_Y - 164 - 2600 * uc; rot = 7 * uc; a *= 1 - clamp((uc - 0.06) / 0.12); }
    if (a > 0.003) { g.save(); g.translate(CX, cy); g.rotate(rot); g.globalAlpha *= a; glass(0, 0, 108, 92, 24, { tint: 0.32 }); line(-30, -14, 30, -14, 2, 0.35); line(-30, 14, 30, 14, 2, 0.35); g.restore(); }
    if (uc >= 0 && uc < 0.5) { for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.32, d = eOut(uc / 0.5); line(CX + Math.cos(an) * (70 + d * 40), NECK_Y - 130 + Math.sin(an) * (70 + d * 40), CX + Math.cos(an) * (90 + d * 90), NECK_Y - 130 + Math.sin(an) * (90 + d * 90), 3, 1 - uc / 0.5); } }
  }
  confetti(t, ck);
  // TA-DA.
  const outK = sine((t - (em - 0.45)) / 0.4);
  if (t > td - 0.05 && outK < 1) {
    const sz = 250, w1 = width("Ta-", sz, SERIF), w2 = width("da.", sz, SERIF, 400, true), gap = 10, x0 = CX - (w1 + gap + w2) / 2;
    const parts = [["Ta-", false, td, x0 + w1 / 2], ["da.", true, td + 0.22, x0 + w1 + gap + w2 / 2]];
    g.save(); g.globalAlpha *= 1 - outK;
    for (const [s, it, at, x] of parts) {
      const u = t - at, k = sine(u / 0.2); if (k <= 0) continue;
      const sc2 = back(u / 0.3, 1.8) * (1 + 0.08 * outK);
      g.save(); g.translate(x, 900); g.scale(sc2, sc2);
      text(s, 0, 0, sz, { font: SERIF, italic: it, alpha: k, blur: (1 - k) * 16 + outK * 12, glow: it ? 0.35 * Math.exp(-u / 0.7) + 0.1 : 0.1 });
      g.restore();
    }
    const ur = t - td - 0.22;
    if (ur >= 0) { ring(CX, 900, 160 + eOut(ur / 1.3) * 380, 1.5, 0.65 * (1 - clamp(ur / 1.3))); [[-330, -170, 26], [350, -150, 20], [300, 170, 16], [-300, 180, 18]].forEach(([ox, oy, r], j) => { const u = ur - j * 0.1; if (u > 0) star4(CX + ox, 900 + oy, r * (0.6 + 0.4 * Math.exp(-u / 0.3)), Math.max(0, 1 - u / 1.2)); }); }
    text("the big reveal", CX, 1080, 30, { weight: 500, alpha: 0.75 * sine((t - td - 0.6) / 0.4), spacing: 3 });
    g.restore();
  }
  // the punchline: an empty card, and crickets
  const ue = t - em;
  if (ue >= -0.05) {
    const s = back(ue / 0.34, 1.6), a = clamp((ue + 0.05) / 0.15);
    g.save(); g.globalAlpha *= a; g.translate(CX, 900); g.scale(s, s);
    glass(0, 0, 640, 380, 44, { tint: 0.12 });
    text("THE PUNCHLINE", -260, -130, 24, { align: "left", weight: 600, spacing: 5, alpha: 0.6, shadow: false });
    const blink = Math.floor((t - em) * 1.8) % 2 === 0 ? 1 : 0.15;
    line(-250, 20, -250, 70, 3, blink);
    g.restore();
  }
  if (t >= cr.start) {
    // chirp groups: onsets split by the silence between them
    const groups = []; cr.onsets.forEach((o, i) => { if (!i || o - cr.onsets[i - 1] > 0.3) groups.push(o); });
    const POS = [[CX + 350, 1140, 1], [CX - 350, 1130, -1], [CX + 350, 660, 1], [CX - 350, 670, -1]];
    groups.forEach((o, i) => { const [x, y, d] = POS[i % POS.length]; chirp(x, y, t - o, d); });
    reveal([{ s: "(crickets)", italic: true }], CX, 1220, 64, groups[0] ?? cr.start, t, { alpha: 0.8 });
  }
  ruler(["cork", "tada", "empty", "crickets"], 28.2, 36.1, t, sc);
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
