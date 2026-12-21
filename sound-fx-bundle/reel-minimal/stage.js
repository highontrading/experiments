// SOUND FX minimal reel: solid black, thin white details, slow easing. renderAt(t) on a 1080x1920 canvas.
// Data from build/timeline.json + build/meters.json, injected by render.js via window.init(TL, M).
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 880;
const WHITE = "#ffffff", GREY = "#7a7a7a", DIM = "#333333";
const FONT = "InterV, sans-serif";
let TL = null, M = null;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));     // ease in-out sine
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.2);
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

function txt(s, x, y, size, color, weight = 300, align = "center", spacing = 0) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
function dot(x, y, r, a = 1, glow = 0) {
  g.save(); g.globalAlpha *= a; g.fillStyle = WHITE;
  if (glow) { g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = glow; }
  g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); g.fill(); g.restore();
}
function line(x0, y0, x1, y1, w = 2, a = 1) {
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
function ring(x, y, r, w = 2, a = 1) {
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w;
  g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); g.stroke(); g.restore();
}

const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);
const packAt = (t) => TL.packs.find((p) => t >= p.t0 && t < p.t1) || null;

// each event lives from just before it sounds until the next event of its pack (or the pack's end)
function prepare() {
  for (const e of TL.events) e.show = Math.min(e.start, e.hit) - 0.5;
  for (const e of TL.events) {
    const p = TL.packs.find((q) => q.key === e.pack);
    const next = TL.events.filter((x) => x.pack === e.pack && x.hit > e.hit).sort((a, b) => a.hit - b.hit)[0];
    e.end = next ? next.show + 0.45 : (p ? p.t1 - 0.15 : TL.dur);
    e.next = next || null;
  }
  for (const e of TL.events) {   // names hand over without overlapping: out first, then in
    const prev = TL.events.find((x) => x.next === e);
    e.n0 = prev ? prev.end - 0.22 : e.show; e.n1 = e.n0 + (prev ? 0.22 : 0.45);
    e.n2 = e.next ? e.next.show : e.end - 0.45; e.n3 = e.n2 + (e.next ? 0.2 : 0.45);
  }
}
const life = (e, t) => sine((t - e.show) / 0.45) * sine((e.end - t) / 0.45);

// ---------------------------------------------------------------- one quiet element per sound
const V = {};

V.hairline = (e, u) => {
  const d = e.dir || 1, y = e.y || 0;
  const head = lerp(-380, 380, sine((u + 0.4) / 0.8)) * d;
  const tail = lerp(-380, 380, sine((u + 0.12) / 0.8)) * d;
  const gr = g.createLinearGradient(CX + tail, 0, CX + head, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,1)");
  g.save(); g.strokeStyle = gr; g.lineWidth = 2; g.lineCap = "round";
  g.beginPath(); g.moveTo(CX + tail, CY + y); g.lineTo(CX + head, CY + y); g.stroke(); g.restore();
  dot(CX + head, CY + y, 3, 1, 10);
};

V.ring = (e, u) => {
  const dur = e.slow ? 2.0 : 1.2;
  dot(CX, CY, 5 + (u > 0 ? 5 * Math.exp(-u / 0.18) : 0), 1, u > 0 ? 16 * Math.exp(-u / 0.4) : 0);
  if (u < 0) return;
  ring(CX, CY, 6 + eOut(u / dur) * e.r, 2, Math.pow(1 - clamp(u / dur), 1.6));
  if (e.slow) { const v = u - 0.16; if (v > 0) ring(CX, CY, 6 + eOut(v / dur) * e.r * 0.62, 1.5, 0.6 * Math.pow(1 - clamp(v / dur), 1.6)); }
};

V.climb = (e, u, t) => {
  const k = clamp((t - e.start) / (e.hit - e.start));
  const top = 260 - 520 * eIn(k);
  const bottom = u > 0 ? lerp(260, -260, sine(u / 0.8)) : 260;
  line(CX, CY + bottom, CX, CY + top, 2, 1);
  dot(CX, CY + top, u > 0 ? 5 : 3, 1, u > 0 ? 14 * Math.exp(-u / 0.6) : 6);
};

