// SIX DOTS (v2): a 60 s impact film for Mathoshree Ambubai Residential School for Blind Girls.
// 1080x1920. Real footage from the school's library-opening video (19 Dec 2024), bold condensed type,
// cut to the beat of the score. Timings come from build/timeline.js (VO words + beats).
(function () {
const { clamp, lerp, win, ss, outCubic, outQuint, inCubic, inOut, spring, rnd, IMG } = K;
const { P, D, S } = FX;
const W = 1080, H = 1920;
const cv = document.getElementById("cv"), c = cv.getContext("2d");

const V = (l) => TL.vo[l].t;
const Wd = (l, i) => TL.words[l][Math.min(i, TL.words[l].length - 1)][1];
const Ws = (l, idx) => idx.map((i) => Wd(l, i));
const BEATS = TL.beats.length ? TL.beats : Array.from({ length: 120 }, (_, i) => 4.09 + i * 0.5104);
const beat = (t) => BEATS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), BEATS[0]);   // nearest beat
const pulse = (t, k = 9) => { let last = -9; for (const b of BEATS) { if (b <= t) last = b; else break; } return Math.exp(-(t - last) * k); };

// ---------------------------------------------------------- shot list --
const T = {
  six: 3.6, dark: beat(7.55), room: 15.75, drop: beat(21.05), ko: Wd("l07", 3) - 0.04, lib0: 25.6, cal: Wd("l08", 3) - 0.06,
  lamp: beat(28.07), ribbon: beat(29.07), lib: beat(30.58), shelves: 32.45, top: 35.6, sing: beat(38.57),
  dream: 42.2, doors: 45.45, open: Wd("l13", 5) - 0.05, mont: beat(48.3), cta: 52.5,
};
const MONT = [  // the music-only montage before the call to action
  { name: "swings", skip: 90 }, { name: "lamp", skip: 20 }, { name: "little", skip: 30 }, { name: "faces", skip: 100 },
  { name: "singing", skip: 120 }, { name: "medals", skip: 120 }, { name: "seated", skip: 40 }, { name: "wide_group", skip: 0 },
];
const MONT_T = []; { let b = T.mont; for (let i = 0; i < MONT.length; i++) { MONT_T.push(b); b = beat(b + 0.51); } }
// Every use of the real footage: clip, film time it starts, when it stops, frames to skip, speed.
const SH = [
  { name: "faces", at: 0, until: T.six + 0.05, speed: 0.8 },
  { name: "faces2", at: T.six, until: T.dark }, { name: "little", at: T.six, until: T.dark, skip: 20 },
  { name: "singing", at: T.six, until: T.dark, skip: 40 }, { name: "fingertips", at: T.six, until: T.dark, skip: 70 },
  { name: "swings", at: T.six, until: T.dark, skip: 30 }, { name: "library_sign", at: T.six, until: T.dark, skip: 50 },
  { name: "faces2", at: T.drop - 0.25, until: beat(T.drop + 0.5), skip: 60 },
  { name: "little", at: beat(T.drop + 0.5), until: T.ko },
  { name: "whole_school", at: T.ko, until: T.lamp + 0.05 },
  { name: "lamp", at: T.lamp - 0.2, until: T.ribbon + 0.05 },
  { name: "ribbon", at: T.ribbon, until: T.lib + 0.05 },
  { name: "library_sign", at: T.lib, until: T.shelves + 0.3 },
  { name: "shelves", at: T.shelves - 0.1, until: T.top + 0.1 }, { name: "fingertips", at: T.shelves + 0.5, until: T.top + 0.1, skip: 30 },
  { name: "medals", at: T.top - 0.1, until: T.sing + 0.05 },
  { name: "singing", at: T.sing, until: T.dream + 0.3 },
  { name: "reading", at: T.dream, until: T.doors + 0.1 },
  { name: "swings", at: T.doors, until: MONT_T[1] + 0.05 },
  ...MONT.slice(1).map((m, i) => ({ name: m.name, at: MONT_T[i + 1], until: (MONT_T[i + 2] ?? T.cta) + 0.05, skip: m.skip })),
  { name: "wide_group", at: T.cta, until: 60.1, skip: 30, speed: 0.6 }, { name: "shelves", at: T.cta, until: 60.1, skip: 20, speed: 0.6 },
];
const v = (name, t) => K.vidAt(SH, name, t);

