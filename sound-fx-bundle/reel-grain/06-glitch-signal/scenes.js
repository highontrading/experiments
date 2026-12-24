// SOUND FX grain reel 06 'Signal found.' scenes: Glitch & Digital. Uses reel-grain/core.js helpers.
"use strict";
const SC = {};

// ---------------------------------------------------------------- helpers
function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const OFF = mk(W, H), OFFR = mk(W, H), OFFC = mk(W, H), SMALL = mk(W, H);
const ox = OFF.getContext("2d"), oxr = OFFR.getContext("2d"), oxc = OFFC.getContext("2d"), sx = SMALL.getContext("2d");
// draw something into the offscreen layer (screen coordinates)
function layer(fn) { ox.setTransform(1, 0, 0, 1, 0, 0); ox.globalAlpha = 1; ox.clearRect(0, 0, W, H); drawInto(ox, fn); }
function tint() {
  for (const [c, col] of [[oxr, "rgb(255,40,60)"], [oxc, "rgb(0,215,195)"]]) {
    c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H); c.drawImage(OFF, 0, 0);
    c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over";
  }
}
// the layer, cut into horizontal bands that slide sideways, with a red / cyan split (subtle fringes)
function slices(y0, y1, amt, seed, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (amt < 0.015) { g.drawImage(OFF, o.dx || 0, 0); g.restore(); return; }
  tint();
  const r = rng(seed * 977 + 13), split = (o.split ?? 7) * Math.min(1, amt * 1.4);
  let y = y0;
  while (y < y1) {
    const h = Math.min(y1 - y, 6 + r() * (o.band ?? 54)), big = r() < (o.p ?? 0.4);
    const dx = (o.dx || 0) + (r() - 0.5) * 2 * (o.shift ?? 80) * amt * (big ? 1 : 0.12);
    g.globalCompositeOperation = "lighter";
    g.drawImage(OFFR, 0, y, W, h, dx - split, y, W, h);
    g.drawImage(OFFC, 0, y, W, h, dx + split, y, W, h);
    y += h;
  }
  g.restore();
}
// the frozen-buffer look: the layer jumps between two positions and one band smears downward
function stutter(y0, y1, amt, seed) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const r = rng(seed * 31 + 7), dx = (seed % 2 ? 1 : -1) * 14 * amt;
  g.drawImage(OFF, dx, 0);
  if (amt > 0.05) {
    const by = y0 + r() * (y1 - y0) * 0.8, bh = 10 + r() * 16, n = 3 + Math.floor(r() * 4);
    for (let i = 1; i <= n; i++) { g.globalAlpha = 0.75 * amt * (1 - i / (n + 1)); g.drawImage(OFF, 0, by, W, bh, dx, by + i * bh, W, bh); }
    g.globalAlpha = 0.35 * amt; g.drawImage(OFF, dx * -1.6, -18 * amt);
  }
  g.restore();
}
function pixelate(block) {
  const b = Math.max(1, Math.round(block)), w = Math.ceil(W / b), h = Math.ceil(H / b);
  sx.clearRect(0, 0, W, H); sx.imageSmoothingEnabled = true; sx.drawImage(OFF, 0, 0, W, H, 0, 0, w, h);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(SMALL, 0, 0, w, h, 0, 0, w * b, h * b); g.restore();
}
// displace bands of what is already on screen (the background)
function bandShift(y0, y1, amt, seed) {
  if (amt < 0.02) return;
  const r = rng(seed * 53 + 3); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  let y = y0;
  while (y < y1) { const h = 10 + r() * 90; if (r() < 0.45) g.drawImage(g.canvas, 0, y, W, h, (r() - 0.5) * 160 * amt, y, W, h); y += h; }
  g.restore();
}
// TV static: a few blocky noise frames
const NOISE = [];
function noise(f) {
  if (!NOISE.length) {
    const r = rng(99);
    for (let k = 0; k < 6; k++) {
      const c = mk(216, 384), x = c.getContext("2d"), im = x.createImageData(216, 384);
      for (let i = 0; i < im.data.length; i += 4) { const v = r() < 0.5 ? r() * 70 : 150 + r() * 105; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      x.putImageData(im, 0, 0); NOISE.push(c);
    }
  }
  return NOISE[((f % 6) + 6) % 6];
}
function staticIn(x, y, w, h, a, t, r = 0) {
  if (a <= 0.003) return;
  g.save(); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.clip();
  g.globalAlpha *= a; g.imageSmoothingEnabled = false; g.globalCompositeOperation = "screen";
  const f = Math.floor(t * 30); g.drawImage(noise(f), -hash(f, 1) * 60, -hash(f, 2) * 60, W + 120, H + 120);
  g.restore();
}
// how hard the latest of a few glitch sounds is hitting right now: {amt, seed, key}
function hitNow(list, t) {
  let best = { amt: 0, seed: 0, key: null };
  for (const [key, inten] of list) {
    const e = E(key), u = t - e.start;
    if (u < 0 || u > e.len + 0.18) continue;
    const n = steps(key, t), lo = e.onsets[n - 1] ?? e.start;
    const a = inten * (0.35 + 0.65 * Math.exp(-(t - lo) / 0.06)) * (1 - clamp((u - e.len) / 0.18));
    if (a > best.amt) best = { amt: a, seed: n + key.length * 17 + Math.floor(t * 20), key };
  }
  return best;
}
// a line of serif words that blur in (no drop shadow, so the colour split stays clean)
function words(ws, x, y, size, t0, t, o = {}) {
  const gap = size * 0.26, f = o.font || SERIF;
  const wd = ws.map((w) => width(w.s, size, f, o.weight || 400, w.italic));
  let cx = x - (wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
  ws.forEach((w, i) => {
    const k = sine((t - t0 - i * (o.stagger ?? 0.12)) / (o.dur ?? 0.55));
    if (k > 0) text(w.s, cx, y + (1 - k) * (o.rise ?? 22), size, { font: f, weight: o.weight || 400, italic: w.italic, align: "left", alpha: k * (o.alpha ?? 1), blur: (1 - k) * 14, shadow: false, glow: o.glow });
    cx += wd[i] + gap;
  });
}
function bars(x, y, n, a = 1, h = 30) {   // signal-strength bars, n of 4 lit
  for (let i = 0; i < 4; i++) { const bh = h * (0.3 + 0.7 * (i + 1) / 4); g.save(); g.globalAlpha *= a * (i < n ? 1 : 0.25); g.fillStyle = WHITE; g.beginPath(); g.roundRect(x + i * 11, y + h / 2 - bh, 7, bh, 2); g.fill(); g.restore(); }
}
function corners(x, y, w, h, len, a, lw = 2.5) {
  for (const [sx_, sy_] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = x + sx_ * w / 2, py = y + sy_ * h / 2; line(px, py, px - sx_ * len, py, lw, a); line(px, py, px, py - sy_ * len, lw, a); }
}
function scanlines(x, y, w, h, a) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.fillStyle = "#000"; for (let yy = y - h / 2; yy < y + h / 2; yy += 6) g.fillRect(x - w / 2, yy, w, 2); g.restore(); }
function check(x, y, s, a) { g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = 3.5; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x - s * 0.12, y + s * 0.38); g.lineTo(x + s * 0.55, y - s * 0.42); g.stroke(); g.restore(); }
function cross(x, y, s, a, col = WHITE) { g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = 3.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x + s / 2, y + s / 2); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x - s / 2, y + s / 2); g.stroke(); g.restore(); }

