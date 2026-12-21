// SOUND FX SaaS & UI Motion reel. Solid black, white UI. Layout: condensed title, a small white-line app whose every
// interaction is driven by one sound, an edit timeline of the real clips crossing a playhead, now-playing, watermark.
// renderAt(t) on a 1080x1920 canvas. Data injected by render.js: TL (timeline), M (meters), P (peaks by sound id).
"use strict";
const cv = document.getElementById("c");
const g = cv.getContext("2d");
const W = 1080, H = 1920, CX = 540, CY = 792;      // UI stage centre
const STAGE = 0.86;                                 // UI drawn at 86% so it sits between title and timeline
const PX = 540, S = 300, LANES = [1128, 1240], CH = 92;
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
const frame = (t) => clamp(Math.round(t * TL.fps), 0, M.level.length - 1);

function txt(s, x, y, size, color, font = BODY, weight = 400, align = "center", spacing = 0) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.letterSpacing = `${spacing}px`; g.fillText(s, x, y); g.letterSpacing = "0px";
}
function fit(s, maxW, size, font = HEAD) { g.font = `400 ${size}px ${font}`; const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size; }
function box(x, y, w, h, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, h / 2, w / 2));
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function bar(x, y, w, a = 0.35, h = 14) { g.save(); g.globalAlpha *= a; g.fillStyle = WHITE; g.beginPath(); g.roundRect(x, y - h / 2, w, h, h / 2); g.fill(); g.restore(); }
function circle(x, y, r, stroke = 1, fill = 0, lw = 3) {
  g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill > 0) { g.save(); g.globalAlpha *= fill; g.fillStyle = WHITE; g.fill(); g.restore(); }
  if (stroke > 0) { g.save(); g.globalAlpha *= stroke; g.strokeStyle = WHITE; g.lineWidth = lw; g.stroke(); g.restore(); }
}
function cursor(x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(12, 35); g.lineTo(21, 54); g.lineTo(29, 50); g.lineTo(20, 32); g.lineTo(36, 32); g.closePath();
  g.fillStyle = WHITE; g.fill(); g.strokeStyle = "#000"; g.lineWidth = 3; g.stroke(); g.restore();
}
const E = (k) => EV[k];
const U = (k, t) => t - EV[k].hit;
const steps = (k, t) => EV[k].onsets.filter((o) => o <= t).length;

// ---------------------------------------------------------------- scenes
const SC = {};

SC.button = (t) => {
  const uh = U("hover", t), uc = U("click", t), ul = U("loading", t), ud = U("done", t);
  const shrink = sine(ul / 0.3);
  const w = lerp(440, 128, shrink), h = 128 - 0 * shrink;
  const press = 1 - 0.05 * Math.exp(-Math.max(0, uc) / 0.1) * (uc >= 0 ? 1 : 0);
  const fill = uc >= 0 && ul < 0 ? 0.15 + 0.75 * Math.exp(-uc / 0.12) : (uh >= 0 ? 0.08 : 0.03);
  const dpop = ud >= 0 ? 1 + 0.08 * pop(ud, 0.25) : 1;
  g.save(); g.translate(CX, CY); g.scale(press * dpop, press * dpop);
  if (ud < 0) {
    box(0, 0, w, h, 64, uh >= 0 ? 1 : 0.6, fill);
    g.save(); g.globalAlpha *= 1 - shrink; txt("Get started", 0, 2, 46, WHITE, BODY, 500); g.restore();
    if (ul >= 0) {   // spinner, its brightness pulsing with each data tick
      const a = t * 7, lit = 0.6 + 0.4 * Math.exp(-(t - (E("loading").onsets.filter((o) => o <= t).at(-1) ?? -9)) / 0.05);
      g.save(); g.globalAlpha *= shrink * lit; g.strokeStyle = WHITE; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.arc(0, 0, 30, a, a + 4.2); g.stroke(); g.restore();
    }
  } else {
    circle(0, 0, 64, 1, 1);
    const k = sine(ud / 0.3);
    g.save(); g.strokeStyle = "#000"; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
    const pts = [[-24, 2], [-6, 20], [27, -16]], L1 = 25.5, L2 = 49.2, L = (L1 + L2) * k;
    g.beginPath(); g.moveTo(...pts[0]);
    if (L <= L1) g.lineTo(lerp(pts[0][0], pts[1][0], L / L1), lerp(pts[0][1], pts[1][1], L / L1));
    else { g.lineTo(...pts[1]); g.lineTo(lerp(pts[1][0], pts[2][0], (L - L1) / L2), lerp(pts[1][1], pts[2][1], (L - L1) / L2)); }
    g.stroke(); g.restore();
    if (ud > 0) circle(0, 0, 64 + eOut(ud / 0.7) * 90, 2, 0, 2.5 * (1 - clamp(ud / 0.7)));
  }
  g.restore();
  // cursor glides in, hovers, clicks, then leaves
  const k = sine((t + 0.1) / (E("hover").hit + 0.1)), out = sine((t - E("done").hit) / 0.5);
  const cx = lerp(880, 620, k) + out * 300, cy = lerp(1000, 800, k) + out * 120;
  const cs = 1 - 0.12 * (uc >= 0 ? Math.exp(-uc / 0.09) : 0);
  g.save(); g.globalAlpha *= 1 - out; cursor(cx, cy, cs); g.restore();
};

