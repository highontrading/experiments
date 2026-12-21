// SOUND FX timeline reel: solid black; big condensed title; an edit timeline of real sound clips scrolling past a
// white playhead; each sound plays the instant its clip reaches the line. renderAt(t) on a 1080x1920 canvas.
// Data (injected by render.js): TL = reel-minimal timeline, M = its meters, P = waveform peaks by sound id.
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, PX = 540;          // playhead x
const S = 300;                               // timeline speed, px per second
const LANES = [870, 1010, 1150];             // clip centre y per track
const CH = 104;                              // clip height
const WHITE = "#ffffff", GREY = "#8c8c8c", DIM = "#2b2b2b";
const HEAD = "Bebas, sans-serif", BODY = "InterV, sans-serif";
let TL = null, M = null, P = null, CLIPS = [];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
function txt(s, x, y, size, color, font = BODY, weight = 400, align = "center", spacing = 0) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
function fit(s, maxW, size, font = HEAD) { g.font = `400 ${size}px ${font}`; const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size; }
const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);

// lay the events out on three tracks so clips never overlap on one track
function prepare() {
  const ends = [-1e9, -1e9, -1e9], order = [1, 0, 2];
  CLIPS = TL.events.slice().sort((a, b) => a.start - b.start).map((e) => {
    const len = Math.max(0.22, e.len), w = len * S;
    let lane = order.find((l) => ends[l] < e.start - 0.08);
    if (lane === undefined) lane = order.reduce((a, b) => (ends[a] < ends[b] ? a : b));
    ends[lane] = e.start + len;
    const pk = P[e.sound] || [];
    const keep = Math.max(4, Math.round(pk.length * Math.min(1, e.len / e.secs)));
    return { e, lane, len, w, peaks: pk.slice(0, keep) };
  });
}
const packAt = (t) => TL.packs.find((p) => t >= p.t0 && t < p.t1) || null;

// ---------------------------------------------------------------- title
function title(t) {
  txt("SOUND EFFECTS", W / 2, 400, 150, WHITE, HEAD, 400, "center", 4);
  // second line: the pack that is playing, then the stats at the end
  const lines = TL.packs.map((p) => ({ s: p.title.toUpperCase(), t0: p.t0 - 0.25, t1: p.t1 - 0.25 }));
  lines.unshift({ s: "212 SOUNDS · 10 PACKS", t0: -1, t1: TL.packs[0].t0 - 0.25 });
  lines.push({ s: "212 SOUNDS · 10 PACKS", t0: TL.packs.at(-1).t1 - 0.25, t1: 99 });
  for (const l of lines) {
    const a = sine((t - l.t0) / 0.3) * sine((l.t1 - t) / 0.3) + (l.t0 < 0 && t < 0.3 ? 1 : 0);
    if (a <= 0.003) continue;
    const dy = (1 - sine((t - l.t0) / 0.3)) * 18 - (1 - sine((l.t1 - t) / 0.3)) * 18;
    g.save(); g.globalAlpha = clamp(a);
    txt(l.s, W / 2, 545 + dy, fit(l.s, 940, 118), GREY, HEAD, 400, "center", 3);
    g.restore();
  }
}

// ---------------------------------------------------------------- timeline
function ruler(t) {
  const y = 760, off = window.OFF || 0, v = t - off;        // v = time as the viewer sees it
  g.fillStyle = DIM; g.fillRect(0, y + 22, W, 1.5);
  const first = Math.floor((v - PX / S) * 4) / 4;
  for (let k = first; k < v + (W - PX) / S + 0.25; k += 0.25) {
    const x = PX + (k - v) * S, major = Math.abs(k - Math.round(k)) < 1e-6;
    g.fillStyle = major ? "#5a5a5a" : "#333333";
    g.fillRect(x - 1, y + (major ? 0 : 10), 2, major ? 22 : 12);
    if (major && k >= 0) txt(`${Math.round(k)}s`, x + 8, y - 8, 22, "#5a5a5a", BODY, 400, "left");
  }
  for (const yy of LANES) { g.fillStyle = "#111111"; g.fillRect(0, yy - CH / 2 - 6, W, CH + 12); }
}

