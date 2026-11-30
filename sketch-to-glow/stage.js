// Sketch -> paint -> move -> glow -> post.
// One koi, five passes, every pixel drawn in code. The whole film is renderAt(t).
"use strict";

const W = 1080, H = 1920, DUR = 12;
// phase windows (seconds); sound.py uses the same numbers
const PH = { sketch: [0, 2.6], paint: [2.6, 4.6], move: [4.6, 7.0], glow: [7.0, 9.4], post: [9.4, 12] };
const NAMES = ["sketch", "paint", "move", "glow", "post"];

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eout = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mix = (c1, c2, t) => c1.map((v, i) => lerp(v, c2[i], t));
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

const INK = [27, 22, 18], LIGHT = [255, 228, 170], PAPER = [244, 237, 224];
const RED = [222, 66, 36], ORANGE = [240, 128, 46], CYAN = [120, 230, 255];

// ---------- canvases ----------
const out = document.getElementById("c");
const octx = out.getContext("2d");
function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
const [scene, ctx] = mk(W, H);
const [glow, gctx] = mk(W / 2, H / 2);

// paper texture and film grain, made once from seeded noise
const [paperTex, ptx] = mk(W, H);
// smooth 2D value noise for paper mottling (no banding)
const BG = (() => { const r = rng(77), g = []; for (let i = 0; i < 64 * 64; i++) g.push(r() * 2 - 1); return g; })();
function blot(x, y) { let v = 0, a = 1, f = 1 / 140; for (let o = 0; o < 3; o++) { const X = x * f + o * 17, Y = y * f + o * 31, i = Math.floor(X), j = Math.floor(Y), u = X - i, w = Y - j, su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w);
  const G = (a, b) => BG[((b & 63) * 64) + (a & 63)]; v += a * lerp(lerp(G(i, j), G(i + 1, j), su), lerp(G(i, j + 1), G(i + 1, j + 1), su), sw); a *= 0.5; f *= 2.3; } return v; }
(function makePaper() {
  const r = rng(11), img = ptx.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const n = (r() - 0.5) * 16 + blot(x, y) * 5;
    d[i] = PAPER[0] + n; d[i + 1] = PAPER[1] + n; d[i + 2] = PAPER[2] + n * 1.2; d[i + 3] = 255;
  }
  ptx.putImageData(img, 0, 0);
  // fibres
  ptx.lineCap = "round";
  for (let k = 0; k < 900; k++) {
    const x = r() * W, y = r() * H, a = r() * Math.PI, l = 6 + r() * 26;
    ptx.strokeStyle = `rgba(120,100,70,${0.04 + r() * 0.06})`; ptx.lineWidth = 0.6 + r();
    ptx.beginPath(); ptx.moveTo(x, y); ptx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); ptx.stroke();
  }
  // soft deckle shading at the edges
  const g = ptx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(110,80,40,0.16)");
  ptx.fillStyle = g; ptx.fillRect(0, 0, W, H);
})();
const grain = [];
for (let k = 0; k < 6; k++) {
  const [c, x] = mk(540, 960), r = rng(100 + k), img = x.createImageData(540, 960), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() - 0.5) * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  x.putImageData(img, 0, 0); grain.push(c);
}

// ---------- the path the koi swims along ----------
// Catmull-Rom through waypoints; the body follows the path like a train, so turns look natural.
const CX = 540, CY = 880, R = 300;
const WPTS = [[-420, 1240], [230, 1090], [830, 900], [910, 720], [860, 470], [640, 380], [360, 460], [215, 760], [290, 1060]];
for (let k = 0; k <= 48; k++) { const a = Math.PI / 2 - k * (Math.PI / 6); WPTS.push([CX + R * Math.cos(a), CY + R * Math.sin(a)]); }
const HEAD_WP = 2; // the koi's head rests on waypoint 2 while it is drawn
const PATH = []; // {x,y,s}
(function buildPath() {
  const P = [WPTS[0], ...WPTS, WPTS[WPTS.length - 1]];
  let s = 0, prev = null;
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let j = 0; j < 80; j++) {
      const u = j / 80, u2 = u * u, u3 = u2 * u;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      const x = f(p0[0], p1[0], p2[0], p3[0]), y = f(p0[1], p1[1], p2[1], p3[1]);
      if (prev) s += Math.hypot(x - prev[0], y - prev[1]);
      if (i === HEAD_WP + 1 && j === 0) PATH.headS = s;
      PATH.push({ x, y, s }); prev = [x, y];
    }
  }
})();
function pathAt(s) {
  let lo = 0, hi = PATH.length - 1;
  if (s <= 0) { const a = PATH[0], b = PATH[1], l = b.s - a.s; return { x: a.x + (b.x - a.x) / l * s, y: a.y + (b.y - a.y) / l * s, tx: (b.x - a.x) / l, ty: (b.y - a.y) / l }; }
  s = Math.min(s, PATH[hi].s - 0.01);
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (PATH[m].s < s) lo = m; else hi = m; }
  const a = PATH[lo], b = PATH[hi], l = b.s - a.s || 1, u = (s - a.s) / l;
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), tx: (b.x - a.x) / l, ty: (b.y - a.y) / l };
}
// head position along the path over time: rest, launch, cruise, glide
const SPEED = (t) => {
  if (t < PH.move[0]) return 0;
  const launch = eio(prog(t, PH.move[0], PH.move[0] + 0.9));
  const glide = eio(prog(t, PH.post[0], PH.post[0] + 1.2));
  return launch * lerp(560, 250, glide);
};
const HS = []; // head s, sampled at 240 Hz
for (let i = 0, s = PATH.headS; i <= DUR * 240 + 2; i++) { HS.push(s); s += SPEED(i / 240) / 240; }
const headS = (t) => { const f = clamp(t, 0, DUR) * 240, i = Math.floor(f); return lerp(HS[i], HS[i + 1], f - i); };

