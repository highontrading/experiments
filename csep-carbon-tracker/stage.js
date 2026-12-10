// CSEP Carbon Tracker explainer: the whole film as renderAt(t).
// Timing comes from build/timeline.js (window.TL); data from data.js (window.TRACKER).
"use strict";
const W = 1920, H = 1080;
const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const p = (t, a, b) => clamp((t - a) / (b - a));
const eo = (k) => 1 - Math.pow(1 - k, 3);
const eo5 = (k) => 1 - Math.pow(1 - k, 5);
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- timeline helpers ----------
const SENT = Object.fromEntries(TL.sentences.map((s) => [s.id, s]));
const SC = Object.fromEntries(TL.scenes.map((s) => [s.name, s]));
// time of the n-th word in a sentence that contains `frag`
function wt(sid, frag, nth = 0, edge = "t0") {
  const ws = SENT[sid].words.filter((w) => w.w.toLowerCase().includes(frag.toLowerCase()));
  return (ws[nth] || ws[0])[edge];
}

// ---------- DOM helpers ----------
function el(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; }
function css(e, o) { Object.assign(e.style, o); return e; }
function tf(e, { x = 0, y = 0, s = 1, r = 0, o = 1, sx, sy } = {}) {
  e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx ?? s},${sy ?? s})`;
  e.style.opacity = o;
}
function torn(seed, amp = 1.2, n = 46) {
  const R = rng(seed), pts = [];
  const j = () => (R() - 0.5) * amp * 2;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${clamp(amp + j(), 0, 6)}%`);
  for (let i = 0; i <= n * 0.6; i++) pts.push(`${clamp(100 - amp + j() * 0.6, 94, 100)}% ${(i / (n * 0.6)) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${clamp(100 - amp + j(), 94, 100)}%`);
  for (let i = Math.floor(n * 0.6); i >= 0; i--) pts.push(`${clamp(amp + j() * 0.6, 0, 6)}% ${(i / (n * 0.6)) * 100}%`);
  return `polygon(${pts.join(",")})`;
}
function photo(parent, src, { x, y, w, h, seed = 1, tone = "", color = false, amp = 1.1 }) {
  const d = el("div", "photo abs" + (color ? " color" : ""), parent);
  css(d, { left: x + "px", top: y + "px", width: w + "px", height: h + "px", clipPath: torn(seed, amp) });
  const img = el("img", "", d); img.src = src;
  el("div", "ht", d);
  const tint = el("div", "tint", d);
  if (tone) tint.style.background = tone;
  d.img = img; d.tint = tint;
  return d;
}
function text(parent, html, { x, y, size = 100, cls = "H", color, w, align, weight }) {
  const d = el("div", "abs " + cls, parent, html);
  css(d, { left: x + "px", top: y + "px", fontSize: size + "px" });
  if (color) d.style.color = color;
  if (w) d.style.width = w + "px";
  if (align) d.style.textAlign = align;
  if (weight) d.style.fontWeight = weight;
  return d;
}
function tag(parent, html, x, y, kind = "") { const d = el("div", "abs tag " + kind, parent, html); css(d, { left: x + "px", top: y + "px" }); return d; }
function brush(parent, x, y, w, h, seed = 3) { const d = el("div", "brush", parent); css(d, { left: x + "px", top: y + "px", width: w + "px", height: h + "px", clipPath: torn(seed, 2.2, 30) }); return d; }
const NS = "http://www.w3.org/2000/svg";
function svg(parent, x = 0, y = 0, w = W, h = H) { const s = document.createElementNS(NS, "svg"); s.setAttribute("width", w); s.setAttribute("height", h); s.style.left = x + "px"; s.style.top = y + "px"; parent.appendChild(s); return s; }
function sv(parent, tagName, attrs) { const e = document.createElementNS(NS, tagName); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
function drawOn(path, k) { const L = path.__len || (path.__len = path.getTotalLength()); path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - k); }
// hand-drawn ellipse path
function scribble(cx, cy, rx, ry, seed = 5, turns = 1.15) {
  const R = rng(seed); let d = ""; const N = 70;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI * 0.6 + (i / N) * Math.PI * 2 * turns, wob = 1 + (R() - 0.5) * 0.05 + i / N * 0.08;
    d += (i ? "L" : "M") + (cx + Math.cos(a) * rx * wob).toFixed(1) + " " + (cy + Math.sin(a) * ry * wob).toFixed(1);
  }
  return d;
}

const scenesRoot = $("#scenes"), chrome = $("#chrome");
const S = {}; // scene objects
function scene(name, build, draw) { const root = el("div", "scene", scenesRoot); const o = { name, root, draw }; build(root, o); S[name] = o; return o; }

