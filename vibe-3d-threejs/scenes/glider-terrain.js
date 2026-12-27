/* Landscape for the glider film, made when the scene loads: a mountain range carved by rivers (stream power law) and rain drops, and a tiling field of billowing cloud. */
import { rng } from '../src/kit.js';

/** Fast repeatable 3D noise, -1..1, and sums of it. */
export function noises(seed) {
	const R = rng(seed), P = new Uint8Array(512), G = new Float32Array(256 * 3), p = Array.from({ length: 256 }, (_, i) => i);
	for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255];
	for (let i = 0; i < 256; i++) { const z = R() * 2 - 1, a = R() * 6.283, r = Math.sqrt(1 - z * z); G[i * 3] = r * Math.cos(a); G[i * 3 + 1] = r * Math.sin(a); G[i * 3 + 2] = z; }
	const g = (i, j, k, x, y, z) => { const h = P[P[P[i & 255] + (j & 255)] + (k & 255)] * 3; return G[h] * x + G[h + 1] * y + G[h + 2] * z; };
	const n = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); x -= i; y -= j; z -= k; const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10), l = (a, b, t) => a + (b - a) * t;
		return 1.5 * l(l(l(g(i, j, k, x, y, z), g(i + 1, j, k, x - 1, y, z), u), l(g(i, j + 1, k, x, y - 1, z), g(i + 1, j + 1, k, x - 1, y - 1, z), u), v), l(l(g(i, j, k + 1, x, y, z - 1), g(i + 1, j, k + 1, x - 1, y, z - 1), u), l(g(i, j + 1, k + 1, x, y - 1, z - 1), g(i + 1, j + 1, k + 1, x - 1, y - 1, z - 1), u), v), w); };
	const fbm = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * n(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; a *= .5; } return s; };
	const ridge = (x, y, z, o = 4) => { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(n(x, y, z)); r *= r * w; w = Math.min(1, r * 1.6); s += a * r; x = x * 2.07 + 3.1; y = y * 2.07 + 7.7; z = z * 2.07 + 1.2; a *= .5; } return s; };
	return { n, fbm, ridge };
}