SC.settings = (t) => {
  box(CX, CY, 780, 500, 40, 0.45, 0.03, 2.5);
  // row 1: toggle
  txt("Notifications", CX - 330, CY - 150, 40, WHITE, BODY, 500, "left");
  const k = sine(U("toggle", t) / 0.22);
  box(CX + 260, CY - 150, 136, 74, 37, 1, 0.1 + 0.8 * k);
  circle(CX + 260 + lerp(-31, 31, k), CY - 150, 27, k > 0.5 ? 0 : 1, k > 0.5 ? 0 : 1, 3);
  if (k > 0.5) { g.save(); g.fillStyle = "#000"; g.beginPath(); g.arc(CX + 260 + lerp(-31, 31, k), CY - 150, 27, 0, 7); g.fill(); g.restore(); }
  // row 2: slider, one step per tick
  txt("Volume", CX - 330, CY - 30, 40, WHITE, BODY, 500, "left");
  const n = E("slider").onsets.length, st = steps("slider", t);
  const last = E("slider").onsets[st - 1] ?? -9, prog = clamp((st - 1 + sine((t - last) / 0.05)) / (n - 1));
  const x0 = CX - 330, x1 = CX + 330, kx = lerp(x0 + 10, x1 - 10, t < E("slider").start ? 0.12 : lerp(0.12, 0.88, prog));
  bar(x0, CY + 40, x1 - x0, 0.25, 12); bar(x0, CY + 40, kx - x0, 1, 12);
  for (let i = 0; i < 12; i++) { const x = lerp(x0, x1, i / 11); g.fillStyle = x <= kx ? "#000" : "rgba(255,255,255,0.4)"; g.fillRect(x - 1, CY + 36, 2, 8); }
  circle(kx, CY + 40, 24, 1, 1);
  // row 3: picker wheel, one item per tick
  txt("Remind me", CX - 330, CY + 160, 40, WHITE, BODY, 500, "left");
  const items = ["7:00", "7:15", "7:30", "7:45", "8:00", "8:15", "8:30", "8:45", "9:00", "9:15", "9:30", "9:45", "10:00", "10:15", "10:30", "10:45"];
  const pn = steps("picker", t), plast = E("picker").onsets[pn - 1] ?? -9, pos = Math.max(0, pn - 1) + (pn ? sine((t - plast) / 0.06) : 0);
  box(CX + 230, CY + 160, 200, 64, 16, 0.6, 0.06, 2);
  g.save(); g.beginPath(); g.rect(CX + 120, CY + 70, 220, 180); g.clip();
  for (let i = 0; i < items.length; i++) {
    const y = CY + 160 + (i - pos) * 56, d = Math.abs(i - pos);
    if (d > 2) continue;
    txt(items[i], CX + 230, y + 2, d < 0.5 ? 40 : 32, d < 0.5 ? WHITE : "rgba(255,255,255,0.35)", BODY, 500);
  }
  g.restore();
};

