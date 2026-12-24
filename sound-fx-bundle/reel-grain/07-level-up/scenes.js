// SOUND FX grain reel 07 'Make every win feel like a win.' Rewards and gamified UI over the golden star spiral.
// Uses reel-grain/core.js helpers (glass, text, reveal, ring, dot, star4, ...).
"use strict";
const SC = {};
const TINT = 0.07;                       // the spiral is bright: keep the panels' white tint low
const fmt = (n) => Math.round(n).toLocaleString("en-US");

function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
function starPath(r, inner = 0.42, n = 5) {
  g.beginPath();
  for (let j = 0; j < n * 2; j++) { const rr = j % 2 ? r * inner : r, an = (j / (n * 2)) * Math.PI * 2 - Math.PI / 2; j ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  g.closePath();
}
// a white coin with a soft warm engraving; spin squashes it on x like a real flip
function coin(x, y, r, a = 1, spin = 0, glow = 0) {
  if (a <= 0.003 || r <= 0.5) return;
  const sx = Math.max(0.1, Math.abs(Math.cos(spin)));
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, 1);
  if (glow) { g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = glow; } else { g.shadowColor = "rgba(0,0,0,0.28)"; g.shadowBlur = 16; g.shadowOffsetY = 5; }
  g.fillStyle = "rgba(255,255,255,0.96)"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = "rgba(150,110,20,0.32)"; g.lineWidth = Math.max(1, r * 0.07); g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.stroke();
  g.fillStyle = "rgba(150,110,20,0.34)"; starPath(r * 0.42); g.fill();
  g.restore();
}
function speaker(x, y, s, a, t) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = WHITE;
  g.beginPath(); g.moveTo(-18, -7); g.lineTo(-8, -7); g.lineTo(4, -17); g.lineTo(4, 17); g.lineTo(-8, 7); g.lineTo(-18, 7); g.closePath(); g.fill();
  g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 2; i++) { g.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 6 - i)); g.beginPath(); g.arc(6, 0, 10 + i * 9, -0.8, 0.8); g.stroke(); }
  g.restore();
}
// frosted glass, darkened a touch inside: the spiral behind is bright, so white type needs the extra depth
function panel(x, y, w, h, r, o = {}) {
  glass(x, y, w, h, r, o);
  const a = (o.a ?? 1) * (o.dark ?? 0.22); if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = "#000"; g.beginPath(); g.roundRect(x - w / 2 + 1.5, y - h / 2 + 1.5, w - 3, h - 3, Math.max(0, r - 1.5)); g.fill(); g.restore();
}
function pill(x, y, label, o = {}) {
  const sz = o.size || 28, w = (o.w || width(label, sz, SANS, o.weight || 500)) + (o.pad ?? 56), h = o.h || 64;
  panel(x, y, w, h, h / 2, { tint: o.tint ?? TINT + 0.05, fill: o.fill || 0 });
  text(label, x + (o.dx || 0), y + 1, sz, { weight: o.weight || 500, shadow: false, alpha: o.alpha ?? 1, color: o.color });
  return w;
}
// sparkle burst: n little stars thrown out from (x, y)
function burst(x, y, u, n = 10, R = 150, seed = 1, size = 14) {
  if (u < 0 || u > 1.1) return;
  for (let i = 0; i < n; i++) {
    const an = (i / n) * Math.PI * 2 + hash(i, seed) * 0.6, d = eOut(u / 0.9) * R * (0.6 + 0.5 * hash(i, seed + 1));
    star4(x + Math.cos(an) * d, y + Math.sin(an) * d, size * (0.6 + 0.6 * hash(i, seed + 2)) * (1 - 0.5 * clamp(u)), 1 - clamp(u / 1.05));
  }
}
function check(x, y, s, k, a = 1) {   // a tick drawn on by k
  if (k <= 0) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
  const p = [[x - 14 * s, y + 1 * s], [x - 4 * s, y + 11 * s], [x + 16 * s, y - 11 * s]], L1 = 14, L2 = 30, d = k * (L1 + L2);
  g.beginPath(); g.moveTo(...p[0]);
  if (d <= L1) g.lineTo(lerp(p[0][0], p[1][0], d / L1), lerp(p[0][1], p[1][1], d / L1));
  else { g.lineTo(...p[1]); g.lineTo(lerp(p[1][0], p[2][0], (d - L1) / L2), lerp(p[1][1], p[2][1], (d - L1) / L2)); }
  g.stroke(); g.restore();
}