// ---------- the koi ----------
const L = 600, N = 64;
const WT = [[0, 0.0], [0.02, 0.055], [0.05, 0.085], [0.1, 0.108], [0.2, 0.126], [0.32, 0.13], [0.45, 0.121], [0.6, 0.098], [0.75, 0.066], [0.88, 0.04], [1, 0.026]];
function widthAt(s) { for (let i = 1; i < WT.length; i++) if (s <= WT[i][0]) { const u = (s - WT[i - 1][0]) / (WT[i][0] - WT[i - 1][0]); return L * lerp(WT[i - 1][1], WT[i][1], Math.sin(u * Math.PI / 2) * 0.5 + u * 0.5); } return L * WT[WT.length - 1][1]; }
const alive = (t) => eio(prog(t, PH.move[0] - 0.2, PH.move[0] + 0.7));
const OMEGA = Math.PI * 2 * 1.7;

function bodyAt(t) {
  const sh = headS(t), al = alive(t), breathe = 0.012 * Math.sin(t * 2.4) * (1 - al);
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, p = pathAt(sh - s * L), nx = -p.ty, ny = p.tx;
    const wave = L * (al * 0.055 * (0.1 + Math.pow(s, 1.5)) * Math.sin(Math.PI * 2 * 0.95 * s - OMEGA * t) + breathe * Math.pow(s, 2) * 3);
    pts.push({ x: p.x + nx * wave, y: p.y + ny * wave, w: widthAt(s) });
  }
  for (let i = 0; i <= N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    let dx = a.x - b.x, dy = a.y - b.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    pts[i].dx = dx; pts[i].dy = dy; pts[i].nx = -dy; pts[i].ny = dx;
  }
  const B = { pts, t, al };
  // body coordinates -> world: s along the spine (0 head, 1 tail root), v across (-1..1)
  B.at = (s, v) => {
    const f = clamp(s, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), u = f - i, a = pts[i], b = pts[i + 1];
    const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), nx = lerp(a.nx, b.nx, u), ny = lerp(a.ny, b.ny, u), w = lerp(a.w, b.w, u);
    return [x + nx * w * v, y + ny * w * v];
  };
  B.frame = (s) => { const i = Math.round(clamp(s) * N); return pts[i]; };
  return B;
}

function quad(p0, c, p1, n = 14) { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; r.push([a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]); } return r; }
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
const rot = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];

