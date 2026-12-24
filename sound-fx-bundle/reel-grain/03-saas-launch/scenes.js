// SOUND FX grain reel 03 'Your app deserves to sound expensive.': a premium SaaS product demo in frosted glass.
// A cursor drives every chapter: a billing panel, an AI command bar, a launch-day notification stack, a revenue card.
// Uses reel-grain/core.js helpers (glass, text, reveal, ...).
"use strict";
const SC = {};

// ---------------------------------------------------------------- helpers
function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
// frosted panel with a smoked inside, so the bright yellow behind never washes out the white type
function pane(x, y, w, h, r, o = {}) {
  const a = o.a ?? 1; if (a <= 0.003) return;
  glass(x, y, w, h, r, { a, tint: o.tint ?? 0.1, fill: o.fill });
  const sm = o.smoke ?? 0.34; if (sm <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = `rgba(10,8,3,${sm})`;
  g.beginPath(); g.roundRect(x - w / 2 + 1.5, y - h / 2 + 1.5, w - 3, h - 3, Math.max(0, r - 1.5)); g.fill(); g.restore();
}
// a solid white pill (primary button, sent bubble, badge)
function pill(x, y, w, h, r, a = 1) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.shadowColor = "rgba(0,0,0,0.3)"; g.shadowBlur = 40; g.shadowOffsetY = 14;
  g.fillStyle = "rgba(255,255,255,0.94)"; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); g.restore();
}
const INK = "#16130b";
function spark(x, y, r, col) {   // a solid four-point star in any colour
  g.save(); g.fillStyle = col; g.translate(x, y); g.beginPath();
  for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.22 : r, an = (j / 8) * Math.PI * 2 - Math.PI / 2; j ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  g.closePath(); g.fill(); g.restore();
}
function check(x, y, s, p, a = 1, w = 5, col = WHITE) {   // a checkmark that draws itself (p 0..1)
  if (a <= 0.003 || p <= 0) return;
  const P = [[-0.42, 0.02], [-0.12, 0.32], [0.46, -0.3]], L1 = Math.hypot(0.3, 0.3), L2 = Math.hypot(0.58, 0.62), d = p * (L1 + L2);
  g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(x + P[0][0] * s, y + P[0][1] * s);
  if (d <= L1) g.lineTo(x + lerp(P[0][0], P[1][0], d / L1) * s, y + lerp(P[0][1], P[1][1], d / L1) * s);
  else { g.lineTo(x + P[1][0] * s, y + P[1][1] * s); const q = (d - L1) / L2; g.lineTo(x + lerp(P[1][0], P[2][0], q) * s, y + lerp(P[1][1], P[2][1], q) * s); }
  g.stroke(); g.restore();
}
function heart(x, y, s, a = 1, col = WHITE) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -2, -13, -15, -6, -15); g.bezierCurveTo(-2, -15, 0, -12, 0, -9);
  g.bezierCurveTo(0, -12, 2, -15, 6, -15); g.bezierCurveTo(13, -15, 16, -2, 0, 9); g.closePath(); g.fill(); g.restore();
}
function burst(x, y, u, n = 8, r0 = 30, r1 = 90, seed = 1) {   // little dots flying out of a pop
  if (u < 0 || u > 0.7) return;
  const d = eOut(u / 0.6), a = 1 - clamp(u / 0.7);
  for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2 + hash(i, seed) * 0.5, rr = lerp(r0, r1, d) * (0.8 + 0.3 * hash(i, seed + 1)); dot(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 3.2 * (1 - d * 0.5), a * 0.9); }
}

// ---------------------------------------------------------------- the cursor
// keys: [[t, x, y], ...] glides between points (eased), clicks: times it presses
function cursorAt(keys, t) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, xa, ya] = keys[i], [tb, xb, yb] = keys[i + 1];
    if (t <= tb) { const q = eIO((t - ta) / (tb - ta)); return [lerp(xa, xb, q), lerp(ya, yb, q)]; }
  }
  const l = keys[keys.length - 1]; return [l[1], l[2]];
}
function cursor(keys, clicks, t, tIn, tOut) {
  const a = sine((t - tIn) / 0.3) * sine((tOut - t) / 0.3);
  if (a <= 0.003) return;
  const [x, y] = cursorAt(keys, t);
  let s = 1;
  for (const c of clicks) { const u = t - c; if (u > -0.08 && u < 0.5) { s = Math.min(s, u < 0 ? 1 - 0.16 * sine((u + 0.08) / 0.08) : 1 - 0.16 * Math.exp(-u / 0.07)); if (u >= 0) ring(x, y, 10 + eOut(u / 0.45) * 46, 2, 0.7 * a * (1 - clamp(u / 0.45))); } }
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1.35 * s, 1.35 * s);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 33); g.lineTo(8, 25.5); g.lineTo(13.5, 38); g.lineTo(19, 35.5); g.lineTo(13.5, 23.5); g.lineTo(24, 23.5); g.closePath();
  g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = WHITE; g.fill();
  g.shadowColor = "transparent"; g.strokeStyle = "rgba(20,16,6,0.85)"; g.lineWidth = 1.6; g.lineJoin = "round"; g.stroke();
  g.restore();
}
// a gentle exit: the chapter's content lifts and softens in its last 0.6 s
function leaving(t, sc) { const k = sine((t - (sc.t1 - 0.7)) / 0.7); g.translate(0, -36 * k); return k; }