/** The range. Returns N x N heights in metres above its foot, x from -size/2, z from 0 (near) to size (far). peaks: [[x, z, height, width]]. */
export function range({ N = 1024, size = 4096, peaks, seed = 7, rounds = 90, drops = 260000 }) {
	const n = N / 2, dx = size / n, c = n * n, h = new Float32Array(c), U = new Float32Array(c), A = new Float32Array(c), rec = new Int32Array(c), order = new Uint32Array(c), { fbm, ridge } = noises(seed), R = rng(seed);
	const env = new Float32Array(c);
	for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
		const x = (i - n / 2) * dx, z = j * dx, wx = x + 160 * fbm(x / 500, 1, z / 500, 3), wz = z + 160 * fbm(x / 500, 7, z / 500, 3); let e = .3 * Math.max(0, .2 + fbm(wx / 600, 3, wz / 600, 3));
		for (const [px, pz, ph, pw] of peaks) { const d = Math.hypot(wx - px, (wz - pz) * 1.1) / pw; e = Math.max(e, ph * Math.exp(-d * 1.55)) + .12 * ph * Math.exp(-d * d); }
		e *= Math.min(1, z / 420) * Math.min(1, (size / 2 - Math.abs(x)) / 200); e = Math.max(0, e - .1); env[j * n + i] = e; U[j * n + i] = e;   // where nothing rises, the sea of cloud lies
		 h[j * n + i] = 3 * R() + 40 * e * (.5 + fbm(x / 130, 5, z / 130, 4));
	}
	// Rivers: water collects downhill, and cuts deeper the more there is of it, while the land rises.
	const nb = [-1, 1, -n, n, -n - 1, -n + 1, n - 1, n + 1], len = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414], recL = new Float32Array(c), donors = new Int32Array(c), next = new Int32Array(c), stack = new Int32Array(c);
	for (let r = 0; r < rounds; r++) {
		donors.fill(-1); A.fill(1);
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; rec[k] = k; recL[k] = 1; if (!i || !j || i === n - 1 || j === n - 1) continue; let best = 0; for (let q = 0; q < 8; q++) { const s = (h[k] - h[k + nb[q]]) / len[q]; if (s > best) { best = s; rec[k] = k + nb[q]; recL[k] = len[q]; } } }
		for (let k = 0; k < c; k++) if (rec[k] !== k) { next[k] = donors[rec[k]]; donors[rec[k]] = k; }
		let m = 0, top = 0; for (let k = 0; k < c; k++) if (rec[k] === k) { stack[top++] = k; while (top) { const q = stack[--top]; order[m++] = q; for (let d = donors[q]; d >= 0; d = next[d]) stack[top++] = d; } }
		for (let q = c - 1; q >= 0; q--) { const k = order[q]; if (rec[k] !== k) A[rec[k]] += A[k]; }
		for (let q = 0; q < c; q++) { const k = order[q], i = k % n, j = (k / n) | 0; if (!i || !j || i === n - 1 || j === n - 1 || env[k] === 0) { h[k] = 0; continue; } const F = rec[k] === k ? 0 : .085 * Math.pow(A[k], .46) / recL[k], up = h[k] + 16 * U[k]; h[k] = (up + F * h[rec[k]]) / (1 + F); if (rec[k] !== k) { const lim = h[rec[k]] + 1.55 * dx * recL[k]; if (h[k] > lim) h[k] = lim; } }
	}
	// Finer grid, bent a little so the grid's own directions vanish, with rock relief.
	const H = new Float32Array(N * N), at = (x, y) => { x = Math.min(n - 1.001, Math.max(0, x)); y = Math.min(n - 1.001, Math.max(0, y)); const i = x | 0, j = y | 0, fx = x - i, fy = y - j, w = f => [((-.5 * f + 1) * f - .5) * f, (1.5 * f - 2.5) * f * f + 1, ((-1.5 * f + 2) * f + .5) * f, (.5 * f - .5) * f * f], a = w(fx), b = w(fy); let s = 0; for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) s += a[p] * b[q] * h[Math.min(n - 1, Math.max(0, j + q - 1)) * n + Math.min(n - 1, Math.max(0, i + p - 1))]; return s; };
	let mx = 0; for (const v of h) mx = Math.max(mx, v);
	for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / 2, y = j / 2, v = at(x + 1.8 * fbm(x / 9, 2, y / 9, 3), y + 1.8 * fbm(x / 9, 8, y / 9, 3)); H[j * N + i] = v + (ridge(x / 14, 4, y / 14, 4) - .4) * 34 * Math.min(1, v / 260); }
	// Rain drops: each runs downhill, takes rock where it is fast and drops it where it slows.
	const gx = size / N;
	for (let d = 0; d < drops; d++) {
		let x = 2 + R() * (N - 5), y = 2 + R() * (N - 5), vx = 0, vy = 0, sp = 1, w = 1, sed = 0;
		for (let s = 0; s < 36; s++) {
			const i = x | 0, j = y | 0, k = j * N + i, fx = x - i, fy = y - j, a = H[k], b = H[k + 1], e = H[k + N], f = H[k + N + 1], gX = ((b - a) * (1 - fy) + (f - e) * fy) / gx, gY = ((e - a) * (1 - fx) + (f - b) * fx) / gx, h0 = a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + e * (1 - fx) * fy + f * fx * fy;
			vx = vx * .12 - gX * .88; vy = vy * .12 - gY * .88; const l = Math.hypot(vx, vy); if (l < 1e-5) break; vx /= l; vy /= l; const X = x + vx, Y = y + vy; if (X < 2 || Y < 2 || X > N - 4 || Y > N - 4) break;
			const I = X | 0, J = Y | 0, K = J * N + I, FX = X - I, FY = Y - J, h1 = H[K] * (1 - FX) * (1 - FY) + H[K + 1] * FX * (1 - FY) + H[K + N] * (1 - FX) * FY + H[K + N + 1] * FX * FY, dh = h1 - h0, cap = Math.max(-dh, .05) * sp * w * .9;
			let give = dh > 0 ? Math.min(dh, sed) : sed > cap ? (sed - cap) * .25 : -Math.min((cap - sed) * .3, -dh * .6); sed -= give;
			H[k] += give * (1 - fx) * (1 - fy); H[k + 1] += give * fx * (1 - fy); H[k + N] += give * (1 - fx) * fy; H[k + N + 1] += give * fx * fy;
			sp = Math.sqrt(Math.max(.05, sp * sp - dh * .12)); if (sp > 4) sp = 4; w *= .97; x = X; y = Y;
		}
	}
	const S = 1 / mx; return { H: H.map(v => v * S), N, size };       // highest point about 1
}