// ---------------------------------------------------------------- hook: words out of the static
SC.hook = (t) => {
  const st = E("h1"), us = t - st.start, sA = us < 0 ? 0 : Math.exp(-us / 0.45) * (1 - clamp((us - st.len) / 0.2));
  const uz = U("h2", t), zA = uz < 0 ? 0 : Math.exp(-uz / 0.09);
  // static flickers in a few bands behind the words
  if (sA > 0.01) for (let i = 0; i < 4; i++) { const f = Math.floor(t * 30) + i, y = 640 + hash(f, i) * 520, h = 20 + hash(f, i + 3) * 90; staticIn(CX, y, W, h, 0.22 * sA, t + i * 0.37); }
  layer(() => {
    words([{ s: "Lost" }, { s: "in" }], CX, 760, 126, -0.75, t);
    if (uz >= 0) { const k = sine(uz / 0.3), w1 = width("the", 126, SERIF), w2 = width("static?", 126, SERIF, 400, true), x0 = CX - (w1 + 33 + w2) / 2; text("the", x0, 892, 126, { font: SERIF, align: "left", alpha: k, shadow: false }); text("static?", x0 + w1 + 33, 892, 126, { font: SERIF, italic: true, align: "left", alpha: k, shadow: false }); }
  });
  const h = hitNow([["h1", 0.75], ["h2", 1.0]], t);
  if (uz >= 0 && uz < 0.12) pixelate(lerp(18, 4, uz / 0.12)); else slices(620, 990, Math.max(h.amt, zA * 0.6), h.seed, { shift: 70 });
  // "Signal found." types in, one or two letters per blip
  const ub = U("h3", t);
  if (ub >= -0.05) {
    const A = "Signal", B = "found.", full = A.length + B.length, ons = E("h3").onsets;
    const n = ub < 0 ? 0 : Math.min(full, Math.round(full * clamp((ons.filter((o) => o <= t).length + clamp((ub - 0.42) / 0.1)) / (ons.length + 1))));
    const wa = width(A, 126, SERIF), wb = width(B, 126, SERIF, 400, true), gap = 32, x0 = CX - (wa + gap + wb) / 2;
    const sa = A.slice(0, Math.min(n, A.length)), sb = B.slice(0, Math.max(0, n - A.length)), done = n >= full;
    const glow = done ? 0.25 * Math.exp(-Math.max(0, ub - 0.5) / 0.8) : 0;
    text(sa, x0, 1024, 126, { font: SERIF, align: "left", glow });
    if (sb) text(sb, x0 + wa + gap, 1024, 126, { font: SERIF, italic: true, align: "left", glow });
    const cxp = n <= A.length ? x0 + width(sa, 126, SERIF) + 8 : x0 + wa + gap + width(sb, 126, SERIF, 400, true) + 8;
    const ca = (done ? 1 - clamp((ub - 0.9) / 0.3) : 1) * (Math.sin(t * 18) > -0.3 ? 1 : 0.2);
    if (ca > 0.01) { g.save(); g.globalAlpha *= 0.85 * ca; g.fillStyle = WHITE; g.fillRect(cxp, 1024 - 52, 6, 96); g.restore(); }
  }
  const u = U("hpill", t);
  if (u > -0.05) {
    const s = back(u / 0.32, 1.7);
    g.save(); g.translate(CX, 1218); g.scale(s, s); glass(0, 0, 320, 76, 38, { tint: 0.14 });
    const lit = u < 0.2 ? 0 : Math.min(4, 1 + Math.floor((u - 0.2) / 0.12));
    bars(-118, 0, lit, 1, 28); text("Sound on", 26, 1, 28, { weight: 500, shadow: false }); g.restore();
  }
};