// ---------------------------------------------------------------- hook
const HOOK_Y = [800, 930, 1062];
SC.hook = (t) => {
  reveal([{ s: "Your" }, { s: "app" }], CX, HOOK_Y[0], 126, E("h1").hit - 0.6, t, { stagger: 0.14 });
  reveal([{ s: "deserves" }, { s: "to" }], CX, HOOK_Y[1], 126, E("h2").hit - 0.42, t, { stagger: 0.14 });
  // line 3: 'sound' then 'expensive.' blooming with the logo bloom
  const size = 126, gap = size * 0.26, w1 = width("sound", size, SERIF), w2 = width("expensive.", size, SERIF, 400, true);
  const x0 = CX - (w1 + gap + w2) / 2, ex = x0 + w1 + gap + w2 / 2, ub = U("h3", t);
  // the selection the cursor makes: a frosted highlight with two caret handles
  const us = U("hsel", t), sk = sine(us / 0.22);
  if (sk > 0) {
    const hw = w2 + 44, hh = 128, hx = ex, hy = HOOK_Y[2] + 6;
    glass(hx, hy, hw * lerp(0.9, 1, sk), hh, 22, { a: sk, tint: 0.2 });
    for (const sx of [-1, 1]) { const x = hx + sx * hw / 2; line(x, hy - hh / 2 - 4, x, hy + hh / 2 + 4, 3, sk); dot(x, sx < 0 ? hy - hh / 2 - 10 : hy + hh / 2 + 10, 8, sk, 10); }
  }
  reveal([{ s: "sound" }], x0 + w1 / 2, HOOK_Y[2], size, E("h3").hit - 0.4, t);
  const gk = ub >= 0 ? Math.exp(-ub / 0.9) : 0;
  if (ub >= 0) {   // a soft bloom of light behind the word
    g.save(); const gr = g.createRadialGradient(ex, HOOK_Y[2], 10, ex, HOOK_Y[2], 360);
    gr.addColorStop(0, `rgba(255,248,225,${0.22 * gk})`); gr.addColorStop(1, "rgba(255,248,225,0)"); g.fillStyle = gr; g.fillRect(ex - 380, HOOK_Y[2] - 380, 760, 760); g.restore();
    ring(ex, HOOK_Y[2], 60 + eOut(ub / 1.4) * 360, 1.5, 0.45 * (1 - clamp(ub / 1.4)));
  }
  reveal([{ s: "expensive.", italic: true }], ex, HOOK_Y[2], size, E("h3").hit - 0.12, t, { glow: 0.12 + 0.4 * gk, dur: 0.7 });
  reveal([{ s: "SaaS" }, { s: "&" }, { s: "UI" }, { s: "sounds" }, { s: "for" }, { s: "product" }, { s: "demos" }], CX, 1232, 32, E("h3").hit + 0.55, t, { font: SANS, weight: 400, alpha: 0.72, rise: 10, stagger: 0.06 });
  cursor([[2.7, 940, 1330], [3.4, ex + 18, HOOK_Y[2] + 10], [4.4, ex + 30, HOOK_Y[2] + 30]], [E("hsel").hit], t, 2.7, 4.3);
};