function card(x, y, w, h, title, a = 1, lines = 3) {
  g.save(); g.globalAlpha *= a;
  box(x, y, w, h, 34, 1, 0.06);
  circle(x - w / 2 + 70, y - h / 2 + 72, 30, 0.9, 0.15, 2.5);
  txt(title, x - w / 2 + 120, y - h / 2 + 72, 40, WHITE, BODY, 500, "left");
  for (let i = 0; i < lines; i++) bar(x - w / 2 + 40, y - h / 2 + 150 + i * 44, (w - 80) * [1, 0.82, 0.6][i % 3], 0.3);
  g.restore();
}
SC.cards = (t) => {
  const us = U("sheet", t), u1 = U("swipe1", t), u2 = U("swipe2", t), un = U("snap", t), ud = U("drop", t);
  const enter = eOut(us / 0.36), settle = us > 0.36 ? Math.exp(-(us - 0.36) / 0.08) * Math.sin((us - 0.36) * 40) * 8 : 0;
  const sw = (u) => sine((u + 0.14) / 0.32);
  const k1 = sw(u1), k2 = sw(u2);
  const cards = [
    { x: CX - k1 * 900, y: CY + (1 - enter) * 700 + settle, title: "Weekly report" },
    { x: CX + (1 - k1) * 900 - k2 * 900, y: CY, title: "Design review" },
    { x: CX + (1 - k2) * 900, y: CY, title: "Launch plan" },
  ];
  cards.forEach((c, i) => { if (c.x > -500 && c.x < W + 500 && (i || us > -0.05)) card(c.x, c.y, 640, 400, c.title, 1, i === 2 ? 1 : 3); });
  // the chip zips into its slot on the last card, then a note drops in
  if (u2 > 0.1) {
    const slot = [cards[2].x - 150, CY + 40];
    const snapK = un < 0 ? 0 : sine(un / 0.12);
    const sq = un >= 0.12 ? 1 + 0.12 * pop(un - 0.12, 0.16) : 1;
    g.save(); g.setLineDash(un >= 0.12 ? [] : [10, 10]); box(slot[0], slot[1], 230, 70, 35, 0.55, 0, 2.5); g.restore();
    const cx = lerp(CX - 360, slot[0], snapK), cy = lerp(CY + 300, slot[1], snapK);
    g.save(); g.translate(cx, cy); g.scale(sq, sq); box(0, 0, 230, 70, 35, 1, un >= 0.12 ? 1 : 0.12);
    txt("Design", 0, 2, 32, un >= 0.12 ? "#000" : WHITE, BODY, 600); g.restore();
    if (ud > -0.3) {
      const fall = eIn((ud + 0.3) / 0.3), squash = ud >= 0 ? 0.12 * Math.exp(-ud / 0.06) : 0;
      g.save(); g.translate(cards[2].x + 130, lerp(CY - 700, CY + 40, fall)); g.scale(1 + squash, 1 - squash);
      box(0, 0, 230, 70, 35, 1, 0.12); txt("Today", 0, 2, 32, WHITE, BODY, 600); g.restore();
    }
  }
};