// ---------------------------------------------------------------- 01 boot: a receiver powers up
function globe(x, y, R, rot, a) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = 1.6;
  g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
  for (const lat of [-0.95, -0.5, 0, 0.5, 0.95]) { const yy = y + R * Math.sin(lat * 0.9), rx = R * Math.cos(lat * 0.9); g.globalAlpha = a * 0.6; g.beginPath(); g.ellipse(x, yy, rx, rx * 0.16, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 6; i++) { const ph = rot + (i * Math.PI) / 6, rx = Math.abs(Math.sin(ph)) * R; g.globalAlpha = a * (0.25 + 0.5 * Math.abs(Math.cos(ph))); g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), R, 0, 0, 7); g.stroke(); }
  g.restore();
  for (let i = 0; i < 7; i++) { const ph = rot * 1 + i * 0.9, la = (hash(i, 4) - 0.5) * 1.6, cz = Math.cos(ph); if (cz < 0) continue; dot(x + Math.sin(ph) * Math.cos(la) * R, y + Math.sin(la) * R * 0.95, 3.2, a * cz, 10); }
}
SC.boot = (t, sc) => {
  chapter("01", "Boot", t, sc.t0);
  words([{ s: "Wake" }, { s: "the" }, { s: "machine.", italic: true }], CX, 520, 108, sc.t0 + 0.2, t, { glow: 0.12 });
  const pw = E("power"), up = t - pw.start, cy = 960, FW = 840, FH = 640;
  if (up < -0.05) return;
  // power-up: a dot, a line that stretches with the whine, then the screen opens on the click
  const dk = sine(up / 0.25), lk = eIO((up - 0.2) / 0.95), ok = up < 1.15 ? 0 : back((up - 1.15) / 0.38, 1.1);
  const flash = up > 1.15 ? Math.exp(-(up - 1.15) / 0.25) : 0;
  if (ok <= 0) {
    const lw = lerp(0, FW, lk);
    dot(CX, cy, 6 + 4 * dk, dk, 24);
    if (lw > 2) { g.save(); g.shadowColor = "#fff"; g.shadowBlur = 26; line(CX - lw / 2, cy, CX + lw / 2, cy, 3, 0.4 + 0.6 * lk); g.restore(); }
    return;
  }
  const fh = Math.max(4, FH * Math.min(ok, 1.04));
  glass(CX, cy, FW, fh, Math.min(44, fh / 2), { tint: 0.1, fill: 0.55 * flash });
  if (ok < 0.5) return;
  const ia = clamp((ok - 0.5) / 0.4);
  g.save(); g.globalAlpha *= ia;
  corners(CX, cy, FW - 60, FH - 60, 34, 0.7, 2);
  // booting: a status line and a thin progress bar until the hologram takes over
  const ub0 = U("holo", t), bootA = (1 - sine((ub0 + 0.1) / 0.3)) * ia;
  if (bootA > 0.01) {
    const pr = eIO((up - 1.5) / 0.75);
    text("RX-06  ·  booting", CX, cy - 24, 28, { weight: 500, alpha: 0.85 * bootA, spacing: 3, shadow: false });
    g.save(); g.globalAlpha *= bootA; g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.roundRect(CX - 160, cy + 30, 320, 6, 3); g.fill();
    g.fillStyle = WHITE; g.beginPath(); g.roundRect(CX - 160, cy + 30, Math.max(6, 320 * pr), 6, 3); g.fill(); g.restore();
  }
  // hologram: flickers to life over a projector base
  const uh = U("holo", t), hs = uh < 0 ? 0 : (uh < 0.85 ? (hash(Math.floor(uh * 28), 2) > 0.35 ? 0.4 + 0.6 * clamp(uh / 0.6) : 0.12) : 1);
  if (uh >= 0) {
    const bk = sine(uh / 0.3);
    g.save(); g.globalAlpha *= 0.5 * bk; g.strokeStyle = WHITE; g.lineWidth = 1.5; g.beginPath(); g.ellipse(CX, 1165, 150, 22, 0, 0, 7); g.stroke(); g.restore();
    g.save(); const gr = g.createLinearGradient(0, 1165, 0, 760); gr.addColorStop(0, `rgba(255,255,255,${0.16 * hs})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(CX - 150, 1165); g.lineTo(CX - 230, 780); g.lineTo(CX + 230, 780); g.lineTo(CX + 150, 1165); g.closePath(); g.fill(); g.restore();
    const gk = uh < 0.85 ? 0.85 + 0.15 * clamp(uh / 0.85) : 1;
    globe(CX, cy - 10 + (1 - bk) * 40, 185 * gk, t * 0.9, hs);
    g.save(); g.beginPath(); g.arc(CX, cy - 10, 186 * gk, 0, 7); g.clip(); scanlines(CX, cy - 10, 420, 400, 0.2 * hs); g.restore();
  }
  // scan beep: a bright bar sweeps the screen top to bottom, grid dots light behind it, the beep confirms
  const sc_ = E("scan"), uS = t - sc_.start, sweep = 0.95;
  if (uS >= 0 && uS < sweep + 0.35) {
    const y = lerp(cy - FH / 2 + 30, cy + FH / 2 - 30, eIO(uS / sweep)), fa = 1 - clamp((uS - sweep) / 0.35);
    g.save(); g.globalAlpha *= fa; g.beginPath(); g.rect(CX - FW / 2, cy - FH / 2, FW, FH); g.clip();
    const gr = g.createLinearGradient(0, y - 140, 0, y); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0.2)");
    g.fillStyle = gr; g.fillRect(CX - FW / 2 + 20, y - 140, FW - 40, 140); g.restore();
    line(CX - FW / 2 + 20, y, CX + FW / 2 - 20, y, 2.5, fa);
    for (let gx = CX - FW / 2 + 70; gx < CX + FW / 2 - 40; gx += 70) for (let gy = cy - FH / 2 + 60; gy < y; gy += 70) dot(gx, gy, 2, 0.35 * fa);
  }
  // readouts pour in along the top of the screen on the data cascade
  const RD = ["88.6 MHz", "−14 LUFS", "48 kHz", "24-bit"], co = E("cascade").onsets;
  RD.forEach((s, i) => {
    const at = co[Math.min(co.length - 1, i * 3)] ?? E("cascade").start, kk = sine((t - at) / 0.3);
    if (kk > 0) text(s, CX - 270 + i * 180, 694 - (1 - kk) * 26, 25, { weight: 500, alpha: 0.85 * kk, blur: (1 - kk) * 6, spacing: 1, shadow: false });
  });
  g.restore();
  // the beep lands: a badge under the screen
  const ub = uS - 0.92;
  if (ub >= 0) {
    const s = back(ub / 0.32, 1.7);
    g.save(); g.translate(CX, 1350); g.scale(s, s); glass(0, 0, 380, 72, 36, { tint: 0.16 });
    dot(-148, 0, 6, 1, 14); ring(-148, 0, 6 + eOut(ub / 0.8) * 24, 1.5, 0.8 * (1 - clamp(ub / 0.8)));
    text("Signal detected", 18, 1, 27, { weight: 600, shadow: false }); g.restore();
  }
};

// ---------------------------------------------------------------- 02 glitch: a headline breaks and resolves
const GL = [["gb1", 0.7], ["gb2", 1.0], ["gb3", 0.85]], ST = [["st1", 1], ["st2", 1]];
SC.glitch = (t, sc) => {
  chapter("02", "Glitch", t, sc.t0);
  const gh = hitNow(GL, t), sh = hitNow(ST, t), uz = U("zap1", t), zA = uz >= 0 && uz < 0.35 ? 1 - uz / 0.35 : 0;
  if (gh.key === "gb2") bandShift(430, 1420, gh.amt, gh.seed);
  const settle = sine(U("gpill", t) / 0.5);
  layer(() => {
    words([{ s: "Break" }, { s: "it" }], CX, 740, 132, sc.t0 + 0.45, t);
    words([{ s: "beautifully.", italic: true }], CX, 885, 132, sc.t0 + 0.75, t, { glow: 0.2 * settle });
  });
  if (zA > 0) {
    pixelate(lerp(2, 26, zA * zA));
    g.save(); g.globalAlpha *= 0.5 * zA * zA; g.fillStyle = WHITE; g.fillRect(80, 790 + hash(Math.floor(t * 40), 1) * 40, 920, 6 + 18 * zA); g.restore();
  } else if (sh.amt > gh.amt) stutter(630, 980, sh.amt, sh.seed);
  else slices(630, 980, gh.amt, gh.seed, { shift: gh.key === "gb2" ? 120 : 80, split: 8 });
  // scope: a clean sine that the glitches corrupt
  const ki = sine((t - sc.t0 - 0.9) / 0.6);
  if (ki <= 0) return;
  const amt = Math.max(gh.amt, sh.amt, zA), py = 1130 + (1 - ki) * 40, PW = 840, PH = 220;
  g.save(); g.globalAlpha *= ki;
  glass(CX, py, PW, PH, 36, { tint: 0.1 });
  text("Scope", CX - PW / 2 + 40, py - 72, 24, { align: "left", weight: 600, alpha: 0.8, shadow: false, spacing: 1 });
  text(`distortion ${String(Math.round(amt * 100)).padStart(2, "0")}%`, CX + PW / 2 - 40, py - 72, 24, { align: "right", alpha: 0.65, shadow: false });
  line(CX - PW / 2 + 40, py + 22, CX + PW / 2 - 40, py + 22, 1, 0.18);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2.5; g.lineJoin = "round"; g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 10; g.beginPath();
  const seed = gh.seed + sh.seed * 3, q = 1 + Math.floor(amt * 7);
  for (let x = -PW / 2 + 40; x <= PW / 2 - 40; x += 4) {
    let v = Math.sin(x * 0.028 + t * 5) * 34 * (0.75 + 0.25 * Math.sin(x * 0.006 + t));
    if (amt > 0.02) {
      const cell = Math.floor(x / (10 * q));
      v = Math.round(v / (8 * q)) * 8 * q;                                       // bitcrushed steps
      if (hash(cell, seed) > 0.72) v += (hash(cell, seed + 1) - 0.5) * 120 * amt; // spikes
    }
    const X = CX + x, Y = py + 22 - v * 0.9;
    x === -PW / 2 + 40 ? g.moveTo(X, Y) : g.lineTo(X, Y);
  }
  g.stroke(); g.restore();
  g.restore();
  // resolved: the pack pill
  const up = U("gpill", t);
  if (up >= -0.05) {
    const s = back(up / 0.32, 1.7);
    g.save(); g.translate(CX, 1335); g.scale(s, s); glass(0, 0, 470, 72, 36, { tint: 0.16 });
    check(-188, 1, 22, 1); text("Glitch & Digital  ·  21 sounds", 20, 1, 26, { weight: 600, shadow: false }); g.restore();
  }
};

// ---------------------------------------------------------------- 03 stream: a terminal finds the signal
const LINES = [
  ["$ connect --pack glitch", 0.0, "cmd"], ["handshake", 0.3, "ok"], ["0x3F 9A 2C 11 E0 7B C4", 0.6, "hex"],
  ["0x1D 88 F2 06 5A 3E 91", 0.9, "hex"], ["buffering", 1.2, "bar"], ["0x7C 04 B9 E3 2F 6D 10", 1.65, "hex"],
  ["decoding 21 sounds", 2.0, "ok"],
];
SC.stream = (t, sc) => {
  chapter("03", "Stream", t, sc.t0);
  words([{ s: "Every" }, { s: "byte," }, { s: "heard.", italic: true }], CX, 525, 104, sc.t0 + 0.35, t, { glow: 0.12 });
  const ti = E("term_in"), kin = sine((t - ti.start) / 0.6);
  if (kin <= 0) return;
  const ue = U("err", t), shake = ue >= 0 ? 12 * Math.exp(-ue / 0.12) * Math.sin(ue * 90) : 0;
  const PW = 860, PH = 640, py = 990 + (1 - kin) * 620, px = CX + shake, L = px - PW / 2 + 48;
  g.save(); g.globalAlpha *= kin;
  glass(px, py, PW, PH, 40, { tint: 0.1 });
  const top = py - PH / 2;
  for (let i = 0; i < 3; i++) ring(L + 8 + i * 30, top + 46, 8, 1.6, 0.7);
  text("signal.sh", px, top + 47, 24, { weight: 500, alpha: 0.7, shadow: false, spacing: 1 });
  text("RX 06", px + PW / 2 - 48, top + 47, 22, { align: "right", alpha: 0.5, shadow: false, spacing: 2 });
  line(px - PW / 2 + 1, top + 90, px + PW / 2 - 1, top + 90, 1, 0.22);
  const st = E("stream").start, y0 = top + 140, LH = 52;
  LINES.forEach(([s, at, kind], i) => {
    const u = t - st - at; if (u < 0) return;
    const y = y0 + i * LH, k = sine(u / 0.18);
    g.save(); g.globalAlpha *= k;
    if (kind === "cmd") { const n = Math.ceil(s.length * clamp(u / 0.25)); text(s.slice(0, n), L, y, 28, { align: "left", weight: 500, shadow: false }); }
    else {
      text("›", L, y - 2, 28, { align: "left", alpha: 0.5, shadow: false });
      const n = kind === "hex" ? Math.ceil(s.length * clamp(u / 0.2)) : s.length;
      text(s.slice(0, n), L + 32, y, 27, { align: "left", alpha: kind === "hex" ? 0.55 : 0.85, shadow: false, spacing: kind === "hex" ? 2 : 0 });
      if (kind === "ok" && u > 0.15) text("ok", px + PW / 2 - 48, y, 25, { align: "right", weight: 600, alpha: 0.8 * sine((u - 0.15) / 0.2), shadow: false });
      if (kind === "bar") {
        const pr = clamp((t - st - at) / 1.25), bx = L + 200, bw = 420;
        g.save(); g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.roundRect(bx, y - 7, bw, 14, 7); g.fill();
        g.fillStyle = WHITE; g.beginPath(); g.roundRect(bx, y - 7, Math.max(14, bw * eIO(pr)), 14, 7); g.fill(); g.restore();
        text(`${Math.round(100 * eIO(pr))}%`, px + PW / 2 - 48, y, 25, { align: "right", weight: 600, alpha: 0.8, shadow: false });
      }
    }
    g.restore();
  });
  // the error row: flashes in, then turns into the success row when the lock confirms
  const yE = y0 + 7 * LH + 6, lk = E("lock"), lo = lk.onsets, conf = lo[Math.min(lo.length - 1, 3)] ?? lk.start + 0.42;
  const uc = t - conf, sk = uc < 0 ? 0 : sine(uc / 0.28);
  if (ue >= 0) {
    const fk = sine(ue / 0.1), fl = (ue < 0.32 && hash(Math.floor(ue * 30), 4) > 0.5) ? 0.55 : 1;
    g.save(); g.globalAlpha *= fk * fl;
    glass(px, yE, PW - 56, 66, 18, { tint: 0.16, fill: lerp(0.7, 0.85, sk) });
    if (sk < 1) { g.save(); g.globalAlpha *= 1 - sk; cross(L + 22, yE, 18, 1, "#151515"); text("ERROR 0x5F", L + 56, yE + 1, 27, { align: "left", weight: 700, color: "#151515", shadow: false, spacing: 1 }); text("signal weak", px + PW / 2 - 64, yE + 1, 25, { align: "right", weight: 500, color: "#151515", alpha: 0.75, shadow: false }); g.restore(); }
    if (sk > 0) { g.save(); g.globalAlpha *= sk; g.save(); g.strokeStyle = "#151515"; g.lineWidth = 3.5; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(L + 11, yE + 1); g.lineTo(L + 19, yE + 9); g.lineTo(L + 33, yE - 8); g.stroke(); g.restore();
      text("SIGNAL FOUND", L + 56, yE + 1, 27, { align: "left", weight: 700, color: "#151515", shadow: false, spacing: 1 }); text("100%", px + PW / 2 - 64, yE + 1, 25, { align: "right", weight: 600, color: "#151515", alpha: 0.75, shadow: false }); g.restore(); }
    g.restore();
  }
  // retry: one dot per blip
  const ur = U("retry", t);
  if (ur >= 0) {
    const n = steps("retry", t), y = yE + LH + 14, k = sine(ur / 0.15);
    g.save(); g.globalAlpha *= k;
    text("›", L, y - 2, 28, { align: "left", alpha: 0.5, shadow: false });
    text(uc >= 0 ? "retry  ·  locked" : "retry", L + 32, y, 27, { align: "left", alpha: 0.85, shadow: false });
    for (let i = 0; i < Math.min(n, 11); i++) dot(L + 180 + i * 22 + (uc >= 0 ? 120 : 0), y, 3.5, uc >= 0 ? 0.35 : 0.85);
    g.restore();
  }
  // lock-on: brackets close around the row, one step per beep
  const ul = t - lk.start;
  if (ul >= 0 && ul < 2.4) {
    const n = steps("lock", t), m = lerp(40, 6, clamp(n / Math.max(1, lo.length))), fa = 1 - clamp((ul - 1.6) / 0.8);
    corners(px, yE, PW - 56 + m * 2, 66 + m * 2, 22, fa, 3);
  }
  g.restore();
};

// ---------------------------------------------------------------- 04 lost: the signal breaks up, the set powers down
SC.lost = (t, sc) => {
  const pd = E("pdown"), ud = t - pd.start;
  chapter("04", "Lost", t, sc.t0, 1 - sine((ud - 0.8) / 0.6));
  const ki = sine((t - sc.t0 - 0.25) / 0.6), cy = 900, TW = 860, TH = 880;
  if (ki <= 0) return;
  // collapse: to a bright line, then to a dot
  const c1 = eIn(clamp(ud / 0.32)), c2 = eIO(clamp((ud - 0.32) / 0.42));
  const sw = ud < 0 ? 1 : lerp(1, 0, c2), shh = ud < 0 ? 1 : lerp(1, 0, c1);
  const w = Math.max(6, TW * sw), h = Math.max(6, TH * shh);
  if (ud > 0.74) {   // the last dot glows and fades
    const u = ud - 0.74, a = Math.exp(-u / 0.9) * (0.4 + 0.6 * Math.exp(-u / 0.25)) * (1 - clamp((t - 35.9) / 0.4));
    dot(CX, cy, 5 + 6 * Math.exp(-u / 0.2), Math.max(0, a), 40);
    // after the dot: a quiet question that hands over to the end card
    const qo = 1 - sine((t - 35.95) / 0.4);
    g.save(); g.globalAlpha *= qo;
    words([{ s: "Want" }, { s: "it" }, { s: "back?", italic: true }], CX, cy + 170, 96, pd.start + 1.15, t, { glow: 0.1 });
    g.restore();
    return;
  }
  const flashC = ud >= 0 ? clamp(ud / 0.2) : 0;
  g.save(); g.globalAlpha *= ki;
  glass(CX, cy + (1 - ki) * 40, w, h, Math.min(48, h / 2, w / 2), { tint: 0.1, fill: 0.85 * flashC });
  if (ud >= 0) { g.save(); g.shadowColor = "#fff"; g.shadowBlur = 40; line(CX - w / 2 + 3, cy, CX + w / 2 - 3, cy, 4, c1); g.restore(); g.restore(); return; }
  // bars fall one per interference pulse, to zero when the signal is lost
  const ui = U("interf", t), ul = U("loss", t);
  const pulses = ui < 0 ? 0 : (ui > 0.9 ? 3 : ui > 0.45 ? 2 : 1), nb = ul >= 0.95 ? 0 : (ul >= 0 ? 1 : 4 - pulses);
  const cut = ul >= 0.98;
  layer(() => {
    if (!cut) {
      text("LIVE", CX - TW / 2 + 74, cy - TH / 2 + 62, 24, { align: "left", weight: 600, spacing: 3, alpha: 0.85, shadow: false });
      dot(CX - TW / 2 + 56, cy - TH / 2 + 62, 6, 0.5 + 0.5 * Math.sin(t * 5), 10);
      bars(CX + TW / 2 - 92, cy - TH / 2 + 60, nb, 0.9, 28);
      words([{ s: "Stay" }], CX, cy - 70, 160, sc.t0 + 0.5, t);
      words([{ s: "tuned.", italic: true }], CX, cy + 90, 160, sc.t0 + 0.8, t, { glow: 0.12 });
      text("CH 06  ·  Glitch & Digital", CX, cy + TH / 2 - 64, 24, { alpha: 0.6, shadow: false, spacing: 1 });
    } else {
      const k = sine((ul - 0.98) / 0.2);
      text("No signal", CX, cy, 34, { weight: 500, spacing: 4, alpha: 0.8 * k, shadow: false });
      bars(CX - 22, cy + 70, 0, 0.8 * k, 28);
    }
  });
  g.save(); g.beginPath(); g.roundRect(CX - TW / 2, cy - TH / 2, TW, TH, 48); g.clip();
  const sS = E("static"), us = t - sS.start;
  const stA = us >= 0 && us < sS.len + 0.3 ? (0.28 + 0.3 * Math.exp(-(t - (sS.onsets[steps("static", t) - 1] ?? sS.start)) / 0.07)) * (1 - clamp((us - sS.len) / 0.3)) * sine(us / 0.08) : 0;
  if (ui >= 0 && ui < 1.4) {
    // interference: the picture rolls and wobbles on each pulse
    const inP = (ui < 0.27 || (ui > 0.44 && ui < 0.72) || (ui > 0.89 && ui < 1.17)) ? 1 : 0, roll = inP * 60 * Math.sin(ui * 40);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = cy - TH / 2; y < cy + TH / 2; y += 6) { const dx = inP * 22 * Math.sin(y * 0.045 + t * 38); g.drawImage(OFF, 0, y, W, 6, dx, y + roll, W, 6); }
    g.restore();
    staticIn(CX, cy, TW, TH, 0.14 * inP, t);
  } else if (ul >= 0 && !cut) {
    // signal loss: it breaks up harder and harder, then cuts out
    const k = clamp(ul / 0.95), fl = hash(Math.floor(t * 30), 8) > 0.25 + 0.5 * k ? 1 : 0.25;
    g.save(); g.globalAlpha *= fl; slices(cy - TH / 2, cy + TH / 2, 0.25 + 0.75 * k, Math.floor(t * 30), { shift: 140, p: 0.55 }); g.restore();
    staticIn(CX, cy, TW, TH, 0.1 + 0.25 * k, t);
  } else {
    const hs = hitNow([["static", 0.6]], t);
    slices(cy - TH / 2, cy + TH / 2, hs.amt * 0.7, hs.seed, { shift: 90 });
  }
  staticIn(CX, cy, TW, TH, stA, t);
  scanlines(CX, cy, TW, TH, 0.12);
  g.restore();
  g.restore();
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