// ------------------------------------------------------------- helpers --
function bgBlue(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1C86E8"); g.addColorStop(1, "#0757B5");
  c.fillStyle = g; c.fillRect(0, 0, W, H); K.paper(c, W, H, 0.1);
}
function bgNavy(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0D2B52"); g.addColorStop(1, "#06152B");
  c.fillStyle = g; c.fillRect(0, 0, W, H); K.paper(c, W, H, 0.08);
}
function bgPale(c) {
  c.fillStyle = "#EEF6FD"; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 0, 0, 540, 0, 1500); g.addColorStop(0, "rgba(142,209,252,0.55)"); g.addColorStop(1, "rgba(142,209,252,0)");
  c.fillStyle = g; c.fillRect(0, 0, W, H); K.paper(c, W, H, 0.12);
}
const zoomPunch = (t) => 1 + 0.035 * pulse(t, 7);

// ------------------------------------------------------------- A: hook --
// Most of these girls will never see this video.
function A(c, t) {
  FX.full(c, v("faces", t), W, H, { zoom: 1.0 + 0.06 * win(0, 3.6, t), fx: 0.5, fy: 0.35 });
  FX.shade(c, W, H, 820, 0.92);
  FX.slam(c, t, { lines: ["MOST OF THESE GIRLS", "WILL *NEVER*", "SEE THIS VIDEO."], x: 540, y: 1260, size: [96, 250, 150], lh: [232, 160],
    times: Ws("l01", [0, 1, 2, 3, 4, 5, 6, 7, 8]) });
  const q = win(Wd("l01", 6), Wd("l01", 8) + 0.4, t);
  if (q > 0 && q < 1) { c.save(); c.globalAlpha = 0.35 * Math.sin(Math.PI * q); c.fillStyle = "#fff"; c.fillRect(0, lerp(200, 1100, q), W, 3); c.restore(); }
}

// ------------------------------------------------------- B: six dots --
// But give them six dots... and they will read the whole world.
const CELL6 = [[350, 640], [350, 1010], [350, 1380], [730, 640], [730, 1010], [730, 1380]];
const SIXCLIPS = [["faces2", 0.5, 0.35], ["little", 0.5, 0.4], ["singing", 0.45, 0.3], ["fingertips", 0.58, 0.85], ["swings", 0.5, 0.45], ["library_sign", 0.5, 0.3]];
const WORLD = K.brailleLayout(["read the whole", "world in six", "dots ambubai", "braille library", "every girl can", "read the world"], 540, 960, 30);
function B(c, t) {
  bgBlue(c);
  const t0 = T.six, tw = Wd("l03", 0) - 0.1;            // the circles collapse into a braille cell at "and they..."
  const col = inOut(win(tw, tw + 0.45, t));
  const [sx, sy] = FX.shake(t, t0, 10, 0.3);
  c.save(); c.translate(sx, sy);
  FX.scribbles(c, 540, 1010, 430, 620, t, { n: 22, seed: 4, p: ss(t0, t0 + 0.3, t) * (1 - col), lw: 5 });
  CELL6.forEach(([x, y], i) => {
    const p = spring(t, t0 + 0.06 + i * 0.07, 0.5, 6, 8);
    if (p <= 0) return;
    const tx = 540 + (x - 540) * 0.16, ty = 560 + (y - 1010) * 0.16;
    const X = lerp(x, tx, col), Y = lerp(y, ty, col), R = lerp(165, 26, col) * clamp(p, 0, 1.15);
    const [nm, fx, fy] = SIXCLIPS[i];
    if (col < 0.98) FX.circle(c, v(nm, t), X, Y, R, { fx, fy, zoom: 1.25, border: lerp(10, 2, col), alpha: 1 - col * 0.6 });
    if (col > 0.3) FX.wdot(c, X, Y, R, ss(0.3, 0.9, col));
  });
  c.restore();
  FX.caps(c, "BUT GIVE THEM", 540, 230, { size: 40, alpha: (1 - col) * ss(V("l02"), V("l02") + 0.2, t) });
  FX.slam(c, t, { lines: ["SIX *DOTS.*"], x: 540, y: 420, size: 190, times: Ws("l02", [3, 4]), out: [tw - 0.1, tw + 0.2] });
  if (col > 0) {
    for (const d of WORLD.dots) {
      if (!d.on) continue;
      const dist = Math.hypot(d.x - 540, d.y - 960);
      FX.wdot(c, d.x, d.y + 40, 9, spring(t, tw + 0.25 + dist / 1400, 0.6, 5, 8) * 0.55);
    }
    c.save(); c.globalAlpha = col * 0.8; const g = c.createRadialGradient(540, 1350, 50, 540, 1350, 650);
    g.addColorStop(0, "rgba(8,80,170,0.95)"); g.addColorStop(1, "rgba(8,80,170,0)"); c.fillStyle = g; c.fillRect(0, 700, W, 1220); c.restore();
  }
  FX.caps(c, "AND THEY WILL READ", 540, 1140, { size: 40, alpha: ss(Wd("l03", 0), Wd("l03", 0) + 0.2, t) });
  FX.slam(c, t, { lines: ["THE WHOLE", "*WORLD.*"], x: 540, y: 1360, size: [200, 330], lh: [300], times: Ws("l03", [4, 5, 6]) });
  FX.flash(c, W, H, t, t0, 0.12, 0.7);
}