// ---------------------------------------------------------------- 01 click: a glass billing panel
const PY = 930;   // panel centre
SC.click = (t, sc) => {
  chapter("01", "Click", t, sc.t0);
  const ep = E("panel"), land = ep.start + 0.44;
  const kin = t < land ? eOut((t - ep.start + 0.06) / 0.5) : 1;
  if (t < ep.start - 0.06) return;
  g.save(); leaving(t, sc);
  const settle = t >= land ? 6 * Math.exp(-(t - land) / 0.06) * Math.cos((t - land) * 50) : 0;
  const py = PY + (1 - kin) * 520 + settle, PW = 860, PH = 900, top = py - PH / 2;
  g.globalAlpha *= clamp(kin * 2.2);
  pane(CX, py, PW, PH, 52, { tint: 0.1, smoke: 0.4 });
  const L = CX - PW / 2 + 56, R = CX + PW / 2 - 56;
  // header
  glass(L + 38, top + 92, 76, 76, 22, { tint: 0.24 });
  ring(L + 30, top + 92, 15, 3, 0.95); ring(L + 46, top + 92, 15, 3, 0.6);
  text("Studio", L + 100, top + 76, 50, { font: SERIF, align: "left", shadow: false });
  text("Plan & billing", L + 101, top + 116, 25, { align: "left", alpha: 0.62, shadow: false });
  const ubg = U("badge", t);
  if (ubg >= -0.02) { const s = back(ubg / 0.3, 2.2); g.save(); g.translate(R - 62, top + 92); g.scale(s, s); pill(0, 0, 124, 56, 28); text("PRO", 0, 2, 24, { weight: 700, color: INK, spacing: 3, shadow: false }); g.restore(); burst(R - 62, top + 92, ubg, 9, 50, 110, 4); }
  // segmented control: Monthly / Yearly
  const sy = top + 222, sw = PW - 112, us = U("seg", t), sp = eIO((us - 0.04) / 0.3), yearly = sp > 0.5;
  pane(CX, sy, sw, 80, 40, { tint: 0.06, smoke: 0.32 });
  const half = sw / 2 - 8, sx = lerp(CX - sw / 4, CX + sw / 4, sp);
  pill(sx, sy, half * (1 + 0.08 * Math.sin(Math.PI * sp)), 64, 32, 0.95);
  text("Monthly", CX - sw / 4, sy + 1, 28, { weight: 600, color: sp < 0.5 ? INK : WHITE, alpha: sp < 0.5 ? 1 : 0.7, shadow: false });
  text("Yearly  −20%", CX + sw / 4, sy + 1, 28, { weight: 600, color: yearly ? INK : WHITE, alpha: yearly ? 1 : 0.7, shadow: false });
  // two plan cards; the price eases from monthly to yearly when the pill slides
  const up = U("plan", t), pk = sine(up / 0.25), cy = top + 422;
  [["Starter", 15, 12, "3 projects", -1], ["Pro", 36, 29, "Unlimited projects", 1]].forEach(([name, m, yv, feat, side]) => {
    const x = CX + side * 192, sel = side > 0 ? pk : 0;
    const s = side > 0 && up >= 0 ? 1 - 0.035 * Math.exp(-up / 0.08) * (up < 0.25 ? 1 : 0) : 1;
    g.save(); g.translate(x, cy); g.scale(s, s);
    pane(0, 0, 360, 270, 34, { tint: 0.08 + 0.12 * sel, smoke: 0.22 });
    if (sel > 0) { g.save(); g.globalAlpha *= sel; g.strokeStyle = WHITE; g.lineWidth = 3; g.beginPath(); g.roundRect(-180, -135, 360, 270, 34); g.stroke(); g.restore(); }
    text(name, -146, -78, 30, { align: "left", weight: 600, shadow: false });
    // price morph
    const pa = 1 - Math.sin(Math.PI * clamp(sp)) * 0.85, val = sp < 0.5 ? m : yv;
    text(`$${val}`, -148, 6 + (sp > 0 && sp < 1 ? (sp < 0.5 ? -14 * sp : 14 * (1 - sp)) : 0), 92, { font: SERIF, align: "left", alpha: pa, shadow: false });
    text("/mo", -148 + width(`$${val}`, 92, SERIF) + 8, 22, 26, { align: "left", alpha: 0.6 * pa, shadow: false });
    text(feat, -146, 88, 25, { align: "left", alpha: 0.7, shadow: false });
    if (side > 0) {   // the selection check
      const ck = back(up / 0.3, 2), cx_ = 130, cy_ = -82;
      if (up >= 0) { g.save(); g.translate(cx_, cy_); g.scale(ck, ck); pill(0, 0, 50, 50, 25); g.restore(); check(cx_, cy_, 30, eOut((up - 0.05) / 0.25), 1, 4.5, INK); }
      else ring(cx_, cy_, 24, 2, 0.45);
    } else ring(130, -82, 24, 2, 0.45);
    g.restore();
  });
  // toggle row
  const ty = top + 655, ut = U("tog", t), tk = sine(ut / 0.22);
  line(L, ty - 70, R, ty - 70, 1, 0.2);
  text("Haptic sounds", L, ty - 16, 32, { align: "left", weight: 500, shadow: false });
  text("Feel every press.", L, ty + 26, 25, { align: "left", alpha: 0.6, shadow: false });
  const tx = R - 64;
  glass(tx, ty + 4, 128, 72, 36, { tint: 0.08, fill: 0.86 * tk });
  dot(tx + lerp(-28, 28, tk), ty + 4, 28, 1, 0);
  if (tk > 0) { g.save(); g.globalAlpha *= tk; g.fillStyle = INK; g.beginPath(); g.arc(tx + lerp(-28, 28, tk), ty + 4, 28, 0, 7); g.fill(); g.restore(); }
  // primary button
  const by = top + 800, ub = U("btn", t);
  const bs = ub < -0.06 ? 1 : ub < 0 ? 1 - 0.04 * sine((ub + 0.06) / 0.06) : 1 - 0.04 * Math.exp(-ub / 0.09);
  g.save(); g.translate(CX, by); g.scale(bs, bs);
  pill(0, 0, PW - 112, 104, 52, 1);
  const done = sine((ubg + 0.05) / 0.25);
  g.save(); g.beginPath(); g.roundRect(-(PW - 112) / 2, -52, PW - 112, 104, 52); g.clip();
  text("Continue", 0, 2 - done * 44, 34, { weight: 600, color: INK, alpha: 1 - done, shadow: false });
  if (done > 0) { check(-128, 2 + (1 - done) * 44, 30, done, done, 4.5, INK); text("You're on Pro", 20, 2 + (1 - done) * 44, 34, { weight: 600, color: INK, alpha: done, shadow: false }); }
  g.restore(); g.restore();
  if (ub >= 0 && ub < 0.6) { g.save(); g.globalAlpha *= 0.5 * (1 - ub / 0.6); g.strokeStyle = WHITE; g.lineWidth = 2; const e = eOut(ub / 0.6) * 26; g.beginPath(); g.roundRect(CX - (PW - 112) / 2 - e, by - 52 - e, PW - 112 + 2 * e, 104 + 2 * e, 52 + e); g.stroke(); g.restore(); }
  // the cursor drives it
  const ks = [[5.4, 1010, 1420], [6.12, CX + 334, sy + 14], [7.22, CX + 300, cy + 4], [8.33, tx + 14, ty + 14], [9.43, CX + 214, by + 14], [10.3, CX + 250, by + 44], [11.2, 990, by + 120]];
  cursor(ks, [E("seg").hit, E("plan").hit, E("tog").hit, E("btn").hit], t, 5.4, 11.0);
  g.restore();
};