V.jitter = (e, u, t) => {
  const on = u >= 0 && u < 0.45, step = Math.floor(t / 0.05);
  const parts = [[-260, -87], [-87, 87], [87, 260]];
  parts.forEach(([a, b], i) => {
    const dx = on ? (hash(i, step) - 0.5) * 30 : 0, dy = on ? (hash(i + 7, step) - 0.5) * 14 : 0;
    if (on && hash(i + 3, step) > 0.8) return;
    line(CX + a + dx, CY + dy, CX + b + dx, CY + dy, 2, 1);
  });
};

V.collapse = (e, u) => {
  const k = u < 0 ? 0 : eIn(u / 0.4);
  const w = 260 * (1 - k);
  if (w > 0.5) line(CX - w, CY, CX + w, CY, 2, 1);
  const f = u < 0.35 ? 1 : 1 - sine((u - 0.35) / 0.5);
  dot(CX, CY, 4 * f, f, 10);
};

V.fill = (e, u) => {
  const press = u >= 0 ? Math.exp(-u / 0.12) : 0;
  const r = 64 * (1 - 0.05 * press);
  ring(CX, CY, r, 2, 1);
  const a = u < 0 ? 0 : (u < 0.06 ? 1 : Math.exp(-(u - 0.06) / 0.35));
  if (a > 0.003) { g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.beginPath(); g.arc(CX, CY, r, 0, 7); g.fill(); g.restore(); }
};

V.toggle = (e, u) => {
  const k = sine((u + 0.02) / 0.32);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2; g.beginPath(); g.roundRect(CX - 110, CY - 55, 220, 110, 55); g.stroke();
  g.globalAlpha *= 0.14 * k; g.fillStyle = WHITE; g.fill(); g.restore();
  g.save(); g.fillStyle = k > 0.5 ? WHITE : GREY; g.beginPath(); g.arc(CX + lerp(-55, 55, k), CY, 40, 0, 7);
  g.globalAlpha *= lerp(0.6, 1, k); g.fill(); g.restore();
};

function typedCount(e, t) {
  const on = e.onsets, n = e.text.length;
  const hits = on.filter((o) => o <= t).length;
  return Math.min(n, Math.round(hits * n / Math.max(1, on.length)));
}
V.letters = (e, u, t) => {
  const send = TL.events.find((x) => x.viz === "send" && x.pack === e.pack);
  const s = e.text.slice(0, typedCount(e, t));
  g.font = `300 76px ${FONT}`;
  const full = g.measureText(e.text).width, x0 = CX - full / 2;
  const go = send && t > send.hit ? sine((t - send.hit) / 0.7) : 0;
  g.save(); g.globalAlpha *= 1 - go;
  txt(s, x0, CY - 70 * go, 76, WHITE, 300, "left");
  const w = g.measureText(s).width;
  const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 0.9));
  if (!go) line(x0 + w + 8, CY - 40, x0 + w + 8, CY + 40, 2, blink);
  g.restore();
};
V.send = (e, u) => {
  if (u < 0) return;
  const k = sine(u / 0.6);
  line(CX - 60 * k, CY + 90, CX + 60 * k, CY + 90, 1.5, 1 - sine((u - 0.6) / 0.6));
};

V.disc = (e, u) => {
  ring(CX, CY, 80, 2, 1);
  if (u < 0) return;
  const a = -Math.PI / 2 + eOut(u / 0.9) * Math.PI * 2, f = 1 - clamp(u / 1.0);
  g.save(); g.globalAlpha *= f; g.strokeStyle = WHITE; g.lineWidth = 5; g.lineCap = "round";
  g.shadowColor = "#fff"; g.shadowBlur = 14; g.beginPath(); g.arc(CX, CY, 80, a - 0.5, a); g.stroke(); g.restore();
  for (const [dt, s] of [[0, 1], [0.055, 0.6]]) {
    const v = u - dt; if (v < 0) continue;
    const k = Math.sin(Math.PI * clamp(v / 0.5)) * s;
    g.save(); g.translate(CX + 42, CY - 42); g.globalAlpha *= k; g.fillStyle = WHITE;
    g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 22, an = (i / 8) * Math.PI * 2; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.closePath(); g.fill(); g.restore();
  }
};
V.glow = (e, u) => {
  const k = u < 0 ? 0 : Math.exp(-u / 0.6);
  dot(CX, CY, 5 + 3 * k, 1, 6 + 34 * k);
  if (u > 0) ring(CX, CY, 10 + eOut(u / 1.4) * 70, 1.5, 0.7 * (1 - clamp(u / 1.4)));
};

