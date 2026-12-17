// SIX DOTS: a 60 s impact film for Mathoshree Ambubai Residential School for Blind Girls.
// 1080x1920, every frame drawn by renderAt(t). Timings come from build/timeline.js (the VO).
(function () {
const { clamp, lerp, win, ss, outCubic, outQuint, inCubic, inOut, outBack, spring, rnd, C, F, IMG } = K;
const W = 1080, H = 1920;
const cv = document.getElementById("cv"), c = cv.getContext("2d");
const buf = document.createElement("canvas"); buf.width = W; buf.height = H;
const bc = buf.getContext("2d");

const V = (l) => TL.vo[l].t;
// Real footage from the school's "braille library opening program" video (19 Dec 2024): clip, film time it starts.
const USES = [
  { name: "whole_school", at: 27.25 },
  { name: "library_sign", at: 30.45, until: 33.7 },
  { name: "shelves", at: 33.6 },
  { name: "fingertips", at: 35.7 },
  { name: "singing", at: 46.0 },
];
const vid = (name, t, still) => K.vidAt(USES, name, t) || IMG[still];
const Wd = (l, i) => TL.words[l][Math.min(i, TL.words[l].length - 1)][1];
const Ws = (l, idx) => idx.map((i) => Wd(l, i));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Braille that rises dot by dot (cell by cell), and can sink back into the paper.
function braille(c, t, lay, o) {
  const r = o.r, st = o.stagger ?? 0.07;
  let cellIndex = 0, lastKey = "";
  for (const d of lay.dots) {
    const key = d.line + ":" + d.cell;
    if (key !== lastKey) { cellIndex++; lastKey = key; }
    if (!d.on) continue;
    const at = o.t0 + (cellIndex - 1) * st + (d.n - 1) * 0.022;
    let h = spring(t, at, 0.75, 5, 8);
    if (o.sink != null) h *= 1 - ss(o.sink + (cellIndex - 1) * 0.012, o.sink + 0.35 + (cellIndex - 1) * 0.012, t);
    dot(c, d.x, d.y, r, h, o.way || "paper");
  }
  if (o.labels) {
    const a = ss(o.labels, o.labels + 0.6, t) * (o.sink != null ? 1 - ss(o.sink, o.sink + 0.3, t) : 1);
    if (a > 0) {
      const seen = new Set();
      for (const d of lay.dots) {
        const key = d.line + ":" + d.cell;
        if (seen.has(key) || d.ch === " ") continue; seen.add(key);
        K.label(c, d.ch, d.cx, d.cy0 + lay.cellW * 0.95 + 46, { font: F.sans(24, 600), color: C.muted, alpha: a * 0.8 });
      }
    }
  }
}
const dot = K.dot;

// ------------------------------------------------------------------ S1 --
// Close your eyes. / Now, find a book you can read.
const s1a = K.brailleLayout(["close", "your", "eyes"], 540, 690, 64);
const s1b = K.brailleLayout(["find", "a", "book"], 540, 690, 64);
function S1(c, t) {
  K.bgPaper(c, W, H);
  const z = 1 + 0.02 * (t / 5) + 0.55 * inCubic(win(4.9, 5.9, t));
  c.save(); c.translate(540, 760); c.scale(z, z); c.translate(-540, -760);
  // faint positions of every dot so the cell grid reads before anything rises
  braille(c, t, s1a, { r: 23, t0: -0.35, stagger: 0.08, sink: 2.45, labels: 1.0 });
  braille(c, t, s1b, { r: 23, t0: 2.95, stagger: 0.07, labels: 3.6 });
  c.restore();
  const fo = 1 - ss(4.9, 5.6, t);
  K.textBlock(c, t, { lines: ["Close your eyes."], x: 540, y: 1300, size: 124, times: Ws("l01", [0, 1, 2]), out: [2.45, 2.85] });
  K.textBlock(c, t, { lines: ["Now, find a book", "you can *read.*"], x: 540, y: 1270, size: 112, lh: 124,
    times: Ws("l02", range(0, 6)), alpha: fo });
}

// ------------------------------------------------------------------ S2 --
// For a blind girl, the world is full of books she cannot read.
let pageCv = null;
function makePage() {
  const pw = 740, ph = 900;
  pageCv = document.createElement("canvas"); pageCv.width = pw; pageCv.height = ph;
  const g = pageCv.getContext("2d");
  g.fillStyle = "#FFFEFB"; g.fillRect(0, 0, pw, ph);
  K.paper(g, pw, ph, 0.25);
  g.fillStyle = "#2B2B2B"; g.textAlign = "center"; g.font = F.sans(16, 600); g.letterSpacing = "4px";
  g.fillText("CHAPTER ONE", pw / 2, 96); g.letterSpacing = "0px";
  g.font = F.serifI(40); g.fillText("Down the Rabbit-Hole", pw / 2, 150);
  const body = "lice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, \u201cand what is the use of a book,\u201d thought Alice, \u201cwithout pictures or conversations?\u201d So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her. There was nothing so very remarkable in that; nor did Alice think it so very much out of the way to hear the Rabbit say to itself, \u201cOh dear! Oh dear! I shall be late!\u201d";
  g.font = F.serif(118); g.textAlign = "left"; g.fillText("A", 64, 300);
  g.font = "400 27px DMSerif"; g.fillStyle = "#333";
  const lines = [];
  let line = "", first = true;
  for (const w of body.split(" ")) {
    const maxW = lines.length < 3 ? pw - 128 - 82 : pw - 128;
    const test = line ? line + " " + w : w;
    if (line && g.measureText(test).width > maxW) { lines.push(line); line = w; } else line = test;
  }
  lines.push(line);
  lines.forEach((l, i) => g.fillText(l, i < 3 ? 64 + 82 : 64, 222 + i * 42));
  g.font = F.sans(16, 500); g.fillStyle = "#888"; g.textAlign = "center"; g.fillText("1", pw / 2, ph - 50);
}
function S2(c, t) {
  if (!pageCv) makePage();
  K.bgPaper(c, W, H);
  const e = outCubic(win(5.2, 6.2, t)), drift = (t - 5.2) * 6;
  const blur = ss(6.4, 9.0, t) * 20;
  c.save();
  c.translate(540, 1210 + drift); c.rotate(-2.2 * Math.PI / 180); c.scale(1.05 - 0.05 * e, 1.05 - 0.05 * e);
  c.shadowColor = "rgba(11,37,69,0.22)"; c.shadowBlur = 60; c.shadowOffsetY = 26;
  c.fillStyle = "#fff"; c.fillRect(-370, -450, 740, 900); c.shadowColor = "transparent";
  c.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
  c.globalAlpha = 1 - 0.35 * ss(7, 9.5, t);
  c.drawImage(pageCv, -370, -450);
  c.restore();
  K.textBlock(c, t, { lines: ["For a blind girl,", "the world is full of books", "she *cannot read.*"], x: 540, y: 330, size: 84, lh: 100,
    times: Ws("l03", range(0, 12)) });
}

// ------------------------------------------------------------------ S3 --
// 2007. Their school closed without warning. One man refused to let their learning end.
const S3dots = Array.from({ length: 11 }, (_, i) => ({ x: 540 + (i - 5) * 80, y: 1010 }));
const LIT = 5;
function S3(c, t) {
  K.bgFlat(c, W, H, "#0B2545", "#071a33", 0.1);
  // soft light from above
  const g = c.createRadialGradient(540, 700, 0, 540, 700, 900);
  g.addColorStop(0, "rgba(93,180,238,0.16)"); g.addColorStop(1, "rgba(93,180,238,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // "2007", digit by digit
  const outA = 1 - ss(15.0, 15.45, t);
  if (outA > 0) {
    c.save(); c.font = F.serif(380); c.textBaseline = "alphabetic";
    const s = "2007", ws = [...s].map((d) => c.measureText(d).width), tw = ws.reduce((a, b) => a + b, 0);
    let x = 540 - tw / 2;
    [...s].forEach((d, i) => {
      const p = spring(t, V("l04") + 0.02 + i * 0.09, 0.9, 5, 7);
      c.globalAlpha = clamp(p) * outA; c.fillStyle = C.sky2;
      c.fillText(d, x, 860 + (1 - p) * 120);
      x += ws[i];
    });
    c.restore();
  }
  // eleven warm dots: the girls. They go dark when the school closes; one light comes back.
  const tClose = Wd("l04", 5);
  S3dots.forEach((d, i) => {
    const on = ss(10.9 + i * 0.05, 11.4 + i * 0.05, t);
    const order = Math.abs(i - LIT);
    const dim = ss(tClose + (5 - order) * 0.08, tClose + 0.4 + (5 - order) * 0.08, t);
    const fade = i === LIT ? 0 : ss(17.6, 18.1, t);
    K.ink(c, d.x, d.y, 15, C.mari, on * (1 - dim) * (1 - fade), 22);
    K.ink(c, d.x, d.y, 15, "#25406a", on * dim * (1 - fade) * (i === LIT ? 1 - ss(V("l05"), V("l05") + 0.4, t) : 1));
  });
  // the one that relights
  const re = ss(V("l05"), V("l05") + 0.5, t);
  if (re > 0) {
    const d = S3dots[LIT];
    for (const at of [V("l05") + 0.05, V("l05") + 0.9, V("l05") + 1.75]) {
      const q = win(at, at + 1.6, t);
      if (q > 0 && q < 1) {
        c.save(); c.globalAlpha = (1 - q) * 0.6; c.strokeStyle = C.sky2; c.lineWidth = 3;
        c.beginPath(); c.arc(d.x, d.y, 18 + outCubic(q) * 120, 0, Math.PI * 2); c.stroke(); c.restore();
      }
    }
    K.ink(c, d.x, d.y, 15 + 6 * re, "#EAF6FF", re, 40 * re);
  }
  K.textBlock(c, t, { lines: ["Their school in Kalaburagi", "closed *without warning.*"], x: 540, y: 1185, size: 72, lh: 86,
    color: "#fff", accent: C.sky2, times: Ws("l04", range(2, 8)), out: [15.0, 15.4] });
  K.textBlock(c, t, { lines: ["One man refused", "to let their *learning end.*"], x: 540, y: 1185, size: 72, lh: 86,
    color: "#fff", accent: C.sky2, times: Ws("l05", range(0, 7)), out: [17.7, 18.1] });
  const la = ss(16.6, 17.1, t) * (1 - ss(17.7, 18.1, t));
  K.label(c, "MR. DATTU AGARWAL STEPPED FORWARD", 540, 1400, { font: F.sans(25, 700), color: C.sky2, tracking: 3, alpha: la });
  K.label(c, "A new school opened in June 2007.", 540, 1448, { font: F.sans(28, 500), color: "#fff", alpha: la * 0.75 });
}

// ------------------------------------------------------------------ S4 --
// It began again in a single room. One teacher. One student.
const ROOM = [
  [[250, 440], [830, 440], [830, 980], [250, 980], [250, 440]],          // front frame
  [[340, 520], [740, 520], [740, 860], [340, 860], [340, 520]],          // back wall
  [[250, 440], [340, 520]], [[830, 440], [740, 520]], [[830, 980], [740, 860]], [[250, 980], [340, 860]],
  [[385, 580], [515, 580], [515, 700], [385, 700], [385, 580]], [[450, 580], [450, 700]], [[385, 640], [515, 640]], // window
  [[600, 650], [690, 650], [690, 860]], [[600, 650], [600, 860]],      // door
  [[540, 520], [540, 556]],                                              // lamp cord
];
const roomLen = ROOM.map((pl) => pl.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pl[i][0], p[1] - pl[i][1]), 0));
const ROOM_TOTAL = roomLen.reduce((a, b) => a + b, 0);
function drawRoom(c, p, alpha) {
  if (alpha <= 0) return;
  c.save(); c.globalAlpha = alpha; c.strokeStyle = C.blue; c.lineWidth = 5; c.lineCap = c.lineJoin = "round";
  let budget = p * ROOM_TOTAL;
  ROOM.forEach((pl, k) => {
    if (budget <= 0) return;
    c.beginPath(); c.moveTo(pl[0][0], pl[0][1]);
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1], b = pl[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (budget >= L) { c.lineTo(b[0], b[1]); budget -= L; }
      else { const u = budget / L; c.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); budget = 0; break; }
    }
    c.stroke();
  });
  // lamp shade + door knob, once the lines are in
  const q = ss(0.85, 1, p);
  if (q > 0) {
    c.globalAlpha = alpha * q;
    c.beginPath(); c.arc(540, 572, 18, Math.PI, 0); c.closePath(); c.stroke();
    c.fillStyle = C.blue; c.beginPath(); c.arc(678, 760, 5, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function S4(c, t) {
  K.bgPaper(c, W, H);
  const out = 1 - ss(24.7, 25.15, t);
  drawRoom(c, inOut(win(18.75, 20.6, t)), out);
  const tT = Wd("l06", 7), tS = Wd("l06", 9);
  // the teacher and the first student, as raised dots on the floor
  dot(c, 470, 905, 34, spring(t, tT, 0.8) * out, "ink");
  // the student dot travels to the centre where S5 picks it up
  const mv = inOut(win(24.75, 25.25, t));
  const sx = lerp(612, 540, mv), sy = lerp(915, 720, mv), sr = lerp(24, 19, mv);
  dot(c, sx, sy, sr, spring(t, tS, 0.8), "mari");
  c.save();
  const la = ss(tT + 0.1, tT + 0.5, t) * out, lb = ss(tS + 0.1, tS + 0.5, t) * out;
  c.globalAlpha = la; K.label(c, "1 teacher", 250, 1080, { font: F.hand(54), color: C.navy, align: "center", alpha: la });
  K.arrow(c, 300, 1035, 440, 935, win(tT + 0.15, tT + 0.6, t), C.navy, 3.5, -0.25);
  c.globalAlpha = lb; K.label(c, "1 student", 835, 1080, { font: F.hand(54), color: C.navy, align: "center", alpha: lb });
  K.arrow(c, 790, 1035, 640, 935, win(tS + 0.15, tS + 0.6, t), C.navy, 3.5, 0.25);
  c.restore();
  K.textBlock(c, t, { lines: ["It began again", "in a *single room.*"], x: 540, y: 1270, size: 104, lh: 112,
    times: Ws("l06", range(0, 6)), out: [24.7, 25.1] });
  const na = ss(tS + 0.4, tS + 0.9, t) * out;
  K.label(c, "Anuradha, the school\u2019s very first student,", 540, 1490, { font: F.sans(29, 500), color: C.muted, alpha: na });
  K.label(c, "joined on 16 July 2007.", 540, 1532, { font: F.sans(29, 500), color: C.muted, alpha: na });
}

// ------------------------------------------------------------------ S5 --
// Today, more than seventy-five girls call Ambubai School home.
const GRID = [];
for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) GRID.push({ x: 540 + (k - 7) * 62, y: 720 + (r - 2) * 62, first: r === 2 && k === 7 });
function S5(c, t) {
  K.bgPaper(c, W, H);
  const t0 = 25.3, reveal = 27.35;
  const fadeDots = ss(reveal + 0.3, reveal + 0.9, t);
  // the count
  const ca = ss(t0, t0 + 0.3, t) * (1 - ss(reveal - 0.1, reveal + 0.35, t));
  if (ca > 0) {
    const n = Math.round(lerp(1, 75, outCubic(win(t0 + 0.1, Wd("l07", 3) + 0.25, t))));
    K.label(c, "TODAY", 540, 285, { font: F.sans(26, 700), color: C.muted, tracking: 6, alpha: ca });
    K.label(c, n + "+", 540, 520, { font: F.serif(230), color: C.blue, alpha: ca });
  }
  // one dot becomes seventy-five
  if (fadeDots < 1) {
    GRID.forEach((g, i) => {
      const d = Math.hypot(g.x - 540, g.y - 720) / 470;
      const p = g.first ? 1 : spring(t, t0 + 0.1 + d * 0.9, 0.7, 5, 7);
      if (p <= 0) return;
      const x = lerp(540, g.x, clamp(p, 0, 1.15)), y = lerp(720, g.y, clamp(p, 0, 1.15));
      dot(c, x, y, 19, (g.first ? 1 : clamp(p * 1.3)) * (1 - fadeDots), g.first ? "mari" : "ink");
    });
  }
  // the whole school appears through a growing halftone
  const hp = win(reveal, reveal + 1.0, t);
  if (hp > 0) {
    const sc = 1.02;
    c.save();
    if (hp < 1) {
      c.beginPath();
      for (let y = 414; y < 1030; y += 40) for (let x = 80; x < 1000; x += 40) {
        const d = Math.hypot(x - 540, y - 720) / 560;
        const r = 30 * outCubic(clamp(hp * 1.8 - d * 0.8));
        if (r > 0.4) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
      }
      c.clip();
    }
    const ws = vid("whole_school", t, "whole_school");
    K.photo(c, ws, 540, 720, 920, 612, { border: 0, radius: 30, zoom: sc, fy: 0.5, shadowBlur: hp >= 1 ? 50 : 0 });
    c.restore();
    if (hp >= 1) K.photo(c, ws, 540, 720, 920, 612, { radius: 30, zoom: sc, fy: 0.5 });
  }
  // a few moments from school life
  const cards = [
    { k: "yoga", x: 190, y: 380, rot: -7, s: 280, at: 28.35, from: [-400, -60], fx: 0.5, fy: 0.45 },
    { k: "crafts", x: 895, y: 400, rot: 6, s: 280, at: 28.55, from: [400, -60], fx: 0.5, fy: 0.5 },
    { k: "skipping", x: 200, y: 985, rot: 5, s: 236, at: 28.8, from: [-380, 120], fx: 0.5, fy: 0.42 },
  ];
  for (const k of cards) {
    const p = spring(t, k.at, 0.9, 5, 7);
    if (p <= 0) continue;
    const drift = (t - k.at) * 6;
    K.photo(c, IMG[k.k], k.x + k.from[0] * (1 - p), k.y + k.from[1] * (1 - p) - drift, k.s, k.s,
      { rot: k.rot * (1.6 - 0.6 * p), border: 10, radius: 18, fx: k.fx, fy: k.fy, alpha: clamp(p * 2), shadowBlur: 36 });
  }
  K.textBlock(c, t, { lines: ["girls call Ambubai", "School *home.*"], x: 540, y: 1225, size: 100, lh: 110,
    times: Ws("l07", [4, 5, 6, 8, 9]) });
  const la = ss(28.9, 29.4, t);
  K.label(c, "Free education, meals, care and a safe home", 540, 1440, { font: F.sans(29, 500), color: C.muted, alpha: la });
  K.label(c, "for visually impaired girls aged 6 to 18.", 540, 1482, { font: F.sans(29, 500), color: C.muted, alpha: la });
}

// ------------------------------------------------------------------ S6 --
// And now, they have a library of their own. A Braille library.
const s6br = K.brailleLayout(["braille library"], 540, 488, 21);
function S6(c, t) {
  K.bgSky(c, W, H);
  const t9 = V("l09");
  K.textBlock(c, t, { lines: ["And now,", "a library of *their own.*"], x: 540, y: 330, size: 96, lh: 106,
    times: Ws("l08", [0, 1, 4, 5, 6, 7, 8]), out: [t9 - 0.35, t9 + 0.05] });
  K.textBlock(c, t, { lines: ["A *Braille Library.*"], x: 540, y: 400, size: 118, times: Ws("l09", [0, 1, 2]) });
  braille(c, t, s6br, { r: 7.8, t0: t9 + 0.25, stagger: 0.045, way: "sky" });
  K.label(c, "OPENED 19 DECEMBER 2024", 540, 584, { font: F.sans(24, 700), color: C.blue, tracking: 4, alpha: ss(t9 + 0.7, t9 + 1.1, t) });
  const p1 = spring(t, 30.55, 1.0, 5, 6.5), p2 = spring(t, 31.25, 1.0, 5, 6.5);
  const zoom = 1 + 0.06 * win(30.5, 36.3, t);
  const lib = t < t9 - 0.05 ? vid("library_sign", t, "girls_books") : vid("shelves", t, "girls_books");
  if (p1 > 0) K.photo(c, lib, 520 - (1 - p1) * 900, 905, 860, 484,
    { rot: -3 - (1 - p1) * 6, zoom: t < t9 - 0.05 ? 1.0 : 1.04, fy: 0.45, alpha: clamp(p1 * 2) });
  if (p2 > 0) K.photo(c, IMG.braille_pages, 700 + (1 - p2) * 700, 1335, 540, 600,
    { rot: 4 + (1 - p2) * 8, zoom: zoom * 1.05, fx: 0.55, fy: 0.42, alpha: clamp(p2 * 2) });
  const na = ss(t9 + 0.6, t9 + 1.1, t);
  if (na > 0) {
    c.save(); c.globalAlpha = na;
    K.label(c, "every page,", 235, 1560, { font: F.hand(56), color: C.navy, alpha: na });
    K.label(c, "read by touch", 235, 1616, { font: F.hand(56), color: C.navy, alpha: na });
    K.arrow(c, 330, 1500, 425, 1400, win(t9 + 0.7, t9 + 1.2, t), C.navy, 3.5, -0.3);
    c.restore();
  }
}

// ----------------------------------------------------------------- S7a --
// Here, every book is read with the fingertips.
function S7a(c, t) {
  K.bgPaper(c, W, H);
  const u = inOut(win(36.0, 40.6, t));
  const zoom = 1.05 + 0.22 * u;
  K.photo(c, vid("fingertips", t, "braille_reader"), 540, 790, 920, 1060, { zoom, fx: 0.58, fy: 0.95, rot: -0.6, radius: 30 });
  K.textBlock(c, t, { lines: ["Here, every book is read", "with the *fingertips.*"], x: 540, y: 1500, size: 82, lh: 96,
    times: Ws("l10", range(0, 7)) });
}

// ----------------------------------------------------------------- S7b --
// Six dots. Sixty-three patterns. A whole world, in their hands.
const P = 150, HERO = { x: 465, y: 610 };          // dot 1 of the hero cell
const FIELD_LINES = [
  "every girl deserves a library of her own",
  "ambubai school for blind girls kalaburagi",
  "read with your fingertips and dream out loud",
  "six dots can open every door in the world",
  "a whole world in their hands and their hearts",  // hero line: the w of "world"
  "a book is a friend that never leaves you",
  "learn and earn and lead with courage",
  "she reads she writes she sings she leads",
  "every dot is a word every word is a door",
];
const HERO_LINE = 4, HERO_IDX = "a whole ".length;
const field = [];
FIELD_LINES.forEach((s, li) => {
  for (let rep = -5; rep <= 5; rep++) {
    const line = FIELD_LINES[(li + rep * 3 + 90) % FIELD_LINES.length];
    const y0 = HERO.y + (rep * FIELD_LINES.length + li - HERO_LINE) * 4 * P;
    const shift = (rep * 7 + li * 3) % 5;
    const x0 = HERO.x - (HERO_IDX + (rep === 0 && li === HERO_LINE ? 0 : shift)) * 2.4 * P;
    const cells = K.brailleCells(line);
    cells.forEach((cell, ci) => {
      const hero = rep === 0 && li === HERO_LINE && ci === HERO_IDX;
      for (const n of cell.dots) {
        const [dx, dy] = K.dotXY(n);
        field.push({ x: x0 + ci * 2.4 * P + dx * P, y: y0 + dy * P, hero });
      }
    });
  }
});
const heroCell = [1, 2, 3, 4, 5, 6].map((n) => { const [dx, dy] = K.dotXY(n); return { n, x: HERO.x + dx * P, y: HERO.y + dy * P }; });
function patternAt(k) { return [1, 2, 3, 4, 5, 6].filter((n) => (k >> (n - 1)) & 1); }
function S7b(c, t) {
  K.bgPaper(c, W, H, 0.5);
  const t11 = V("l11"), t63 = Wd("l11", 2), tWorld = Wd("l11", 4);
  const zs = inOut(win(tWorld - 0.25, tWorld + 1.85, t));
  const s = lerp(1, 0.2, zs);
  const sink = ss(45.55, 46.1, t);
  c.save(); c.translate(540, 760); c.scale(s, s); c.translate(-540, -760);
  // empty dot positions of the hero cell (guides)
  const ga = (1 - ss(41.6, 42.0, t)) * ss(40.0, 40.4, t);
  if (ga > 0) {
    c.save(); c.globalAlpha = ga * 0.5; c.strokeStyle = "#B8C4D4"; c.lineWidth = 2; c.setLineDash([6, 8]);
    for (const d of heroCell) { c.beginPath(); c.arc(d.x, d.y, 54, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  }
  // the field of braille around the hero cell rises outward as we pull back
  if (zs > 0) {
    const vw = 540 / s + 100, vh = 960 / s + 100;
    for (const d of field) {
      if (d.hero) continue;
      if (Math.abs(d.x - 540) > vw || Math.abs(d.y - 760) > vh) continue;
      const dist = Math.hypot(d.x - 540, d.y - 760);
      const h = spring(t, tWorld - 0.1 + dist / 3600, 0.8, 5, 7) * (1 - sink);
      dot(c, d.x, d.y, 54, h, "paper");
    }
  }
  // the hero cell: six dots, then every pattern, then the w of "world"
  let on;
  if (t < t63 - 0.05) on = [1, 2, 3, 4, 5, 6];
  else if (t < tWorld - 0.3) on = patternAt(Math.max(1, Math.round(lerp(1, 63, inOut(win(t63 - 0.05, tWorld - 0.35, t))))));
  else on = [2, 4, 5, 6];
  heroCell.forEach((d, i) => {
    let h;
    if (t < t63 - 0.05) h = spring(t, t11 + 0.05 + i * 0.1, 0.7, 5, 8);
    else h = on.includes(d.n) ? 1 : 0;
    dot(c, d.x, d.y, 54, h * (1 - sink), "ink");
  });
  c.restore();
  // dot numbers
  const na = ss(40.6, 41.0, t) * (1 - ss(41.6, 41.9, t));
  if (na > 0) heroCell.forEach((d) => K.label(c, String(d.n), d.n <= 3 ? d.x - 100 : d.x + 100, d.y + 11,
    { font: F.sans(32, 600), color: C.muted, alpha: na * ss(t11 + 0.05 + (d.n - 1) * 0.1, t11 + 0.35 + (d.n - 1) * 0.1, t) }));
  K.textBlock(c, t, { lines: ["Six *dots.*"], x: 540, y: 1250, size: 130, times: Ws("l11", [0, 1]), out: [t63 - 0.3, t63 - 0.02] });
  if (t >= t63 - 0.05 && t < tWorld + 0.2) {
    const k = Math.max(1, Math.round(lerp(1, 63, inOut(win(t63 - 0.05, tWorld - 0.35, t)))));
    K.textBlock(c, t, { lines: [`*${k}* patterns.`], x: 540, y: 1250, size: 130, times: Ws("l11", [2, 3]), out: [tWorld - 0.25, tWorld + 0.1] });
    K.label(c, "every letter, number and sign", 540, 1340, { font: F.hand(50), color: C.navy,
      alpha: ss(t63 + 0.4, t63 + 0.8, t) * (1 - ss(tWorld - 0.25, tWorld + 0.05, t)) });
  }
  // a soft paper glow so the last line reads over the field
  const ha = ss(tWorld, tWorld + 0.5, t) * (1 - ss(45.6, 46.1, t));
  if (ha > 0) {
    c.save(); c.globalAlpha = ha;
    const g = c.createRadialGradient(540, 1290, 40, 540, 1290, 560);
    g.addColorStop(0, "rgba(245,247,250,0.97)"); g.addColorStop(0.6, "rgba(245,247,250,0.85)"); g.addColorStop(1, "rgba(245,247,250,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }
  K.textBlock(c, t, { lines: ["A whole world,", "in their *hands.*"], x: 540, y: 1260, size: 118, lh: 128,
    times: Ws("l11", range(4, 9)), out: [45.6, 46.05] });
}

// ------------------------------------------------------------------ S8 --
// Girls from this school have topped their class, found their voice in music, and dream of teaching English.
function note(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 5;
  c.beginPath(); c.ellipse(-16, 22, 13, 10, -0.4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(20, 14, 13, 10, -0.4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(-5, 20); c.lineTo(-5, -26); c.lineTo(31, -34); c.lineTo(31, 12); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(-5, -22); c.lineTo(31, -30); c.stroke();
  c.restore();
}
const STATS = [
  { y: 830, at: () => Wd("l12", 5), badge: "87%", title: "Topped her school", sub: "Shruthi \u00b7 SSLC exams, 2018" },
  { y: 1120, at: () => Wd("l12", 8), badge: "note", title: "Found her voice in music", sub: "Deepa Nayak \u00b7 92.35% in Class 10" },
  { y: 1410, at: () => Wd("l12", 12), badge: "Aa", title: "Dreams of teaching English", sub: "Shruthi \u00b7 aiming to be a professor" },
];
function S8(c, t) {
  K.bgPaper(c, W, H);
  const pv = spring(t, 46.2, 1.0, 5, 6.5);
  if (pv > 0) K.photo(c, vid("singing", t, "stage"), 540, 360 - (1 - pv) * 120, 900, 380,
    { rot: -1.5 * pv, zoom: 1.12, fy: 0.3, alpha: clamp(pv * 2), radius: 26 });
  K.textBlock(c, t, { lines: ["Girls from *this school*"], x: 540, y: 670, size: 80, times: Ws("l12", [0, 1, 2, 3]) });
  for (const [i, s] of STATS.entries()) {
    const p = spring(t, s.at() - 0.1, 0.9, 5, 7);
    if (p <= 0) continue;
    const dx = (1 - p) * (i % 2 ? -260 : 260);
    c.save(); c.globalAlpha = clamp(p * 1.6); c.translate(540 + dx, s.y); c.rotate((1 - p) * (i % 2 ? -0.05 : 0.05));
    c.shadowColor = "rgba(11,37,69,0.16)"; c.shadowBlur = 44; c.shadowOffsetY = 16;
    c.fillStyle = "#fff"; K.rrect(c, -460, -122, 920, 244, 36); c.fill(); c.shadowColor = "transparent";
    // badge
    const bp = spring(t, s.at() + 0.1, 0.7, 5, 8);
    c.save(); c.translate(-325, 0); c.scale(bp, bp);
    c.fillStyle = i === 1 ? C.mari : C.blue; c.beginPath(); c.arc(0, 0, 92, 0, Math.PI * 2); c.fill();
    if (s.badge === "note") note(c, -6, -2, 1.05, "#fff");
    else K.label(c, s.badge, 0, s.badge === "Aa" ? 26 : 22, { font: s.badge === "Aa" ? F.serifI(84) : F.serif(64), color: "#fff" });
    c.restore();
    K.label(c, s.title, -195, -8, { font: F.sans(40, 700), color: C.navy, align: "left" });
    K.label(c, s.sub, -195, 46, { font: F.sans(29, 500), color: C.muted, align: "left" });
    c.restore();
  }
  K.label(c, "From the school\u2019s success stories", 540, 1618, { font: F.hand(48), color: C.muted, alpha: ss(52.6, 53.1, t) });
}

// ------------------------------------------------------------------ S9 --
// Help us fill these shelves. Gift a Braille book.
const s9br = K.brailleLayout(["thank you"], 540, 255, 20);
function S9(c, t) {
  K.bgFlat(c, W, H, "#0A74DA", "#03479A", 0.12);
  const g = c.createRadialGradient(540, 600, 0, 540, 600, 900);
  g.addColorStop(0, "rgba(142,209,252,0.28)"); g.addColorStop(1, "rgba(142,209,252,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  K.textBlock(c, t, { lines: ["Help us fill", "these *shelves.*"], x: 540, y: 560, size: 112, lh: 122, color: "#fff", accent: C.sky2,
    times: Ws("l13", range(0, 4)) });
  K.textBlock(c, t, { lines: ["Gift a", "Braille book."], x: 540, y: 900, size: 140, lh: 146, color: "#fff",
    times: Ws("l13", range(5, 8)) });
  const ul = win(Wd("l13", 7) + 0.1, Wd("l13", 7) + 0.75, t);
  c.save(); c.font = F.serif(140); const bw = c.measureText("Braille book.").width; c.restore();
  K.scribble(c, 540 - bw / 2 + 6, 540 + bw / 2 - 24, 1072, ul, C.mari, 9, 4);
  braille(c, t, s9br, { r: 7.4, t0: 57.6, stagger: 0.05, way: "blue" });
  const e1 = spring(t, 57.75, 0.9, 5, 7), e2 = ss(58.0, 58.5, t), e3 = ss(58.2, 58.7, t);
  if (e1 > 0) {
    c.save(); c.globalAlpha = clamp(e1 * 1.5); c.translate(540, 1300); c.scale(0.8 + 0.2 * e1, 0.8 + 0.2 * e1);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 96, 0, Math.PI * 2); c.fill();
    c.drawImage(IMG.logo, -88, -88, 176, 176); c.restore();
  }
  K.label(c, "Mathoshree Ambubai Residential School", 540, 1468, { font: F.sans(31, 600), color: "#fff", alpha: e2 });
  K.label(c, "for Blind Girls \u00b7 Kalaburagi", 540, 1510, { font: F.sans(31, 600), color: "#fff", alpha: e2 });
  K.label(c, "ambubaischoolforblindgirls.org", 540, 1580, { font: F.sans(34, 800), color: C.sky2, alpha: e3 });
  K.label(c, "Donations are eligible for tax exemption under 80G", 540, 1630, { font: F.sans(24, 500), color: "#fff", alpha: e3 * 0.7 });
}

// ------------------------------------------------------------ sequencer --
// Each scene is drawn while a <= t < b. `enter` says how it covers the scene before it.
const SCENES = [
  { a: 0, b: 5.9, draw: S1 },
  { a: 5.2, b: 10.45, draw: S2, enter: { type: "fade", a: 5.2, b: 5.9 } },
  { a: 9.75, b: 18.9, draw: S3, enter: { type: "dots", a: 9.75, b: 10.45, origin: [540, 1920] } },
  { a: 18.1, b: 25.25, draw: S4, enter: { type: "circle", a: 18.1, b: 18.9, origin: [540, 1010] } },
  { a: 25.25, b: 30.7, draw: S5 },
  { a: 30.0, b: 36.3, draw: S6, enter: { type: "dots", a: 30.0, b: 30.7, origin: [540, 1920] } },
  { a: 35.6, b: 40.55, draw: S7a, enter: { type: "dots", a: 35.6, b: 36.3, origin: [540, 0] } },
  { a: 40.0, b: 46.5, draw: S7b, enter: { type: "fade", a: 40.0, b: 40.55 } },
  { a: 45.9, b: 54.6, draw: S8, enter: { type: "fade", a: 45.9, b: 46.5 } },
  { a: 53.9, b: 60.5, draw: S9, enter: { type: "dots", a: 53.9, b: 54.6, origin: [540, 1920], cell: 110 } },
];
function reset(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; g.globalCompositeOperation = "source-over"; g.shadowColor = "transparent"; }
async function renderAt(t) {
  await K.vidPreload(USES, t);
  reset(c);
  c.fillStyle = C.paper; c.fillRect(0, 0, W, H);
  for (const s of SCENES) {
    if (t < s.a || t >= s.b) continue;
    const e = s.enter;
    if (e && t < e.b) {
      const p = win(e.a, e.b, t);
      if (e.type === "fade") {
        reset(bc); bc.clearRect(0, 0, W, H); s.draw(bc, t); reset(bc);
        c.globalAlpha = K.smooth(p); c.drawImage(buf, 0, 0); c.globalAlpha = 1;
      } else {
        c.save();
        if (e.type === "dots") K.clipDots(c, W, H, inOut(p), { origin: e.origin, cell: e.cell || 96 });
        else K.clipCircle(c, e.origin[0], e.origin[1], 2200 * inCubic(p) + 15);
        s.draw(c, t); c.restore(); reset(c);
      }
    } else { s.draw(c, t); reset(c); }
  }
  const dark = t >= 10.2 && t < 18.6;
  K.vignette(c, W, H, dark ? 0.3 : 0.13);
  K.grain(c, W, H, t, dark ? 0.09 : 0.065);
}

window.renderAt = renderAt;
window.SLIDE_INFO = { dur: TL.dur, fps: TL.fps, w: W, h: H };
const imgs = {};
for (const k of ["braille_pages", "braille_reader", "girls_books", "whole_school", "skipping", "yoga", "crafts", "stage"]) imgs[k] = `../build/img/${k}.jpg`;
imgs.logo = "../build/img/logo.png";
window.stageReady = Promise.all([K.loadFonts(), K.loadImages(imgs)]).then(() => { K.sprites("paper"); renderAt(0); });
})();
