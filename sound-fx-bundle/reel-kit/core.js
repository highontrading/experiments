// Shared timeline-layout reel core: solid black, condensed title, a scene stage, a clip timeline of the real sounds
// crossing a white playhead, now-playing line and @ideabro.studio watermark. A reel adds scenes.js defining
// window.SC = { sceneKey: (t) => draw }. render.js injects TL (timeline), M (meters), P (peaks by sound id).
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 792;
const STAGE = 0.86;
const PX = 540, SPEED = 300, LANES = [1128, 1240], CH = 92;
const WHITE = "#ffffff", GREY = "#8c8c8c", DIM = "#2b2b2b";
const HEAD = "Bebas, sans-serif", BODY = "InterV, sans-serif";
let TL = null, M = null, P = null, CLIPS = [], EV = {};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const eOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const eIn = (u) => Math.pow(clamp(u), 2.4);
const back = (u, s = 1.6) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const pop = (u, d = 0.14) => (u < 0 ? 0 : (u < d ? Math.sin(Math.PI * u / d) : 0));
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);
const E = (k) => EV[k];
const U = (k, t) => t - EV[k].hit;
const steps = (k, t) => EV[k].onsets.filter((o) => o <= t).length;

function txt(s, x, y, size, color, font = BODY, weight = 400, align = "center", spacing = 0) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
function measure(s, size, font = BODY, weight = 400, spacing = 0) {
  g.font = `${weight} ${size}px ${font}`; g.letterSpacing = `${spacing}px`; const w = g.measureText(s).width; g.letterSpacing = "0px"; return w;
}
function fit(s, maxW, size, font = HEAD) { g.font = `400 ${size}px ${font}`; const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size; }
function box(x, y, w, h, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, h / 2, w / 2)));
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function circle(x, y, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function line(x0, y0, x1, y1, w = 3, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round";
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
function star4(x, y, r, a = 1) {
  if (a <= 0.002) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = 16; g.translate(x, y);
  g.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.2 : r, an = (j / 8) * Math.PI * 2; j ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  g.closePath(); g.fill(); g.restore();
}

// ---------------------------------------------------------------- end card shared by the reels
function endCard(t, logoKey, ctaKey) {
  const ul = U(logoKey, t);
  if (ul >= 0) {
    const a = sine((ul - 0.1) / 0.5);
    g.save(); g.globalAlpha *= a; g.shadowColor = "rgba(255,255,255,0.7)"; g.shadowBlur = 30 * Math.exp(-Math.max(0, ul - 0.25) / 0.6);
    txt("SOUND FX", CX + 12, CY - 20, 120, WHITE, BODY, 500, "center", 24); g.restore();
    if (ul > 0.2) circle(CX, CY - 20, 40 + eOut((ul - 0.2) / 1.2) * 250, 2, 0, 2.5 * (1 - clamp((ul - 0.2) / 1.2)));
    [[-300, -110], [310, -90], [0, -160]].forEach(([dx, dy], i) => {
      const u = ul - 0.3 - i * 0.09; if (u < 0) return;
      star4(CX + dx, CY - 20 + dy, 20, Math.sin(Math.PI * clamp(u / 0.6)));
    });
    g.save(); g.globalAlpha *= a; txt("premium sound effects for your edits", CX, CY + 80, 34, GREY, BODY, 500); g.restore();
  }
  const uc = U(ctaKey, t);
  if (uc >= 0) { g.save(); g.globalAlpha *= sine(uc / 0.4); box(CX, CY + 210, 360, 96, 48, 1, 1); txt(TL.cta, CX, CY + 212, 40, "#000", BODY, 600); g.restore(); }
}

// ---------------------------------------------------------------- title, timeline, labels
function title(t) {
  txt("SOUND EFFECTS", W / 2, 345, 150, WHITE, HEAD, 400, "center", 4);
  const sw = TL.switch_at ?? TL.dur;
  for (const [s, a] of [[TL.line2, 1 - sine((t - sw) / 0.35)], [`${TL.total_sounds} SOUNDS · ${TL.total_packs} PACKS`, sine((t - sw) / 0.35)]]) {
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a; txt(s, W / 2, 470 + (1 - a) * 14, fit(s, 940, 112), GREY, HEAD, 400, "center", 3); g.restore();
  }
}

function prepare() {
  for (const e of TL.events) EV[e.key] = e;
  const ends = [-1e9, -1e9];
  CLIPS = TL.events.slice().sort((a, b) => a.start - b.start).map((e) => {
    const len = Math.max(0.24, Math.min(e.len, 2.4)), w = len * SPEED;
    let lane = [0, 1].find((l) => ends[l] < e.start - 0.06);
    if (lane === undefined) lane = ends[0] < ends[1] ? 0 : 1;
    ends[lane] = e.start + len;
    const pk = P[e.sound] || [];
    return { e, lane, len, w, peaks: pk.slice(0, Math.max(4, Math.round(pk.length * Math.min(1, len / e.secs)))) };
  });
}

function timeline(t) {
  const y = 1062;
  g.fillStyle = DIM; g.fillRect(0, y + 20, W, 1.5);
  for (let k = Math.floor((t - PX / SPEED) * 4) / 4; k < t + (W - PX) / SPEED + 0.25; k += 0.25) {
    const x = PX + (k - t) * SPEED, major = Math.abs(k - Math.round(k)) < 1e-6;
    g.fillStyle = major ? "#5a5a5a" : "#333333"; g.fillRect(x - 1, y + (major ? 0 : 9), 2, major ? 20 : 11);
    if (major && k >= 0) txt(`${Math.round(k)}s`, x + 8, y - 9, 21, "#5a5a5a", BODY, 400, "left");
  }
  for (const yy of LANES) { g.fillStyle = "#101010"; g.fillRect(0, yy - CH / 2 - 5, W, CH + 10); }
  for (const c of CLIPS) {
    const x = PX + (c.e.start - t) * SPEED, yy = LANES[c.lane] - CH / 2, w = c.w;
    if (x > W + 20 || x + w < -20) continue;
    const playing = t >= c.e.start && t <= c.e.start + c.len, done = t > c.e.start + c.len;
    const glow = playing ? 1 : (done ? Math.exp(-(t - c.e.start - c.len) / 0.25) : 0);
    g.save(); g.beginPath(); g.roundRect(x, yy, w, CH, 14);
    g.fillStyle = `rgba(255,255,255,${0.07 + 0.1 * glow})`; g.fill();
    g.lineWidth = 2; g.strokeStyle = `rgba(255,255,255,${0.35 + 0.65 * glow})`;
    if (glow > 0.01) { g.shadowColor = "rgba(255,255,255,0.6)"; g.shadowBlur = 22 * glow; }
    g.stroke(); g.restore();
    g.save(); g.beginPath(); g.roundRect(x, yy, w, CH, 14); g.clip();
    const n = c.peaks.length, bw = (w - 20) / Math.max(1, n), mid = yy + CH / 2 + 10, amp = CH * 0.32;
    for (let i = 0; i < n; i++) {
      const bx = x + 10 + i * bw, h = Math.max(2, c.peaks[i] * amp);
      g.fillStyle = bx < PX && (playing || done) ? WHITE : "rgba(255,255,255,0.38)";
      g.fillRect(bx, mid - h, Math.max(1.5, bw * 0.62), h * 2);
    }
    if (w > 90) txt(c.e.label, x + 12, yy + 17, 21, playing ? WHITE : "#b5b5b5", BODY, 500, "left");
    g.restore();
  }
  for (const [x0, x1] of [[0, 150], [W, W - 150]]) {
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 1040, 150, 260);
  }
  const lv = M.level[frame(t)];
  g.save(); g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 10 + 26 * lv; g.fillStyle = WHITE;
  g.fillRect(PX - 1.5, 1072, 3, 224);
  g.beginPath(); g.moveTo(PX - 13, 1054); g.lineTo(PX + 13, 1054); g.lineTo(PX + 13, 1069); g.lineTo(PX, 1082); g.lineTo(PX - 13, 1069); g.closePath(); g.fill();
  g.restore();
}

function nowPlaying(t) {
  const live = CLIPS.filter((c) => t >= c.e.start - 0.04 && t <= c.e.start + Math.max(c.len, 0.5)).sort((a, b) => b.e.start - a.e.start)[0];
  if (!live || live.e.hide_label) return;
  const t0 = live.e.start - 0.04, t1 = live.e.start + Math.max(live.len, 0.5);
  const a = sine((t - t0) / 0.1) * sine((t1 - t) / 0.15);
  g.save(); g.globalAlpha = a;
  txt(live.e.label, W / 2, 1365, 46, WHITE, BODY, 500);
  txt(`${live.e.secs.toFixed(1)} s  ·  ${live.e.pack_title}`, W / 2, 1418, 25, GREY, BODY, 400);
  g.restore();
}

function renderAt(t) {
  if (!TL) return;
  g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  title(t);
  for (const sc of TL.scenes) {
    const a = (sc.t0 === 0 ? 1 : sine((t - sc.t0) / 0.3)) * (sc.t1 >= TL.dur ? 1 : sine((sc.t1 - t) / 0.3));
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a; g.translate(CX, CY); g.scale(STAGE, STAGE); g.translate(-CX, -CY);
    g.beginPath(); g.rect(-W, CY - 257 / STAGE, 3 * W, 505 / STAGE); g.clip();   // screen band 535-1040: never on title or timeline
    window.SC[sc.key](t); g.restore();
  }
  timeline(t);
  nowPlaying(t);
  txt("@ideabro.studio", W / 2, 1560, 30, "rgba(255,255,255,0.45)", BODY, 400, "center", 1);
  const end = sine((TL.dur - t) / 0.5);
  if (end < 1) { g.globalAlpha = 1 - end; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

window.init = (tl, m, p) => { TL = tl; M = m; P = p; prepare(); };
window.renderAt = renderAt;
window.stageReady = document.fonts.load(`400 40px Bebas`).then(() => document.fonts.load(`500 40px InterV`)).then(() => document.fonts.ready);
