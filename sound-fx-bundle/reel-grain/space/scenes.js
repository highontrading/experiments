// @ideabro.space 'Sounds from another space' scenes. Uses reel-grain/core.js helpers.
"use strict";
const SC = {};

function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
function twinkle(x, y, t, at, r = 22) { const u = t - at; if (u < 0) return; star4(x, y, r * (0.6 + 0.4 * Math.exp(-u / 0.3)), 0.35 + 0.65 * Math.exp(-u / 0.7)); }

// ---------------------------------------------------------------- hook
SC.hook = (t) => {
  reveal([{ s: "Close" }, { s: "your" }, { s: "eyes." }], CX, 800, 128, -0.75, t);
  reveal([{ s: "Now," }, { s: "listen.", italic: true }], CX, 940, 128, E("h2").hit - 0.05, t, { glow: 0.18 });
  twinkle(CX + 330, 690, t, E("h1").hit, 18); twinkle(CX - 360, 1010, t, E("h2").hit + 0.2, 24); twinkle(CX + 250, 1060, t, E("h2").hit + 0.45, 14);
  const u = U("hpill", t);
  if (u > -0.05) {
    const s = back(u / 0.32, 1.7);
    g.save(); g.translate(CX, 1190); g.scale(s, s); glass(0, 0, 340, 76, 38, { tint: 0.14 });
    dot(-118, 0, 6, 1, 14); text("Headphones on", 14, 1, 28, { weight: 500, shadow: false }); g.restore();
  }
};

// ---------------------------------------------------------------- orbit: a glass dial
const NOTCH = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
SC.orbit = (t, sc) => {
  chapter("01", "Orbit", t, sc.t0);
  const ui = E("dial_in"), kin = sine((t - ui.start) / 0.6), ush = U("shrink", t), shr = sine(ush / 0.55);
  if (kin <= 0) return;
  const R = 330 * lerp(1, 0.18, shr) * lerp(0.9, 1, kin), cy = 900;
  g.save(); g.globalAlpha *= kin;
  glass(CX, cy, R * 2, R * 2, R, { tint: 0.1 + 0.15 * shr });
  if (shr < 0.95) {
    g.save(); g.globalAlpha *= 1 - shr;
    // notch ring: turns one step per picker tick
    const pn = steps("picker", t), last = E("picker").onsets[pn - 1] ?? -9, rot = (Math.max(0, pn - 1) + (pn ? sine((t - last) / 0.07) : 0)) * (Math.PI * 2 / 24);
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 12 - rot, r0 = R - 34, r1 = R - (i % 2 ? 46 : 60);
      line(CX + Math.cos(a) * r0, cy + Math.sin(a) * r0, CX + Math.cos(a) * r1, cy + Math.sin(a) * r1, 2, i % 2 ? 0.4 : 0.85);
      if (i % 2 === 0) text(NOTCH[i / 2], CX + Math.cos(a) * (R - 92), cy + Math.sin(a) * (R - 92), 22, { weight: 500, alpha: 0.7, shadow: false });
    }
    dot(CX, cy - R + 18, 5, 1, 12);
    // arc slider: the knob climbs the outer arc one step per tick
    const sn = steps("slider", t), sl = E("slider").onsets[sn - 1] ?? -9, tot = E("slider").onsets.length || 1;
    const pr = t < E("slider").start ? 0.05 : clamp((sn - 1 + sine((t - sl) / 0.05)) / (tot - 1));
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, ak = lerp(a0, lerp(a0, a1, 0.85), pr);
    g.save(); g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.arc(CX, cy, R + 50, a0, a1); g.stroke();
    g.strokeStyle = WHITE; g.beginPath(); g.arc(CX, cy, R + 50, a0, ak); g.stroke(); g.restore();
    dot(CX + Math.cos(ak) * (R + 50), cy + Math.sin(ak) * (R + 50), 16, 1, 16);
    // centre toggle
    const tk = sine(U("toggle", t) / 0.24);
    glass(CX, cy + 6, 220, 112, 56, { tint: 0.12, fill: 0.7 * tk });
    dot(CX + lerp(-54, 54, tk), cy + 6, 44, lerp(0.6, 1, tk), 0);
    if (tk > 0.5) { g.save(); g.fillStyle = "#1a0c14"; g.globalAlpha *= (tk - 0.5) * 2; g.beginPath(); g.arc(CX + 54, cy + 6, 44, 0, 7); g.fill(); g.restore(); }
    text(tk > 0.5 ? "Orbit on" : "Orbit off", CX, cy - 104, 30, { weight: 500, alpha: 0.85, shadow: false });
    // planets pop onto the ring
    [["planet1", -0.55, 30], ["planet2", 0.35, 22]].forEach(([k, ang, r]) => {
      const u = U(k, t); if (u < 0) return; const s = back(u / 0.28, 2.2), a = Math.PI * 2 * ang - rot;
      g.save(); g.translate(CX + Math.cos(a) * R, cy + Math.sin(a) * R); g.scale(s, s); glass(0, 0, r * 2, r * 2, r, { tint: 0.3 }); dot(0, 0, r * 0.35, 1, 10); g.restore();
    });
    g.restore();
  }
  if (shr > 0) dot(CX, cy, 10 * shr, shr, 30 * shr);
  g.restore();
};