// every shape of the koi, as polylines in world space, rebuilt each frame from the body
function shapes(B) {
  const t = B.t, al = B.al, S = {};
  const side = (sg) => { const r = []; for (let i = 0; i <= N; i++) r.push(B.at(i / N, sg)); return r; };
  S.left = side(1); S.right = side(-1);
  S.body = [...S.left, ...S.right.slice().reverse()];

  // flowing tail fin (butterfly koi): two ribbons that lag and flutter
  const E = B.frame(1), d0 = [-E.dx, -E.dy];
  const flick = al * 0.42 * Math.sin(-OMEGA * t + Math.PI * 2 * 0.95 - 0.7) + 0.05 * Math.sin(t * 1.7);
  const d = rot(d0, flick), n = [-d[1], d[0]], e = [E.x, E.y];
  const lag = al * 0.25 * Math.sin(-OMEGA * t - 1.6);
  const tip1 = add(add(e, rot(d, lag), L * 0.27), n, L * 0.16), tip2 = add(add(e, rot(d, lag * 1.3), L * 0.29), n, -L * 0.14);
  const notch = add(e, rot(d, lag * 0.5), L * 0.12);
  const bl = add(e, n, E.w * 1.1), br = add(e, n, -E.w * 1.1);
  S.tail = [...quad(bl, add(add(e, d, L * 0.1), n, L * 0.15), tip1), ...quad(tip1, add(add(e, d, L * 0.17), n, L * 0.03), notch).slice(1),
    ...quad(notch, add(add(e, d, L * 0.18), n, -L * 0.03), tip2).slice(1), ...quad(tip2, add(add(e, d, L * 0.1), n, -L * 0.15), br).slice(1)];
  S.tailRays = [];
  for (let k = -3; k <= 3; k++) { if (!k) continue; const tip = k > 0 ? tip1 : tip2, f = Math.abs(k) / 3.6; S.tailRays.push(quad(e, add(add(e, d, L * 0.08), n, k * 6), [lerp(notch[0], tip[0], f), lerp(notch[1], tip[1], f)], 8)); }

  // fins: pectoral (big, near head) and pelvic (small, mid body)
  const fin = (s, sg, size, phase) => {
    const F = B.frame(s), bk = [-F.dx, -F.dy];
    const flap = 0.22 * Math.sin(t * (2 + al * 3.5) + phase) + al * 0.18 * Math.sin(-OMEGA * t + phase);
    const dir = rot(bk, sg * -(0.95 + flap));
    const a0 = B.at(s - 0.03, sg * 0.86), a1 = B.at(s + 0.05, sg * 0.8), root = B.at(s, sg * 0.9);
    const tip = add(root, dir, L * size), tip2 = add(root, rot(dir, sg * 0.5), L * size * 0.82);
    const shape = [...quad(a0, add(root, rot(dir, sg * -0.25), L * size * 0.7), tip), ...quad(tip, add(root, rot(dir, sg * 0.3), L * size * 1.05), tip2).slice(1), ...quad(tip2, add(root, rot(dir, sg * 0.55), L * size * 0.45), a1).slice(1)];
    const rays = []; for (let k = 1; k <= 4; k++) { const f = k / 5, edge = shape[Math.round(f * (shape.length - 1) * 0.66 + 4)]; rays.push(quad(root, add(root, rot(dir, sg * 0.1 * k), L * size * 0.4), edge, 6)); }
    return { shape, rays };
  };
  S.fins = [fin(0.21, 1, 0.19, 0), fin(0.21, -1, 0.19, 1.3), fin(0.52, 1, 0.1, 2.1), fin(0.52, -1, 0.1, 0.4)];

  // dorsal ridge, gill line, eyes, barbels, scales
  S.dorsal = []; for (let k = 0; k <= 30; k++) { const s = 0.3 + k / 30 * 0.38; S.dorsal.push(B.at(s, 0.08 * Math.sin(k * 0.9 + t * 3 * al))); }
  S.gill = quad(B.at(0.15, -0.88), B.at(0.115, 0), B.at(0.15, 0.88), 18);
  S.eyes = [B.at(0.07, 0.6), B.at(0.07, -0.6)];
  S.barbels = [1, -1].map((sg) => { const r = B.at(0.025, sg * 0.4), F = B.frame(0.02); const fw = [F.dx, F.dy], sd = [F.nx * sg, F.ny * sg];
    const wig = 0.3 * Math.sin(t * 3 + sg); return quad(r, add(add(r, fw, 22), sd, 22), add(add(r, rot(fw, sg * (1.2 + wig)), 26), sd, 34), 10); });
  S.scales = [];
  for (let s = 0.2; s < 0.82; s += 0.052) for (let v = -0.72; v <= 0.73; v += 0.24) {
    const vv = v + ((Math.round(s / 0.052) % 2) ? 0.12 : 0);
    if (Math.abs(vv) > 0.8) continue;
    S.scales.push({ s, pts: quad(B.at(s, vv - 0.12), B.at(s + 0.034, vv), B.at(s, vv + 0.12), 6) });
  }
  return S;
}

