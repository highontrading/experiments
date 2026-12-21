// TRANSITIONS scenes: a monitor frame of white-line "shots", each cut by a different transition timed to its sound.
"use strict";
const SC = {};
const VW = 860, VH = 440;                     // viewer size (stage units)
const SHOT_SCALE = 0.85;                      // shots are drawn for 900x520, fitted into the viewer

// ---------------------------------------------------------------- the shots (drawn centred at 0,0)
function sk(w = 3, a = 1) { g.strokeStyle = WHITE; g.lineWidth = w; g.globalAlpha *= a; g.lineCap = "round"; g.lineJoin = "round"; }
const SHOTS = [
  function mountains(t) {
    g.save(); sk(3);
    g.beginPath(); g.moveTo(-450, 170); g.lineTo(-260, -40); g.lineTo(-160, 60); g.lineTo(20, -150); g.lineTo(190, 40); g.lineTo(290, -40); g.lineTo(450, 170); g.stroke();
    g.beginPath(); g.moveTo(-40, -80); g.lineTo(20, -150); g.lineTo(80, -85); g.stroke();
    g.beginPath(); g.arc(250, -150, 46, 0, 7); g.stroke();
    line(-450, 170, 450, 170, 2, 0.5); g.restore();
  },
  function city(t) {
    g.save(); sk(3);
    const b = [[-420, 90, 120], [-300, 200, 90], [-200, 130, 110], [-80, 250, 120], [50, 160, 100], [160, 220, 90], [260, 120, 110], [380, 180, 80]];
    for (const [x, h, w] of b) { g.strokeRect(x - w / 2 + 20, 180 - h, w - 10, h); for (let r = 0; r < Math.floor(h / 40); r++) for (let c = 0; c < 2; c++) { g.save(); g.globalAlpha *= hash(r * 7 + c, x) > 0.45 ? 0.9 : 0.25; g.fillStyle = WHITE; g.fillRect(x - w / 2 + 38 + c * (w - 50) / 2, 180 - h + 18 + r * 40, 10, 14); g.restore(); } }
    line(-450, 180, 450, 180, 2, 0.6); g.restore();
  },
  function ocean(t) {
    g.save(); sk(3);
    for (let r = 0; r < 5; r++) { g.beginPath(); for (let x = -450; x <= 450; x += 10) { const y = 20 + r * 36 + Math.sin(x / 60 + t * 2 + r) * (8 + r * 2); x === -450 ? g.moveTo(x, y) : g.lineTo(x, y); } g.globalAlpha = 0.35 + r * 0.15; g.stroke(); }
    g.globalAlpha = 1; g.beginPath(); g.arc(-200, -130, 52, 0, 7); g.stroke(); g.restore();
  },
  function road(t) {
    g.save(); sk(3);
    line(-450, 230, -20, -100, 3); line(450, 230, 20, -100, 3); line(-450, -100, 450, -100, 2, 0.5);
    for (let i = 0; i < 6; i++) { const p = ((i / 6) + t * 0.6) % 1, y = lerp(-90, 230, p * p), w = lerp(2, 22, p * p); line(0, y, 0, y + lerp(6, 50, p * p), w, 0.9); }
    g.restore();
  },
  function forest(t) {
    g.save(); sk(3);
    for (let i = 0; i < 9; i++) { const x = -400 + i * 100, h = 140 + hash(i, 2) * 140, w = 70 + hash(i, 3) * 30; g.beginPath(); g.moveTo(x - w / 2, 180); g.lineTo(x, 180 - h); g.lineTo(x + w / 2, 180); g.closePath(); g.stroke(); line(x, 180, x, 200, 3); }
    line(-450, 200, 450, 200, 2, 0.6); g.restore();
  },
  function planet(t) {
    g.save(); sk(3);
    g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 230, 50, -0.25, 0, 7); g.stroke();
    for (let i = 0; i < 26; i++) { g.save(); g.globalAlpha = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + i)); g.fillStyle = WHITE; g.fillRect(-440 + hash(i, 5) * 880, -250 + hash(i, 6) * 500, 3, 3); g.restore(); }
    g.restore();
  },
  function portrait(t) {
    g.save(); sk(3);
    g.beginPath(); g.arc(0, -60, 90, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-200, 250); g.quadraticCurveTo(-180, 60, 0, 60); g.quadraticCurveTo(180, 60, 200, 250); g.stroke();
    g.strokeRect(-330, -220, 660, 440); g.restore();
  },
  function sunrise(t) {
    g.save(); sk(3);
    g.beginPath(); g.arc(0, 120, 120, Math.PI, 0); g.stroke(); line(-450, 120, 450, 120, 2, 0.6);
    for (let i = 0; i < 11; i++) { const a = Math.PI + (i + 0.5) / 11 * Math.PI + Math.sin(t) * 0.02; line(Math.cos(a) * 160, 120 + Math.sin(a) * 160, Math.cos(a) * 240, 120 + Math.sin(a) * 240, 3, 0.8); }
    g.restore();
  },
];
const NAMES = ["mountains", "city", "ocean", "road", "forest", "planet", "portrait", "sunrise"];
function shot(i, t, tf = {}) {
  g.save();
  g.translate(tf.x || 0, tf.y || 0); if (tf.r) g.rotate(tf.r); const s = (tf.s ?? 1) * SHOT_SCALE; g.scale(s, s); g.globalAlpha *= tf.a ?? 1;
  const drift = tf.drift ?? 1;
  g.translate(Math.sin(t * 0.4 * drift + i) * 10, 0);
  SHOTS[i % SHOTS.length](t * drift);
  g.restore();
}

