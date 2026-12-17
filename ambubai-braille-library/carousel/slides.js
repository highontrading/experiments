// SIX DOTS: 5-slide video carousel, 1080x1350 (4:5). Each slide builds in, then holds with live motion.
//   stage.html?s=1..5
(function () {
const { clamp, lerp, win, ss, outCubic, inOut, spring, C, F, IMG } = K;
const W = 1080, H = 1350, DUR = 6.5;
const S = +(new URLSearchParams(location.search).get("s") || 1);
const cv = document.getElementById("cv"), c = cv.getContext("2d");
const dot = K.dot;
// real footage from the library opening (19 Dec 2024), by slide
const USES = { 3: [{ name: "whole_school", at: 2.4 }], 4: [{ name: "library_sign", at: 0.4 }, { name: "fingertips", at: 0.8 }] }[S] || [];
const vid = (name, t, still) => K.vidAt(USES, name, t) || IMG[still];

function riseBraille(c, t, lay, t0, r, way, stagger = 0.05) {
  let ci = -1, last = "";
  for (const d of lay.dots) {
    const key = d.line + ":" + d.cell; if (key !== last) { ci++; last = key; }
    if (d.on) dot(c, d.x, d.y, r, spring(t, t0 + ci * stagger + (d.n - 1) * 0.02, 0.75, 5, 8), way);
  }
}
// header: logo, school name, slide counter; footer: the pager, as raised dots
function chrome(c, t, dark) {
  const a = ss(0, 0.4, t);
  c.save(); c.globalAlpha = a;
  c.fillStyle = "#fff"; c.beginPath(); c.arc(92, 92, 34, 0, Math.PI * 2); c.fill();
  c.drawImage(IMG.logo, 62, 62, 60, 60);
  c.restore();
  K.label(c, "AMBUBAI SCHOOL FOR BLIND GIRLS", 142, 101, { font: F.sans(22, 700), color: dark ? "#fff" : C.navy, align: "left", tracking: 2.5, alpha: a });
  K.label(c, `${S} / 5`, 1000, 101, { font: F.sans(24, 600), color: dark ? "rgba(255,255,255,0.75)" : C.muted, align: "right", alpha: a });
  for (let i = 0; i < 5; i++) {
    const x = 540 + (i - 2) * 34, y = 1292, on = i + 1 === S;
    if (on) dot(c, x, y, 10, spring(t, 0.3, 0.7), dark ? "sky" : "ink");
    else { c.save(); c.globalAlpha = a * 0.5; c.strokeStyle = dark ? "#fff" : C.muted; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }
}
const tl = (start, n, st = 0.09) => Array.from({ length: n }, (_, i) => start + i * st);

// ---------------------------------------------------------------- 1 hook --
const s1br = K.brailleLayout(["library"], 84, 682, 26, { align: "left" });
function slide1(c, t) {
  K.bgPaper(c, W, H);
  K.textBlock(c, t, { lines: ["What does a", "library look like", "when you *can\u2019t*", "*see it?*"], x: 80, y: 268, size: 104, lh: 110,
    align: "left", times: tl(0.25, 11, 0.09) });
  riseBraille(c, t, s1br, 1.35, 9.5, "paper", 0.07);
  K.label(c, "\u201clibrary\u201d, in Braille", 84, 790, { font: F.hand(40), color: C.muted, align: "left", alpha: ss(2.0, 2.5, t) });
  const p = spring(t, 0.75, 1.0, 5, 6.5), z = 1 + 0.05 * win(0.7, DUR, t);
  if (p > 0) K.photo(c, IMG.braille_pages, 790 + (1 - p) * 500, 1000 - (t - 0.7) * 3, 420, 470,
    { rot: 5 + (1 - p) * 8, zoom: z, fx: 0.55, fy: 0.4, alpha: clamp(p * 2) });
  const na = ss(2.4, 2.9, t);
  if (na > 0) {
    K.label(c, "swipe to find out", 250, 1110, { font: F.hand(54), color: C.navy, alpha: na });
    const bob = Math.sin(t * 4) * 6;
    K.arrow(c, 190, 1150, 470 + bob, 1160, win(2.5, 3.0, t), C.navy, 3.5, 0.12);
  }
  chrome(c, t, false);
}

// ---------------------------------------------------------------- 2 feel --
const CELL = { x: 700, y: 560, p: 128 };
const cellDots = [1, 2, 3, 4, 5, 6].map((n) => { const [dx, dy] = K.dotXY(n); return { n, x: CELL.x + dx * CELL.p, y: CELL.y + dy * CELL.p }; });
const WORD = [{ ch: "b", d: [1, 2] }, { ch: "o", d: [1, 3, 5] }, { ch: "o", d: [1, 3, 5] }, { ch: "k", d: [1, 3] }];
const T_LET = [2.0, 2.85, 3.7, 4.55];
function slide2(c, t) {
  K.bgPaper(c, W, H);
  K.textBlock(c, t, { lines: ["It feels like", "*six raised dots.*"], x: 80, y: 268, size: 100, lh: 108, align: "left", times: tl(0.25, 6, 0.1) });
  // which letter is on the cell now
  let li = -1; for (let i = 0; i < 4; i++) if (t >= T_LET[i]) li = i;
  // the guides
  c.save(); c.globalAlpha = ss(0.4, 0.8, t) * 0.55; c.strokeStyle = "#B8C4D4"; c.lineWidth = 2; c.setLineDash([5, 7]);
  for (const d of cellDots) { c.beginPath(); c.arc(d.x, d.y, 44, 0, Math.PI * 2); c.stroke(); } c.restore();
  for (const [i, d] of cellDots.entries()) {
    let h;
    if (li < 0) h = spring(t, 0.6 + i * 0.12, 0.7, 5, 8) * (1 - ss(1.75, 1.95, t));
    else {
      const on = WORD[li].d.includes(d.n), prevOn = li > 0 ? WORD[li - 1].d.includes(d.n) : false;
      const up = spring(t, T_LET[li], 0.55, 5, 8);
      h = on ? (prevOn ? 1 : up) : (prevOn ? 1 - ss(T_LET[li], T_LET[li] + 0.18, t) : 0);
    }
    dot(c, d.x, d.y, 44, h, "ink");
    const la = ss(0.7 + i * 0.12, 1.0 + i * 0.12, t) * (1 - ss(1.7, 1.95, t));
    K.label(c, String(d.n), d.n <= 3 ? d.x - 78 : d.x + 78, d.y + 10, { font: F.sans(28, 600), color: C.muted, alpha: la });
  }
  // the big letter beside the cell
  if (li >= 0) {
    const p = spring(t, T_LET[li], 0.6, 5, 8);
    K.label(c, WORD[li].ch, 300, 800 + (1 - p) * 40, { font: F.serifI(330), color: C.blue, alpha: clamp(p * 1.4) });
  }
  // the word so far, in small braille with letters under it
  WORD.forEach((w, i) => {
    if (t < T_LET[i] + 0.35) return;
    const x0 = 400 + i * 74;
    const a = ss(T_LET[i] + 0.35, T_LET[i] + 0.7, t);
    for (const n of w.d) { const [dx, dy] = K.dotXY(n); dot(c, x0 + dx * 22, 935 + dy * 22, 8, a, "paper"); }
    K.label(c, w.ch, x0 + 11, 1040, { font: F.serif(40), color: C.navy, alpha: a });
  });
  const ba = ss(1.2, 1.7, t);
  K.label(c, "Braille turns every letter into a pattern", 80, 1140, { font: F.sans(32, 500), color: C.muted, align: "left", alpha: ba });
  K.label(c, "of six raised dots, read by fingertip.", 80, 1184, { font: F.sans(32, 500), color: C.muted, align: "left", alpha: ba });
  chrome(c, t, false);
}

// --------------------------------------------------------------- 3 story --
function slide3(c, t) {
  K.bgPaper(c, W, H);
  K.textBlock(c, t, { lines: ["It began in", "*one room.*"], x: 80, y: 268, size: 100, lh: 108, align: "left", times: tl(0.25, 5, 0.1) });
  // timeline spine
  const lp = inOut(win(0.6, 2.2, t));
  c.save(); c.strokeStyle = "#B8C4D4"; c.lineWidth = 3; c.beginPath(); c.moveTo(112, 450); c.lineTo(112, 450 + 290 * lp); c.stroke(); c.restore();
  dot(c, 112, 450, 16, spring(t, 0.6, 0.7), "mari");
  dot(c, 112, 740, 16, spring(t, 2.1, 0.7), "ink");
  const a1 = ss(0.75, 1.2, t), a2 = ss(2.2, 2.7, t);
  K.label(c, "2007", 160, 470, { font: F.serif(64), color: C.navy, align: "left", alpha: a1 });
  K.label(c, "Their school closed without warning.", 160, 520, { font: F.sans(30, 500), color: C.muted, align: "left", alpha: a1 });
  K.label(c, "Mr. Dattu Agarwal stepped forward.", 160, 560, { font: F.sans(30, 500), color: C.muted, align: "left", alpha: a1 });
  // chips
  ["1 room", "1 teacher", "1 student"].forEach((s, i) => {
    const p = spring(t, 1.2 + i * 0.18, 0.6, 5, 8);
    if (p <= 0) return;
    const x = 160 + i * 190;
    c.save(); c.globalAlpha = clamp(p * 1.5); c.translate(x + 85, 620); c.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
    c.fillStyle = "#E3F1FC"; K.rrect(c, -85, -28, 170, 56, 28); c.fill(); c.restore();
    K.label(c, s, x + 85, 630, { font: F.sans(26, 700), color: C.blue, alpha: clamp(p * 1.5) });
  });
  K.label(c, "Today", 160, 760, { font: F.serif(64), color: C.navy, align: "left", alpha: a2 });
  const n = Math.round(lerp(1, 75, outCubic(win(2.3, 3.4, t))));
  K.label(c, `${n}+ girls, ages 6 to 18.`, 160, 810, { font: F.sans(30, 700), color: C.blue, align: "left", alpha: a2 });
  K.label(c, "Free education, meals, care and a safe home.", 160, 850, { font: F.sans(30, 500), color: C.muted, align: "left", alpha: a2 });
  const p = spring(t, 2.6, 1.0, 5, 6.5), z = 1 + 0.05 * win(2.6, DUR, t);
  if (p > 0) K.photo(c, vid("whole_school", t, "whole_school"), 560, 1060 + (1 - p) * 260, 860, 330,
    { rot: -2 * p, zoom: 1.02, fy: 0.45, alpha: clamp(p * 2), radius: 24 });
  chrome(c, t, false);
}

// ------------------------------------------------------------- 4 library --
function slide4(c, t) {
  K.bgSky(c, W, H);
  K.textBlock(c, t, { lines: ["Now, a library", "*of their own.*"], x: 80, y: 268, size: 100, lh: 108, align: "left", times: tl(0.25, 6, 0.1) });
  const z = 1 + 0.05 * win(0.6, DUR, t);
  const p1 = spring(t, 0.6, 1.0, 5, 6.5), p2 = spring(t, 1.05, 1.0, 5, 6.5);
  if (p1 > 0) K.photo(c, vid("library_sign", t, "girls_books"), 410 - (1 - p1) * 700, 640, 640, 360, { rot: -3 - (1 - p1) * 6, zoom: 1.0, fy: 0.45, alpha: clamp(p1 * 2), radius: 22 });
  if (p2 > 0) K.photo(c, vid("fingertips", t, "braille_reader"), 815 + (1 - p2) * 500, 760, 380, 430, { rot: 4 + (1 - p2) * 8, zoom: 1.5, fx: 0.6, fy: 0.95, alpha: clamp(p2 * 2), radius: 22 });
  const na = ss(1.9, 2.3, t);
  if (na > 0) {
    K.label(c, "read by touch", 840, 1030, { font: F.hand(50), color: C.navy, alpha: na });
    K.arrow(c, 860, 990, 860, 955, win(2.0, 2.3, t), C.navy, 3.2, 0.3);
  }
  // quote card
  const q = spring(t, 2.3, 0.9, 5, 7);
  if (q > 0) {
    c.save(); c.globalAlpha = clamp(q * 1.6); c.translate(540, 1150 + (1 - q) * 80);
    c.shadowColor = "rgba(11,37,69,0.16)"; c.shadowBlur = 44; c.shadowOffsetY = 16;
    c.fillStyle = "#fff"; K.rrect(c, -460, -100, 920, 200, 34); c.fill(); c.shadowColor = "transparent";
    K.label(c, "\u201c", -400, 60, { font: F.serif(200), color: C.blue });
    K.label(c, "They helped me believe in myself.", -320, -6, { font: F.serifI(50), color: C.navy, align: "left" });
    K.label(c, "Deepa Nayak, former student \u00b7 92.35% in Class 10", -320, 48, { font: F.sans(26, 500), color: C.muted, align: "left" });
    c.restore();
  }
  chrome(c, t, false);
}

// ----------------------------------------------------------------- 5 cta --
const s5br = K.brailleLayout(["thank you"], 540, 1200, 18);
function check(c, x, y, p) {
  c.save(); c.fillStyle = C.mari; c.beginPath(); c.arc(x, y, 24 * clamp(p * 1.3), 0, Math.PI * 2); c.fill();
  c.strokeStyle = C.navy; c.lineWidth = 5; c.lineCap = c.lineJoin = "round";
  const a = clamp(p * 2 - 0.4), b = clamp(p * 2 - 1.2);
  if (a > 0) { c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 10 + 7 * a, y + 7 * a); if (b > 0) c.lineTo(x - 3 + 14 * b, y + 7 - 16 * b); c.stroke(); }
  c.restore();
}
function slide5(c, t) {
  K.bgFlat(c, W, H, "#0A74DA", "#03479A", 0.12);
  const g = c.createRadialGradient(540, 300, 0, 540, 300, 800);
  g.addColorStop(0, "rgba(142,209,252,0.25)"); g.addColorStop(1, "rgba(142,209,252,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  K.textBlock(c, t, { lines: ["Help us fill", "*the shelves.*"], x: 80, y: 278, size: 112, lh: 118, align: "left", color: "#fff", accent: C.sky2, times: tl(0.25, 5, 0.1) });
  ["A Braille book for the new library", "Braille slates, talking watches, white canes", "Meals, books and daily essentials"].forEach((s, i) => {
    const at = 1.0 + i * 0.3, p = win(at, at + 0.5, t);
    check(c, 108, 488 + i * 92, p);
    K.label(c, s, 152, 498 + i * 92, { font: F.sans(34, 600), color: "#fff", align: "left", alpha: ss(at + 0.1, at + 0.5, t) });
  });
  const a = ss(2.1, 2.6, t);
  c.save(); c.globalAlpha = a * 0.3; c.fillStyle = "#fff"; c.fillRect(80, 790, 920, 2); c.restore();
  K.label(c, "DONATE AT", 80, 860, { font: F.sans(22, 700), color: C.sky2, align: "left", tracking: 3, alpha: a });
  K.label(c, "ambubaischoolforblindgirls.org", 80, 918, { font: F.sans(44, 800), color: "#fff", align: "left", alpha: a });
  K.label(c, "Donations are eligible for tax exemption under 80G", 80, 966, { font: F.sans(26, 500), color: "#fff", align: "left", alpha: a * 0.72 });
  const e = spring(t, 2.5, 0.9, 5, 7);
  if (e > 0) {
    c.save(); c.globalAlpha = clamp(e * 1.5); c.translate(540, 1095); c.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.fill();
    c.drawImage(IMG.logo, -56, -56, 112, 112); c.restore();
  }
  riseBraille(c, t, s5br, 2.9, 6.6, "blue", 0.06);
  chrome(c, t, true);
}

const SLIDES = [slide1, slide2, slide3, slide4, slide5];
async function renderAt(t) {
  await K.vidPreload(USES, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none";
  SLIDES[S - 1](c, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none";
  K.vignette(c, W, H, S === 5 ? 0.22 : 0.1);
  K.grain(c, W, H, t, 0.06);
}
window.renderAt = renderAt;
window.SLIDE_INFO = { dur: DUR, fps: 30, w: W, h: H };
const imgs = { logo: "../build/img/logo.png" };
for (const k of ["braille_pages", "braille_reader", "girls_books", "whole_school"]) imgs[k] = `../build/img/${k}.jpg`;
window.stageReady = Promise.all([K.loadFonts(), K.loadImages(imgs)]).then(() => renderAt(0));
})();