// ---------- drawing primitives ----------
function poly(c, pts, close = true) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); if (close) c.closePath();
}
// a brush stroke: a filled ribbon whose width swells and tapers, revealed up to fraction f
function brush(c, pts, f, w, seed = 0) {
  if (f <= 0 || pts.length < 2) return;
  const n = Math.max(2, Math.ceil(f * (pts.length - 1)) + 1), P = pts.slice(0, n);
  const fr = f * (pts.length - 1) - (n - 2);
  if (n >= 2 && fr < 1) { const a = pts[n - 2], b = pts[n - 1]; P[n - 1] = [lerp(a[0], b[0], fr), lerp(a[1], b[1], fr)]; }
  const Lf = [], Rt = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const u = i / (pts.length - 1);
    const ww = w * (0.28 + 0.9 * Math.pow(Math.sin(Math.PI * clamp(u * 1.02)), 0.55)) * (1 + 0.22 * noise1(i * 0.35 + seed * 9.1)) / 2;
    Lf.push([P[i][0] - dy * ww, P[i][1] + dx * ww]); Rt.push([P[i][0] + dy * ww, P[i][1] - dx * ww]);
  }
  poly(c, [...Lf, ...Rt.reverse()]); c.fill();
}

// ---------- the scene ----------
const SPLAT = (() => { const r = rng(5), s = []; for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, d = 180 + r() * 260; s.push({ x: 530 + Math.cos(a) * d * 1.1, y: 995 + Math.sin(a) * d * 0.75, r: 2 + Math.pow(r(), 3) * 16, t: 3.0 + r() * 0.8, c: r() < 0.6 ? RED : ORANGE, seed: r() * 100 }); } return s; })();
const PATCHES = [
  { s: 0.075, v: 0.0, rs: 0.07, rv: 0.75, t: 2.95, c: RED },
  { s: 0.28, v: 0.45, rs: 0.1, rv: 0.75, t: 3.1, c: RED },
  { s: 0.4, v: -0.35, rs: 0.09, rv: 0.85, t: 3.25, c: ORANGE },
  { s: 0.58, v: 0.4, rs: 0.1, rv: 0.7, t: 3.4, c: RED },
  { s: 0.74, v: -0.25, rs: 0.07, rv: 0.75, t: 3.55, c: ORANGE },
];
const MOTES = (() => { const r = rng(9), m = []; for (let k = 0; k < 70; k++) m.push({ x: r() * W, y: r() * H, sp: 8 + r() * 30, ph: r() * 10, sz: 1 + r() * 2.6, hue: r() }); return m; })();

function patchPoly(B, p, g, seed) {
  const r = []; for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, rad = g * (1 + 0.28 * noise1(a * 1.6 + seed) + 0.12 * noise1(a * 5 + seed * 3)); r.push(B.at(p.s + Math.cos(a) * p.rs * rad, p.v + Math.sin(a) * p.rv * rad)); }
  return r;
}