SC.modal = (t) => {
  for (let i = 0; i < 4; i++) bar(CX - 380, CY - 220 + i * 70, [700, 520, 640, 420][i], 0.1, 26);
  const uo = U("open", t), ue = U("error", t), ur = U("retry", t), uc = U("close", t);
  if (uo < -0.05 || uc > 0.3) return;
  const grow = uo < 0.3 ? lerp(0.55, 1, sine(uo / 0.3)) : 1 + 0.04 * pop(uo - 0.3, 0.18);
  const shut = uc >= 0 ? sine(uc / 0.22) : 0;
  const shake = ue >= 0 ? Math.sin(ue * 46) * 26 * Math.exp(-ue / 0.14) : 0;
  g.save(); g.globalAlpha *= clamp(uo / 0.12) * (1 - shut);
  g.fillStyle = "rgba(0,0,0,0.75)"; g.fillRect(-W, CY - 270, 3 * W, 540);
  g.translate(CX + shake, CY); const s = grow * (1 - 0.12 * shut); g.scale(s, s);
  g.fillStyle = "#000"; g.beginPath(); g.roundRect(-320, -220, 640, 440, 40); g.fill();
  box(0, 0, 640, 440, 40, 1, 0.05);
  txt("Sign in", -260, -140, 48, WHITE, BODY, 600, "left");
  const err = ue >= 0 && ur < 0;
  box(0, -30, 520, 86, 20, err ? 1 : 0.5, err ? 0.08 : 0.03, err ? 4 : 2.5);
  txt("••••••••", -230, -28, 40, WHITE, BODY, 500, "left");
  if (err) txt("Wrong password", -250, 40, 28, GREY, BODY, 500, "left");
  const pr = ur >= 0 ? 1 - 0.05 * Math.exp(-ur / 0.1) : 1, fl = ur >= 0 ? 0.35 + 0.65 * Math.exp(-ur / 0.15) : 0.9;
  g.save(); g.translate(0, 135); g.scale(pr, pr); box(0, 0, 520, 90, 45, 1, fl); txt("Continue", 0, 2, 38, "#000", BODY, 600); g.restore();
  g.restore();
};

SC.message = (t) => {
  const uk = U("keys", t), us = U("send", t), un = U("notif", t);
  const text = "Ship it today";
  const n = Math.min(text.length, Math.round(steps("keys", t) * text.length / E("keys").onsets.length));
  const lift = sine(us / 0.32);
  // sent bubble flies up out of the input
  box(CX, CY + 190, 780, 110, 55, 0.55, 0.04, 2.5);
  circle(CX + 330, CY + 190, 36, 1, us >= 0 && us < 0.25 ? 1 : 0.15);
  g.save(); g.strokeStyle = us >= 0 && us < 0.25 ? "#000" : WHITE; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.moveTo(CX + 330, CY + 205); g.lineTo(CX + 330, CY + 175); g.moveTo(CX + 318, CY + 187); g.lineTo(CX + 330, CY + 175); g.lineTo(CX + 342, CY + 187); g.stroke(); g.restore();
  if (us < 0) {
    txt(text.slice(0, n), CX - 340, CY + 192, 40, WHITE, BODY, 500, "left");
    g.font = `500 40px ${BODY}`; const w = g.measureText(text.slice(0, n)).width;
    if (Math.floor(t * 2.4) % 2 === 0) { g.fillStyle = WHITE; g.fillRect(CX - 334 + w, CY + 168, 3, 48); }
  } else {
    const y = lerp(CY + 190, CY + 20, lift), x = lerp(CX - 160, CX + 180, lift);
    g.save(); g.translate(x, y); box(0, 0, 360, 96, 48, 1, lerp(0, 1, lift)); txt(text, 0, 2, 38, lift > 0.5 ? "#000" : WHITE, BODY, 600); g.restore();
  }
  // reply notification drops in
  if (un >= -0.05) {
    const y = lerp(CY - 520, CY - 190, back(un / 0.4, 1.2));
    g.save(); g.translate(CX, y);
    g.fillStyle = "#000"; g.beginPath(); g.roundRect(-380, -70, 760, 140, 36); g.fill();
    box(0, 0, 760, 140, 36, 1, 0.1);
    box(-300, 0, 84, 84, 22, 0, 1); txt("FX", -300, 2, 34, "#000", BODY, 700);
    txt("Maya", -235, -24, 34, WHITE, BODY, 600, "left"); txt("Looks great, ship it", -235, 22, 30, GREY, BODY, 500, "left");
    txt("now", 350, -24, 24, GREY, BODY, 500, "right");
    g.restore();
  }
};