// ---------------------------------------------------------- C: 2007 --
// In 2007, their school shut down. Without warning.  One man refused to let it end.
function tape(c, y, rot, p, t, label) {
  if (p <= 0) return;
  c.save(); c.translate(540, y); c.rotate((rot * Math.PI) / 180);
  c.translate(lerp(-1700, 0, outQuint(clamp(p))), 0);
  c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 30; c.shadowOffsetY = 10;
  c.fillStyle = P.yellow; c.fillRect(-1100, -62, 2200, 124); c.shadowColor = "transparent";
  c.fillStyle = P.navy; c.font = D(86); c.textBaseline = "middle"; c.textAlign = "left";
  const s = (label + "   \u2022   ").repeat(8), off = (t * 140) % 600;
  c.fillText(s, -1100 - off, 4);
  c.restore();
}
function Cn(c, t) {
  bgNavy(c);
  const t07 = Wd("l04", 1), tShut = Wd("l04", 4), tMan = V("l05");
  const [sx, sy] = FX.shake(t, t07, 18, 0.35), [sx2, sy2] = FX.shake(t, tShut, 26, 0.5);
  c.save(); c.translate(sx + sx2, sy + sy2);
  const a07 = 1 - ss(tMan - 0.3, tMan, t);
  if (t >= t07 - 0.02 && a07 > 0) {
    const e = spring(t, t07 - 0.02, 0.45, 6, 9), sc = lerp(1.7, 1, clamp(e, 0, 1.1));
    c.save(); c.translate(540, 820); c.scale(sc, sc); c.globalAlpha = clamp(e * 3) * a07;
    c.font = D(470); c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = P.sky;
    c.fillStyle = `rgba(142,209,252,${0.12 + 0.88 * (1 - ss(tShut, tShut + 0.4, t))})`;
    c.fillText("2007", 0, 160); c.strokeText("2007", 0, 160); c.restore();
  }
  FX.caps(c, "KALABURAGI \u00b7 KARNATAKA", 540, 470, { size: 30, color: P.sky, alpha: ss(t07 + 0.1, t07 + 0.4, t) * a07 });
  const fall = inCubic(win(tMan - 0.25, tMan + 0.35, t));
  c.save(); c.translate(0, fall * 1400); c.rotate(fall * 0.08);
  tape(c, 760, -9, win(tShut - 0.05, tShut + 0.18, t), t, "SCHOOL CLOSED");
  tape(c, 980, 7, win(Wd("l04", 5) - 0.05, Wd("l04", 5) + 0.18, t), t, "NO SCHOOL");
  c.restore();
  c.restore();
  FX.slam(c, t, { lines: ["SHUT DOWN.", "*WITHOUT WARNING.*"], x: 540, y: 1400, size: [170, 110], lh: [140],
    times: Ws("l04", [4, 5, 6, 7]), out: [tMan - 0.3, tMan] });
  FX.flash(c, W, H, t, tShut, 0.1, 0.5, P.yellow);
  const la = ss(tMan - 0.1, tMan + 0.4, t);
  if (la > 0) {
    c.save(); const g = c.createRadialGradient(540, 760, 0, 540, 760, 520 * la);
    g.addColorStop(0, "rgba(255,212,59,0.55)"); g.addColorStop(1, "rgba(255,212,59,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    for (const at of [tMan, tMan + 0.7, tMan + 1.4]) {
      const q = win(at, at + 1.3, t);
      if (q > 0 && q < 1) { c.save(); c.globalAlpha = (1 - q) * 0.7; c.strokeStyle = P.yellow; c.lineWidth = 4; c.beginPath(); c.arc(540, 760, 30 + outCubic(q) * 260, 0, Math.PI * 2); c.stroke(); c.restore(); }
    }
    K.ink(c, 540, 760, 28 * la, P.yellow, la, 50);
  }
  FX.slam(c, t, { lines: ["ONE MAN", "*REFUSED* TO LET IT END."], x: 540, y: 1230, size: [250, 92], lh: [150],
    times: Ws("l05", [0, 1, 2, 3, 4, 5, 6]) });
  FX.caps(c, "MR. DATTU AGARWAL STEPPED FORWARD", 540, 1500, { size: 30, color: P.sky, alpha: ss(Wd("l05", 6), Wd("l05", 6) + 0.3, t) });
}

