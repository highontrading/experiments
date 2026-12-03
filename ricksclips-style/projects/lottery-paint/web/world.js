// World for "The Lottery That Was Rigged With Paint". Every set is real inked 3D geometry; only characters are 2D cards.
// Sets live at their own X offsets and are shown one (or two, in a dissolve) at a time.
// buildWorld(scene) -> { update(W, f, camera) }.  W comes from story.js worldAt().
import * as THREE from './lib/three.module.js';
import * as P from './paint.js';

export const SETX = { studio: 0, city: 200, workshop: 400, popcorn: 500, road: 700, store: 900, bookie: 1000, bar: 1100, mugshot: 1300 };
export const BALL_R = 0.068;

// ---------- small utils ----------
const rx = (a) => a * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

const grad = (() => { const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const glow = (color) => new THREE.MeshBasicMaterial({ color, fog: false });
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const ctex = (c, rx_ = 1, ry_ = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx_, ry_); t.anisotropy = 4; return t; };
const texM = (c, r1 = 1, r2 = 1, extra = {}) => toon({ map: ctex(c, r1, r2), ...extra });
const FONT = (px, w = '') => `${w} ${px}px "Lilita One", "DejaVu Sans", Arial, sans-serif`;
// fit text inside width
const fitText = (g, text, x, y, maxW, px, opts = {}) => {
  let s = px; g.font = FONT(s, opts.weight || ''); while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = FONT(s, opts.weight || ''); }
  g.textAlign = opts.align || 'center'; g.textBaseline = 'middle';
  if (opts.stroke) { g.lineWidth = opts.strokeW || s * 0.14; g.strokeStyle = opts.stroke; g.lineJoin = 'round'; g.strokeText(text, x, y); }
  g.fillStyle = opts.fill || '#222'; g.fillText(text, x, y);
};
const noiseFill = (g, w, h, base, amt, n = 1800, seed = 1) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = P.rng(seed); for (let i = 0; i < n; i++) { const a = (r() - 0.5) * amt; g.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); } };

