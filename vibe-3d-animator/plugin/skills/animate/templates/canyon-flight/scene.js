// An old aeroplane races through a narrow snowy canyon, rolls through a crack in the rock and comes out above the clouds.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, keys, mat, mesh, many, rain, puffs, drift, smooth, clamp, mix, easeOut, U, NOISE } from 'vibe3d';
import { noises, range, bake, billow } from './glider-terrain.js';

/* Through the needle: a small red aeroplane races down a Himalayan gorge at sunrise, turns on its side to slip
   through a crack narrower than its wings, and comes out over a sea of cloud. It flies towards -z; metres. */

const ZS = -320, ZX = -350, FOOT = -64, RZ = -440;            // the crack begins and ends; foot of the range; where the range begins
const CUT = 2.0, SPAN = 3.8;
const SUN = V(.93, .36, -.1).normalize(), SUN2 = V(.9, .27, .32).normalize();      // the sun in the gorge, and on the range
const xc = z => 9 * Math.sin(z / 38) * smooth(-235, -170, z);   // the gorge winds, then runs straight at the crack

/* ---- air: haze, sun shafts between the walls, light from the crack, and the sea of cloud. Every surface ends with airOver() ---- */
const AIR = `
uniform sampler2D tCloud, tRange; uniform highp sampler2D tSun; uniform mat4 sunM; uniform vec3 sunC, sunR;
float gs(vec3 p){ if (p.z < ${ZX}.) return 1.; if (p.y < -34.) return 0.; vec3 c = (sunM * vec4(p, 1.)).xyz * .5 + .5; c.xy += (uRand.xy - .5) * vec2(.0012, .004); if (min(c.x, c.y) < 0. || max(c.x, c.y) > 1.) return 1.; return step(c.z - .0025, texture2D(tSun, c.xy).r); }
vec3 slitLight(vec3 p){ float a = max(p.z - ${ZS}., 0.), r = 1.4 + a * .13, x = abs(p.x) / r; return vec3(.95, .56, .3) * exp(-a / 34.) * exp(-x * x) * step(${ZX}., p.z) * smoothstep(-60., -5., p.y); }
vec3 skyCol(vec3 d){ float h = max(d.y, 0.), s = dot(normalize(d.xz + 1e-5), normalize(sunR.xz)) * .5 + .5; s *= s;
	vec3 c = mix(vec3(.62, .46, .52), vec3(1.5, .82, .36), s); c = mix(c, mix(vec3(.36, .47, .72), vec3(.72, .62, .55), s), smoothstep(0., .2, h)); c = mix(c, vec3(.075, .19, .46), smoothstep(.1, .62, h));
	float g = max(dot(d, sunR), 0.); return c + vec3(1.4, .75, .3) * (pow(g, 8.) * .4 + pow(g, 90.) * 2.); }
vec3 cloudAt(vec2 x){ vec4 a = texture2D(tCloud, x / 1150.), b = texture2D(tCloud, x / 310. + .37); return vec3(a.r * .74 + b.r * .26, a.g * .65 + b.g * .35, a.r); }
float cloudTop(vec3 p, out vec3 q, out float in_, float t){ in_ = step(${ZX}., p.z); q = cloudAt(p.xz + vec2(uTime * 3., 0.)); float fine = t < 700. ? (kf(vec3(p.x * .055, p.y * .09, p.z * .055)) - .5) * 17. * smoothstep(700., 250., t) : 0.; return mix(-96. + 88. * q.x, -44. + 34. * q.x, in_) + fine - p.y; }
float ah(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 airOver(vec3 col, vec3 w, float sky){
	vec3 e = cameraPosition, d = w - e; float D = length(d); d /= D; if (sky > .5) D = 9000.;
	float j = fract(ah(gl_FragCoord.xy) + uRand.x), j2 = fract(ah(gl_FragCoord.yx + 7.) + uRand.y);
	vec3 far = skyCol(normalize(vec3(d.x, max(d.y, 0.) * .5 + .015, d.z))) * .92;
	if (sky < .5) col = mix(far, col, exp(-max(D - 60., 0.) / 5200.));
	// the sea of cloud: a slab whose top is the billow field
	const float YT = -7., YB = -100.; float t0 = 0., t1 = D;
	if (e.y > YT) t0 = d.y < -1e-4 ? (YT - e.y) / d.y : 1e6; if (d.y < -1e-4) t1 = min(t1, (YB - e.y) / d.y); 
	if (t0 < t1 && t0 < 8500.) { float dt = (min(t1, t0 + 300. + t0 * .6) - t0) / 20., hit = -1., a_ = t0, in_ = 0.; vec3 q;
		for (int i = 0; i < 20; i++) { float t = t0 + (float(i) + j) * dt; if (cloudTop(e + d * t, q, in_, t) > 0.) { hit = t; break; } a_ = t; }
		if (hit > 0.) { for (int i = 0; i < 5; i++) { float m = (a_ + hit) * .5; if (cloudTop(e + d * m, q, in_, m) > 0.) hit = m; else a_ = m; }
			vec3 q1; float i1, k0 = cloudTop(e + d * hit, q1, i1, 900.), hx = cloudTop(e + d * hit + vec3(7., 0., 0.), q1, i1, 900.) - k0, hz = cloudTop(e + d * hit + vec3(0., 0., 7.), q1, i1, 900.) - k0, lam = mix(.12, 1.25, smoothstep(.02, .8, dot(normalize(vec3(-hx, 7., -hz)), sunR)));
			float tr = 1., ds = 2.5 + hit * .004, t = hit; vec3 sum = vec3(0.), c = vec3(0.);
			for (int i = 0; i < 7; i++) { float tt = t + ds * j2; if (tt > t1) break; vec3 p = e + d * tt; float under = cloudTop(p, q, in_, tt), a = 1. - exp(-clamp(under / 7., 0., 1.) * .15 * ds), L = smoothstep(.1, .9, q.y) * lam;
				if (in_ > .5) L *= gs(p) * .8; else { vec2 ru = vec2(p.x / 4096. + .5, (${RZ}. - p.z) / 4096.); if (ru.y > 0. && ru.y < 1. && abs(ru.x - .5) < .5) L *= texture2D(tRange, ru).a; }
				float lift = clamp(q.x * 1.9 - .62, 0., 1.); c = mix(vec3(.1, .165, .38), vec3(.24, .31, .55), lift) * mix(1., .13 + .3 * lift, in_) + sunC * L * exp(-max(under, 0.) / 20.) * .58 + slitLight(p) * .5 * in_; c = mix(far, c, exp(-tt / 5200.));
				sum += tr * a * c; tr *= 1. - a; t += ds; ds *= 1.6; }
			if (t < t1) { sum += tr * c; tr = 0.; } col = col * tr + sum; } }
	// mist in the gorge, lit where the sun reaches it
	t0 = 0.; t1 = min(D, 190.); if (d.z < 0.) t1 = min(t1, (${ZX}. - e.z) / d.z); else if (e.z < ${ZX}.) t0 = (${ZX}. - e.z) / max(d.z, 1e-4);
	if (t0 < t1) { float dt = (t1 - t0) / 11., tr = 1.; vec3 sum = vec3(0.);
		for (int i = 0; i < 11; i++) { vec3 p = e + d * (t0 + (float(i) + j2) * dt); float n = kn(p * vec3(.07, .11, .07) + vec3(uTime * .3, 0., 0.)), a = 1. - exp(-.0062 * (.35 + 1.3 * n) * dt); float tn = t0 + (float(i) + j2) * dt; sum += tr * a * (vec3(.05, .09, .19) * smoothstep(-50., 60., p.y) + vec3(.012, .022, .05) + sunC * gs(p) * .36 + slitLight(p) * 2. * smoothstep(8., 50., tn) * smoothstep(${ZX}., ${ZS + 25}., p.z)); tr *= 1. - a; }
		col = col * tr + sum; }
	return col;
}`;
const HEAD = 'uniform float uTime; uniform vec4 uRand;\n' + NOISE + AIR;
const BUMP = `vec3 bumped(vec3 n, vec3 w, float h){ vec3 sx = dFdx(w), sy = dFdy(w), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }`;