function drawKoi(c, B, S, t, night, forGlow) {
  const pS = prog(t, PH.paint[0], PH.paint[0] + 0.8);
  const inkC = mix(INK, LIGHT, night);
  // --- paint (watercolour) ---
  if (t >= PH.paint[0]) {
    // fins: translucent wash
    const fw = eio(prog(t, 3.4, 4.2));
    c.fillStyle = rgba(mix([248, 170, 110], [255, 196, 120], night), (forGlow ? 0.5 : lerp(0.32, 0.8, night)) * fw);
    for (const f of S.fins) { poly(c, f.shape); c.fill(); }
    c.fillStyle = rgba(mix([245, 150, 90], [255, 170, 95], night), (forGlow ? 0.55 : lerp(0.36, 0.8, night)) * fw); poly(c, S.tail); c.fill();
    c.save(); poly(c, S.body); c.clip();
    // base wash running head to tail with a wet front
    const front = eout(pS) * 1.15;
    for (let i = 0; i <= N; i += 2) {
      const s = i / N; if (s > front + 0.05 * noise1(i * 0.7)) break;
      const p = B.pts[i];
      c.fillStyle = rgba(mix([252, 246, 236], [255, 246, 228], night), forGlow ? 0.35 : 0.85);
      c.beginPath(); c.arc(p.x, p.y, p.w * 1.25, 0, Math.PI * 2); c.fill();
    }
    // shading down one flank
    if (!forGlow) {
      const a = B.at(0.35, 1), b = B.at(0.35, -1), g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      g.addColorStop(0, `rgba(90,110,150,${0.16 * pS})`); g.addColorStop(0.5, "rgba(90,110,150,0)"); g.addColorStop(1, `rgba(60,40,30,${0.1 * pS})`);
      c.fillStyle = g; poly(c, S.body); c.fill();
    }
    // red and orange patches bloom in, with darker pigment at their edges
    for (const [k, p] of PATCHES.entries()) {
      const g = eout(prog(t, p.t, p.t + 0.95)); if (g <= 0) continue;
      const col = mix(p.c, [255, 84, 40], night * 0.5);
      c.fillStyle = rgba(col, forGlow ? 0.9 : lerp(0.62, 0.85, night)); poly(c, patchPoly(B, p, g, k * 3.3)); c.fill();
      c.fillStyle = rgba(mix(col, [150, 20, 10], 0.25), forGlow ? 0.3 : 0.28); poly(c, patchPoly(B, p, g * 0.78, k * 3.3 + 7)); c.fill();
      if (!forGlow) { c.strokeStyle = rgba(mix(col, [120, 15, 5], 0.5), 0.35); c.lineWidth = 3; poly(c, patchPoly(B, p, g, k * 3.3)); c.stroke(); }
    }
    c.restore();
  }
  // --- ink ---
  c.fillStyle = rgba(inkC, forGlow ? 1 : 0.94); c.strokeStyle = rgba(inkC, 1);
  const sw = forGlow ? 1.6 : 1;
  const fOut = eio(prog(t, 0.45, 1.6));
  brush(c, S.left, fOut, 7.5 * sw, 1); brush(c, S.right, fOut, 7.5 * sw, 2);
  brush(c, S.tail, eio(prog(t, 1.35, 1.95)), 6 * sw, 3);
  for (const [k, f] of S.fins.entries()) brush(c, f.shape, eio(prog(t, 1.55 + k * 0.08, 2.05 + k * 0.08)), 5 * sw, 4 + k);
  brush(c, S.gill, eio(prog(t, 1.85, 2.15)), 4.5 * sw, 9);
  brush(c, S.dorsal, eio(prog(t, 1.9, 2.3)), 4 * sw, 10);
  for (const [k, b] of S.barbels.entries()) brush(c, b, eio(prog(t, 2.05, 2.3)), 3 * sw, 11 + k);
  const eyeA = eout(prog(t, 2.1, 2.3));
  for (const e of S.eyes) { c.beginPath(); c.arc(e[0], e[1], 7 * eyeA, 0, Math.PI * 2); c.fill(); }
  // fine lines: rays and scales, thinner and lighter
  c.globalAlpha = forGlow ? 0.5 : 0.4;
  for (const [k, r] of S.tailRays.entries()) brush(c, r, eio(prog(t, 1.8 + k * 0.03, 2.2 + k * 0.03)), 2.2 * sw, 20 + k);
  for (const f of S.fins) for (const [k, r] of f.rays.entries()) brush(c, r, eio(prog(t, 1.9 + k * 0.03, 2.25 + k * 0.03)), 2 * sw, 30 + k);
  for (const [k, sc] of S.scales.entries()) brush(c, sc.pts, eio(prog(t, 1.95 + sc.s * 0.75, 2.2 + sc.s * 0.75)), 2.6 * sw, 40 + k);
  c.globalAlpha = 1;
}

function drawPencil(c, B, t) {
  const a = 0.55 * (1 - eio(prog(t, 3.0, 4.6)));
  if (a <= 0) return;
  c.strokeStyle = `rgba(110,102,92,${a})`; c.lineWidth = 2; c.lineCap = "round";
  const f = eio(prog(t, 0.08, 0.75));
  const spine = []; for (let i = -6; i <= N + 14; i++) spine.push(B.at(i / N, 0));
  const ext = []; const F0 = B.frame(0); for (let i = 6; i > 0; i--) ext.push([F0.x + F0.dx * i * 9, F0.y + F0.dy * i * 9]);
  const sp = [...ext, ...B.pts.map((p) => [p.x, p.y])];
  c.beginPath(); const n = Math.ceil(sp.length * f); for (let i = 0; i < n; i++) i ? c.lineTo(sp[i][0], sp[i][1]) : c.moveTo(sp[i][0], sp[i][1]); c.stroke();
  // construction ovals: head and body mass
  const ov = (s, rx, ry, st) => { const g = eio(prog(t, st, st + 0.55)); if (g <= 0) return; const p = B.frame(s), ang = Math.atan2(p.dy, p.dx);
    c.beginPath(); c.ellipse(p.x, p.y, rx, ry, ang, -0.3, -0.3 + Math.PI * 2 * g); c.stroke(); };
  ov(0.08, 70, 66, 0.2); ov(0.36, 170, 84, 0.32); ov(0.72, 110, 46, 0.44);
  for (let k = 0; k < 4; k++) { const g = eio(prog(t, 0.3 + k * 0.08, 0.6 + k * 0.08)); const p = B.at(0.18 + k * 0.18, -1.35), q = B.at(0.18 + k * 0.18, 1.35); if (g > 0) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lerp(p[0], q[0], g), lerp(p[1], q[1], g)); c.stroke(); } }
}