const STARS = Array.from({ length: 7 }, (_, i) => [Math.cos(i * 2.4 + 0.6) * (90 + hash(i, 1) * 170), Math.sin(i * 2.4 + 0.6) * (90 + hash(i, 2) * 170)]);
V.twinkle = (e, u) => {
  STARS.forEach(([x, y], i) => {
    const v = u - i * 0.06;
    const k = v < 0 ? 0 : Math.sin(Math.PI * clamp(v / 0.9));
    dot(CX + x, CY + y, 1.5 + 3.5 * k, 0.25 + 0.75 * k, 14 * k);
  });
};
V.ping = (e, u) => {
  const k = u < 0 ? 0 : Math.exp(-u / 0.8);
  dot(CX, CY, 3 + 4 * k, 1, 8 + 30 * k);
  if (u > 0) ring(CX, CY, 8 + eOut(u / 1.6) * 140, 1.2, 0.8 * (1 - clamp(u / 1.6)));
};

V.bounce = (e, u) => {
  const base = 120;
  line(CX - 110, CY + base + 18, CX + 110, CY + base + 18, 1.5, 0.3);
  let h = 0, sq = 0;
  if (u >= 0) {
    const k = u / 0.55;
    if (k < 1) h = 4 * k * (1 - k) * 240;
    else if (k < 1.4) { const j = (k - 1) / 0.4; h = 4 * j * (1 - j) * 50; }
    sq = Math.exp(-Math.abs(u - 0.55) / 0.04) * 0.25 + Math.exp(-u / 0.04) * 0.2;
  }
  g.save(); g.translate(CX, CY + base - h); g.scale(1 + sq, 1 - sq); dot(0, 0, 16, 1); g.restore();
};
V.bloop = (e, u) => {
  const k = u < 0 ? 1 : 1 - eIn(u / 0.14);
  dot(CX, CY + 120, 16 * k, 1);
  if (u > 0) ring(CX, CY + 120, 16 + eOut(u / 0.7) * 70, 1.5, 1 - clamp(u / 0.7));
};

V.page = (e, u) => {
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 1.5;
  g.globalAlpha *= 0.35; g.strokeRect(CX - 220, CY - 150, 220, 300); g.strokeRect(CX, CY - 150, 220, 300); g.restore();
  const k = sine((u + 0.22) / 0.5), a = Math.PI * k, w = 220 * Math.cos(a), sk = 14 * Math.sin(a);
  g.save(); g.strokeStyle = WHITE; g.lineWidth = 2;
  g.beginPath(); g.moveTo(CX, CY - 150); g.lineTo(CX + w, CY - 150 - sk); g.lineTo(CX + w, CY + 150 + sk * 0.4); g.lineTo(CX, CY + 150); g.closePath();
  g.fillStyle = "#000"; g.fill(); g.stroke(); g.restore();
};
V.rain = (e, u, t) => {
  const a = sine(u / 0.5);
  for (let i = 0; i < 48; i++) {
    const x = CX - 420 + hash(i, 1) * 840, len = 40 + hash(i, 2) * 50, sp = 700 + hash(i, 3) * 400;
    const y = CY - 470 + ((t * sp + hash(i, 4) * 940) % 940);
    line(x, y, x, y + len, 1.2, 0.35 * a);
  }
};

