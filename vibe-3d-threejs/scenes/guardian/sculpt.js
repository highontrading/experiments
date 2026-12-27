import * as THREE from 'three';
import { V, rng, clamp, mix, picture } from '../../src/kit.js';

/* Stones are sculpted: a shape is described as a distance function, and a fine grid is pressed onto it from outside. */

const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z) {
	const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let f = x - i, g = y - j, h = z - k; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); h *= h * (3 - 2 * h);
	const l = (a, b, t) => a + (b - a) * t, c = (a, b, d) => hash(i + a, j + b, k + d);
	return l(l(l(c(0, 0, 0), c(1, 0, 0), f), l(c(0, 1, 0), c(1, 1, 0), f), g), l(l(c(0, 0, 1), c(1, 0, 1), f), l(c(0, 1, 1), c(1, 1, 1), f), g), h);
}
export const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1 + 5, y * 2.1, z * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 9, z * 4.3) * .17;

export const box = (x, y, z, a, b, c, r) => { const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r; };
export const ball = (x, y, z, r) => Math.hypot(x, y, z) - r;
export const join = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };
export const carve = (a, b, k) => -join(-a, b, k);

/** Press an n-by-n grid per side onto the surface f = 0. f must be visible from the centre in every direction. */
export function sculpt(f, [a, b, c], n = 16) {
	const g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, m = g.attributes.normal, far = Math.hypot(a, b, c) * 1.5, e = .006;
	for (let i = 0; i < p.count; i++) {
		const w = v => Math.tan(v * 1.5) / Math.tan(.75) * .5; let x = w(p.getX(i)) * a, y = w(p.getY(i)) * b, z = w(p.getZ(i)) * c; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
		let r = far; for (let s = 0; s < 70; s++) { const d = f(x * r, y * r, z * r); r -= d * .75; if (Math.abs(d) < .0015 || r < .02) break; } r = Math.max(r, .02);
		const X = x * r, Y = y * r, Z = z * r; let u = f(X + e, Y, Z) - f(X - e, Y, Z), v = f(X, Y + e, Z) - f(X, Y - e, Z), q = f(X, Y, Z + e) - f(X, Y, Z - e); const k = Math.hypot(u, v, q) || 1;
		p.setXYZ(i, X, Y, Z); u /= k; v /= k; q /= k; m.setXYZ(i, u, v, q);
		const open = h => clamp(f(X + u * h, Y + v * h, Z + q * h) / h); g.attributes.uv.setXY(i, Math.min(open(.06) * .5 + .5, 1) * (open(.2) * .6 + .4), 0);      // how open the spot is: deep grooves are dark
	}
	g.computeBoundingSphere(); return g;
}

/** Weathering for any shape: broken corners, hollows, one or two cracks. */
export function worn(f, [a, b, c], seed, { chips = 6, rough = .07, crack = .05, depth = .9 } = {}) {
	const R = rng(seed * 97 + 5), cuts = Array.from({ length: chips }, () => { const s = [R() < .5 ? -1 : 1, R() < .5 ? -1 : 1, R() < .5 ? -1 : 1], n = V(s[0] * (.3 + R()), s[1] * (.3 + R()), s[2] * (.3 + R())).normalize(); return [n.x, n.y, n.z, (Math.abs(n.x) * a + Math.abs(n.y) * b + Math.abs(n.z) * c) * (depth - .1 + .16 * R())]; }), o = seed * 13.7;
	return (x, y, z) => {
		let d = f(x, y, z); for (const [p, q, s, t] of cuts) d = carve(d, t - x * p - y * q - z * s, .03);
		const k = Math.abs(fbm(x * .9 + o, y * .9, z * .9 - o) - .5); d += (fbm(x * 2.2 + o, y * 2.2, z * 2.2) - .5) * rough * 1.6 + (noise(x * 9, y * 9 + o, z * 9) - .5) * rough * .22;
		return d + (k < .02 ? crack * (1 - k / .02) : 0);
	};
}
/** A hewn block of half-size [a, b, c]. */
export const block = (h, seed, { r = .16, n = 14, extra, ...o } = {}) => { const base = (x, y, z) => box(x, y, z, ...h, r); return sculpt(worn(extra ? (x, y, z) => extra(x, y, z, base(x, y, z)) : base, h, seed, o), h, n); };