// ------------------------------------------------------- D: one room --
// It restarted in one room. One teacher. One student.
function Dn(c, t) {
  bgPale(c);
  const rows = [["ROOM.", Wd("l06", 4), 640], ["TEACHER.", Wd("l06", 6), 990], ["STUDENT.", Wd("l06", 8), 1340]];
  const exit = inCubic(win(T.drop - 0.5, T.drop - 0.2, t));
  c.save(); c.translate(-exit * 1300, 0);
  FX.slam(c, t, { lines: ["IT *RESTARTED* IN"], x: 540, y: 380, size: 130, color: P.navy, accent: P.blue, times: Ws("l06", [0, 1, 2]) });
  rows.forEach(([w, at, y]) => {
    const p = spring(t, at - 0.12, 0.45, 6, 9);
    if (p <= 0) return;
    const [sx, sy] = FX.shake(t, at - 0.12, 10, 0.25);
    c.save(); c.translate(sx, sy); c.globalAlpha = clamp(p * 3);
    const sc = lerp(1.6, 1, clamp(p, 0, 1.1));
    c.translate(160, y); c.scale(sc, sc); c.translate(-160, -y);
    c.font = D(330); c.fillStyle = P.blue; c.textAlign = "center"; c.fillText("1", 160, y + 120);
    c.font = D(190); const ww = c.measureText(w).width;
    FX.bar(c, 300, y - 66, ww + 40, 200, win(at, at + 0.3, t));
    c.fillStyle = P.navy; c.textAlign = "left"; c.fillText(w, 320, y + 110);
    c.restore();
  });
  FX.caps(c, "ANURADHA, THE FIRST STUDENT, JOINED ON 16 JULY 2007", 540, 1600, { size: 24, color: P.navy, tracking: 2, alpha: ss(Wd("l06", 8) + 0.3, Wd("l06", 8) + 0.7, t) * 0.75 });
  c.restore();
}

// ------------------------------------------------------------ E: 75+ --
// Today, more than seventy-five girls call it home.
function En(c, t) {
  if (t < T.ko) {
    const img = t < beat(T.drop + 0.5) ? v("faces2", t) : v("little", t);
    const ent = 1 - outCubic(win(T.drop - 0.2, T.drop, t));
    FX.full(c, img, W, H, { zoom: zoomPunch(t) * 1.05, fx: 0.5, fy: 0.4, dx: ent * 900, blur: ent * 20 });
    FX.shade(c, W, H, 1100, 0.7);
    FX.slam(c, t, { lines: ["TODAY"], x: 540, y: 1560, size: 200, times: [V("l07")] });
    FX.flash(c, W, H, t, T.drop, 0.12, 0.8);
    return;
  }
  const ws = v("whole_school", t);
  const grow = inCubic(win(Wd("l07", 7) + 0.4, Wd("l07", 7) + 1.1, t));      // 75+ swallows the frame
  if (grow >= 0.999) { FX.full(c, ws, W, H, { zoom: 1.0, fy: 0.5 }); return; }
  bgBlue(c);
  FX.scribbles(c, 540, 760, 380, 560, t, { n: 18, seed: 9, p: ss(T.ko, T.ko + 0.3, t) * (1 - grow) });
  const n = Math.round(lerp(1, 75, outCubic(win(T.ko, T.ko + 0.55, t))));
  const sc = (1 + 0.04 * pulse(t, 6)) * lerp(1, 14, grow * grow);
  const e = spring(t, T.ko, 0.5, 6, 8);
  FX.knock(c, W, H, ws, n + "+", 540, 1010, 640, { scale: sc * lerp(1.4, 1, clamp(e, 0, 1.1)), stroke: grow < 0.2 ? 8 : 0, fy: 0.5, alpha: clamp(e * 3) });
  if (grow > 0.5) FX.full(c, ws, W, H, { alpha: ss(0.5, 1, grow) });
  if (grow < 0.3) {
    c.save(); c.globalAlpha = 1 - grow / 0.3;
    FX.caps(c, "TODAY, MORE THAN", 540, 300, { size: 40 });
    FX.slam(c, t, { lines: ["GIRLS CALL IT", "*HOME.*"], x: 540, y: 1320, size: [140, 300], lh: [290], times: Ws("l07", [4, 5, 6, 7]) });
    c.restore();
  }
  FX.flash(c, W, H, t, T.ko, 0.1, 0.6);
}