function tailPointAt(tt) { const p = pathAt(headS(tt) - L * 1.12), nx = -p.ty, ny = p.tx; const w = alive(tt) * L * 0.08 * Math.sin(-OMEGA * tt + 4.5); return [p.x + nx * w, p.y + ny * w, p.tx, p.ty]; }
function finPointAt(tt, sg) { const p = pathAt(headS(tt) - L * 0.25), nx = -p.ty, ny = p.tx; return [p.x + nx * sg * 95, p.y + ny * sg * 95, p.tx, p.ty]; }

function drawSparks(c, t, scale) {
  const t0 = PH.glow[0] + 0.25; if (t < t0) return;
  c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  const fade = 1 - 0.55 * prog(t, 11.0, 12);
  for (let k = Math.floor(Math.max(t0, t - 1.6) * 60); k <= Math.floor(t * 60); k++) {
    const tau = k / 60; if (tau < t0) continue;
    for (let j = 0; j < 3; j++) {
      const r = rng(k * 13 + j * 7 + 1); r();
      const src = j === 0 ? tailPointAt(tau) : finPointAt(tau, j === 1 ? 1 : -1);
      const life = 0.6 + r() * 1.0, age = t - tau; if (age > life || age < 0) continue;
      const ang = Math.atan2(-src[3], -src[2]) + (r() - 0.5) * 2.2, spd = 60 + r() * 260, drag = 2.2;
      const disp = (a) => spd * (1 - Math.exp(-drag * a)) / drag;
      const jx = (r() - 0.5) * 50, jy = (r() - 0.5) * 50;
      const px = (a) => src[0] + jx + Math.cos(ang) * disp(a) + noise1(k * 0.3 + a * 2) * 18 * a;
      const py = (a) => src[1] + jy + Math.sin(ang) * disp(a) - 30 * a * a;
      const lf = 1 - age / life, col = r() < 0.55 ? [255, 214, 140] : r() < 0.6 ? [255, 250, 235] : CYAN;
      c.strokeStyle = rgba(col, Math.pow(lf, 1.3) * fade);
      c.lineWidth = (1.4 + r() * 2.6) * scale * (0.5 + lf * 0.5);
      c.beginPath(); c.moveTo(px(age) * scale, py(age) * scale); c.lineTo(px(Math.max(0, age - 0.045)) * scale, py(Math.max(0, age - 0.045)) * scale); c.stroke();
    }
  }
  c.globalCompositeOperation = "source-over";
}