// ---------------------------------------------------------------- hook
SC.hook = (t) => {
  reveal([{ s: "Make" }, { s: "every" }], CX, 700, 124, -0.6, t);
  reveal([{ s: "win" }, { s: "feel" }, { s: "like" }], CX, 832, 124, E("h2").hit - 0.05, t);
  reveal([{ s: "a" }, { s: "win.", italic: true }], CX, 964, 124, E("h3").hit - 0.5, t, { glow: 0.15 });
  // a coin pops in above line one and keeps turning
  const u1 = U("h1", t), cx = CX + 318, cy = 572 + Math.sin(t * 2.1) * 6;
  if (u1 > -0.02) {
    const s = back(u1 / 0.32, 2.2), ding = U("h2", t) >= 0 ? Math.exp(-U("h2", t) / 0.5) : 0;
    coin(cx, cy, 34 * s, clamp(u1 / 0.08), u1 < 0.6 ? (1 - eOut(u1 / 0.6)) * Math.PI * 2 : Math.sin(t * 1.4) * 0.5, 22 * ding);
    const u2 = U("h2", t); if (u2 >= 0 && u2 < 1.1) { const p = eOut(u2 / 1.0); ring(cx, cy, 40 + p * 90, 1.6, 0.7 * (1 - clamp(u2 / 1.0))); }
  }
  // the star leaves the coin and lands on "win."
  const gap = 124 * 0.26, w3 = width("a", 124, SERIF) + gap + width("win.", 124, SERIF, 400, true), ex = CX + w3 / 2 + 26, ey = 916;
  const u3 = U("h3", t);
  if (u3 > -0.45) {
    const k = eIO((u3 + 0.45) / 0.45), x = lerp(cx, ex, k), y = lerp(cy, ey, k) - Math.sin(Math.PI * k) * 110;
    if (u3 < 0) { for (let i = 1; i < 7; i++) { const kk = eIO((u3 + 0.45 - i * 0.025) / 0.45); if (kk > 0) star4(lerp(cx, ex, kk), lerp(cy, ey, kk) - Math.sin(Math.PI * kk) * 110, 10 - i, 0.5 - i * 0.06); } star4(x, y, 16, 1); }
    else {
      star4(ex, ey, 20 + 10 * Math.exp(-u3 / 0.25), 0.7 + 0.3 * Math.exp(-u3 / 0.6));
      burst(ex, ey, u3, 9, 110, 3, 11);
    }
  }
  const u = U("hpill", t);
  if (u > -0.05) {
    const s = back(u / 0.32, 1.7);
    g.save(); g.translate(CX, 1170); g.scale(s, s); g.globalAlpha *= clamp((u + 0.05) / 0.1);
    panel(0, 0, 330, 76, 38, { tint: TINT + 0.05 }); speaker(-112, 0, 1, 1, t); text("Sound on", 18, 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
};

// ---------------------------------------------------------------- 01 collect: the wallet
const C1 = { y: 1000, w: 820, h: 540 };
const FLIGHTS = [["c1", 1010, 560], ["c2", 70, 640], ["c3", 1010, 1330]];
function walletValue(t) {
  let v = 0;
  if (t >= E("c1").hit) v = 10; if (t >= E("c2").hit) v = 20; if (t >= E("c3").hit) v = 30; if (t >= E("bonus").hit) v = 80;
  const sh = E("shower"), n = sh.onsets.length;
  if (t >= sh.start) { const k = steps("shower", t); v = 80 + Math.round((1200 * k / n) / 10) * 10; }
  return v;
}
function lastBump(t) {
  let last = -9;
  for (const k of ["c1", "c2", "c3", "bonus"]) if (t >= E(k).hit) last = E(k).hit;
  for (const o of E("shower").onsets) if (t >= o) last = o;
  return last;
}
SC.collect = (t, sc) => {
  chapter("01", "Collect", t, sc.t0);
  reveal([{ s: "Hear" }, { s: "every" }, { s: "coin.", italic: true }], CX, 484, 112, sc.t0 + 0.45, t, { glow: 0.1 });
  const ci = E("card_in"), co = E("card_out");
  const kin = sine((t - ci.start) / 0.62), kout = sine((t - co.start) / 0.6);
  if (kin <= 0) return;
  const cy = C1.y + (1 - kin) * 760 + kout * 620, top = cy - C1.h / 2, L = CX - C1.w / 2, R = CX + C1.w / 2;
  const ny = top + 245;
  // the coin shower spills out of the wallet's top edge, falls behind it and drops out below
  const sh = E("shower");
  if (t >= sh.start) sh.onsets.forEach((o, i) => {
    for (let j = 0; j < 2; j++) {
      const id = i * 2 + j, u = t - o - j * 0.04; if (u < 0 || u > 1.7) continue;
      const x0 = CX + (hash(id, 1) - 0.5) * 620, vx = (hash(id, 2) - 0.5) * 520, vy = -(470 + hash(id, 3) * 230);
      const x = x0 + vx * u, y = top + 30 + vy * u + 0.5 * 1500 * u * u;
      coin(x, y, 20 + 8 * hash(id, 4), (1 - clamp((y - 1330) / 80)) * (1 - kout), u * (5 + 4 * hash(id, 5)) + id);
    }
  });
  g.save(); g.globalAlpha *= kin * (1 - kout);
  panel(CX, cy, C1.w, C1.h, 54, { tint: TINT });
  coin(L + 74, top + 72, 22, 1, Math.sin(t * 1.3) * 0.6);
  text("Wallet", L + 112, top + 72, 32, { align: "left", weight: 600, shadow: false });
  text("Money & Rewards", R - 54, top + 74, 25, { align: "right", alpha: 0.6, shadow: false });
  line(L + 50, top + 130, R - 50, top + 130, 1, 0.25);
  // the counter
  const v = walletValue(t), ub = t - lastBump(t), bump = 1 + 0.07 * Math.exp(-ub / 0.12), glowK = Math.exp(-Math.max(0, t - sh.start - 1.6) / 0.6) * (t >= sh.start ? 1 : 0);
  g.save(); g.translate(CX, ny); g.scale(bump, bump); text(fmt(v), 0, 0, 160, { font: SERIF, shadow: false, glow: 0.1 + 0.3 * glowK * clamp((t - sh.start) / 0.3) }); g.restore();
  text("coins collected", CX, top + 372, 28, { alpha: 0.65, shadow: false });
  // ledger chips
  const chips = [["c1", "+10"], ["c2", "+10"], ["c3", "+10"], ["bonus", "+50 bonus"], ["shower", "+1,200 shower"]];
  let x = L + 60;
  chips.forEach(([k, s]) => {
    const w = width(s, 26, SANS, 500) + 40, at = k === "shower" ? E(k).start + 1.45 : E(k).hit, u = t - at;
    if (u >= -0.02) {
      const sc_ = k === "shower" ? lerp(0.9, 1, sine(u / 0.4)) : back(u / (k === "bonus" ? 0.42 : 0.26), k === "bonus" ? 2.6 : 1.8);
      g.save(); g.translate(x + w / 2, top + 460); g.scale(sc_, sc_); g.globalAlpha *= k === "shower" ? sine(u / 0.4) : clamp((u + 0.02) / 0.08);
      panel(0, 0, w, 58, 29, { tint: k === "bonus" || k === "shower" ? TINT + 0.12 : TINT + 0.04 });
      text(s, 0, 1, 26, { weight: 500, shadow: false }); g.restore();
      if (k === "bonus") burst(x + w / 2, top + 460, u, 10, 120, 5, 12);
    }
    x += w + 14;
  });
  g.restore();
  // coins fly into the counter, landing on their clink
  FLIGHTS.forEach(([k, sx, sy], i) => {
    const u = U(k, t);
    if (u >= -0.5 && u < 0) {
      const p = eIO((u + 0.5) / 0.5), mx = lerp(sx, CX, 0.5) + (i === 1 ? -60 : 60), my = Math.min(sy, ny) - 200;
      const x = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * mx + p * p * CX, y = (1 - p) * (1 - p) * sy + 2 * (1 - p) * p * my + p * p * ny;
      coin(x, y, lerp(30, 40, p), clamp((u + 0.5) / 0.1), u * 14);
    }
    if (u >= 0 && u < 0.9) {
      ring(CX, ny, 70 + eOut(u / 0.6) * 34, 1.6, 0.6 * (1 - clamp(u / 0.6)) * (1 - kout));
      text("+10", CX + 210, ny - 50 - 50 * eOut(u / 0.9), 34, { weight: 600, alpha: (1 - clamp((u - 0.4) / 0.5)) * clamp(u / 0.1) });
    }
  });
};

// ---------------------------------------------------------------- 02 level up: the XP bar
const C2 = { y: 980, w: 820, h: 380 };
SC.level = (t, sc) => {
  chapter("02", "Level up", t, sc.t0);
  const ul = U("lvl", t), out = sine(ul / 0.35);
  if (out < 1) {
    g.save(); g.globalAlpha *= 1 - out;
    reveal([{ s: "Progress" }], CX, 484, 112, sc.t0 + 0.45, t);
    reveal([{ s: "you" }, { s: "can" }, { s: "hear.", italic: true }], CX, 600, 112, sc.t0 + 0.7, t, { glow: 0.1 });
    g.restore();
  }
  if (ul >= -0.05) {
    const k = sine((ul + 0.05) / 0.5);
    g.save(); g.globalAlpha *= k;
    const gl = 0.15 + 0.4 * Math.exp(-Math.max(0, ul) / 0.8);
    const w1 = width("Level", 130, SERIF), w2 = width("12", 130, SERIF, 400, true), gp = 34, x0 = CX - (w1 + gp + w2) / 2;
    text("Level", x0, 540, 130, { font: SERIF, align: "left", blur: (1 - k) * 18, glow: gl });
    g.save(); const s2 = back(clamp((ul - 0.05) / 0.4), 2); g.translate(x0 + w1 + gp + w2 / 2, 540); g.scale(s2, s2);
    text("12", 0, 0, 130, { font: SERIF, italic: true, blur: (1 - k) * 18, glow: gl }); g.restore();
    g.restore();
    burst(CX, 540, ul, 14, 380, 7, 16);
  }
  const ux = U("xp_in", t);
  if (ux < -0.05) return;
  const kin = back(ux / 0.45, 1.3), top = C2.y - C2.h / 2, L = CX - C2.w / 2, R = CX + C2.w / 2;
  g.save(); g.globalAlpha *= clamp((ux + 0.05) / 0.15); g.translate(CX, C2.y); g.scale(lerp(0.85, 1, kin), lerp(0.85, 1, kin)); g.translate(-CX, -C2.y);
  panel(CX, C2.y, C2.w, C2.h, 50, { tint: TINT });
  // xp progress
  const tk = E("ticks"), n = steps("ticks", t), N = tk.onsets.length, lastO = tk.onsets[n - 1] ?? -9;
  let prog = t < tk.start ? 0.25 : lerp(0.25, 1, clamp((n - 1 + sine((t - lastO) / 0.05)) / (N - 1)));
  if (n === 0) prog = 0.25;
  const leveled = ul >= 0, reset = leveled ? eIO((ul - 0.7) / 0.6) : 0;
  if (leveled) prog = lerp(1, 0.04, reset);
  // avatar ring with the level inside
  const ax = L + 128, ay = C2.y - 10, ar = 76;
  panel(ax, ay, ar * 2, ar * 2, ar, { tint: TINT + 0.06 });
  g.save(); g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 6; g.beginPath(); g.arc(ax, ay, ar + 14, 0, 7); g.stroke();
  g.strokeStyle = WHITE; g.lineCap = "round"; g.beginPath(); g.arc(ax, ay, ar + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); g.stroke(); g.restore();
  const sw = sine(ul / 0.3);
  if (sw < 1) text("11", ax, ay + 4, 76, { font: SERIF, shadow: false, alpha: 1 - sw, blur: sw * 10 });
  if (sw > 0) text("12", ax, ay + 4 + (1 - sw) * 20, 76, { font: SERIF, italic: true, shadow: false, alpha: sw, blur: (1 - sw) * 10 });
  if (ul >= 0 && ul < 1.0) ring(ax, ay, ar + 14 + eOut(ul / 0.9) * 120, 2, 0.8 * (1 - clamp(ul / 0.9)));
  // name, xp numbers, bar
  const bx = L + 262, bw = R - 56 - bx, by = C2.y + 2;
  text(leveled && sw > 0.5 ? "Level 12" : "Level 11", bx, C2.y - 84, 38, { align: "left", weight: 600, shadow: false });
  const goal = leveled ? 3000 : 2400, xp = leveled ? Math.round(lerp(2400, 0, reset) / 10) * 10 : Math.round(prog * 2400 / 10) * 10;
  text(`${fmt(leveled && reset > 0 ? xp : (leveled ? 2400 : xp))} / ${fmt(leveled && reset > 0 ? goal : 2400)} XP`, R - 56, C2.y - 82, 26, { align: "right", alpha: 0.7, shadow: false });
  g.save(); g.fillStyle = "rgba(0,0,0,0.22)"; g.beginPath(); g.roundRect(bx, by - 16, bw, 32, 16); g.fill(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = WHITE; g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 10 + 30 * (leveled ? Math.exp(-ul / 0.4) : 0);
  g.beginPath(); g.roundRect(bx, by - 16, Math.max(32, bw * prog), 32, 16); g.fill(); g.restore();
  // segment marks over the bar
  for (let i = 1; i < 12; i++) line(bx + bw * i / 12, by - 9, bx + bw * i / 12, by + 9, 1.5, 0.18);
  // a bright tick head rides the bar's end while it fills
  if (!leveled && n > 0) dot(bx + bw * prog - 8, by, 6, Math.exp(-(t - lastO) / 0.1), 14);
  if (leveled) burst(bx + bw, by, ul, 10, 140, 11, 13);
  // perk line: lights on its ding
  const up = U("perk", t), pk = sine(up / 0.3);
  g.save(); star4(bx + 12, C2.y + 84, 12 + 6 * (up >= 0 ? Math.exp(-up / 0.3) : 0), lerp(0.45, 1, pk));
  if (pk < 1) text("Next: 2× XP perk", bx + 38, C2.y + 86, 26, { align: "left", alpha: 0.75 * (1 - pk), shadow: false });
  if (pk > 0) text("Perk unlocked: 2× XP", bx + 38, C2.y + 86, 26, { align: "left", weight: 600, alpha: pk, shadow: false, blur: (1 - pk) * 6 });
  if (up >= 0 && up < 1) ring(bx + 12, C2.y + 84, 14 + eOut(up / 0.8) * 20, 1.5, 0.7 * (1 - clamp(up / 0.8)));
  g.restore();
  g.restore();
  // claim button below the card
  const uc = U("claim", t), uin = t - (E("perk").hit + 0.35);
  if (uin >= 0) {
    const a = sine(uin / 0.4), press = uc >= 0 ? 1 - 0.07 * Math.exp(-uc / 0.09) * Math.sin(Math.PI * clamp(uc / 0.18)) : 1, done = uc >= 0.1;
    g.save(); g.globalAlpha *= a; g.translate(CX, 1290 + (1 - a) * 20); g.scale(press, press);
    panel(0, 0, 380, 88, 44, { tint: TINT + 0.1, fill: done ? 0.0 : 0.82 });
    if (!done) text("Claim reward", 0, 1, 32, { weight: 600, color: "#2a2108", shadow: false });
    else { const kk = sine((uc - 0.1) / 0.25); check(-92, 1, 1, kk); text("Claimed", 20, 1, 32, { weight: 600, shadow: false, alpha: kk }); }
    g.restore();
    if (uc >= 0) burst(CX, 1290, uc, 8, 190, 13, 10);
  }
};

// ---------------------------------------------------------------- 03 unlock: the achievement
const SLOTS = [["star", 610], ["gem", 750], ["bolt", 890]];
const SHELF = { y: 1270, w: 820, h: 160 };
function gem(x, y, r, a = 1, glint = 0) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 14 + 30 * glint;
  g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.moveTo(-r, -r * 0.3); g.lineTo(-r * 0.5, -r * 0.8); g.lineTo(r * 0.5, -r * 0.8); g.lineTo(r, -r * 0.3); g.lineTo(0, r); g.closePath(); g.fill();
  g.shadowColor = "transparent"; g.strokeStyle = "rgba(150,110,20,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-r, -r * 0.3); g.lineTo(r, -r * 0.3); g.moveTo(-r * 0.5, -r * 0.8); g.lineTo(-r * 0.2, -r * 0.3); g.lineTo(0, r); g.lineTo(r * 0.2, -r * 0.3); g.lineTo(r * 0.5, -r * 0.8); g.stroke();
  g.restore();
}
function bolt(x, y, r, a = 1) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 16; g.fillStyle = WHITE;
  g.beginPath(); g.moveTo(r * 0.25, -r); g.lineTo(-r * 0.6, r * 0.12); g.lineTo(-r * 0.05, r * 0.12); g.lineTo(-r * 0.25, r); g.lineTo(r * 0.6, -r * 0.15); g.lineTo(r * 0.05, -r * 0.15); g.closePath(); g.fill(); g.restore();
}
function item(kind, x, y, r, a, extra = 0) {
  if (kind === "star") { g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = WHITE; g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 16 + 26 * extra; starPath(r, 0.45); g.fill(); g.restore(); }
  else if (kind === "gem") gem(x, y, r, a, extra);
  else bolt(x, y, r, a);
}
SC.unlock = (t, sc) => {
  chapter("03", "Unlock", t, sc.t0);
  const ub = U("badge", t);
  const mx = CX, my = 730, mr = 160;
  // the medallion flips in: three half turns that settle
  if (ub >= -0.05) {
    const p = eOut(clamp((ub + 0.05) / 0.85)), ang = (1 - p) * Math.PI * 3, sx = Math.cos(ang), front = sx >= 0;
    const a = clamp((ub + 0.05) / 0.2), s = lerp(0.7, 1, p) * (1 + 0.04 * Math.exp(-Math.max(0, ub - 0.8) / 0.2) * (ub > 0.8 ? 1 : 0));
    g.save(); g.globalAlpha *= a; g.translate(mx, my); g.scale(Math.max(0.04, Math.abs(sx)) * s, s);
    panel(0, 0, mr * 2, mr * 2, mr, { tint: TINT + 0.05 + (front ? 0 : 0.06) });
    ring(0, 0, mr - 22, 2, 0.75);
    for (let i = 0; i < 24; i++) { const an = (i / 24) * Math.PI * 2; dot(Math.cos(an) * (mr - 40), Math.sin(an) * (mr - 40), 2.2, 0.55); }
    if (front) {
      g.save(); g.fillStyle = WHITE; g.shadowColor = "rgba(255,255,255,0.7)"; g.shadowBlur = 18; g.translate(0, -62); starPath(20, 0.45); g.fill(); g.restore();
      text("1K", 0, 14, 104, { font: SERIF, shadow: false });
      text("COINS", 0, 84, 22, { weight: 600, spacing: 5, alpha: 0.75, shadow: false });
    }
    g.restore();
    // sparkles twinkle round it on the chime's glitter
    E("badge").onsets.forEach((o, i) => {
      const u = t - o; if (u < 0 || u > 0.9) return;
      const an = hash(i, 21) * Math.PI * 2, d = mr + 30 + hash(i, 22) * 70;
      star4(mx + Math.cos(an) * d, my + Math.sin(an) * d, 8 + 10 * hash(i, 23), Math.sin(Math.PI * clamp(u / 0.9)));
    });
    if (ub > 0.85 && ub < 2.2) ring(mx, my, mr + eOut((ub - 0.85) / 1.2) * 260, 1.5, 0.55 * (1 - clamp((ub - 0.85) / 1.2)));
    const k1 = sine((ub - 0.75) / 0.5), k2 = sine((ub - 0.95) / 0.55);
    text("ACHIEVEMENT UNLOCKED", CX, 960, 26, { weight: 600, spacing: 5, alpha: 0.8 * k1, blur: (1 - k1) * 8 });
    reveal([{ s: "First" }, { s: "thousand.", italic: true }], CX, 1050, 88, E("badge").hit + 0.95, t, { glow: 0.1 });
  }
  // the collection shelf
  const ks = sine((t - (E("badge").hit + 1.6)) / 0.5);
  if (ks <= 0) return;
  const top = SHELF.y - SHELF.h / 2, L = CX - SHELF.w / 2;
  const us = U("set", t), done = us >= 0, flash = done ? Math.exp(-us / 0.35) : 0;
  g.save(); g.globalAlpha *= ks; g.translate(0, (1 - ks) * 40);
  panel(CX, SHELF.y, SHELF.w, SHELF.h, 44, { tint: TINT + 0.18 * flash });
  text("Collection", L + 60, SHELF.y - 22, 32, { align: "left", weight: 600, shadow: false });
  const got = SLOTS.filter(([k]) => t >= E(k).hit).length;
  if (!done) text(`${got} / 3 items`, L + 60, SHELF.y + 24, 26, { align: "left", alpha: 0.65, shadow: false });
  else { const s = back(us / 0.3, 2.2); g.save(); g.translate(L + 60, SHELF.y + 24); g.scale(s, s); text("Set complete", 0, 0, 26, { align: "left", weight: 600, shadow: false }); g.restore(); }
  SLOTS.forEach(([k, x]) => {
    const u = U(k, t);
    ring(x, SHELF.y, 50, 1.5, u >= 0 ? 0.25 : 0.45);
    if (u < 0) dot(x, SHELF.y, 4, 0.35);
    else {
      const s = k === "bolt" ? back(u / 0.4, 3.2) : back(u / 0.3, 1.8);
      g.save(); g.translate(x, SHELF.y); g.scale(s, s); panel(0, 0, 100, 100, 50, { tint: TINT + 0.08 }); g.restore();
      item(k, x, SHELF.y + (k === "gem" ? 4 : 2), 30 * s, 1, Math.exp(-u / 0.4));
      if (u < 0.9) ring(x, SHELF.y, 50 + eOut(u / 0.8) * 50, 1.5, 0.7 * (1 - clamp(u / 0.8)));
    }
  });
  if (done) burst(CX + 150, SHELF.y, us, 12, 300, 17, 12);
  g.restore();
  // each item flies from the medallion into its slot and lands on its sound
  SLOTS.forEach(([k, x], i) => {
    const u = U(k, t), d = 0.55;
    if (u < -d || u >= 0) return;
    // a wide arc round the right of the title, so nothing crosses the type
    const sx = mx + 150, sy = my + 30, ex = x, ey = SHELF.y + (1 - ks) * 40, qx = 1050, qy = 1040;
    const at = (pp) => [(1 - pp) * (1 - pp) * sx + 2 * (1 - pp) * pp * qx + pp * pp * ex, (1 - pp) * (1 - pp) * sy + 2 * (1 - pp) * pp * qy + pp * pp * ey];
    const p = eIO((u + d) / d), [px, py] = at(p);
    for (let j = 1; j < 6; j++) { const pp = eIO((u + d - j * 0.03) / d); if (pp > 0) { const [tx, ty] = at(pp); star4(tx, ty, 9 - j, 0.45 - j * 0.07); } }
    item(k, px, py, 30, clamp((u + d) / 0.1), 0.5);
  });
};

// ---------------------------------------------------------------- 04 paid: payment, till, streak
SC.paid = (t, sc) => {
  chapter("04", "Paid", t, sc.t0);
  reveal([{ s: "Even" }, { s: "money" }], CX, 484, 112, sc.t0 + 0.45, t);
  reveal([{ s: "sounds" }, { s: "good.", italic: true }], CX, 600, 112, sc.t0 + 0.7, t, { glow: 0.1 });
  const uf = U("fold", t), fold = sine(uf / 0.45);
  if (uf >= 0) for (let i = 0; i < 46; i++) { const d = eOut(uf / 0.9); dot(CX + (hash(i, 31) - 0.5) * 820 * (0.6 + 0.6 * d), 760 + hash(i, 32) * 600 - d * 90 * hash(i, 33), 1.5 + 2 * hash(i, 34), (1 - clamp(uf / 0.9)) * 0.85); }
  g.save(); g.globalAlpha *= 1 - fold; g.filter = fold > 0.01 ? `blur(${(fold * 14).toFixed(1)}px)` : "none";
  // payment notification drops in on the chime
  const up = U("pay", t);
  if (up >= -0.35) {
    const k = up < 0 ? eOut((up + 0.35) / 0.35) : 1, y = lerp(690, 800, k) + (up >= 0 ? 6 * Math.exp(-up / 0.15) * Math.sin(up * 30) : 0);
    g.save(); g.globalAlpha *= clamp((up + 0.35) / 0.2);
    panel(CX, y, 820, 150, 40, { tint: TINT + 0.04 + 0.12 * (up >= 0 ? Math.exp(-up / 0.5) : 0) });
    const ix = CX - 410 + 84;
    panel(ix, y, 84, 84, 42, { tint: TINT + 0.12 }); check(ix, y, 1, up >= 0 ? sine(up / 0.35) : 0);
    if (up >= 0 && up < 1) ring(ix, y, 42 + eOut(up / 0.8) * 46, 1.5, 0.7 * (1 - clamp(up / 0.8)));
    text("Payment received", ix + 68, y - 20, 32, { align: "left", weight: 600, shadow: false });
    text("Order #2048  ·  just now", ix + 68, y + 22, 25, { align: "left", alpha: 0.65, shadow: false });
    text("+$49", CX + 410 - 56, y + 4, 72, { font: SERIF, align: "right", shadow: false });
    g.restore();
  }
  // revenue panel with a till drawer that slides out, rings, and closes
  const ut = U("till", t), tin = sine((t - (E("pay").hit + 0.9)) / 0.5);
  if (tin > 0) {
    const py = 1060, bell = ut - 0.2;
    const open = ut < 0 ? 0 : (ut < 1.4 ? eOut(ut / 0.22) : 1 - eIO((ut - 1.4) / 0.4));
    // the drawer: drawn first so it slides out from under the panel
    if (open > 0.01) {
      const dy = py + 60 + open * 118;
      g.save(); g.globalAlpha *= tin;
      panel(CX, dy, 720, 96, 28, { tint: TINT + 0.03 });
      for (let i = 0; i < 5; i++) {
        const cx = CX - 288 + i * 144; if (i) line(cx - 72, dy - 30, cx - 72, dy + 30, 1.2, 0.3);
        const rat = bell >= 0 ? Math.exp(-bell / 0.35) * Math.sin(bell * 50 + i * 2) * 5 : 0;
        for (let j = 0; j < 3; j++) coin(cx - 26 + j * 26, dy + 4 + (j % 2) * -6 + rat * (j % 2 ? 1 : -1), 15, 0.95, 0.9);
      }
      g.restore();
    }
    g.save(); g.globalAlpha *= tin; g.translate(0, (1 - tin) * 40);
    const shake = bell >= 0 ? Math.exp(-bell / 0.2) * Math.sin(bell * 60) * 4 : 0;
    panel(CX + shake, py, 820, 240, 44, { tint: TINT + 0.14 * (bell >= 0 ? Math.exp(-bell / 0.4) : 0) });
    text("Revenue today", CX - 410 + 60, py - 66, 28, { align: "left", alpha: 0.7, shadow: false });
    // bell icon top right rings on the ka-ching
    g.save(); g.translate(CX + 410 - 80, py - 66); g.rotate(bell >= 0 ? Math.exp(-bell / 0.3) * Math.sin(bell * 40) * 0.4 : 0);
    g.fillStyle = WHITE; g.beginPath(); g.moveTo(-16, 10); g.quadraticCurveTo(-16, -18, 0, -18); g.quadraticCurveTo(16, -18, 16, 10); g.lineTo(20, 14); g.lineTo(-20, 14); g.closePath(); g.fill();
    g.beginPath(); g.arc(0, 18, 5, 0, 7); g.fill(); g.restore();
    if (bell >= 0 && bell < 1) { ring(CX + 410 - 80, py - 66, 26 + eOut(bell / 0.8) * 60, 1.5, 0.7 * (1 - clamp(bell / 0.8))); }
    const sw = sine(bell / 0.22);
    if (sw < 1) text("$1,235", CX - 410 + 56, py + 30, 120, { font: SERIF, align: "left", shadow: false, alpha: 1 - sw, blur: sw * 10 });
    if (sw > 0) text("$1,284", CX - 410 + 56, py + 30 - (1 - sw) * 24, 120, { font: SERIF, align: "left", shadow: false, alpha: sw, glow: 0.3 * Math.exp(-Math.max(0, bell) / 0.6) });
    if (sw > 0) text("+4%", CX + 410 - 60, py + 46, 30, { align: "right", weight: 600, alpha: 0.75 * sw, shadow: false });
    g.restore();
    if (bell >= 0) burst(CX - 120, py + 20, bell, 10, 260, 41, 12);
  }
  // sales streak: chips light one by one on the rising chime
  const uc = U("combo", t), cin = sine((t - (E("till").hit + 1.85)) / 0.4);
  if (cin > 0) {
    const row = 1300;
    for (let i = 0; i < 5; i++) {
      const x = CX - 4 * 80 + i * 160, at = E("combo").hit + 0.05 + i * 0.17, u = t - at, lit = u >= 0;
      const s = lit ? back(u / 0.24, 2.2) * (1 + 0.04 * i) : 1;
      g.save(); g.globalAlpha *= cin * sine((cin - i * 0.08) / 0.6 + 0.4); g.translate(x, row + (1 - cin) * 30); g.scale(s, s);
      const fk = lit ? sine(u / 0.18) : 0;
      panel(0, 0, 132, 84, 42, { tint: TINT, fill: 0.8 * fk, dark: 0.22 * (1 - fk) });
      if (fk < 1) text(`×${i + 1}`, 0, 2, 38, { font: SERIF, alpha: 0.6 * (1 - fk), shadow: false });
      if (fk > 0) text(`×${i + 1}`, 0, 2, 40, { font: SERIF, italic: true, alpha: fk, color: "#2a2108", shadow: false });
      g.restore();
      if (lit && u < 0.6) ring(x, row, 44 + eOut(u / 0.5) * 40, 1.5, 0.6 * (1 - clamp(u / 0.5)));
    }
    const ue = uc - 1.0;
    if (ue >= 0) { const k = sine(ue / 0.4); text("5 sales in a row", CX, 1380, 26, { weight: 500, alpha: 0.75 * k, blur: (1 - k) * 6 }); }
  }
  g.restore();
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
