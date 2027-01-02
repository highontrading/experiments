// HAPPY 2027, IN SIX DOTS: a 5-slide New Year video carousel, 1080x1350 (4:5).
// Serif only (Instrument Serif headlines, Fraunces text). Navy night, gold, champagne, sky.
// Real footage from the school's library-opening video.      stage.html?s=1..5
(function () {
const { clamp, lerp, win, ss, outCubic, outQuint, inOut, spring, rnd, IMG } = K;
const W = 1080, H = 1350, DUR = 6.5;
const SN = +(new URLSearchParams(location.search).get("s") || 1);
const cv = document.getElementById("cv"), c = cv.getContext("2d");
const G = { navy: "#0B2545", night: "#050F22", gold: "#E9B960", champ: "#F6E3B4", sky: "#8ED1FC", white: "#FFFFFF" };
const HS = (px) => `400 ${px}px ISerif`, HSI = (px) => `italic 400 ${px}px ISerif`;
const FR = (px, w = 500) => `${w} ${px}px FrauncesV`, FRI = (px, w = 400) => `italic ${w} ${px}px FrauncesV`;
const tl = (start, n, st = 0.12) => Array.from({ length: n }, (_, i) => start + i * st);

const USES = {
  // footage from the school's own New Year's Eve celebration (31 Dec 2026), plus the library shots
  1: [{ name: "ny_armsup", at: 0, speed: 0.8 }],
  2: [{ name: "ny_cake", at: 0, speed: 0.6 }],
  3: [{ name: "ny_dance", at: 0, speed: 0.9 }, { name: "ny_smile2", at: 0, speed: 0.8 }, { name: "ny_smile3", at: 0, speed: 0.8 }, { name: "ny_smile4", at: 0, speed: 0.8 }],
  4: [{ name: "shelves", at: 0, skip: 60, speed: 0.6 }, { name: "fingertips", at: 0, skip: 40, speed: 0.6 }, { name: "ny_sing", at: 0, speed: 0.8 }],
  5: [{ name: "ny_group", at: 0, speed: 0.8 }],
}[SN];
const v = (name, t) => K.vidAt(USES, name, t);

// ----------------------------------------------------------- the night --
const BOKEH = Array.from({ length: 26 }, (_, i) => { const r = rnd(i * 13 + 5); return { x: r() * W, y: r() * H, s: 20 + r() * 90, a: 0.04 + r() * 0.1, sp: 4 + r() * 10, ph: r() * 6, gold: r() < 0.7 }; });
const CONF = Array.from({ length: 70 }, (_, i) => { const r = rnd(i * 7 + 91); return { x: r() * W, y: r() * H, s: 2.5 + r() * 5, sp: 18 + r() * 40, w: 20 + r() * 40, ph: r() * 6, col: [G.gold, G.champ, G.sky, G.white][Math.floor(r() * 4)] }; });
function night(c, t, warm = 0.18) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0E2C54"); g.addColorStop(0.6, G.navy); g.addColorStop(1, G.night);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(540, 200, 0, 540, 200, 900); r.addColorStop(0, `rgba(233,185,96,${warm})`); r.addColorStop(1, "rgba(233,185,96,0)");
  c.fillStyle = r; c.fillRect(0, 0, W, H);
  for (const b of BOKEH) {
    const y = (b.y - t * b.sp + H * 2) % (H + 200) - 100, x = b.x + Math.sin(t * 0.5 + b.ph) * 14;
    const gg = c.createRadialGradient(x, y, 0, x, y, b.s);
    const col = b.gold ? "233,185,96" : "142,209,252";
    gg.addColorStop(0, `rgba(${col},${b.a})`); gg.addColorStop(0.7, `rgba(${col},${b.a * 0.5})`); gg.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gg; c.beginPath(); c.arc(x, y, b.s, 0, Math.PI * 2); c.fill();
  }
  K.paper(c, W, H, 0.06);
}
// confetti made of little raised dots, drifting down
function confetti(c, t, a = 1) {
  for (const d of CONF) {
    const y = (d.y + t * d.sp) % (H + 40) - 20, x = d.x + Math.sin(t * 1.3 + d.ph) * d.w * 0.4;
    c.save(); c.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 3 + d.ph)); c.fillStyle = d.col;
    c.beginPath(); c.arc(x, y, d.s, 0, Math.PI * 2); c.fill(); c.restore();
  }
}
// a firework whose sparks are dots; some land in six-dot clusters
function firework(c, t, at, x, y, col, n = 38, R = 230) {
  const q = win(at, at + 1.9, t);
  if (q <= 0 || q >= 1) return;
  if (t < at + 0.35) { // the rising shell
    const u = win(at, at + 0.35, t);
    FX.wdot(c, x, lerp(y + 420, y, outCubic(u)), 5, 1, G.champ); return;
  }
  const u = win(at + 0.35, at + 1.9, t), e = outQuint(u);
  for (let i = 0; i < n; i++) {
    const r = rnd(i * 17 + Math.floor(at * 10)), a = (i / n) * Math.PI * 2 + r() * 0.15;
    const d = R * e * (0.75 + r() * 0.35), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 90 * u * u;
    c.save(); c.globalAlpha = (1 - u) ** 1.3;
    c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * d * 0.82, y + Math.sin(a) * d * 0.82 + 70 * u * u); c.lineTo(px, py); c.stroke();
    c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.beginPath(); c.arc(px, py, 4.2 * (1 - u * 0.5), 0, Math.PI * 2); c.fill(); c.restore();
  }
  const f = 1 - win(at + 0.35, at + 0.6, t);
  if (f > 0) { c.save(); c.globalAlpha = f * 0.6; const g = c.createRadialGradient(x, y, 0, x, y, 160); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - 160, y - 160, 320, 320); c.restore(); }
}
// footage in an arched window with a thin gold frame
function arch(c, img, cx, cy, w, h, o = {}) {
  const p = o.p ?? 1; if (p <= 0 || !img) return;
  c.save(); c.globalAlpha = clamp(p * 2); c.translate(cx, cy + (1 - clamp(p)) * 60);
  const path = (g, pad) => { const x = -w / 2 - pad, y = -h / 2 - pad, ww = w + 2 * pad, r = ww / 2;
    g.beginPath(); g.moveTo(x, y + r); g.arc(0, y + r, r, Math.PI, 0); g.lineTo(x + ww, y + h + 2 * pad); g.lineTo(x, y + h + 2 * pad); g.closePath(); };
  c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 50; c.shadowOffsetY = 20;
  path(c, 0); c.fillStyle = G.night; c.fill(); c.shadowColor = "transparent";
  c.save(); path(c, 0); c.clip(); K.cover(c, img, 0, 0, w, h, o.zoom || 1.1, o.fx ?? 0.5, o.fy ?? 0.5); c.restore();
  c.strokeStyle = G.gold; c.lineWidth = 3; path(c, 14); c.stroke();
  c.globalAlpha *= 0.5; c.lineWidth = 1.5; path(c, 24); c.stroke();
  c.restore();
}
// a gold ornament rule: — ✦ —
function rule(c, x, y, w, p, col = G.gold) {
  if (p <= 0) return;
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; const h = (w / 2) * outCubic(clamp(p));
  c.beginPath(); c.moveTo(x - 18 - h, y); c.lineTo(x - 18, y); c.moveTo(x + 18, y); c.lineTo(x + 18 + h, y); c.stroke();
  c.translate(x, y); c.rotate(Math.PI / 4); c.globalAlpha = clamp(p * 2); c.fillRect(-6, -6, 12, 12); c.restore();
}
function serif(c, t, o) { K.textBlock(c, t, { fontN: HS, fontI: HSI, color: G.white, accent: G.gold, rise: o.size * 0.25, blur: 10, dur: 0.7, ...o }); }
function goldBraille(c, t, lay, t0, r, st = 0.12, labels = null) {
  let ci = -1, last = "";
  for (const d of lay.dots) {
    const key = d.line + ":" + d.cell; if (key !== last) { ci++; last = key;
      if (labels) { const a = ss(labels + ci * 0.18, labels + ci * 0.18 + 0.3, t);
        K.label(c, d.ch === "#" ? "#" : d.ch, d.cx, d.cy0 + lay.cellW * 0.9 + 70, { font: HSI(60), color: G.champ, alpha: a }); } }
    if (d.on) K.dot(c, d.x, d.y, r, spring(t, t0 + ci * st + (d.n - 1) * 0.03, 0.7, 5, 8), "gold");
  }
}
function chrome(c, t) {
  const a = ss(0, 0.3, t);
  c.save(); c.globalAlpha = a; c.fillStyle = "#fff"; c.beginPath(); c.arc(92, 92, 32, 0, Math.PI * 2); c.fill(); c.drawImage(IMG.logo, 64, 64, 56, 56); c.restore();
  K.label(c, "Matoshree Ambubai Residential School for Blind Girls", 136, 101, { font: FR(23, 600), color: G.champ, align: "left", alpha: a });
  K.label(c, `${SN} / 5`, 1000, 101, { font: FRI(26), color: G.champ, align: "right", alpha: a });
  for (let i = 0; i < 5; i++) {
    const x = 540 + (i - 2) * 32, y = 1308;
    if (i + 1 === SN) K.dot(c, x, y, 9, spring(t, 0.3, 0.6), "gold");
    else { c.save(); c.globalAlpha = a * 0.55; c.strokeStyle = G.champ; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }
}

// ------------------------------------------------------------ 1 hook --
const Y2027 = K.brailleLayout(["2027"], 540, 330, 56);
function slide1(c, t) {
  night(c, t); confetti(c, t, 0.7);
  firework(c, t, 2.3, 200, 330, G.gold); firework(c, t, 3.3, 880, 280, G.sky, 32, 200); firework(c, t, 4.6, 760, 420, G.champ, 30, 170);
  goldBraille(c, t, Y2027, -0.5, 21, 0.16);
  rule(c, 540, 470, 240, win(1.0, 1.5, t));
  serif(c, t, { lines: ["Can you *read* this?"], x: 540, y: 640, size: 150, times: tl(0.6, 4, 0.14) });
  K.label(c, "Our girls can.", 540, 730, { font: FRI(48, 400), color: G.sky, alpha: ss(1.9, 2.3, t) });
  arch(c, v("ny_armsup", t), 540, 1015, 560, 330, { p: spring(t, 1.5, 0.8, 5, 7), fy: 0.4, zoom: 1.1 });
  const sa = ss(2.6, 3.0, t), bob = Math.sin(t * 4) * 6;
  K.label(c, "swipe to read it", 500 + bob * 0, 1252, { font: FRI(32), color: G.champ, alpha: sa });
  K.arrow(c, 630, 1244, 700 + bob, 1244, win(2.7, 3.0, t), G.gold, 2.5, 0);
  chrome(c, t);
}

// ---------------------------------------------------------- 2 reveal --
const R2027 = K.brailleLayout(["2027"], 540, 735, 46);
const HNY = K.brailleLayout(["happy new year"], 540, 1232, 13);
function slide2(c, t) {
  night(c, t, 0.12); confetti(c, t, 0.35);
  const p = spring(t, 0.2, 0.8, 5, 7);
  if (p > 0) { c.save(); c.globalAlpha = clamp(p * 2); c.translate(0, (1 - clamp(p)) * 40);
    K.photo(c, v("ny_cake", t), 540, 380, 940, 430, { border: 0, radius: 28, fx: 0.5, fy: 0.5, zoom: 1.05 + 0.06 * win(0, DUR, t), shadowColor: "rgba(0,0,0,0.5)" });
    c.strokeStyle = G.gold; c.lineWidth = 2.5; K.rrect(c, 540 - 484, 380 - 229, 968, 458, 38); c.stroke(); c.restore(); }
  K.label(c, "on our cake, 31 December 2026 \u00b7 and in six raised dots", 540, 652, { font: FRI(28), color: G.champ, alpha: ss(0.6, 1.0, t) });
  goldBraille(c, t, R2027, 0.9, 17, 0.14, 1.5);
  serif(c, t, { lines: ["It says *Happy 2027.*"], x: 540, y: 1000, size: 124, times: tl(2.4, 3, 0.15) });
  rule(c, 540, 1060, 200, win(2.9, 3.3, t));
  const ba = ss(3.1, 3.5, t);
  K.label(c, "The # is the number sign. Every letter, number", 540, 1120, { font: FR(30, 400), color: G.white, alpha: ba * 0.9 });
  K.label(c, "and wish has its own pattern of dots.", 540, 1160, { font: FR(30, 400), color: G.white, alpha: ba * 0.9 });
  goldBraille(c, t, HNY, 3.6, 5, 0.04);
  chrome(c, t);
}

// ----------------------------------------------------- 3 new chapter --
function bigYear(c, a) {
  c.save(); c.globalAlpha = a; c.font = HS(560); c.textAlign = "center"; c.strokeStyle = "rgba(233,185,96,0.22)"; c.lineWidth = 2.5;
  c.strokeText("2027", 540, 1160); c.restore();
}
function slide3(c, t) {
  night(c, t, 0.16); confetti(c, t, 0.5); bigYear(c, ss(0.1, 0.8, t) * 0.6);
  K.label(c, "31 DECEMBER 2026 \u00b7 KALABURAGI", 80, 220, { font: FR(24, 650), color: G.gold, align: "left", tracking: 5, alpha: ss(0.1, 0.4, t) });
  serif(c, t, { lines: ["They welcomed 2027", "*dancing.*"], x: 80, y: 340, size: 110, lh: 112, align: "left", times: tl(0.3, 4, 0.13) });
  const p0 = spring(t, 0.8, 0.8, 5, 7);
  if (p0 > 0) { c.save(); c.globalAlpha = clamp(p0 * 2); c.translate(0, (1 - clamp(p0)) * 50);
    K.photo(c, v("ny_dance", t), 540, 700, 940, 380, { border: 0, radius: 28, fy: 0.45, zoom: 1.05, shadowColor: "rgba(0,0,0,0.5)" });
    c.strokeStyle = G.gold; c.lineWidth = 2.5; K.rrect(c, 540 - 484, 700 - 204, 968, 408, 38); c.stroke(); c.restore(); }
  [["ny_smile2", 200, 0.4, 1.3], ["ny_smile3", 540, 0.4, 1.5], ["ny_smile4", 880, 0.4, 1.7]].forEach(([nm, x, fy, at]) =>
    arch(c, v(nm, t), x, 1075, 290, 330, { p: spring(t, at, 0.8, 5, 7), fy, zoom: 1.35 }));
  chrome(c, t);
}

// ------------------------------------------------------- 4 wish list --
const WISH = [
  { clip: "shelves", fx: 0.5, fy: 0.4, n: "i.", l1: "More Braille books", l2: "for our library." },
  { clip: "fingertips", fx: 0.58, fy: 0.95, n: "ii.", l1: "Every girl reading", l2: "on her own." },
  { clip: "ny_sing", fx: 0.5, fy: 0.35, n: "iii.", l1: "More voices", l2: "on stage." },
];
function slide4(c, t) {
  night(c, t, 0.12); confetti(c, t, 0.3);
  serif(c, t, { lines: ["Our wishes", "for *2027*"], x: 80, y: 300, size: 124, lh: 118, align: "left", times: tl(0.2, 4, 0.13) });
  K.label(c, "from all of us at Matoshree Ambubai Residential School", 80, 480, { font: FRI(30), color: G.sky, align: "left", alpha: ss(0.8, 1.2, t) });
  WISH.forEach((w, i) => {
    const y = 650 + i * 225, at = 1.0 + i * 0.45, p = spring(t, at, 0.7, 5, 7);
    if (p <= 0) return;
    c.save(); c.globalAlpha = clamp(p * 2); c.translate((1 - clamp(p)) * 80, 0);
    // circle of footage with a gold ring
    c.save(); c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 30; c.fillStyle = G.gold; c.beginPath(); c.arc(170, y, 92, 0, Math.PI * 2); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(170, y, 86, 0, Math.PI * 2); c.clip(); K.cover(c, v(w.clip, t), 170, y, 172, 172, 1.4, w.fx, w.fy); c.restore();
    c.font = HSI(72); c.fillStyle = G.gold; c.textAlign = "left"; c.fillText(w.n, 300, y + 24);
    c.font = HS(64); c.fillStyle = G.white; c.fillText(w.l1, 400, y - 4);
    c.font = HSI(64); c.fillStyle = G.champ; c.fillText(w.l2, 400, y + 58);
    c.restore();
    if (i < 2) { c.save(); c.globalAlpha = 0.25 * clamp(p); c.strokeStyle = G.gold; c.lineWidth = 1; c.beginPath(); c.moveTo(300, y + 112); c.lineTo(1000, y + 112); c.stroke(); c.restore(); }
  });
  chrome(c, t);
}

// ------------------------------------------------------------- 5 cta --
const THX = K.brailleLayout(["happy new year"], 540, 958, 12);
function slide5(c, t) {
  night(c, t, 0.22); bigYear(c, ss(0.1, 0.8, t) * 0.8);
  [[0.4, 180, 260, G.gold], [1.2, 900, 220, G.sky], [2.0, 560, 180, G.champ], [2.9, 260, 330, G.white], [3.7, 820, 300, G.gold], [4.6, 420, 220, G.sky], [5.4, 700, 260, G.gold]]
    .forEach(([at, x, y, col]) => firework(c, t, at, x, y, col, 36, 190));
  confetti(c, t, 0.5);
  serif(c, t, { lines: ["*Happy New Year*"], x: 540, y: 250, size: 128, times: tl(0.2, 3, 0.15) });
  arch(c, v("ny_group", t), 540, 640, 600, 500, { p: spring(t, 0.6, 0.8, 5, 7), fy: 0.55, zoom: 1.15 });
  goldBraille(c, t, THX, 1.2, 5, 0.04);
  serif(c, t, { lines: ["Start 2027 with a gift", "*they can read.*"], x: 540, y: 1045, size: 80, lh: 82, times: tl(1.4, 7, 0.1) });
  const bp = spring(t, 2.3, 0.6, 6, 8);
  if (bp > 0) { c.save(); c.translate(540, 1190); c.scale(clamp(bp, 0, 1.1), clamp(bp, 0, 1.1));
    c.shadowColor = "rgba(233,185,96,0.5)"; c.shadowBlur = 30; c.fillStyle = G.gold; K.rrect(c, -300, -42, 600, 84, 42); c.fill(); c.shadowColor = "transparent";
    c.fillStyle = G.navy; c.font = HSI(50); c.textAlign = "center"; c.fillText("Gift a Braille book", 0, 14); c.restore(); }
  K.label(c, "ambubaischoolforblindgirls.org \u00b7 donations eligible under 80G", 540, 1265, { font: FR(25, 500), color: G.champ, alpha: ss(2.7, 3.1, t) });
  chrome(c, t);
}

const SLIDES = [slide1, slide2, slide3, slide4, slide5];
function reset(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; g.globalCompositeOperation = "source-over"; g.shadowColor = "transparent"; g.letterSpacing = "0px"; }
async function renderAt(t) {
  await K.vidPreload(USES, t);
  reset(c); SLIDES[SN - 1](c, t); reset(c);
  K.vignette(c, W, H, 0.3, "2,8,20");
  K.grain(c, W, H, t, 0.06);
}
window.renderAt = renderAt;
window.SLIDE_INFO = { dur: DUR, fps: 30, w: W, h: H };
window.stageReady = Promise.all([K.loadFonts(), document.fonts.load(HS(100)), document.fonts.load(HSI(100)), document.fonts.load(FR(40, 500)), document.fonts.load(FRI(40)),
  K.loadImages({ logo: "../build/img/logo.png" })]).then(() => renderAt(0));
})();
