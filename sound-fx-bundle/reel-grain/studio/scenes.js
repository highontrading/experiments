// @ideabro.studio 'Pro Motion' scenes. Uses reel-grain/core.js helpers (glass, text, reveal, wave, ...).
"use strict";
const SC = {};

function chapter(n, label, t, t0) {
  const k = sine((t - t0 - 0.2) / 0.5);
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
function speaker(x, y, s, a, t) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = WHITE;
  g.beginPath(); g.moveTo(-18, -7); g.lineTo(-8, -7); g.lineTo(4, -17); g.lineTo(4, 17); g.lineTo(-8, 7); g.lineTo(-18, 7); g.closePath(); g.fill();
  g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 2; i++) { g.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 6 - i)); g.beginPath(); g.arc(6, 0, 10 + i * 9, -0.8, 0.8); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- hook
SC.hook = (t) => {
  reveal([{ s: "Every" }, { s: "pro" }, { s: "edit" }], CX, 760, 124, -0.7, t);
  reveal([{ s: "has" }, { s: "a" }, { s: "sound" }], CX, 892, 124, E("h2").hit - 0.05, t);
  reveal([{ s: "you" }, { s: "can" }, { s: "feel.", italic: true }], CX, 1024, 124, E("h3").hit - 0.05, t, { glow: 0.15 });
  const u = U("hpill", t);
  if (u > -0.05) {
    const s = back(u / 0.32, 1.7);
    g.save(); g.translate(CX, 1218); g.scale(s, s);
    glass(0, 0, 330, 76, 38, { tint: 0.14 }); speaker(-112, 0, 1, 1, t); text("Turn sound on", 18, 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
};

// ---------------------------------------------------------------- glide & pop: the pack browser
const ROWS = [["Silk Whoosh Pro", "0.9 s", 1.3], ["Glide", "0.9 s", 2.6], ["Snap Zoom", "0.7 s", 4.1], ["Liquid Morph", "0.9 s", 5.7]];
SC.glide = (t, sc) => {
  g.save(); g.globalAlpha *= 1 - eOut(U("zoom", t) / 0.18); chapter("01", "Glide & Pop", t, sc.t0); g.restore();
  const ci = E("card_in"), co = E("card_out");
  const kin = sine((t - ci.start) / 0.62), kout = sine((t - co.start) / 0.55);
  if (kin <= 0) return;
  const zk = eOut(U("zoom", t) / 0.18), zs = 1 + 0.12 * zk;
  const cw = 820, chh = 900, cy = 880 + (1 - kin) * 760 + kout * 820;
  g.save();
  g.globalAlpha *= kin * (1 - kout * 0.9);
  g.translate(CX, cy); g.scale(zs, zs); g.translate(0, zk * 40);
  glass(0, 0, cw, chh, 54, { tint: 0.12 });
  const top = -chh / 2;
  // header
  glass(-cw / 2 + 84, top + 92, 64, 64, 20, { tint: 0.25 }); text("FX", -cw / 2 + 84, top + 94, 26, { weight: 700, shadow: false });
  text("SOUND FX", -cw / 2 + 140, top + 78, 34, { align: "left", weight: 600, shadow: false });
  text("Pro Motion & Brand Tags", -cw / 2 + 140, top + 114, 26, { align: "left", alpha: 0.7, shadow: false });
  text("33 sounds", cw / 2 - 48, top + 92, 26, { align: "right", alpha: 0.7, shadow: false });
  // chips
  [["chip1", "Whoosh", -250], ["chip2", "Glide", -40], ["chip3", "Tags", 150]].forEach(([k, s, dx]) => {
    const u = U(k, t); if (u < 0) return;
    const sc_ = back(u / 0.26, 2.2), w = width(s, 28, SANS, 500) + 56;
    g.save(); g.translate(-cw / 2 + 60 + w / 2 + (dx + 250) * 1.0, top + 210); g.scale(sc_, sc_);
    glass(0, 0, w, 62, 31, { tint: k === "chip1" ? 0.3 : 0.14 }); text(s, 0, 1, 28, { weight: 500, shadow: false }); g.restore();
  });
  line(-cw / 2 + 48, top + 270, cw / 2 - 48, top + 270, 1, 0.25);
  // rows
  const um = U("morph", t), mk = sine(um / 0.5), up = U("play", t);
  ROWS.forEach(([name, dur, seed], i) => {
    const y = top + 340 + i * 140, active = i === 0;
    const ra = sine((t - ci.start - 0.35 - i * 0.09) / 0.4);
    g.save(); g.globalAlpha *= ra * (active ? 1 : lerp(1, 0.45, zk));
    if (active && up >= 0) glass(0, y + 6, cw - 64, 128, 30, { tint: 0.12 + 0.1 * Math.exp(-up / 0.4) });
    // play button: triangle that liquid-morphs into bars on row 1
    const bx = -cw / 2 + 90;
    if (active && up >= 0) { const pr = eOut(up / 0.5); ring(bx, y, 34 + pr * 30, 2, 0.6 * (1 - pr)); }
    ring(bx, y, 34, 1.8, 0.9);
    if (!active || mk < 1) { g.save(); g.globalAlpha *= active ? 1 - mk : 1; g.fillStyle = WHITE; g.beginPath(); g.moveTo(bx - 9, y - 14); g.lineTo(bx + 15, y); g.lineTo(bx - 9, y + 14); g.closePath(); g.fill(); g.restore(); }
    if (active && mk > 0) for (let j = 0; j < 4; j++) { const h = (10 + 16 * Math.abs(Math.sin(t * (up >= 0 ? 9 : 2) + j * 1.4))) * mk; g.fillStyle = WHITE; g.beginPath(); g.roundRect(bx - 15 + j * 9, y - h / 2, 5, h, 2.5); g.fill(); }
    text(name, bx + 64, y - 18, 34, { align: "left", weight: 500, shadow: false });
    text(dur, cw / 2 - 48, y - 18, 26, { align: "right", alpha: 0.6, shadow: false });
    wave(bx + 64, y + 26, 440, 30, 44, t, active && up >= 0 ? eIO(up / 1.0) : 0, seed, 0.9);
    g.restore();
  });
  g.restore();
};

// ---------------------------------------------------------------- motion: title + deck
const DECK = [["01", "Silk"], ["02", "Glide"], ["03", "Snap"]];
function deckCard(x, y, r, s, sy, a, label, num, flash = 0, content = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(r); g.scale(s, s * sy);
  glass(0, 0, 560, 700, 50, { tint: 0.16, fill: flash * 0.8 });
  if (content <= 0.003) { g.restore(); return; }
  g.globalAlpha *= content;
  text(num, -560 / 2 + 50, -700 / 2 + 92, 120, { font: SERIF, align: "left", shadow: false });
  text(label, -560 / 2 + 54, 700 / 2 - 70, 46, { font: SERIF, italic: true, align: "left", shadow: false });
  wave(-560 / 2 + 54, 40, 452, 120, 34, 0, 1, num.length + label.length, 0.55);
  g.restore();
}
SC.motion = (t, sc) => {
  chapter("02", "Motion", t, sc.t0);
  const ut = U("title", t), k = sine((ut + 0.3) / 0.55);
  g.save(); g.globalAlpha *= k; text("Motion", CX + (1 - k) * 260, 540, 210, { font: SERIF, italic: true, blur: (1 - k) * 22 }); g.restore();
  reveal([{ s: "made" }, { s: "to" }, { s: "be" }, { s: "felt" }], CX, 652, 34, E("title").hit + 0.15, t, { font: SANS, weight: 400, alpha: 0.8, rise: 10 });
  const ud = U("deck", t), us = U("stretch", t), uw = U("swipe", t), uh = U("shutter", t), up = U("puff", t);
  if (ud < -0.05) return;
  const puff = sine(up / 0.5);
  const topGone = sine(uw / 0.38);
  // stretch: grows while the elastic winds up, snaps back with a damped wobble at the hit
  const st = E("stretch"), wind = clamp((t - st.start) / (st.hit - st.start));
  const sy = t < st.hit ? 1 + 0.22 * eIn(wind) * (t >= st.start ? 1 : 0) : 1 + 0.22 * Math.exp(-us / 0.09) * Math.cos(us * 38);
  for (let i = DECK.length - 1; i >= 0; i--) {
    const ki = eOut((ud - i * 0.09) / 0.5);
    if (ki <= 0) continue;
    const isTop = i === 0, isNext = i === 1;
    let x = lerp(-700, CX, ki) + (i - 1) * 36 * (1 - topGone * (isNext ? 1 : 0)), y = 1095 + i * 18, r = (i - 1) * 0.07;
    let a = 1, s = 1 - i * 0.04;
    if (isTop) { x += topGone * 900; r += topGone * 0.35; a = 1 - topGone; }
    if (isNext) { s = lerp(0.96, 1, topGone); r = lerp(r, 0, topGone); x = lerp(x, CX, topGone); }
    const flash = isNext && uh >= 0 ? Math.exp(-uh / 0.12) : 0;
    const content = isTop ? 1 : (isNext ? topGone : 0);   // only the front card shows its face
    deckCard(x, y - (isTop ? (sy - 1) * 350 : 0), r, s * (1 - 0.25 * puff), isTop ? sy : 1, a * (1 - puff), DECK[i][1], DECK[i][0], flash, content);
  }
  // swipe shimmer and shutter brackets
  if (uw >= 0 && uw < 0.8) for (let i = 0; i < 6; i++) star4(CX + 220 + i * 40, 790 + hash(i, 2) * 500, 16, Math.sin(Math.PI * clamp((uw - i * 0.04) / 0.5)));
  if (uh >= 0 && uh < 0.9) {
    const a = 1 - clamp((uh - 0.4) / 0.5), m = 40 + 20 * Math.exp(-uh / 0.1);
    for (const [sx, sy2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = CX + sx * (280 + m - 40), y = 1095 + sy2 * (350 + m - 40);
      line(x, y, x - sx * 60, y, 3, a); line(x, y, x, y - sy2 * 60, 3, a);
    }
  }
  if (up >= 0) for (let i = 0; i < 40; i++) { const d = eOut(up / 0.8); dot(CX + (hash(i, 1) - 0.5) * 700 * d * 1.4, 1095 + (hash(i, 2) - 0.5) * 800 * d, 2 + 2 * hash(i, 3), (1 - clamp(up / 0.8)) * 0.8); }
};

// ---------------------------------------------------------------- tech: HUD over the water
const SPECS = ["−14 LUFS", "48 kHz", "24-bit", "WAV + MP3", "283 sounds"];
SC.tech = (t, sc) => {
  chapter("03", "Tech & HUD", t, sc.t0);
  const k = sine((t - sc.t0 - 0.1) / 0.6);
  const L = 90, R = W - 90, T = 430, B = 1390;
  // frame corners
  for (const [x, y, sx, sy] of [[L, T, 1, 1], [R, T, -1, 1], [L, B, 1, -1], [R, B, -1, -1]]) { line(x, y, x + sx * 70 * k, y, 2.5, 0.85); line(x, y, x, y + sy * 70 * k, 2.5, 0.85); }
  // rewinding timecode
  const ur = U("rewind", t), base = Math.max(0, t - sc.t0) + 24.2;
  const tc = ur < 0 ? base : (ur < 1.0 ? base * (1 - eIO(ur / 1.0)) : 0);
  const fr = Math.floor((tc * 30) % 30), sec = Math.floor(tc);
  text(`00:00:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`, CX, 492, 44, { weight: 500, alpha: k * 0.95, spacing: 4 });
  if (ur >= 0 && ur < 1.0) for (let i = 0; i < 5; i++) line(CX - 260 + i * 30, 530, CX - 160 + i * 60, 530, 2, 0.5 * Math.sin(Math.PI * ur));
  // scan line
  const us = U("scan", t), sd = E("scan").len;
  if (us >= 0 && us < sd + 0.4) {
    const y = lerp(T + 60, B - 60, clamp(us / sd)), fa = 1 - clamp((us - sd) / 0.4);
    g.save(); g.globalAlpha *= fa;
    const gr = g.createLinearGradient(0, y - 120, 0, y + 6); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0.22)");
    g.fillStyle = gr; g.fillRect(L, y - 120, R - L, 126); g.restore();
    line(L, y, R, y, 2, fa);
    for (let gx = L + 60; gx < R; gx += 90) for (let gy = T + 60; gy < y; gy += 90) dot(gx, gy, 2, 0.45 * fa);
  }
  E("scan").onsets.forEach((o, i) => { const a = Math.exp(-Math.max(0, t - o) / 0.4) * (t >= o ? 1 : 0); line(L + 24, T + 90 + i * 52, L + 24 + 26, T + 90 + i * 52, 2, 0.25 + 0.75 * a); });
  // lock on: brackets close in one step per beep, then lock
  const ul = U("lock", t), lo = E("lock").onsets, px = CX + 110, py = 900;
  if (ul >= -0.1) {
    const n = lo.filter((o) => o <= t).length, total = Math.max(1, lo.length - 1);
    const sz = lerp(300, 120, clamp(n / total)), locked = n >= lo.length && lo.length;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = px + sx * sz, y = py + sy * sz;
      line(x, y, x - sx * 44, y, 3, 1); line(x, y, x, y - sy * 44, 3, 1);
    }
    dot(px, py, locked ? 7 : 4, 1, locked ? 24 : 8);
    if (locked) {
      const kk = back((t - lo[lo.length - 1]) / 0.3, 1.6);
      g.save(); g.translate(px, py + 200); g.scale(kk, kk); glass(0, 0, 340, 70, 35, { tint: 0.18 }); text("LOCKED  ·  24-bit WAV", 0, 1, 24, { weight: 600, spacing: 2, shadow: false }); g.restore();
    }
  }
  // data cascade: the specs pour in from the right
  const uc = U("cascade", t), co = E("cascade").onsets;
  if (uc >= 0) SPECS.forEach((s, i) => {
    const at = co[Math.min(co.length - 1, i * 3)] ?? E("cascade").start + i * 0.1, kk = sine((t - at) / 0.3);
    if (kk > 0) text(s, R - 40, 640 + i * 72 + (1 - kk) * -30, 40, { align: "right", weight: 500, alpha: kk, blur: (1 - kk) * 8 });
  });
};

// ---------------------------------------------------------------- tags: sonic logos
const TAGS = [["tag1", "Brand Tag Bright", "bright", 1.1], ["tag2", "Brand Tag Tech", "tech", 2.3], ["tag3", "Brand Tag Cinematic", "cinematic", 3.7]];
function mark(kind, x, y, a, t) {
  g.save(); g.globalAlpha *= a;
  if (kind === "bright") { star4(x, y, 26, 1); }
  else if (kind === "tech") { for (let i = 0; i < 3; i++) { g.fillStyle = WHITE; g.beginPath(); g.roundRect(x - 18 + i * 13, y - 16 + (i % 2) * 8, 9, 32 - (i % 2) * 16, 4); g.fill(); } }
  else { ring(x, y, 20, 2.5, 1); dot(x, y, 6, 1, 10); }
  g.restore();
}
SC.tags = (t, sc) => {
  chapter("04", "Brand tags", t, sc.t0);
  reveal([{ s: "Your" }, { s: "brand," }], CX, 530, 120, sc.t0 + 0.5, t);
  reveal([{ s: "in" }, { s: "one" }, { s: "second.", italic: true }], CX, 650, 120, sc.t0 + 0.8, t, { glow: 0.12 });
  TAGS.forEach(([key, name, kind, seed], i) => {
    const e = E(key), y = 860 + i * 205, appear = sine((t - sc.t0 - 0.9 - i * 0.12) / 0.5);
    if (appear <= 0) return;
    const u = t - e.start, on = u >= 0, done = u > e.len;
    const next = TAGS[i + 1] ? E(TAGS[i + 1][0]) : null, dimmed = next && t >= next.start;
    const glowK = on ? Math.exp(-u / 0.6) : 0;
    g.save(); g.globalAlpha *= appear * (dimmed ? 0.55 : 1);
    glass(CX, y + (1 - appear) * 30, 860, 172, 40, { tint: 0.12 + 0.12 * glowK });
    const cxm = CX - 860 / 2 + 92;
    ring(cxm, y, 46, 1.8, 0.8); if (on && !done) ring(cxm, y, 46 + eOut((u % 0.9) / 0.9) * 50, 1.5, 0.6 * (1 - (u % 0.9) / 0.9));
    mark(kind, cxm, y, 1, t);
    text(name, cxm + 82, y - 26, 34, { align: "left", weight: 600, shadow: false });
    text(`${e.secs.toFixed(1)} s  ·  sonic logo`, cxm + 82, y + 18, 25, { align: "left", alpha: 0.65, shadow: false });
    wave(CX + 70, y, 300, 60, 30, t, on ? clamp(u / e.len) : 0, seed, 0.95);
    g.restore();
  });
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