// ---------------------------------------------------------------- constellation
const STARS = [[300, 860], [470, 760], [640, 900], [790, 820], [700, 1110]];
const NAMES = ["glass tap", "haptic tick", "soft thock", "bubble", "logo bloom"];
SC.constellation = (t, sc) => {
  chapter("02", "Constellation", t, sc.t0);
  reveal([{ s: "Connect" }], CX, 520, 112, sc.t0 + 0.35, t);
  reveal([{ s: "the" }, { s: "stars.", italic: true }], CX, 636, 112, sc.t0 + 0.6, t, { glow: 0.14 });
  const keys = ["s1", "s2", "s3", "s4", "s5"];
  keys.forEach((k, i) => {
    const u = U(k, t), [x, y] = STARS[i];
    dot(x, y, 4, u >= 0 ? 0 : 0.35);
    if (i > 0 && u >= -0.25) { const [px, py] = STARS[i - 1], kk = sine((u + 0.25) / 0.3); line(px, py, lerp(px, x, kk), lerp(py, y, kk), 2, 0.75); }
    if (u >= 0) { ring(x, y, 12 + eOut(u / 0.7) * 60, 1.5, 0.7 * (1 - clamp(u / 0.7))); twinkle(x, y, t, E(k).hit, 26); }
  });
  // lock onto the last star
  const ul = U("lock", t), lo = E("lock").onsets, [lx, ly] = STARS[4];
  if (ul >= -0.05) {
    const n = lo.filter((o) => o <= t).length, total = Math.max(1, lo.length - 1), sz = lerp(150, 60, clamp(n / total));
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = lx + sx * sz, y = ly + sy * sz; line(x, y, x - sx * 30, y, 2.5, 1); line(x, y, x, y - sy * 30, 2.5, 1); }
    if (n >= lo.length && lo.length) { const kk = back((t - lo[lo.length - 1]) / 0.3, 1.6); g.save(); g.translate(lx - 140, ly + 140); g.scale(kk, kk); glass(0, 0, 330, 70, 35, { tint: 0.2 }); text("SOUND FX  ·  283", 0, 1, 25, { weight: 600, spacing: 2, shadow: false }); g.restore(); }
  }
  // cascade: each star is named
  const uc = U("cascade", t), co = E("cascade").onsets;
  if (uc >= 0) STARS.forEach(([x, y], i) => {
    const at = co[Math.min(co.length - 1, i * 3)] ?? E("cascade").start + i * 0.1, kk = sine((t - at) / 0.3);
    if (kk > 0) text(NAMES[i], x + (i === 4 ? -40 : 0), y - 44 + (1 - kk) * 10, 25, { weight: 500, alpha: 0.9 * kk, blur: (1 - kk) * 6, align: i === 4 ? "right" : "center" });
  });
};

