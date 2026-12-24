// SOUND FX grain reel 05: 'Cut. Glide. Land.' Cinematic transitions for editors. Uses reel-grain/core.js helpers.
"use strict";
const SC = {};

// ---------------------------------------------------------------- helpers
function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
// an editor's timecode, top right under "SOUND FX"
function tcode(t, a = 1, tt = t) {
  const f = Math.floor(tt * 24), ff = f % 24, ss = Math.floor(f / 24) % 60;
  const s = `00:00:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
  text(s, W - 90, 372, 24, { align: "right", weight: 500, alpha: 0.62 * a, spacing: 2 });
  dot(W - 90 - width(s, 24, SANS, 500, false, 2) - 22, 372, 5, a * (0.45 + 0.4 * Math.sin(t * 4)));
}
// draw fn into an offscreen layer, then composite it with motion ghosts trailing behind (vx, vy = px of travel)
const OFF = document.createElement("canvas"); OFF.width = W; OFF.height = H;
function layer(fn, vx = 0, vy = 0, n = 7) {
  const c = OFF.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.clearRect(0, 0, W, H);
  drawInto(c, fn);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const a0 = g.globalAlpha, sp = Math.hypot(vx, vy);
  if (sp >= 2) for (let i = n; i >= 1; i--) { g.globalAlpha = a0 * 0.42 * (1 - i / (n + 1)); g.drawImage(OFF, -vx * i / n, -vy * i / n); }
  g.globalAlpha = a0; g.drawImage(OFF, 0, 0); g.restore();
}
// camera punch: re-shoot what is on the canvas so far, shifted and zoomed (shakes background and content together)
function punch(dx, dy, s = 1) {
  if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3 && Math.abs(s - 1) < 0.002) return;
  s = Math.max(s, 1 + 2.2 * Math.max(Math.abs(dx) / W, Math.abs(dy) / H) + 0.004);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = "none";
  g.translate(CX + dx, H / 2 + dy); g.scale(s, s); g.drawImage(cv, -W / 2, -H / 2); g.restore();
}
// a horizontally smeared word: ghosts trail opposite to its motion
function whipText(s, x, y, size, o, vx) {
  const n = 6;
  if (Math.abs(vx) > 2) for (let i = n; i >= 1; i--) text(s, x - vx * i / n, y, size, { ...o, alpha: (o.alpha ?? 1) * 0.3 * (1 - i / (n + 1)), blur: 6 + i * 1.5, shadow: false });
  text(s, x, y, size, { ...o, blur: Math.min(10, Math.abs(vx) * 0.04) + (o.blur || 0) });
}
// a glass clip frame: the reel's recurring object (a shot on an editor's timeline)
function clipFrame(w, h, o = {}) {
  const a = o.a ?? 1, ca = (o.content ?? 1) * a; if (a <= 0.003) return;
  glass(0, 0, w, h, Math.min(w, h) * 0.11, { a, tint: o.tint ?? 0.13, fill: o.fill || 0 });
  if (ca <= 0.003) return;
  g.save(); g.globalAlpha *= ca;
  const L = -w / 2 + w * 0.1, R = w / 2 - w * 0.1, T = -h / 2 + h * 0.1, B = h / 2 - h * 0.1, fs = w * 0.085;
  text(o.num || "01", L, T + fs * 0.4, fs, { align: "left", weight: 600, alpha: 0.75, shadow: false, spacing: 1 });
  text(o.dur || "", R, T + fs * 0.4, fs, { align: "right", alpha: 0.6, shadow: false });
  wave(L, -h * 0.02, R - L, h * 0.16, 18, 0, o.prog ?? 1, o.seed || 1, 0.85);
  text(o.name || "", L, B - fs * 0.4, w * 0.2, { font: SERIF, italic: true, align: "left", shadow: false });
  // crop marks
  const m = w * 0.06;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * (w / 2 - w * 0.045), y = sy * (h / 2 - w * 0.045); line(x, y, x - sx * m, y, 1.5, 0.45); line(x, y, x, y - sy * m, 1.5, 0.45); }
  g.restore();
}

// ---------------------------------------------------------------- hook: Cut. Glide. Land.
SC.hook = (t) => {
  tcode(t, sine(t / 0.5));
  // Cut. whips in from the left on the swipe, a razor line slices behind it
  const uc = U("h_cut", t), kc = eOut(uc / 0.3), kc1 = eOut((uc - 1 / 60) / 0.3);
  if (uc > -0.02) {
    const x = lerp(-430, 110, kc), vx = (kc - kc1) * 540;
    whipText("Cut.", x, 700, 150, { font: SERIF, align: "left", alpha: clamp(uc / 0.1) }, vx * 3);
    const wc = width("Cut.", 150, SERIF);
    const ul = uc - 0.22;
    if (ul > 0) { const k = eOut(ul / 0.35), fa = 1 - clamp((ul - 0.25) / 0.6); line(110 + wc + 44, 700 - 80 * k, 110 + wc + 44, 700 + 80 * k, 2, 0.8 * fa); }
  }
  // Glide. drifts in, slow and soft
  const kg = eIO((t - E("h_glide").start + 0.05) / 0.85);
  if (kg > 0) text("Glide.", CX + 300 * (1 - kg), 860, 150, { font: SERIF, alpha: kg, blur: (1 - kg) * 18 });
  // Land. drops onto the page and slams
  const ul = U("h_land", t), wl = width("Land.", 150, SERIF, 400, true);
  if (ul > -0.24) {
    const p = eIn((ul + 0.24) / 0.24), sq = ul > 0 ? Math.exp(-ul / 0.07) : 0;
    const s = lerp(1.7, 1, p) * (1 + 0.05 * sq);
    g.save(); g.translate(970 - wl / 2, 1020); g.scale(s, s * (1 - 0.06 * sq));
    text("Land.", 0, 0, 150, { font: SERIF, italic: true, alpha: p, blur: (1 - p) * 20, glow: 0.25 * sq });
    g.restore();
    if (ul > 0) { const k = eOut(ul / 0.5); line(970, 1100, 970 - wl * k, 1100, 2, 0.7); ring(970 - wl / 2, 1020, 120 + 260 * eOut(ul / 0.7), 1.5, 0.5 * (1 - clamp(ul / 0.7))); }
  }
  // the pill lifts into place on the uplifter
  const up = U("h_pill", t);
  if (up > 0) {
    const k = eOut(up / 0.7), y = 1250 + (1 - k) * 60;
    g.save(); g.globalAlpha *= k;
    glass(CX, y, 440, 80, 40, { tint: 0.15 });
    g.save(); g.strokeStyle = WHITE; g.lineWidth = 2; g.globalAlpha *= 0.9;
    g.beginPath(); g.roundRect(CX - 176, y - 14, 30, 22, 5); g.stroke(); g.beginPath(); g.roundRect(CX - 166, y - 6, 30, 22, 5); g.stroke(); g.restore();
    text("Transitions for editors", CX + 22, y + 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
  if (ul > 0) punch(0, 16 * Math.exp(-ul / 0.12) * Math.cos(ul * 45), 1 + 0.015 * Math.exp(-ul / 0.2));
};

// ---------------------------------------------------------------- 01 whoosh: fly-bys, a filmstrip, a word on a swipe
const STRIP = [["Air", "1.2 s"], ["Fly-by", "2.1 s"], ["Swish", "0.5 s"], ["Swipe", "0.3 s"], ["Spin", "1.5 s"], ["Zoom", "1.2 s"], ["Sub", "2.0 s"]];
function flyBy(t, key, dir, name, num, dur, seed) {
  const u = t - E(key).hit, q = (u + 1.0) / 1.0;
  if (q < 0 || q > 1.24) return;
  const pos = (qq) => ({ s: 0.14 * Math.exp(3.25 * qq), x: CX + dir * 1350 * Math.pow(Math.max(0, qq), 4), y: 930 - 120 * qq * qq });
  const p = pos(q), p1 = pos(q - 1 / 60);
  const a = sine(q / 0.25) * (1 - sine((q - 1.0) / 0.22));
  layer(() => {
    g.translate(p.x, p.y); g.rotate(dir * 0.22 * q * q); g.scale(p.s, p.s);
    clipFrame(360, 480, { a, name, num, dur, seed, tint: 0.15 });
  }, (p.x - p1.x) * 2.5, (p.y - p1.y) * 2.5);
}
function stripC(t) {
  const step = (key, from, to, d = 0.32) => lerp(from, to, eOut((t - E(key).start) / d));
  if (t < E("sw1").start) return -4;
  if (t < E("sw2").start) return step("sw1", -4, 2, 0.36);
  if (t < E("sw3").start) return step("sw2", 2, 3);
  if (t < 11.62) return step("sw3", 3, 4);
  return lerp(4, 5, eOut((t - 11.62) / 0.3));
}
SC.whoosh = (t, sc) => {
  chapter("01", "Whoosh", t, sc.t0); tcode(t);
  const zk = eIn((t - 11.86) / 0.4);            // the zoom-through into chapter 02
  flyBy(t, "fly1", -1, "Fly-by", "02", "2.1 s", 1.7);
  flyBy(t, "fly2", 1, "Pass", "03", "1.8 s", 2.9);
  // headline: line one blurs in, the accent word whips in on the swipe
  g.save(); g.globalAlpha *= 1 - zk;
  reveal([{ s: "Every" }, { s: "cut" }, { s: "needs" }, { s: "a" }], CX, 510, 104, 7.05, t);
  const us = U("swipe", t);
  if (us > -0.02) {
    const k = eOut(us / 0.3), k1 = eOut((us - 1 / 60) / 0.3), x = lerp(CX + 760, CX, k);
    whipText("whoosh.", x, 640, 150, { font: SERIF, italic: true, alpha: clamp(us / 0.08), glow: 0.12 }, (x - lerp(CX + 760, CX, k1)) * 3);
  }
  g.restore();
  // the filmstrip
  const c = stripC(t), c1 = stripC(t - 1 / 60);
  if (c > -3.95 || t > E("sw1").start) {
    const sp = 300, y = 1060;
    const sk = E("spin"), spinP = clamp((t - (sk.hit - 0.62)) / 0.62), ang = Math.PI * 2 * eIn(spinP);
    const settle = t > sk.hit ? 1 + 0.05 * Math.exp(-(t - sk.hit) / 0.12) * Math.cos((t - sk.hit) * 30) : 1;
    layer(() => {
      STRIP.forEach(([name, dur], i) => {
        const d = i - c, x = CX + d * sp, ad = Math.abs(d);
        if (x < -260 || x > W + 260) return;
        const focus = clamp(1 - ad), isZoom = i === 5;
        let s = lerp(0.84, 1, focus), a = lerp(0.5, 1, focus), xx = x, yy = y;
        if (zk > 0) {
          if (isZoom) { s *= lerp(1, 6.5, zk); a *= 1 - clamp((zk - 0.35) / 0.65); }
          else { xx += Math.sign(d || 1) * 500 * zk; a *= 1 - zk; }
        }
        g.save(); g.translate(xx, yy); g.scale(s * (i === 4 ? Math.cos(ang) * settle : 1), s);
        const back = i === 4 && Math.cos(ang) < 0;
        clipFrame(250, 340, { a, name, dur, num: String(i + 1).padStart(2, "0"), seed: i * 1.3 + 0.4, content: back ? 0 : 1, tint: focus > 0.5 ? 0.18 : 0.11 });
        g.restore();
      });
      // the playhead under the strip
      const ph = sine((t - E("sw1").start - 0.25) / 0.4) * (1 - zk);
      if (ph > 0) {
        line(CX - 420, y + 230, CX + 420, y + 230, 1.5, 0.3 * ph);
        for (let i = -7; i <= 7; i++) line(CX + i * 60 - ((c * sp) % 60), y + 222, CX + i * 60 - ((c * sp) % 60), y + 238, 1.5, 0.35 * ph * (1 - Math.abs(i) / 8));
        g.save(); g.globalAlpha *= ph; g.fillStyle = WHITE; g.beginPath(); g.moveTo(CX - 9, y + 204); g.lineTo(CX + 9, y + 204); g.lineTo(CX, y + 218); g.closePath(); g.fill(); g.restore();
        line(CX, y + 216, CX, y + 252, 2.5, ph);
      }
    }, (c - c1) * -sp * 2.5, 0);
  }
};

// ---------------------------------------------------------------- 02 rise: a riser charges the ring, a boom lands the title
SC.rise = (t, sc) => {
  chapter("02", "Rise", t, sc.t0); tcode(t);
  const r0 = E("riser").start, bh = E("boom").hit, q = clamp((t - r0) / (bh - r0)), ub = t - bh;
  const cy = 1015, R = 196;
  // headline: the type tightens as the riser climbs, then blows away on the boom
  const gone = sine(ub / 0.4);
  if (gone < 1) {
    g.save(); g.globalAlpha *= 1 - gone; g.translate(0, -60 * eOut(ub / 0.5) * (ub > 0 ? 1 : 0));
    reveal([{ s: "Build" }, { s: "the" }], CX, 505, 104, 12.6, t);
    const k = sine((t - 12.95) / 0.7), sp = lerp(38, -1, eIO(q));
    text("tension.", CX + sp / 2, 630 + (1 - k) * 20, 132, { font: SERIF, italic: true, alpha: k, blur: (1 - k) * 14 + gone * 16, spacing: sp, glow: 0.2 * q * q });
    g.restore();
  }
  // the ring
  const ka = sine((t - r0 + 0.25) / 0.6), burst = ub > 0 ? sine(ub / 0.35) : 0;
  if (ka > 0 && burst < 1) {
    const j = Math.pow(q, 3) * 4 * (ub < 0 ? 1 : 0), jx = j * Math.sin(t * 91), jy = j * Math.cos(t * 77);
    const s = lerp(0.88, 1, ka) * (1 + 0.25 * burst);
    g.save(); g.globalAlpha *= ka * (1 - burst); g.translate(CX + jx, cy + jy); g.scale(s, s);
    // particles drift in toward the ring, faster as it charges
    const ph0 = Math.max(0, t - r0);
    for (let i = 0; i < 46; i++) {
      const a = hash(i, 4) * Math.PI * 2, ph = (hash(i, 8) + ph0 * (0.22 + 0.55 * q)) % 1, rr = lerp(560, R + 70, eIn(ph));
      dot(Math.cos(a) * rr, Math.sin(a) * rr, 1.5 + 1.5 * hash(i, 2), 0.7 * sine(ph / 0.3) * (1 - clamp((ph - 0.85) / 0.15)) * clamp((t - r0) / 0.6));
    }
    glass(0, 0, R * 2, R * 2, R, { tint: 0.05 + 0.12 * q * q, fill: ub > -0.05 ? 0.35 * Math.exp(-Math.max(0, ub) / 0.08) : 0 });
    const n = 72, lit = q * n;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2, on = i < lit, head = on && i > lit - 3;
      const r1 = R + 26, r2 = R + (i % 6 === 0 ? 58 : 46) + (head ? 8 : 0);
      line(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, i % 6 === 0 ? 3 : 2, on ? (head ? 1 : 0.85) : 0.22);
    }
    g.save(); g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round"; g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = 16 * q;
    if (q > 0.002) { g.beginPath(); g.arc(0, 0, R + 80, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); g.stroke(); }
    g.restore();
    const pct = String(Math.round(q * 100)).padStart(2, "0");
    text(pct, -6, -8, 150, { font: SERIF, shadow: false, glow: 0.3 * q * q });
    text("%", width(pct, 150, SERIF) / 2 + 10, -38, 40, { font: SERIF, italic: true, alpha: 0.8, shadow: false });
    text("CHARGE", 0, 82, 22, { weight: 600, alpha: 0.6, spacing: 6, shadow: false });
    g.restore();
  }
  // the boom: a flash, shockwaves, the title lands
  if (ub > -0.02) {
    for (let i = 0; i < 3; i++) { const u = ub - i * 0.12; if (u > 0) ring(CX, cy, R + 90 + eOut(u / 1.3) * 760, 2.5 - i * 0.6, 0.75 * (1 - clamp(u / 1.3))); }
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + hash(i, 1) * 0.2, d = eOut(ub / 1.1) * (260 + 360 * hash(i, 3)), rr = R + 60 + d;
      line(CX + Math.cos(a) * rr, cy + Math.sin(a) * rr, CX + Math.cos(a) * (rr + 30 * (1 - clamp(ub / 1.1))), cy + Math.sin(a) * (rr + 30 * (1 - clamp(ub / 1.1))), 2, 0.8 * (1 - clamp(ub / 1.1)));
    }
    const ud = U("down", t), sink = 26 * eIO(ud / 1.4) * (ud > 0 ? 1 : 0);
    const k = sine((ub + 0.02) / 0.4), s = lerp(1.3, 1, eOut((ub + 0.02) / 0.45));
    g.save(); g.translate(CX, 980 + sink); g.scale(s, s);
    const w1 = width("Then", 170, SERIF), w2 = width("boom.", 170, SERIF, 400, true), gap = 40, x0 = -(w1 + gap + w2) / 2;
    const glow = 0.4 * Math.exp(-Math.max(0, ub) / 0.6);
    text("Then", x0, 0, 170, { font: SERIF, align: "left", alpha: k, blur: (1 - k) * 22, glow });
    text("boom.", x0 + w1 + gap, 0, 170, { font: SERIF, italic: true, align: "left", alpha: k, blur: (1 - k) * 22, glow: glow + 0.1 });
    g.restore();
    // the downlifter settles it: a falling sweep and the recipe pill
    if (ud > 0) {
      const fy = lerp(1090, 1330, eIn(ud / 1.2)), fa = Math.sin(Math.PI * clamp(ud / 1.2));
      const gr = g.createLinearGradient(0, fy - 70, 0, fy); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, `rgba(255,255,255,${0.16 * fa})`);
      g.fillStyle = gr; g.fillRect(170, fy - 70, W - 340, 70); line(170, fy, W - 170, fy, 1.5, 0.7 * fa);
      const kp = sine((ud - 0.25) / 0.6), py = 1190 + (1 - kp) * -30;
      g.save(); g.globalAlpha *= kp;
      const a = "Noise Riser", b = "Cinematic Boom", wa = width(a, 28, SANS, 600), wb = width(b, 28, SANS, 600), w = wa + wb + 150;
      glass(CX, py, w, 80, 40, { tint: 0.15 });
      text(a, CX - w / 2 + 40, py + 1, 28, { align: "left", weight: 600, shadow: false });
      line(CX - w / 2 + 58 + wa, py + 1, CX - w / 2 + 92 + wa, py + 1, 2, 0.8);
      g.save(); g.fillStyle = WHITE; g.beginPath(); const ax = CX - w / 2 + 98 + wa; g.moveTo(ax, py + 1); g.lineTo(ax - 9, py - 6); g.lineTo(ax - 9, py + 8); g.closePath(); g.fill(); g.restore();
      text(b, CX + w / 2 - 40, py + 1, 28, { align: "right", weight: 600, shadow: false });
      g.restore();
    }
    { g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= 0.24 * Math.exp(-Math.max(0, ub) / 0.09) * clamp((ub + 0.02) / 0.02); g.fillStyle = "#ffe9d2"; g.fillRect(0, 0, W, H); g.restore(); }
    const e = Math.exp(-Math.max(0, ub) / 0.28);
    punch(22 * e * Math.sin(ub * 53), 30 * e * Math.cos(ub * 41), 1 + 0.06 * Math.exp(-Math.max(0, ub) / 0.5));
  }
};

// ---------------------------------------------------------------- 03 drop: sub drop, tape stop, tape start, slam
function tapeSpeed(t) {
  if (t < E("sub").hit) return 0;
  const ts = E("tstop").start, tr = E("tstart").start, sl = E("slam").hit;
  if (t >= sl) return 0;
  if (t < ts) return 1;
  if (t < ts + 1.1) return Math.pow(1 - (t - ts) / 1.1, 2);
  if (t < tr) return 0;
  return Math.min(1, Math.pow((t - tr) / 0.85, 2));
}
function tapePos(t) { let p = 0; const t0 = E("sub").hit, dt = 1 / 240; for (let x = t0; x < t; x += dt) p += tapeSpeed(x) * Math.min(dt, t - x); return p; }
SC.drop = (t, sc) => {
  chapter("03", "Drop", t, sc.t0); tcode(t);
  const sh = E("sub").hit, us = t - sh, FW = 840, FH = 540, cy = 1030;
  // the frame falls and slams on the sub drop
  // it hovers in, high and light, then the sub drop pulls it down
  const fall = eIn((us + 0.26) / 0.26), fall1 = eIn((us + 0.26 - 1 / 60) / 0.26), hov = sine((us + 0.75) / 0.45);
  const fy = (f) => lerp(690 - 26 * Math.sin((t - sh) * 3), cy, f);
  if (us > -0.75) {
    const sq = us > 0 ? Math.exp(-us / 0.09) * Math.cos(us * 34) : 0;
    const sp = tapeSpeed(t), pos = tapePos(t), ul = U("slam", t);
    layer(() => {
      g.translate(CX, fy(fall)); g.scale(1 + 0.05 * sq, 1 - 0.07 * sq);
      // after the slam the shut frame folds into a line, then into a full stop
      const col = ul > 0.3 ? eIO((ul - 0.3) / 0.5) : 0, col2 = ul > 0.75 ? eIO((ul - 0.75) / 0.45) : 0;
      if (col > 0) {
        const hh = Math.max(24, FH * (1 - col)), ww = lerp(FW, 24, col2);
        glass(0, 0, ww, hh, Math.min(44 + col * 40, hh / 2, ww / 2), { tint: 0.24 + 0.5 * col2 });
        if (col2 < 1) line(-ww / 2 + 30 * (1 - col2), 0, ww / 2 - 30 * (1 - col2), 0, 2, 0.9 * (1 - col2));
        if (col2 > 0) dot(0, 0, 12, col2, 26);
        return;
      }
      g.globalAlpha *= hov; if (us < 0) g.scale(lerp(0.9, 1, fall), lerp(0.9, 1, fall));
      glass(0, 0, FW, FH, 44, { tint: 0.04 });
      // inside the frame: a marquee of type that the tape stop drags to a halt
      g.save(); g.beginPath(); g.roundRect(-FW / 2 + 2, -FH / 2 + 2, FW - 4, FH - 4, 42); g.clip();
      const words = ["Cut", "Glide", "Land", "Drop"], ws = words.map((w, i) => width(w, 128, SERIF, 400, i % 2 === 1) + 110);
      const total = ws.reduce((a, b) => a + b, 0);
      let x = -FW / 2 + 60 - ((pos * 420) % total);
      const sag = (1 - sp) * (t > E("tstop").start && t < E("tstart").start + 0.9 ? 1 : 0);
      for (let rep = 0; rep < 3; rep++) words.forEach((w, i) => {
        if (x < FW / 2 + 40 && x + ws[i] > -FW / 2 - 40) {
          text(w, x, -40 + sag * 14, 128, { font: SERIF, italic: i % 2 === 1, align: "left", shadow: false, alpha: 0.95 - 0.3 * sag, blur: Math.min(3, sp * 1.1) });
          dot(x + ws[i] - 55, -40 + sag * 14, 6, 0.6);
        }
        x += ws[i];
      });
      g.restore();
      // transport: timecode, scrubber with playhead, speed readout
      const by = FH / 2 - 108;
      line(-FW / 2 + 60, by, FW / 2 - 60, by, 2, 0.3);
      const px = lerp(-FW / 2 + 60, FW / 2 - 60, ((pos * 0.18) % 1));
      line(-FW / 2 + 60, by, px, by, 2, 0.9); dot(px, by, 9, 1, 10);
      const ft = Math.floor((pos + 21.6) * 24), tcs = `00:00:${String(Math.floor(ft / 24) % 60).padStart(2, "0")}:${String(ft % 24).padStart(2, "0")}`;
      text(tcs, -FW / 2 + 60, by + 52, 28, { align: "left", weight: 500, spacing: 2, shadow: false, alpha: 0.85 });
      const paused = sp < 0.02 && t > E("tstop").start;
      if (paused) { g.save(); g.fillStyle = WHITE; g.globalAlpha *= 0.9; g.fillRect(FW / 2 - 236, by + 38, 7, 28); g.fillRect(FW / 2 - 222, by + 38, 7, 28); g.restore(); }
      text(`${sp.toFixed(2)}×`, FW / 2 - 60, by + 52, 28, { align: "right", weight: 600, shadow: false });
      // the slam: shutters from top and bottom close on the frame
      if (ul > -0.14) {
        const k = eIn((ul + 0.14) / 0.14), rat = ul > 0 ? 0.035 * Math.exp(-ul / 0.12) * Math.sin(ul * 70) : 0, hh = (FH / 2) * clamp(k - Math.abs(rat));
        g.save(); g.beginPath(); g.roundRect(-FW / 2, -FH / 2, FW, FH, 44); g.clip();
        glass(0, -FH / 2 + hh / 2, FW, hh + 1, 0, { tint: 0.24 }); glass(0, FH / 2 - hh / 2, FW, hh + 1, 0, { tint: 0.24 });
        if (ul > 0) line(-FW / 2 + 40, 0, FW / 2 - 40, 0, 2, 0.9 * Math.exp(-ul / 0.6) + 0.25);
        g.restore();
      }
    }, 0, (fy(fall) - fy(fall1)) * 2.5);
    if (us > 0) for (let i = 0; i < 22; i++) {                 // dust kicked off the floor of the frame
      const d = eOut(us / 0.9), sd = i % 2 ? 1 : -1, x = CX + sd * (FW / 2 - 30 + d * (60 + 160 * hash(i, 1))), y = cy + FH / 2 - 10 + d * (10 + 70 * hash(i, 2)) - Math.sin(Math.PI * d) * 40 * hash(i, 3);
      dot(x, y, 1.5 + 1.5 * hash(i, 4), 0.75 * (1 - clamp(us / 0.9)));
    }
  }
  // headlines: slow it down / spin it back / full stop
  const hy = 560;
  const head = (a, b, t0, t1, mode) => {
    const u = t - t0, out = t1 ? sine((t - t1) / 0.3) : 0;
    if (u < -0.05 || out >= 1) return;
    const k = mode === "punch" ? eOut(u / 0.16) : sine(u / 0.45);
    const s = mode === "punch" ? lerp(1.35, 1, k) * (1 + 0.04 * Math.exp(-Math.max(0, u - 0.16) / 0.1)) : lerp(0.9, 1, eOut(u / 0.6));
    const w1 = width(a, 116, SERIF), w2 = width(b, 116, SERIF, 400, true), gap = 30, x0 = -(w1 + gap + w2) / 2;
    g.save(); g.globalAlpha *= clamp(u / 0.08) * (1 - out); g.translate(CX, hy); g.scale(s, s);
    if (mode === "spin") g.rotate(-0.12 * (1 - eOut(u / 0.7)));
    text(a, x0, 0, 116, { font: SERIF, align: "left", blur: (1 - k) * 12 + out * 10 });
    text(b, x0 + w1 + gap, 0, 116, { font: SERIF, italic: true, align: "left", blur: (1 - k) * 12 + out * 10, glow: 0.1 });
    g.restore();
  };
  head("Slow it", "down.", E("slow").hit, E("tstart").start - 0.35, "punch");
  head("Spin it", "back.", E("tstart").start, E("slam").hit - 0.32, "spin");
  head("Full", "stop.", E("slam").hit, 0, "punch");
  const up = U("slow", t); if (up > 0) punch(0, 0, 1 + 0.012 * Math.exp(-up / 0.12));
  if (us > 0) { const e = Math.exp(-us / 0.22); punch(6 * e * Math.sin(us * 50), 34 * e * Math.cos(us * 38), 1 + 0.04 * Math.exp(-us / 0.35)); }
  const ul = U("slam", t); if (ul > 0) { const e = Math.exp(-ul / 0.16); punch(0, 18 * e * Math.cos(ul * 60), 1 + 0.02 * e); }
};

// ---------------------------------------------------------------- 04 reveal: the reverse cymbal sucks the doors shut, a braam opens them
const PACKS = [["p1", "01", "Whooshes & Transitions", "21"], ["p2", "02", "Risers & Builds", "20"], ["p3", "03", "Impacts & Hits", "22"]];
SC.reveal = (t, sc) => {
  chapter("04", "Reveal", t, sc.t0); tcode(t);
  const hit = E("braam").hit, ub = t - hit, cst = E("cym").start, cy = 975, DW = 400, DH = 740;
  // kicker
  const kk = sine((t - 28.3) / 0.6) * (1 - sine((ub + 0.15) / 0.3));
  if (kk > 0) text("Save the best for last", CX, 505, 34, { weight: 500, alpha: 0.85 * kk, spacing: 1, blur: (1 - kk) * 8 });
  // suction: the cymbal pulls dust and the doors toward the seam
  const sp = clamp((t - cst) / (hit - cst));
  if (ub < 0 && t > cst - 0.2) {
    for (let i = 0; i < 56; i++) {
      const a = hash(i, 6) * Math.PI * 2, st = hash(i, 7) * 0.55, p = clamp((sp - st) / (1 - st)), rr = lerp(620 + 200 * hash(i, 9), 6, eIn(p));
      if (p > 0 && p < 1) { const x = CX + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.9; line(x, y, x + Math.cos(a) * 26 * p, y + Math.sin(a) * 26 * p, 1.5, 0.7 * sine(p / 0.25)); }
    }
  }
  const close = Math.pow(clamp((t - (cst + 0.1)) / (hit - cst - 0.1)), 1.6);
  const open = ub > 0 ? eOut(ub / 0.75) : 0;
  if (open < 1 && t > cst - 0.1) {
    const da = clamp((t - cst + 0.1) / 0.4) * (1 - clamp((open - 0.4) / 0.6));
    for (const sd of [-1, 1]) {
      const x = CX + sd * (DW / 2 + lerp(560, 0, close) + open * 620);
      g.save(); g.globalAlpha *= da; g.translate(x, cy); g.rotate(sd * 0.06 * open);
      clipFrame(DW, DH, { tint: 0.05 + 0.06 * close, name: sd < 0 ? "Out" : "In", num: sd < 0 ? "A" : "B", dur: sd < 0 ? "00:28" : "00:30", seed: sd < 0 ? 3.1 : 4.4, prog: sd < 0 ? 1 : 0 });
      g.restore();
    }
    // the seam where they meet glows hotter as the cymbal swells
    const ga = Math.pow(close, 2) * (1 - open);
    if (ga > 0.01) {
      g.save(); g.globalCompositeOperation = "screen";
      // a soft vertical beam: a radial glow squeezed into an ellipse
      const bw = 30 + 400 * open, RH = DH / 2 + 80;
      g.translate(CX, cy); g.scale(bw / RH, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, RH);
      gr.addColorStop(0, `rgba(255,242,224,${0.9 * ga})`); gr.addColorStop(0.5, `rgba(255,225,190,${0.4 * ga})`); gr.addColorStop(1, "rgba(255,210,170,0)");
      g.fillStyle = gr; g.fillRect(-RH, -RH, RH * 2, RH * 2); g.restore();
    }
  }
  // the title, under the braam
  if (ub > -0.02) {
    const k = sine((ub - 0.05) / 0.6), breath = 1 + 0.025 * eIO(ub / 4);
    const glow = 0.18 + 0.25 * Math.exp(-ub / 1.2);
    g.save(); g.translate(CX, 900); g.scale(breath, breath);
    reveal([{ s: "Make" }, { s: "every" }, { s: "cut" }], 0, -100, 116, hit + 0.05, t, { stagger: 0.1 });
    text("land.", 0, 78, 200, { font: SERIF, italic: true, alpha: k, blur: (1 - k) * 22, glow });
    g.restore();
    if (ub < 1.6) for (let i = 0; i < 2; i++) { const u = ub - i * 0.18; if (u > 0) ring(CX, 900, 120 + eOut(u / 1.5) * 700, 2, 0.6 * (1 - clamp(u / 1.5))); }
    if (ub < 0.5) { g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= 0.4 * Math.exp(-ub / 0.15); g.fillStyle = "#ffe8cc"; g.fillRect(0, 0, W, H); g.restore(); }
  }
  // the three packs land, one thud each
  PACKS.forEach(([key, num, name, n], i) => {
    const u = U(key, t); if (u < -0.16) return;
    const f = eIn((u + 0.16) / 0.16), sq = u > 0 ? Math.exp(-u / 0.07) : 0, y = 1138 + i * 96 - (1 - f) * 44;
    const later = PACKS[i + 1] && t > E(PACKS[i + 1][0]).hit ? 0.8 : 1;
    g.save(); g.globalAlpha *= clamp(f * 1.5) * later; g.translate(CX, y); g.scale(1 + 0.03 * sq, 1 - 0.08 * sq);
    glass(0, 0, 680, 78, 39, { tint: 0.13 + 0.12 * sq });
    text(num, -300, 1, 24, { align: "left", weight: 600, alpha: 0.6, spacing: 2, shadow: false });
    text(name, -248, 1, 30, { align: "left", weight: 600, shadow: false });
    text(`${n} sounds`, 300, 1, 25, { align: "right", alpha: 0.7, shadow: false });
    g.restore();
  });
  if (ub > 0) { const e = Math.exp(-ub / 0.3); punch(14 * e * Math.sin(ub * 47), 14 * e * Math.cos(ub * 39), 1 + 0.035 * Math.exp(-ub / 0.6)); }
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
