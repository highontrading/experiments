// SOUND FX grain reel 04 'Words hit harder with sound.' Kinetic typography and writing. Uses reel-grain/core.js helpers.
"use strict";
const SC = {};

// ---------------------------------------------------------------- shared helpers
function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
// where each sound's transient really is (s after its start), for visuals that must land on the hit
const PEAK = { hslam: 0.06, t1: 0.012, t2: 0.03, t3: 0.012, slam1: 0.06, read: 0.05, heard: 0.06, felt: 0.042,
  kT: 0.01, kY: 0.01, kP: 0.01, kE: 0.01, mk1: 0.005, mk2: 0.005, mk3: 0.005, space: 0.014, enter: 0.011,
  hpill: 0.04, kpop: 0.04, hpop: 0.04 };
const L = (k) => E(k).start + (PEAK[k] ?? 0);
// a camera shake that decays after each listed hit: [[key, px]]
function shakeOf(t, list) {
  let x = 0, y = 0;
  for (const [k, amp] of list) {
    const u = t - L(k); if (u < 0 || u > 0.7) continue;
    const d = amp * Math.exp(-u / 0.11); x += d * Math.sin(u * 73 + 1); y += d * Math.cos(u * 59);
  }
  return [x, y];
}
function caret(x, y, h, t, solid, a = 1) {
  if (a <= 0.003) return;
  const on = solid ? 1 : (Math.floor(t * 2.4) % 2 ? 0.12 : 1);
  g.save(); g.globalAlpha *= a * on; g.fillStyle = WHITE; g.beginPath(); g.roundRect(x - 2, y - h / 2, 4, h, 2); g.fill(); g.restore();
}
// one row of characters, each struck at its own time: it lands from slightly larger and inks in. Returns the x after
// the last character that has landed.
function typeRow(str, x, y, size, times, t, o = {}) {
  const f = o.font || SERIF, wt = o.weight || 400, it = !!o.italic;
  let end = x;
  for (let i = 0; i < str.length; i++) {
    const at = times[i]; if (at === undefined || t < at) break;
    const x0 = x + width(str.slice(0, i), size, f, wt, it), x1 = x + width(str.slice(0, i + 1), size, f, wt, it);
    end = x1;
    if (str[i] === " ") continue;
    const u = t - at, k = eOut(u / 0.07), s = lerp(o.from ?? 1.28, 1, k);
    g.save(); g.translate((x0 + x1) / 2, y); g.scale(s, s);
    text(str[i], 0, 0, size, { font: f, weight: wt, italic: it, alpha: (o.alpha ?? 1) * clamp(u / 0.03), glow: (o.glow ?? 0.3) * Math.exp(-u / 0.12), shadow: o.shadow });
    g.restore();
  }
  return end;
}
// glide between positions, one step per time
function stepX(t, times, xs, x0, dur = 0.08) {
  let n = 0; while (n < times.length && times[n] <= t) n++;
  if (!n) return x0;
  return lerp(n > 1 ? xs[n - 2] : x0, xs[n - 1], eOut((t - times[n - 1]) / dur));
}
function polyline(pts, w, a, glow = 0) {
  if (pts.length < 2 || a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  if (glow) { g.shadowColor = "rgba(255,255,255,0.6)"; g.shadowBlur = glow; }
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
}
function dust(x, y, spread, u, n = 22, seed = 1, a = 0.8) {
  if (u < 0 || u > 0.8) return;
  const d = eOut(u / 0.8);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, sp = 0.3 + hash(i, seed);
    dot(x + side * (spread * 0.35 + d * spread * 0.55 * sp), y - d * 70 * hash(i, seed + 2) + d * d * 30, 1.6 + 2.2 * hash(i, seed + 3), a * (1 - u / 0.8));
  }
}
// a frosted panel with a darker wash, so white type stays crisp over the bright sky
function pane(x, y, w, h, r, o = {}) {
  glass(x, y, w, h, r, o);
  if ((o.a ?? 1) <= 0.003) return;
  g.save(); g.globalAlpha *= (o.a ?? 1); g.fillStyle = `rgba(0,0,0,${o.wash ?? 0.15})`; g.beginPath(); g.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, r); g.fill(); g.restore();
}
function rrStroke(x, y, w, h, r, lw, a) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = lw; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.stroke(); g.restore(); }