function drawRipples(c, t, night) {
  const t0 = PH.move[0] + 0.3; if (t < t0) return;
  c.lineCap = "round";
  for (let k = Math.floor(Math.max(t0, t - 2.2) / 0.32); k <= Math.floor(t / 0.32); k++) {
    const tau = k * 0.32; if (tau < t0 || tau > t) continue;
    const age = t - tau, life = 2.2, p = pathAt(headS(tau) - L * (0.3 + 0.5 * hash(k))), lf = 1 - age / life;
    const r0 = 30 + 220 * eout(age / life);
    const col = mix(INK, CYAN, night);
    for (let ring = 0; ring < 2; ring++) {
      const rr = r0 - ring * 26; if (rr <= 4) continue;
      c.strokeStyle = rgba(col, (night > 0.5 ? 0.35 : 0.22) * lf * (ring ? 0.6 : 1)); c.lineWidth = (ring ? 1.6 : 2.6) * (0.4 + lf);
      c.beginPath(); for (let a = 0; a <= 48; a++) { const an = (a / 48) * Math.PI * 2, wob = 1 + 0.04 * noise1(an * 3 + k); const x = p.x + Math.cos(an) * rr * wob, y = p.y + Math.sin(an) * rr * wob * 0.92; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    }
  }
}

// ---------- HUD and type ----------
function phaseIndex(t) { for (let i = NAMES.length - 1; i >= 0; i--) if (t >= PH[NAMES[i]][0]) return i; return 0; }

function drawHUD(c, t, night) {
  const hudA = 1 - eio(prog(t, PH.post[0] + 0.05, PH.post[0] + 0.45)); if (hudA <= 0) return;
  const intro = eout(prog(t, 0.0, 0.5));
  const col = mix(INK, [250, 240, 222], night), accent = mix([200, 60, 30], [255, 200, 120], night);
  c.save(); c.globalAlpha = hudA * intro; c.textBaseline = "middle";
  c.font = "600 25px 'Archivo Expanded'";
  const items = NAMES.map((n) => n.toUpperCase()), gap = 22, arrowW = 30;
  const widths = items.map((s) => c.measureText(s).width), total = widths.reduce((a, b) => a + b, 0) + (items.length - 1) * (gap * 2 + arrowW);
  let x = (W - total) / 2; const y = 150 + (1 - intro) * -20, pi = phaseIndex(t);
  for (let i = 0; i < items.length; i++) {
    const [a, b] = PH[NAMES[i]], p = prog(t, a, b);
    const state = i < pi ? 0.62 : i === pi ? 1 : 0.28;
    c.fillStyle = rgba(i === pi ? accent : col, state); c.fillText(items[i], x, y);
    // progress bar under the current word
    if (i <= pi) { c.fillStyle = rgba(i === pi ? accent : col, i === pi ? 1 : 0.5); c.fillRect(x, y + 24, widths[i] * (i === pi ? eio(p) : 1), 3); }
    x += widths[i];
    if (i < items.length - 1) { c.fillStyle = rgba(col, 0.35); c.fillText("→", x + gap, y); x += gap * 2 + arrowW; }
  }
  // big handwritten phase word, bottom left
  for (let i = 0; i < 4; i++) {
    const [a, b] = PH[NAMES[i]];
    const inA = eout(prog(t, a + 0.05, a + 0.45)), outA = eio(prog(t, b - 0.25, b + 0.05));
    const al = inA * (1 - outA); if (al <= 0) continue;
    c.globalAlpha = hudA * al;
    c.fillStyle = rgba(accent, 1); c.font = "800 30px 'Archivo Expanded'"; c.fillText("0" + (i + 1), 90, 1690 - (1 - inA) * 30);
    c.fillStyle = rgba(col, 1); c.font = "600 150px 'Caveat'"; c.fillText(NAMES[i] + ".", 160, 1680 + (1 - inA) * 40 - outA * 30);
  }
  c.restore();
}

function drawTitle(c, t) {
  const t0 = PH.post[0] + 0.3; if (t < t0) return;
  c.save(); c.textBaseline = "alphabetic";
  const lines = [["Sketch → paint → move", 1515], ["→ glow → post.", 1650]];
  c.font = "600 112px 'Caveat'";
  lines.forEach(([s, y], i) => {
    const w = c.measureText(s).width, x = (W - w) / 2;
    const f = eio(prog(t, t0 + i * 0.55, t0 + 0.6 + i * 0.6)); if (f <= 0) return;
    c.save(); c.beginPath(); c.rect(x - 20, y - 130, (w + 40) * f, 180); c.clip();
    c.shadowColor = "rgba(255,190,110,0.85)"; c.shadowBlur = 28; c.fillStyle = "#fff3dd"; c.fillText(s, x, y);
    c.restore();
    if (f < 1) { c.fillStyle = "rgba(255,240,210,0.9)"; c.beginPath(); c.arc(x - 20 + (w + 40) * f, y - 30, 6, 0, Math.PI * 2); c.fill(); }
  });
  const cap = eout(prog(t, 10.95, 11.4));
  if (cap > 0) {
    c.globalAlpha = cap; c.font = "600 24px 'Archivo Expanded'"; c.fillStyle = "rgba(255,236,205,0.8)";
    const s = "ONE KOI  ·  FIVE PASSES  ·  ALL CODE"; c.fillText(s, (W - c.measureText(s).width) / 2, 1745 + (1 - cap) * 14);
  }
  c.restore();
}

// ---------- frame ----------
function renderAt(t) {
  t = clamp(t, 0, DUR - 1e-4);
  const night = eio(prog(t, PH.glow[0], PH.glow[0] + 0.85));
  const post = eio(prog(t, PH.post[0], PH.post[0] + 0.6));
  const B = bodyAt(t), S = shapes(B);

  // background: paper fading into a deep night pond
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.drawImage(paperTex, 0, 0);
  if (night > 0) {
    const g = ctx.createRadialGradient(CX, CY, 80, CX, CY, 1250);
    g.addColorStop(0, "#1d2350"); g.addColorStop(0.55, "#0e1233"); g.addColorStop(1, "#05060f");
    ctx.globalAlpha = night; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  // paint splatters stay on the paper when the koi swims away
  for (const s of SPLAT) {
    const g = eout(prog(t, s.t, s.t + 0.35)); if (g <= 0) continue;
    ctx.fillStyle = rgba(s.c, 0.55 * (1 - night * 0.96));
    ctx.beginPath(); for (let a = 0; a <= 16; a++) { const an = a / 16 * Math.PI * 2, rr = s.r * g * (1 + 0.3 * noise1(an * 2 + s.seed)); a ? ctx.lineTo(s.x + Math.cos(an) * rr, s.y + Math.sin(an) * rr) : ctx.moveTo(s.x + Math.cos(an) * rr, s.y + Math.sin(an) * rr); } ctx.fill();
  }
  // floating motes in the dark water
  if (night > 0) {
    ctx.globalCompositeOperation = "lighter";
    for (const m of MOTES) { const y = ((m.y - t * m.sp) % H + H) % H, x = m.x + Math.sin(t * 0.7 + m.ph) * 14, tw = 0.5 + 0.5 * Math.sin(t * 3 + m.ph * 5);
      ctx.fillStyle = rgba(m.hue < 0.7 ? [255, 210, 150] : CYAN, night * (0.15 + 0.4 * tw)); ctx.beginPath(); ctx.arc(x, y, m.sz, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over";
  }
  drawRipples(ctx, t, night);
  drawPencil(ctx, B, t);
  // soft shadow under the koi once it is painted and lifts off the page
  const lift = prog(t, PH.paint[0], PH.move[0] + 0.5) * (1 - night);
  if (lift > 0) { ctx.save(); ctx.globalAlpha = 0.16 * lift; ctx.translate(16, 22); ctx.filter = "blur(14px)"; ctx.fillStyle = "#3a2a1a"; poly(ctx, S.body); ctx.fill(); ctx.restore(); }
  drawKoi(ctx, B, S, t, night, false);

  // glow pass: the koi and sparks at half size, blurred, added on top
  if (night > 0) {
    gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.clearRect(0, 0, W / 2, H / 2);
    gctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    drawKoi(gctx, B, S, t, 1, true);
    gctx.setTransform(1, 0, 0, 1, 0, 0);
    drawSparks(gctx, t, 0.5);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.5 * night; ctx.filter = "blur(26px)"; ctx.drawImage(glow, 0, 0, W, H);
    ctx.globalAlpha = 0.22 * night; ctx.filter = "blur(7px)"; ctx.drawImage(glow, 0, 0, W, H);
    ctx.restore();
    drawSparks(ctx, t, 1);
  }
  drawHUD(ctx, t, night);

  // ---------- post: grade, flash, light leak, title, grain, vignette ----------
  octx.globalCompositeOperation = "source-over"; octx.globalAlpha = 1;
  octx.filter = post > 0 ? `contrast(${1 + 0.14 * post}) saturate(${1 + 0.3 * post}) brightness(${1 - 0.06 * post})` : "none";
  octx.drawImage(scene, 0, 0); octx.filter = "none";
  if (post > 0) {
    const flash = Math.exp(-Math.max(0, t - PH.post[0]) * 9) * prog(t, PH.post[0] - 0.02, PH.post[0]);
    if (flash > 0.01) { octx.fillStyle = `rgba(255,236,210,${0.85 * flash})`; octx.fillRect(0, 0, W, H); }
    // a warm light leak drifting across the top corner
    const lx = lerp(-200, 900, prog(t, PH.post[0], DUR)), g = octx.createRadialGradient(lx, 260, 10, lx, 260, 700);
    g.addColorStop(0, `rgba(255,140,60,${0.22 * post})`); g.addColorStop(1, "rgba(255,140,60,0)");
    octx.globalCompositeOperation = "screen"; octx.fillStyle = g; octx.fillRect(0, 0, W, H);
    octx.globalCompositeOperation = "source-over";
    drawTitle(octx, t);
  }
  // film grain (always a touch, stronger in post) and vignette
  octx.globalCompositeOperation = "overlay"; octx.globalAlpha = 0.07 + 0.1 * post + 0.05 * night;
  octx.drawImage(grain[Math.floor(t * 24) % grain.length], 0, 0, W, H);
  octx.globalCompositeOperation = "source-over"; octx.globalAlpha = 1;
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${0.08 + 0.35 * night + 0.1 * post})`);
  octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}

window.renderAt = renderAt;
window.stageInfo = { W, H, DUR, fps: 30, pathLen: PATH[PATH.length - 1].s, headStart: PATH.headS, headEnd: HS[HS.length - 1] };
window.stageReady = document.fonts.load("600 40px Caveat").then(() => document.fonts.load("600 20px 'Archivo Expanded'")).then(() => document.fonts.load("800 20px 'Archivo Expanded'")).then(() => { renderAt(0); return true; });