function clip(c, t) {
  const x = PX + (c.e.start - t) * S, y = LANES[c.lane] - CH / 2, w = c.w;
  if (x > W + 20 || x + w < -20) return;
  const playing = t >= c.e.start && t <= c.e.start + c.len;
  const done = t > c.e.start + c.len;
  const lit = playing ? 1 : 0;
  const glow = playing ? 1 : (done ? Math.exp(-(t - c.e.start - c.len) / 0.25) : 0);
  // body
  g.save();
  g.beginPath(); g.roundRect(x, y, w, CH, 14);
  g.fillStyle = `rgba(255,255,255,${0.07 + 0.1 * glow})`; g.fill();
  g.lineWidth = 2; g.strokeStyle = `rgba(255,255,255,${0.35 + 0.65 * glow})`;
  if (glow > 0.01) { g.shadowColor = "rgba(255,255,255,0.6)"; g.shadowBlur = 22 * glow; }
  g.stroke(); g.restore();
  // waveform (real peaks of the sound), played part bright
  g.save(); g.beginPath(); g.roundRect(x, y, w, CH, 14); g.clip();
  const n = c.peaks.length, bw = (w - 20) / Math.max(1, n), mid = y + CH / 2 + 10, amp = CH * 0.34;
  for (let i = 0; i < n; i++) {
    const bx = x + 10 + i * bw, h = Math.max(2, c.peaks[i] * amp);
    const played = bx < PX;
    g.fillStyle = played && (playing || done) ? WHITE : "rgba(255,255,255,0.38)";
    g.fillRect(bx, mid - h, Math.max(1.5, bw * 0.62), h * 2);
  }
  // name tag inside the clip
  g.font = `500 22px ${BODY}`;
  const label = c.e.label;
  if (w > 90) txt(label, x + 12, y + 18, 22, playing ? WHITE : "#b5b5b5", BODY, 500, "left");
  g.restore();
}

function playhead(t) {
  const lv = M.level[frame(t)];
  g.save();
  g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 10 + 26 * lv;
  g.fillStyle = WHITE; g.fillRect(PX - 1.5, 770, 3, 470);
  g.beginPath(); g.moveTo(PX - 14, 752); g.lineTo(PX + 14, 752); g.lineTo(PX + 14, 768); g.lineTo(PX, 782); g.lineTo(PX - 14, 768); g.closePath(); g.fill();
  g.restore();
}

// now-playing line under the timeline
function nowPlaying(t) {
  const cur = CLIPS.filter((c) => t >= c.e.start - 0.05 && t <= c.e.start + Math.max(c.len, 0.6)).sort((a, b) => b.e.start - a.e.start)[0];
  for (const c of CLIPS) {
    const t0 = c.e.start - 0.05, t1 = c.e.start + Math.max(c.len, 0.6);
    const a = sine((t - t0) / 0.12) * sine((t1 - t) / 0.18) * (c === cur ? 1 : 0);
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a;
    txt(c.e.label, W / 2, 1335, 50, WHITE, BODY, 400);
    txt(`${c.e.secs.toFixed(1)} s  ·  WAV 48k / 24-bit`, W / 2, 1395, 26, GREY, BODY, 400);
    g.restore();
  }
}

function renderAt(t) {
  if (!TL) return;
  g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  title(t);
  ruler(t);
  for (const c of CLIPS) clip(c, t);
  // soft fade at both screen edges so clips glide in and out
  for (const [x0, x1] of [[0, 150], [W, W - 150]]) {
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 740, 150, 520);
  }
  playhead(t);
  if (t < TL.outro + 2.3) nowPlaying(t);
  // end: call to action takes the now-playing slot
  const cta = TL.events.find((e) => e.viz === "cta");
  if (cta && t > cta.hit - 0.2) {
    const a = sine((t - cta.hit + 0.2) / 0.4);
    g.save(); g.globalAlpha = a; txt(TL.cta, W / 2, 1350, 52, WHITE, BODY, 400);
    g.fillStyle = WHITE; const k = sine((t - cta.hit) / 0.5); g.fillRect(W / 2 - 120 * k, 1392, 240 * k, 2.5); g.restore();
  }
  // watermark
  txt("@ideabro.studio", W / 2, 1560, 30, "rgba(255,255,255,0.45)", BODY, 400, "center", 1);
  const end = sine((TL.dur - t) / 0.5);
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

window.init = (tl, m, p) => { TL = tl; M = m; P = p; prepare(); };
window.renderAt = renderAt;
window.stageReady = document.fonts.load(`400 40px Bebas`).then(() => document.fonts.load(`400 40px InterV`)).then(() => document.fonts.ready);