// ---------------------------------------------------------------- 02 type: the AI command bar
const QUERY = "make my app sound expensive";
const BAR_Y = 1196, BUB_Y = 724, REP_Y = 918;
function charTimes() {
  const on = E("keys").onsets, n = on.length, out = [];
  for (let j = 0; j < QUERY.length; j++) { const i = Math.floor((j * n) / QUERY.length), first = Math.ceil((i * QUERY.length) / n); out.push(on[i] + (j - first) * 0.028); }
  return out;
}
SC.type = (t, sc) => {
  chapter("02", "Type", t, sc.t0);
  g.save(); leaving(t, sc);
  reveal([{ s: "Ask" }, { s: "for" }, { s: "anything.", italic: true }], CX, 532, 112, sc.t0 + 0.12, t, { glow: 0.1 });
  const eb = E("bar"), ub = t - eb.start, open = eOut(ub / 0.32), pop = ub > 0.3 ? 1 + 0.025 * Math.exp(-(ub - 0.3) / 0.08) * Math.cos((ub - 0.3) * 30) : 1;
  const ct = charTimes(), us = U("send", t), sent = us >= 0;
  const send = E("send"), land = send.start + 0.29;
  if (ub > -0.05) {
    const bw = lerp(120, 860, open) * pop, bh = 128 * pop;
    pane(CX, BAR_Y, bw, bh, 60, { a: clamp(ub / 0.12), tint: 0.12, smoke: 0.5 });
    if (open > 0.6) {
      g.save(); g.globalAlpha *= sine((open - 0.6) / 0.4);
      const L = CX - 430 + 62;
      star4(L, BAR_Y, 18, 0.95);
      // typed query (cleared when it is sent)
      let s = ""; for (let j = 0; j < QUERY.length; j++) if (t >= ct[j]) s = QUERY.slice(0, j + 1);
      const clear = sent ? clamp(us / 0.12) : 0;
      if (!s || clear >= 1) text("Ask Studio anything…", L + 44, BAR_Y + 1, 34, { align: "left", alpha: 0.42 * (sent ? sine((us - 0.25) / 0.3) : 1), shadow: false });
      if (s && clear < 1) {
        text(s, L + 44, BAR_Y + 1, 34, { align: "left", weight: 500, alpha: 1 - clear, shadow: false });
        const last = ct[s.length - 1]; if (t - last < 0.1) { const lx = L + 44 + width(s.slice(0, -1), 34, SANS, 500); g.save(); g.globalAlpha *= 0.28 * (1 - (t - last) / 0.1); g.fillStyle = WHITE; g.fillRect(lx - 2, BAR_Y - 22, width(s.slice(-1), 34, SANS, 500) + 4, 44); g.restore(); }
      }
      const caretX = L + 44 + (s && !sent ? width(s, 34, SANS, 500) + 6 : 0);
      if (!sent && (Math.floor(t * 2.2) % 2 === 0 || (t >= ct[0] && t < ct[ct.length - 1] + 0.3))) { g.save(); g.fillStyle = WHITE; g.globalAlpha *= 0.9; g.fillRect(caretX, BAR_Y - 22, 3, 44); g.restore(); }
      // send button: lights up once there is text, presses on send
      const ready = s ? sine((t - ct[0]) / 0.3) : 0, bp = us > -0.06 && us < 0.3 ? 1 - 0.1 * (us < 0 ? sine((us + 0.06) / 0.06) : Math.exp(-us / 0.08)) : 1;
      const sx = CX + 430 - 66;
      g.save(); g.translate(sx, BAR_Y); g.scale(bp, bp);
      glass(0, 0, 80, 80, 40, { tint: 0.12 }); pill(0, 0, 80, 80, 40, ready);
      g.strokeStyle = ready > 0.5 ? INK : WHITE; g.lineWidth = 4.5; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha *= 0.9;
      g.beginPath(); g.moveTo(0, 15); g.lineTo(0, -15); g.moveTo(-12, -3); g.lineTo(0, -15); g.lineTo(12, -3); g.stroke(); g.restore();
      g.restore();
    }
  }
  // the sent message flies up into a bubble
  if (sent) {
    const q = eIO(us / 0.29), fs = 34, bw = width(QUERY, fs, SANS, 500) + 68, rx = 1000 - bw / 2 - 8;
    const x = lerp(CX - 430 + 106 + bw / 2 - 34, rx, q), y = lerp(BAR_Y, BUB_Y, q) - Math.sin(Math.PI * q) * 40;
    const s = t < land ? lerp(0.92, 1, q) : 1 + 0.05 * Math.exp(-(t - land) / 0.07) * Math.cos((t - land) * 40);
    g.save(); g.translate(x, y); g.scale(s, s);
    pill(0, 0, bw, 88, 44, 1); text(QUERY, 0, 1, fs, { weight: 500, color: INK, shadow: false });
    g.restore();
    if (t >= land) text("Sent", rx + bw / 2 - 30, BUB_Y + 70, 22, { align: "right", alpha: 0.6 * sine((t - land - 0.1) / 0.3), shadow: false });
  }
  // the reply: typing dots, then the answer
  const ur = U("reply", t);
  if (ur >= -0.02) {
    const k = back(ur / 0.32, 1.6), typing = ur < 0.62, L1 = "Done. 283 sounds, 12 packs,", L2 = "ready in your timeline.";
    const tw = Math.max(width(L1, 34, SANS, 500), width(L2, 34, SANS, 400)) + 72;
    const bw = typing ? 150 : lerp(150, tw, eOut((ur - 0.62) / 0.3)), bh = typing ? 92 : lerp(92, 156, eOut((ur - 0.62) / 0.3));
    const ax = 124, bx = 176 + bw / 2;
    glass(ax, REP_Y + bh / 2 - 34, 64, 64, 34, { a: k, tint: 0.26 });
    text("i", ax, REP_Y + bh / 2 - 33, 34, { font: SERIF, italic: true, alpha: k, shadow: false });
    g.save(); g.translate(176, REP_Y); g.scale(k, k); g.translate(-176, -REP_Y);
    pane(bx, REP_Y, bw, bh, 40, { tint: 0.14, smoke: 0.5 });
    if (typing) for (let i = 0; i < 3; i++) dot(bx - 28 + i * 28, REP_Y - 6 * Math.max(0, Math.sin(ur * 12 - i * 0.9)), 7, 0.85);
    else {
      const rk = sine((ur - 0.78) / 0.4), rk2 = sine((ur - 0.92) / 0.4);
      text(L1, 176 + 36, REP_Y - 22, 34, { align: "left", weight: 500, alpha: rk, blur: (1 - rk) * 8, shadow: false });
      text(L2, 176 + 36, REP_Y + 24, 34, { align: "left", alpha: 0.78 * rk2, blur: (1 - rk2) * 8, shadow: false });
    }
    g.restore();
    // like: a heart pops on the bubble's corner
    const ul = U("like", t);
    if (ul >= -0.02) {
      const hx = 176 + tw - 18, hy = REP_Y + 75, s = back(ul / 0.34, 2.4);
      g.save(); g.translate(hx, hy); g.scale(s, s); pill(0, 0, 70, 70, 35); heart(0, 2, 1.6, 1, "#e0a400"); g.restore();
      burst(hx, hy, ul, 10, 40, 110, 7);
      ring(hx, hy, 36 + eOut(ul / 0.5) * 50, 2, 0.6 * (1 - clamp(ul / 0.5)));
    }
  }
  const sbx = CX + 430 - 66;
  cursor([[14.9, 1010, 1420], [15.72, sbx + 6, BAR_Y + 8], [16.6, sbx + 20, BAR_Y + 60], [18.5, 176 + 560, REP_Y + 92], [19.4, 990, 1300]], [E("send").hit, E("like").hit], t, 14.9, 19.4);
  g.restore();
};

