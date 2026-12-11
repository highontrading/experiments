// shared helpers for kq3 (sprites, annotations, mala, flame)
function sprite(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function blurred(src, b) { return sprite(src.width + b * 6, src.height + b * 6, (x) => { x.filter = `blur(${b}px)`; x.drawImage(src, b * 3, b * 3); }); }
function paperFill(x, w, h, col, seed) {
  x.fillStyle = col; x.fillRect(0, 0, w, h);
  x.save(); x.globalAlpha = 0.08; x.globalCompositeOperation = 'multiply'; x.fillStyle = x.createPattern(E.grain[seed % 6], 'repeat'); x.fillRect(0, 0, w, h); x.restore();
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(90,60,40,0.10)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
}
const MONTHS = ['JANUARY', 'MARCH', 'APRIL', 'JUNE', 'AUGUST', 'OCTOBER', 'NOVEMBER', 'DECEMBER', 'FEBRUARY', 'MAY', 'JULY', 'SEPTEMBER'];
function makeSprites() {
  SPR.cal = []; SPR.notes = []; SPR.tib = []; SPR.flags = [];
  const r = E.rng(5);
  for (let k = 0; k < 12; k++) SPR.cal.push(sprite(280, 330, (x, w, h) => {
    paperFill(x, w, h, k % 3 ? '#F2EDE4' : '#EBE3D6', k);
    x.fillStyle = k % 4 === 1 ? '#7A2430' : '#C8642A'; x.fillRect(0, 0, w, 70);
    x.fillStyle = 'rgba(30,20,20,0.55)'; [w * 0.3, w * 0.7].forEach((hx) => { x.beginPath(); x.arc(hx, 16, 6, 0, 6.283); x.fill(); });
    x.fillStyle = '#FBF5EC'; x.font = `400 22px ${FB}`; x.letterSpacing = '5px'; x.textAlign = 'center'; x.fillText(MONTHS[k], w / 2 + 2, 52);
    x.fillStyle = '#2B2526'; x.font = `italic 500 150px ${FT}`; x.letterSpacing = '0px'; x.fillText(String(1 + Math.floor(r() * 28)), w / 2, 245);
    x.fillStyle = 'rgba(43,37,38,0.55)'; x.font = `400 16px ${FB}`; x.letterSpacing = '4px'; x.fillText(['MONDAY', 'TUESDAY', 'THURSDAY', 'SATURDAY', 'SUNDAY'][k % 5], w / 2 + 2, 295);
  }));
  for (let k = 0; k < 6; k++) SPR.notes.push(sprite(240, 180, (x, w, h) => {
    paperFill(x, w, h, ['#F1EADF', '#E9DFCF', '#F4EFE7'][k % 3], k + 2);
    x.strokeStyle = 'rgba(90,110,140,0.16)'; x.lineWidth = 1; for (let y = 34; y < h; y += 22) { x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); }
    x.strokeStyle = 'rgba(40,30,30,0.35)'; x.lineWidth = 1.4; const rr = E.rng(40 + k);
    for (let y = 30; y < h - 20; y += 22) { let px = 18; while (px < w - 40 && rr() < 0.93) { const l = 10 + rr() * 30; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + l * 0.3, y - 6, px + l * 0.6, y + 4, px + l, y - 2); x.stroke(); px += l + 6; } }
  }));
  for (let k = 0; k < 3; k++) SPR.tib.push(sprite(380, 110, (x, w, h) => {
    paperFill(x, w, h, ['#EFE4CF', '#F3EBDD', '#E8DCC6'][k], k + 1);
    x.fillStyle = 'rgba(60,30,25,0.72)'; x.font = `400 42px "Noto Serif Tibetan"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ༀ་མ་ཎི་པདྨེ་ཧཱུྃ', w / 2, h / 2 + 4);
  }));
  for (let k = 0; k < 5; k++) SPR.flags.push(sprite(150, 120, (x, w, h) => {
    paperFill(x, w, h, ['#3E6FA3', '#EFE9DC', '#B5432F', '#4E7D4A', '#E3B23C'][k], k);
    x.globalAlpha = 0.35; x.fillStyle = k === 1 ? '#5a4a40' : '#fff'; x.font = `400 26px "Noto Serif Tibetan"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ༀ་མ་ཎི', w / 2, h / 2);
  }));
  // pre-blurred variants for depth of field
  ['cal', 'notes', 'tib', 'flags'].forEach((k) => { SPR[k + 'B'] = SPR[k].map((s) => blurred(s, 5)); SPR[k + 'BB'] = SPR[k].map((s) => blurred(s, 12)); });
}