// ---------- decorative canvas (wire globes, rings, hatch circles, plus grids, network) ----------
const deco = $("#deco").getContext("2d");
function globe(ctx, cx, cy, r, rot, alpha = 0.55, tilt = 0.35) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = "#3d3d3d"; ctx.lineWidth = 1;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const proj = (la, lo) => { let x = Math.cos(la) * Math.sin(lo + rot), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo + rot); const y2 = y * ct - z * st, z2 = y * st + z * ct; return [cx + x * r, cy - y2 * r, z2]; };
  for (let i = -8; i <= 8; i++) { const la = (i / 9) * Math.PI / 2; ctx.beginPath(); let first = true; for (let j = 0; j <= 72; j++) { const [x, y, z] = proj(la, (j / 72) * Math.PI * 2); if (z < -0.05) { first = true; continue; } first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; } ctx.stroke(); }
  for (let i = 0; i < 24; i++) { const lo = (i / 24) * Math.PI * 2; ctx.beginPath(); let first = true; for (let j = 0; j <= 48; j++) { const [x, y, z] = proj(-Math.PI / 2 + (j / 48) * Math.PI, lo); if (z < -0.05) { first = true; continue; } first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; } ctx.stroke(); }
  ctx.globalAlpha = alpha * 0.9; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function rings(ctx, cx, cy, r, n, k, color = "#FFD83A", lw = 9) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw;
  for (let i = 0; i < n; i++) { const rr = r * (0.18 + (0.82 * (i + 1)) / n) * eo(clamp(k * 1.6 - i * 0.12)); if (rr <= 1) continue; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function hatch(ctx, cx, cy, r, k, alpha = 0.6) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * eo(k), 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = alpha; ctx.strokeStyle = "#444"; ctx.lineWidth = 1.6;
  for (let i = -r * 2; i < r * 2; i += 13) { ctx.beginPath(); ctx.moveTo(cx + i - r, cy + r); ctx.lineTo(cx + i + r, cy - r); ctx.stroke(); }
  ctx.restore();
}
function plusGrid(ctx, x, y, cols, rows, k, gap = 42, alpha = 0.55) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = "#555"; ctx.lineWidth = 1.5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const kk = clamp(k * 2 - (i + j) * 0.06); if (kk <= 0) continue; const s = 7 * kk, px = x + i * gap, py = y + j * gap; ctx.beginPath(); ctx.moveTo(px - s, py); ctx.lineTo(px + s, py); ctx.moveTo(px, py - s); ctx.lineTo(px, py + s); ctx.stroke(); }
  ctx.restore();
}
function network(ctx, seed, x, y, w, h, n, k, t) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) pts.push([x + R() * w + Math.sin(t * 0.6 + i) * 6, y + R() * h + Math.cos(t * 0.5 + i * 1.3) * 6, R()]);
  ctx.save(); ctx.strokeStyle = "rgba(60,60,60,.35)"; ctx.lineWidth = 1;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1]; if (dx * dx + dy * dy < 200 * 200 && (i + j) % 3 === 0) { ctx.globalAlpha = k; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); } }
  for (const [px, py, r] of pts) { ctx.globalAlpha = k; ctx.fillStyle = r > 0.8 ? "#FFD83A" : "#333"; ctx.beginPath(); ctx.arc(px, py, r > 0.8 ? 9 : 2 + r * 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function dot(ctx, x, y, r, c, k = 1) { if (k <= 0) return; ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * eo(k), 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function softShadowDot(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.shadowColor = "rgba(0,0,0,.22)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; dot(ctx, x, y, r, "#FFD83A", k); ctx.restore(); }

// ---------- persistent chrome: label + running timecode ----------
const chromeL = el("div", "abs mono", chrome, "CSEP <span style='color:#999'>/</span> CARBON TRACKER");
css(chromeL, { left: "70px", top: "50px", fontSize: "20px" });
const chromeR = el("div", "abs mono", chrome, "");
css(chromeR, { right: "70px", top: "50px", fontSize: "20px", textAlign: "right" });
const chromeLine = el("div", "abs", chrome); css(chromeLine, { left: "70px", top: "88px", width: "1780px", height: "2px", background: "#121212", transformOrigin: "left" });

// ---------- captions (word-synced) ----------
const capEl = $("#cap");
const KEY = /^(midnight|noon|860|520\.?|40|cleaner\.?|3\.|once|carbon|tracker:?|first|five|greenest,?|data\.|policy\.|grid\.|carbontracker)$/i;
function chunks(s) { const out = []; let cur = []; for (const w of s.words) { cur.push(w); if (cur.length >= 7 || /[.,:?]$/.test(w.w) && cur.length >= 3) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; }
function mergeUrl(ws) { const out = []; for (let i = 0; i < ws.length; i++) { if (/^carbontracker$/i.test(ws[i].w) && ws[i + 1] && ws[i + 1].w === "dot" && ws[i + 2]) { out.push({ w: "carbontracker.in", t0: ws[i].t0, t1: ws[i + 2].t1 }); i += 2; } else out.push(ws[i]); } return out; }
const CAPS = TL.sentences.flatMap((s) => chunks({ words: mergeUrl(s.words) }).map((c) => ({ t0: c[0].t0, t1: c[c.length - 1].t1, words: c })));
function drawCaptions(t) {
  if (t >= SC.end.t0 - 0.2) { capEl.innerHTML = ""; return; }
  const c = CAPS.find((c, i) => t >= c.t0 - 0.05 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0 - 0.05, c.t1 + 0.6) : c.t1 + 0.8));
  if (!c) { capEl.innerHTML = ""; return; }
  capEl.innerHTML = c.words.map((w) => { const k = clamp((t - w.t0 + 0.06) / 0.12); const disp = w.w.replace("CO2", "CO₂").replace("dot", "."); return `<span class="${KEY.test(w.w) ? "k" : ""}" style="opacity:${0.25 + 0.75 * k}">${disp}</span>`; }).join(" ");
}

// =====================================================================
// SCENES
// =====================================================================

// 1) HOOK: midnight vs noon
scene("hook", (r, o) => {
  o.ph1 = photo(r, "assets/coal2.jpg", { x: 90, y: 170, w: 840, h: 620, seed: 11, tone: "rgba(20,30,70,.55)" });
  o.ph2 = photo(r, "assets/coal3.jpg", { x: 990, y: 210, w: 840, h: 620, seed: 12, tone: "rgba(255,216,58,.28)" });
  o.t1 = tag(r, "00:00 &nbsp;● MIDNIGHT", 130, 200);
  o.t2 = tag(r, "12:00 &nbsp;☀ NOON", 1030, 240, "y");
  o.b1 = brush(r, 105, 640, 800, 150, 21);
  o.w1 = text(r, "Midnight", { x: 140, y: 650, size: 150 });
  o.b2 = brush(r, 1150, 690, 470, 150, 22); o.b2.style.background = "#121212";
  o.w2 = text(r, "Noon", { x: 1185, y: 702, size: 150, color: "#fff" });
  o.neq = el("div", "abs H", r, "≠"); css(o.neq, { left: "860px", top: "380px", width: "200px", height: "200px", borderRadius: "50%", background: "#121212", color: "#FFD83A", fontSize: "170px", lineHeight: "200px", textAlign: "center", letterSpacing: "0" });
  o.k1 = text(r, "India's electricity", { x: 140, y: 112, size: 30, cls: "mono" });
}, (o, t, s) => {
  const lt = t - s.t0, D = s.t1 - s.t0;
  const tm = wt("hook", "midnight"), tn = wt("hook", "noon");
  tf(o.ph1, { y: 60 * (1 - eo(p(lt, 0, 0.7))), r: -2.2, o: p(lt, 0, 0.25), s: 1.0 + lt * 0.006 });
  o.ph1.img.style.transform = `scale(${1.08 + lt * 0.02})`;
  const k2 = p(t, tn - 0.9, tn - 0.3);
  tf(o.ph2, { y: 80 * (1 - eo(k2)), r: 2, o: k2 });
  o.ph2.img.style.transform = `scale(${1.12 - lt * 0.015})`;
  tf(o.t1, { o: p(lt, 0.3, 0.5), x: -20 * (1 - eo(p(lt, 0.3, 0.6))) });
  tf(o.t2, { o: p(t, tn - 0.4, tn - 0.2), x: -20 * (1 - eo(p(t, tn - 0.4, tn - 0.1))) });
  tf(o.b1, { sx: eo5(p(t, tm - 0.25, tm + 0.1)), sy: 1 });
  tf(o.w1, { y: 30 * (1 - eo(p(t, tm - 0.15, tm + 0.15))), o: p(t, tm - 0.15, tm + 0.05) });
  tf(o.b2, { sx: eo5(p(t, tn - 0.25, tn + 0.1)) });
  tf(o.w2, { y: 30 * (1 - eo(p(t, tn - 0.15, tn + 0.15))), o: p(t, tn - 0.15, tn + 0.05) });
  const kq = p(t, wt("hook", "not") - 0.1, wt("hook", "not") + 0.3);
  tf(o.neq, { s: back(kq) * (1 + 0.03 * Math.sin(lt * 4)), o: kq > 0 ? 1 : 0, r: (1 - kq) * -40 });
  tf(o.k1, { o: p(lt, 0.1, 0.4) });
  return { globe: [1700, 980, 260, 0.6], rings: [1790, 160, 170, 6, p(lt, 0.4, 1.6)], plus: [770, 880, 4, 3, p(lt, 1, 2)], dots: [[260, 990, 120, p(lt, 0.5, 1)]], net: [33, 600, 100, 700, 180, 14, p(lt, 0.8, 1.6)] };
});

// 2) COUNTER: 860 -> 520 g/kWh
scene("counter", (r, o) => {
  o.ph = photo(r, "assets/coal4.jpg", { x: 120, y: 150, w: 560, h: 760, seed: 31, tone: "rgba(20,30,70,.55)" });
  o.clock = tag(r, "00:00", 150, 180); o.clock.style.fontSize = "40px";
  o.tape = el("div", "tape", r); css(o.tape, { left: "520px", top: "130px", transform: "rotate(8deg)" });
  o.lab = text(r, "gCO₂ per kWh &nbsp;·&nbsp; India's grid, this week", { x: 790, y: 200, size: 28, cls: "mono" });
  o.br = brush(r, 770, 270, 760, 330, 41);
  o.num = text(r, "860", { x: 800, y: 270, size: 360 });
  o.unit = text(r, "grams of CO₂<br>per unit of power", { x: 1560, y: 330, size: 40, cls: "", weight: 800 });
  o.unit.style.lineHeight = "1.1";
  // sparkline of Monday g/kWh
  o.sp = svg(r, 790, 650, 1000, 240);
  const day = TRACKER.x.map((x, i) => [x, i]).filter(([x]) => x.startsWith("2026-12-07")).map(([, i]) => TRACKER.g[i]);
  o.day = day;
  const X = (i) => (i / (day.length - 1)) * 1000, Y = (g) => 220 - ((g - 480) / (900 - 480)) * 220;
  o.X = X; o.Y = Y;
  sv(o.sp, "line", { x1: 0, y1: 222, x2: 1000, y2: 222, stroke: "#121212", "stroke-width": 2 });
  ["00:00", "06:00", "12:00", "18:00", "24:00"].forEach((l, i) => { const tx = sv(o.sp, "text", { x: i * 250, y: 252, "font-family": "JetBrains Mono", "font-size": 18, "font-weight": 600, fill: "#555", "text-anchor": i === 0 ? "start" : i === 4 ? "end" : "middle" }); tx.textContent = l; });
  o.path = sv(o.sp, "path", { d: day.map((g, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(g).toFixed(1)).join(""), fill: "none", stroke: "#121212", "stroke-width": 5, "stroke-linejoin": "round" });
  o.pdot = sv(o.sp, "circle", { r: 13, fill: "#FFD83A", stroke: "#121212", "stroke-width": 4 });
}, (o, t, s) => {
  const lt = t - s.t0;
  const tNoon = wt("noon", "1"), tVal = wt("noon", "520");
  tf(o.ph, { y: 50 * (1 - eo(p(lt, 0, 0.6))), r: -1.5, o: p(lt, 0, 0.2) });
  o.ph.img.style.transform = `scale(${1.15 - lt * 0.01}) translateY(${-lt * 4}px)`;
  const kd = eio(p(t, tNoon - 0.2, tVal + 0.4)); // night -> noon
  o.ph.tint.style.background = `rgba(${lerp(20, 255, kd)},${lerp(30, 216, kd)},${lerp(70, 58, kd)},${lerp(0.55, 0.3, kd)})`;
  o.ph.img.style.filter = `grayscale(1) contrast(1.25) brightness(${lerp(0.75, 1.1, kd)})`;
  const hh = Math.floor(lerp(0, 13, kd)); o.clock.innerHTML = (kd >= 1 ? "13:00 · 1 PM" : String(hh).padStart(2, "0") + ":" + String(Math.floor((lerp(0, 13, kd) % 1) * 60)).padStart(2, "0") + (kd <= 0 ? " · NIGHT" : ""));
  o.clock.className = "abs tag" + (kd > 0.5 ? " y" : "");
  tf(o.clock, { o: p(lt, 0.3, 0.5) });
  tf(o.tape, { o: p(lt, 0.4, 0.5), r: 8 });
  tf(o.lab, { o: p(lt, 0.2, 0.5) });
  const t860 = wt("night", "860");
  tf(o.br, { sx: eo5(p(t, t860 - 0.35, t860)) });
  const v = Math.round(lerp(860, 520, eio(p(t, tNoon - 0.1, tVal + 0.25))));
  const kin = p(t, t860 - 0.6, t860);
  o.num.textContent = kin < 1 ? Math.round(lerp(0, 860, eo(kin))) : v;
  tf(o.num, { o: p(t, t860 - 0.6, t860 - 0.4), y: 20 * (1 - eo(kin)) });
  tf(o.unit, { o: p(t, t860 + 0.2, t860 + 0.5) });
  o.br.style.background = kd > 0.5 ? "#FFD83A" : "#FFD83A";
  // sparkline: draw night section first, then to 13:00 with the counter
  const sk = p(lt, 0.4, 1.0);
  tf(o.sp, { o: sk });
  const idxNoon = Math.round((13 / 24) * (o.day.length - 1));
  const frac = lerp(0.02, idxNoon / (o.day.length - 1), kd) + (t > tVal + 0.6 ? (1 - idxNoon / (o.day.length - 1)) * eio(p(t, tVal + 0.6, s.t1)) : 0);
  drawOn(o.path, Math.max(0.02, frac));
  const i = Math.round(lerp(0, idxNoon, kd)); o.pdot.setAttribute("cx", o.X(i)); o.pdot.setAttribute("cy", o.Y(o.day[i]));
  return { globe: [1790, 120, 200, 0.3], hatch: [1700, 860, 150, p(lt, 0.3, 1.2)], plus: [1590, 560, 5, 2, p(lt, 0.5, 1.5)], rings: [700, 960, 120, 4, p(lt, 0.5, 1.5)], dots: [] };
});

// 3) SAME GRID. SAME DAY. -40%
scene("same", (r, o) => {
  o.s1 = text(r, "Same grid.", { x: 130, y: 230, size: 150 });
  o.s2 = text(r, "Same day.", { x: 130, y: 400, size: 150 });
  o.ul = brush(r, 120, 560, 620, 20, 51); o.ul.style.background = "#121212";
  o.nearly = text(r, "nearly", { x: 1180, y: 300, size: 40, cls: "mono" });
  o.big = text(r, "−40%", { x: 1010, y: 445, size: 205, w: 720, align: "center" });
  o.cl = tag(r, "Cleaner", 1230, 690); o.cl.style.fontSize = "46px";
  o.sub = text(r, "860 → 520 gCO₂/kWh &nbsp;·&nbsp; source: CSEP Carbon Tracker", { x: 130, y: 640, size: 24, cls: "mono" });
}, (o, t, s) => {
  const lt = t - s.t0;
  const a = wt("same", "same", 0), b = wt("same", "same", 1), c = wt("same", "nearly"), d = wt("same", "cleaner");
  tf(o.s1, { o: p(t, a - 0.1, a + 0.05), s: lerp(1.25, 1, eo(p(t, a - 0.1, a + 0.2))), x: 0 });
  tf(o.s2, { o: p(t, b - 0.1, b + 0.05), s: lerp(1.25, 1, eo(p(t, b - 0.1, b + 0.2))) });
  tf(o.ul, { sx: eo5(p(t, b + 0.2, b + 0.6)) });
  tf(o.nearly, { o: p(t, c - 0.1, c + 0.1) });
  const kb = p(t, c + 0.1, c + 0.45);
  tf(o.big, { s: back(kb), o: kb > 0 ? 1 : 0 });
  const kc = p(t, d - 0.1, d + 0.15); tf(o.cl, { o: kc, r: lerp(-14, -4, eo(kc)), s: lerp(1.6, 1, eo(kc)) });
  tf(o.sub, { o: p(t, b + 0.4, b + 0.7) });
  return { bigDisc: [1370, 540, 330, p(t, c - 0.05, c + 0.35)], rings: [1370, 540, 520, 6, p(t, c, c + 1.4)], hatch: [260, 900, 140, p(lt, 0.2, 1)], plus: [140, 800, 6, 2, p(lt, 0.4, 1.4)], dots: [[1810, 150, 30, p(lt, 0.5, 0.8)]] };
});

// 4) SHARE: renewables 42% at 12:50 -> 3% at 18:00 (Mon 7 Dec, real data)
scene("share", (r, o) => {
  o.h = text(r, "Renewables' share of India's power", { x: 130, y: 135, size: 60 });
  o.d = text(r, "Monday, 7 Dec 2026 &nbsp;·&nbsp; 5-minute data", { x: 132, y: 200, size: 24, cls: "mono" });
  o.ph = photo(r, "assets/solar1.jpg", { x: 1380, y: 110, w: 420, h: 300, seed: 61, color: true });
  o.phcap = text(r, "Pavagada Solar Park, Karnataka", { x: 1390, y: 418, size: 17, cls: "mono" });
  const CX = 130, CY = 300, CW = 1660, CH = 560;
  o.svg = svg(r, CX, CY, CW, CH);
  const sh = TRACKER.day_share, n = sh.length;
  const X = (i) => (i / (n - 1)) * CW, Y = (v) => CH - (v / 50) * CH;
  o.X = X; o.Y = Y; o.n = n;
  [10, 20, 30, 40, 50].forEach((v) => { sv(o.svg, "line", { x1: 0, x2: CW, y1: Y(v), y2: Y(v), stroke: "#121212", "stroke-opacity": 0.12, "stroke-width": 1.5 }); const tx = sv(o.svg, "text", { x: -14, y: Y(v) + 6, "font-family": "JetBrains Mono", "font-size": 18, fill: "#666", "text-anchor": "end", "font-weight": 600 }); tx.textContent = v + "%"; });
  sv(o.svg, "line", { x1: 0, x2: CW, y1: CH, y2: CH, stroke: "#121212", "stroke-width": 3 });
  ["12 AM", "6 AM", "12 PM", "6 PM", "12 AM"].forEach((l, i) => { const tx = sv(o.svg, "text", { x: (i * CW) / 4, y: CH + 34, "font-family": "JetBrains Mono", "font-size": 20, fill: "#333", "font-weight": 700, "text-anchor": i === 0 ? "start" : i === 4 ? "end" : "middle" }); tx.textContent = l; });
  const line = sh.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("");
  o.clipR = sv(sv(o.svg, "clipPath", { id: "shclip" }), "rect", { x: 0, y: -40, width: 0, height: CH + 40 });
  const g = sv(o.svg, "g", { "clip-path": "url(#shclip)" });
  sv(g, "path", { d: line + `L${CW} ${CH}L0 ${CH}Z`, fill: "#FFD83A" });
  sv(g, "path", { d: line, fill: "none", stroke: "#121212", "stroke-width": 5, "stroke-linejoin": "round" });
  const ip = sh.indexOf(Math.max(...sh)), i6 = TRACKER.day_x.indexOf("18:00");
  o.ip = ip; o.i6 = i6;
  o.c1 = sv(o.svg, "path", { d: scribble(X(ip), Y(sh[ip]), 70, 48, 7), fill: "none", stroke: "#C4262E", "stroke-width": 6, "stroke-linecap": "round" });
  o.c2 = sv(o.svg, "path", { d: scribble(X(i6), Y(sh[i6]), 56, 40, 9), fill: "none", stroke: "#C4262E", "stroke-width": 6, "stroke-linecap": "round" });
  o.a2 = sv(o.svg, "path", { d: `M${X(i6) + 210} ${Y(sh[i6]) - 190} Q ${X(i6) + 150} ${Y(sh[i6]) - 60} ${X(i6) + 62} ${Y(sh[i6]) - 22}`, fill: "none", stroke: "#121212", "stroke-width": 4, "stroke-linecap": "round" });
  o.l1 = tag(r, "12:50 PM · 42%", CX + X(ip) - 310, CY + Y(sh[ip]) - 60, "");
  o.l2 = tag(r, "6 PM · just 3%", CX + X(i6) + 120, CY + Y(sh[i6]) - 260, "y");
  o.l2.style.fontSize = "34px"; o.l1.style.fontSize = "34px";
  o.sun = text(r, "☀", { x: CX + X(ip) - 30, y: CY + Y(sh[ip]) - 150, size: 70, cls: "" });
}, (o, t, s) => {
  const lt = t - s.t0;
  const t40 = wt("why", "40"), t6 = wt("six", "6");
  tf(o.h, { o: p(lt, 0, 0.3), y: 20 * (1 - eo(p(lt, 0, 0.4))) });
  tf(o.d, { o: p(lt, 0.2, 0.5) });
  tf(o.ph, { o: p(lt, 0.4, 0.6), r: 2.5, y: 30 * (1 - eo(p(lt, 0.4, 0.9))) });
  o.ph.img.style.transform = `scale(${1.1 + lt * 0.02})`;
  tf(o.phcap, { o: p(lt, 0.6, 0.9) });
  // reveal: to peak by "40", to 18:00 by "6 PM", rest after
  const fp = o.ip / (o.n - 1), f6 = o.i6 / (o.n - 1);
  let f = lerp(0, fp, eio(p(t, s.t0 + 0.3, t40)));
  if (t > t40) f = lerp(fp, f6, eio(p(t, t40 + 0.3, t6)));
  if (t > t6) f = lerp(f6, 1, eio(p(t, t6 + 0.3, s.t1)));
  o.clipR.setAttribute("width", f * 1660 + 4);
  drawOn(o.c1, eo(p(t, t40, t40 + 0.6)));
  tf(o.l1, { o: p(t, t40 + 0.2, t40 + 0.4), y: 10 * (1 - eo(p(t, t40 + 0.2, t40 + 0.5))) });
  tf(o.sun, { o: p(t, t40, t40 + 0.3), r: lt * 20 });
  drawOn(o.c2, eo(p(t, t6, t6 + 0.5)));
  drawOn(o.a2, eo(p(t, t6 + 0.2, t6 + 0.6)));
  tf(o.l2, { o: p(t, t6 + 0.3, t6 + 0.5), s: lerp(1.3, 1, eo(p(t, t6 + 0.3, t6 + 0.6))) });
  return { plus: [1500, 880, 7, 1, p(lt, 0.5, 1.5)], dots: [[1840, 470, 20, p(lt, 0.8, 1)]] };
});

// 5) BLIND: data came once a day
scene("blind", (r, o) => {
  o.dim = el("div", "abs", r); css(o.dim, { left: 0, top: 0, width: W + "px", height: H + "px", background: "#1a1a1a" });
  o.a = text(r, "For years,", { x: 130, y: 220, size: 80, color: "#bbb" });
  o.b = text(r, "nobody could<br>see this.", { x: 130, y: 320, size: 118, color: "#fff" });
  o.c = text(r, "Power data came<br><span style='background:#FFD83A;color:#121212;padding:0 12px'>once a day.</span>", { x: 130, y: 600, size: 76, color: "#fff" });
  o.c.style.lineHeight = "1.08";
  o.card = el("div", "abs", r); css(o.card, { left: "1110px", top: "190px", width: "680px", height: "700px", background: "#EFECE5", boxShadow: "0 30px 60px rgba(0,0,0,.5)" });
  o.ct = text(o.card, "Daily total", { x: 40, y: 34, size: 26, cls: "mono" });
  o.cbar = el("div", "abs", o.card); css(o.cbar, { left: "40px", top: "84px", width: "600px", height: "3px", background: "#121212" });
  o.gs = svg(o.card, 40, 120, 600, 520);
  o.cells = [];
  for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) o.cells.push(sv(o.gs, "circle", { cx: 12 + i * 25, cy: 14 + j * 37, r: 6, fill: "none", stroke: "#999", "stroke-width": 1.5, "stroke-dasharray": "2 3" }));
  o.one = sv(o.gs, "circle", { cx: 300, cy: 220, r: 0, fill: "#121212" });
  o.oneT = text(o.card, "1 number", { x: 0, y: 530, size: 64, w: 680, align: "center" });
  o.q = text(o.card, "288 five-minute moments — unseen", { x: 0, y: 610, size: 22, cls: "mono", w: 680, align: "center" });
}, (o, t, s) => {
  const lt = t - s.t0;
  const tb = wt("blind", "nobody"), td = wt("daily", "once"), ts = wt("daily", "single");
  tf(o.dim, { o: eo(p(lt, 0, 0.35)) });
  tf(o.a, { o: p(lt, 0.1, 0.35) });
  tf(o.b, { o: p(t, tb - 0.1, tb + 0.1), y: 25 * (1 - eo(p(t, tb - 0.1, tb + 0.3))) });
  tf(o.c, { o: p(t, td - 0.6, td - 0.3) });
  const kc = p(t, wt("daily", "power") - 0.2, wt("daily", "power") + 0.3);
  tf(o.card, { o: kc, y: 60 * (1 - eo(kc)), r: lerp(6, 2, eo(kc)) });
  const kg = p(t, ts - 0.3, ts + 0.8);
  o.cells.forEach((c, i) => c.setAttribute("stroke-opacity", clamp(kg * 2 - (i % 24) / 24) * 0.7));
  o.one.setAttribute("r", 120 * back(p(t, td - 0.1, td + 0.3)));
  tf(o.oneT, { o: p(t, td + 0.1, td + 0.3) });
  tf(o.q, { o: p(t, ts + 0.3, ts + 0.6) });
  return { dark: 1, dots: [] };
});

// 6) TITLE: CSEP built the Carbon Tracker
scene("title", (r, o) => {
  o.bg = el("div", "abs", r); css(o.bg, { left: "-40px", top: "-40px", width: W + 80 + "px", height: H + 80 + "px", background: "url(assets/hero.png) center 40%/cover" });
  o.grad = el("div", "abs", r); css(o.grad, { left: 0, top: 0, width: W + "px", height: H + "px", background: "linear-gradient(90deg,rgba(0,0,0,.82) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,.05) 80%)" });
  o.logo = el("img", "abs", r); o.logo.src = "assets/Logo-reverse.png"; css(o.logo, { left: "130px", top: "110px", height: "96px" });
  o.ini = tag(r, "A CSEP initiative", 132, 330, "y");
  o.br = brush(r, 112, 520, 1010, 170, 71);
  o.t1 = text(r, "Carbon", { x: 130, y: 380, size: 190, color: "#fff" });
  o.t2 = text(r, "Tracker", { x: 140, y: 530, size: 190, color: "#121212" });
  o.sub = text(r, "India's <span style='color:#FFD83A'>first</span> near-real-time<br>view of the grid.", { x: 135, y: 735, size: 54, cls: "", color: "#fff", weight: 800 });
  o.sub.style.lineHeight = "1.12";
  o.live = el("div", "abs mono", r, "<span class='ld'>●</span> LIVE &nbsp;·&nbsp; carbontracker.in"); css(o.live, { right: "90px", top: "120px", fontSize: "24px", color: "#fff", padding: "10px 18px", border: "2px solid #fff" });
  o.ld = o.live.querySelector(".ld"); o.ld.style.color = "#ff4b4b";
}, (o, t, s) => {
  const lt = t - s.t0;
  const tc = wt("built", "carbon"), tt = wt("built", "tracker"), tf_ = wt("first", "first");
  tf(o.bg, { s: 1.0 + lt * 0.018, x: -lt * 6 });
  tf(o.logo, { o: p(lt, 0.15, 0.45) });
  tf(o.ini, { o: p(lt, 0.3, 0.5), x: -20 * (1 - eo(p(lt, 0.3, 0.6))) });
  tf(o.t1, { o: p(t, tc - 0.15, tc + 0.05), y: 40 * (1 - eo(p(t, tc - 0.15, tc + 0.25))) });
  tf(o.br, { sx: eo5(p(t, tt - 0.25, tt + 0.1)) });
  tf(o.t2, { o: p(t, tt - 0.1, tt + 0.05), y: 30 * (1 - eo(p(t, tt - 0.1, tt + 0.25))) });
  tf(o.sub, { o: p(t, tf_ - 0.4, tf_ - 0.1), y: 20 * (1 - eo(p(t, tf_ - 0.4, tf_))) });
  tf(o.live, { o: p(lt, 0.8, 1.1) });
  o.ld.style.opacity = 0.35 + 0.65 * (Math.sin(lt * 6) > 0 ? 1 : 0);
  return { none: 1 };
});

// 7) STACK: source by source, every five minutes (real week)
const SRC = [["thermal", "Coal & thermal", "#3b3b3b"], ["hydro", "Hydro", "#7FB3C4"], ["gas", "Gas", "#9089C6"], ["nuclear", "Nuclear", "#E07A5F"], ["re", "Renewables", "#FFD83A"]];
scene("stack", (r, o) => {
  o.h = text(r, "Source by source", { x: 130, y: 135, size: 60 });
  o.h2 = text(r, "→ CO₂", { x: 760, y: 135, size: 60 });
  o.h2b = brush(r, 750, 128, 250, 72, 81);
  r.insertBefore(o.h2b, o.h2);
  const CX = 130, CY = 250, CW = 1350, CH = 600;
  o.svg = svg(r, CX, CY, CW, CH);
  const n = TRACKER.x.length, X = (i) => (i / (n - 1)) * CW, Y = (v) => CH - (v / 260000) * CH;
  [50, 100, 150, 200, 250].forEach((v) => { sv(o.svg, "line", { x1: 0, x2: CW, y1: Y(v * 1000), y2: Y(v * 1000), stroke: "#121212", "stroke-opacity": 0.12, "stroke-width": 1.5 }); const tx = sv(o.svg, "text", { x: -12, y: Y(v * 1000) + 6, "font-family": "JetBrains Mono", "font-size": 17, fill: "#666", "text-anchor": "end", "font-weight": 600 }); tx.textContent = v + "k MW"; });
  ["MON 7", "TUE 8", "WED 9", "THU 10"].forEach((l) => { const i = TRACKER.x.findIndex((x) => x.startsWith("2026-12-" + l.split(" ")[1].padStart(2, "0"))); if (i < 0) return; sv(o.svg, "line", { x1: X(i), x2: X(i), y1: 0, y2: CH, stroke: "#121212", "stroke-opacity": 0.15 }); const tx = sv(o.svg, "text", { x: X(i), y: CH + 32, "font-family": "JetBrains Mono", "font-size": 19, fill: "#333", "font-weight": 700, "text-anchor": "middle" }); tx.textContent = l + " DEC"; });
  sv(o.svg, "line", { x1: 0, x2: CW, y1: CH, y2: CH, stroke: "#121212", "stroke-width": 3 });
  let base = new Array(n).fill(0);
  o.layers = SRC.map(([k, , c]) => {
    const top = base.map((b, i) => b + TRACKER[k][i]);
    const d = top.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("") + base.map((v, i) => [i, v]).reverse().map(([i, v]) => "L" + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("") + "Z";
    const pth = sv(o.svg, "path", { d, fill: c });
    pth.style.transformOrigin = `0px ${CH}px`;
    const last = top[n - 1]; const mid = (base[n - 1] + top[n - 1]) / 2;
    base = top;
    return { pth, mid: Y(mid) };
  });
  // tons CO2 per 5 min, own axis (8k-15k)
  const Yt = (v) => CH - ((v - 8000) / 7000) * CH * 0.95;
  o.tons = sv(o.svg, "path", { d: TRACKER.tons.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Yt(v).toFixed(1)).join(""), fill: "none", stroke: "#C4262E", "stroke-width": 4, "stroke-linejoin": "round" });
  o.legend = SRC.map(([k, l, c], i) => { const d = el("div", "abs", r); css(d, { left: "1560px", top: 300 + i * 74 + "px", display: "flex", alignItems: "center", gap: "16px", fontWeight: 800, fontSize: "32px" }); d.innerHTML = `<span style="width:34px;height:34px;background:${c};display:inline-block;border:2px solid #121212"></span>${l}`; return d; });
  o.lt = el("div", "abs", r); css(o.lt, { left: "1560px", top: 300 + 5 * 74 + 16 + "px", display: "flex", alignItems: "center", gap: "16px", fontWeight: 800, fontSize: "32px", color: "#C4262E" }); o.lt.innerHTML = `<span style="width:34px;height:5px;background:#C4262E;display:inline-block"></span>Tons CO₂ / 5 min`;
  o.tc = tag(r, "", 1560, 205, "y"); o.tc.style.fontSize = "26px";
  o.n = n;
}, (o, t, s) => {
  const lt = t - s.t0, D = s.t1 - s.t0;
  tf(o.h, { o: p(lt, 0, 0.3) });
  const tco = wt("source", "co2"), tfive = wt("source", "five");
  tf(o.h2b, { sx: eo5(p(t, tco - 0.3, tco)) });
  tf(o.h2, { o: p(t, tco - 0.2, tco) });
  o.layers.forEach((L, i) => { const k = eo(p(lt, 0.15 + i * 0.32, 0.65 + i * 0.32)); L.pth.style.transform = `scaleY(${k})`; L.pth.style.opacity = k > 0 ? 1 : 0; });
  o.legend.forEach((d, i) => tf(d, { o: p(lt, 0.3 + i * 0.32, 0.5 + i * 0.32), x: 30 * (1 - eo(p(lt, 0.3 + i * 0.32, 0.6 + i * 0.32))) }));
  drawOn(o.tons, eio(p(t, tco - 0.1, tco + 1.2)));
  tf(o.lt, { o: p(t, tco, tco + 0.3) });
  // 5-minute ticker sweeping the week
  const k = p(t, tfive - 1.2, s.t1);
  const mins = Math.floor(lerp(0, (o.n * 3 - 1) * 5, k) / 5) * 5;
  const dt = new Date(Date.UTC(2026, 11, 6, 0, 0) + mins * 60000);
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  o.tc.innerHTML = `● ${days[dt.getUTCDay()]} ${String(dt.getUTCDate()).padStart(2, "0")} DEC ${String(dt.getUTCHours()).padStart(2, "0")}:${String(dt.getUTCMinutes()).padStart(2, "0")} · EVERY 5 MIN`;
  tf(o.tc, { o: p(t, tfive - 1.3, tfive - 1.0) });
  return { plus: [1580, 860, 6, 2, p(lt, 0.4, 1.4)], dots: [] };
});

// 8) GREEN: greenest hours + the real tool
scene("green", (r, o) => {
  o.h = text(r, "When is the grid <span style='background:#FFD83A;padding:0 10px'>greenest?</span>", { x: 130, y: 135, size: 60 });
  const CX = 150, CY = 260, CW = 1640, CH = 560;
  o.svg = svg(r, CX, CY, CW, CH);
  const n = TRACKER.x.length, X = (i) => (i / (n - 1)) * CW, Y = (v) => CH - ((v - 480) / (900 - 480)) * CH;
  [500, 600, 700, 800, 900].forEach((v) => { sv(o.svg, "line", { x1: 0, x2: CW, y1: Y(v), y2: Y(v), stroke: "#121212", "stroke-opacity": 0.12, "stroke-width": 1.5 }); const tx = sv(o.svg, "text", { x: -12, y: Y(v) + 6, "font-family": "JetBrains Mono", "font-size": 17, fill: "#666", "text-anchor": "end", "font-weight": 600 }); tx.textContent = v; });
  const yl = sv(o.svg, "text", { x: 0, y: -18, "font-family": "JetBrains Mono", "font-size": 19, fill: "#333", "font-weight": 700 }); yl.textContent = "gCO₂ / kWh · 6–10 DEC 2026";
  // midday bands: each day's minimum
  o.bands = []; o.mins = [];
  for (let d = 6; d <= 10; d++) {
    const idx = TRACKER.x.map((x, i) => [x, i]).filter(([x]) => x.startsWith("2026-12-" + String(d).padStart(2, "0"))).map(([, i]) => i);
    let mi = idx[0]; idx.forEach((i) => { if (TRACKER.g[i] < TRACKER.g[mi]) mi = i; });
    if (d === 10 && TRACKER.g[mi] > 600) continue;
    const b = sv(o.svg, "rect", { x: X(mi) - 46, y: 0, width: 92, height: CH, fill: "#FFD83A", opacity: 0.55 }); b.style.transformOrigin = `${X(mi)}px ${CH}px`;
    o.bands.push(b); o.mins.push([X(mi), Y(TRACKER.g[mi])]);
  }
  sv(o.svg, "line", { x1: 0, x2: CW, y1: CH, y2: CH, stroke: "#121212", "stroke-width": 3 });
  o.line = sv(o.svg, "path", { d: TRACKER.g.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join(""), fill: "none", stroke: "#121212", "stroke-width": 5, "stroke-linejoin": "round" });
  o.circ = o.mins.map(([x, y], i) => sv(o.svg, "circle", { cx: x, cy: y, r: 14, fill: "#fff", stroke: "#121212", "stroke-width": 5 }));
  o.lab = tag(r, "Greenest: around 1 PM, every day", CX + o.mins[1][0] - 40, CY + o.mins[1][1] + 40, ""); o.lab.style.fontSize = "30px";
  // real tool, in a browser frame
  o.br = el("div", "abs", r); css(o.br, { left: "260px", top: "150px", width: "1400px", height: "830px", background: "#fff", boxShadow: "0 40px 80px rgba(0,0,0,.35)", borderRadius: "14px", overflow: "hidden", border: "2px solid #121212" });
  const bar = el("div", "abs", o.br); css(bar, { left: 0, top: 0, width: "100%", height: "56px", background: "#121212", display: "flex", alignItems: "center", gap: "10px", padding: "0 20px" });
  bar.innerHTML = `<span style="width:14px;height:14px;border-radius:50%;background:#ff5f57"></span><span style="width:14px;height:14px;border-radius:50%;background:#febc2e"></span><span style="width:14px;height:14px;border-radius:50%;background:#28c840"></span><span style="margin-left:24px;background:#2b2b2b;color:#fff;font:600 20px JetBrains Mono;padding:6px 18px;border-radius:8px;width:520px">🔒 carbontracker.in</span>`;
  o.shot = el("img", "abs", o.br); o.shot.src = "assets/tracker_full.png"; css(o.shot, { left: 0, top: "56px", width: "1400px", height: "787px", transformOrigin: "0 0" });
  o.ann1 = tag(r, "Every source, every 5 min", 1290, 300, "y"); o.ann1.style.fontSize = "28px";
  o.ann2 = tag(r, "CO₂ per kWh", 200, 640, ""); o.ann2.style.fontSize = "28px";
}, (o, t, s) => {
  const lt = t - s.t0;
  const tg = wt("green", "greenest"), tw = wt("green", "worth"), th = wt("green", "hour", 0);
  tf(o.h, { o: p(lt, 0, 0.3), y: 20 * (1 - eo(p(lt, 0, 0.4))) });
  drawOn(o.line, eio(p(lt, 0.1, 1.6)));
  o.bands.forEach((b, i) => { const k = eo(p(t, tg - 0.5 + i * 0.1, tg - 0.1 + i * 0.1)); b.style.transform = `scaleY(${k})`; });
  o.circ.forEach((c, i) => { const k = back(p(t, tg - 0.2 + i * 0.1, tg + 0.15 + i * 0.1)); c.setAttribute("r", 14 * k); });
  tf(o.lab, { o: p(t, tg + 0.2, tg + 0.4), y: 15 * (1 - eo(p(t, tg + 0.2, tg + 0.5))) });
  // browser slides in for "what every source is worth"
  const kb = eo(p(t, tw - 0.9, tw - 0.3));
  tf(o.br, { y: lerp(1000, 0, kb), r: lerp(6, -1.5, kb), o: kb > 0 ? 1 : 0 });
  const kz = eio(p(t, tw - 0.2, s.t1));
  o.shot.style.transform = `scale(${lerp(1, 1.18, kz)}) translate(${lerp(0, -40, kz)}px, ${lerp(0, -10, kz)}px)`;
  tf(o.ann1, { o: p(t, tw, tw + 0.2), s: lerp(1.3, 1, eo(p(t, tw, tw + 0.3))), r: 3 });
  tf(o.ann2, { o: p(t, th - 0.1, th + 0.1), s: lerp(1.3, 1, eo(p(t, th - 0.1, th + 0.2))), r: -3 });
  return { plus: [1600, 900, 5, 1, p(lt, 0.4, 1.4)], dots: [] };
});

// 9) BETTER: three cards
scene("better", (r, o) => {
  const C = [["assets/tracker_full.png", "Better data.", true, 81], ["assets/coal1.jpg", "Smarter policy.", false, 82], ["assets/solar1.jpg", "A cleaner grid.", true, 83]];
  o.cards = C.map(([src, label, color, seed], i) => {
    const x = 120 + i * 580, y = 230;
    const ph = photo(r, src, { x, y, w: 520, h: 520, seed, color });
    if (src.includes("tracker")) { ph.img.style.objectPosition = "8% 30%"; ph.img.style.transformOrigin = "8% 30%"; }
    const tg = tag(r, label, x + 10, y + 560, i === 2 ? "y" : ""); tg.style.fontSize = "40px";
    return { ph, tg, rot: [-3, 2, -1.5][i] };
  });
}, (o, t, s) => {
  const lt = t - s.t0;
  const ts = [wt("better", "better"), wt("better", "smarter"), wt("better", "cleaner")];
  o.cards.forEach((c, i) => {
    const k = p(t, ts[i] - 0.35, ts[i] + 0.05);
    tf(c.ph, { y: lerp(-700, 0, eo5(k)), r: lerp(c.rot * 5, c.rot, eo(k)), o: k > 0 ? 1 : 0 });
    c.ph.img.style.transform = `scale(${c.ph.img.src.includes("tracker") ? 2.0 : 1.1 + lt * 0.02})`;
    tf(c.tg, { o: p(t, ts[i], ts[i] + 0.15), x: -20 * (1 - eo(p(t, ts[i], ts[i] + 0.3))) });
  });
  return { rings: [1780, 160, 150, 5, p(lt, 0.3, 1.5)], plus: [140, 900, 6, 2, p(lt, 0.4, 1.4)], dots: [[1860, 950, 70, p(lt, 1.2, 1.6)]] };
});

// 10) CTA
scene("cta", (r, o) => {
  o.k = tag(r, "See it live", 760, 250, "y"); o.k.style.fontSize = "34px";
  o.url = el("div", "abs", r); css(o.url, { left: "360px", top: "350px", width: "1200px", height: "150px", background: "#fff", border: "4px solid #121212", borderRadius: "80px", boxShadow: "0 22px 50px rgba(0,0,0,.18)", display: "flex", alignItems: "center", padding: "0 60px", fontFamily: "'Inter Display'", fontWeight: 900, fontSize: "88px", letterSpacing: "-0.03em" });
  o.urlT = el("span", "", o.url); o.cur = el("span", "", o.url, "|"); css(o.cur, { fontWeight: 300, marginLeft: "4px", color: "#C4262E" });
  o.go = el("div", "abs", r, "Explore the live data &nbsp;→"); css(o.go, { left: "660px", top: "560px", width: "600px", textAlign: "center", padding: "26px 0", background: "#C4262E", color: "#fff", fontWeight: 800, fontSize: "36px", letterSpacing: ".04em", textTransform: "uppercase" });
  o.logo = el("img", "abs", r); o.logo.src = "assets/Csep-Logo2026.png"; css(o.logo, { left: "760px", top: "740px", width: "400px" });
}, (o, t, s) => {
  const lt = t - s.t0;
  const tu = wt("cta", "carbontracker") - 0.1, te = SENT.cta.t1;
  tf(o.k, { o: p(lt, 0.1, 0.3), y: 15 * (1 - eo(p(lt, 0.1, 0.4))) });
  const ku = eo(p(lt, 0, 0.45)); tf(o.url, { s: lerp(0.85, 1, ku), o: ku });
  const full = "carbontracker.in"; const n = Math.round(full.length * clamp((t - tu) / Math.max(0.6, te - tu)));
  o.urlT.innerHTML = full.slice(0, n).replace("carbon", "<span style='color:#121212'>carbon</span>").replace(/tracker/, "<span style='background:#FFD83A'>tracker</span>");
  o.cur.style.opacity = (Math.floor(lt * 2.4) % 2 === 0 || n < full.length) ? 1 : 0;
  const kg = p(t, te + 0.1, te + 0.5); tf(o.go, { o: kg, y: 20 * (1 - eo(kg)), s: 1 + 0.02 * Math.sin(Math.max(0, t - te) * 5) * (kg >= 1 ? 1 : 0) });
  tf(o.logo, { o: p(t, te + 0.5, te + 0.9) });
  return { globe: [200, 900, 280, 0.6], rings: [1720, 820, 230, 6, p(lt, 0.2, 1.8)], hatch: [1650, 230, 130, p(lt, 0.3, 1.2)], plus: [120, 160, 5, 3, p(lt, 0.4, 1.4)], dots: [[1500, 280, 40, p(lt, 0.6, 0.9)], [380, 650, 26, p(lt, 0.8, 1.1)]], net: [77, 1350, 450, 500, 300, 10, p(lt, 0.5, 1.5)] };
});

// 11) END CARD
scene("end", (r, o) => {
  css(r, { background: "#000" });
  o.pre = text(r, "Presented by", { x: 0, y: 440, size: 26, cls: "mono", color: "#8a8a8a", w: W, align: "center" });
  o.pre.style.letterSpacing = ".4em";
  o.name = text(r, "Attention Labs", { x: 0, y: 500, size: 120, color: "#fff", w: W, align: "center" });
  o.name.style.textTransform = "none"; o.name.style.letterSpacing = "-0.04em";
  o.dot = el("div", "abs", r); css(o.dot, { left: "0px", top: "0px", width: "26px", height: "26px", borderRadius: "50%", background: "#FFD83A" });
  o.line = el("div", "abs", r); css(o.line, { left: "760px", top: "650px", width: "400px", height: "4px", background: "#FFD83A", transformOrigin: "center" });
}, (o, t, s) => {
  const lt = t - s.t0;
  tf(o.pre, { o: p(lt, 0.4, 0.9), y: 10 * (1 - eo(p(lt, 0.4, 1))) });
  tf(o.name, { o: p(lt, 0.7, 1.2), y: 24 * (1 - eo(p(lt, 0.7, 1.3))), s: lerp(1.04, 1, eo(p(lt, 0.7, 2.5))) });
  tf(o.line, { sx: eo5(p(lt, 1.2, 1.9)) });
  tf(o.dot, { x: 1170, y: 640, s: back(p(lt, 1.7, 2.0)) });
  return { none: 1 };
});

// =====================================================================
// transitions + render
// =====================================================================
const wipe = $("#wipe");
const wY = el("div", "abs", wipe), wK = el("div", "abs", wipe);
css(wY, { left: "-300px", top: "-300px", width: "2900px", height: "1700px", background: "#FFD83A" });
css(wK, { left: "-300px", top: "-300px", width: "420px", height: "1700px", background: "#121212" });
const WIPES = ["counter", "share", "title", "stack", "better", "cta"];

function drawWipe(t) {
  wY.style.opacity = 0; wK.style.opacity = 0;
  for (const n of WIPES) {
    const c = SC[n].t0, k = p(t, c - 0.28, c + 0.28);
    if (k > 0 && k < 1) {
      const x = lerp(-3400, 2500, eio(k));
      tf(wY, { x, r: 12 }); tf(wK, { x: x - 400, r: 12 });
    }
  }
}

function renderAt(t) {
  deco.clearRect(0, 0, W, H);
  let decoCfg = null, dark = false, none = false;
  for (const sc of TL.scenes) {
    const o = S[sc.name]; const on = t >= sc.t0 && t < sc.t1;
    o.root.style.display = on ? "block" : "none";
    if (on) { const r = o.draw(o, t, sc) || {}; decoCfg = r; dark = !!r.dark; none = !!r.none; }
  }
  // decorations
  if (decoCfg && !none) {
    const c = decoCfg;
    if (c.globe) globe(deco, c.globe[0], c.globe[1], c.globe[2], t * 0.25, c.globe[3] ?? 0.5);
    if (c.hatch) hatch(deco, ...c.hatch);
    if (c.net) network(deco, c.net[0], c.net[1], c.net[2], c.net[3], c.net[4], c.net[5], c.net[6], t);
    if (c.bigDisc) softShadowDot(deco, c.bigDisc[0], c.bigDisc[1], c.bigDisc[2], c.bigDisc[3]);
    if (c.rings) rings(deco, ...c.rings);
    if (c.plus) plusGrid(deco, ...c.plus);
    for (const d of c.dots || []) softShadowDot(deco, d[0], d[1], d[2], d[3]);
  }
  // decorations sit under scenes except bigDisc rings which we want behind text: canvas is below scenes already
  const inTitle = t >= SC.title.t0 && t < SC.title.t1, inEnd = t >= SC.end.t0;
  chrome.style.display = inTitle || inEnd ? "none" : "block";
  chromeL.style.color = dark ? "#ddd" : "#121212"; chromeR.style.color = dark ? "#ddd" : "#121212"; chromeLine.style.background = dark ? "#555" : "#121212";
  const f = Math.floor(t * 30), ss = Math.floor(t);
  chromeR.innerHTML = `00:00:${String(ss).padStart(2, "0")}:${String(f % 30).padStart(2, "0")} &nbsp;▶`;
  tf(chromeLine, { sx: eo(p(t, 0.1, 0.8)) });
  drawCaptions(t);
  drawWipe(t);
  // fade into the end card
  $("#fade").style.opacity = clamp(p(t, SC.end.t0 - 0.45, SC.end.t0) * (t < SC.end.t0 ? 1 : 0)) + (t > TL.dur - 0.5 ? p(t, TL.dur - 0.5, TL.dur) : 0);
}
window.renderAt = renderAt;
window.stageReady = Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))).then(() => document.fonts.ready).then(() => { renderAt(0); return true; });