// ---------------------------------------------------------------- transitions: (u = t - hit, k = progress 0..1)
const TR = {};
const prog = (e, u) => clamp((u + e.pre) / Math.max(0.001, e.pre + e.post));
TR["slide"] = (e, u, a, b, t) => { const k = sine(prog(e, u)); shot(a, t, { x: -k * VW }); shot(b, t, { x: (1 - k) * VW }); };
TR["whip pan"] = (e, u, a, b, t) => {
  const k = sine(prog(e, u)), blur = Math.sin(Math.PI * k);
  for (let j = 3; j >= 0; j--) { shot(a, t, { x: -k * VW - j * 40 * blur, a: j ? 0.18 : 1 }); shot(b, t, { x: (1 - k) * VW - j * 40 * blur, a: j ? 0.18 : 1 }); }
  for (let i = 0; i < 14; i++) line(-460, -240 + i * 37, 460, -240 + i * 37, 2, 0.35 * blur);
};
TR["zoom through"] = (e, u, a, b, t) => {
  const k = prog(e, u);
  if (k < 0.55) shot(a, t, { s: lerp(1, 3.2, eIn(k / 0.55)), a: 1 - eIn(k / 0.55) });
  else shot(b, t, { s: lerp(0.35, 1, eOut((k - 0.55) / 0.45)), a: sine((k - 0.55) / 0.3) });
  const z = Math.sin(Math.PI * k);
  for (let i = 0; i < 20; i++) { const an = (i / 20) * Math.PI * 2; line(Math.cos(an) * 160, Math.sin(an) * 110, Math.cos(an) * (160 + 300 * z), Math.sin(an) * (110 + 200 * z), 2, 0.6 * z); }
};
TR["spin"] = (e, u, a, b, t) => {
  const k = sine(prog(e, u));
  if (k < 0.5) shot(a, t, { r: k * Math.PI, s: 1 - k * 0.7, a: 1 - k * 1.6 }); else shot(b, t, { r: (k - 1) * Math.PI, s: 0.3 + (k - 0.5) * 1.4, a: (k - 0.5) * 2 });
};
TR["push + hit"] = (e, u, a, b, t) => {
  if (u < 0) { const k = eIn(prog(e, u) / (e.pre / (e.pre + e.post))); shot(a, t, { y: k * VH }); shot(b, t, { y: (k - 1) * VH }); }
  else {
    const sh = Math.exp(-u / 0.1) * 22; shot(b, t, { x: Math.sin(u * 90) * sh, y: Math.cos(u * 70) * sh });
    g.save(); g.globalAlpha *= 0.6 * (1 - clamp(u / 0.18)); g.fillStyle = WHITE; g.fillRect(-VW / 2, -VH / 2, VW, VH); g.restore();
  }
};
TR["reverse swell cut"] = (e, u, a, b, t) => {
  if (u < 0) { const k = clamp((u + e.pre) / e.pre); shot(a, t, { s: 1 + 0.28 * eIn(k) }); g.save(); g.globalAlpha *= 0.35 * eIn(k); g.fillStyle = WHITE; g.fillRect(-VW / 2, -VH / 2, VW, VH); g.restore(); }
  else shot(b, t, { s: 1 + 0.05 * Math.exp(-u / 0.1) });
};
TR["glitch"] = (e, u, a, b, t) => {
  const step = Math.floor(t / 0.045), k = clamp(u / 0.4);
  for (let i = 0; i < 10; i++) {
    const y0 = -VH / 2 + i * VH / 10, which = hash(i, step) < k ? b : a, dx = u < 0.42 ? (hash(i, step + 3) - 0.5) * 160 : 0;
    g.save(); g.beginPath(); g.rect(-VW / 2, y0, VW, VH / 10 + 1); g.clip(); shot(which, t, { x: dx }); g.restore();
  }
  if (u < 0.4) for (let i = 0; i < 5; i++) { g.fillStyle = WHITE; g.globalAlpha = 0.7; g.fillRect(-430 + hash(i, step) * 820, -240 + hash(i, step + 1) * 480, 40 + hash(i, step + 2) * 200, 4 + hash(i, step + 5) * 10); g.globalAlpha = 1; }
};
TR["drop"] = (e, u, a, b, t) => { const k = prog(e, u); shot(a, t, { y: eIn(k) * VH * 1.1, a: 1 - k * 0.6 }); shot(b, t, { y: (1 - eOut(k)) * -VH, a: k }); };
TR["build"] = (e, u, a, b, t) => {   // reverse cymbal before the flash: slow creep and a charging frame edge
  const k = clamp((u + e.pre) / e.pre); shot(a, t, { s: 1 + 0.12 * k });
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2 + 10 * k * k; g.globalAlpha *= 0.2 + 0.8 * k * k; g.strokeRect(-VW / 2 + 6, -VH / 2 + 6, VW - 12, VH - 12); g.restore();
};
TR["flash reveal"] = (e, u, a, b, t) => {
  shot(b, t, { s: 1.06 - 0.06 * eOut(u / 0.6) });
  g.save(); g.globalAlpha *= 1 - eOut(u / 0.6); g.fillStyle = WHITE; g.fillRect(-VW / 2, -VH / 2, VW, VH); g.restore();
};
TR["tape stop"] = (e, u, a, b, t) => {   // the shot loses speed, sags and darkens
  const k = clamp(u / e.post), d = Math.pow(1 - k, 2);
  shot(a, e.hit + (u - u * k * 0.5), { y: eIn(k) * 90, s: 1 - 0.06 * k, a: 1 - 0.75 * k, drift: d });
};
TR["tape start"] = (e, u, a, b, t) => { const k = clamp(u / e.post); shot(b, t, { y: (1 - eOut(k)) * 90, s: 0.94 + 0.06 * k, a: 0.25 + 0.75 * k, drift: k }); };
TR["suction"] = (e, u, a, b, t) => {
  if (u < 0) { const k = eIn(clamp((u + e.pre) / e.pre)); shot(a, t, { s: 1 - k, r: k * 1.8, a: 1 - k * 0.5 }); circle(0, 0, 6 + 30 * k, 2, 0, 0.6 * k); }
  else shot(b, t, { s: back(u / e.post, 1.8) });
};
TR["card swipe"] = (e, u, a, b, t) => {
  const k = sine(prog(e, u)); shot(b, t, { s: 0.94 + 0.06 * k, a: 0.4 + 0.6 * k });
  g.save(); g.translate(k * VW * 1.1, 0); g.rotate(k * 0.25); g.fillStyle = "#000"; g.fillRect(-VW / 2, -VH / 2, VW, VH); g.strokeStyle = WHITE; g.lineWidth = 3; g.strokeRect(-VW / 2, -VH / 2, VW, VH); shot(a, t); g.restore();
};
TR["wind dissolve"] = (e, u, a, b, t) => {
  const k = prog(e, u);
  shot(b, t, { a: sine((k - 0.35) / 0.65) });
  shot(a, t, { a: 1 - sine(k / 0.7), x: eIn(k) * 80 });
  for (let i = 0; i < 90; i++) { const x0 = -VW / 2 + hash(i, 1) * VW, y0 = -VH / 2 + hash(i, 2) * VH, d = eIn(clamp((k - hash(i, 3) * 0.4) / 0.6)); if (d <= 0 || d >= 1) continue; g.fillStyle = WHITE; g.globalAlpha = 0.8 * (1 - d); g.fillRect(x0 + d * 520, y0 - d * 60 * hash(i, 4), 4, 4); }
  g.globalAlpha = 1;
};
TR["fly-by"] = (e, u, a, b, t) => {
  const k = prog(e, u);
  shot(b, t, { s: lerp(0.2, 1, eOut(clamp((k - 0.3) / 0.7))), a: clamp((k - 0.3) / 0.3) });
  if (k < 0.7) shot(a, t, { s: lerp(1, 5, eIn(k / 0.7)), a: 1 - eIn(k / 0.7), x: eIn(k / 0.7) * 300 });
};