// ---------------------------------------------------------------- hook
const H1 = "Words hit", H2 = "harder";
function speakerKey(x, y, a) {
  glass(x, y, 50, 50, 14, { tint: 0.3, a });
  g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.translate(x - 3, y);
  g.beginPath(); g.moveTo(-11, -5); g.lineTo(-5, -5); g.lineTo(3, -12); g.lineTo(3, 12); g.lineTo(-5, 5); g.lineTo(-11, 5); g.closePath(); g.fill();
  g.strokeStyle = WHITE; g.lineWidth = 2.4; g.lineCap = "round"; g.beginPath(); g.arc(5, 0, 7, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(5, 0, 13, -0.9, 0.9); g.stroke();
  g.restore();
}
SC.hook = (t) => {
  const e = E("hticks"), on = e.onsets, n = (H1 + H2).length, size = 132;
  const at = (i) => on[Math.min(on.length - 1, Math.floor((i * on.length) / n))];
  const t1 = [...H1].map((_, i) => at(i)), t2 = [...H2].map((_, i) => at(i + H1.length));
  const y1 = 700, y2 = 846, y3 = 1010;
  const [sx, sy] = shakeOf(t, [["hslam", 14]]);
  g.save(); g.translate(sx, sy);
  const x1 = CX - width(H1, size, SERIF) / 2, x2 = CX - width(H2, size, SERIF) / 2;
  const e1 = typeRow(H1, x1, y1, size, t1, t), e2 = typeRow(H2, x2, y2, size, t2, t);
  // the caret leads the typing, then waits for the slam
  const ul = t - L("hslam");
  const cx = t < t1[0] ? x1 : t < t2[0] ? e1 : e2, cy = t < t2[0] ? y1 : y2;
  caret(cx + 10, cy + 6, size * 0.7, t, t >= t1[0] && t <= on[on.length - 1] + 0.1, sine((t + 0.3) / 0.3) * (1 - sine((ul + 0.1) / 0.12)));
  // line 3 slams in
  if (ul > -0.14) {
    const k = clamp((ul + 0.14) / 0.14), s = ul < 0 ? lerp(1.9, 1, eIn(k)) : 1 + 0.035 * Math.exp(-ul / 0.08);
    const sz = 146, w1 = width("with", sz, SERIF), w2 = width("sound.", sz, SERIF, 400, true), gap = sz * 0.26, tw = w1 + gap + w2;
    const glow = ul >= 0 ? 0.5 * Math.exp(-ul / 0.45) : 0;
    g.save(); g.translate(CX, y3); g.scale(s, s);
    text("with", -tw / 2, 0, sz, { font: SERIF, align: "left", alpha: k, blur: (1 - k) * 16, glow });
    text("sound.", -tw / 2 + w1 + gap, 0, sz, { font: SERIF, italic: true, align: "left", alpha: k, blur: (1 - k) * 16, glow: glow + 0.12 });
    g.restore();
    if (ul >= 0) {
      const hw = eOut(ul / 0.5) * (tw / 2 + 140);
      line(CX - hw, y3 + 92, CX + hw, y3 + 92, 1.5, 0.7 * (1 - clamp(ul / 0.7)));
      dust(CX, y3 + 70, tw, ul, 26, 3);
    }
  }
  g.restore();
  // volume-up pill pops
  const u = t - L("hpill");
  if (u > -0.05) {
    const s = back(clamp((u + 0.05) / 0.32), 1.7);
    g.save(); g.translate(CX, 1225); g.scale(s, s);
    glass(0, 0, 300, 78, 39, { tint: 0.15 }); speakerKey(-108, 0, 1);
    text("Volume up", 26, 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
};

// ---------------------------------------------------------------- 01 typewriter: a page, a ruler and a bell
const PAPER = { y: 965, w: 820, h: 820 }, PL = 205, YS = 1090, RY = 488;
const TYPE_S = 200, LINE_S = 94, LINE = "Hear every key";
// the typewriter-line file: 14 strikes, then the bell, then the carriage glides back and slams
const LKEYS = [0.01, 0.17, 0.33, 0.45, 0.6, 0.69, 0.87, 1.04, 1.14, 1.23, 1.38, 1.53, 1.65, 1.8], LBELL = 1.97, LGLIDE = 2.2, LRET = 2.52;
function bellGlyph(x, y, rot, a) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.fillStyle = WHITE; g.shadowColor = "rgba(0,0,0,0.3)"; g.shadowBlur = 12;
  g.beginPath(); g.moveTo(-15, 9); g.bezierCurveTo(-13, 4, -11, -2, -11, -6); g.bezierCurveTo(-11, -14, -6, -17, 0, -17);
  g.bezierCurveTo(6, -17, 11, -14, 11, -6); g.bezierCurveTo(11, -2, 13, 4, 15, 9); g.closePath(); g.fill();
  g.beginPath(); g.roundRect(-18, 9, 36, 4, 2); g.fill(); g.beginPath(); g.arc(0, 17, 3.5, 0, 7); g.fill(); g.beginPath(); g.arc(0, -19, 2.5, 0, 7); g.fill();
  g.restore();
}
SC.typewriter = (t, sc) => {
  chapter("01", "Typewriter", t, sc.t0);
  const ep = E("paper"), pin = eOut((t - ep.start) / 0.7), out = sine((t - 10.55) / 0.4);
  if (pin <= 0) return;
  const tKeys = ["kT", "kY", "kP", "kE"].map(L), lt = E("line").start, lKeys = LKEYS.map((o) => lt + o);
  const crS = E("cr").start, crSlam = crS + 0.266, bell = lt + LBELL, glide2 = lt + LGLIDE, ret2 = lt + LRET;
  const typeXs = [1, 2, 3, 4].map((n) => PL + width("TYPE".slice(0, n), TYPE_S, SERIF));
  const lineXs = [...LINE].map((_, i) => PL + width(LINE.slice(0, i + 1), LINE_S, SERIF));
  // the carriage: where the next letter strikes
  let mx;
  if (t < crS) mx = stepX(t, tKeys, typeXs, PL);
  else if (t < crSlam) mx = lerp(typeXs[3], PL, eIO((t - crS) / (crSlam - crS)));
  else if (t < glide2) mx = stepX(t, lKeys, lineXs, PL);
  else if (t < ret2) mx = lerp(lineXs[lineXs.length - 1], PL, eIO((t - glide2) / (ret2 - glide2)));
  else mx = PL;
  const feed = 230 * eOut((t - crSlam) / 0.3) + 120 * eOut((t - ret2) / 0.3);
  let jolt = 0; for (const s of [...tKeys, ...lKeys]) { const u = t - s; if (u >= 0 && u < 0.25) jolt += 5 * Math.exp(-u / 0.045); }
  const py = PAPER.y + (1 - pin) * 360 - out * 110, ma = clamp((t - ep.start - 0.25) / 0.4) * (1 - out);
  // ruler, margin stop, bell and platen knob: the machine
  g.save(); g.globalAlpha *= ma;
  const r0 = 180, r1 = 900, bx = lineXs[lineXs.length - 1] + 36;
  line(r0, RY, r1, RY, 1.5, 0.7);
  for (let i = 0; i <= 40; i++) { const x = r0 + i * 18, big = i % 5 === 0; line(x, RY, x, RY - (big ? 16 : 8), 1.2, big ? 0.7 : 0.4); if (i % 10 === 0) text(`${i}`, x, RY - 34, 18, { weight: 500, alpha: 0.5, shadow: false }); }
  g.save(); g.fillStyle = WHITE; g.globalAlpha *= 0.9; g.beginPath(); g.roundRect(bx - 3, RY - 22, 6, 30, 3); g.fill(); g.restore();
  g.save(); g.fillStyle = WHITE; g.shadowColor = "rgba(255,255,255,0.7)"; g.shadowBlur = 10; g.beginPath(); g.moveTo(mx, RY + 6); g.lineTo(mx + 10, RY + 22); g.lineTo(mx - 10, RY + 22); g.closePath(); g.fill(); g.restore();
  const ub = t - bell, ring_ = ub >= 0 ? Math.exp(-ub / 0.4) : 0;
  bellGlyph(948, RY - 6, ub >= 0 ? 0.42 * Math.exp(-ub / 0.35) * Math.sin(ub * 32) : 0, 0.95);
  if (ub >= 0) for (let j = 0; j < 2; j++) { const p = clamp((ub - j * 0.16) / 0.9); if (p > 0 && p < 1) ring(948, RY - 6, 26 + eOut(p) * 46, 1.5, 0.7 * (1 - p)); }
  if (ub >= 0 && ub < 0.6) dot(bx, RY - 6, 5, ring_, 18);
  // platen knob turns one ratchet click at each return
  const turn = 0.9 * eOut((t - crS) / 0.3) + 0.9 * eOut((t - glide2) / 0.35);
  glass(132, RY - 4, 52, 52, 26, { tint: 0.2 });
  for (let i = 0; i < 8; i++) { const a = turn * Math.PI + (i * Math.PI) / 4; line(132 + Math.cos(a) * 12, RY - 4 + Math.sin(a) * 12, 132 + Math.cos(a) * 19, RY - 4 + Math.sin(a) * 19, 2, 0.75); }
  g.restore();
  // the page
  g.save(); g.globalAlpha *= (1 - out) * clamp(pin * 1.6);
  glass(CX, py, PAPER.w, PAPER.h, 26, { tint: 0.1 });
  g.save(); g.beginPath(); g.roundRect(CX - PAPER.w / 2, py - PAPER.h / 2, PAPER.w, PAPER.h, 26); g.clip();
  g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(CX - PAPER.w / 2, py - PAPER.h / 2, PAPER.w, PAPER.h);
  const oy = py - PAPER.y + jolt - feed, top = py - PAPER.h / 2;
  const hy = 640 + oy, ha = clamp((hy - top - 40) / 70);
  text("06 — Typing & Text", PL, hy, 24, { align: "left", weight: 600, alpha: 0.78 * ha, spacing: 2, shadow: false });
  text("22 sounds", 875, hy, 24, { align: "right", alpha: 0.65 * ha, shadow: false });
  line(PL, hy + 36, 875, hy + 36, 1, 0.18 * ha);
  typeRow("TYPE", PL, YS + oy, TYPE_S, tKeys, t, { glow: 0.45, shadow: false });
  typeRow(LINE, PL, YS + 230 + oy, LINE_S, lKeys, t, { glow: 0.35, shadow: false });
  // the type guide: a short underline where the next letter will land
  const gy = YS + (t < crS ? 100 : 62) + (py - PAPER.y);
  const ga = (t < ret2 ? 0.5 : 0) * clamp((t - ep.start - 0.5) / 0.3) * (t > crS && t < crSlam + 0.2 ? 0 : 1);
  line(mx + 4, gy, mx + 40, gy, 2, ga);
  if (t >= ret2) caret(PL + 6, YS + 352 + oy, 76, t, false, sine((t - ret2 - 0.2) / 0.2));
  g.restore(); g.restore();
};

// ---------------------------------------------------------------- 02 keys: glass keycaps
const CAPS = [
  { k: "mk1", l: "S", x: CX - 260, y: 890, w: 230, h: 230 },
  { k: "mk2", l: "F", x: CX, y: 890, w: 230, h: 230 },
  { k: "mk3", l: "X", x: CX + 260, y: 890, w: 230, h: 230 },
  { k: "space", l: "space", x: 410, y: 1160, w: 490, h: 170 },
  { k: "enter", l: "return", x: 800, y: 1160, w: 230, h: 170 },
];
const MSG = "SFX that hits", BURST_CAP = [0, 1, 2, 0, 3, 1, 2, 0, 1];
function pressDepth(t, times) {
  let d = 0;
  for (const p of times) { const u = t - p; if (u < -0.02 || u > 0.6) continue; d = Math.max(d, u < 0 ? eIn((u + 0.02) / 0.02) * 0.6 : u < 0.03 ? 0.6 + 0.4 * eOut(u / 0.03) : Math.exp(-(u - 0.03) / 0.09)); }
  return d;
}
function returnArrow(x, y, a) {
  polyline([[x + 22, y - 16], [x + 22, y + 6], [x - 18, y + 6]], 3.2, a);
  polyline([[x - 8, y - 4], [x - 19, y + 6], [x - 8, y + 16]], 3.2, a);
}
SC.keys = (t, sc) => {
  chapter("02", "Keys", t, sc.t0);
  const ent = L("enter"), commit = sine((t - ent - 0.08) / 0.5);
  const burst = E("burst").onsets.slice(0, MSG.length - 4);
  // typing times for the message: S F X, the space bar, then the burst
  const mt = [L("mk1"), L("mk2"), L("mk3"), L("space"), ...burst];
  const press = CAPS.map((c) => [L(c.k)]);
  burst.forEach((o, i) => press[BURST_CAP[i]].push(o));
  // keys
  CAPS.forEach((c, i) => {
    const kin = sine((t - sc.t0 - 0.15 - i * 0.07) / 0.55), sink = sine((t - ent - 0.08 - i * 0.04) / 0.36);
    const a = kin * (1 - sink); if (a <= 0.003) return;
    const d = pressDepth(t, press[i]), last = press[i].filter((p) => p <= t).pop(), fl = last !== undefined ? Math.exp(-(t - last) / 0.22) : 0;
    const y = c.y + (1 - kin) * 90 + sink * 120;
    g.save(); g.globalAlpha *= a;
    pane(c.x, y + 16, c.w, c.h, 40, { tint: 0.05, wash: 0.22 });
    const ty = y - 4 + 13 * d;
    pane(c.x, ty, c.w - 18, c.h - 18, 34, { tint: 0.15 + 0.22 * fl, fill: 0.1 * fl, wash: 0.12 * (1 - fl) });
    if (last !== undefined && t - last < 0.5) { const p = (t - last) / 0.5; rrStroke(c.x, ty, c.w - 18 + eOut(p) * 50, c.h - 18 + eOut(p) * 50, 34 + eOut(p) * 20, 1.5, 0.6 * (1 - p)); }
    if (c.l.length === 1) text(c.l, c.x, ty - 6, 128, { font: SERIF, shadow: false, glow: 0.4 * fl });
    else if (c.k === "space") text("space", c.x, ty + 2, 28, { weight: 500, alpha: 0.75, spacing: 4, shadow: false });
    else { text("return", c.x, ty - 26, 26, { weight: 500, alpha: 0.75, spacing: 3, shadow: false }); returnArrow(c.x, ty + 24, 0.85); }
    g.restore();
  });
  // the input field
  const fin = sine((t - sc.t0 - 0.05) / 0.55), fy = 560 + (1 - fin) * 40, n = mt.filter((m) => m <= t).length;
  const flash = t >= ent ? Math.exp(-(t - ent) / 0.18) : 0;
  g.save(); g.globalAlpha *= fin * (1 - commit);
  pane(CX, fy, 820, 124, 34, { tint: 0.13 + 0.25 * flash, fill: 0.08 * flash, wash: 0.18 * (1 - flash) });
  if (!n) text("Start typing…", 170, fy + 2, 32, { align: "left", alpha: 0.42, shadow: false });
  g.restore();
  // the message: typed into the field, then committed as a headline on Enter
  const FS = 66, HS = 128, wA = width("SFX that ", HS, SERIF), wB = width("hits.", HS, SERIF, 400, true) + 6;
  const xHead = CX - (wA + wB) / 2, ck = eIO((t - ent - 0.22) / 0.55);
  const sx = lerp(170, xHead, ck), sy = lerp(fy + 4, 820, ck), ss = lerp(1, HS / FS, ck);
  const up = t - L("kpop"), swap = up >= 0;
  g.save(); g.globalAlpha *= fin; g.translate(sx, sy); g.scale(ss, ss);
  const shown = swap ? "SFX that " : MSG;
  const endX = typeRow(shown, 0, 0, FS, mt, t, { glow: 0.25, shadow: false }) ;
  if (!swap) caret(endX + 8, 4, 58, t, n > 0 && t < mt[mt.length - 1] + 0.15, (1 - commit) * clamp((t - sc.t0 - 0.3) / 0.3));
  g.restore();
  if (swap) {
    const s = back(clamp(up / 0.34), 2.0), wx = xHead + wA + 6 + (wB - 6) / 2;
    g.save(); g.translate(wx, 820); g.scale(s, s);
    text("hits.", 0, 0, HS, { font: SERIF, italic: true, glow: 0.45 * Math.exp(-up / 0.5) + 0.1 });
    g.restore();
    dust(wx, 880, wB + 60, up, 16, 7, 0.6);
  }
  // someone is already typing back
  const el = E("laptop"), lk = sine((t - el.start + 0.15) / 0.4) * (1 - sine((t - el.start - el.len + 0.1) / 0.4));
  if (lk > 0.003) {
    g.save(); g.globalAlpha *= lk; const by = 1010 + (1 - lk) * 20;
    pane(CX, by, 170, 82, 41, { tint: 0.16, wash: 0.12 });
    for (let j = 0; j < 3; j++) {
      let b = 0; el.onsets.forEach((o, i) => { if (i % 3 === j) { const u = t - o; if (u >= 0 && u < 0.3) b = Math.max(b, Math.sin(Math.PI * u / 0.3)); } });
      dot(CX - 34 + j * 34, by - b * 12, 9, 0.55 + 0.45 * b, b * 12);
    }
    text("ideabro is typing…", CX, by + 82, 26, { alpha: 0.7 });
    g.restore();
  }
};

// ---------------------------------------------------------------- 03 slam: words with weight
const SET1 = [["t1", "Make", 600, 168, false], ["t2", "every", 762, 168, false], ["t3", "word", 924, 168, false], ["slam1", "land.", 1112, 220, true]];
const SET2 = [["read", "Read.", 372, 690, 196, false], ["heard", "Heard.", 548, 914, 196, false], ["felt", "Felt.", 700, 1150, 258, true]];
function slamWord(s, x, y, size, italic, land, t, o = {}) {
  const u = t - land; if (u < -0.13) return;
  const k = clamp((u + 0.13) / 0.13), sc = u < 0 ? lerp(1.85, 1, eIn(k)) : 1 + 0.04 * Math.exp(-u / 0.08);
  const glow = u >= 0 ? (o.glow ?? 0.3) * Math.exp(-u / 0.45) + (o.rest ?? 0) : 0;
  g.save(); g.translate(x, y); g.scale(sc, sc);
  text(s, 0, 0, size, { font: SERIF, italic, alpha: k * (o.alpha ?? 1), blur: (1 - k) * 14 + (o.blur ?? 0), glow });
  g.restore();
  if (u >= 0 && !o.noDust) dust(x, y + size * 0.34, width(s, size, SERIF, 400, italic), u, o.slam ? 26 : 14, x, o.slam ? 0.85 : 0.5);
  if (u >= 0 && o.slam) { const hw = eOut(u / 0.5) * (width(s, size, SERIF, 400, italic) / 2 + 150); line(x - hw, y + size * 0.42, x + hw, y + size * 0.42, 1.5, 0.7 * (1 - clamp(u / 0.7))); }
}
SC.slam = (t, sc) => {
  chapter("03", "Slam", t, sc.t0);
  const [sx, sy] = shakeOf(t, [["t1", 4], ["t2", 4], ["t3", 5], ["slam1", 15], ["read", 6], ["heard", 9], ["felt", 16]]);
  g.save(); g.translate(sx, sy);
  const dropT = L("drop") + 0.02;
  SET1.forEach(([k, s, y, size, it], i) => {
    const dk = eIn((t - dropT - (3 - i) * 0.045) / 0.5);
    if (dk >= 1) return;
    g.save(); g.globalAlpha *= 1 - clamp(dk * 1.8);
    slamWord(s, CX, y + dk * 700, size, it, L(k), t, { slam: k === "slam1", glow: k === "slam1" ? 0.5 : 0.25, rest: k === "slam1" ? 0.1 : 0, blur: dk * 18, noDust: dk > 0 });
    g.restore();
  });
  // the sub drop pulls everything down: a soft shock line under the falling words
  const ud = t - dropT;
  if (ud >= 0 && ud < 0.9) { const p = ud / 0.9; line(CX - 380 * eOut(p), 1300, CX + 380 * eOut(p), 1300, 2, 0.6 * (1 - p)); }
  SET2.forEach(([k, s, x, y, size, it]) => slamWord(s, x, y, size, it, L(k), t, { slam: k === "felt", glow: k === "felt" ? 0.55 : 0.3, rest: k === "felt" ? 0.1 : 0 }));
  g.restore();
  reveal([{ s: "three" }, { s: "words," }, { s: "three" }, { s: "weights" }], CX, 1330, 30, L("felt") + 0.7, t, { font: SANS, weight: 400, alpha: 0.72, rise: 10 });
};

// ---------------------------------------------------------------- 04 hand: marker, pencil, backspace
const PAD = { y: 925, w: 840, h: 900 }, XL = 172;
const LIST = [["tick1", "Typewriter", 806], ["tick2", "Keycaps", 912], ["tick3", "Slams", 1018]];
SC.hand = (t, sc) => {
  chapter("04", "Hand", t, sc.t0);
  const pin = sine((t - sc.t0 - 0.1) / 0.6);
  if (pin <= 0) return;
  g.save(); g.globalAlpha *= pin; g.translate(0, (1 - pin) * 60);
  pane(CX, PAD.y, PAD.w, PAD.h, 40, { tint: 0.08, wash: 0.26 });
  // header, underlined by the marker
  const HS = 112, wW = width("Write it ", HS, SERIF), wL = width("loud.", HS, SERIF, 400, true);
  reveal([{ s: "Write" }, { s: "it" }, { s: "loud.", italic: true }], XL + (wW + wL) / 2 + 3, 600, HS, sc.t0 + 0.35, t, { glow: 0.1 });
  const e1 = E("scrib1"), p1 = clamp((t - e1.start - 0.03) / (e1.len - 0.15));
  if (p1 > 0) {
    const xa = XL + wW - 6, xb = xa + wL + 12, pts = [];
    for (let i = 0; i <= 90 * p1; i++) {
      const q = i / 90;
      // there and back in one stroke, with a rounded turn at the right end
      pts.push([xa + 10 + (xb - xa - 10) * Math.sin(Math.PI * q * 0.94), 668 + 22 * sine(q * 1.25) + 3 * Math.sin(q * 17)]);
    }
    polyline(pts, 9, 0.92, 10);
  }
  // the checklist: the pencil ticks each item off
  LIST.forEach(([k, s, y], i) => {
    const a = sine((t - e1.start - 0.4 - i * 0.12) / 0.5); if (a <= 0.003) return;
    const ut = t - (E(k).start + 0.06), ck = clamp(ut / 0.14), done = ut >= 0;
    g.save(); g.globalAlpha *= a; const yy = y + (1 - a) * 16;
    rrStroke(XL + 26, yy, 52, 52, 13, 2.4, 0.8);
    if (done) {
      const fl = Math.exp(-ut / 0.3);
      g.save(); g.globalAlpha *= 0.25 * fl; g.fillStyle = WHITE; g.beginPath(); g.roundRect(XL, yy - 26, 52, 52, 13); g.fill(); g.restore();
      const P = [[XL + 12, yy + 1], [XL + 23, yy + 13], [XL + 46, yy - 20]], seg = [];
      seg.push(P[0]); if (ck < 0.4) seg.push([lerp(P[0][0], P[1][0], ck / 0.4), lerp(P[0][1], P[1][1], ck / 0.4)]); else { seg.push(P[1]); const v = (ck - 0.4) / 0.6; seg.push([lerp(P[1][0], P[2][0], v), lerp(P[1][1], P[2][1], v)]); }
      polyline(seg, 5.5, 1, 8);
    }
    text(s, XL + 84, yy - 4, 70, { font: SERIF, align: "left", alpha: done ? lerp(1, 0.62, clamp(ut / 0.4)) : 1, shadow: false });
    line(XL, yy + 50, 908, yy + 50, 1, 0.1);
    g.restore();
  });
  // "Just add silence": the backspace eats "silence", then "sound." pops in
  const LS = 84, y = 1212, la = sine((t - (E("tick3").start + 0.5)) / 0.5);
  if (la > 0.003) {
    g.save(); g.globalAlpha *= la; g.translate(0, (1 - la) * 14);
    const eb = E("bksp"), gone = eb.onsets.filter((o) => o <= t).length, base = "Just add ", word = "silence".slice(0, 7 - gone);
    text(base + word, XL, y, LS, { font: SERIF, align: "left", shadow: false });
    const xw = XL + width(base, LS, SERIF) + 16, up = t - L("hpop");
    let cx = XL + width(base + word, LS, SERIF);
    if (gone > 0 && gone < 7 && t - eb.onsets[gone - 1] < 0.06) dot(cx + 6, y, 10, 0.3);
    if (up >= 0) {
      const s = back(clamp(up / 0.32), 2.0), w = width("sound.", LS, SERIF, 400, true);
      g.save(); g.translate(xw + w / 2, y); g.scale(s, s); text("sound.", 0, 0, LS, { font: SERIF, italic: true, glow: 0.4 * Math.exp(-up / 0.5) + 0.08, shadow: false }); g.restore();
      cx = xw + w;
      // the marker circles the new word
      const e2 = E("scrib2"), p2 = clamp((t - e2.start - 0.03) / (e2.len - 0.25));
      if (p2 > 0) {
        const ccx = xw + w / 2 + 12, rx = w / 2 + 20, ry = 60, pts = [];
        for (let i = 0; i <= 110 * p2; i++) { const a = -2.5 + (i / 110) * Math.PI * 2.25, wob = 1 + 0.05 * Math.sin(a * 3 + 0.6) + (i / 110) * 0.06; pts.push([ccx + Math.cos(a) * rx * wob, y + 4 + Math.sin(a) * ry * wob]); }
        polyline(pts, 7, 0.9, 10);
      }
    }
    const typing = t >= eb.start && t < eb.start + eb.len;
    caret(cx + 10, y + 4, 62, t, typing, up >= 0 ? 1 - sine((up - 0.6) / 0.3) : 1);
    g.restore();
  }
  g.restore();
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