// ---------------------------------------------------------------- outro
V.drop = (e, u) => {
  if (u < 0) { const k = eIn((u + 0.55) / 0.55); dot(CX, lerp(CY - 560, CY - 40, k), 5, clamp((u + 0.55) / 0.2)); return; }
  for (let i = 0; i < 2; i++) { const v = u - i * 0.18; if (v > 0) ring(CX, CY - 40, eOut(v / 1.3) * (180 - i * 50), 1.5, (1 - clamp(v / 1.3)) * (i ? 0.5 : 0.9)); }
  const a = sine((u - 0.25) / 0.9);
  g.save(); g.globalAlpha *= a; txt("SOUND FX", CX + 9, CY - 40, 78, WHITE, 400, "center", 18); g.restore();
};
V.stats = (e, u) => {
  if (u < 0) return;
  g.save(); g.globalAlpha *= sine(u / 0.7); txt(`${TL.total_sounds} sounds  ·  10 packs`, CX, CY + 60, 34, GREY, 300); g.restore();
};
V.cta = (e, u) => {
  if (u < 0) return;
  g.save(); g.globalAlpha *= sine(u / 0.7); txt(e.text, CX, CY + 250, 38, WHITE, 300); g.restore();
  const k = sine((u - 0.15) / 0.8);
  line(CX - 95 * k, CY + 284, CX + 95 * k, CY + 284, 1.5, k);
};

// ---------------------------------------------------------------- chrome
function chrome(t) {
  const p = packAt(t);
  if (p) {
    const a = sine((t - p.t0) / 0.5) * sine((p.t1 - 0.1 - t) / 0.5);
    g.save(); g.globalAlpha = a;
    g.font = `400 30px ${FONT}`;
    const n = p.number + "   ", w1 = g.measureText(n).width, w2 = g.measureText(p.title).width, x0 = CX - (w1 + w2) / 2;
    txt(n, x0, 360, 30, GREY, 400, "left");
    txt(p.title, x0 + w1, 360, 30, WHITE, 400, "left");
    // the real mix as a hairline
    const s = M.scope[frame(t)], lv = M.level[frame(t)];
    g.globalAlpha = a * (0.2 + 0.45 * lv); g.strokeStyle = WHITE; g.lineWidth = 1.5; g.beginPath();
    s.forEach((v, i) => { const x = CX - 300 + (i / (s.length - 1)) * 600, y = 1300 + (v / 100) * 26; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
    g.globalAlpha = a;
    for (let i = 0; i < 10; i++) { g.fillStyle = i === p.i ? WHITE : DIM; g.beginPath(); g.arc(CX - 99 + i * 22, 1560, 3, 0, 7); g.fill(); }
    g.restore();
  }
  // sound name: drifts up softly as one gives way to the next
  for (const e of TL.events) {
    if (e.pack === "outro") continue;
    const ain = sine((t - e.n0) / (e.n1 - e.n0)), aout = 1 - sine((t - e.n2) / (e.n3 - e.n2));
    const a = ain * aout; if (a <= 0.002) continue;
    const rise = (1 - ain) * 12 - (1 - aout) * 12;
    g.save(); g.globalAlpha = a;
    txt(e.label, CX, 1430 + rise, 40, WHITE, 300);
    txt(`${e.secs.toFixed(1)} s`, CX, 1484 + rise, 24, GREY, 300);
    g.restore();
  }
}

function renderAt(t) {
  if (!TL) return;
  g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  // hook: "sound on" from the first frame
  if (t < 2.7) {
    const a = 1 - sine((t - 1.9) / 0.7);
    g.save(); g.globalAlpha = a; txt("sound on", CX, CY, 46, WHITE, 300, "center", 2);
    dot(CX, CY + 80, 3, 0.4 + 0.6 * (0.5 + 0.5 * Math.cos(t * Math.PI * 1.6)), 8); g.restore();
  }
  chrome(t);
  for (const e of TL.events) {
    const f = V[e.viz]; if (!f) continue;
    const a = e.pack === "outro" ? (t >= e.show ? 1 : 0) : life(e, t);
    if (a <= 0.002) continue;
    g.save(); g.globalAlpha = a; f(e, t - e.hit, t); g.restore();
  }
  const end = sine((TL.dur - t) / 0.8);            // gentle fade to black, loops cleanly
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

window.init = (tl, m) => { TL = tl; M = m; prepare(); };
window.renderAt = renderAt;
window.stageReady = document.fonts.load(`300 40px InterV`).then(() => document.fonts.ready);