// ---------- painted textures ----------
const TX = {
  checker: (a, b) => canvas(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); } const r = P.rng(3); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 3, 3); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }),
  stripes: (a, b, n = 8) => canvas(256, 256, (g) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 256 / n, 0, 256 / n + 1, 256); } }),
  wallpaper: (base, dot, seed = 1) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, base, 0.06, 900, seed); g.fillStyle = dot; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 32; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y); g.lineTo(x, y + 10); g.lineTo(x - 8, y); g.fill(); } }),
  panel: (base, seed = 2) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, base, 0.08, 1400, seed); const r = P.rng(seed); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(i * 64, 0, 3, 256); for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(60,30,10,${0.15 + r() * 0.15})`; g.lineWidth = 1.5; g.beginPath(); const x0 = i * 64 + 8 + r() * 48; g.moveTo(x0, 0); g.bezierCurveTo(x0 + 6, 80, x0 - 6, 170, x0 + 3, 256); g.stroke(); } } }),
  planks: (base, seed = 4) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, base, 0.1, 1600, seed); const r = P.rng(seed); for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, j * 32, 256, 3); const x = r() * 256; g.fillRect(x, j * 32, 3, 32); g.fillStyle = 'rgba(40,20,5,0.5)'; g.beginPath(); g.arc(r() * 256, j * 32 + 16, 2.5, 0, 6.3); g.fill(); } }),
  brick: (base, mortar, seed = 5) => canvas(256, 256, (g) => { g.fillStyle = mortar; g.fillRect(0, 0, 256, 256); const r = P.rng(seed); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * 72 + (j % 2) * 36, y = j * 32; const k = 0.85 + r() * 0.3; const c = new THREE.Color(base).multiplyScalar(k); g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 3, y + 3, 66, 26); } }),
  asphalt: (seed = 6) => canvas(256, 256, (g) => noiseFill(g, 256, 256, '#59595f', 0.16, 4000, seed)),
  grassT: (seed = 7) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, '#6fa548', 0.14, 3000, seed); const r = P.rng(seed); for (let i = 0; i < 600; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(40,90,20,0.5)' : 'rgba(180,220,110,0.4)'; g.lineWidth = 1.5; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 6); g.stroke(); } }),
  carpet: (base, seed = 8) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, base, 0.1, 5000, seed); }),
  felt: (seed = 9) => canvas(128, 128, (g) => noiseFill(g, 128, 128, '#2f7a4a', 0.1, 1200, seed)),
  chalk: (seed = 10) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, '#2f3b33', 0.07, 2500, seed); const r = P.rng(seed); for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 8; g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); } }),
  tile: (a, seed = 11) => canvas(256, 256, (g) => { noiseFill(g, 256, 256, a, 0.05, 600, seed); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }),
  concrete: (seed = 12) => canvas(256, 256, (g) => noiseFill(g, 256, 256, '#b9b4aa', 0.1, 3000, seed)),
};

// ---------- materials ----------
const M = {
  white: toon({ color: '#f4f1ea' }), cream: toon({ color: '#efe3c4' }), black: toon({ color: '#26232a' }), dark: toon({ color: '#3a3640' }),
  chrome: toon({ color: '#c9d0d8' }), steel: toon({ color: '#8b939c' }), gold: toon({ color: '#e5b93f' }), red: toon({ color: '#d0393a' }), redDark: toon({ color: '#8e2329' }),
  blue: toon({ color: '#2f5fa8' }), navy: toon({ color: '#1f2e55' }), teal: toon({ color: '#2b9a8e' }), green: toon({ color: '#3f8f4f' }), orange: toon({ color: '#ef8a2a' }),
  yellow: toon({ color: '#f2c94c' }), purple: toon({ color: '#7a4f9a' }), pink: toon({ color: '#e77fa0' }), brown: toon({ color: '#7a5434' }), brownDark: toon({ color: '#4e3424' }),
  wood: texM(TX.planks('#9a6a40', 4), 1, 1), woodDark: texM(TX.panel('#6e4528', 2), 1, 1), woodLight: texM(TX.planks('#c99a62', 14), 1, 1),
  glass: new THREE.MeshBasicMaterial({ color: '#d7eeff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  glassDark: new THREE.MeshBasicMaterial({ color: '#9fc4dc', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
  bulbOn: glow('#fff1a8'), bulbOff: toon({ color: '#8a7a50' }), redOn: glow('#ff4a3a'), redOff: toon({ color: '#6a2a2a' }), greenOn: glow('#7dff9a'),
  leaf: toon({ color: '#4e9a3c' }), leafDark: toon({ color: '#356f2c' }), trunk: toon({ color: '#6a4a32' }), skin: toon({ color: '#f8f6f2' }),
  paper: toon({ color: '#fbf6e8' }), money: toon({ color: '#9ccf7a' }), tire: toon({ color: '#2a2a2e' }), car: toon({ color: '#f6f3ec' }),
};

// ---------- builders ----------
let ROOT = null; // current parent group
const add = (geo, mat, x = 0, y = 0, z = 0, parent = ROOT, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; (parent || ROOT).add(m); return m; };
const box = (w, h, d, mat, x, y, z, p, o) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p, o);
const tbox = (w, h, d, t = 1) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const tb = (w, h, d, mat, x, y, z, t = 1, p, o) => add(tbox(w, h, d, t), mat, x, y, z, p, o);
const cyl = (rt, rb, h, mat, x, y, z, seg = 16, p, o) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p, o);
const sph = (r, mat, x, y, z, p, o, seg = 16) => add(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.6 | 0)), mat, x, y, z, p, o);
const group = (x = 0, y = 0, z = 0, parent = ROOT, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; (parent || ROOT).add(g); return g; };
const plane = (w, h, mat, x, y, z, p, o) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, p, o); return m; };
const floorPlane = (w, d, mat, x, y, z, p) => { const m = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, p, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };

// a sign: a framed board with painted text (auto-fit). lit: emissive (basic) material
const signTex = (lines, o = {}) => canvas(o.cw || 512, o.ch || 256, (g, w, h) => {
  g.fillStyle = o.bg || '#f2c94c'; g.fillRect(0, 0, w, h);
  if (o.border !== false) { g.strokeStyle = o.borderCol || 'rgba(0,0,0,0.35)'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); }
  if (o.aged) { const r = P.rng(o.seed || 1); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 3 + r() * 8, 3 + r() * 8); } }
  const L = Array.isArray(lines) ? lines : [lines], n = L.length;
  L.forEach((t, i) => { const px = (o.px || h * 0.55 / Math.max(1, n * 0.85)); const y = h / 2 + (i - (n - 1) / 2) * px * 1.08;
    fitText(g, t, w / 2, y + (o.dy || 0), w - 50, i === 0 && o.px0 ? o.px0 : px, { fill: (o.fills && o.fills[i]) || o.fg || '#2b1f1c', stroke: o.stroke, strokeW: o.strokeW }); });
  if (o.after) o.after(g, w, h);
});
const sign = (lines, w, h, o = {}, x = 0, y = 0, z = 0, p = ROOT, ry = 0) => {
  const gr = group(x, y, z, p, ry);
  const c = signTex(lines, { ...o, cw: o.cw || Math.round(512 * Math.min(2, w / h / 2) + 0) || 512, ch: o.ch || 256 });
  const mat = o.lit ? new THREE.MeshBasicMaterial({ map: ctex(c), fog: false }) : toon({ map: ctex(c) });
  const fr = o.frame ?? 0.05;
  if (fr > 0) box(w + fr * 2, h + fr * 2, o.depth ?? 0.06, o.frameMat || M.brownDark, 0, 0, -(o.depth ?? 0.06) / 2 - 0.002, gr);
  plane(w, h, mat, 0, 0, 0.002, gr, { cast: false });
  return gr;
};
// bulbs around a rectangle (marquee). returns list of bulb meshes
const marquee = (w, h, step, r, parent, z = 0.04) => {
  const out = []; const n1 = Math.max(2, Math.round(w / step)), n2 = Math.max(2, Math.round(h / step));
  const pts = [];
  for (let i = 0; i <= n1; i++) { pts.push([-w / 2 + i * w / n1, h / 2]); pts.push([-w / 2 + i * w / n1, -h / 2]); }
  for (let j = 1; j < n2; j++) { pts.push([-w / 2, -h / 2 + j * h / n2]); pts.push([w / 2, -h / 2 + j * h / n2]); }
  pts.forEach(([x, y], i) => { const b = sph(r, M.bulbOn, x, y, z, parent, { cast: false }, 8); b.userData.k = i; out.push(b); });
  return out;
};
const anims = []; // (W, f, cam) => void

// ---- reusable props ----
const crate = (x, y, z, s = 0.6, p = ROOT, label) => { const g = group(x, y, z, p, hash(x + z) * 0.6 - 0.3); tb(s, s, s, M.woodLight, 0, s / 2, 0, 0.6, g); for (const yy of [0.06, s - 0.06]) box(s + 0.02, 0.08, s + 0.02, M.wood, 0, yy, 0, g); if (label) sign(label, s * 0.8, s * 0.35, { bg: '#e9d9b0', frame: 0, px: 70 }, 0, s * 0.55, s / 2 + 0.012, g); return g; };
const barrel = (x, y, z, p = ROOT) => { const g = group(x, y, z, p); cyl(0.3, 0.27, 0.9, M.wood, 0, 0.45, 0, 14, g); for (const yy of [0.15, 0.75]) cyl(0.31, 0.31, 0.05, M.steel, 0, yy, 0, 14, g); return g; };
const can = (x, y, z, col, label, p = ROOT, s = 1) => { const g = group(x, y, z, p, hash(x * 3 + z) * 6); cyl(0.11 * s, 0.11 * s, 0.24 * s, M.chrome, 0, 0.12 * s, 0, 14, g); const lab = ctex(signTex(label || '', { bg: col, fg: '#fff', border: false, cw: 256, ch: 128 })); const l = add(new THREE.CylinderGeometry(0.112 * s, 0.112 * s, 0.13 * s, 14, 1, true), toon({ map: lab }), 0, 0.12 * s, 0, g); l.castShadow = false; cyl(0.115 * s, 0.115 * s, 0.015 * s, M.white, 0, 0.245 * s, 0, 14, g); return g; };
const shelfUnit = (w, h, d, x, y, z, p = ROOT, ry = 0, seed = 1, kind = 'boxes') => {
  const g = group(x, y, z, p, ry); const r = P.rng(seed);
  for (const s of [-1, 1]) box(0.05, h, d, M.woodDark, s * w / 2, h / 2, 0, g);
  box(w, 0.04, d, M.woodDark, 0, h, 0, g); box(w, h, 0.02, M.brownDark, 0, h / 2, -d / 2, g);
  const rows = Math.round(h / 0.42); const cols = ['#d0393a', '#2f5fa8', '#f2c94c', '#3f8f4f', '#ef8a2a', '#7a4f9a', '#e77fa0', '#2b9a8e', '#f4f1ea'];
  for (let i = 0; i < rows; i++) { const yy = 0.06 + i * h / rows; box(w, 0.035, d, M.wood, 0, yy, 0, g);
    let xx = -w / 2 + 0.06; while (xx < w / 2 - 0.12) { const bw = 0.07 + r() * 0.12, bh = 0.12 + r() * (h / rows - 0.18), col = cols[(r() * cols.length) | 0];
      if (kind === 'bottles') { cyl(0.035, 0.04, bh * 0.7, toon({ color: col }), xx + 0.04, yy + bh * 0.35 + 0.02, 0, 8, g); cyl(0.012, 0.02, bh * 0.3, toon({ color: col }), xx + 0.04, yy + bh * 0.85, 0, 6, g); xx += 0.1; }
      else if (kind === 'jars') { cyl(0.05, 0.05, 0.14, M.glassDark, xx + 0.05, yy + 0.09, 0, 10, g); cyl(0.052, 0.052, 0.03, toon({ color: col }), xx + 0.05, yy + 0.17, 0, 10, g); xx += 0.13; }
      else { box(bw, bh, d * 0.7, toon({ color: col }), xx + bw / 2, yy + bh / 2 + 0.02, 0, g); if (r() > 0.6) box(bw * 0.7, 0.03, d * 0.71, M.white, xx + bw / 2, yy + bh * 0.6, 0, g, { cast: false }); xx += bw + 0.015; } } }
  return g;
};
const chair = (x, y, z, ry = 0, p = ROOT, mat = M.wood) => { const g = group(x, y, z, p, ry); box(0.45, 0.05, 0.45, mat, 0, 0.46, 0, g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.46, 0.04, mat, a * 0.19, 0.23, b * 0.19, g); box(0.45, 0.45, 0.04, mat, 0, 0.7, -0.2, g); return g; };
const stool = (x, y, z, p = ROOT, top = M.red) => { const g = group(x, y, z, p); cyl(0.2, 0.2, 0.08, top, 0, 0.78, 0, 14, g); cyl(0.03, 0.03, 0.74, M.chrome, 0, 0.38, 0, 8, g); cyl(0.18, 0.2, 0.04, M.chrome, 0, 0.02, 0, 14, g); return g; };
const table = (w, d, h, x, y, z, p = ROOT, top = M.wood, ry = 0) => { const g = group(x, y, z, p, ry); box(w, 0.06, d, top, 0, h, 0, g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, h, 0.06, M.brownDark, a * (w / 2 - 0.06), h / 2, b * (d / 2 - 0.06), g); return g; };
const hangLamp = (x, y, z, p = ROOT, shade = M.green, len = 0.8) => { const g = group(x, y, z, p); cyl(0.008, 0.008, len, M.black, 0, -len / 2, 0, 4, g, { cast: false }); const s = add(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), shade, 0, -len - 0.08, 0, g, { cast: false }); s.material.side = THREE.DoubleSide; sph(0.07, M.bulbOn, 0, -len - 0.17, 0, g, { cast: false }, 10); return g; };
const plant = (x, y, z, p = ROOT, s = 1) => { const g = group(x, y, z, p); cyl(0.16 * s, 0.12 * s, 0.3 * s, M.orange, 0, 0.15 * s, 0, 12, g); const r = P.rng((x * 10 + z) | 0); for (let i = 0; i < 7; i++) { const a = i * 0.9, h = 0.35 + r() * 0.35; const l = sph(0.12 * s, i % 2 ? M.leaf : M.leafDark, Math.cos(a) * 0.12 * s, (0.3 + h) * s, Math.sin(a) * 0.12 * s, g, {}, 8); l.scale.set(0.8, 1.6, 0.8); } return g; };
const clock = (x, y, z, p = ROOT, r = 0.28, ry = 0) => { const g = group(x, y, z, p, ry); const face = add(new THREE.CylinderGeometry(r, r, 0.05, 24), M.white, 0, 0, 0, g); face.rotation.x = Math.PI / 2; const rim = add(new THREE.TorusGeometry(r, 0.025, 6, 24), M.black, 0, 0, 0.02, g);
  for (let i = 0; i < 12; i++) box(0.02, i % 3 ? 0.03 : 0.06, 0.01, M.black, Math.sin(i * Math.PI / 6) * r * 0.8, Math.cos(i * Math.PI / 6) * r * 0.8, 0.03, g, { cast: false });
  const hh = group(0, 0, 0.035, g), mh = group(0, 0, 0.04, g), sh = group(0, 0, 0.045, g);
  box(0.025, r * 0.5, 0.01, M.black, 0, r * 0.25, 0, hh, { cast: false }); box(0.018, r * 0.75, 0.01, M.black, 0, r * 0.37, 0, mh, { cast: false }); box(0.008, r * 0.8, 0.01, M.red, 0, r * 0.35, 0, sh, { cast: false });
  anims.push((W, f) => { sh.rotation.z = -(f / 30) * Math.PI * 2 / 6; mh.rotation.z = -(f / 30) * 0.08 - 1.3; hh.rotation.z = -(f / 30) * 0.007 - 0.6; if (W.clockSpin) { mh.rotation.z = -f * 0.5; hh.rotation.z = -f * 0.04; } }); return g; };
const windowNight = (w, h, x, y, z, p = ROOT, ry = 0, o = {}) => { const g = group(x, y, z, p, ry);
  const c = canvas(512, 512, (gg) => { const gr = gg.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, o.top || '#1c3a78'); gr.addColorStop(1, o.bot || '#4a77c4'); gg.fillStyle = gr; gg.fillRect(0, 0, 512, 512); const r = P.rng(o.seed || 3);
    for (let i = 0; i < 60; i++) { gg.fillStyle = `rgba(255,255,230,${0.4 + r() * 0.6})`; gg.fillRect(r() * 512, r() * 260, 3, 3); }
    if (o.moon !== false) { gg.fillStyle = '#fff6cc'; gg.beginPath(); gg.arc(380, 110, 46, 0, 6.3); gg.fill(); }
    for (let i = 0; i < 14; i++) { const bw = 30 + r() * 50, bh = 80 + r() * 220, bx = i * 38 - 20; gg.fillStyle = i % 2 ? '#22305a' : '#2c3b6a'; gg.fillRect(bx, 512 - bh, bw, bh); for (let k = 0; k < 20; k++) if (r() > 0.5) { gg.fillStyle = '#ffd56b'; gg.fillRect(bx + 4 + r() * (bw - 10), 512 - bh + 8 + r() * (bh - 16), 5, 7); } } });
  plane(w, h, new THREE.MeshBasicMaterial({ map: ctex(c), fog: false }), 0, 0, -0.03, g, { cast: false });
  for (const s of [-1, 1]) { box(0.08, h + 0.16, 0.12, o.frame || M.white, s * w / 2, 0, 0, g); box(w + 0.16, 0.08, 0.12, o.frame || M.white, 0, s * h / 2, 0, g); }
  box(0.05, h, 0.06, o.frame || M.white, 0, 0, 0, g); box(w, 0.05, 0.06, o.frame || M.white, 0, 0, 0, g);
  box(w + 0.3, 0.06, 0.2, o.frame || M.white, 0, -h / 2 - 0.08, 0.06, g); return g; };
const poster = (lines, w, h, x, y, z, p = ROOT, ry = 0, o = {}) => sign(lines, w, h, { frame: 0.02, frameMat: M.black, aged: true, depth: 0.02, ...o }, x, y, z, p, ry);
const rotaryPhone = (x, y, z, p = ROOT, col = M.black, ry = 0) => { const g = group(x, y, z, p, ry); box(0.22, 0.1, 0.24, col, 0, 0.05, 0, g); const d = cyl(0.07, 0.07, 0.02, M.white, 0, 0.105, 0.03, 16, g); box(0.26, 0.05, 0.06, col, 0, 0.14, -0.06, g); return g; };
const cashStack = (x, y, z, p = ROOT, n = 4) => { const g = group(x, y, z, p, hash(x + z) * 1.2); for (let i = 0; i < n; i++) box(0.16, 0.035, 0.07, M.money, (hash(i + x) - 0.5) * 0.02, 0.02 + i * 0.037, 0, g); box(0.05, n * 0.037 + 0.005, 0.072, M.yellow, 0, n * 0.0185 + 0.005, 0, g, { cast: false }); return g; };
const pole = (x, y, z, p = ROOT, h = 7) => { const g = group(x, y, z, p); cyl(0.12, 0.15, h, M.trunk, 0, h / 2, 0, 8, g); box(1.6, 0.12, 0.12, M.trunk, 0, h - 0.5, 0, g); for (const s of [-0.65, 0, 0.65]) cyl(0.04, 0.04, 0.12, M.white, s, h - 0.38, 0, 6, g); return g; };
const tree = (x, y, z, p = ROOT, s = 1, kind = 0) => { const g = group(x, y, z, p); cyl(0.12 * s, 0.18 * s, 1.6 * s, M.trunk, 0, 0.8 * s, 0, 7, g); if (kind) { const c = add(new THREE.ConeGeometry(1.1 * s, 3 * s, 8), M.leafDark, 0, 2.6 * s, 0, g); } else { for (let i = 0; i < 4; i++) sph((0.8 + hash(x + i) * 0.4) * s, i % 2 ? M.leaf : M.leafDark, (hash(i * 3 + z) - 0.5) * 1.2 * s, (2.0 + hash(i + x * 2) * 0.9) * s, (hash(i * 7 + x) - 0.5) * 1.2 * s, g, {}, 10); } return g; };
const bushRow = (x0, x1, z, y = 0, p = ROOT) => { for (let x = x0; x < x1; x += 0.9) { const s = sph(0.55 + hash(x) * 0.3, hash(x * 2) > 0.5 ? M.leaf : M.leafDark, x, y + 0.3, z + (hash(x * 3) - 0.5) * 0.4, p, {}, 8); s.scale.y = 0.75; } };
const cloudGroup = (x, y, z, s, p = ROOT) => { const g = group(x, y, z, p); for (let i = 0; i < 5; i++) { const c = sph((1 + hash(i + x) * 0.8) * s, M.white, (i - 2) * 1.3 * s, hash(i * 5 + x) * 0.6 * s, (hash(i * 3) - 0.5) * s, g, { cast: false }, 10); } return g; };

// ---------- digit textures for balls and the board ----------
const BALLCOL = ['#d0393a', '#2f5fa8', '#3f8f4f', '#ef8a2a', '#7a4f9a', '#e77fa0', '#f2c94c', '#2b9a8e', '#8e2329', '#5b6b7a'];
const ballTex = [], boardTex = [];
for (let d = 0; d < 10; d++) {
  ballTex.push(ctex(canvas(256, 128, (g) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 256, 128); g.fillStyle = BALLCOL[d]; g.fillRect(0, 54, 256, 20);
    for (const cx of [64, 192]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, 64, 28, 36, 0, 0, 6.3); g.fill(); g.lineWidth = 4; g.strokeStyle = BALLCOL[d]; g.stroke(); fitText(g, String(d), cx, 66, 50, 52, { fill: '#2b1f1c' }); } })));
}
for (let d = 0; d <= 10; d++) boardTex.push(new THREE.MeshBasicMaterial({ fog: false, map: ctex(canvas(256, 320, (g) => { g.fillStyle = '#141826'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#1f2640'; g.fillRect(16, 16, 224, 288); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(16, 158, 224, 5);
  if (d < 10) fitText(g, String(d), 128, 168, 200, 250, { fill: '#ffd34a', stroke: '#a8521a', strokeW: 10 }); })) }));

export function buildWorld(scene) {
  const sets = {};
  const mk = (name) => { const g = new THREE.Group(); g.position.x = SETX[name]; g.visible = false; scene.add(g); sets[name] = g; ROOT = g; return g; };

  // =====================================================================================
  // STUDIO: WTAE lottery stage, 1980. Back wall at z=-6, open towards +z. Booth on the left (x<-5.5).
  // =====================================================================================
  const studio = mk('studio');
  const machines = [];
  {
    floorPlane(19, 15, texM(TX.checker('#2c3f78', '#d8d2c2'), 19, 15), 0, 0, 0.5);
    tb(19, 7, 0.3, texM(TX.wallpaper('#203a7a', '#2c4c94', 1), 1, 1), 0, 3.5, -6.15, 1.6);
    for (const s of [-1, 1]) tb(0.3, 7, 15, texM(TX.wallpaper('#203a7a', '#2c4c94', 2), 1, 1), s * 9.5, 3.5, 0.5, 1.6);
    const ceil = floorPlane(19, 15, M.dark, 0, 7, 0.5); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
    // acoustic panels on the side walls
    for (let z = -5; z <= 4; z += 1.5) for (const s of [-1, 1]) if (!(s < 0 && z > -4.5 && z < 1)) box(0.06, 1.2, 1.2, M.navy, s * 9.33, 2.6, z, studio);
    // red velvet curtains in the back corners
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const c = cyl(0.16, 0.2, 6.6, i % 2 ? M.red : M.redDark, s * (8.9 - i * 0.28), 3.3, -5.85, 10, studio); }
    // stage riser
    tb(6.8, 0.38, 2.8, M.wood, 0, 0.19, -3.1, 1);
    box(6.82, 0.3, 0.04, M.red, 0, 0.19, -1.69, studio); box(6.84, 0.05, 0.06, M.gold, 0, 0.36, -1.68, studio); box(6.84, 0.05, 0.06, M.gold, 0, 0.03, -1.68, studio);
    for (const s of [-1, 1]) box(0.9, 0.18, 0.5, M.wood, s * 2.6, 0.09, -1.4, studio);
    // three air-mix ball machines
    for (let i = 0; i < 3; i++) {
      const g = group(-1.75 + i * 1.75, 0.38, -3.0, studio);
      cyl(0.36, 0.44, 0.92, M.red, 0, 0.46, 0, 20, g); for (const y of [0.1, 0.84]) cyl(0.45, 0.45, 0.06, M.gold, 0, y, 0, 20, g);
      cyl(0.3, 0.36, 0.08, M.chrome, 0, 0.96, 0, 20, g);
      sign(String(i + 1), 0.24, 0.24, { bg: '#f6f1e6', fg: '#8e2329', frame: 0.02, frameMat: M.gold, px: 180, border: false }, 0, 0.5, 0.42, g);
      const domeY = 1.0 + 0.5; // dome centre
      const dome = sph(0.5, new THREE.MeshBasicMaterial({ color: '#e4f4ff', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }), 0, domeY, 0, g, { cast: false }, 28); dome.userData.ndSkip = true; dome.renderOrder = 5;
      for (const [y, r] of [[domeY, 0.5], [domeY - 0.38, 0.33], [domeY + 0.38, 0.33]]) { const t = add(new THREE.TorusGeometry(r, 0.018, 6, 32), M.chrome, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
      const tube = cyl(0.085, 0.085, 0.9, M.glass, 0, domeY + 0.5 + 0.45, 0, 14, g, { cast: false }); tube.userData.ndSkip = true; tube.renderOrder = 5;
      for (const y of [domeY + 0.5, domeY + 0.95, domeY + 1.4]) { const t = add(new THREE.TorusGeometry(0.088, 0.016, 6, 16), M.chrome, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
      box(0.3, 0.2, 0.26, M.chrome, 0, domeY + 1.5, 0, g); box(0.18, 0.13, 0.02, M.black, 0, domeY + 1.5, 0.13, g, { cast: false });
      // air jet at the bottom of the dome + spinning fan (visible in the X-ray shot)
      const fan = group(0, 0.6, 0, g); for (let k = 0; k < 4; k++) { const arm = group(0, 0, 0, fan, k * Math.PI / 2); box(0.26, 0.012, 0.07, M.steel, 0.12, 0, 0, arm).rotation.x = 0.4; }
      const balls = [];
      for (let d = 0; d < 10; d++) { const b = sph(BALL_R, toon({ map: ballTex[d], transparent: true }), 0, domeY - 0.38, 0, g, {}, 14); b.userData.d = d; balls.push(b);
        const core = sph(BALL_R * 0.8, toon({ color: '#fffdf2' }), 0, -0.012, 0, b, { cast: false }, 10); core.scale.y = 0.75; core.visible = false; b.userData.core = core; }
      machines.push({ g, balls, domeY, fan, tube });
    }
    // result board on the back wall with chasing bulbs
    const board = group(0, 4.15, -5.95, studio);
    box(4.0, 1.75, 0.18, M.navy, 0, 0, 0, board); box(4.2, 0.12, 0.22, M.gold, 0, 0.92, 0, board); box(4.2, 0.12, 0.22, M.gold, 0, -0.92, 0, board);
    const digits = []; for (let i = 0; i < 3; i++) { const pl = plane(1.0, 1.25, boardTex[10], -1.2 + i * 1.2, 0, 0.1, board, { cast: false }); digits.push(pl); }
    const boardBulbs = marquee(4.3, 1.95, 0.25, 0.045, board, 0.13);
    const title = sign(['THE DAILY NUMBER'], 4.6, 0.75, { bg: '#d0393a', fg: '#ffe9a0', stroke: '#6b1a1a', strokeW: 10, lit: true, frame: 0.06, frameMat: M.gold, px: 150, cw: 1024 }, 0, 5.6, -5.95, studio);
    const titleBulbs = marquee(4.8, 0.95, 0.24, 0.04, title, 0.06);
    sign(['PENNSYLVANIA LOTTERY'], 3.4, 0.42, { bg: '#f2c94c', fg: '#1f2e55', frame: 0.04, frameMat: M.navy, px: 120, cw: 1024 }, 0, 2.95, -5.97, studio);
    // ON AIR light and studio clock
    const onAir = sign('ON AIR', 1.3, 0.45, { bg: '#5a1a1a', fg: '#ffb0a0', lit: true, frame: 0.05, frameMat: M.black, px: 150 }, -4.2, 5.4, -5.95, studio);
    clock(4.4, 5.3, -5.95, studio, 0.38);
    // host podium
    const pod = group(3.55, 0, -0.9, studio, -0.35);
    tb(1.3, 1.1, 0.7, M.woodDark, 0, 0.55, 0, 1, pod); box(1.42, 0.06, 0.82, M.gold, 0, 1.12, 0, pod);
    sign(['WTAE 4', 'LOTTERY LIVE'], 1.1, 0.7, { bg: '#1f2e55', fills: ['#ffd34a', '#ffffff'], frame: 0.03, frameMat: M.gold, px: 90 }, 0, 0.6, 0.36, pod);
    cyl(0.012, 0.012, 0.35, M.black, 0.3, 1.32, 0.1, 6, pod); sph(0.045, M.steel, 0.3, 1.52, 0.1, pod, {}, 10);
    // two studio TV cameras on pedestals (foreground parallax), with tally lights
    const tallies = [];
    for (const [x, z, ry] of [[-3.2, 2.6, 0.25], [2.4, 3.4, -0.18]]) {
      const g = group(x, 0, z, studio, ry); cyl(0.5, 0.55, 0.12, M.dark, 0, 0.1, 0, 16, g); cyl(0.09, 0.12, 1.2, M.steel, 0, 0.75, 0, 10, g);
      box(0.5, 0.42, 0.85, M.steel, 0, 1.55, 0, g); box(0.42, 0.34, 0.2, M.dark, 0, 1.55, 0.45, g); cyl(0.13, 0.15, 0.4, M.black, 0, 1.55, -0.6, 14, g).rotation.x = Math.PI / 2;
      sign('WTAE', 0.36, 0.14, { bg: '#d0393a', fg: '#fff', frame: 0, px: 90, border: false }, 0.26, 1.6, 0, g, Math.PI / 2);
      const tl = sph(0.05, M.redOff, 0, 1.82, -0.3, g, {}, 8); tallies.push(tl);
      for (const s of [-1, 1]) box(0.04, 0.04, 0.6, M.black, s * 0.2, 1.3, 0.55, g);
    }
    // lighting truss with can lights
    for (const z of [-1.2, 1.8]) { box(16, 0.18, 0.18, M.steel, 0, 6.2, z, studio, { cast: false }); for (let x = -7; x <= 7; x += 2) { const c = cyl(0.16, 0.2, 0.42, M.black, x, 5.9, z, 12, studio, { cast: false }); c.rotation.x = -0.6; sph(0.12, M.bulbOn, x, 5.78, z - 0.18, studio, { cast: false }, 8); } }
    // audience bleachers (right)
    for (let k = 0; k < 3; k++) tb(3.4 - k * 0.0, 0.45, 1.0, M.woodLight, 6.9 + k * 0.0, 0.225 + k * 0.45, -2.6 + k * 1.0, 1);
    for (let k = 0; k < 3; k++) for (let z = 0; z < 1; z++) box(3.4, 0.08, 0.3, M.red, 6.9, 0.5 + k * 0.45, -2.75 + k * 1.0, studio);
    { const r = cyl(0.03, 0.03, 3.4, M.chrome, 5.15, 1.0, -1.6, 8, studio); r.rotation.x = Math.PI / 2; for (const z of [-3.2, -1.6, 0.0]) cyl(0.025, 0.025, 1.0, M.chrome, 5.15, 0.5, z, 6, studio); }
    // booth on the left: raised room with a glass front at x=-5.6
    const booth = group(-7.4, 0, -1.5, studio);
    tb(3.8, 0.6, 4.2, M.woodDark, 0, 0.3, 0, 1, booth);
    for (const zz of [-2.05, 2.05]) box(0.18, 3.2, 0.14, M.navy, 1.9, 2.2, zz, booth);
    box(0.18, 0.9, 4.2, M.navy, 1.9, 1.05, 0, booth); box(0.18, 0.45, 4.2, M.navy, 1.9, 3.6, 0, booth);
    const glass = plane(4.0, 1.9, M.glass, 1.92, 2.45, 0, booth, { cast: false }); glass.rotation.y = Math.PI / 2; glass.userData.ndSkip = true;
    box(0.06, 1.9, 0.06, M.navy, 1.92, 2.45, 0, booth);
    tb(1.4, 0.06, 2.6, M.wood, 1.0, 1.4, 0, 1, booth); box(0.5, 0.8, 2.4, M.woodDark, 1.0, 1.0, 0, booth);
    cyl(0.012, 0.012, 0.3, M.black, 1.0, 1.6, 0.3, 6, booth); sph(0.05, M.steel, 1.0, 1.78, 0.3, booth, {}, 10);
    rotaryPhone(1.2, 1.43, -0.6, booth, M.red, Math.PI / 2);
    sign('ANNOUNCER', 1.6, 0.32, { bg: '#f2c94c', fg: '#1f2e55', frame: 0.03, px: 110 }, 1.98, 3.6, 0, booth, Math.PI / 2);
    const boothOnAir = sign('ON AIR', 0.7, 0.24, { bg: '#5a1a1a', fg: '#ffb0a0', lit: true, frame: 0.03, px: 110 }, 1.98, 4.05, 0, booth, Math.PI / 2);
    box(0.1, 3.2, 4.2, M.navy, -1.9, 2.2, 0, booth); poster(['WTAE', 'CHANNEL 4'], 0.9, 0.7, -1.82, 2.6, 0.6, booth, Math.PI / 2, { bg: '#d0393a', fg: '#fff' });
    clock(-1.83, 3.2, -1.0, booth, 0.25, Math.PI / 2);
    // floor clutter: cables, sandbags, a monitor cart
    for (let i = 0; i < 4; i++) { const c = cyl(0.025, 0.025, 6, M.black, -1 + i * 1.2, 0.025, 1.5 + i * 0.3, 6, studio, { cast: false }); c.rotation.z = Math.PI / 2; c.rotation.y = 0.3 * i - 0.4; }
    for (const [x, z] of [[-5, -4.8], [5, -4.9], [-4.6, 3.8]]) { const s = sph(0.22, M.brown, x, 0.12, z, studio, {}, 8); s.scale.set(1.4, 0.6, 1); }
    const cart = group(-4.6, 0, -3.6, studio, 0.5); box(1.0, 0.8, 0.6, M.steel, 0, 0.5, 0, cart); box(0.9, 0.65, 0.55, M.dark, 0, 1.25, 0, cart);
    const tvScreen = plane(0.75, 0.52, boardTex[6], 0, 1.25, 0.28, cart, { cast: false });
    plant(-6.4, 0, -5.2, studio, 1.4); plant(8.3, 0, -5.3, studio, 1.4);
    // floor tape marks
    for (const [x, z] of [[2.6, -1.0], [0, -0.8], [-2.8, -1.1]]) { box(0.4, 0.005, 0.05, M.yellow, x, 0.004, z, studio, { cast: false }); box(0.05, 0.005, 0.4, M.yellow, x, 0.004, z, studio, { cast: false }); }

    anims.push((W, f) => {
      const S = W.studio || {};
      // balls: flying (light) or sitting at the bottom (painted), popping up the tube
      machines.forEach((m, mi) => {
        m.fan.rotation.y = f * 0.9;
        const rig = S.rigged; const pops = (S.pops || []).filter((p) => p.m === mi);
        m.balls.forEach((b, k) => {
          const d = b.userData.d; const light = !rig || d === 4 || d === 6;
          const pop = pops.find((p) => p.d === d);
          let x, y, z;
          if (pop && pop.t > 0) { // rising up the tube into the cup
            const t = clamp(pop.t); const e = t < 0.7 ? smooth(t / 0.7) : 1;
            x = 0; z = 0; y = m.domeY + 0.35 + e * 1.15 + (t > 0.7 ? Math.sin((t - 0.7) * 30) * 0.01 * (1 - t) : 0);
          } else if (light && S.air !== false) {
            const s = k * 1.7 + mi * 5.1, sp = S.wild ? 0.34 : 0.22;
            const a = f * sp * (0.8 + hash(s) * 0.5) + s, b2 = f * sp * 0.7 * (0.8 + hash(s + 1) * 0.5) + s * 2.3;
            const rr = 0.36 * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.09 + s)));
            x = Math.cos(a) * Math.cos(b2) * rr; z = Math.sin(a) * Math.cos(b2) * rr; y = m.domeY + Math.sin(b2) * rr * 0.9 + 0.05;
          } else { // resting at the bottom, jiggling a little
            const ang = k * 2.4 + mi; const rr = 0.18 + (k % 3) * 0.06;
            x = Math.cos(ang) * rr; z = Math.sin(ang) * rr; y = m.domeY - 0.43 + Math.sqrt(Math.max(0, 0.43 * 0.43 - rr * rr)) * 0.0 + (k % 2) * 0.05 + Math.abs(Math.sin(f * 0.6 + k)) * 0.012;
          }
          b.position.set(x, y, z); b.rotation.set(f * 0.13 + k, f * 0.11 * (k % 2 ? 1 : -1), 0);
          const painted = rig && !light; b.material.opacity = S.xray ? (painted ? 0.3 : 1) : 1; b.material.depthWrite = !S.xray; b.userData.core.visible = !!S.xray && painted;
        });
      });
      (S.board || [10, 10, 10]).forEach((d, i) => { digits[i].material = boardTex[d ?? 10]; });
      const chase = S.flash ? (Math.floor(f / 3) % 2) : -1;
      boardBulbs.forEach((b) => { b.material = chase < 0 ? ((b.userData.k + Math.floor(f / 4)) % 3 ? M.bulbOn : M.bulbOff) : ((b.userData.k + chase) % 2 ? M.bulbOn : M.bulbOff); });
      titleBulbs.forEach((b) => { b.material = (b.userData.k + Math.floor(f / 5)) % 4 ? M.bulbOn : M.bulbOff; });
      tallies.forEach((t, i) => { t.material = S.tally ? ((Math.floor(f / 10) + i) % 4 ? M.redOn : M.redOff) : M.redOff; });
      tvScreen.material = boardTex[S.tv ?? 6];
    });
  }

  // money rain + floating tiles (question marks, Greek letters) live in the studio group but are re-parented per use
  const bills = [];
  { const billTex = ctex(canvas(256, 128, (g) => { g.fillStyle = '#a9d68a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#3f7a3a'; g.lineWidth = 8; g.strokeRect(8, 8, 240, 112); g.fillStyle = '#3f7a3a'; g.beginPath(); g.ellipse(128, 64, 30, 38, 0, 0, 6.3); g.fill(); fitText(g, '$', 128, 66, 40, 60, { fill: '#e8f6d8' }); fitText(g, '100', 40, 34, 50, 26, { fill: '#2c5a2a' }); fitText(g, '100', 216, 96, 50, 26, { fill: '#2c5a2a' }); }));
    const bm = toon({ map: billTex, side: THREE.DoubleSide });
    for (let i = 0; i < 70; i++) { const b = add(new THREE.BoxGeometry(0.32, 0.006, 0.15), bm, 0, -50, 0, studio); b.visible = false; bills.push(b); } }
  const tiles = [];
  const tileMat = (ch, bg, fg) => toon({ map: ctex(canvas(128, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 128, 128); fitText(g, ch, 64, 70, 110, 110, { fill: fg, stroke: '#2b1f1c', strokeW: 6 }); })) });
  const TILE = { '?': tileMat('?', '#f2c94c', '#ffffff'), 'Ω': tileMat('Ω', '#2f5fa8', '#ffffff'), 'Σ': tileMat('Σ', '#ffffff', '#2f5fa8'), 'Δ': tileMat('Δ', '#2f5fa8', '#ffffff'), 'Π': tileMat('Π', '#ffffff', '#2f5fa8'), '!': tileMat('!', '#d0393a', '#ffffff'), '4': tileMat('4', '#ffffff', '#ef8a2a'), '6': tileMat('6', '#ffffff', '#e77fa0') };
  for (let i = 0; i < 12; i++) { const t = add(new THREE.BoxGeometry(0.3, 0.3, 0.06), TILE['?'], 0, -50, 0, scene); t.visible = false; tiles.push(t); }
  anims.push((W, f) => {
    const MR = W.money; // { t: seconds since start, x, z, w, top, n }
    bills.forEach((b, i) => { if (!MR || i >= (MR.n || 60)) { b.visible = false; return; }
      if (b.parent !== sets[MR.set || 'studio']) sets[MR.set || 'studio'].add(b);
      const t = MR.t - hash(i) * 1.8; if (t < 0) { b.visible = false; return; } b.visible = true;
      const fall = (t * (0.9 + hash(i + 3) * 0.5)) % 4.2;
      b.position.set(MR.x + (hash(i + 7) - 0.5) * MR.w + Math.sin(t * 2 + i) * 0.25, MR.top - fall * 1.6, MR.z + (hash(i + 11) - 0.5) * MR.w * 0.7);
      b.rotation.set(Math.sin(t * 3 + i) * 0.8, t * 1.4 + i, Math.cos(t * 2.4 + i) * 0.6); });
    tiles.forEach((tl, i) => { const T = W.tiles && W.tiles[i]; if (!T) { tl.visible = false; return; } tl.visible = true; tl.material = TILE[T.ch] || TILE['?'];
      tl.position.set(...T.pos); tl.scale.setScalar(T.s ?? 1); tl.rotation.set(T.rx || 0, T.ry || 0, T.rz || 0); });
  });

  // =====================================================================================
  // CITY: Pittsburgh at dusk, 1980. Street along x at z=0; the bar on the left; phone poles carry a wire up the hill to WTAE.
  // =====================================================================================
  const city = mk('city');
  const wirePts = [];
  let bead = null;
  {
    floorPlane(400, 300, texM(TX.grassT(21), 80, 60, { color: '#7fa86a' }), 40, -0.02, -60);
    floorPlane(120, 7, texM(TX.asphalt(22), 40, 3), 20, 0.0, 2.5);
    for (let x = -38; x < 80; x += 4) box(1.8, 0.01, 0.14, M.yellow, x, 0.012, 2.5, city, { cast: false });
    floorPlane(120, 2.6, texM(TX.concrete(23), 50, 1), 20, 0.06, -2.0);
    box(120, 0.12, 0.2, M.concrete || toon({ color: '#c9c3b6' }), 20, 0.06, -0.72, city);
    // the bar (facade) at x=-4
    const barF = group(-4, 0, -3.4, city);
    tb(6, 4.4, 2, texM(TX.brick('#9c4a3a', '#d8cfc0', 31), 1, 1), 0, 2.2, -1, 1.2, barF);
    box(6.3, 0.35, 2.3, M.brownDark, 0, 4.5, -1, barF); box(2.2, 1.3, 0.1, M.glassDark, -1.4, 1.6, 0.02, barF, { cast: false });
    box(1.0, 2.1, 0.12, M.red, 1.4, 1.05, 0.04, barF);
    const neon = sign(["JOE'S BAR"], 2.6, 0.7, { bg: '#2a1830', fg: '#ff6ad5', stroke: '#ffe0f6', strokeW: 6, lit: true, frame: 0.05, frameMat: M.black, px: 150 }, 0, 3.4, 0.12, barF);
    sign(['COLD BEER', 'LOTTERY'], 1.5, 0.6, { bg: '#16233a', fills: ['#7dd8ff', '#ffd34a'], lit: true, frame: 0.03, frameMat: M.black, px: 90 }, -1.4, 1.6, 0.1, barF);
    for (let i = 0; i < 6; i++) { const s = box(1, 0.3, 0.7, i % 2 ? M.red : M.white, -2.5 + i, 2.6, 0.35, barF, { cast: false }); s.rotation.x = 0.35; }
    // neighbouring shops
    const shopCols = ['#c9a14a', '#5d7fb0', '#b85c4a', '#6a9a5a', '#a87ab8', '#d8c09a'];
    for (let i = 0; i < 6; i++) { const x = -14 + i * (i < 2 ? 4.4 : 4.4) + (i >= 2 ? 6 : 0); const h = 3.6 + hash(i) * 2.4; const g = group(x, 0, -4.4, city);
      tb(4.2, h, 2, texM(TX.brick(shopCols[i], '#e8e0d0', 40 + i), 1, 1), 0, h / 2, 0, 1.2, g); box(4.4, 0.3, 2.2, M.white, 0, h + 0.1, 0, g);
      for (const s of [-1, 1]) box(1.1, 1.0, 0.06, glow('#ffd88a'), s * 1.1, h - 1.1, 1.02, g, { cast: false });
      box(3.4, 1.4, 0.06, M.glassDark, 0, 1.3, 1.02, g, { cast: false }); }
    sign(['FIRST PITTSBURGH BANK'], 3.6, 0.5, { bg: '#1f2e55', fg: '#ffd34a', frame: 0.04, frameMat: M.gold, px: 110, cw: 1024 }, 15.4, 4.5, -3.35, city);
    const bankSign = group(12.6, 0, -2.6, city); cyl(0.09, 0.09, 4.4, M.steel, 0, 2.2, 0, 8, bankSign);
    const bankFace = sign(['APR 24  1980', '6:58 PM  61°'], 1.9, 0.9, { bg: '#111', fills: ['#ffb43a', '#ffb43a'], lit: true, frame: 0.06, frameMat: M.steel, px: 92 }, 0, 4.6, 0, bankSign, -0.4);
    // street lamps, parked cars, hydrant
    for (let x = -10; x < 40; x += 9) { const g = group(x, 0, -0.9, city); cyl(0.06, 0.08, 4, M.dark, 0, 2, 0, 8, g); box(0.1, 0.1, 0.9, M.dark, 0, 3.95, 0.4, g); sph(0.2, M.bulbOn, 0, 3.8, 0.8, g, { cast: false }, 10); }
    for (const [x, c] of [[3, '#d0393a'], [9.5, '#2b9a8e'], [21, '#f2c94c']]) { const g = group(x, 0, 0.9, city); box(3.6, 0.7, 1.5, toon({ color: c }), 0, 0.55, 0, g); box(2.0, 0.55, 1.35, toon({ color: c }), -0.2, 1.15, 0, g); box(1.9, 0.45, 1.37, M.glassDark, -0.2, 1.15, 0, g, { cast: false }); for (const [a, b] of [[-1.2, -0.75], [1.2, -0.75], [-1.2, 0.75], [1.2, 0.75]]) { const w = cyl(0.32, 0.32, 0.22, M.tire, a, 0.32, b, 12, g); w.rotation.x = Math.PI / 2; } }
    cyl(0.12, 0.15, 0.6, M.red, 0.6, 0.3, -1.1, 10, city);
    // TV station on the hill
    const hill = sph(26, toon({ color: '#6f9a58' }), 46, -18, -24, city, { cast: false }, 24); hill.scale.set(1.4, 1, 1);
    const st = group(40, 5.9, -14, city, -0.5);
    tb(12, 6, 7, texM(TX.brick('#c8bba6', '#ede6d8', 51), 1, 1), 0, 3, 0, 1.5, st); box(12.4, 0.4, 7.4, M.white, 0, 6.1, 0, st);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) box(1.2, 1.0, 0.06, (r + c) % 3 ? glow('#ffe39a') : M.glassDark, -5 + c * 2, 1.6 + r * 2.4, 3.52, st, { cast: false });
    const boothWin = box(1.6, 1.2, 0.06, glow('#fff4c0'), -5, 4.0, 3.53, st, { cast: false });
    sign(['WTAE-TV  4'], 7, 1.3, { bg: '#d0393a', fg: '#fff3c0', stroke: '#6b1a1a', strokeW: 10, lit: true, frame: 0.1, frameMat: M.white, px: 180, cw: 1024 }, 0, 7.6, 2.2, st);
    // lattice tower
    const tw = group(5, 6.3, -1.5, st); const TH = 22;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(0.08, 0.08, TH, M.red, a * 0.8, TH / 2, b * 0.8, 6, tw); }
    for (let y = 1; y < TH; y += 1.4) { for (const [a, b, rz, ry] of [[0, -0.8, 0, 0], [0, 0.8, 0, 0], [-0.8, 0, 0, Math.PI / 2], [0.8, 0, 0, Math.PI / 2]]) { const c = cyl(0.04, 0.04, 1.6, (y / 1.4) % 2 < 1 ? M.white : M.red, a, y, b, 4, tw); c.rotation.z = Math.PI / 2; c.rotation.y = ry; } }
    const towerLights = [TH * 0.5, TH].map((y) => sph(0.25, M.redOn, 0, y + 0.3, 0, tw, { cast: false }, 10));
    // skyline across the river, yellow bridges
    floorPlane(500, 30, toon({ color: '#3b6fa8' }), 40, -0.4, -48);
    const skyC = ['#3a4a78', '#4a5a88', '#2f3d66', '#56659a'];
    for (let i = 0; i < 26; i++) { const w = 4 + hash(i) * 6, h = 8 + hash(i + 2) * 30, x = -40 + i * 5.2; const g = group(x, 0, -72 - hash(i + 5) * 14, city);
      const winC = canvas(64, 128, (gg) => { gg.fillStyle = skyC[i % 4]; gg.fillRect(0, 0, 64, 128); for (let a = 0; a < 6; a++) for (let b = 0; b < 14; b++) if (hash(i * 100 + a * 20 + b) > 0.45) { gg.fillStyle = '#ffd56b'; gg.fillRect(4 + a * 10, 4 + b * 9, 5, 5); } });
      tb(w, h, w * 0.8, toon({ map: ctex(winC, 1, 1), color: '#ffffff' }), 0, h / 2, 0, 1, g, { cast: false }); }
    for (const bx of [-20, 60]) { const g = group(bx, 0, -50, city); const arch = add(new THREE.TorusGeometry(16, 0.5, 6, 30, Math.PI), M.yellow, 0, 0, 0, g); box(32, 0.6, 3, M.yellow, 0, 4, 0, g); for (let k = -6; k <= 6; k++) cyl(0.12, 0.12, 12, M.yellow, k * 2.4, 6, 0, 4, g); }
    for (let i = 0; i < 6; i++) cloudGroup(-40 + i * 25, 30 + hash(i) * 10, -110, 3 + hash(i + 1) * 2);
    for (let i = 0; i < 18; i++) tree(-30 + i * 6.5 + hash(i) * 2, 0, -9 - hash(i + 3) * 6, city, 1 + hash(i) * 0.4, i % 3 === 0 ? 1 : 0);
    // poles + wire from the bar to the station
    const poleXs = [0, 8, 16, 24, 32];
    poleXs.forEach((x, i) => pole(x, i < 4 ? 0 : 2.8, -1.4 - i * 2.4, city, 7));
    const anchors = [[-4 + 2.4, 3.4, -3.3], ...poleXs.map((x, i) => [x + 0.65, (i < 4 ? 0 : 2.8) + 6.62, -1.4 - i * 2.4]), [40 - 4.4, 5.9 + 4.0, -14 + 3.2]];
    for (let i = 0; i < anchors.length - 1; i++) { const a = new THREE.Vector3(...anchors[i]), b = new THREE.Vector3(...anchors[i + 1]); const m = a.clone().lerp(b, 0.5); m.y -= 0.6;
      const curve = new THREE.QuadraticBezierCurve3(a, m, b); add(new THREE.TubeGeometry(curve, 16, 0.025, 5, false), M.black, 0, 0, 0, city, { cast: false });
      for (let k = 0; k <= 10; k++) { if (i > 0 && k === 0) continue; const p = curve.getPoint(k / 10); wirePts.push([p.x + SETX.city, p.y, p.z]); } }
    bead = sph(0.18, glow('#7dfcff'), 0, -10, 0, city, { cast: false }, 12);
    const beadHalo = sph(0.32, new THREE.MeshBasicMaterial({ color: '#bffbff', transparent: true, opacity: 0.35, depthWrite: false, fog: false }), 0, 0, 0, bead, { cast: false }, 12); beadHalo.userData.ndSkip = true;
    // birds circling (layer F)
    const birds = []; for (let i = 0; i < 5; i++) { const g = group(0, 0, 0, city); for (const s of [-1, 1]) { const w = box(0.5, 0.02, 0.16, M.dark, s * 0.25, 0, 0, g, { cast: false }); w.userData.s = s; } birds.push(g); }
    anims.push((W, f) => {
      const C = W.city || {};
      towerLights.forEach((l, i) => { l.material = (Math.floor(f / 20) + i) % 2 ? M.redOn : M.redOff; });
      bead.visible = C.bead != null && C.bead >= 0;
      if (bead.visible) { const u = clamp(C.bead) * (wirePts.length - 1), i = Math.min(wirePts.length - 2, Math.floor(u)), t = u - i; const a = wirePts[i], b = wirePts[i + 1]; bead.position.set(lerp(a[0], b[0], t) - SETX.city, lerp(a[1], b[1], t), lerp(a[2], b[2], t)); bead.scale.setScalar(1 + 0.15 * Math.sin(f * 0.8)); }
      birds.forEach((b, i) => { const a = f * 0.02 + i * 1.3; b.position.set(12 + Math.cos(a) * (10 + i), 12 + i * 1.2 + Math.sin(f * 0.05 + i), -14 + Math.sin(a) * 6); b.rotation.y = -a; b.children.forEach((w) => { w.rotation.z = w.userData.s * Math.sin(f * 0.5 + i) * 0.6; }); });
    });
  }

  // =====================================================================================
  // WORKSHOP: a back room at night where the crew makes and paints the fake balls. Bench along the back wall (z=-2.4).
  // =====================================================================================
  const workshop = mk('workshop');
  const wsBalls = []; let syringe = null, plunger = null, goldBox = null, moth = null, scaleNeedle = null, planSheet = null;
  {
    floorPlane(8, 7, texM(TX.planks('#8a5a34', 61), 4, 4), 0, 0, 0);
    tb(8, 3.4, 0.2, texM(TX.panel('#7a4a2a', 62), 3, 1.4), 0, 1.7, -2.9, 1);
    for (const s of [-1, 1]) tb(0.2, 3.4, 7, texM(TX.panel('#7a4a2a', 63), 3, 1.4), s * 4, 1.7, 0.6, 1);
    const ceil = floorPlane(8, 7, M.brownDark, 0, 3.4, 0); ceil.rotation.x = Math.PI / 2;
    // workbench
    tb(3.8, 0.1, 1.0, M.woodLight, 0, 0.92, -1.65, 0.8); for (const [a, b] of [[-1.8, -2.05], [1.8, -2.05], [-1.8, -1.25], [1.8, -1.25]]) box(0.1, 0.9, 0.1, M.brownDark, a, 0.45, b, workshop);
    box(3.7, 0.06, 0.9, M.wood, 0, 0.3, -1.65, workshop);
    for (let i = 0; i < 3; i++) can(-1.6 + i * 0.3, 0.33, -1.7, '#2f5fa8', 'LATEX', workshop, 1.1);
    // pegboard with tools
    const peg = group(0, 1.95, -2.78, workshop);
    tb(3.4, 1.4, 0.04, toon({ map: ctex(canvas(256, 128, (g) => { g.fillStyle = '#c9a77a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#6a4a2a'; for (let i = 0; i < 32; i++) for (let j = 0; j < 16; j++) { g.beginPath(); g.arc(4 + i * 8, 4 + j * 8, 1.6, 0, 6.3); g.fill(); } })) }), 0, 0, 0, 1, peg);
    box(0.06, 0.5, 0.04, M.brown, -1.3, 0.1, 0.05, peg); box(0.22, 0.1, 0.06, M.steel, -1.3, 0.38, 0.05, peg); // hammer
    box(0.6, 0.16, 0.02, M.steel, -0.6, 0.3, 0.05, peg); box(0.16, 0.1, 0.04, M.red, -0.95, 0.3, 0.05, peg); // saw
    const wr = box(0.05, 0.42, 0.03, M.chrome, 0.2, 0.0, 0.05, peg); wr.rotation.z = 0.3; const sc = box(0.04, 0.36, 0.03, M.yellow, 0.5, -0.05, 0.05, peg); sc.rotation.z = -0.2;
    for (let i = 0; i < 5; i++) box(0.035, 0.22, 0.03, [M.red, M.blue, M.yellow, M.green, M.orange][i], 0.85 + i * 0.1, -0.2, 0.05, peg);
    const coil = add(new THREE.TorusGeometry(0.16, 0.035, 6, 16), M.orange, 1.35, 0.25, 0.06, peg);
    sign(['NO SMOKING'], 0.7, 0.22, { bg: '#d0393a', fg: '#fff', frame: 0.02, px: 80 }, -0.1, 0.62, 0.04, peg);
    // egg trays with 30 home-made balls (three sets 0-9)
    for (let t = 0; t < 3; t++) { const tray = group(-1.0 + t * 0.7, 0.975, -1.5, workshop); box(0.62, 0.05, 0.28, M.cream, 0, 0, 0, tray);
      for (let d = 0; d < 10; d++) { const bx = -0.25 + (d % 5) * 0.125, bz = d < 5 ? -0.06 : 0.07; const b = sph(BALL_R, toon({ map: ballTex[d] }), bx, 0.07, bz, tray, {}, 14); b.userData = { d, t, home: [bx, 0.07, bz] }; wsBalls.push(b); } }
    // scale with a needle
    const scl = group(1.25, 0.97, -1.55, workshop); box(0.36, 0.1, 0.3, M.white, 0, 0.05, 0, scl); cyl(0.1, 0.1, 0.02, M.chrome, 0, 0.11, 0, 16, scl);
    const dial = cyl(0.11, 0.11, 0.03, M.white, 0, 0.12, 0.16, 16, scl); dial.rotation.x = Math.PI / 2 - 0.4; scaleNeedle = group(0, 0.12, 0.18, scl); scaleNeedle.rotation.x = -0.4; box(0.008, 0.09, 0.006, M.red, 0, 0.04, 0, scaleNeedle, { cast: false });
    // open paint can + brush
    const pc = group(0.62, 0.97, -1.75, workshop); cyl(0.13, 0.13, 0.22, M.chrome, 0, 0.11, 0, 16, pc); cyl(0.125, 0.125, 0.02, M.white, 0, 0.215, 0, 16, pc);
    sign(['WHITE LATEX'], 0.24, 0.1, { bg: '#2f5fa8', fg: '#fff', frame: 0, px: 60, border: false }, 0, 0.1, 0.132, pc);
    const brush = box(0.03, 0.03, 0.3, M.brown, 0.85, 1.0, -1.4, workshop); brush.rotation.y = 0.6;
    // the syringe (3D, animated) + gold "LUCKY" box for the 4s and 6s
    syringe = group(0, 1.25, -1.4, workshop);
    { const s = group(0, 0, 0, syringe); const barrel = cyl(0.03, 0.03, 0.28, M.glass, 0, 0.14, 0, 12, s); barrel.userData.ndSkip = true; cyl(0.026, 0.026, 0.16, M.white, 0, 0.08, 0, 12, s);
      for (const y of [0, 0.28]) { const r = add(new THREE.TorusGeometry(0.031, 0.008, 6, 12), M.steel, 0, y, 0, s); r.rotation.x = Math.PI / 2; }
      cyl(0.004, 0.004, 0.14, M.chrome, 0, -0.07, 0, 6, s); box(0.12, 0.012, 0.03, M.steel, 0, 0.28, 0, s);
      plunger = group(0, 0.3, 0, s); cyl(0.008, 0.008, 0.2, M.steel, 0, 0.1, 0, 6, plunger); cyl(0.035, 0.035, 0.012, M.steel, 0, 0.2, 0, 12, plunger); }
    goldBox = group(-1.65, 0.97, -1.35, workshop); box(0.4, 0.12, 0.3, M.gold, 0, 0.06, 0, goldBox); box(0.36, 0.02, 0.26, M.redDark, 0, 0.115, 0, goldBox, { cast: false });
    sign(['LUCKY'], 0.3, 0.08, { bg: '#8e2329', fg: '#ffd34a', frame: 0, px: 60, border: false }, 0, 0.06, 0.152, goldBox);
    // the plan
    planSheet = plane(0.9, 0.6, toon({ map: ctex(canvas(512, 340, (g) => { g.fillStyle = '#2f62a8'; g.fillRect(0, 0, 512, 340); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1; for (let i = 0; i < 512; i += 20) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 340); g.stroke(); } for (let j = 0; j < 340; j += 20) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(150, 180, 70, 0, 6.3); g.stroke(); g.strokeRect(120, 250, 60, 50); g.beginPath(); g.moveTo(150, 110); g.lineTo(150, 50); g.stroke();
      fitText(g, 'THE PLAN', 330, 50, 280, 56, { fill: '#fff' }); fitText(g, '4  &  6  ONLY', 340, 130, 260, 40, { fill: '#ffd34a' }); fitText(g, '= LIGHT', 340, 180, 240, 34, { fill: '#fff' }); fitText(g, 'ALL ELSE = PAINT', 340, 240, 280, 32, { fill: '#fff' });
      g.strokeStyle = '#ffd34a'; g.lineWidth = 5; g.beginPath(); g.arc(340, 130, 110, 0.2, 2.8); g.stroke(); fitText(g, '4', 130, 170, 40, 40, { fill: '#ffd34a' }); fitText(g, '6', 172, 196, 40, 40, { fill: '#ffd34a' }); })) }), -0.5, 0.976, -1.35, workshop, { cast: false });
    planSheet.rotation.x = -Math.PI / 2; planSheet.rotation.z = 0.08;
    hangLamp(0, 3.4, -1.5, workshop, M.green, 1.3);
    windowNight(1.4, 1.2, -3.88, 1.9, -0.6, workshop, Math.PI / 2, { frame: M.white });
    shelfUnit(1.6, 2.2, 0.4, 3.75, 0, 0.2, workshop, -Math.PI / 2, 64, 'jars');
    poster(['APRIL', '1980'], 0.55, 0.7, 2.6, 2.1, -2.78, workshop, 0, { bg: '#f6f1e6', fills: ['#d0393a', '#2b1f1c'], after: (g, w, h) => { g.strokeStyle = '#d0393a'; g.lineWidth = 6; g.beginPath(); g.arc(w * 0.72, h * 0.8, 26, 0, 6.3); g.stroke(); } });
    clock(-2.5, 2.5, -2.78, workshop, 0.24);
    crate(-3.2, 0, -2.2, 0.7, workshop, 'BALLS'); crate(-3.25, 0.7, -2.25, 0.55, workshop); crate(3.0, 0, -2.1, 0.6, workshop);
    const radio = group(-1.85, 0.97, -1.85, workshop, 0.3); box(0.36, 0.22, 0.16, M.brown, 0, 0.11, 0, radio); cyl(0.06, 0.06, 0.02, M.cream, -0.08, 0.12, 0.08, 12, radio).rotation.x = Math.PI / 2;
    const bin = cyl(0.2, 0.17, 0.45, M.steel, 1.9, 0.225, -1.6, 12, workshop); for (let i = 0; i < 4; i++) sph(0.07, M.paper, 1.9 + (hash(i) - 0.5) * 0.2, 0.47 + hash(i + 1) * 0.06, -1.6 + (hash(i + 2) - 0.5) * 0.2, workshop, {}, 6);
    chair(2.6, 0, -0.4, 2.8, workshop);
    moth = group(0, 0, 0, workshop); for (const s of [-1, 1]) { const w = box(0.06, 0.004, 0.04, M.cream, s * 0.03, 0, 0, moth, { cast: false }); w.userData.s = s; }
    anims.push((W, f) => {
      const S = W.workshop || {};
      moth.position.set(Math.cos(f * 0.21) * 0.35, 1.85 + Math.sin(f * 0.33) * 0.12, -1.5 + Math.sin(f * 0.21) * 0.35); moth.rotation.y = -f * 0.21; moth.children.forEach((w) => { w.rotation.z = w.userData.s * Math.sin(f * 2.2) * 0.9; });
      // syringe: travels to ball S.target and injects (S.inj 0..1 per cycle)
      const tgt = wsBalls[S.target ?? 0]; const wp = new THREE.Vector3(); tgt.getWorldPosition(wp); wp.x -= SETX.workshop;
      const inj = S.inj ?? 0; const down = Math.sin(clamp(inj) * Math.PI);
      syringe.visible = S.syringe !== false;
      syringe.position.set(lerp(syringe.position.x, wp.x, 1), wp.y + 0.2 - down * 0.12, wp.z); syringe.rotation.set(0, 0, 0.0);
      if (S.syringeHold) { syringe.position.set(...S.syringeHold); syringe.rotation.set(0, 0, S.syringeTilt || 0); }
      plunger.position.y = 0.3 - clamp(inj * 1.4 - 0.2) * 0.14;
      wsBalls.forEach((b) => { const u = b.userData; const p = u.home; b.position.set(p[0], p[1], p[2]); b.rotation.set(0, 0, 0);
        const painted = (S.painted || 0) > (u.t * 10 + u.d) && u.d !== 4 && u.d !== 6;
        b.material.color.set(painted ? '#efece4' : '#ffffff');
        if ((u.d === 4 || u.d === 6) && S.lucky > 0) { const t = smooth(S.lucky); const gp = new THREE.Vector3(-1.65 + (u.d === 4 ? -0.08 : 0.08) + (u.t - 1) * 0.11, 1.12, -1.35); const tp = new THREE.Vector3(...p); const tray = b.parent;
          const lp = tray.worldToLocal(gp.clone().add(new THREE.Vector3(SETX.workshop, 0, 0))); b.position.set(lerp(p[0], lp.x, t), lerp(p[1], lp.y, t) + Math.sin(t * Math.PI) * 0.35, lerp(p[2], lp.z, t)); }
      });
      scaleNeedle.rotation.z = -0.3 - 0.9 * (S.weigh ?? 0) + Math.sin(f * 0.7) * 0.03 * (S.weigh ?? 0);
    });
  }

  // =====================================================================================
  // POPCORN: a boardwalk popcorn stand in daylight. Counter faces +z, the sea behind (z<-8).
  // =====================================================================================
  const popcorn = mk('popcorn');
  const pops = [], kernels = []; let bowl = null, wheel = null; const gulls = [];
  {
    floorPlane(60, 30, texM(TX.planks('#c9a06a', 71), 20, 10), 0, 0, 4);
    const sea = floorPlane(400, 200, toon({ color: '#3f8fd0' }), 0, -1.2, -110);
    floorPlane(400, 4, toon({ color: '#f0d9a0' }), 0, -0.6, -11);
    for (let x = -28; x <= 28; x += 2) { cyl(0.05, 0.05, 1.0, M.white, x, 0.5, -9, 6, popcorn); } box(58, 0.08, 0.12, M.white, 0, 1.0, -9, popcorn); box(58, 0.06, 0.1, M.white, 0, 0.55, -9, popcorn);
    // stand
    const st = group(0, 0, -1.2, popcorn);
    tb(2.8, 1.05, 1.1, texM(TX.stripes('#d8343a', '#f6f1e6', 10), 2, 1), 0, 0.525, 0, 1, st); box(3.0, 0.08, 1.3, M.gold, 0, 1.08, 0, st);
    sign(['HOT POPCORN', '5¢'], 1.9, 0.62, { bg: '#f2c94c', fills: ['#d8343a', '#1f2e55'], frame: 0.05, frameMat: M.redDark, px: 110 }, 0, 0.6, 0.57, st);
    for (const s of [-1, 1]) cyl(0.05, 0.05, 2.6, M.white, s * 1.35, 1.3 + 1.3, -0.4, 8, st);
    for (let i = 0; i < 8; i++) { const a = box(0.4, 0.05, 1.5, i % 2 ? M.red : M.white, -1.4 + i * 0.4, 2.75, -0.2, st); a.rotation.x = 0.28; }
    for (let i = 0; i < 8; i++) { const v = add(new THREE.ConeGeometry(0.2, 0.25, 3), i % 2 ? M.red : M.white, -1.4 + i * 0.4, 2.42, 0.55, st); v.rotation.x = Math.PI; }
    // glass popcorn machine on the counter
    const pm = group(-0.85, 1.12, -0.15, st); box(0.8, 0.06, 0.6, M.red, 0, 0.03, 0, pm); box(0.8, 0.06, 0.6, M.red, 0, 0.9, 0, pm);
    for (const [a, b] of [[-0.38, -0.28], [0.38, -0.28], [-0.38, 0.28], [0.38, 0.28]]) box(0.04, 0.85, 0.04, M.red, a, 0.47, b, pm);
    const pg = plane(0.76, 0.82, M.glass, 0, 0.47, 0.29, pm, { cast: false }); pg.userData.ndSkip = true;
    for (let i = 0; i < 40; i++) { const p = sph(0.035, M.cream, (hash(i) - 0.5) * 0.7, 0.08 + hash(i + 1) * 0.25, (hash(i + 2) - 0.5) * 0.5, pm, {}, 5); }
    const kettle = cyl(0.14, 0.1, 0.14, M.steel, 0, 0.72, 0, 12, pm);
    // the big bowl (front of the counter) with fluffy pops and heavy kernels
    bowl = group(0.45, 1.12, 0.1, st);
    const bw = add(new THREE.SphereGeometry(0.48, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.red, 0, 0.42, 0, bowl); bw.material = toon({ color: '#d8343a', side: THREE.DoubleSide });
    const rim = add(new THREE.TorusGeometry(0.48, 0.03, 6, 28), M.white, 0, 0.42, 0, bowl); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const k = add(new THREE.SphereGeometry(0.03, 7, 5), toon({ color: '#c98a2a' }), 0, 0, 0, bowl); k.scale.set(1, 1.3, 1); k.userData.i = i; kernels.push(k); }
    for (let i = 0; i < 26; i++) { const p = add(new THREE.IcosahedronGeometry(0.06, 0), M.cream, 0, 0, 0, bowl); const p2 = add(new THREE.IcosahedronGeometry(0.045, 0), toon({ color: '#fff7dc' }), 0.04, 0.03, 0, p); p.userData.i = i; pops.push(p); }
    // boardwalk life: flags, ferris wheel, other stalls, balloons
    for (let x = -12; x <= 12; x += 0.8) { const fl = add(new THREE.ConeGeometry(0.16, 0.3, 3), [M.red, M.yellow, M.blue, M.green][Math.round((x + 12) / 0.8) % 4], x, 3.8 - Math.cos(x * 0.25) * 0.4, -4, popcorn, { cast: false }); fl.rotation.x = Math.PI; }
    box(24, 0.02, 0.02, M.black, 0, 3.6, -4, popcorn, { cast: false });
    wheel = group(9, 7.5, -16, popcorn);
    for (let k = 0; k < 12; k++) { const sp = box(0.12, 12, 0.12, M.white, 0, 0, 0, wheel); sp.rotation.z = k * Math.PI / 12; }
    const wr = add(new THREE.TorusGeometry(6, 0.14, 6, 40), M.white, 0, 0, 0, wheel); const cars = [];
    for (let k = 0; k < 10; k++) { const c = group(0, 0, 0, wheel); box(0.8, 0.6, 0.6, [M.red, M.yellow, M.blue, M.teal, M.pink][k % 5], 0, -0.4, 0, c); cars.push(c); }
    for (const s of [-1, 1]) { const l = box(0.25, 9, 0.25, M.white, s * 2.4, -3.8, 0, wheel); l.rotation.z = s * 0.25; l.parent.remove(l); popcorn.add(l); l.position.set(9 + s * 1.7, 3.6, -16); }
    for (let i = 0; i < 3; i++) { const g = group(-7 + i * 3.2, 0, -5 - i * 0.5, popcorn); tb(2.4, 1.0, 1.0, texM(TX.stripes(['#2f5fa8', '#3f8f4f', '#7a4f9a'][i], '#f6f1e6', 8), 2, 1), 0, 0.5, 0, 1, g); for (let k = 0; k < 6; k++) { const a = box(0.42, 0.05, 1.2, k % 2 ? toon({ color: ['#2f5fa8', '#3f8f4f', '#7a4f9a'][i] }) : M.white, -1.05 + k * 0.42, 2.3, 0, g); a.rotation.x = 0.3; } for (const s of [-1, 1]) cyl(0.04, 0.04, 2.3, M.white, s * 1.15, 1.15, 0.4, 6, g); sign([['RING TOSS', 'LEMONADE', 'TAFFY'][i]], 1.8, 0.4, { bg: '#f6f1e6', fg: '#d0393a', frame: 0.03, px: 100 }, 0, 2.7, 0.4, g); }
    const balloons = group(2.4, 0, -0.6, popcorn); for (let i = 0; i < 5; i++) { const b = sph(0.18, [M.red, M.yellow, M.blue, M.green, M.pink][i], (i - 2) * 0.16, 2.6 + hash(i) * 0.4, (hash(i + 2) - 0.5) * 0.2, balloons, {}, 10); b.scale.y = 1.2; cyl(0.004, 0.004, 1.5, M.black, (i - 2) * 0.08, 1.8, 0, 3, balloons, { cast: false }); }
    for (let i = 0; i < 4; i++) cloudGroup(-30 + i * 20, 14 + hash(i) * 5, -60, 2.2);
    for (let i = 0; i < 4; i++) { const g = group(0, 0, 0, popcorn); for (const s of [-1, 1]) { const w = box(0.45, 0.02, 0.12, M.white, s * 0.22, 0, 0, g, { cast: false }); w.userData.s = s; } gulls.push(g); }
    plant(-2.2, 0, -0.4, popcorn, 1.3);
    barrel(1.9, 0, -1.6, popcorn);
    anims.push((W, f) => {
      const S = W.popcorn || {};
      wheel.rotation.z = f * 0.006; wheel.children.forEach((c) => { if (c.type === 'Group') {} });
      cars.forEach((c, k) => { const a = k * Math.PI * 2 / 10; c.position.set(Math.cos(a) * 6, Math.sin(a) * 6, 0.4); c.rotation.z = -wheel.rotation.z; });
      gulls.forEach((g, i) => { const a = f * 0.015 + i * 1.6; g.position.set(Math.cos(a) * (8 + i * 2), 6 + i + Math.sin(f * 0.04 + i) * 0.5, -10 + Math.sin(a) * 4); g.rotation.y = -a; g.children.forEach((w) => { w.rotation.z = w.userData.s * Math.sin(f * 0.35 + i) * 0.5; }); });
      const sh = S.shake || 0; bowl.position.x = 0.45 + Math.sin(f * 1.6) * 0.05 * sh; bowl.rotation.z = Math.sin(f * 1.6 + 1) * 0.12 * sh; bowl.position.y = 1.12 + Math.abs(Math.sin(f * 1.6)) * 0.04 * sh;
      const jump = S.jump || 0;
      pops.forEach((p) => { const i = p.userData.i; const a = i * 2.4, r = 0.08 + (i % 4) * 0.07; const ph = (f * 0.09 + hash(i) * 6.28); const hop = jump * Math.max(0, Math.sin(ph)) * (0.35 + hash(i + 3) * 0.55);
        p.position.set(Math.cos(a) * r, 0.24 + (i % 3) * 0.05 + hop, Math.sin(a) * r); p.rotation.set(f * 0.05 * jump + i, i * 1.3, f * 0.04 * jump); });
      kernels.forEach((k) => { const i = k.userData.i; const a = i * 2.1, r = 0.05 + (i % 3) * 0.06; k.position.set(Math.cos(a) * r, 0.03 + (i % 2) * 0.02 + Math.abs(Math.sin(f * 0.8 + i)) * 0.006 * sh, Math.sin(a) * r); k.rotation.set(i, i * 0.7, 0); });
      if (S.kernelsUp) pops.forEach((p) => { p.position.y += 0.3; });
    });
  }

  // =====================================================================================
  // ROAD: two-lane Pennsylvania road along -z, rolling hills. The white convertible drives from z=+40 to z=-300.
  // =====================================================================================
  const road = mk('road');
  let car = null; const wheels = [], roadTix = [];
  {
    floorPlane(600, 700, texM(TX.grassT(81), 120, 140), 0, -0.02, -150);
    floorPlane(7, 700, texM(TX.asphalt(82), 2, 200), 0, 0.0, -150);
    for (let z = 190; z > -500; z -= 6) box(0.14, 0.012, 2.6, M.yellow, 0, 0.012, z, road, { cast: false });
    for (const s of [-1, 1]) box(0.12, 0.012, 700, M.white, s * 3.3, 0.012, -150, road, { cast: false });
    // fences, poles, trees, hills, barn, cows
    for (let z = 120; z > -480; z -= 3) for (const s of [-1, 1]) { box(0.08, 0.9, 0.08, M.white, s * 6, 0.45, z, road); }
    for (const s of [-1, 1]) for (const y of [0.4, 0.8]) box(0.05, 0.06, 600, M.white, s * 6, y, -180, road, { cast: false });
    for (let z = 110; z > -480; z -= 14) pole(-7.5, 0, z, road, 7);
    for (let z = 110; z > -480; z -= 14) { const a = new THREE.Vector3(-7.5 + 0.65, 6.62, z), b = new THREE.Vector3(-7.5 + 0.65, 6.62, z - 14); const m = a.clone().lerp(b, 0.5); m.y -= 0.5; add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 8, 0.02, 4, false), M.black, 0, 0, 0, road, { cast: false }); }
    for (let i = 0; i < 70; i++) { const s = hash(i) > 0.5 ? 1 : -1; tree(s * (10 + hash(i + 1) * 40), 0, 100 - i * 8.5, road, 1.2 + hash(i + 2) * 0.8, i % 4 === 0 ? 1 : 0); }
    for (let i = 0; i < 16; i++) { const h = sph(40 + hash(i) * 30, i % 2 ? toon({ color: '#7fb05a' }) : toon({ color: '#6a9a4a' }), (hash(i + 3) > 0.5 ? 1 : -1) * (80 + hash(i + 4) * 80), -22, 80 - i * 40, road, { cast: false }, 20); h.scale.y = 0.5; }
    const barn = group(22, 0, -60, road, -0.6); tb(8, 5, 6, M.red, 0, 2.5, 0, 1, barn); const rf = add(new THREE.ConeGeometry(6, 2.6, 4), M.dark, 0, 6.3, 0, barn); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.75); box(2.4, 3, 0.1, M.white, 0, 1.5, 3.02, barn); cyl(1.4, 1.4, 9, M.steel, 5.5, 4.5, 0, 14, barn); sph(1.4, M.steel, 5.5, 9, 0, barn, {}, 14);
    for (let i = 0; i < 4; i++) { const c = group(14 + i * 3, 0, -40 - i * 4, road, i); box(1.2, 0.6, 0.5, M.white, 0, 0.8, 0, c); for (const [a, b] of [[-0.4, -0.18], [0.4, -0.18], [-0.4, 0.18], [0.4, 0.18]]) box(0.1, 0.5, 0.1, M.white, a, 0.25, b, c); box(0.35, 0.3, 0.3, M.white, 0.7, 1.0, 0, c); for (let k = 0; k < 3; k++) box(0.3, 0.25, 0.52, M.black, -0.3 + k * 0.32, 0.85 + (k % 2) * 0.1, 0, c); }
    sign(['PLAY THE', 'DAILY NUMBER!'], 7, 3.2, { bg: '#f2c94c', fills: ['#1f2e55', '#d0393a'], frame: 0.15, frameMat: M.white, px: 120 }, 11, 5.2, -20, road, -0.5);
    for (const s of [-1, 1]) box(0.25, 5, 0.25, M.white, 11 + s * 2.6, 2.5, -19.6, road);
    const gs = sign(['PHILADELPHIA  290', 'HARRISBURG  120'], 3.4, 1.4, { bg: '#2f7a4a', fg: '#ffffff', frame: 0.06, frameMat: M.white, px: 90, borderCol: '#fff' }, 4.8, 3.6, -70, road, -0.15);
    for (const s of [-1, 1]) box(0.1, 3.6, 0.1, M.steel, 4.8 + s * 1.4, 1.8, -70.1, road);
    sign(['PENNSYLVANIA', 'TURNPIKE'], 2.6, 1.0, { bg: '#1f2e55', fills: ['#ffd34a', '#ffffff'], frame: 0.05, frameMat: M.white, px: 90 }, -4.6, 3.2, -130, road, 0.15); box(0.1, 3, 0.1, M.steel, -4.6, 1.5, -130.1, road);
    sign(['LOTTERY TICKETS', 'NEXT EXIT'], 5.6, 2.4, { bg: '#d0393a', fills: ['#fff3c0', '#ffffff'], frame: 0.12, frameMat: M.white, px: 100 }, -12, 4.8, -175, road, 0.5);
    for (let i = 0; i < 6; i++) cloudGroup(-60 + i * 30, 26 + hash(i) * 8, -300, 3.5);
    // the white convertible (fins, chrome, red seats). origin at road level, facing -z.
    car = group(1.6, 0, 0, road);
    { const body = group(0, 0, 0, car);
      tb(1.9, 0.55, 5.2, M.car, 0, 0.62, 0, 1, body); box(1.92, 0.12, 5.25, M.chrome, 0, 0.42, 0, body);
      box(1.7, 0.08, 1.4, M.car, 0, 0.94, -1.6, body); box(1.6, 0.06, 1.4, M.car, 0, 0.94, 1.7, body);
      for (const s of [-1, 1]) { const fin = box(0.08, 0.3, 1.2, M.car, s * 0.88, 1.02, 2.0, body); fin.rotation.x = -0.2; sph(0.07, M.redOn, s * 0.75, 0.7, 2.62, body, { cast: false }, 8); sph(0.09, M.bulbOn, s * 0.7, 0.7, -2.62, body, { cast: false }, 8); }
      box(1.96, 0.18, 0.16, M.chrome, 0, 0.45, -2.66, body); box(1.96, 0.18, 0.16, M.chrome, 0, 0.45, 2.66, body); box(1.1, 0.22, 0.05, M.chrome, 0, 0.62, -2.62, body);
      const ws = box(1.6, 0.45, 0.04, M.glass, 0, 1.12, -0.85, body, { cast: false }); ws.rotation.x = -0.4; ws.userData.ndSkip = true; box(1.64, 0.04, 0.05, M.chrome, 0, 1.33, -0.75, body);
      box(1.6, 0.5, 0.35, M.red, 0, 0.98, 0.2, body); box(1.6, 0.5, 0.35, M.red, 0, 0.98, 1.2, body); box(1.6, 0.2, 2.0, M.redDark, 0, 0.8, 0.7, body);
      const sw = add(new THREE.TorusGeometry(0.16, 0.025, 6, 16), M.black, -0.42, 1.08, -0.45, body); sw.rotation.x = 0.9;
      for (const [a, b] of [[-0.92, -1.7], [0.92, -1.7], [-0.92, 1.6], [0.92, 1.6]]) { const w = group(a, 0.36, b, car); const t = cyl(0.36, 0.36, 0.26, M.tire, 0, 0, 0, 16, w); t.rotation.z = Math.PI / 2; const h = cyl(0.2, 0.2, 0.28, M.chrome, 0, 0, 0, 12, w); h.rotation.z = Math.PI / 2; wheels.push(w); } }
    const tixMat = toon({ map: ctex(canvas(128, 64, (g) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#d0393a'; g.fillRect(0, 0, 128, 12); fitText(g, ['446', '646', '664', '666', '464', '644'][0], 64, 40, 100, 30, { fill: '#2b1f1c' }); })), side: THREE.DoubleSide });
    for (let i = 0; i < 24; i++) { const t = add(new THREE.BoxGeometry(0.22, 0.004, 0.11), tixMat, 0, -20, 0, road, { cast: false }); roadTix.push(t); }
    anims.push((W, f) => {
      const S = W.road || {}; const z = S.carZ ?? 0; car.position.set(1.6, 0.03 * Math.abs(Math.sin(f * 0.9)), z);
      wheels.forEach((w) => { w.rotation.x = -f * 0.9; });
      roadTix.forEach((t, i) => { if (!S.tix) { t.visible = false; return; } const age = ((f * 0.05 + hash(i) * 3) % 3); t.visible = true; t.position.set(1.6 + (hash(i + 1) - 0.5) * 1.2 + Math.sin(age * 3 + i) * 0.4, 1.3 + age * 1.0 - age * age * 0.18, z + 1.5 + age * 6); t.rotation.set(age * 4 + i, age * 3, age * 5); });
    });
  }

  // =====================================================================================
  // STORE: corner store counter with the lottery terminal. Clerk behind the counter (z<-0.6), customers at z>0.4.
  // =====================================================================================
  const store = mk('store');
  const ticketStrip = []; let termScreen = null;
  {
    floorPlane(9, 8, texM(TX.tile('#e9e2cf', 91), 6, 5), 0, 0, 0);
    tb(9, 3.3, 0.2, texM(TX.wallpaper('#e8c87a', '#d4ae5a', 92), 3, 1.2), 0, 1.65, -3.1, 1);
    for (const s of [-1, 1]) tb(0.2, 3.3, 8, texM(TX.wallpaper('#e8c87a', '#d4ae5a', 93), 3, 1.2), s * 4.5, 1.65, 0, 1);
    const ceil = floorPlane(9, 8, M.cream, 0, 3.3, 0); ceil.rotation.x = Math.PI / 2;
    for (const x of [-2, 0, 2]) { box(1.6, 0.06, 0.24, M.white, x, 3.24, -0.5, store, { cast: false }); box(1.5, 0.05, 0.14, glow('#f4fbff'), x, 3.2, -0.5, store, { cast: false }); }
    // counter with a glass candy case
    tb(3.6, 1.0, 0.7, M.woodDark, 0, 0.5, -0.9, 1); box(3.7, 0.06, 0.8, M.cream, 0, 1.03, -0.9, store);
    const cc = box(1.6, 0.6, 0.04, M.glassDark, -0.9, 0.55, -0.53, store, { cast: false }); cc.userData.ndSkip = true;
    for (let i = 0; i < 18; i++) box(0.14, 0.08, 0.1, toon({ color: ['#d0393a', '#2f5fa8', '#f2c94c', '#3f8f4f', '#ef8a2a', '#e77fa0'][i % 6] }), -1.55 + (i % 9) * 0.15, 0.36 + Math.floor(i / 9) * 0.2, -0.7, store);
    // the lottery terminal
    const term = group(0.75, 1.06, -0.95, store, -0.15);
    box(0.62, 0.32, 0.5, M.navy, 0, 0.16, 0, term); const scr = box(0.42, 0.26, 0.24, M.dark, 0, 0.47, -0.08, term); scr.rotation.x = -0.3;
    termScreen = plane(0.36, 0.2, new THREE.MeshBasicMaterial({ fog: false, map: ctex(signTex(['DAILY NUMBER', 'PRINTING...'], { bg: '#103020', fills: ['#7dff9a', '#7dff9a'], border: false })) }), 0, 0.48, 0.05, term, { cast: false }); termScreen.rotation.x = -0.3;
    box(0.4, 0.04, 0.06, M.black, 0, 0.12, 0.26, term, { cast: false }); sign('PA LOTTERY', 0.4, 0.08, { bg: '#d0393a', fg: '#fff', frame: 0, px: 60, border: false }, 0, 0.22, 0.252, term);
    const tixTex = ['446', '464', '644', '646', '664', '666', '444', '466'].map((n) => toon({ side: THREE.DoubleSide, map: ctex(canvas(128, 64, (g) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#d0393a'; g.fillRect(0, 0, 128, 12); fitText(g, n, 64, 40, 100, 32, { fill: '#2b1f1c' }); })) }));
    for (let i = 0; i < 40; i++) { const t = add(new THREE.BoxGeometry(0.2, 0.004, 0.1), tixTex[i % 8], 0, -20, 0, store, { cast: false }); ticketStrip.push(t); }
    // register, gum rack, cigarette wall, shelves, cooler, signs
    const reg = group(-1.1, 1.06, -1.0, store, 0.2); box(0.45, 0.25, 0.4, M.chrome, 0, 0.12, 0, reg); const rt = box(0.4, 0.2, 0.2, M.chrome, 0, 0.35, -0.08, reg); rt.rotation.x = -0.5; box(0.2, 0.08, 0.02, glow('#7dff9a'), 0, 0.4, 0.02, reg, { cast: false });
    const cig = group(0, 1.4, -2.95, store); box(3.2, 1.3, 0.25, M.woodDark, 0, 0.65, 0, cig);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) box(0.2, 0.18, 0.08, toon({ color: ['#d0393a', '#f6f1e6', '#2f5fa8', '#f2c94c', '#3f8f4f'][(i + j) % 5] }), -1.43 + i * 0.26, 0.15 + j * 0.24, 0.13, cig);
    shelfUnit(1.8, 2.2, 0.45, -4.2, 0, -1.2, store, Math.PI / 2, 94); shelfUnit(1.8, 2.2, 0.45, 4.2, 0, -1.4, store, -Math.PI / 2, 95);
    const cool = group(3.2, 0, -2.6, store); box(1.2, 2.2, 0.7, M.white, 0, 1.1, 0, cool); box(1.0, 1.7, 0.04, glow('#d9f4ff'), 0, 1.2, 0.36, cool, { cast: false });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) cyl(0.04, 0.04, 0.22, toon({ color: ['#d0393a', '#3f8f4f', '#ef8a2a'][(r + k) % 3] }), -0.4 + k * 0.16, 0.55 + r * 0.4, 0.32, 8, cool);
    sign(['PLAY THE', 'DAILY NUMBER'], 2.0, 0.8, { bg: '#d0393a', fills: ['#fff3c0', '#ffffff'], lit: true, frame: 0.05, frameMat: M.gold, px: 110 }, 0, 2.75, -2.95, store);
    sign(['PICK ANY 3', '0 1 2 3 4 5 6 7 8 9'], 1.8, 0.7, { bg: '#f6f1e6', fills: ['#1f2e55', '#d0393a'], frame: 0.04, frameMat: M.navy, px: 90 }, -2.6, 2.3, -2.98, store);
    sign(['NO CREDIT'], 0.9, 0.3, { bg: '#fff', fg: '#d0393a', frame: 0.02, px: 80 }, 2.0, 2.35, -2.98, store);
    clock(-3.6, 2.6, -2.98, store, 0.26);
    sign('OPEN', 0.8, 0.3, { bg: '#2a1830', fg: '#ff5a5a', lit: true, frame: 0.02, px: 110 }, -3.0, 1.9, 3.85, store, Math.PI);
    for (let i = 0; i < 3; i++) can(-1.55 + i * 0.12, 1.06, -0.75, ['#d0393a', '#3f8f4f', '#ef8a2a'][i], 'POP', store, 0.6);
    const gum = group(-0.2, 1.06, -0.72, store); box(0.4, 0.22, 0.16, M.red, 0, 0.11, 0, gum); for (let i = 0; i < 6; i++) box(0.05, 0.08, 0.02, toon({ color: ['#f2c94c', '#3f8f4f', '#e77fa0'][i % 3] }), -0.15 + i * 0.06, 0.16, 0.09, gum);
    plant(-3.8, 0, 2.6, store, 1.2);
    anims.push((W, f) => {
      const S = W.store || {}; const n = Math.floor(S.print || 0); const tp = new THREE.Vector3(0.75 + 0.04, 1.2, -0.68);
      ticketStrip.forEach((t, i) => { if (i >= n) { t.visible = false; return; } t.visible = true; const age = (S.print - i);
        if (age < 1) { t.position.set(tp.x, tp.y - 0.02, tp.z + age * 0.12); t.rotation.set(-0.2, 0, 0); }
        else { const k = Math.min(1, (age - 1) * 2); t.position.set(tp.x - 0.15 + (hash(i) - 0.5) * 0.3, 1.068 + (i % 12) * 0.004, tp.z + 0.12 + k * 0.1 + (hash(i + 3) - 0.5) * 0.12); t.rotation.set(0, hash(i) * 3, 0); } });
    });
  }

  // =====================================================================================
  // BOOKIE: smoky back room. Chalkboard on the back wall (z=-2.9), card table in the middle.
  // =====================================================================================
  const bookie = mk('bookie');
  let chalkMat = null, fanB = null; const smoke = []; let chalkKey = '';
  const chalkCanvas = document.createElement('canvas'); chalkCanvas.width = 1024; chalkCanvas.height = 512;
  const drawChalk = (n, hi) => { const g = chalkCanvas.getContext('2d'); const bg = TX.chalk(101); g.drawImage(bg, 0, 0, 1024, 512);
    fitText(g, "TODAY'S ACTION", 512, 50, 600, 50, { fill: 'rgba(255,255,255,0.9)' }); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 82); g.lineTo(724, 82); g.stroke();
    const bets = ['446', '666', '644', '466', '664', '646', '464', '666', '444', '646', '466', '666', '644', '664', '446', '666', '464', '646'];
    for (let i = 0; i < Math.min(n, bets.length); i++) { const col = Math.floor(i / 6), row = i % 6; const x = 190 + col * 320, y = 130 + row * 62;
      g.font = FONT(46); g.textAlign = 'left'; g.textBaseline = 'middle'; let cx = x;
      for (const ch of bets[i]) { g.fillStyle = hi ? (ch === '4' ? '#ffb43a' : '#ff7ad0') : 'rgba(255,255,255,0.88)'; g.fillText(ch, cx, y); cx += 34; }
      g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = FONT(30); g.fillText('$' + (50 + ((i * 37) % 9) * 25), x + 130, y + 2); }
    if (hi) { g.strokeStyle = '#ffd34a'; g.lineWidth = 6; g.beginPath(); g.ellipse(512, 300, 470, 210, 0, 0, 6.3); g.stroke(); fitText(g, 'ONLY 4s & 6s ?!', 512, 478, 600, 44, { fill: '#ffd34a' }); }
    chalkMat.map.needsUpdate = true; };
  {
    floorPlane(8, 7, texM(TX.planks('#6a4a32', 102), 4, 4), 0, 0, 0);
    tb(8, 3.3, 0.2, texM(TX.brick('#7a4a3a', '#a89a88', 103), 3, 1.3), 0, 1.65, -3.1, 1);
    for (const s of [-1, 1]) tb(0.2, 3.3, 7, texM(TX.wallpaper('#3f5a4a', '#4f6a5a', 104), 3, 1.3), s * 4, 1.65, 0.4, 1);
    const ceil = floorPlane(8, 7, M.brownDark, 0, 3.3, 0); ceil.rotation.x = Math.PI / 2;
    chalkMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: ctex(chalkCanvas) });
    const cb = group(-0.4, 1.75, -2.98, bookie); box(3.6, 1.9, 0.08, M.wood, 0, 0, 0, cb); plane(3.4, 1.7, chalkMat, 0, 0, 0.045, cb, { cast: false }); box(3.5, 0.06, 0.12, M.wood, 0, -0.95, 0.08, cb);
    for (let i = 0; i < 3; i++) box(0.06, 0.02, 0.02, M.white, -1 + i * 0.12, -0.91, 0.1, cb, { cast: false });
    drawChalk(0, false);
    table(1.6, 1.1, 0.78, 0.6, 0, -0.6, bookie, texM(TX.felt(105), 1, 1));
    for (const [x, z] of [[0.3, -0.7], [0.9, -0.45]]) cashStack(x, 0.81, z, bookie, 5);
    for (let i = 0; i < 10; i++) { const c = cyl(0.025, 0.025, 0.012, [M.red, M.blue, M.white][i % 3], 0.65 + (i % 3) * 0.05, 0.82 + Math.floor(i / 3) * 0.013, -0.85, 10, bookie); }
    for (const [x, z, c] of [[1.15, -0.85, M.black], [0.15, -0.35, M.red]]) rotaryPhone(x, 0.81, z, bookie, c, 0.4);
    const tray = cyl(0.09, 0.07, 0.03, M.steel, 1.2, 0.82, -0.3, 12, bookie); const cigar = box(0.12, 0.022, 0.022, M.brown, 1.22, 0.85, -0.3, bookie); sph(0.014, M.redOn, 1.28, 0.85, -0.3, bookie, { cast: false }, 6);
    chair(0.6, 0, 0.15, Math.PI, bookie); chair(-0.4, 0, -0.5, Math.PI / 2, bookie);
    hangLamp(0.6, 3.3, -0.6, bookie, M.green, 1.2);
    fanB = group(-1.8, 3.2, 0.6, bookie); for (let k = 0; k < 4; k++) { const arm = group(0, 0, 0, fanB, k * Math.PI / 2); box(0.7, 0.02, 0.14, M.woodDark, 0.4, 0, 0, arm, { cast: false }); } cyl(0.08, 0.08, 0.12, M.chrome, 0, 0.0, 0, 10, fanB);
    const fc = group(3.3, 0, -2.4, bookie); box(0.6, 1.4, 0.6, M.steel, 0, 0.7, 0, fc); for (let k = 0; k < 3; k++) box(0.5, 0.36, 0.02, M.chrome, 0, 0.25 + k * 0.45, 0.31, fc);
    const safe = group(-3.3, 0, -2.4, bookie); box(0.8, 0.9, 0.7, M.dark, 0, 0.45, 0, safe); cyl(0.12, 0.12, 0.04, M.chrome, 0.1, 0.5, 0.36, 16, safe).rotation.x = Math.PI / 2;
    const blinds = group(3.88, 1.9, 0.2, bookie, -Math.PI / 2); windowNight(1.3, 1.2, 0, 0, 0, blinds, 0, { moon: false, top: '#ffcc7a', bot: '#ff9f5a' }); for (let k = 0; k < 9; k++) box(1.32, 0.05, 0.02, M.cream, 0, -0.55 + k * 0.135, 0.08, blinds, { cast: false });
    sign(['NO CREDIT', 'NO CRYING'], 1.0, 0.5, { bg: '#f6f1e6', fills: ['#d0393a', '#1f2e55'], frame: 0.03, px: 90 }, 2.2, 2.3, -2.98, bookie);
    poster(['PIMLICO', 'RACES'], 0.6, 0.8, -3.88, 2.0, -0.8, bookie, Math.PI / 2, { bg: '#2f7a4a', fills: ['#fff', '#ffd34a'] });
    const radio = group(3.3, 1.4, -2.4, bookie); box(0.5, 0.3, 0.3, M.brown, 0, 0.15, 0, radio);
    for (let i = 0; i < 10; i++) { const s = sph(0.05, new THREE.MeshBasicMaterial({ color: '#e8e4dc', transparent: true, opacity: 0.55, depthWrite: false }), 0, -10, 0, bookie, { cast: false }, 8); s.userData.ndSkip = true; smoke.push(s); }
    anims.push((W, f) => {
      const S = W.bookie || {}; fanB.rotation.y = f * 0.25;
      const key = (S.lines ?? 0) + '|' + (S.hi ? 1 : 0); if (key !== chalkKey) { chalkKey = key; drawChalk(S.lines ?? 0, !!S.hi); }
      smoke.forEach((s, i) => { const t = ((f * 0.012 + i / smoke.length) % 1); s.position.set(1.28 + Math.sin(t * 6 + i) * 0.12 * t, 0.9 + t * 1.3, -0.3 + Math.cos(t * 5 + i) * 0.1 * t); s.scale.setScalar(0.4 + t * 1.4); s.material.opacity = 0.55 * (1 - t); s.visible = t < 0.92; });
    });
  }

  // =====================================================================================
  // BAR: bar counter along x (bartender behind at z<-1), pay phone on the right wall next to the lottery terminal.
  // =====================================================================================
  const bar = mk('bar');
  let cord = null, receiverB = null; const barTix = [];
  {
    floorPlane(10, 8, texM(TX.checker('#3a2a28', '#c9b89a'), 10, 8), 0, 0, 0);
    tb(10, 3.4, 0.2, texM(TX.panel('#5a3422', 111), 3, 1.3), 0, 1.7, -3.2, 1);
    for (const s of [-1, 1]) tb(0.2, 3.4, 8, texM(TX.wallpaper('#7a2a2a', '#8a3a3a', 112), 3, 1.3), s * 5, 1.7, 0, 1);
    const ceil = floorPlane(10, 8, M.brownDark, 0, 3.4, 0); ceil.rotation.x = Math.PI / 2;
    tb(6, 1.05, 0.7, M.woodDark, -0.8, 0.525, -1.2, 1); box(6.2, 0.07, 0.85, M.wood, -0.8, 1.08, -1.2, bar); box(6.0, 0.06, 0.06, M.gold, -0.8, 0.2, -0.82, bar);
    for (let i = 0; i < 5; i++) stool(-3.2 + i * 1.1, 0, -0.35, bar, M.red);
    // back bar: mirror + bottle shelves + neon
    const bb = group(-0.8, 0, -3.0, bar); box(5.6, 1.0, 0.5, M.woodDark, 0, 0.5, 0, bb); plane(4.6, 1.1, toon({ color: '#a8c4d8' }), 0, 1.75, -0.18, bb, { cast: false });
    for (let k = 0; k < 2; k++) { box(5.0, 0.04, 0.3, M.wood, 0, 1.25 + k * 0.6, 0, bb); for (let i = 0; i < 22; i++) { const c = toon({ color: ['#3f8f4f', '#8e2329', '#ef8a2a', '#c9a14a', '#2f5fa8', '#f4f1ea'][(i + k) % 6] }); cyl(0.045, 0.05, 0.28, c, -2.3 + i * 0.22, 1.42 + k * 0.6, 0, 8, bb); cyl(0.015, 0.02, 0.1, c, -2.3 + i * 0.22, 1.62 + k * 0.6, 0, 6, bb); } }
    sign(['COLD BEER'], 1.6, 0.45, { bg: '#16233a', fg: '#7dd8ff', stroke: '#e0f6ff', strokeW: 6, lit: true, frame: 0.03, frameMat: M.black, px: 130 }, -2.6, 2.8, -3.05, bar);
    sign(['GREEK NIGHT', 'EVERY FRIDAY'], 1.3, 0.6, { bg: '#2f5fa8', fills: ['#ffffff', '#ffd34a'], frame: 0.03, frameMat: M.white, px: 80 }, 1.4, 2.6, -3.05, bar);
    sign(['OPA!'], 0.7, 0.32, { bg: '#2a1830', fg: '#ff6ad5', lit: true, frame: 0.02, frameMat: M.black, px: 120 }, 0.1, 2.95, -3.05, bar);
    // TV on a bracket showing the draw
    const tv = group(-4.3, 2.5, -2.4, bar, 0.7); box(0.9, 0.7, 0.6, M.brown, 0, 0, 0, tv); const tvs = plane(0.7, 0.5, boardTex[6], 0, 0, 0.31, tv, { cast: false }); box(0.06, 0.5, 0.06, M.dark, 0, 0.55, -0.1, tv);
    // jukebox
    const jb = group(-4.3, 0, -0.8, bar, Math.PI / 2); box(1.0, 1.5, 0.6, M.purple, 0, 0.75, 0, jb); const arch = add(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 16, 1, false, -Math.PI / 2, Math.PI), M.purple, 0, 1.5, 0, jb); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2;
    const jbg = box(0.7, 0.5, 0.04, glow('#ffd34a'), 0, 1.1, 0.31, jb, { cast: false }); const jbg2 = box(0.8, 0.12, 0.04, glow('#ff6ad5'), 0, 0.6, 0.31, jb, { cast: false });
    // pay phone on the right wall + lottery terminal on the counter end
    const ph = group(4.88, 1.5, -1.0, bar, -Math.PI / 2); box(0.38, 0.6, 0.18, M.steel, 0, 0, 0, ph); box(0.24, 0.2, 0.02, M.chrome, 0, 0.12, 0.1, ph); sign('PHONE', 0.36, 0.12, { bg: '#2f5fa8', fg: '#fff', frame: 0, px: 70, border: false }, 0, 0.42, 0.0, ph);
    receiverB = group(0, 0, 0, bar); { const r = box(0.06, 0.24, 0.07, M.black, 0, 0, 0, receiverB); for (const y of [-0.13, 0.13]) box(0.1, 0.06, 0.09, M.black, 0, y, 0.02, receiverB); }
    cord = add(new THREE.BufferGeometry(), M.black, 0, 0, 0, bar, { cast: false });
    const term = group(2.0, 1.12, -1.25, bar, -0.4); box(0.55, 0.3, 0.45, M.navy, 0, 0.15, 0, term); const scr = box(0.38, 0.24, 0.2, M.dark, 0, 0.42, -0.06, term); scr.rotation.x = -0.3; box(0.34, 0.18, 0.02, glow('#7dff9a'), 0, 0.43, 0.05, term, { cast: false }).rotation.x = -0.3;
    const btTex = toon({ side: THREE.DoubleSide, map: ctex(canvas(128, 64, (g) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#d0393a'; g.fillRect(0, 0, 128, 12); fitText(g, '666', 64, 40, 100, 32, { fill: '#2b1f1c' }); })) });
    for (let i = 0; i < 16; i++) { const t = add(new THREE.BoxGeometry(0.18, 0.004, 0.09), btTex, 0, -20, 0, bar, { cast: false }); barTix.push(t); }
    sign(['PA LOTTERY', 'SOLD HERE'], 0.9, 0.4, { bg: '#f2c94c', fills: ['#d0393a', '#1f2e55'], frame: 0.03, px: 80 }, 3.6, 2.4, -3.05, bar);
    const dart = group(-2.0, 2.0, 3.9, bar, Math.PI); for (let k = 0; k < 4; k++) { const r = cyl(0.3 - k * 0.07, 0.3 - k * 0.07, 0.03 + k * 0.005, [M.black, M.red, M.white, M.green][k], 0, 0, 0, 20, dart); r.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 5; i++) { const m = cyl(0.05, 0.045, 0.14, M.glassDark, -3.0 + i * 1.0, 1.18, -1.2 + (hash(i) - 0.5) * 0.2, 10, bar); cyl(0.05, 0.05, 0.03, M.white, -3.0 + i * 1.0, 1.26, -1.2 + (hash(i) - 0.5) * 0.2, 10, bar); }
    const fanBar = group(0, 3.3, 0.8, bar); for (let k = 0; k < 4; k++) { const arm = group(0, 0, 0, fanBar, k * Math.PI / 2); box(0.8, 0.02, 0.15, M.woodDark, 0.45, 0, 0, arm, { cast: false }); }
    hangLamp(-2.0, 3.4, -1.2, bar, M.red, 0.9); hangLamp(0.4, 3.4, -1.2, bar, M.red, 0.9);
    const lineP = [[4.9, 1.75, -1.0], [4.9, 3.3, -1.0], [4.9, 3.3, 1.8], [4.9, 3.38, 3.9]];
    for (let i = 0; i < 3; i++) { const a = new THREE.Vector3(...lineP[i]), b = new THREE.Vector3(...lineP[i + 1]); const m = add(new THREE.CylinderGeometry(0.012, 0.012, a.distanceTo(b), 5), M.black, 0, 0, 0, bar, { cast: false }); m.position.copy(a.clone().lerp(b, 0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
    const barBead = sph(0.07, glow('#7dfcff'), 0, -9, 0, bar, { cast: false }, 10);
    anims.push((W, f) => {
      const S = W.bar || {}; fanBar.rotation.y = f * 0.2;
      barBead.visible = S.bead != null; if (barBead.visible) { const u = clamp(S.bead) * 3, i = Math.min(2, Math.floor(u)), t = u - i; const a = lineP[i], b = lineP[i + 1]; barBead.position.set(lerp(a[0], b[0], t) - 0.04, lerp(a[1], b[1], t), lerp(a[2], b[2], t)); barBead.scale.setScalar(1 + 0.2 * Math.sin(f)); } jbg.material.color.setHSL(((f * 0.004) % 1), 0.8, 0.65);
      const hp = new THREE.Vector3(...(S.receiver || [4.7, 1.45, -1.0])); receiverB.position.copy(hp); receiverB.rotation.set(S.recRot?.[0] || 0, S.recRot?.[1] || 0, S.recRot?.[2] || 0);
      const a = new THREE.Vector3(4.78, 1.32, -1.0), m = a.clone().lerp(hp, 0.5); m.y -= 0.3 + 0.05 * Math.sin(f * 0.2);
      cord.geometry.dispose(); cord.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, hp.clone().add(new THREE.Vector3(0, -0.14, 0))), 20, 0.012, 4, false);
      const n = Math.floor(S.print || 0); barTix.forEach((t, i) => { if (i >= n) { t.visible = false; return; } t.visible = true; const age = S.print - i; const k = Math.min(1, age);
        t.position.set(2.0 + 0.12 * k + (hash(i) - 0.5) * 0.1 * k, 1.2 - 0.07 * k + (i % 8) * 0.004, -1.0 + 0.2 * k); t.rotation.set(0, -0.4 + hash(i), 0); });
    });
  }

  // =====================================================================================
  // MUGSHOT: police booking room. Height chart on the back wall (z=-2.4); cell bars on the right (x=2.4).
  // =====================================================================================
  const mugshot = mk('mugshot');
  let cellDoor = null, flashBulb = null;
  {
    floorPlane(8, 7, texM(TX.tile('#b9c4c8', 121), 5, 4), 0, 0, 0);
    const chart = canvas(512, 416, (g) => { g.fillStyle = '#e6ecee'; g.fillRect(0, 0, 512, 416); g.fillStyle = '#2b2f3a'; for (let i = 0; i <= 26; i++) { const y = 410 - i * 15.5; const big = i % 4 === 0; g.fillRect(0, y, big ? 512 : 70, big ? 5 : 2); g.fillRect(442, y, big ? 0 : 70, 2); if (big && i) { g.font = FONT(34); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText((2 + i / 4) + "'", 12, y - 18); g.textAlign = 'right'; g.fillText((2 + i / 4) + "'", 500, y - 18); } } });
    tb(8, 3.3, 0.2, texM(TX.tile('#c9d0c8', 120), 3, 1.2), 0, 1.65, -2.5, 1); plane(3.2, 2.6, toon({ map: ctex(chart, 1, 1) }), 0, 1.35, -2.39, mugshot, { cast: false });
    for (const s of [-1, 1]) tb(0.2, 3.3, 7, texM(TX.tile('#c9d0c8', 122), 3, 1.2), s * 4, 1.65, 0.6, 1);
    const ceil = floorPlane(8, 7, M.cream, 0, 3.3, 0); ceil.rotation.x = Math.PI / 2;
    sign(['PENNSYLVANIA', 'STATE POLICE'], 2.4, 0.6, { bg: '#1f2e55', fills: ['#ffd34a', '#ffffff'], frame: 0.04, frameMat: M.gold, px: 90 }, 0, 2.85, -2.38, mugshot);
    sign(['BOOKING'], 1.0, 0.3, { bg: '#f6f1e6', fg: '#1f2e55', frame: 0.03, px: 90 }, -2.8, 2.5, -2.38, mugshot);
    // camera + flash on a tripod facing the wall (from +z)
    const cam = group(0.3, 0, 3.2, mugshot, Math.PI); for (let k = 0; k < 3; k++) { const l = cyl(0.02, 0.02, 1.4, M.dark, Math.cos(k * 2.1) * 0.25, 0.65, Math.sin(k * 2.1) * 0.25, 6, cam); l.rotation.z = Math.cos(k * 2.1) * 0.2; l.rotation.x = -Math.sin(k * 2.1) * 0.2; }
    box(0.4, 0.3, 0.3, M.black, 0, 1.45, 0, cam); cyl(0.09, 0.1, 0.25, M.dark, 0, 1.45, 0.25, 12, cam).rotation.x = Math.PI / 2;
    const fl = add(new THREE.CylinderGeometry(0.18, 0.06, 0.18, 14, 1, true), M.chrome, 0.3, 1.75, 0.1, cam); fl.rotation.x = Math.PI / 2; fl.material = toon({ color: '#c9d0d8', side: THREE.DoubleSide });
    flashBulb = sph(0.07, M.bulbOff, 0.3, 1.75, 0.12, cam, { cast: false }, 10);
    // cell bars + sliding door
    const cell = group(2.6, 0, 0, mugshot); for (let z = -2.3; z <= 3.2; z += 0.22) { if (z > 0.2 && z < 1.6) continue; cyl(0.025, 0.025, 3.3, M.steel, 0, 1.65, z, 6, cell); } box(0.1, 0.12, 5.6, M.steel, 0, 3.2, 0.45, cell); box(0.1, 0.12, 5.6, M.steel, 0, 0.1, 0.45, cell);
    cellDoor = group(0, 0, 0, cell); for (let z = 0.25; z <= 1.6; z += 0.22) cyl(0.025, 0.025, 3.0, M.steel, -0.08, 1.6, z, 6, cellDoor); box(0.08, 0.1, 1.45, M.steel, -0.08, 1.6, 0.92, cellDoor); box(0.08, 0.1, 1.45, M.steel, -0.08, 3.0, 0.92, cellDoor); 
    const bench = group(3.4, 0, -1.2, mugshot); box(0.5, 0.06, 2.0, M.wood, 0, 0.45, 0, bench); box(0.5, 0.45, 0.06, M.wood, 0, 0.22, -0.95, bench); box(0.5, 0.45, 0.06, M.wood, 0, 0.22, 0.95, bench);
    const desk = table(1.4, 0.7, 0.78, -2.6, 0, 0.6, mugshot, M.woodDark); box(0.5, 0.02, 0.35, M.white, -2.6, 0.81, 0.6, mugshot, { cast: false }); cyl(0.07, 0.07, 0.02, M.black, -2.3, 0.81, 0.5, 12, mugshot);
    sign(['FINGERPRINTS'], 0.9, 0.24, { bg: '#f6f1e6', fg: '#2b2f3a', frame: 0.02, px: 80 }, -2.6, 1.6, -2.38, mugshot);
    clock(-1.4, 2.7, -2.38, mugshot, 0.24);
    for (const x of [-1.5, 1.5]) { box(1.4, 0.06, 0.2, M.white, x, 3.24, 0.5, mugshot, { cast: false }); box(1.3, 0.05, 0.12, glow('#f4fbff'), x, 3.2, 0.5, mugshot, { cast: false }); }
    const fileC = group(-3.5, 0, -1.6, mugshot); box(0.6, 1.3, 0.6, toon({ color: '#6a7a6a' }), 0, 0.65, 0, fileC);
    anims.push((W, f) => { const S = W.mugshot || {}; cellDoor.position.z = -1.2 * (1 - smooth(S.door ?? 1)); flashBulb.material = S.flash ? M.bulbOn : M.bulbOff; });
  }

  // ---------- update ----------
  return {
    sets, machines,
    update(W, f, cam) {
      for (const k in sets) sets[k].visible = (W.sets || []).includes(k);
      for (const a of anims) a(W, f, cam);
    },
  };
}