export default async film => {
	const scene = new THREE.Scene(), G = { uTime: U.time, uRand: U.rand, tCloud: { value: null }, tRange: { value: null }, tNorm: { value: null }, tSun: { value: null }, sunM: { value: new THREE.Matrix4() }, sunC: { value: new THREE.Color(2.9, 1.62, .74) }, sunR: { value: SUN2 }, sunG: { value: SUN } };
	const own = (vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...G, ...o.uniforms }, vertexShader, fragmentShader: HEAD + BUMP + fragmentShader, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: !o.transparent, blending: o.blending ?? THREE.NormalBlending });
	const tex = (data, n, channels, wrap) => { const t = new THREE.DataTexture(data, n, n, channels === 4 ? THREE.RGBAFormat : THREE.RGFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; if (wrap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; } t.needsUpdate = true; return t; }, half = THREE.DataUtils.toHalfFloat;

	/* ---- the range ---- */
	const PEAKS = [[-260, 1750, 1, 620], [-60, 1560, .62, 360], [620, 2300, .8, 520], [-1000, 2500, .8, 600], [1250, 1500, .55, 450], [-1150, 1150, .5, 420], [330, 1000, .26, 260]], TALL = 790;
	const { H, N, size } = range({ peaks: PEAKS }), cell = size / N; for (let i = 0; i < H.length; i++) H[i] *= TALL;
	{
		const b = bake(H, N, cell, { x: SUN2.x, y: SUN2.y, z: -SUN2.z }, 30), a = new Uint16Array(N * N * 4), n = new Uint16Array(N * N * 4);
		for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, l = Math.max(0, i - 1), r = Math.min(N - 1, i + 1), u = Math.max(0, j - 1), d = Math.min(N - 1, j + 1), nx = (H[j * N + l] - H[j * N + r]) / (2 * cell), nz = -(H[u * N + i] - H[d * N + i]) / (2 * cell), m = Math.hypot(nx, 1, nz); a.set([half(H[k]), half(b.light[k]), half(b.sky[k]), half(b.low[k])], k * 4); n.set([half(nx / m), half(1 / m), half(nz / m), half(0)], k * 4); }
		G.tRange.value = tex(a, N, 4); G.tNorm.value = tex(n, N, 4);
		const c = billow(), C = 512, o = new Uint16Array(C * C * 4); for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const k = j * C + i; let m = 1; for (let s = 1; s < 60; s += 1 + s * .12) { const x = (i + SUN2.x * s + C * 2) & 511, y = (j + SUN2.z * s + C * 2) & 511; m = Math.min(m, .5 + (c[k] + s * .0062 - c[y * C + x]) * 9); } o.set([half(c[k]), half(clamp(m)), 0, 0], k * 4); }
		G.tCloud.value = tex(o, C, 4, true);
	}
	const land = new THREE.BufferGeometry(); {
		const id = new Int32Array(N * N).fill(-1), pos = [], ix = [], v = (i, j) => { const k = j * N + i; if (id[k] < 0) { id[k] = pos.length / 3; pos.push((i - N / 2) * cell, H[k], -j * cell); } return id[k]; };
		for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const k = j * N + i; if (Math.max(H[k], H[k + 1], H[k + N], H[k + N + 1]) < 6) continue; const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); ix.push(a, b, c, c, b, d); }
		land.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); land.setIndex(ix); land.computeBoundingSphere();
	}
	const rangeM = own('varying vec3 w, o; varying vec2 u; void main(){ o = position; u = vec2(position.x / 4096. + .5, -position.z / 4096.); vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', `
		uniform sampler2D tNorm; varying vec3 w, o; varying vec2 u;
		void main(){ vec4 r = texture2D(tRange, u); vec3 n = normalize(texture2D(tNorm, u).xyz); float D = distance(w, cameraPosition), steep = 1. - n.y;
			float flute = kf(vec3(o.x * .055, o.y * .012, o.z * .055)), fine = kf(o * vec3(.16, .07, .16)); vec3 m = bumped(n, o, (flute * 20. * smoothstep(.12, .45, steep) + fine * 3.) * exp(-D / 5200.));
			float snow = smoothstep(.36, .5, m.y * .55 + n.y * .5 + (fine - .5) * .3 + (flute - .5) * .3 + (r.b - .6) * .25 + smoothstep(100., 700., o.y) * .1);
			vec3 rock = mix(vec3(.16, .125, .11), vec3(.3, .22, .17), kn(vec3(o.x * .01, o.y * .09 + o.x * .02, o.z * .01))) * (.6 + .8 * fine), c = mix(rock, vec3(.86, .88, .92), snow);
			float L = max(dot(m, sunR), 0.) * smoothstep(.0, .7, r.g) ; vec3 sky = mix(vec3(.17, .22, .36), vec3(.25, .38, .68), .5 + .5 * m.y) * (.35 + .75 * r.b);
			vec3 col = c * (sunC * vec3(1.12, .98, .8) * L * 1.1 + sky * .8 + vec3(.5, .33, .2) * .16 * (1. - r.g) * r.b); col += snow * sunC * .06 * r.g * pow(1. - max(dot(m, normalize(cameraPosition - w)), 0.), 3.);
			gl_FragColor = vec4(airOver(col, w, 0.), 1.); }`, { side: THREE.DoubleSide });
	const ahead = new THREE.Mesh(land, rangeM); ahead.position.set(0, FOOT, RZ); scene.add(ahead);
	const behind = new THREE.Mesh(land, rangeM); behind.position.set(330, FOOT - 40, -500); behind.scale.set(1, .8, -1); behind.renderOrder = ahead.renderOrder = 2; scene.add(behind);      // the same peaks, mirrored, close the view back

	const dome = new THREE.Mesh(new THREE.SphereGeometry(3900, 48, 32), own('varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', `varying vec3 w; void main(){ vec3 d = normalize(w - cameraPosition), c = skyCol(d); float h = max(d.y, 0.);
		vec2 q = d.xz / (h + .16); float a = kf(vec3(q.x * 1.1 + q.y * .5, q.y * 3.4, 2.) + kn(vec3(q * 1.7, 4.)) * .9); a = smoothstep(.5, .82, a) * smoothstep(.04, .22, h); c = mix(c, mix(vec3(.95, .7, .66), vec3(2., 1.2, .62), pow(max(dot(d, sunR), 0.), 2.)), a * .6); gl_FragColor = vec4(airOver(c, w, 1.), 1.); }`, { side: THREE.BackSide })); dome.frustumCulled = false; dome.renderOrder = 3; scene.add(dome);

	/* ---- the gorge: each wall is one sheet that follows a line in plan (along the river, across the end wall, through the crack, out to the open) ---- */
	const nz = noises(21), gorge = new THREE.Group(); scene.add(gorge);
	const NOTCH = [[-33, 6.5], [-82, 5], [-101, 3], [-146, 6.5], [-196, 5], [-214, 3], [-262, 7]];
	const wallAt = s => {
		const line = []; for (let z = 250; z > ZS + 5; z -= 2) line.push([xc(z) + s * (15 + 2.6 * Math.sin(z / 21 + s * 1.3) + 1.6 * Math.sin(z / 9.3 + s)) , z]);
		line.push([s * 12, ZS + 1.5], [s * 7, ZS + .3], [s * 3.6, ZS - .4], [s * 2.25, ZS - 2]); for (let z = ZS - 5; z > ZX + 2; z -= 3) line.push([s * 1.95, z]); line.push([s * 2.4, ZX], [s * 5, ZX - 2]); for (let x = 10; x < 100; x += 8) line.push([s * x, ZX - 2.5]);
		const c = new THREE.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 3000; const L = c.getLength(), S = Math.round(L / .42), rows = 176, fold = 14;
		const pos = new Float32Array((S + 1) * (rows + 1) * 3), cav = new Float32Array((S + 1) * (rows + 1)), nor = new Float32Array(pos.length), ref = c.getSpacedPoints(S);
		for (let i = 0; i <= S; i++) {
			const p = ref[i], a = ref[Math.max(0, i - 4)], b = ref[Math.min(S, i + 4)], tl = Math.hypot(b.x - a.x, b.z - a.z), nx = s * (b.z - a.z) / tl, nzz = -s * (b.x - a.x) / tl, inside = smooth(6.5, 2.6, Math.abs(p.x)) * smooth(ZS + 8, ZS + 1, p.z), wall = smooth(ZS + 40, ZS + 6, p.z);
			let top = 40 + 13 * nz.fbm(p.z / 40, s * 7, 0) + 7 * nz.n(p.z / 11, s * 3, 5); if (s > 0) for (const [z, wd] of NOTCH) top -= 50 * Math.exp(-(((p.z - z) / wd) ** 2)); else top += 10; top = mix(top, 84 + 8 * nz.n(p.x / 7, p.z / 9, 2), wall);
			for (let j = 0; j <= rows; j++) {
				const f = j > rows - fold ? (j - rows + fold) / fold : 0, y = f ? top - f * f * 5 : mix(-50, top, j / (rows - fold)), back = (y + 50) * mix(.13, .012, Math.max(inside, wall * .75)) + f * 9;
				const X = p.x - nx * back, Z = p.z - nzz * back, warp = 4 * nz.n(X / 17, y / 21, Z / 17), lay = y + (Z + X * .6) * .3 + warp;
				const big = 7.5 * nz.fbm(X / 24, y / 60, Z / 24, 3), but = 5.5 * (nz.ridge(X / 15, y / 55, Z / 15, 3) - .45), q = lay / 7.3 - Math.floor(lay / 7.3), q2 = lay / 2.1 - Math.floor(lay / 2.1), some = smooth(-.25, .35, nz.n(X / 13, y / 9, Z / 13 + 40)), ledge = (.3 + 2.3 * some) * (1 - q) * smooth(0, .12, q) + .55 * (1 - some) * (1 - q2) * smooth(0, .2, q2) - 1.3 * smooth(.16, 0, Math.abs(nz.n(X / 7.5, y / 40, Z / 7.5 + 9))), small = 1.1 * nz.fbm(X / 3.1, y / 3.6, Z / 3.1, 4) + .9 * (nz.ridge(X / 5, y / 6, Z / 5, 3) - .4);
				const d = (big + but) * mix(mix(1, .5, wall), .05, inside) + (ledge + small) * mix(1, .42, inside), tear = inside * (.55 * Math.sin(p.z / 5 + y / 13) + .4 * nz.n(1, y / 6, p.z / 6)), k = i * (rows + 1) + j;
				pos[k * 3] = X + nx * d + tear; pos[k * 3 + 1] = y; pos[k * 3 + 2] = Z + nzz * d; cav[k] = clamp(.62 + (ledge - 1) * .16 + small * .3 + but * .07, .12, 1);
			}
		}
		const w = rows + 1, g3 = (k, a, b) => [pos[b * 3] - pos[a * 3], pos[b * 3 + 1] - pos[a * 3 + 1], pos[b * 3 + 2] - pos[a * 3 + 2]];
		for (let i = 0; i <= S; i++) for (let j = 0; j <= rows; j++) { const k = i * w + j, A = g3(k, Math.max(0, i - 1) * w + j, Math.min(S, i + 1) * w + j), B = g3(k, i * w + Math.max(0, j - 1), i * w + Math.min(rows, j + 1)), n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...n) * s || 1; nor.set([n[0] / l, n[1] / l, n[2] / l], k * 3); }
		const P = new THREE.BufferAttribute(pos, 3), Q = new THREE.BufferAttribute(nor, 3), C = new THREE.BufferAttribute(cav, 1);
		for (let i0 = 0; i0 < S; i0 += 100) { const ix = []; for (let i = i0; i < Math.min(S, i0 + 100); i++) for (let j = 0; j < rows; j++) { const a = i * w + j, b = a + w; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', Q); g.setAttribute('cav', C); g.setIndex(ix); const box = new THREE.Box3(); for (const k of ix) box.expandByPoint(V(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, rockM); gorge.add(m); }
	};
	const rockM = own('attribute float cav; varying vec3 w, n; varying float cv; void main(){ cv = cav; n = normal; w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `
		uniform vec3 sunG; varying vec3 w, n; varying float cv;
		void main(){ vec3 N = normalize(n); float D = distance(w, cameraPosition), near = exp(-D / 70.), inside = smoothstep(6., 3., abs(w.x)) * smoothstep(${ZS + 6}., ${ZS}., w.z);
			float lay = w.y + (w.z + w.x * .6) * .3 + kn(w * .06) * 5., a = kf(w * .33), b = kf(w * 1.7 + 4.), c = D < 60. ? kf(w * 6.1) : .5, band = kn(vec3(lay * 1.35, 3., w.z * .02)), thin = kn(vec3(lay * 6., 9., w.z * .05)), crack = smoothstep(.0, .09, abs(kn(w * vec3(.5, .16, .5) + a) - .5));
			vec3 M = bumped(N, w, (a * 1.3 + b * .42 + c * .1 * near + thin * .16 + crack * .14) * mix(1., 1.25, inside) * exp(-D / 260.));
			vec3 col = mix(vec3(.115, .1, .1), vec3(.3, .215, .155), band); col = mix(col, vec3(.42, .27, .16), smoothstep(.6, .85, a) * .55); col *= (.55 + .55 * b + .35 * c) * (.72 + .4 * thin) * mix(.5, 1., crack);
			float wet = smoothstep(.56, .72, kf(vec3(w.x * .45 + w.z * .45, w.y * .035, 7.))); col *= 1. - .5 * wet; float ice = smoothstep(.62, .75, kf(vec3(w.x * .3 + w.z * .33, w.y * .05, 2.))) ; col = mix(col, vec3(.42, .6, .72), ice * .75);
			float snow = smoothstep(.42, .56, M.y * .35 + N.y * .75 + (b - .5) * .4 + (a - .5) * .5 + .12 * smoothstep(0., 60., w.y)); snow = max(snow, .8 * smoothstep(.62, .74, b * .45 + a * .65) * smoothstep(.0, .5, N.y + .2) * smoothstep(-20., 30., w.y)); col = mix(col, vec3(.86, .89, .94), snow);
			float ao = mix(cv, 1., .25 + .3 * snow), up = smoothstep(-46., 66., w.y); vec3 v = normalize(cameraPosition - w);
			vec3 amb = mix(vec3(.045, .07, .14), vec3(.36, .5, .86), up * up * .85 + .15 * up) * (.55 + .45 * M.y) * ao + vec3(.2, .11, .055) * (.3 + .7 * up) * ao;
			float s = gs(w + N * .25), l = max(dot(M, sunG), 0.); vec3 o = col * (sunC * l * s * 1.15 + amb);
			vec3 to = vec3(0., w.y, ${ZS}.) - w; float dz = max(w.z - (${ZS}.), 0.); o += col * vec3(1.7, .95, .5) * (1. - inside) * exp(-dz / 26.) * smoothstep(-.25, .9, dot(M, normalize(to + 1e-3))) * smoothstep(26., 2., abs(w.x)) * .8;
			float gone = clamp((w.z - (${ZX}.)) / ${ZS - ZX}., 0., 1.); o += col * inside * vec3(2.0, 1.15, .62) * (exp(-gone * 3.6) * (.03 + 1.7 * max(-M.z, 0.)) + .012);
			vec3 hv = normalize(v + mix(sunG, vec3(0., 0., -1.), inside)); o += (ice * .9 + wet * .25) * pow(max(dot(M, hv), 0.), 50.) * mix(sunC * s, vec3(1.6, 1., .6) * exp(-gone * 3.), inside) * .6;
			gl_FragColor = vec4(airOver(o, w, 0.), 1.); }`, { side: THREE.DoubleSide });
	wallAt(-1); wallAt(1);
	{ // which places the sun reaches, seen once from the sun
		const cam = new THREE.OrthographicCamera(-330, 330, 90, -90, 0, 420); cam.position.copy(SUN).multiplyScalar(210).add(V(0, 8, -60)); cam.lookAt(0, 8, -60); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
		const rt = new THREE.WebGLRenderTarget(3072, 1024, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), s = new THREE.Scene(), r = film.renderer; s.add(gorge); s.overrideMaterial = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(gl_FragCoord.z, 0., 0., 1.); }' });
		r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(); r.render(s, cam); r.setRenderTarget(null); scene.add(gorge); G.sunM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); G.tSun.value = rt.texture;
	}
	{ // reflections for the aeroplane: the same sky over cloud
		const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: G, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: HEAD + 'varying vec3 d; void main(){ vec3 n = normalize(d); gl_FragColor = vec4(n.y > 0. ? skyCol(n) : mix(vec3(.5, .45, .5), vec3(.2, .24, .36), smoothstep(0., -.5, n.y)), 1.); }' });
		s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m)); scene.environment = new THREE.PMREMGenerator(film.renderer).fromScene(s, 0, .1, 50).texture;
	}

	/* ---- the aeroplane, nose towards -z ---- */
	const uSunny = { value: 0 }, uFill = { value: V() }, uEdge = { value: V() };
	const M = o => { const m = mat({ ...o, uniforms: { ...G, uFill, uEdge, uSunny, ...o.uniforms }, head: (o.head ?? '') + 'uniform vec3 uFill, uEdge; uniform float uSunny;', paint: (o.paint ?? '') + ' { vec3 vn = normalize(vNormal); vn.z = abs(vn.z); glow += diffuseColor.rgb * uFill * (.12 + .88 * pow(max(dot(vn, normalize(vec3(-.45, .75, .5))), 0.), 1.3)) + (diffuseColor.rgb + .06) * uEdge * pow(1. - vn.z, 4.); }' }), was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was(s, r); s.fragmentShader = s.fragmentShader.replace('uniform vec2 kitScreen;\nvoid main() {', AIR + '\nuniform vec2 kitScreen;\nvoid main() {').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n float g_ = max(gs(kitW), uSunny); reflectedLight.directDiffuse *= g_; reflectedLight.directSpecular *= g_; clearcoatSpecularDirect *= g_;').replace('#include <fog_fragment>', 'gl_FragColor.rgb = airOver(gl_FragColor.rgb, kitW, 0.);'); if (!o.clearcoat) s.fragmentShader = s.fragmentShader.replace('clearcoatSpecularDirect *= g_;', ''); }; return m; };
	const plane = new THREE.Group(), body = new THREE.Group(); plane.rotation.order = 'YXZ'; scene.add(plane); plane.add(body);
	const RED = 'vec3(.46, .022, .003)', CREAM = 'vec3(.82, .72, .52)', LINE = 'float line(float x, float w){ return smoothstep(w, w * .4, abs(x)); }';
	const paint = (mark, lines) => `float seam = clamp(${lines}, 0., 1.); diffuseColor.rgb = mix(${RED}, ${CREAM}, clamp(${mark}, 0., 1.)); float worn = smoothstep(.62, .8, kf(kitP * vec3(2., 2., 5.)) * .6 + height * .45); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .4, .37), worn * .55); diffuseColor.rgb *= 1. - .6 * seam; height -= seam * .7; rough_ = mix(rough_, .55, worn);`;
	const skin = (mark, lines) => M({ color: 0xffffff, rough: .3, vary: .1, bump: .12, scale: 2.4, clearcoat: .22, clearcoatRoughness: .2, specularIntensity: .55, side: THREE.DoubleSide, head: LINE, paint: paint(mark, lines) });
	const loft = (rings, closed = true) => { const n = rings[0].length, pos = rings.flat(2), ix = []; for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (!closed && j === n - 1) continue; ix.push(a, b, a + n, b, b + n, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
	const spline = list => { const k = list[0].map((_, d) => keys(list.map(r => [r[0], r[d]]))); return z => k.map(f => f(z)); };
	// fuselage: z, half width, half height, middle
	const hull = spline([[-1.62, .6, .6, 0], [-1, .64, .66, 0], [-.2, .6, .68, .0], [.7, .5, .6, .02], [1.7, .31, .41, .08], [2.6, .15, .25, .14], [3.12, .035, .14, .19]]);
	mesh(loft(Array.from({ length: 60 }, (_, i) => { const z = mix(-1.62, 3.12, i / 59), [, w, h, y] = hull(z); return Array.from({ length: 44 }, (_, j) => { const a = j / 44 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = .82; return [Math.sign(c) * Math.abs(c) ** p * w, y + Math.sign(s) * Math.abs(s) ** p * h, z]; }); })), skin('smoothstep(.012, .0, abs(kitP.y - .1 - kitP.z * .035) - .1 * smoothstep(2.6, -1.4, kitP.z) - .015)', 'line(kitP.z + .95, .012) + line(kitP.z - .95, .012) + line(kitP.z - 1.75, .01) + line(kitP.y + .22, .008) * step(kitP.z, .9)'), { parent: body });
	const steel = M({ color: 0xc9ccd0, rough: .2, metal: 1, vary: .1, bump: .05 }), dark = M({ color: 0x15161a, rough: .55, metal: .5, bump: .3, scale: 8 }), black = M({ color: 0x0b0b0c, rough: .75, bump: .3, scale: 9 }), leather = M({ color: 0x4a2413, rough: .55, bump: .5, scale: 12, vary: .3 }), cream = M({ color: 0xe0d2b0, rough: .4, bump: .1, clearcoat: .5 });
	// engine: cowl, nine cylinders, spinner, propeller
	mesh(new THREE.LatheGeometry([[.5, .02], [.56, -.03], [.63, 0], [.69, .1], [.725, .3], [.73, .62], [.7, .84], [.655, .86], [.65, .6], [.64, .2], [.56, .06], [.5, .02]].map(p => new THREE.Vector2(...p)), 72).rotateX(Math.PI / 2), skin('smoothstep(-2.12, -2.14, kitP.z)', 'line(kitP.z + 1.72, .012) + line(fract(atan(kitP.y, kitP.x) * .9549) - .5, .012) * step(-2.1, kitP.z)'), { at: [0, 0, -2.36], parent: body });
	mesh(new THREE.CircleGeometry(.62, 40).rotateY(Math.PI), black, { at: [0, 0, -1.75], parent: body }); mesh(new THREE.SphereGeometry(.2, 24, 16), dark, { at: [0, 0, -2.1], size: [1, 1, 1.1], parent: body });
	const fins = [], heads = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 7; k++) fins.push({ at: [c * (.26 + k * .035), s * (.26 + k * .035), -2.02], turn: [0, 0, a - Math.PI / 2], size: [.105, .016, .105] }); heads.push({ at: [c * .36, s * .36, -2.02], turn: [0, 0, a - Math.PI / 2], size: [.08, .3, .08] }); }
	many(new THREE.CylinderGeometry(1, 1, 1, 20), steel, fins, body); many(new THREE.CylinderGeometry(1, 1, 1, 16), dark, heads, body);
	const prop = new THREE.Group(); prop.position.set(0, 0, -2.42); body.add(prop); mesh(new THREE.LatheGeometry([[0, -.34], [.07, -.31], [.13, -.22], [.165, -.08], [.175, .06], [0, .06]].map(p => new THREE.Vector2(...p)), 40).rotateX(Math.PI / 2), steel, { parent: prop });
	const wood = M({ color: 0xffffff, rough: .3, clearcoat: 1, clearcoatRoughness: .1, bump: .05, side: THREE.DoubleSide, paint: 'float rr = length(kitP.xy); diffuseColor.rgb = mix(mix(vec3(.2, .075, .025), vec3(.36, .15, .05), kn(vec3(kitP.x * 40., kitP.y * 3., 1.))), vec3(.9, .55, .06), smoothstep(1.02, 1.04, rr));' });
	for (const s of [0, Math.PI]) { const g = loft(Array.from({ length: 24 }, (_, i) => { const u = i / 23, r = mix(.1, 1.17, u), c = .15 * Math.sin(Math.PI * Math.min(1, .16 + u * .82)) ** .7 + .01, tw = mix(1.0, .32, u); return Array.from({ length: 14 }, (_, j) => { const a = j / 14 * Math.PI * 2, x = Math.cos(a) * c, y = Math.sin(a) * mix(.045, .012, u); return [x * Math.cos(tw) - y * Math.sin(tw), r, x * Math.sin(tw) + y * Math.cos(tw)]; }); })); const b = mesh(g, wood, { parent: prop }); b.rotation.z = s; }
	const disc = mesh(new THREE.RingGeometry(.2, 1.17, 64, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { p: { value: 1 } }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float p; void main(){ float r = length(q), a = atan(q.y, q.x); gl_FragColor = vec4(mix(vec3(.5, .42, .36), vec3(1.3, .8, .2), smoothstep(1.03, 1.05, r)) * p, (.035 + .05 * pow(.5 + .5 * sin(a * 2. + 1.), 3.) + .035 * smoothstep(1.06, 1.1, r)) * smoothstep(1.17, 1.12, r)); }' }), { at: [0, 0, -2.43], parent: body, shadow: false }); disc.renderOrder = 7;
	// wings and tail
	const foil = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, x = .5 - .5 * Math.cos(a), t = .6 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4); return [x, (a < Math.PI ? 1 : -.55) * t * 1.15 + .05 * x * (1 - x)]; });
	const wing = (span, root, tip, lead, sweep, dihedral, thick, up) => Array.from({ length: 40 }, (_, i) => { const u = 1 - (1 - i / 39) ** 1.7, c0 = mix(root, tip, u), r = Math.sqrt(Math.max(.0004, 1 - (Math.max(0, u - .72) / .28) ** 2.2)), c = c0 * r, z0 = lead + sweep * u + (c0 - c) * .55; return foil.map(([x, y]) => { const s = u * span, h = y * c * thick + s * dihedral; return up ? [y * c * thick, s, z0 + x * c] : [s, h, z0 + x * c]; }); });
	const wingM = skin('step(2.95, abs(kitP.x)) * step(abs(kitP.x), 3.38) + smoothstep(-.93, -.95, kitP.z - abs(kitP.x) * .075) * .0', 'line(kitP.z - .32 + abs(kitP.x) * .06, .014) * step(1.5, abs(kitP.x)) * step(abs(kitP.x), 3.45) + line(abs(kitP.x) - 1.5, .012) * step(.3, kitP.z) + line(fract(kitP.x * 1.6) - .5, .012) * .5 + line(kitP.z + .62, .007) * .7');
	for (const s of [-1, 1]) { mesh(loft(wing(SPAN, 1.85, 1.15, -1.12, .28, .085, 1, false)), wingM, { at: [0, -.42, 0], size: [s, 1, 1], parent: body }); mesh(loft(wing(1.42, .95, .55, 2.2, .24, .02, .75, false)), skin('step(1.05, abs(kitP.x))', 'line(kitP.z - 2.78, .014) + line(fract(kitP.x * 2.) - .5, .012) * .5'), { at: [0, .2, 0], size: [s, 1, 1], parent: body }); }
	mesh(loft(wing(1.2, 1.15, .55, 2.05, .5, 0, .7, true)), skin('step(.62, kitP.y) * step(kitP.y, .9)', 'line(kitP.z - 2.82, .014) * step(.1, kitP.y)'), { at: [0, .2, 0], parent: body });
	// wheels in their spats
	for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.08, -.42, -.55); body.add(g); mesh(new THREE.SphereGeometry(1, 32, 24), skin('0.', 'line(kitP.y, .012)'), { at: [s * .08, -.72, .1], size: [.15, .29, .55], parent: g }); mesh(new THREE.TorusGeometry(.2, .075, 14, 32).rotateY(Math.PI / 2), black, { at: [s * .08, -.86, 0], parent: g }); mesh(new THREE.CylinderGeometry(.045, .06, .75, 12), cream, { at: [s * .03, -.32, .04], size: [1, 1, 2.6], parent: g }); mesh(new THREE.CylinderGeometry(.013, .013, 1.0, 6), steel, { at: [-s * .28, -.35, .05], turn: [0, 0, -s * .8], parent: g }); }
	for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(.045, .04, .28, 12, 1, true).rotateX(Math.PI / 2), dark, { at: [s * .64, -.3 + i * .12, -1.42], turn: [0, s * .3, 0], parent: body });
	// cockpit and pilot
	mesh(new THREE.SphereGeometry(1, 32, 20), skin('0.', 'line(kitP.x, .02) * .5'), { at: [0, .54, 1.0], size: [.25, .3, .95], parent: body });
	mesh(new THREE.SphereGeometry(1, 32, 16), black, { at: [0, .62, .12], size: [.34, .075, .5], parent: body }); mesh(new THREE.TorusGeometry(.34, .045, 12, 44).rotateX(Math.PI / 2), leather, { at: [0, .66, .12], size: [1, 1, 1.45], parent: body });
	const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe0ea, transparent: true, opacity: .1, roughness: .02, metalness: .1, envMapIntensity: .8, side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(.25, .32, .24, 28, 1, true, Math.PI * .68, Math.PI * .64), glass, { at: [0, .79, -.06], parent: body, shadow: false }); mesh(new THREE.TorusGeometry(.24, .013, 8, 28, Math.PI * .64).rotateX(Math.PI / 2).rotateY(Math.PI * .82), steel, { at: [0, .91, -.06], parent: body });
	const pilot = new THREE.Group(); pilot.position.set(0, .72, .2); body.add(pilot); const face = M({ color: 0xa8653f, rough: .5, bump: .06, vary: .05 }), wool = M({ color: 0xe9dcc0, rough: .95, bump: 1, scale: 16 }), silk = M({ color: 0xffa312, rough: .55, bump: .25, scale: 9, side: THREE.DoubleSide, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(0xffd080) });
	mesh(new THREE.CapsuleGeometry(.2, .18, 6, 20), leather, { size: [1.25, 1, .85], parent: pilot }); mesh(new THREE.TorusGeometry(.15, .07, 12, 28).rotateX(Math.PI / 2), wool, { at: [0, .2, 0], turn: [.1, 0, 0], parent: pilot });
	const head = new THREE.Group(); head.position.set(0, .4, -.02); pilot.add(head); mesh(new THREE.SphereGeometry(.165, 32, 24), face, { size: [.92, 1.08, 1], parent: head }); mesh(new THREE.SphereGeometry(.182, 32, 24, 0, 6.3, 0, 1.9), leather, { at: [0, .012, .02], size: [.96, 1.08, 1], turn: [.42, 0, 0], parent: head });
	const lens = M({ color: 0x16222c, rough: .04, metal: .7, bump: 0, vary: 0, clearcoat: 1 }); for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(.055, .010, 10, 26), steel, { at: [s * .064, .035, -.158], turn: [0, s * -.28, 0], parent: head }); mesh(new THREE.SphereGeometry(.054, 20, 14), lens, { at: [s * .064, .035, -.15], size: [1, 1, .45], turn: [0, s * -.28, 0], parent: head }); mesh(new THREE.SphereGeometry(.05, 14, 12), leather, { at: [s * .16, -.02, .02], size: [.5, 1, .9], parent: head }); }
	mesh(new THREE.TorusGeometry(.178, .014, 8, 40).rotateX(Math.PI / 2), black, { at: [0, .045, .015], size: [.98, 1, 1.02], turn: [-.06, 0, 0], parent: head }); mesh(new THREE.SphereGeometry(.026, 12, 10), face, { at: [0, -.02, -.172], size: [.9, 1.3, 1], parent: head }); mesh(new THREE.CapsuleGeometry(.014, .055, 4, 10).rotateZ(Math.PI / 2), M({ color: 0x2a120a, rough: .7 }), { at: [0, -.075, -.152], parent: head });
	mesh(new THREE.TorusGeometry(.145, .05, 12, 28).rotateX(Math.PI / 2), silk, { at: [0, .27, 0], turn: [-.12, 0, 0], parent: pilot });
	const strip = (n, k) => { const g = new THREE.PlaneGeometry(1, 1, k, n); g.userData = { n, k }; const m = mesh(g, silk, { parent: body }); m.frustumCulled = false; return m; }, tails = [strip(48, 5), strip(40, 5)];
	const flap = (m, t, q, len, wide) => { const { n, k } = m.geometry.userData, p = m.geometry.attributes.position; for (let i = 0; i <= n; i++) { const u = i / n, a = u ** .8, ph = 21 * t - u * 7.5 + q, x = .1 + q * .09 + a * .3 * Math.sin(ph) + a * .12 * Math.sin(ph * 1.7 + 2), y = 1.02 + .1 * u + a * .13 * Math.sin(ph * .8 + 1) + u * .22, z = .3 + u * len * (1 - .06 * Math.sin(ph)), tw = .5 + q * .4 + .9 * u * Math.sin(ph * .6 + 1.3); for (let j = 0; j <= k; j++) { const s = (j / k - .5) * wide * mix(.45, 1, smooth(0, .3, u)), c = .05 * Math.sin(j / k * 6.3 + ph); p.setXYZ(i * (k + 1) + j, x + s * Math.sin(tw) + c * Math.cos(tw), y + s * Math.cos(tw) - c * Math.sin(tw), z); } } p.needsUpdate = true; m.geometry.computeVertexNormals(); };

	const sun = new THREE.DirectionalLight(new THREE.Color(1, .6, .29), 9.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; scene.add(sun, sun.target); const lamp = { light: sun, home: V(), size: .35 };
	const hemi = new THREE.HemisphereLight(0xd6d2de, 0x7a6048, 1); scene.add(hemi);

	/* ---- the flight: everything follows from t ---- */
	const pace = keys([[0, 78], [CUT, 78], [3.5, 80], [3.95, 60], [4.2, 26], [4.75, 26], [5.1, 80], [5.6, 72], [8.5, 58]]), track = [0]; for (let i = 0; i < 9 * 480; i++) track.push(track[i] + pace(i / 480) / 480);
	const gone = t => { const x = clamp(t * 480, 0, track.length - 2), i = x | 0; return track[i] + (track[i + 1] - track[i]) * (x - i); }, IN = 4.05, off = ZS + gone(IN) + 1.5, zAt = t => off - gone(t);
	let OUT = IN; while (zAt(OUT) > ZX - 1) OUT += 1 / 480;
	const height = keys([[0, -3], [1, -5.5], [CUT, -2], [2.6, -6.5], [3.3, 0], [4, 3], [5.1, 3], [5.9, 6], [7, 10], [8.5, 13]]), side = keys([[0, 1], [1, -3], [CUT, 3], [2.7, -4], [3.4, 0], [4, 0], [5.1, 0], [6, 4], [7, 5], [8.5, 0]]);
	const roll = keys([[0, -.5], [.7, .2], [1.4, .62], [CUT, .25], [2.45, -.75], [3.0, -.2], [3.3, .22], [3.55, .3], [3.98, -1.68], [4.2, -1.55], [4.6, -1.57], [OUT, -1.57], [OUT + .5, .42], [OUT + 1, .1], [OUT + 1.7, .3], [8.5, -.12]]);
	const place = t => { const z = zAt(t); return V(xc(z) + side(t), height(t) + .15 * Math.sin(t * 5.1), z); };
	const pose = t => { const p = place(t), a = place(t - .03), b = place(t + .03), d = b.sub(a); return { p, yaw: Math.atan2(-d.x, -d.z) * .8, pitch: Math.atan2(d.y, -d.z) + .03, roll: roll(t) + .02 * Math.sin(t * 13) }; };
	const pin = new THREE.Object3D(); pin.rotation.order = 'YXZ'; const tip = (t, s, x = SPAN, z = .1) => { const { p, yaw, pitch, roll } = pose(t); pin.position.copy(p); pin.rotation.set(pitch, yaw, roll); pin.updateMatrixWorld(); return pin.localToWorld(V(s * x, -.1, z)); };

	/* ---- trails, torn mist, snow ---- */
	const TN = 64, trail = new THREE.BufferGeometry(); trail.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 4 * 3), 3)); trail.setAttribute('q', new THREE.BufferAttribute(new Float32Array(TN * 4 * 2), 2)); { const ix = []; for (let s = 0; s < 2; s++) for (let i = 0; i < TN - 1; i++) { const a = (s * TN + i) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } trail.setIndex(ix); }
	const trailM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color() }, uTime: U.time }, vertexShader: 'attribute vec2 q; varying vec2 v; varying vec3 w; void main(){ v = q; w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: NOISE + 'varying vec2 v; varying vec3 w; uniform vec3 c; void main(){ float n = kn(w * vec3(3., 3., .8)); gl_FragColor = vec4(c, v.y * (1. - v.x * v.x) * (.55 + .7 * n)); }' }), trails = new THREE.Mesh(trail, trailM); trails.frustumCulled = false; trails.renderOrder = 6; scene.add(trails);
	const setTrails = (t, eye) => { const P = trail.attributes.position, Q = trail.attributes.q, long = t < CUT ? .5 : mix(.55, 1.25, smooth(OUT, OUT + 1.5, t)), power = (t < OUT ? .28 + .3 * smooth(.25, .7, Math.abs(roll(t))) : .75) * smooth(.05, .25, t); for (let s = 0; s < 2; s++) { let last; for (let i = 0; i < TN; i++) { const u = i / (TN - 1), a = u * long, p = tip(t - a, s * 2 - 1); p.y -= a * .5; p.x += .12 * a * Math.sin(p.z * .5 + s * 2); const d = last ? p.clone().sub(last) : V(0, 0, 1), e = d.cross(eye.clone().sub(p)).normalize().multiplyScalar(.022 + .16 * a); last = p; for (let k = 0; k < 2; k++) { const m = (s * TN + i) * 2 + k, g = k * 2 - 1; P.setXYZ(m, p.x + e.x * g, p.y + e.y * g, p.z + e.z * g); Q.setXY(m, g, power * (1 - u) ** 1.4 * smooth(0, .03, u)); } } } P.needsUpdate = Q.needsUpdate = true; };
	const q = rng(9), rnd = Array.from({ length: 700 }, () => [q(), q(), q(), q(), q(), q()]);
	let lensZ = 0; const clear = z => smooth(1.5, 7, Math.abs(lensZ - z));
	const torn = puffs(260, (i, t) => { const [a, b, c, d, e, f] = rnd[i], life = .5 + .5 * a, n = Math.floor(t / life + b), born = (n - b) * life, age = t - born; if (born < -.6 || born > IN - .3) return null; const s = i % 2 ? 1 : -1, p = tip(born, s, SPAN * (.75 + .3 * c)), wet = smooth(-2, -8, p.y); if (wet <= 0) return null; return { at: p.add(V((d - .5) * 2.4 * age + s * age, (e - .3) * 2.2 * age, -9 * age * f)), size: .25 + age * (1.5 + d), alpha: .32 * wet * (1 - age / life) * smooth(0, .08, age) * clear(p.z) }; }, { color: new THREE.Color(.42, .54, .78), softness: 1 });
	const passAt = z => { let a = 0, b = 8.5; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (zAt(m) > z) a = m; else b = m; } return a; }, shed = rnd.slice(0, 420).map(r => { const z = mix(ZS + 2, ZX, r[0]); return { r, z, at: passAt(z) - .03, s: r[1] < .5 ? -1 : 1 }; });
	const dust = puffs(420, (i, t) => { const { r, z, at, s } = shed[i], age = t - at, life = .6 + .9 * r[5]; if (age < 0 || age > life) return null; const bit = i % 3 === 0; return { at: V(s * (1.9 - (bit ? 1.1 : .7) * r[3] * easeOut(age / .5, 2)), 3 + (r[2] - .5) * 11 - (bit ? 3.5 : 1.2) * age * age - age * .4, z - 9 * r[4] * easeOut(age / .8, 2)), size: bit ? .035 + .05 * r[4] : .22 + age * (.9 + r[4]), alpha: (bit ? .9 : .3) * (1 - age / life) * smooth(0, .05, age) * clear(z) }; }, { color: new THREE.Color(.95, .7, .52), softness: .95 });
	const burst = puffs(330, (i, t) => { const [a, b, c, d, e, f] = rnd[i + 300], age = t - OUT + .06 - a * .07, life = .7 + 1.1 * b; if (age < 0 || age > life) return null; const s = c < .5 ? -1 : 1, k = easeOut(age / 1.1, 3), fine = i % 3 === 0; return {  at: V(s * (1.8 + 9 * d * d * k), 3 + (e - .5) * (13 + 10 * k) - 1.6 * age * age, ZX - 2 - (4 + 34 * f) * k), size: fine ? .05 + .06 * d : .5 + (1.6 + 2.6 * d) * k, alpha: (fine ? .9 : .27) * (1 - age / life) ** 1.3 * clear(ZX - 2 - (4 + 34 * f) * k) }; }, { color: new THREE.Color(1.5, .98, .62), softness: 1 });
	scene.add(torn, dust, burst);
	const flakes = rain({ count: 2000, box: [30, 20, 60], fall: .7, wind: [-.6, 9], length: .17, width: .009, color: new THREE.Color(1.3, 1.1, .95), alpha: .55 }); scene.add(flakes);
	// Snow blown off the summits: a sheet of streaming noise tied to each high crest.
	{ const crest = [], used = (x, z) => crest.some(c => Math.hypot(c[0] - x, c[2] - z) < 95), all = []; for (let j = 4; j < N - 4; j += 2) for (let i = 4; i < N - 4; i += 2) { const k = j * N + i; if (H[k] > 230 && H[k] >= Math.max(H[k - 2], H[k + 2], H[k - 2 * N], H[k + 2 * N])) all.push([(i - N / 2) * cell, H[k], -j * cell]); } all.sort((a, b) => b[1] - a[1]); for (const c of all) if (crest.length < 34 && !used(c[0], c[2])) crest.push(c);
		const g = new THREE.InstancedBufferGeometry(); g.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]), 3)); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(crest.flatMap(([x, y, z], i) => [x, y + FOOT, z + RZ, .4 + .6 * (y / TALL)])), 4)); g.instanceCount = crest.length;
		const m = own('attribute vec4 at; varying vec2 v; varying vec3 w; varying float k; void main(){ v = position.xy; k = at.w; w = at.xyz + vec3(-(position.x * 1.08 - .08) * 330. * at.w, (position.y - .42) * 120. * at.w + position.x * 26., 10.); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', `varying vec2 v; varying vec3 w; varying float k; void main(){ float y = (v.y - .42) / (.1 + v.x * .55), n = kf(vec3(v.x * 5. + uTime * .55, v.y * 9. - v.x * 2., k * 90.)), a = smoothstep(1., .1, abs(y)) * smoothstep(0., .07, v.x) * pow(1. - v.x, 1.5) * smoothstep(.3, .75, n); float D = distance(w, cameraPosition); gl_FragColor = vec4(mix(skyCol(normalize(w - cameraPosition)), sunC * .72, exp(-D / 5200.)), a * .62); }`, { transparent: true, side: THREE.DoubleSide }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); }

	/* ---- cameras ---- */
	const camA = keys([[0, [3.0, -.7, -6.6]], [.7, [2.8, .1, -8]], [1.4, [-.6, 1.3, -10.5]], [CUT + .05, [-4.6, 2.2, -11.5]]]);
	const camB = keys([[CUT - .05, [3.5, 3.4, 13.5]], [2.8, [1.6, 2.7, 16]], [3.5, [0, 1.8, 15]], [4.15, [0, .5, 10.5]], [OUT, [.0, .3, 9.6]], [OUT + .7, [1.4, 1.6, 15]], [OUT + 1.8, [1.5, 4.4, 19]], [8.5, [.5, 8.5, 24]]]), look = keys([[CUT, [0, .5, -14]], [3.6, [0, .8, -20]], [OUT, [0, .2, -20]], [OUT + .8, [-1.2, 4, -30]], [8.5, [-3.5, 5, -40]]]), hold = keys([[CUT, .5], [3.4, .8], [4, 0], [OUT + .2, 0], [OUT + 1, .8], [8.5, 1]]);
	const eyeAt = t => { const p = place(t); if (t < CUT - 1e-4) return p.add(camA(t)); const o = camB(t), z = p.z + o.z; return V((t < IN - .4 ? mix(p.x, xc(z), .45) : p.x * hold(t)) + o.x, p.y + o.y, z); };
	return {
		sound: [
			{ t: 0, s: 'engine', gain: 0.35, dur: 4.2, pitch: 1.4 },
			{ t: 0.55, s: 'whoosh', gain: 0.5, dur: 1, pan: 0.3 },
			{ t: 2.35, s: 'whoosh', gain: 0.5, dur: 1, pan: -0.3 },
			{ t: 3.85, s: 'whoosh', gain: 0.6, dur: 0.9 },
			{ t: 4.4, s: 'crunch', gain: 0.4 },
			{ t: 4.5, s: 'flap', gain: 0.5 },
			{ t: 4.7, s: 'flap', gain: 0.45 },
			{ t: 5.05, s: 'riser', gain: 0.4, dur: 1.6 },
			{ t: 5.08, s: 'hit', gain: 0.9 },
			{ t: 5.1, s: 'puff', gain: 0.7 },
			{ t: 5.2, s: 'engine', gain: 0.14, dur: 3, pitch: 1.2, far: 0.8 },
		], room: 'outside',
		music: { style: 'epic', gain: .5 }, ambience: [{ s: 'wind', gain: .35 }],
		duration: 8.5, scene, clear: 0x31405c, glow: 1.25, lamps: [lamp],
		update(t) {
			const { p, yaw, pitch, roll } = pose(t), open = smooth(ZS + 8, ZX - 4, p.z); plane.position.copy(p); plane.rotation.set(pitch, yaw, roll); prop.rotation.z = -t * 171; flap(tails[0], t, 0, 2.2, .2); flap(tails[1], t + .13, 1, 1.75, .18);
			head.rotation.set(-.05 + .03 * Math.sin(t * 9), t < CUT ? mix(-.35, .35, smooth(.5, 1.3, t)) : .1 * Math.sin(t * 3), -roll * .22);
			const d = SUN.clone().lerp(SUN2, open).normalize(); lamp.home.copy(d).multiplyScalar(30).add(p); sun.target.position.copy(p); hemi.intensity = mix(.5, .7, open); scene.environmentIntensity = mix(.24, .48, open) * (1 - .45 * smooth(ZS + 40, ZS, p.z) * (1 - open));
			uSunny.value = t < CUT ? smooth(-.1, .02, t) * smooth(.85, .7, t) + smooth(1.2, 1.32, t) : 0; const near = smooth(ZS + 100, ZS + 5, p.z) * (1 - open * .8); uFill.value.set(.2, .17, .17).multiplyScalar(1 + near * .25); uEdge.value.set(1.1, .66, .36).multiplyScalar(near); disc.material.uniforms.p.value = mix(.35, 1, open); trailM.uniforms.c.value.setRGB(...(p.z > ZS ? [.62, .74, 1] : [1.7, 1.3, 1]));
			const eye = eyeAt(t); lensZ = eye.z; setTrails(t, eye); torn.set(t); dust.set(t); burst.set(t); flakes.visible = zAt(t) > ZX - 10; dome.position.set(0, 0, p.z);
			// near rock first, so what it hides is never shaded
			behind.visible = t < CUT; ahead.visible = t >= CUT; for (const c of gorge.children) { c.renderOrder = 1 + Math.min(.98, c.geometry.boundingBox.distanceToPoint(eye) / 600); c.visible = t < OUT + .6; }
		},
		camera(t) {
			const p = place(t), eye = eyeAt(t), rush = drift(t, .05, 5).add(drift(t, .02, 23, 4).multiplyScalar(smooth(8, 5, t))), hit = Math.exp(-Math.max(0, t - OUT) * 5) * smooth(OUT - .05, OUT, t); rush.add(V(Math.sin(t * 41), Math.cos(t * 47), 0).multiplyScalar(.07 * hit)); eye.add(rush);
			if (t < CUT - 1e-4) return { eye, target: p.clone().add(V(0, .15, -.3)).add(rush.multiplyScalar(.4)), fov: 48, roll: -roll(t) * .12, aperture: .02, focus: eye.distanceTo(p) - 1.6 };
			const target = p.clone().multiply(V(t < IN - .4 ? 1 : hold(t), 1, 1)).add(look(t)); if (t < IN - .4) target.x = mix(p.x, xc(p.z - 25), .5);
			return { eye, target, fov: mix(54, 60, smooth(OUT - .1, OUT + .25, t)) - 1.5 * smooth(OUT + .6, 8.5, t), roll: roll(t) * .1 * (t > OUT ? .8 : 1), aperture: .01, focus: eye.distanceTo(p) };
		},
		grade(t) { const o = smooth(OUT - .02, OUT + .12, t), flash = .55 * Math.exp(-Math.max(0, t - OUT) * 3.6) * o; return { exposure: mix(1.3, .72, o) * (1 + flash), bloom: mix(.5, .4, o) - .2 * smooth(IN - .7, IN, t) * (1 - o), vignette: mix(.5, .38, o), saturation: 1.16, contrast: 1.12, lift: [0, .006, .02], grain: .03, fade: smooth(8.5, 8.36, t) }; },
	};
};