// ---------------------------------------------------------------- 03 notify: launch day
const NOTES = [["n1", "$", "Payment received", "$2,400  ·  annual plan"], ["n2", "+", "New team joined", "12 seats added to Studio"], ["n3", "●", "Your launch is live", "1,204 people watching"]];
const NY = 930, NSTEP = 172;
function noteCard(x, y, w, h, r, a, icon, title, body, contentA = 1) {
  pane(x, y, w, h, r, { a, tint: 0.14, smoke: 0.3 });
  if (contentA <= 0.01) return;
  g.save(); g.globalAlpha *= a * contentA;
  const L = x - w / 2 + 34;
  glass(L + 38, y, 76, 76, 22, { tint: 0.3 });
  if (icon === "●") { dot(L + 38, y, 10, 1, 14); ring(L + 38, y, 20, 2, 0.6); } else text(icon, L + 38, y + 2, 38, { weight: 600, shadow: false });
  text(title, L + 104, y - 20, 30, { align: "left", weight: 600, shadow: false });
  text(body, L + 104, y + 22, 25, { align: "left", alpha: 0.72, shadow: false });
  text("now", x + w / 2 - 34, y - 20, 22, { align: "right", alpha: 0.55, shadow: false });
  g.restore();
}
SC.notify = (t, sc) => {
  chapter("03", "Notify", t, sc.t0);
  g.save(); leaving(t, sc);
  // the lock screen clock
  const ck = sine((t - sc.t0 - 0.1) / 0.6);
  text("Launch day", CX, 486, 30, { weight: 500, alpha: 0.75 * ck, spacing: 1 });
  text("9:41", CX, 610, 180, { font: SERIF, alpha: ck, blur: (1 - ck) * 16 });
  const um = U("morph", t), mp = eIO(um / 0.32);
  const us = U("success", t), ud = U("ding", t);
  if (um < 0.34) {
    // stack: the newest drops in on top and pushes the others down
    for (let i = NOTES.length - 1; i >= 0; i--) {
      const [k, icon, title, body] = NOTES[i], u = U(k, t); if (u < -0.02) continue;
      let slot = 0; for (let j = i + 1; j < NOTES.length; j++) { const v = U(NOTES[j][0], t); if (v >= 0) slot += eOut(v / 0.4); }
      const drop = back(u / 0.42, 1.3), y0 = NY + slot * NSTEP - (1 - drop) * 120;
      const a = clamp(u / 0.15) * lerp(1, 0.62, clamp(slot / 2)), sc_ = 1 - 0.035 * slot;
      // collapse toward the centre while the morph begins
      const y = lerp(y0, NY + 170, mp), w = 860 * sc_ * lerp(1, 0.4, mp);
      noteCard(CX, y, w, 148, 40, a * (1 - mp), icon, title, body, 1 - clamp(mp * 3));
      if (u >= 0 && u < 0.6 && slot < 0.01) ring(CX - 430 + 72, y, 38 + eOut(u / 0.6) * 40, 1.5, 0.6 * (1 - u / 0.6));
    }
  }
  if (um >= 0) {
    // the stack morphs into one glass circle
    const q = eIO(um / 0.7), cy = lerp(NY + 170, 1040, q), w = lerp(860, 250, q), h = lerp(148, 250, q), r = lerp(40, 125, q);
    const glow = ud >= 0 ? Math.exp(-ud / 0.8) : 0;
    pane(CX, cy, w, h, r, { a: clamp((um - 0.06) / 0.2), tint: 0.14 + 0.18 * glow, smoke: 0.26 });
    if (us >= 0) {
      const s = back(us / 0.35, 1.6);
      g.save(); g.translate(CX, cy); g.scale(s, s); pill(0, 0, 150, 150, 75, sine(us / 0.2)); g.restore();
      check(CX, cy, 92, eOut((us - 0.05) / 0.4), 1, 9, INK);
      ring(CX, cy, 125 + eOut(us / 0.9) * 180, 2, 0.55 * (1 - clamp(us / 0.9)));
    }
    reveal([{ s: "You're" }, { s: "live.", italic: true }], CX, 1290, 118, E("success").hit + 0.3, t, { glow: 0.1 + 0.35 * glow });
    if (ud >= 0) {
      // the glass ding: a glint across the circle and a four-point star
      const gx = CX + 96, gy = 1040 - 96;
      star4(gx, gy, 34 * (0.6 + 0.4 * Math.exp(-ud / 0.25)), 0.4 + 0.6 * Math.exp(-ud / 0.9));
      ring(gx, gy, 14 + eOut(ud / 0.8) * 70, 1.5, 0.6 * (1 - clamp(ud / 0.8)));
      if (ud < 0.7) { g.save(); g.beginPath(); g.arc(CX, 1040, 125, 0, 7); g.clip(); const sx = lerp(CX - 260, CX + 260, eIO(ud / 0.7)); const gr = g.createLinearGradient(sx - 70, 0, sx + 70, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.translate(sx, 1040); g.rotate(0.4); g.fillRect(-70, -200, 140, 400); g.restore(); }
    }
  }
  g.restore();
};

// ---------------------------------------------------------------- 04 metrics: the revenue card
const DATA = [0.18, 0.24, 0.21, 0.33, 0.3, 0.42, 0.39, 0.52, 0.5, 0.63, 0.72, 0.94, 0.86, 0.9];
const PEAK = 11, CARD_Y = 950;
function chartPt(i, top) { return [CX - 380 + (i / (DATA.length - 1)) * 760, top + 560 - DATA[i] * 250]; }
function rollNumber(s, x, y, size, t0, settle, t) {   // a mechanical counter: each digit column spins up and settles
  const dw = width("8", size, SERIF);
  let cx = x, di = 0;
  g.save(); g.beginPath(); g.rect(x - 10, y - size * 0.56, 640, size * 1.08); g.clip();
  for (const ch of s) {
    if (!/[0-9]/.test(ch)) { text(ch, cx, y, size, { font: SERIF, align: "left", shadow: false }); cx += width(ch, size, SERIF); continue; }
    const target = +ch, spins = 1 + di, p = eOut(clamp((t - t0 - di * 0.04) / (settle - di * 0.04))), pos = (target + 10 * spins) * p;
    const base = Math.floor(pos), fr = pos - base;
    for (const [d, off] of [[base % 10, -fr], [(base + 1) % 10, 1 - fr]]) {
      const yy = y + off * size * 0.95; if (Math.abs(off) > 0.999) continue;
      text(String(d), cx + dw / 2, yy, size, { font: SERIF, alpha: 1 - Math.abs(off) * 0.85, blur: p < 1 ? Math.min(6, (1 - p) * 10) : 0, shadow: false });
    }
    cx += dw; di++;
  }
  g.restore();
}
SC.metrics = (t, sc) => {
  chapter("04", "Metrics", t, sc.t0);
  const ec = E("card"), uc = t - ec.start;
  if (uc < -0.32) return;
  g.save(); leaving(t, sc);
  const fall = uc < 0.06 ? eIn((uc + 0.32) / 0.38) : 1, sq = uc >= 0.06 ? 0.018 * Math.exp(-(uc - 0.06) / 0.07) : 0;
  const cy = lerp(CARD_Y - 150, CARD_Y, fall), CW = 860, CH = 820, top = CARD_Y - CH / 2;
  g.save(); g.translate(CX, cy); g.scale(1 + sq, 1 - sq); g.translate(-CX, -cy);
  pane(CX, cy, CW, CH, 52, { a: clamp((uc + 0.32) / 0.2), tint: 0.1, smoke: 0.44 });
  g.restore();
  g.translate(0, cy - CARD_Y);
  const L = CX - CW / 2 + 56, R = CX + CW / 2 - 56, ca = sine((uc + 0.32) / 0.34);
  g.save(); g.globalAlpha *= ca;
  text("Revenue", L, top + 74, 30, { align: "left", weight: 500, alpha: 0.72, shadow: false });
  pane(R - 92, top + 74, 184, 56, 28, { tint: 0.1, smoke: 0.45 }); text("This month", R - 92, top + 75, 24, { weight: 500, alpha: 0.85, shadow: false });
  // the number rolls up
  const er = E("roll");
  if (t >= er.start - 0.1) rollNumber("$48,290", L - 4, top + 190, 150, er.start, 0.78, t);
  else text("$0", L - 4, top + 190, 150, { font: SERIF, align: "left", alpha: 0.35, shadow: false });
  // the chart draws itself, one point per data tick
  const et = E("ticks"), on = et.onsets, n = steps("ticks", t), prog = t < et.start ? 0 : clamp((n + (n < on.length ? 0 : 0)) / on.length) * (DATA.length - 1);
  const head = Math.min(prog, DATA.length - 1);
  for (let i = 0; i < 4; i++) line(L, top + 330 + i * 80, R, top + 330 + i * 80, 1, 0.12);
  if (head > 0) {
    const pts = []; for (let i = 0; i <= Math.floor(head); i++) pts.push(chartPt(i, top));
    if (head % 1 > 0) { const a = chartPt(Math.floor(head), top), b = chartPt(Math.floor(head) + 1, top), f = head % 1; pts.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
    // area under the line
    g.save(); const gr = g.createLinearGradient(0, top + 300, 0, top + 560); gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(pts[0][0], top + 560); pts.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(pts[pts.length - 1][0], top + 560); g.closePath(); g.fill(); g.restore();
    g.save(); g.strokeStyle = WHITE; g.lineWidth = 4; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore();
    for (let i = 0; i <= Math.floor(head); i++) { const [x, y] = chartPt(i, top); dot(x, y, 5, 0.85); }
    const hp = pts[pts.length - 1], lastOn = on[n - 1] ?? 0, fl = Math.exp(-Math.max(0, t - lastOn) / 0.12);
    if (head < DATA.length - 1) { dot(hp[0], hp[1], 8 + 4 * fl, 1, 18); }
  }
  ["W1", "W5", "W9", "W14"].forEach((s, i) => text(s, L + [0, 0.3, 0.6, 1][i] * (R - L), top + 600, 22, { align: ["left", "center", "center", "right"][i], alpha: 0.45, shadow: false }));
  // hover: a guide and a tooltip on the best week
  const uh = U("hover", t), hk = sine(uh / 0.25) * (1 - sine((t - E("shimmer").start - 0.9) / 0.4));
  const [px, py] = chartPt(PEAK, top);
  if (hk > 0) {
    g.save(); g.setLineDash([6, 8]); line(px, py, px, top + 560, 2, 0.6 * hk); g.restore();
    ring(px, py, 14, 3, hk); dot(px, py, 6, hk, 12);
    g.save(); g.globalAlpha *= hk; g.translate(px - 70, py - 82 + (1 - hk) * 12);
    pill(0, 0, 200, 70, 22); text("$6.4k", -56, 1, 30, { align: "left", weight: 700, color: INK, shadow: false }); text("W12", 80, 2, 22, { align: "right", weight: 500, color: INK, alpha: 0.6, shadow: false });
    g.restore();
  }
  // insight row: a skeleton shimmers while it loads, then resolves on the glint
  const es = E("shimmer"), ush = t - es.start, res = es.start + 1.62, rk = sine((t - res) / 0.35), ry = top + 708;
  line(L, ry - 66, R, ry - 66, 1, 0.2);
  if (ush > -0.3) {
    const sk = sine((ush + 0.3) / 0.3) * (1 - rk);
    if (sk > 0) {
      g.save(); g.globalAlpha *= sk;
      const bars = [[L, ry - 16, 70, 70, 20], [L + 96, ry - 34, 420, 26, 13], [L + 96, ry + 8, 280, 22, 11]];
      for (const [x, y, w, h, r] of bars) {
        g.save(); g.beginPath(); g.roundRect(x, y - (h === 70 ? 19 : 0), w, h, r); g.clip();
        g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(x, y - 40, w, h + 80);
        const sp = ((ush * (0.7 + 0.5 * clamp(ush / 1.6))) % 1), sx = lerp(L - 200, R + 200, sp);
        const gr = g.createLinearGradient(sx - 140, 0, sx + 140, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${0.2 + 0.25 * clamp(ush / 1.6)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(x, y - 40, w, h + 80); g.restore();
      }
      g.restore();
    }
    if (rk > 0) {
      g.save(); g.globalAlpha *= rk;
      pill(L + 35, ry + 1, 70, 70, 20); spark(L + 35, ry + 1, 20, INK);
      text("Upgrades up 38% this month", L + 96, ry - 18, 30, { align: "left", weight: 600, blur: (1 - rk) * 8, shadow: false });
      text("Pro plan is your best seller", L + 96, ry + 22, 24, { align: "left", alpha: 0.65, blur: (1 - rk) * 8, shadow: false });
      g.restore();
      const ug = t - res;
      if (ug < 0.8) { const gx = lerp(L, R, eIO(ug / 0.8)); g.save(); const gr = g.createLinearGradient(gx - 90, 0, gx + 90, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${0.35 * (1 - ug / 0.8)})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(gx - 90, ry - 50, 180, 100); g.restore(); }
      star4(R - 30, ry - 30, 22 * (0.5 + 0.5 * Math.exp(-Math.max(0, ug) / 0.3)), rk * (0.3 + 0.7 * Math.exp(-Math.max(0, ug) / 0.8)));
    }
  }
  g.restore();
  cursor([[32.0, 1010, 1420], [32.55, px + 4, py + 6], [33.6, px + 10, py + 14], [34.6, 1000, py + 300]], [], t, 32.0, 34.4);
  g.restore();
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