SC.metrics = (t) => {
  const e = E("count"), uc = t - e.start, k = clamp(uc / 1.28);
  const val = Math.round((1 - Math.pow(1 - k, 2.4)) * 1248) * 10;
  const done = uc >= 1.3, ds = done ? 1 + 0.05 * pop(uc - 1.3, 0.2) : 1;
  g.save(); g.translate(CX, CY - 150); g.scale(ds, ds);
  txt(uc >= 0 ? val.toLocaleString("en-US") : "0", 0, 0, 150, done ? WHITE : "rgba(255,255,255,0.85)", BODY, 500); g.restore();
  txt("active users this week", CX, CY - 55, 34, GREY, BODY, 500);
  // morph: a dot grows into the growth pill
  const um = U("morph", t), mk = sine(um / 0.6), wob = um >= 0 ? 1 + 0.06 * Math.sin(um * 30) * Math.exp(-um / 0.25) : 1;
  const mw = lerp(70, 270, mk) * wob, mh = lerp(70, 84, mk) / wob;
  box(CX, CY + 60, mw, mh, 42, 1, lerp(0.15, 1, mk));
  if (mk > 0.6) { g.save(); g.globalAlpha *= sine((mk - 0.6) / 0.4); txt("+38%", CX, CY + 62, 42, "#000", BODY, 700); g.restore(); }
  // badges pop one by one
  [["badge1", "Fast", -250], ["badge2", "Secure", 0], ["badge3", "Synced", 250]].forEach(([key, label, dx]) => {
    const u = U(key, t); if (u < 0) return;
    const s = back(u / 0.22, 2.2);
    g.save(); g.translate(CX + dx, CY + 200); g.scale(s, s); box(0, 0, 200, 70, 35, 1, 0.1); txt(label, 0, 2, 32, WHITE, BODY, 600); g.restore();
  });
};