/** Sunlight, open sky and slope for each point of a height field; `sun` points to the sun. Shadow edges are soft. */
export function bake(H, N, cell, sun, level) {
	const light = new Float32Array(N * N), low = new Float32Array(N * N), sky = new Float32Array(N * N), l = Math.hypot(sun.x, sun.z), sx = sun.x / l, sz = sun.z / l, up = sun.y / l * cell; let top = 0; for (const v of H) top = Math.max(top, v);
	const march = (i, j, h0) => { let m = 1; for (let s = 1.5; s < N; s *= 1.035, s += .6) { const x = i + sx * s, y = j + sz * s; if (x < 0 || y < 0 || x >= N - 1 || y >= N - 1) break; const r = h0 + up * s; if (r > top) break; const a = x | 0, b = y | 0, k = b * N + a, fx = x - a, fy = y - b, h = (H[k] * (1 - fx) + H[k + 1] * fx) * (1 - fy) + (H[k + N] * (1 - fx) + H[k + N + 1] * fx) * fy; m = Math.min(m, .5 + (r - h) / (s * cell * .05)); if (m <= 0) return 0; } return Math.min(1, Math.max(0, m)); };
	for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; light[k] = march(i, j, H[k] + cell * .15); if (!(i & 3) && !(j & 3)) { const v = march(i, j, level); for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) low[k + b * N + a] = v; }
		let o = 0; for (let q = 0; q < 8; q++) { const ax = Math.cos(q * .785 + .3), ay = Math.sin(q * .785 + .3); let m = 0; for (const s of [2, 5, 11, 24]) { const x = Math.min(N - 1, Math.max(0, Math.round(i + ax * s))), y = Math.min(N - 1, Math.max(0, Math.round(j + ay * s))); m = Math.max(m, (H[y * N + x] - H[k]) / (s * cell)); } o += 1 - m / Math.sqrt(1 + m * m); } sky[k] = o / 8; }
	return { light, low, sky };
}

/** A tiling field of cloud tops, 0..1: domes on domes. */
export function billow(N = 512, seed = 3) {
	const H = new Float32Array(N * N), R = rng(seed), oct = [[5, .5], [11, .27], [25, .14], [53, .07]].map(([f, a]) => ({ f, a, p: Array.from({ length: f * f }, () => [R(), R(), .55 + .45 * R()]) })), per = (f, x, y) => { let s = 0; for (const [a, b, c, d] of W) if (true) s += d * Math.sin(6.2832 * (a * x + b * y) + c); return s; }, W = Array.from({ length: 9 }, () => [Math.round(R() * 6 - 3), Math.round(R() * 6 - 3), R() * 6.3, .0035]);
	for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
		const u = i / N + per(1, i / N, j / N), v = j / N + per(1, j / N + .3, i / N); let s = 0;
		for (const { f, a, p } of oct) { const x = (u + 2) * f, y = (v + 2) * f, X = Math.floor(x), Y = Math.floor(y); let m = 0; for (let b = -1; b < 2; b++) for (let q = -1; q < 2; q++) { const [px, py, r] = p[((Y + b) % f) * f + (X + q) % f], d = Math.hypot(X + q + px - x, Y + b + py - y) / (r * 1.15); m = Math.max(m, d < 1 ? Math.sqrt(1 - d * d) * r : 0); } s += a * m; }
		H[j * N + i] = s;
	}
	let a = 9, b = 0; for (const v of H) { a = Math.min(a, v); b = Math.max(b, v); } return H.map(v => (v - a) / (b - a));
}