// ---------------------------------------------------------------- gravity
SC.gravity = (t, sc) => {
  const um = U("modal", t), uc = U("close", t), modalOn = um >= -0.05 && uc < 0.3;
  chapter("03", "Gravity", t, sc.t0, modalOn ? 0.4 : 1);
  const up = U("planet", t), pk = sine(up / 0.7), cy = 920;
  if (up >= -0.05) {
    // a liquid planet: its edge wobbles while it grows
    const R = lerp(40, 230, pk), wob = Math.exp(-Math.max(0, up) / 0.5);
    g.save(); g.beginPath();
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, rr = R * (1 + 0.06 * wob * Math.sin(a * 5 + t * 9)); i ? g.lineTo(CX + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(CX + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath(); g.restore();
    glass(CX, cy, R * 2, R * 2, R, { tint: 0.14 });
    g.save(); g.globalAlpha *= 0.4 * pk; g.strokeStyle = WHITE; g.lineWidth = 1.5; g.beginPath(); g.ellipse(CX, cy, R * 1.7, R * 0.42, -0.25, 0, 7); g.stroke(); g.restore();
  }
  // the moon zips into orbit and snaps
  const un = U("moon", t);
  if (un >= -0.05) {
    const k = un < 0.12 ? eIn(un / 0.12) : 1, snap = un >= 0.12 ? 1 + 0.2 * Math.exp(-(un - 0.12) / 0.08) * Math.cos((un - 0.12) * 40) : 1;
    const orbitA = -0.25 + (un > 0.12 ? (un - 0.12) * 0.35 : 0), ox = CX + Math.cos(Math.PI + orbitA) * 390, oy = cy + Math.sin(Math.PI + orbitA) * 95;
    const x = lerp(-120, ox, k), y = lerp(500, oy, k);
    g.save(); g.translate(x, y); g.scale(snap, snap); glass(0, 0, 76, 76, 38, { tint: 0.3 }); dot(0, 0, 10, 1, 12); g.restore();
  }
  // a chip drops onto the planet
  const ud = U("chipdrop", t);
  if (ud >= -0.3) {
    const fall = eIn((ud + 0.3) / 0.3), sq = ud >= 0 ? 0.12 * Math.exp(-ud / 0.06) : 0;
    g.save(); g.translate(CX, lerp(380, cy - 250 - 40, fall)); g.scale(1 + sq, 1 - sq); glass(0, 0, 280, 66, 33, { tint: 0.2 }); text("Pro Motion", 0, 1, 26, { weight: 600, shadow: false }); g.restore();
  }
  // modal blooms open, a notification lands, the modal folds away
  if (modalOn) {
    const grow = um < 0.3 ? lerp(0.6, 1, sine(um / 0.3)) : 1 + 0.03 * Math.exp(-(um - 0.3) / 0.12);
    const shut = uc >= 0 ? sine(uc / 0.24) : 0;
    g.save(); g.globalAlpha *= clamp((um + 0.05) / 0.15) * (1 - shut); g.translate(CX, cy + 40); const s = grow * (1 - 0.12 * shut); g.scale(s, s);
    glass(0, 0, 720, 440, 48, { tint: 0.2 });
    text("New pack unlocked", -300, -140, 30, { align: "left", weight: 500, alpha: 0.75, shadow: false });
    text("Pro Motion", -300, -60, 72, { font: SERIF, align: "left", shadow: false });
    text("& Brand Tags", -300, 18, 72, { font: SERIF, italic: true, align: "left", shadow: false });
    wave(-300, 110, 600, 50, 40, t, clamp((t - E("modal").start) / 2), 2.2, 0.9);
    text("33 sounds  ·  WAV + MP3", -300, 170, 26, { align: "left", alpha: 0.7, shadow: false });
    g.restore();
  }
  const uo = U("notif", t);
  if (uo >= -0.05 && uc < 0.3) {
    const y = lerp(260, 470, back(uo / 0.42, 1.2)), a = clamp((uo + 0.05) / 0.12) * (1 - sine(uc / 0.24));
    g.save(); g.globalAlpha *= a; glass(CX, y, 820, 120, 36, { tint: 0.22 });
    glass(CX - 340, y, 72, 72, 20, { tint: 0.4 }); text("FX", CX - 340, y + 2, 26, { weight: 700, shadow: false });
    text("SOUND FX", CX - 284, y - 20, 30, { align: "left", weight: 600, shadow: false });
    text("283 sounds just landed", CX - 284, y + 20, 26, { align: "left", alpha: 0.75, shadow: false });
    text("now", CX + 370, y - 20, 22, { align: "right", alpha: 0.6, shadow: false }); g.restore();
  }
};

// ---------------------------------------------------------------- tags: orbs
const ORBS = [["tag1", "Warm", CX - 230, 930], ["tag2", "Playful", CX + 230, 930], ["tag3", "Bright", CX, 1210]];
SC.tags = (t, sc) => {
  chapter("04", "Brand tags", t, sc.t0);
  reveal([{ s: "A" }, { s: "sound" }], CX, 520, 112, sc.t0 + 0.5, t);
  reveal([{ s: "for" }, { s: "your" }, { s: "brand.", italic: true }], CX, 636, 112, sc.t0 + 0.75, t, { glow: 0.14 });
  ORBS.forEach(([key, name, x, y], i) => {
    const e = E(key), appear = sine((t - sc.t0 - 0.9 - i * 0.12) / 0.5);
    if (appear <= 0) return;
    const u = t - e.start, on = u >= 0 && u <= e.len, glowK = u >= 0 ? Math.exp(-u / 0.7) : 0;
    const next = ORBS[i + 1] ? E(ORBS[i + 1][0]) : null, dimmed = next && t >= next.start;
    g.save(); g.globalAlpha *= appear * (dimmed ? 0.6 : 1);
    const r = 112 * (1 + 0.06 * glowK);
    glass(x, y, r * 2, r * 2, r, { tint: 0.12 + 0.18 * glowK });
    if (on) for (let j = 0; j < 2; j++) { const p = ((u + j * 0.45) % 0.9) / 0.9; ring(x, y, r + p * 80, 1.5, 0.6 * (1 - p)); }
    wave(x - 62, y - 10, 124, 54, 12, t, u >= 0 ? clamp(u / e.len) : 0, i + 1.3, 0.95);
    text(name, x, y + 46, 30, { font: SERIF, italic: true, shadow: false });
    text(`Brand Tag  ·  ${e.secs.toFixed(1)} s`, x, y + r + 40, 24, { alpha: 0.75 });
    g.restore();
  });
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