/** The invented animal's head: broad snout, heavy kind brow, round eyes. */
export function headShape() {
	const f = (x, y, z) => {
		const ax = Math.abs(x); let d = box(x, y - .1, z + .1, 1.32, 1.02, .96, .44);
		d = join(d, box(x, y + .52, z - .62, .86, .42, .62, .3), .2);                              // snout
		d = join(d, box(ax - 1.02, y + .42, z - .42, .3, .34, .42, .24), .16);                       // cheeks
		const bx = ax - .66, by = y - .66, c = Math.cos(.24), s = Math.sin(.24), rx = bx * c - by * s, ry = bx * s + by * c; d = join(d, box(rx, ry, z - .84, .6, .17, .34, .13), .07);   // brow, lower outside
		d = carve(d, ball(ax - .66, y - .12, z - 1.02, .47), .05);                                  // eye hollows
		const er = Math.hypot(ax - .66, y - .12); if (z > .3) d -= .05 * Math.exp(-(((er - .56) / .05) ** 2));                    // carved ring
		d = join(d, box(x, y + .27, z - 1.24, .34, .15, .16, .12), .06);                             // nose
		d = carve(d, ball(ax - .15, y + .3, z - 1.44, .075), .03);
		if (z > .2) { const m = -.68 + .17 * ax * ax + (ax > .8 ? (ax - .8) * .3 : 0); d += .1 * Math.exp(-(((y - m) / .035) ** 2)) * (ax < 1.12 ? 1 : 0); for (let i = 0; i < 3; i++) d += .045 * Math.exp(-(((y + .22 + i * .17 + (ax - 1) * .25) / .028) ** 2)) * (ax > .98 ? 1 : 0); }
		if (y > .5) d += .05 * Math.exp(-(((ax - .16) / .03) ** 2)) * (z > .2 ? 1 : .4);                  // two lines over the skull
		return d;
	};
	return sculpt(worn(f, [1.45, 1.2, 1.2], 3, { chips: 5, rough: .05, crack: .045, depth: 1.02 }), [1.35, 1.1, 1.15], 84);
}
/** A cupped ear like a leaf, standing along y. */
export const earShape = seed => sculpt(worn((x, y, z) => { const w = .5 * (1 - .28 * y - .22 * y * y), d = Math.hypot(x / Math.max(w, .12), y / .82, z / .24); return carve((d - 1) * .2, Math.hypot(x / (w * .7), (y + .04) / .6, (z - .3) / .26) * .2 - .2, .04); }, [.5, .8, .24], seed, { chips: 2, rough: .04, depth: .95 }), [.5, .8, .24], 26);

/** Carving as a black and white picture, white = cut into the stone. */
export const carving = kind => picture(512, 512, (c, w) => {
	c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; c.translate(256, 256); c.filter = 'blur(1.6px)';
	const ring = (r, l) => { c.lineWidth = l; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
	const spiral = (r0, r1, turns, l, a0 = 0) => { c.lineWidth = l; c.beginPath(); for (let i = 0; i <= 160; i++) { const a = a0 + i / 160 * turns * 6.283, r = r0 + (r1 - r0) * i / 160; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); };
	if (kind === 'chest') { spiral(6, 66, 2.2, 11); ring(92, 9); ring(196, 9); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.lineWidth = 9; c.beginPath(); c.moveTo(-20, -108); c.quadraticCurveTo(-26, -150, 0, -178); c.quadraticCurveTo(26, -150, 20, -108); c.stroke(); c.restore(); } for (let i = 0; i < 24; i++) { c.save(); c.rotate(i * Math.PI / 12); c.fillRect(-4, -232, 8, 22); c.restore(); } }
	if (kind === 'spiral') { spiral(4, 150, 3, 15); ring(190, 11); }
	if (kind === 'band') for (const y of [-120, 120]) { c.lineWidth = 11; for (const o of [-52, 52]) { c.beginPath(); c.moveTo(-256, y + o); c.lineTo(256, y + o); c.stroke(); } c.beginPath(); for (let i = -4; i <= 4; i++) c.lineTo(i * 64, y + (i % 2 ? 28 : -28)); c.stroke(); }
	if (kind === 'step') { c.lineWidth = 11; for (let i = -2; i <= 2; i++) { const x = i * 104; c.beginPath(); c.moveTo(x - 40, 52); c.quadraticCurveTo(x - 44, -30, x, -58); c.quadraticCurveTo(x + 44, -30, x + 40, 52); c.stroke(); c.beginPath(); c.moveTo(x, 52); c.lineTo(x, -14); c.stroke(); } c.beginPath(); c.moveTo(-256, 78); c.lineTo(256, 78); c.stroke(); }     // a row of buds
	if (kind === 'dots') for (let i = 0; i < 3; i++) { ring(40 + i * 58, 11); }
}, { data: true });