// ---------------------------------------------------------------- scene
function shotIndexAt(t) { return TL.events.filter((e) => e.tname && e.change !== false && e.hit <= t).length; }
SC.shots = (t) => {
  g.save(); g.translate(CX, CY - 20);
  g.beginPath(); g.roundRect(-VW / 2, -VH / 2, VW, VH, 26); g.save(); g.clip();
  const active = TL.events.filter((e) => e.tname && t >= e.hit - e.pre && t <= e.hit + e.post);
  const tr = active[active.length - 1];
  const cur = shotIndexAt(t);
  if (tr) {
    const a = tr.change === false ? cur : (t >= tr.hit ? cur - 1 : cur), b = tr.change === false ? cur : (t >= tr.hit ? cur : cur + 1);
    TR[tr.tname](tr, t - tr.hit, a, b, t);
  } else {
    // between a tape stop and its tape start the shot stays dark and frozen
    const ts = E("t10"), tt = E("t11");
    if (t > ts.hit + ts.post && t < tt.hit) shot(cur, ts.hit + ts.post * 0.5, { y: 90, s: 0.94, a: 0.25, drift: 0 });
    else shot(cur, t);
  }
  g.restore();
  g.beginPath(); g.roundRect(-VW / 2, -VH / 2, VW, VH, 26); g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2.5; g.stroke();
  // monitor chrome: shot name, transition name, timecode
  const name = tr ? tr.tname : (t < E("t1").hit - E("t1").pre ? "" : null);
  txt(`SHOT ${String(Math.min(cur, 99) + 1).padStart(2, "0")}  ·  ${NAMES[cur % NAMES.length]}`, -VW / 2 + 6, -VH / 2 - 30, 28, GREY, BODY, 500, "left");
  const fr = Math.floor(t * 30) % 30, sec = Math.floor(t);
  txt(`00:00:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`, VW / 2 - 6, -VH / 2 - 30, 28, GREY, BODY, 500, "right");
  if (tr) {
    const k = sine((t - tr.hit + tr.pre) / 0.12) * sine((tr.hit + tr.post + 0.25 - t) / 0.15);
    g.save(); g.globalAlpha *= k; const w = measure(tr.tname.toUpperCase(), 30, BODY, 600, 3) + 50;
    box(0, VH / 2 + 52, w, 58, 29, 1, 1); txt(tr.tname.toUpperCase(), 0, VH / 2 + 54, 28, "#000", BODY, 600, "center", 3); g.restore();
  }
  g.restore();
};
SC.end = (t) => endCard(t, "logo", "cta");

window.SC = SC;