function glow(x, cx, cy, r, a, col = '255,190,120') {
  if (a <= 0) return; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${col},${0.34 * a})`); g.addColorStop(0.45, `rgba(${col},${0.10 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
}
// brush underline
function marker(x, x0, y, w, p, col, a = 1) {
  if (p <= 0) return; const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push([x0 - 8 + (w + 16) * u, y + 10 + Math.sin(u * 3.1) * 5 - u * 6]); }
  x.save(); x.globalAlpha *= a * 0.92; x.strokeStyle = col; x.lineWidth = 7; x.lineCap = 'round'; E.drawPoly(x, pts, E.inOutSine(p)); x.restore();
}
// hand-drawn ellipse
function ring(x, cx, cy, rx, ry, p, col = SAF, lw = 6, rot = -0.08, a = 1) {
  if (p <= 0) return; const pts = []; const n = 90;
  for (let k = 0; k <= n; k++) { const u = k / n, an = -2.3 + u * 6.283 * 1.1, rr = 1 + 0.035 * Math.sin(u * 7 + 1) + 0.05 * u; pts.push([Math.cos(an) * rx * rr, Math.sin(an) * ry * rr]); }
  x.save(); x.globalAlpha *= a * 0.9; x.translate(cx, cy); x.rotate(rot); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; E.drawPoly(x, pts, E.inOutSine(p)); x.restore();
}
// typed paper tag with tape
function tag(x, s, cx, cy, p, rot = -0.03) {
  if (p <= 0) return; const e = E.outCubic(p);
  x.save(); x.globalAlpha *= E.smooth(E.prog(p, 0, 0.4)); x.translate(cx, cy + (1 - e) * 20); x.rotate(rot);
  x.font = `400 24px ${FB}`; x.letterSpacing = '6px'; const w = x.measureText(s).width + 40, h = 52;
  x.shadowColor = 'rgba(40,24,16,0.25)'; x.shadowBlur = 10; x.shadowOffsetY = 4; x.fillStyle = '#F8F4EC'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 3, 2);
  x.fillStyle = 'rgba(236,222,190,0.62)'; x.save(); x.translate(-w / 2 + 6, -h / 2 + 2); x.rotate(-0.5); x.fillRect(-26, -10, 52, 20); x.restore();
  x.restore();
}
// fluttering paper field
function flutter(x, t, t0, set, o = {}) {
  const r = E.rng(o.seed || 3), n = o.n || 14, lt = t - t0, dir = o.dir ?? 1;
  const items = [];
  for (let i = 0; i < n; i++) items.push({ i, z: r(), x0: o.sides ? ((v) => (v < 0.5 ? v * 0.42 : 0.79 + (v - 0.5) * 0.42))(r()) : r(), y0: r(), vr: (r() - 0.5) * 1.2, r0: r() * 6.28, ph: r() * 6.28, vph: 0.8 + r() * 1.6, k: Math.floor(r() * 100), sw: r() * 6.28 });
  items.sort((a, b) => a.z - b.z);
  items.forEach((it) => {
    const z = it.z, sc = (o.scale || 1) * (0.45 + z * 0.9), sp = (o.speed || 1) * (60 + z * 160);
    const span = H + 700; let py = ((it.y0 * span + sp * lt) % span) - 350; let px = it.x0 * (W + 300) - 150 + (o.sides ? 0 : dir * sp * 0.45 * lt) + 40 * Math.sin(lt * 0.9 + it.sw);
    px = ((px + 150) % (W + 300) + (W + 300)) % (W + 300) - 150;
    const bank = z < 0.25 ? set + 'BB' : z > 0.88 ? set + 'BB' : z < 0.45 ? set + 'B' : set;
    const arr = SPR[bank], img = arr[it.k % arr.length];
    const flip = Math.cos(it.ph + it.vph * lt), fx = Math.sign(flip) * Math.max(0.12, Math.abs(flip));
    x.save(); x.globalAlpha *= (o.a ?? 1) * (0.55 + 0.45 * Math.min(1, z * 1.6)); x.translate(px, py); x.rotate(it.r0 + it.vr * lt); x.scale(sc * fx, sc);
    if (z > 0.3 && z < 0.88) { x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 18; x.shadowOffsetY = 10; }
    x.drawImage(img, -img.width / 2, -img.height / 2);
    if (flip < 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(30,20,20,0.22)'; x.fillRect(-img.width / 2, -img.height / 2, img.width, img.height); }
    x.restore();
  });
}
function motes(x, t, cx, cy, spread, n, a, seed = 4) {
  const r = E.rng(seed); x.save(); x.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const x0 = cx + (r() - 0.5) * spread, sp = 14 + r() * 30, ph = r() * 50, s = 1 + r() * 2.4, life = 12 + r() * 8;
    const u = ((t + ph) % life) / life, px = x0 + 30 * Math.sin((t + ph) * 0.5), py = cy - u * spread * 0.9;
    x.fillStyle = `rgba(255,205,140,${a * Math.sin(u * Math.PI) * (0.35 + 0.65 * r())})`; x.beginPath(); x.arc(px, py, s, 0, 6.283); x.fill();
  }
  x.restore();
}
// prayer-bead pendulum (code-drawn)
function bead(x, cx, cy, r, lit = 0.12) {
  const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
  g.addColorStop(0, E.mix('#C99A74', '#FFF1D0', lit)); g.addColorStop(0.3, E.mix('#7A4A2C', '#E9B865', lit)); g.addColorStop(0.85, E.mix('#4A2A18', '#B07A2A', lit)); g.addColorStop(1, '#24120A');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
  x.fillStyle = 'rgba(30,12,4,0.16)'; for (let k = 0; k < 3; k++) { const a = k * 2.1 + cx * 0.02; x.beginPath(); x.arc(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, r * 0.12, 0, 6.283); x.fill(); }
}
function malaPendulum(x, t, px, py, len, ang, a = 1, shadow = true, S = 1) {
  const pts = []; const N = 34, R1 = 92, R2 = 150; // teardrop loop of beads
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, an = -Math.PI / 2 + u * 6.283; const pinch = 0.55 + 0.45 * Math.pow(Math.sin(u * Math.PI), 0.7); pts.push([Math.cos(an) * R1 * pinch, len + R2 + Math.sin(an) * R2]); }
  const guru = [0, len + R2 * 2 + 24];
  const draw = (sh) => {
    x.save(); x.translate(px + (sh ? 30 : 0), py + (sh ? 40 : 0)); x.rotate(ang); x.scale(S, S);
    if (sh) { x.filter = 'blur(7px)'; x.fillStyle = 'rgba(40,24,16,0.20)'; x.strokeStyle = 'rgba(40,24,16,0.20)'; }
    // cord
    x.strokeStyle = sh ? 'rgba(40,24,16,0.2)' : '#A2512A'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, -40); x.lineTo(0, len); x.stroke();
    if (!sh) { x.lineWidth = 1.4; x.strokeStyle = 'rgba(150,70,40,0.8)'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.stroke(); }
    // tassel
    const sw = Math.sin(t * 2.1) * 6;
    for (let k = 0; k < 22; k++) { x.strokeStyle = sh ? 'rgba(40,24,16,0.18)' : (k % 3 ? 'rgba(214,118,42,0.95)' : 'rgba(150,40,34,0.9)'); x.lineWidth = 1.5; x.beginPath(); x.moveTo(guru[0] + (k - 11) * 0.8, guru[1] + 14); x.quadraticCurveTo(guru[0] + (k - 11) * 1.4 + sw * 0.4, guru[1] + 60, guru[0] + (k - 11) * 2.1 + sw, guru[1] + 120 + (k % 4) * 4); x.stroke(); }
    if (!sh) { x.fillStyle = '#9C3A20'; x.fillRect(guru[0] - 11, guru[1] + 10, 22, 12); }
    pts.forEach((p) => (sh ? (x.beginPath(), x.arc(p[0], p[1], 12, 0, 6.283), x.fill()) : bead(x, p[0], p[1], 12.5)));
    sh ? (x.beginPath(), x.arc(guru[0], guru[1], 18, 0, 6.283), x.fill()) : bead(x, guru[0], guru[1], 18, 0.2);
    x.restore();
  };
  x.save(); x.globalAlpha *= a; if (shadow) draw(true); draw(false); x.restore();
}
function flame(x, t, fx, fy, s, p, seed) {
  if (p <= 0) return; const sway = E.noise1(t * 2.6, seed) * 4 * s, h = (92 + 10 * E.noise1(t * 4.4, seed + 3)) * s * (0.25 + 0.75 * E.outCubic(p));
  x.save(); x.globalAlpha *= E.smooth(E.prog(p, 0, 0.3));
  const fg = x.createRadialGradient(fx, fy - h * 0.32, 2, fx, fy - h * 0.32, h * 0.78);
  fg.addColorStop(0, '#FFFCEE'); fg.addColorStop(0.32, '#FFE299'); fg.addColorStop(0.72, 'rgba(255,148,44,0.9)'); fg.addColorStop(1, 'rgba(230,90,20,0)');
  x.fillStyle = fg; x.beginPath(); x.moveTo(fx, fy + 4);
  x.bezierCurveTo(fx - 21 * s, fy - 10 * s, fx - 15 * s, fy - h * 0.62, fx + sway, fy - h); x.bezierCurveTo(fx + 15 * s, fy - h * 0.62, fx + 21 * s, fy - 10 * s, fx, fy + 4); x.fill();
  x.fillStyle = 'rgba(120,150,255,0.32)'; x.beginPath(); x.ellipse(fx, fy - 6 * s, 5 * s, 9 * s, 0, 0, 6.283); x.fill();
  x.restore();
}