// -------------------------------------------------------- F: library --
// And on the nineteenth of December, 2024, they opened their very own Braille library.
function calendar(c, x, y, s, rot, p, yearP) {
  if (p <= 0) return;
  c.save(); c.translate(x, y); c.rotate((rot * Math.PI) / 180); c.scale(s * clamp(p, 0, 1.2), s * clamp(p, 0, 1.2));
  c.shadowColor = "rgba(0,0,0,0.4)"; c.shadowBlur = 50; c.shadowOffsetY = 24;
  c.fillStyle = "#fff"; K.rrect(c, -250, -280, 500, 560, 40); c.fill(); c.shadowColor = "transparent";
  c.save(); K.rrect(c, -250, -280, 500, 560, 40); c.clip(); c.fillStyle = P.blue; c.fillRect(-250, -280, 500, 130); c.restore();
  c.fillStyle = "#fff"; c.font = S(48, 800); c.textAlign = "center"; c.letterSpacing = "8px"; c.fillText("DECEMBER", 6, -198); c.letterSpacing = "0px";
  c.fillStyle = P.navy; c.font = D(300); c.fillText("19", 0, 110);
  if (yearP > 0) { c.globalAlpha = clamp(yearP * 2); c.fillStyle = P.blue; c.font = D(110); c.fillText("2024", 0, 240); }
  c.globalAlpha = 1; c.fillStyle = "#d8e4f2"; for (const rx of [-130, 130]) { c.beginPath(); c.arc(rx, -280, 18, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function Fn(c, t) {
  let img, fy = 0.5, zoom = zoomPunch(t);
  if (t < T.lamp) { img = v("whole_school", t); zoom = 1; }
  else if (t < T.ribbon) { img = v("lamp", t); fy = 0.45; zoom *= 1.08; }
  else if (t < T.lib) { img = v("ribbon", t); fy = 0.35; zoom *= 1.12; }
  else { img = v("library_sign", t); fy = 0.3; }
  const whip = t >= T.lamp && t < T.lamp + 0.18 ? 1 - win(T.lamp, T.lamp + 0.18, t) : 0;
  FX.full(c, img, W, H, { zoom, fy, dx: whip * 300, blur: whip * 22, dim: t < T.lamp ? 0.35 : t >= T.lib ? 0.42 : 0.1 });
  const pc = spring(t, T.cal, 0.6, 6, 7);
  const toCorner = inOut(win(T.lamp - 0.2, T.lamp + 0.2, t));
  if (t < T.lib) {
    calendar(c, lerp(540, 200, toCorner), lerp(900, 330, toCorner), lerp(1.0, 0.42, toCorner), lerp(-5, -8, toCorner), pc,
      win(Wd("l08", 6) - 0.05, Wd("l08", 6) + 0.15, t));
    const [sx] = FX.shake(t, T.cal, 14, 0.3);
    if (t < T.lamp) FX.caps(c, "AND ON", 540 + sx, 470, { size: 40, alpha: ss(V("l08"), V("l08") + 0.2, t) * (1 - toCorner) });
  }
  if (t >= T.ribbon && t < T.lib) {
    FX.loop(c, 560, 990, 210, 140, win(T.ribbon + 0.1, T.ribbon + 0.6, t), P.yellow, 10, 5);
    FX.shade(c, W, H, 1250, 0.6);
    FX.pill(c, 760, 1360, 440, 140, spring(t, Wd("l08", 8), 0.5, 6, 8), -6, P.yellow, (g) => {
      g.fillStyle = P.navy; g.font = D(96); g.textAlign = "center"; g.fillText("OPENED!", 0, 34); });
    FX.caps(c, "THEY OPENED THEIR VERY OWN", 540, 1620, { size: 36, alpha: ss(Wd("l08", 7), Wd("l08", 7) + 0.2, t) });
  }
  if (t >= T.lib) {
    FX.slam(c, t, { lines: ["BRAILLE", "*LIBRARY*"], x: 540, y: 1130, size: 300, lh: [280], times: Ws("l08", [12, 13]) });
    const lay = K.brailleLayout(["braille library"], 540, 1290, 22);
    let ci = -1, last = "";
    for (const d of lay.dots) { if (d.cell !== last) { ci++; last = d.cell; } if (d.on) FX.wdot(c, d.x, d.y, 8, spring(t, Wd("l08", 13) + 0.2 + ci * 0.04, 0.5, 5, 8)); }
    FX.flash(c, W, H, t, T.lib, 0.12, 0.6);
  }
  FX.flash(c, W, H, t, T.ribbon, 0.08, 0.5);
}

// -------------------------------------------------------- G: shelves --
// Shelves of books they can read on their own.
function Gn(c, t) {
  bgPale(c);
  const p1 = spring(t, T.shelves + 0.02, 0.7, 6, 7), p2 = spring(t, T.shelves + 0.55, 0.7, 6, 7);
  FX.caps(c, "SHELVES OF BOOKS", 540, 250, { size: 40, color: P.navy, alpha: ss(V("l09"), V("l09") + 0.2, t) });
  FX.slam(c, t, { lines: ["THEY CAN READ"], x: 540, y: 430, size: 170, color: P.navy, times: Ws("l09", [3, 4, 5]) });
  if (p1 > 0) FX.polaroid(c, v("shelves", t), 400 - (1 - p1) * 900, 790, 690, 500, { rot: -5 + (1 - p1) * -10, fy: 0.4, zoom: 1.04 });
  if (p2 > 0) FX.polaroid(c, v("fingertips", t), 700 + (1 - p2) * 900, 1180, 520, 600, { rot: 5 + (1 - p2) * 10, fx: 0.58, fy: 0.95, zoom: 1.5 });
  const na = ss(T.shelves + 1.0, T.shelves + 1.4, t);
  if (na > 0) {
    K.label(c, "by touch!", 230, 1300, { font: "700 64px CaveatV", color: P.blue, alpha: na });
    K.arrow(c, 300, 1250, 430, 1150, win(T.shelves + 1.05, T.shelves + 1.4, t), P.blue, 5, -0.3);
  }
  FX.slam(c, t, { lines: ["_ON THEIR OWN._"], x: 540, y: 1740, size: 170, times: Ws("l09", [6, 7, 8]), boxText: P.navy });
}

// ------------------------------------------------------ H: top class --
// Girls from here top their class.
function Hn(c, t) {
  bgBlue(c);
  const p = spring(t, T.top, 0.6, 6, 7);
  FX.scribbles(c, 540, 760, 400, 600, t, { n: 20, seed: 12, p: ss(T.top, T.top + 0.3, t) });
  FX.circle(c, v("medals", t), 540, 760, 380 * clamp(p, 0, 1.1), { fx: 0.55, fy: 0.4, zoom: 1.3 * zoomPunch(t), border: 14 });
  FX.sticker(c, 860, 440, 120, spring(t, Wd("l10", 3) + 0.25, 0.5, 6, 8), 10, P.yellow, (g) => {
    g.fillStyle = P.navy; g.textAlign = "center"; g.font = D(84); g.fillText("87%", 0, 22); g.font = S(20, 800); g.fillText("SHRUTHI", 0, 58); });
  FX.pill(c, 270, 1110, 380, 110, spring(t, Wd("l10", 5), 0.5, 6, 8), -6, "#fff", (g) => {
    g.fillStyle = P.blue; g.textAlign = "center"; g.font = D(64); g.fillText("92.35%", 0, 18); g.font = S(18, 800); g.fillStyle = P.navy; g.fillText("DEEPA NAYAK \u00b7 CLASS 10", 0, 44); });
  FX.caps(c, "GIRLS FROM HERE", 540, 1310, { size: 42, alpha: ss(V("l10"), V("l10") + 0.2, t) });
  FX.slam(c, t, { lines: ["*TOP* THEIR", "CLASS."], x: 540, y: 1520, size: 230, lh: [220], times: Ws("l10", [3, 4, 5]) });
}

// ----------------------------------------------------------- I: sing --
// They sing on stage.
function In(c, t) {
  FX.full(c, v("singing", t), W, H, { zoom: 1.12 + 0.05 * win(T.sing, T.dream, t), fx: 0.5, fy: 0.3 });
  FX.shade(c, W, H, 950, 0.9);
  for (let i = 0; i < 7; i++) {
    const r = rnd(i + 3), at = T.sing + 0.3 + i * 0.42, q = win(at, at + 2.2, t);
    if (q > 0 && q < 1) FX.note(c, 120 + r() * 840 + Math.sin(q * 6 + i) * 30, lerp(1050, 300, q), 1.6 + r(), i % 2 ? P.yellow : "#fff", Math.sin(Math.PI * q));
  }
  FX.slam(c, t, { lines: ["THEY SING", "*ON STAGE.*"], x: 540, y: 1430, size: 230, lh: [220], times: Ws("l11", [0, 1, 2, 3]) });
  FX.caps(c, "DEEPA NAYAK WON AWARDS FOR HER SINGING", 540, 1760, { size: 26, tracking: 2, alpha: ss(Wd("l11", 3) + 0.6, Wd("l11", 3) + 1.0, t) * 0.85 });
  FX.flash(c, W, H, t, T.sing, 0.1, 0.6);
}

// ---------------------------------------------------------- J: dream --
// They dream of teaching English.
function Jn(c, t) {
  FX.full(c, v("reading", t), W, H, { zoom: 1.05 + 0.1 * win(T.dream, T.doors, t), fx: 0.55, fy: 0.55 });
  FX.shade(c, W, H, 900, 0.92);
  FX.caps(c, "THEY DREAM OF", 540, 1260, { size: 44, alpha: ss(Wd("l12", 1), Wd("l12", 1) + 0.2, t) });
  FX.slam(c, t, { lines: ["TEACHING", "*ENGLISH.*"], x: 540, y: 1480, size: 250, lh: [235], times: Ws("l12", [3, 4]) });
  K.scribble(c, 230, 860, 1745, win(Wd("l12", 4) + 0.2, Wd("l12", 4) + 0.7, t), P.yellow, 10, 6);
  FX.caps(c, "SHRUTHI IS STUDYING TO BECOME AN ENGLISH PROFESSOR", 540, 1820, { size: 22, tracking: 2, alpha: ss(Wd("l12", 4) + 0.5, Wd("l12", 4) + 0.9, t) * 0.85 });
}

// ---------------------------------------------------------- K: doors --
// Every book on these shelves opens a door.
function Kn(c, t) {
  const op = inOut(win(T.open, T.open + 0.7, t));
  FX.full(c, v("swings", t), W, H, { zoom: 1.15 - 0.1 * op, fy: 0.45 });
  if (op > 0) {
    c.save(); c.globalAlpha = (1 - op) * 0.9; const g = c.createRadialGradient(540, 900, 0, 540, 900, 900);
    g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }
  for (const side of [-1, 1]) {
    const w = 540 * (1 - op * 0.92);
    if (w < 2) continue;
    c.save();
    const x = side < 0 ? 0 : W - w;
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, side < 0 ? "#0A2346" : "#0F3363"); g.addColorStop(1, side < 0 ? "#0F3363" : "#0A2346");
    c.fillStyle = g; c.fillRect(x, 0, w, H);
    c.strokeStyle = "rgba(142,209,252,0.25)"; c.lineWidth = 4;
    c.strokeRect(x + w * 0.12, 220, w * 0.76, 640); c.strokeRect(x + w * 0.12, 1000, w * 0.76, 700);
    c.fillStyle = P.yellow; c.beginPath(); c.arc(side < 0 ? x + w - 50 : x + 50, 1300, Math.max(0.1, 16 * (1 - op)), 0, Math.PI * 2); c.fill();
    c.restore();
  }
  const closedA = 1 - ss(T.open - 0.05, T.open + 0.2, t);
  FX.caps(c, "ON THESE SHELVES", 540, 1120, { size: 40, alpha: closedA * ss(Wd("l13", 2), Wd("l13", 2) + 0.2, t) });
  FX.slam(c, t, { lines: ["EVERY BOOK"], x: 540, y: 960, size: 220, times: Ws("l13", [0, 1]), out: [T.open - 0.05, T.open + 0.2] });
  if (op > 0 && op < 1) for (let i = 0; i < 40; i++) {
    const r = rnd(i + 50), a = r() * Math.PI * 2, d = op * (300 + r() * 900);
    FX.wdot(c, 540 + Math.cos(a) * d, 960 + Math.sin(a) * d * 1.4, 8 + r() * 10, (1 - op) * 1.2, i % 3 ? "#fff" : P.yellow);
  }
  FX.shade(c, W, H, 1200, 0.75 * op);
  FX.slam(c, t, { lines: ["OPENS A *DOOR.*"], x: 540, y: 1640, size: 168, times: Ws("l13", [5, 6, 7]) });
  FX.flash(c, W, H, t, T.doors, 0.08, 0.4);
}

// ------------------------------------------------------- L: montage --
function Ln(c, t) {
  let i = 0; for (let k = 0; k < MONT_T.length; k++) if (t >= MONT_T[k]) i = k;
  const img = v(MONT[i].name, t);
  if (i % 2 === 1) {
    bgBlue(c);
    FX.scribbles(c, 540, 900, 470, 640, t, { n: 18, seed: 20 + i });
    const p = spring(t, MONT_T[i], 0.35, 7, 9), s = lerp(0.85, 1, clamp(p, 0, 1.1));
    c.save(); c.translate(540, 900); c.rotate((i % 4 === 1 ? -4 : 4) * Math.PI / 180); c.scale(s, s);
    K.photo(c, img, 0, 0, 860, 1080, { border: 16, radius: 30, fy: 0.45, zoom: 1.05 }); c.restore();
  } else {
    FX.full(c, img, W, H, { zoom: 1.12 * zoomPunch(t), fy: 0.45 });
  }
  FX.shade(c, W, H, 1150, 0.8);
  FX.slam(c, t, { lines: ["THEIR STORY", "IS JUST", "*BEGINNING.*"], x: 540, y: 1430, size: [150, 150, 190], lh: [150, 180],
    times: [MONT_T[2], MONT_T[3], MONT_T[4], MONT_T[4] + 0.2, MONT_T[5]] });
  FX.flash(c, W, H, t, MONT_T[i], 0.07, 0.35);
}

// ----------------------------------------------------------- M: cta --
// Help us fill them. Gift a Braille book.
const TY = K.brailleLayout(["thank you"], 540, 170, 16);
function Mn(c, t) {
  bgBlue(c);
  const p1 = spring(t, T.cta + 0.25, 0.6, 6, 7), p2 = spring(t, T.cta + 0.45, 0.6, 6, 7);
  FX.scribbles(c, 540, 980, 320, 500, t, { n: 22, seed: 31, p: ss(T.cta + 0.2, T.cta + 0.5, t) });
  FX.circle(c, v("wide_group", t), 400, 980, 240 * clamp(p1, 0, 1.1), { fy: 0.5, zoom: 1.4, border: 12 });
  FX.circle(c, v("shelves", t), 690, 980, 220 * clamp(p2, 0, 1.1), { fy: 0.4, zoom: 1.3, border: 12 });
  FX.caps(c, "HELP US", 540, 330, { size: 48, alpha: ss(V("l14"), V("l14") + 0.2, t) });
  FX.slam(c, t, { lines: ["FILL", "*THE SHELVES.*"], x: 540, y: 520, size: [190, 150], lh: [160], times: Ws("l14", [2, 3, 3]) });
  const bp = spring(t, Wd("l14", 4) - 0.05, 0.5, 6, 8);
  const tp = Wd("l14", 7) + 0.15;
  const press = t > tp ? 1 - 0.06 * Math.exp(-(t - tp) * 8) : 1;
  FX.pill(c, 540, 1345, 860, 170, bp * press, 0, P.yellow, (g) => {
    g.fillStyle = P.navy; g.font = D(100); g.textAlign = "center"; g.fillText("GIFT A BRAILLE BOOK", 0, 36); });
  const q = win(tp, tp + 0.75, t);
  if (q > 0 && q < 1) { c.save(); c.globalAlpha = 1 - q; c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.ellipse(540, 1345, 440 + q * 120, 90 + q * 60, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  let ci = -1, last = "";
  for (const d of TY.dots) { if (d.cell !== last) { ci++; last = d.cell; } if (d.on) FX.wdot(c, d.x, d.y, 6, spring(t, 55.6 + ci * 0.05, 0.5, 5, 8)); }
  const e = spring(t, 55.5, 0.6, 6, 7), a2 = ss(55.8, 56.2, t), a3 = ss(56.0, 56.4, t);
  if (e > 0) { c.save(); c.globalAlpha = clamp(e * 2); c.translate(540, 1550); c.scale(clamp(e, 0, 1.1), clamp(e, 0, 1.1));
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 68, 0, Math.PI * 2); c.fill(); c.drawImage(IMG.logo, -62, -62, 124, 124); c.restore(); }
  FX.caps(c, "MATHOSHREE AMBUBAI RESIDENTIAL SCHOOL", 540, 1680, { size: 26, tracking: 2, alpha: a2 });
  FX.caps(c, "FOR BLIND GIRLS \u00b7 KALABURAGI", 540, 1716, { size: 26, tracking: 2, alpha: a2 });
  K.label(c, "ambubaischoolforblindgirls.org", 540, 1782, { font: S(38, 800), color: P.yellow, alpha: a3 });
  K.label(c, "Donations are eligible for tax exemption under 80G", 540, 1828, { font: S(24, 500), color: "#fff", alpha: a3 * 0.75 });
  FX.flash(c, W, H, t, T.cta, 0.1, 0.5);
}

// ------------------------------------------------------------ sequencer --
const SCENES = [
  [0, T.six, A], [T.six, T.dark, B], [T.dark, T.room, Cn], [T.room, T.drop - 0.2, Dn], [T.drop - 0.2, T.lib0, En],
  [T.lib0, T.shelves, Fn], [T.shelves, T.top, Gn], [T.top, T.sing, Hn], [T.sing, T.dream, In], [T.dream, T.doors, Jn],
  [T.doors, T.mont, Kn], [T.mont, T.cta, Ln], [T.cta, 60.5, Mn],
];
function reset(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none"; g.globalCompositeOperation = "source-over"; g.shadowColor = "transparent"; g.letterSpacing = "0px"; }
async function renderAt(t) {
  await K.vidPreload(SH, t);
  reset(c);
  for (const [a, b, fn] of SCENES) {
    if (t < a || t >= b) continue;
    if (fn === Dn && t < T.room + 0.5) {          // the one light opens into the "one room" scene
      Cn(c, t); reset(c);
      c.save(); K.clipCircle(c, 540, 760, 2100 * inCubic(win(T.room, T.room + 0.5, t)) + 10); fn(c, t); c.restore();
    } else fn(c, t);
    reset(c); break;
  }
  K.vignette(c, W, H, 0.16);
  K.grain(c, W, H, t, 0.075);
}
window.renderAt = renderAt;
window.SLIDE_INFO = { dur: TL.dur, fps: TL.fps, w: W, h: H };
window.T_CUTS = T;
window.stageReady = Promise.all([K.loadFonts(), document.fonts.load(D(100)), K.loadImages({ logo: "../build/img/logo.png" })])
  .then(() => renderAt(0));
})();
