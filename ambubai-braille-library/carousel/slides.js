// SIX DOTS (v2): 5-slide video carousel, 1080x1350 (4:5), in the film's v2 style.
// Each slide builds in on a beat, then keeps moving (footage, boiling scribbles).   stage.html?s=1..5
(function () {
const { clamp, lerp, win, ss, outCubic, inOut, spring, rnd, IMG } = K;
const { P, D, S } = FX;
const W = 1080, H = 1350, DUR = 6.5;
const SN = +(new URLSearchParams(location.search).get("s") || 1);
const cv = document.getElementById("cv"), c = cv.getContext("2d");
const tl = (start, n, st = 0.12) => Array.from({ length: n }, (_, i) => start + i * st);

const USES = {
  1: [{ name: "faces", at: 0, speed: 0.35 }],
  2: [["faces2", 0], ["little", 20], ["singing", 40], ["fingertips", 70], ["swings", 30], ["library_sign", 50]].map(([name, skip]) => ({ name, at: 0, skip, speed: 0.8 })),
  3: [{ name: "whole_school", at: 0, speed: 0.9 }],
  4: [{ name: "ribbon", at: 0, speed: 0.7 }, { name: "fingertips", at: 0, skip: 20, speed: 0.8 }],
  5: [{ name: "wide_group", at: 0, speed: 0.7 }, { name: "shelves", at: 0, speed: 0.7 }],
}[SN];
const v = (name, t) => K.vidAt(USES, name, t);

function bgBlue(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1C86E8"); g.addColorStop(1, "#0757B5");
  c.fillStyle = g; c.fillRect(0, 0, W, H); K.paper(c, W, H, 0.1);
}
function bgPale(c) {
  c.fillStyle = "#EEF6FD"; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 0, 0, 540, 0, 1200); g.addColorStop(0, "rgba(142,209,252,0.55)"); g.addColorStop(1, "rgba(142,209,252,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H); K.paper(c, W, H, 0.12);
}
// header + pager (raised dots), light or dark
function chrome(c, t, dark) {
  const a = ss(0, 0.3, t), fg = dark ? "#fff" : P.navy;
  c.save(); c.globalAlpha = a; c.fillStyle = "#fff"; c.beginPath(); c.arc(92, 92, 34, 0, Math.PI * 2); c.fill(); c.drawImage(IMG.logo, 62, 62, 60, 60); c.restore();
  FX.caps(c, "MATOSHREE AMBUBAI RESIDENTIAL SCHOOL FOR BLIND GIRLS", 138, 100, { size: 17, color: fg, align: "left", tracking: 1.5, alpha: a });
  FX.caps(c, `${SN}/5`, 1000, 101, { size: 24, color: fg, align: "right", tracking: 1, alpha: a });
  for (let i = 0; i < 5; i++) {
    const x = 540 + (i - 2) * 34, y = 1300;
    if (i + 1 === SN) FX.wdot(c, x, y, 11, spring(t, 0.3, 0.6), dark ? P.yellow : P.blue);
    else { c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = fg; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }
}

// ------------------------------------------------------------- 1 hook --
function slide1(c, t) {
  FX.full(c, v("faces", t), W, H, { zoom: 1.02 + 0.05 * win(0, DUR, t), fy: 0.15 });
  FX.shade(c, W, H, 520, 0.95);
  FX.shade(c, W, H, 260, 0.5, true);
  FX.slam(c, t, { lines: ["MOST OF THESE GIRLS", "WILL *NEVER*", "SEE THIS POST."], x: 540, y: 760, size: [84, 220, 130], lh: [205, 140], times: tl(0.25, 8, 0.11) });
  FX.pill(c, 540, 1205, 380, 96, spring(t, 1.6, 0.5, 6, 8), -3, P.yellow, (g) => {
    g.fillStyle = P.navy; g.font = D(56); g.textAlign = "center"; g.fillText("SWIPE \u2192", 0, 20); });
  chrome(c, t, true);
}

// ------------------------------------------------------- 2 six dots --
const CELL = [[400, 500], [400, 770], [400, 1040], [680, 500], [680, 770], [680, 1040]];
const FOC = [[0.5, 0.35], [0.5, 0.4], [0.45, 0.3], [0.58, 0.85], [0.5, 0.45], [0.5, 0.3]];
function slide2(c, t) {
  bgBlue(c);
  FX.scribbles(c, 540, 770, 300, 400, t, { n: 16, seed: 4, p: ss(0.2, 0.5, t) });
  CELL.forEach(([x, y], i) => {
    const p = spring(t, 0.25 + i * 0.09, 0.5, 6, 8);
    if (p > 0) FX.circle(c, v(USES[i].name, t), x, y, 112 * clamp(p, 0, 1.15), { fx: FOC[i][0], fy: FOC[i][1], zoom: 1.25, border: 8 });
    K.label(c, String(i + 1), i < 3 ? x - 170 : x + 170, y + 14, { font: D(44), color: P.yellow, alpha: ss(0.9 + i * 0.08, 1.2 + i * 0.08, t) });
  });
  FX.slam(c, t, { lines: ["SIX DOTS."], x: 80, y: 262, size: 140, align: "left", times: [0.2, 0.32] });
  FX.caps(c, "= A WHOLE WORLD", 85, 312, { size: 30, color: P.yellow, align: "left", alpha: ss(1.0, 1.3, t) });
  const ba = ss(1.4, 1.8, t);
  K.label(c, "Braille turns every letter into a pattern of", 540, 1222, { font: S(30, 600), color: "#fff", alpha: ba });
  K.label(c, "six raised dots, read by fingertip.", 540, 1260, { font: S(30, 600), color: "#fff", alpha: ba });
  chrome(c, t, true);
}

// ----------------------------------------------------------- 3 story --
function tapeStrip(c, y, rot, p, t, label) {
  if (p <= 0) return;
  c.save(); c.translate(540, y); c.rotate((rot * Math.PI) / 180); c.translate(lerp(-1500, 0, outCubic(clamp(p))), 0);
  c.shadowColor = "rgba(0,0,0,0.3)"; c.shadowBlur = 20; c.shadowOffsetY = 8;
  c.fillStyle = P.navy; c.fillRect(-900, -46, 1800, 92); c.shadowColor = "transparent";
  c.fillStyle = P.yellow; c.font = D(62); c.textBaseline = "middle"; c.textAlign = "left";
  c.fillText((label + "   \u2022   ").repeat(8), -900 - (t * 90) % 500, 4); c.restore();
}
function slide3(c, t) {
  bgPale(c);
  tapeStrip(c, 250, -4, win(0.2, 0.5, t), t, "2007 \u00b7 THEIR SCHOOL SHUT DOWN");
  [["ROOM.", 0.7, 470], ["TEACHER.", 0.95, 620], ["STUDENT.", 1.2, 770]].forEach(([w, at, y]) => {
    const p = spring(t, at, 0.45, 6, 9);
    if (p <= 0) return;
    c.save(); c.globalAlpha = clamp(p * 3); const sc = lerp(1.5, 1, clamp(p, 0, 1.1));
    c.translate(140, y); c.scale(sc, sc); c.translate(-140, -y);
    c.font = D(170); c.fillStyle = P.blue; c.textAlign = "center"; c.fillText("1", 140, y + 62);
    c.font = D(108); const ww = c.measureText(w).width;
    FX.bar(c, 222, y - 42, ww + 30, 118, win(at, at + 0.3, t));
    c.fillStyle = P.navy; c.textAlign = "left"; c.fillText(w, 236, y + 58); c.restore();
  });
  FX.caps(c, "IT RESTARTED IN", 540, 380, { size: 30, color: P.navy, alpha: ss(0.5, 0.8, t) });
  const e = spring(t, 1.7, 0.5, 6, 8), n = Math.round(lerp(1, 75, outCubic(win(1.7, 2.3, t))));
  FX.caps(c, "TODAY", 90, 905, { size: 30, color: P.blue, align: "left", alpha: ss(1.6, 1.9, t) });
  if (e > 0) FX.knock(c, W, H, v("whole_school", t), n + "+", 330, 1210, 380, { scale: lerp(1.3, 1, clamp(e, 0, 1.1)), stroke: 6, strokeColor: P.blue, alpha: clamp(e * 3) });
  FX.slam(c, t, { lines: ["GIRLS", "CALL IT", "_HOME._"], x: 640, y: 1010, size: 104, lh: [100, 110], align: "left", color: P.navy, boxText: P.navy, times: tl(2.3, 4, 0.14) });
  chrome(c, t, false);
}

// --------------------------------------------------------- 4 library --
function slide4(c, t) {
  bgBlue(c);
  const p1 = spring(t, 0.25, 0.7, 6, 7), p2 = spring(t, 0.6, 0.7, 6, 7);
  if (p1 > 0) FX.polaroid(c, v("ribbon", t), 400 - (1 - p1) * 800, 470, 560, 380, { rot: -5 - (1 - p1) * 8, fy: 0.4, zoom: 1.1, caption: "the ribbon is cut", capSize: 38 });
  if (p2 > 0) FX.polaroid(c, v("fingertips", t), 770 + (1 - p2) * 800, 620, 380, 380, { rot: 5 + (1 - p2) * 8, fx: 0.58, fy: 0.95, zoom: 1.5, caption: "read by touch", capSize: 38 });
  // the date sticker
  const pc = spring(t, 1.0, 0.5, 6, 8);
  FX.sticker(c, 160, 1000, 105, pc, -10, P.yellow, (g) => {
    g.fillStyle = P.navy; g.textAlign = "center"; g.font = S(19, 800); g.fillText("OPENED", 0, -52);
    g.font = D(60); g.fillText("19 DEC", 0, 14); g.font = D(42); g.fillText("2024", 0, 60); });
  FX.slam(c, t, { lines: ["A BRAILLE LIBRARY", "*OF THEIR OWN.*"], x: 1000, y: 1060, size: [96, 104], lh: [104], align: "right", times: tl(1.3, 6, 0.1) });
  const qa = ss(2.3, 2.7, t);
  K.label(c, "\u201cThey helped me believe in myself.\u201d", 1000, 1210, { font: S(32, 700), color: "#fff", align: "right", alpha: qa });
  FX.caps(c, "DEEPA NAYAK \u00b7 FORMER STUDENT \u00b7 92.35% IN CLASS 10", 1000, 1250, { size: 18, color: P.sky, align: "right", tracking: 2, alpha: qa });
  chrome(c, t, true);
}

// ------------------------------------------------------------- 5 cta --
const TY = K.brailleLayout(["thank you"], 540, 1180, 14);
function slide5(c, t) {
  bgBlue(c);
  FX.caps(c, "HELP US", 80, 230, { size: 36, align: "left", alpha: ss(0.2, 0.4, t) });
  FX.slam(c, t, { lines: ["FILL THE", "*SHELVES.*"], x: 80, y: 380, size: [150, 170], lh: [160], align: "left", times: tl(0.3, 3, 0.12) });
  FX.scribbles(c, 840, 400, 160, 260, t, { n: 14, seed: 8, p: ss(0.6, 0.9, t) });
  FX.circle(c, v("shelves", t), 840, 400, 150 * clamp(spring(t, 0.6, 0.6, 6, 7), 0, 1.1), { fy: 0.4, zoom: 1.3, border: 10 });
  ["A BRAILLE BOOK FOR THE LIBRARY", "BRAILLE SLATES & TALKING WATCHES", "MEALS, BOOKS & DAILY ESSENTIALS"].forEach((s, i) => {
    const at = 1.0 + i * 0.22, p = spring(t, at, 0.5, 6, 8);
    if (p <= 0) return;
    c.save(); c.globalAlpha = clamp(p * 2); c.translate(lerp(-300, 0, clamp(p, 0, 1.05)), 0);
    c.fillStyle = "rgba(255,255,255,0.12)"; K.rrect(c, 80, 640 + i * 110 - 44, 920, 88, 44); c.fill();
    c.fillStyle = P.yellow; c.beginPath(); c.arc(126, 640 + i * 110, 26, 0, Math.PI * 2); c.fill();
    c.strokeStyle = P.navy; c.lineWidth = 6; c.lineCap = c.lineJoin = "round";
    c.beginPath(); c.moveTo(114, 641 + i * 110); c.lineTo(123, 650 + i * 110); c.lineTo(139, 630 + i * 110); c.stroke();
    c.font = D(46); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(s, 172, 657 + i * 110); c.restore();
  });
  const a = ss(1.9, 2.3, t);
  FX.pill(c, 540, 1040, 900, 120, spring(t, 1.9, 0.5, 6, 8), 0, P.yellow, (g) => {
    g.fillStyle = P.navy; g.font = D(62); g.textAlign = "center"; g.fillText("AMBUBAISCHOOLFORBLINDGIRLS.ORG", 0, 22); });
  K.label(c, "Donations are eligible for tax exemption under 80G", 540, 1130, { font: S(26, 600), color: "#fff", alpha: a * 0.85 });
  let ci = -1, last = "";
  for (const d of TY.dots) { if (d.cell !== last) { ci++; last = d.cell; } if (d.on) FX.wdot(c, d.x, d.y + 40, 6, spring(t, 2.4 + ci * 0.05, 0.5, 5, 8)); }
  chrome(c, t, true);
}

const SLIDES = [slide1, slide2, slide3, slide4, slide5];
function reset(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; g.globalCompositeOperation = "source-over"; g.shadowColor = "transparent"; g.letterSpacing = "0px"; }
async function renderAt(t) {
  await K.vidPreload(USES, t);
  reset(c); SLIDES[SN - 1](c, t); reset(c);
  K.vignette(c, W, H, 0.14);
  K.grain(c, W, H, t, 0.07);
}
window.renderAt = renderAt;
window.SLIDE_INFO = { dur: DUR, fps: 30, w: W, h: H };
window.stageReady = Promise.all([K.loadFonts(), document.fonts.load(D(100)), K.loadImages({ logo: "../build/img/logo.png" })]).then(() => renderAt(0));
})();