SC.reveal = (t) => {
  const uz = U("zoom", t), up = U("progress", t), ul = U("logo", t);
  const z = sine(uz / 0.45), out = sine(ul / 0.4);
  if (out < 1) {
    const w = lerp(300, 720, z), h = lerp(190, 430, z);
    g.save(); g.globalAlpha *= 1 - out; g.translate(CX, CY); const s = 1 - 0.1 * out; g.scale(s, s);
    box(0, 0, w, h, lerp(18, 36, z), 1, 0.05);
    for (let i = 0; i < 3; i++) circle(-w / 2 + 36 + i * 30, -h / 2 + 34, 8, 0.6, 0, 2);
    g.save(); g.globalAlpha *= z;
    const p = up < 0 ? 0 : sine(up / 1.6), ready = up >= 1.6;
    txt(ready ? "Ready" : "Exporting…", -280, -40, 44, WHITE, BODY, 600, "left");
    txt(`${Math.round(p * 100)}%`, 280, -40, 44, GREY, BODY, 500, "right");
    bar(-280, 60, 560, 0.2, 22); bar(-280, 60, 560 * p, 1, 22);
    if (up > 0 && !ready) { const sx = -280 + ((up * 500) % 700) - 80; g.save(); g.globalAlpha *= 0.6; const gr = g.createLinearGradient(sx, 0, sx + 120, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(0,0,0,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(-280, 49, 560 * p, 22); g.restore(); }
    g.restore(); g.restore();
  }
  if (ul >= 0) {
    const e = E("logo"), a = sine((ul - 0.15) / 0.5);
    g.save(); g.globalAlpha *= a; g.shadowColor = "rgba(255,255,255,0.7)"; g.shadowBlur = 30 * Math.exp(-Math.max(0, ul - 0.3) / 0.6);
    txt("SOUND FX", CX + 12, CY - 20, 120, WHITE, BODY, 500, "center", 24); g.restore();
    if (ul > 0.3) circle(CX, CY - 20, 40 + eOut((ul - 0.3) / 1.2) * 250, 2, 0, 2.5 * (1 - clamp((ul - 0.3) / 1.2)));
    [[-300, -110], [310, -90], [0, -160]].forEach(([dx, dy], i) => {
      const u = ul - 0.32 - i * 0.09; if (u < 0) return;
      const k = Math.sin(Math.PI * clamp(u / 0.6));
      g.save(); g.globalAlpha *= k; g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = 16;
      g.translate(CX + dx, CY - 20 + dy); g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 4 : 20, an = (j / 8) * Math.PI * 2; j ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.restore();
    });
    txt("premium sound effects for your edits", CX, CY + 80, 34, GREY, BODY, 500);
  }
  const uc = U("cta", t);
  if (uc >= 0) {
    const a = sine(uc / 0.4);
    g.save(); g.globalAlpha *= a; box(CX, CY + 210, 360, 96, 48, 1, 1); txt(TL.cta, CX, CY + 212, 40, "#000", BODY, 600); g.restore();
  }
};

// ---------------------------------------------------------------- title, timeline, labels
function title(t) {
  txt("SOUND EFFECTS", W / 2, 345, 150, WHITE, HEAD, 400, "center", 4);
  const sw = E("logo").hit;
  for (const [s, a] of [["SAAS · UI MOTION", 1 - sine((t - sw) / 0.35)], [`${TL.total_sounds} SOUNDS · ${TL.total_packs} PACKS`, sine((t - sw) / 0.35)]]) {
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a; txt(s, W / 2, 470 + (1 - a) * 14, fit(s, 940, 112), GREY, HEAD, 400, "center", 3); g.restore();
  }
}

function prepare() {
  for (const e of TL.events) EV[e.key] = e;
  const ends = [-1e9, -1e9];
  CLIPS = TL.events.slice().sort((a, b) => a.start - b.start).map((e) => {
    const len = Math.max(0.24, Math.min(e.len, 2.4)), w = len * S;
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
  for (let k = Math.floor((t - PX / S) * 4) / 4; k < t + (W - PX) / S + 0.25; k += 0.25) {
    const x = PX + (k - t) * S, major = Math.abs(k - Math.round(k)) < 1e-6;
    g.fillStyle = major ? "#5a5a5a" : "#333333"; g.fillRect(x - 1, y + (major ? 0 : 9), 2, major ? 20 : 11);
    if (major && k >= 0) txt(`${Math.round(k)}s`, x + 8, y - 9, 21, "#5a5a5a", BODY, 400, "left");
  }
  for (const yy of LANES) { g.fillStyle = "#101010"; g.fillRect(0, yy - CH / 2 - 5, W, CH + 10); }
  for (const c of CLIPS) {
    const x = PX + (c.e.start - t) * S, yy = LANES[c.lane] - CH / 2, w = c.w;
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
  if (!live || live.e.key === "cta") return;
  const t0 = live.e.start - 0.04, t1 = live.e.start + Math.max(live.len, 0.5);
  const a = sine((t - t0) / 0.1) * sine((t1 - t) / 0.15);
  g.save(); g.globalAlpha = a;
  txt(live.e.label, W / 2, 1365, 46, WHITE, BODY, 500);
  txt(`${live.e.secs.toFixed(1)} s  ·  SaaS & UI Motion`, W / 2, 1418, 25, GREY, BODY, 400);
  g.restore();
}

function renderAt(t) {
  if (!TL) return;
  g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  title(t);
  for (const sc of TL.scenes) {
    const a = (sc.t0 === 0 ? 1 : sine((t - sc.t0) / 0.3)) * (sc.t1 >= TL.dur ? 1 : sine((sc.t1 - t) / 0.3));
    if (a <= 0.003) continue;
    g.save(); g.globalAlpha = a; g.translate(CX, CY); g.scale(STAGE, STAGE); g.translate(-CX, -CY); SC[sc.key](t); g.restore();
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
