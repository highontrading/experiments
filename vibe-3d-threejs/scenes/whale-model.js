import * as THREE from 'three';
import { V, rng, keys, mat, mesh, many, clamp, mix, smooth } from '../src/kit.js';

/* A humpback whale and a wooden fishing boat, both shaped by formula. */

export const L = 26, S0 = .45;                                   // length in metres; the point of the body that the pose moves
const curve = list => { const f = keys(list); return s => f(clamp(s)); };
const wide = curve([[0, .012], [.02, .034], [.06, .052], [.12, .066], [.2, .082], [.33, .098], [.48, .09], [.62, .064], [.75, .038], [.87, .017], [.95, .011], [1, .006]]);
const topH = curve([[0, .008], [.02, .015], [.06, .022], [.12, .031], [.2, .05], [.33, .077], [.48, .078], [.62, .06], [.75, .043], [.87, .029], [.95, .017], [1, .006]]);
const lowH = curve([[0, .012], [.02, .036], [.06, .058], [.12, .073], [.2, .088], [.33, .101], [.48, .087], [.62, .061], [.75, .042], [.87, .028], [.95, .016], [1, .006]]);
const mouthA = s => mix(1.42, 1.95, smooth(.1, .235, s)) ;       // the angle of the mouth line, 0 = back, pi = belly
/** A point of the resting body: s 0 snout to 1 tail, a angle round it. */
export function skin(s, a, out = V()) {
	const sn = Math.sin(a), cs = Math.cos(a), b = Math.abs(a > Math.PI ? 2 * Math.PI - a : a), head = smooth(.26, .1, s);
	let x = wide(s) * Math.sign(sn) * Math.abs(sn) ** .86, y = cs > 0 ? topH(s) * cs ** 1.0 : lowH(s) * cs;
	const m = mouthA(s), up = smooth(m + .05, m - .05, b);
	x *= mix(1, .8, up * head); if (up < .5) x *= 1 + .06 * head;                                       // the lower jaw is wider than the upper
	const lip = Math.exp(-(((b - m) / .06) ** 2)) * smooth(.245, .2, s) * smooth(0, .02, s); x *= 1 - .09 * lip; y += .004 * lip;
	if (b < .5) y += .012 * smooth(.3, 0, b) * smooth(.2, .05, s) * smooth(0, .03, s);                   // ridge on the snout
	if (b < .5) y += .034 * smooth(.3, .0, b) * smooth(.585, .655, s) * smooth(.735, .665, s);           // small hooked back fin
	if (b < .4 && s > .7) y += .004 * smooth(.3, 0, b) * Math.max(0, Math.sin(s * 170)) * smooth(.93, .85, s);
	{ const bb = Math.PI - b, zone = smooth(1.42, 1.3, bb) * smooth(.56, .47, s) * smooth(.012, .045, s); if (zone > 0) { const gx = bb * 9.5 + .12 * Math.sin(s * 22), gr = Math.abs(gx - Math.floor(gx) - .5) * 2, k = 1 - zone * .062 * smooth(.62, .0, gr); x *= k; y *= k; } }   // throat pleats, cut into the shape
	return out.set(x * L, y * L, (S0 - s) * L);
}
const REST = `#ifdef attribute
attribute vec3 rest; attribute vec2 sa;
#endif
varying vec2 kitS;`;

function loft(rings, segs, at, closed = true) {                    // at(i 0..1, j 0..1) gives { p: Vector3, uv: [s, a] }
	const p = [], sa = [], idx = [], n = segs + 1;
	for (let i = 0; i <= rings; i++) for (let j = 0; j <= segs; j++) { const q = at(i / rings, j / segs); p.push(q.p.x, q.p.y, q.p.z); sa.push(...q.uv); }
	for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('rest', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('sa', new THREE.Float32BufferAttribute(sa, 2));
	{ const e = (i, j) => V(p[(i * n + j) * 3], p[(i * n + j) * 3 + 1], p[(i * n + j) * 3 + 2]), m = rings >> 1, c = V(); let sum = 0; for (let j = 0; j < segs; j++) c.add(e(m, j)); c.divideScalar(segs);
		for (let j = 0; j < segs; j++) { const a = e(m, j); sum += e(m + 1, j).sub(a).cross(e(m, j + 1).sub(a)).dot(a.clone().sub(c)); } if (sum < 0) for (let t = 0; t < idx.length; t += 3) [idx[t], idx[t + 1]] = [idx[t + 1], idx[t]]; }   // faces outwards
	g.setIndex(idx); g.computeVertexNormals();
	if (closed) { const N = g.attributes.normal; for (let i = 0; i <= rings; i++) { const a = i * n, b = a + segs, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
	g.setAttribute('restN', g.attributes.normal.clone()); return g;
}

/** Builds the whale. set({ arch, tail, fins: [right, left], sweep, fluke }) bends it; frame(s) gives the bent spine. */
export function makeWhale(shared) {
	const g = new THREE.Group(), W = { group: g };
	const common = { ...shared.uniforms };
	const FIN = `float under = 0.;`;
	const wet = `// sea water running off the skin, always straight down in the world
		{ float q = kn(vec3(kitP.x * 2.6 + kitP.z * 1.1, kitP.z * 2.6, kitW.y * .22 + uTime * 2.6)), q2 = kn(vec3(kitP.z * 7., kitP.x * 7., kitW.y * .5 + uTime * 5.)); float run = smoothstep(.56, .8, q * .62 + q2 * .42) * uWet;
		diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .84, .9), run * .8); rough_ = mix(rough_, .5, run); height += run * .12; glow += vec3(.10, .16, .2) * run * (.25 + uFlash * 1.5); }`;
	const under = m => { const src = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { src(s, r); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
			if (uUnder > .5) { float deep = max(0., uSea - kitW.y); vec3 T = exp(-vec3(.34, .105, .085) * deep); gl_FragColor = vec4(gl_FragColor.rgb * T, exp(-.045 * deep)); }`); }; return m; };
	const head = REST + 'uniform float uWet, uUnder, uSea, uFlash;', vertex = 'kitP = rest; kitS = sa;';
	const skinMat = under(mat({ color: 0x2a3640, rough: .34, vary: .5, roughVary: .12, bump: .95, scale: .55, head, vertex, uniforms: common, envMapIntensity: 1.1, paint: `
		float s = kitS.x, b = kitS.y > 3.14159 ? 6.28318 - kitS.y : kitS.y, bb = 3.14159 - b, edge = (kf(kitP * .9 + 4.) - .5) * 1.1;
		float pale = smoothstep(1.32, .92, bb + edge) * smoothstep(.70, .5, s + edge * .15) * smoothstep(.0, .03, s);
		float mott = smoothstep(.57, .68, kf(kitP * 1.7 + 9.)); pale = max(pale, mott * .35 * smoothstep(1.9, 1.2, bb));
		vec3 light = mix(vec3(.60, .66, .69), vec3(.78, .8, .79), kBig);
		float zone = smoothstep(1.42, 1.3, bb) * smoothstep(.56, .47, s) * smoothstep(.012, .035, s);
		float gx = bb * 9.5 + .12 * sin(s * 22.), gr = abs(fract(gx) - .5) * 2.; float cut = smoothstep(.42, .04, gr) * zone;
		diffuseColor.rgb = mix(diffuseColor.rgb, light, pale); diffuseColor.rgb *= 1. - .72 * cut; height = height * mix(1., .4, zone);
		float mouth = smoothstep(.05, .0, abs(b - mix(1.42, 1.95, smoothstep(.1, .235, s)))) * smoothstep(.245, .23, s); diffuseColor.rgb *= 1. - .8 * mouth; height -= mouth * 1.2;
		float scar = smoothstep(.025, .0, abs(kn(vec3(kitP.z * .5, kitP.y * 1.3, kitP.x * .9)) - .5)) * smoothstep(.55, .7, kn(kitP * .6 + 20.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .56, .6), scar * .5 * (1. - pale));
		float barn = smoothstep(.76, .84, kn(kitP * 5.5)) * smoothstep(.5, .62, kn(kitP * .8 + 31.)) * smoothstep(.5, .1, s); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .62, .55), barn); height += barn * .9; rough_ += barn * .4;
		${wet}` }));
	const finMat = under(mat({ color: 0x26323c, rough: .36, vary: .4, bump: .4, scale: .7, head, vertex, uniforms: common, side: THREE.DoubleSide, paint: `
		float e = (kf(kitP * 1.1 + 2.) - .5) * 1.2, pale = smoothstep(.35, .65, kitS.y + e * .5) ; pale = max(pale, smoothstep(.62, .75, kf(kitP * 1.3 + 14.)) * .7);
		diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .77, .79), pale); height += .3 * kn(vec3(kitP.x * .7, kitP.z * 6., 2.)); ${wet}` }));

	const ease = i => i < .45 ? .28 * (i / .45) ** 1.25 : mix(.28, 1, (i - .45) / .55);                  // more rings round the head
	const body = new THREE.Mesh(loft(170, 280, (i, j) => { const s = ease(i), a = j * Math.PI * 2 + .55 * Math.sin(j * Math.PI * 2); return { p: skin(s, a), uv: [s, a] }; }), skinMat);
	/* A blade: long fin or tail half. u root to tip, edges in metres. */
	const blade = (span, lead, trail, thick, drop) => loft(56, 36, (u, j) => { const a = j * Math.PI * 2, c = (1 - Math.cos(a)) / 2, z = mix(lead(u), trail(u), c), th = thick(u) * Math.sqrt(Math.max(0, c)) * (1 - c) * 2.6; return { p: V(u * span, (a < Math.PI ? 1 : -1) * th * .5 + drop(u), z), uv: [u, a < Math.PI ? 0 : 1] }; });
	const FS = .315 * L, tip = (u, p = 2.4) => Math.sqrt(Math.max(0, 1 - u ** (p * 2)));
	const knob = u => .13 * Math.abs(Math.sin(u * Math.PI * 5.5 + .4)) ** .7 * smooth(.06, .2, u) * smooth(1, .9, u);
	const pecGeo = blade(FS, u => .75 * tip(u) - 1.5 * u * u + knob(u) - .1, u => -1.05 * tip(u) * mix(1.05, .62, u) - 1.7 * u * u - .1 - .05 * Math.sin(u * 40) * u, u => mix(.62, .1, u ** .6), u => 0);
	const FL = .172 * L;
	const flukeGeo = blade(FL, u => 1.7 * tip(u, 1.8) - 2.5 * u ** 1.35, u => -1.0 * (1 - u) ** .8 - 2.55 * u ** 1.6 - .55 * Math.sin(Math.min(1, u * 1.05) * Math.PI) * -1 - .06 * Math.sin(u * 34) + .35 * Math.exp(-u * 9), u => mix(.5, .06, u ** .5), () => 0);
	const mirrorGeo = geo => { const m = geo.clone(); for (const k of ['position', 'rest', 'normal', 'restN']) { const a = m.attributes[k]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } const ix = m.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; return m; };
	const fins = [new THREE.Mesh(pecGeo, finMat), new THREE.Mesh(mirrorGeo(pecGeo), finMat)], flukes = [new THREE.Mesh(flukeGeo, finMat), new THREE.Mesh(mirrorGeo(flukeGeo), finMat)];
	const headG = new THREE.Group(), tail = new THREE.Group(); tail.add(...flukes);
	for (const o of [body, ...fins, ...flukes]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; }
	g.add(body, ...fins, tail, headG);

	/* Knobs on the snout and jaw, barnacles, eyes: they follow the head as one piece. */
	const R = rng(8), knobs = [], barn = [], face = (s, a, r, list, color) => { const p = skin(s, a), q = skin(s, a + .03), e = skin(s + .004, a), n = V().crossVectors(q.sub(p), e.sub(p)).normalize(); if (n.dot(V(p.x, p.y, 0)) < 0) n.negate(); const o = new THREE.Object3D(); o.lookAt(n); list.push({ at: p.toArray(), turn: [o.rotation.x, o.rotation.y, o.rotation.z], size: [r, r, r * .62], color }); };
	for (let i = 0; i < 9; i++) face(.025 + i * .017, .03 * (i % 2 ? 1 : -1), .12 + .04 * R(), knobs, 0xffffff);
	for (const sd of [1, -1]) { for (let i = 0; i < 9; i++) face(.02 + i * .019 + R() * .006, sd * (.95 + R() * .1), .11 + .05 * R(), knobs, 0xffffff); for (let i = 0; i < 8; i++) face(.018 + i * .022 + R() * .008, sd * (.45 + R() * .15), .1 + .05 * R(), knobs, 0xffffff);
		for (let i = 0; i < 10; i++) face(.012 + i * .017 + R() * .008, sd * (1.72 + R() * .2), .1 + .06 * R(), knobs, 0xffffff); }
	for (let i = 0; i < 130; i++) { const c = i % 5, s = [.02, .05, .1, .16, .03][c] + (R() - .5) * .035, a = [Math.PI, 2.5, -2.4, 2.2, -2.9][c] + (R() - .5) * .35; face(clamp(s, .008, .3), a, .035 + .07 * R() ** 2, barn, 0xffffff); }
	const kn = many(new THREE.SphereGeometry(1, 14, 10), under(mat({ color: 0x2b3741, rough: .34, vary: .4, scale: 2, head: 'uniform float uWet, uUnder, uSea, uFlash;', uniforms: common })), knobs, headG);
	const bn = many(new THREE.CylinderGeometry(.45, 1, 1.1, 9).rotateX(Math.PI / 2), under(mat({ color: 0xa8a898, rough: .85, vary: .4, scale: 6, head: 'uniform float uWet, uUnder, uSea, uFlash;', uniforms: common })), barn, headG);
	for (const sd of [1, -1]) { const p = skin(.222, sd * 1.72); mesh(new THREE.SphereGeometry(.17, 20, 14), under(mat({ color: 0x05070a, rough: .08, bump: 0, vary: 0, head: 'uniform float uWet, uUnder, uSea, uFlash;', uniforms: common })), { at: [p.x * .985, p.y, p.z], parent: headG }); mesh(new THREE.TorusGeometry(.2, .06, 10, 24), under(mat({ color: 0x3a4650, rough: .4, head: 'uniform float uWet, uUnder, uSea, uFlash;', uniforms: common })), { at: [p.x * .99, p.y, p.z], turn: [0, Math.PI / 2, 0], parent: headG }); }

	/* The bent spine: angle and place for 129 stations. */
	const N = 128, th = new Float32Array(N + 1), sy = new Float32Array(N + 1), sz = new Float32Array(N + 1), ds = L / N;
	W.frame = s => { const f = clamp(s) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i; return { a: mix(th[i], th[i + 1], k), y: mix(sy[i], sy[i + 1], k), z: mix(sz[i], sz[i + 1], k) }; };
	W.set = ({ arch = 0, tail: tk = 0, fins: ff = [[0, 0, 0], [0, 0, 0]], curl = [0, 0], fluke = 0, flukeCurl = 0, bend = true }) => {
		// arch: total turn of the body towards the back; tail: extra turn of the tail stock. Head points to +z, back to +y.
		const m = Math.round(S0 * N); th[m] = 0; sy[m] = 0; sz[m] = 0;
		const kap = s => arch * (.35 + 1.3 * Math.exp(-(((s - .42) / .28) ** 2))) / 1.0 + tk * 2.2 * smooth(.58, .8, s);
		for (let i = m; i > 0; i--) { const s = (i - .5) / N; th[i - 1] = th[i] + kap(s) / N; const a = (th[i] + th[i - 1]) / 2; sy[i - 1] = sy[i] + Math.sin(a) * ds; sz[i - 1] = sz[i] + Math.cos(a) * ds; }
		for (let i = m; i < N; i++) { const s = (i + .5) / N; th[i + 1] = th[i] - kap(s) / N; const a = (th[i] + th[i + 1]) / 2; sy[i + 1] = sy[i] - Math.sin(a) * ds; sz[i + 1] = sz[i] - Math.cos(a) * ds; }
		if (bend) { const g = body.geometry, r = g.attributes.rest.array, n = g.attributes.restN.array, sa = g.attributes.sa.array, p = g.attributes.position.array, q = g.attributes.normal.array;
			for (let i = 0, c = r.length / 3, f, c1, s1, last = -1; i < c; i++) { const s = sa[i * 2]; if (s !== last) { f = W.frame(s); c1 = Math.cos(f.a); s1 = Math.sin(f.a); last = s; }
				const y = r[i * 3 + 1], ny = n[i * 3 + 1], nz = n[i * 3 + 2]; p[i * 3] = r[i * 3]; p[i * 3 + 1] = f.y + y * c1; p[i * 3 + 2] = f.z - y * s1; q[i * 3] = n[i * 3]; q[i * 3 + 1] = ny * c1 + nz * s1; q[i * 3 + 2] = nz * c1 - ny * s1; }
			g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
			const wave = (o, sd, span, c) => { const g = o.geometry, r = g.attributes.rest.array, n = g.attributes.restN.array, p = g.attributes.position.array, q = g.attributes.normal.array;
				for (let i = 0; i < r.length; i += 3) { const u = Math.abs(r[i]) / span, a = c * u * 1.6, ca = Math.cos(a), sa = Math.sin(a) * sd, x = r[i], bx = c === 0 ? x : sd * Math.sin(a) / (c * 1.6) * span, by = c === 0 ? 0 : (1 - ca) / (c * 1.6) * span, y = r[i + 1];
					p[i] = bx - y * sa; p[i + 1] = by + y * ca; p[i + 2] = r[i + 2]; q[i] = n[i] * ca - n[i + 1] * sa; q[i + 1] = n[i + 1] * ca + n[i] * sa; q[i + 2] = n[i + 2]; }
				g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
			wave(fins[0], 1, FS, curl[0]); wave(fins[1], -1, FS, curl[1]); wave(flukes[0], 1, FL, flukeCurl); wave(flukes[1], -1, FL, flukeCurl); }
		const place = (o, s, x, y) => { const f = W.frame(s); o.position.set(x, f.y + y * Math.cos(f.a), f.z - y * Math.sin(f.a)); return f.a; };
		// fins: [lift, sweep back, twist] for the right and the left fin
		fins.forEach((o, i) => { const sd = i ? -1 : 1, a = place(o, .285, sd * .082 * L, -.045 * L), [lift, sweep, twist] = ff[i]; o.rotation.set(-a + twist, sd * sweep, sd * lift, 'XYZ'); });
		{ const a = place(tail, .982, 0, 0); tail.rotation.set(-a + fluke, 0, 0); }
		{ const f = W.frame(.1), a = f.a; headG.rotation.set(-a, 0, 0); headG.position.set(0, f.y - (S0 - .1) * L * Math.sin(a), f.z - (S0 - .1) * L * Math.cos(a)); }
		// tilt the head pieces with the local spine
	};
	/** World point of the bent skin (group matrix must be up to date). */
	W.point = (s, a, out = V()) => { skin(s, a, out); const f = W.frame(s), y = out.y; out.set(out.x, f.y + y * Math.cos(f.a), f.z - y * Math.sin(f.a)); return out.applyMatrix4(g.matrixWorld); };
	W.finPoint = (i, u, v, out = V()) => { fins[i].updateMatrixWorld(); return out.set((i ? -1 : 1) * u * FS, 0, mix(.5, -1, v) - 1.6 * u * u).applyMatrix4(fins[i].matrixWorld); };
	W.flukePoint = (i, u, out = V()) => out.set((i ? -1 : 1) * u * FL, 0, -1 - 2 * u).applyMatrix4(tail.matrixWorld);
	W.set({}); return W;
}

/* ---------- the boat: bow towards -z, water line at y = 0 ---------- */
export const BL = 6.4;
const half = curve([[0, .72], [.12, .86], [.35, 1.03], [.55, 1.02], [.75, .8], [.9, .4], [1, .03]]), keel = curve([[0, -.30], [.2, -.42], [.6, -.42], [.85, -.26], [1, .25]]), sheer = curve([[0, .74], [.3, .56], [.55, .56], [.8, .76], [1, 1.16]]);
export const hullAt = z => half(.5 - z / BL);
export function makeBoat() {
	const g = new THREE.Group(), R = rng(21), wood = (o = {}) => mat({ color: 0x6b4a2e, rough: .6, vary: .5, roughVary: .25, bump: 1, scale: 5, stretch: [1, 1, .16], ...o });
	const ST = 7, shell = (off, lap) => (u, v) => { const k = v * ST, i = Math.min(ST - 1, Math.floor(k - 1e-6)), f = k - i, a = v * Math.PI / 2, b = half(u) - off, y0 = keel(u) + off, y1 = sheer(u); const o = lap * (1 - f) * smooth(1, .93, u); return V((b + o) * Math.sin(a) ** .72, y0 + (y1 - y0) * (1 - Math.cos(a) ** 1.15) , (.5 - u) * BL); };
	const surf = (at, nu, nv, side) => { const p = [], uv = [], ix = []; const rows = []; for (let k = 0; k < ST; k++) for (let j = 0; j <= nv; j++) rows.push((k + mix(1e-4, 1 - 1e-4, j / nv)) / ST);
		for (const v of rows) for (let i = 0; i <= nu; i++) { const q = at(i / nu, v); p.push(side * q.x, q.y, q.z); uv.push(i / nu, v); } const n = nu + 1; for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < nu; i++) { const a = r * n + i, b = a + 1, c = a + n, d = c + 1; side > 0 ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); }
		let ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge = ge.toNonIndexed(); ge.computeVertexNormals(); return ge; };
	const VU = '#ifdef attribute\n#endif\nvarying vec2 hv;';
	const paintM = mat({ color: 0x1f6f78, rough: .48, vary: .35, roughVary: .25, bump: .8, scale: 3, stretch: [1, 1, .3], side: THREE.DoubleSide, head: VU, vertex: 'hv = uv;', paint: `
		float st = hv.y * 7., row = floor(st), f = fract(st); vec3 base = row > 5.5 ? vec3(.78, .70, .52) : row > 4.5 ? vec3(.62, .13, .07) : row < 2.5 ? vec3(.16, .05, .035) : diffuseColor.rgb * (.85 + .3 * kh(vec3(row, 1., 2.)));
		float chip = smoothstep(.56, .66, kf(vec3(kitP.z * 2.2, kitP.y * 9., kitP.x * 3.)) + .12 * smoothstep(.75, 1., f)); vec3 bare = vec3(.27, .19, .12) * (.6 + .8 * kn(vec3(kitP.z * 2., kitP.y * 60., 1.)));
		diffuseColor.rgb = mix(base * (.8 + .4 * kBig), bare, chip); diffuseColor.rgb *= mix(.35, 1., smoothstep(0., .1, f) * smoothstep(1., .96, f)); rough_ = mix(rough_, .8, chip) - .2 * smoothstep(.2, -.1, kitP.y); height -= chip * .4;` });
	const inner = wood({ color: 0x5d4128, side: THREE.DoubleSide, head: VU, vertex: 'hv = uv;', paint: 'float f = fract(hv.y * 7.); diffuseColor.rgb *= mix(.3, 1., smoothstep(0., .08, f));' });
	for (const s of [1, -1]) { mesh(surf(shell(0, .035), 60, 4, s), paintM, { parent: g }); mesh(surf(shell(.05, 0), 50, 2, s), inner, { parent: g }); }
	const rail = s => new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return V(s * (half(u) + .005), sheer(u) + .02, (.5 - u) * BL); }));
	for (const s of [1, -1]) mesh(new THREE.TubeGeometry(rail(s), 80, .055, 10), wood({ color: 0x8a6238 }), { parent: g });
	// stern board, stem post, ribs, benches, floor
	{ const sh = new THREE.Shape(); for (let i = 0; i <= 20; i++) { const p = shell(0, 0)(0, i / 20); i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y); } for (let i = 20; i >= 0; i--) { const p = shell(0, 0)(0, i / 20); sh.lineTo(-p.x, p.y); } mesh(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), wood({ color: 0x7a5430, stretch: [.16, 1, 1] }), { at: [0, .02, BL / 2 - .05], parent: g }); }
	mesh(new THREE.CapsuleGeometry(.065, 1.15, 6, 12), wood({ color: 0x8a6238, stretch: [1, .2, 1] }), { at: [0, .82, -BL / 2 - .03], turn: [.34, 0, 0], parent: g });
	for (let i = 1; i < 12; i++) { const u = i / 12.5; for (const s of [1, -1]) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, j) => { const p = shell(.085, 0)(u, j / 8); return V(s * p.x, p.y, p.z); })); mesh(new THREE.TubeGeometry(c, 14, .035, 6), wood({ color: 0x6e4c2c }), { parent: g }); } }
	for (const [z, y] of [[2.35, .36], [.55, .3], [-1.2, .34]]) mesh(new THREE.BoxGeometry(2 * hullAt(z) - .1, .06, .34, 6, 1, 2), wood({ color: 0x94683c, stretch: [.16, 1, 1] }), { at: [0, y, z], parent: g });
	for (let i = -3; i <= 3; i++) mesh(new THREE.BoxGeometry(.13, .04, 2.9), wood({ color: 0x5a3e26 }), { at: [i * .145, -.16, .5], parent: g });
	// mast, arm, stays
	const pole = (a, b, r, m) => { const d = V(...b).sub(V(...a)), o = mesh(new THREE.CylinderGeometry(r * .8, r, d.length(), 10), m, { parent: g }); o.position.copy(V(...a)).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
	const spar = wood({ color: 0x7d5832, stretch: [1, .16, 1] }), rope = mat({ color: 0xa08a62, rough: .95, bump: .8, scale: 30 });
	pole([0, -.2, -1.2], [0, 3.0, -1.12], .065, spar); pole([0, 2.72, -1.2], [0, 2.95, .35], .035, spar);
	for (const [p, q] of [[[0, 2.95, -1.12], [0, 1.1, -3.1]], [[0, 2.95, -1.12], [.98, .6, -.4]], [[0, 2.95, -1.12], [-.98, .6, -.4]], [[0, 2.95, -1.12], [0, .8, 3.1]]]) pole(p, q, .012, rope);
	// net heap with floats, crates, barrel, coil, oars
	const net = new THREE.SphereGeometry(.44, 36, 20); { const p = net.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .13 * Math.sin(x * 9 + z * 6) + .1 * Math.sin(z * 14 - y * 8) + .06 * Math.sin(x * 23 + y * 17); p.setXYZ(i, x * n, Math.max(-.12, y * .6 * n), z * n * 1.1); } net.computeVertexNormals(); }
	mesh(net, mat({ color: 0x3c6b52, rough: .95, vary: .3, bump: 1, scale: 4, paint: 'vec2 q = vec2(kitP.x + kitP.y, kitP.z + kitP.y * .7) * 22.; float w = min(abs(fract(q.x + q.y) - .5), abs(fract(q.x - q.y) - .5)); float line = smoothstep(.22, .06, w); diffuseColor.rgb *= mix(.22, 1.5, line); height = line;' }), { at: [0, .2, -1.95], parent: g });
	many(new THREE.SphereGeometry(.1, 14, 10), mat({ color: 0xffffff, rough: .55, vary: .4 }), Array.from({ length: 11 }, (_, i) => ({ at: [Math.cos(i * 2.4) * (.15 + .25 * R()), .38 + .1 * R(), -1.95 + Math.sin(i * 2.4) * (.15 + .28 * R())], color: i % 3 ? 0xe06a1c : 0xd8d2c0 })), g);
	const crate = (x, y, z, ry) => { const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = ry; g.add(c); for (let i = 0; i < 3; i++) for (const s of [1, -1]) { mesh(new THREE.BoxGeometry(.6, .1, .025), wood({ color: 0x9a7244, stretch: [.16, 1, 1] }), { at: [0, i * .13, s * .2], parent: c }); mesh(new THREE.BoxGeometry(.025, .1, .4), wood({ color: 0x9a7244 }), { at: [s * .3, i * .13, 0], parent: c }); } return c; };
	crate(-.35, -.1, -.35, .15); crate(.42, -.1, -.25, -.1);
	mesh(new THREE.CylinderGeometry(.2, .2, .55, 18), wood({ color: 0x46606b, stretch: [1, .2, 1] }), { at: [.5, .1, 1.35], parent: g }); for (const y of [-.08, .28]) mesh(new THREE.TorusGeometry(.205, .015, 6, 24), mat({ color: 0x555049, metal: .8, rough: .5 }), { at: [.5, y, 1.35], turn: [Math.PI / 2, 0, 0], parent: g });
	for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.2 - .012 * i, .032, 8, 28), rope, { at: [-.45, -.12 + i * .055, 1.35], turn: [Math.PI / 2, 0, i], parent: g });
	for (const s of [1, -1]) { pole([s * .8, .6, 1.6], [s * .72, .72, -1.7], .028, spar); mesh(new THREE.BoxGeometry(.03, .16, .7), spar, { at: [s * .71, .735, -1.95], parent: g }); }
	mesh(new THREE.TorusGeometry(.27, .075, 12, 32), mat({ color: 0xd9d2c0, rough: .6, paint: 'float a = atan(kitP.y, kitP.x); if (fract(a / 1.5708 + .15) < .3) diffuseColor.rgb = vec3(.7, .1, .05);' }), { at: [0, .42, BL / 2 + .1], parent: g });

	/* the fisherman, in oilskins, one hand on the tiller */
	const man = new THREE.Group(); man.position.set(0, .4, 2.15); g.add(man); const oil = mat({ color: 0xd99a1c, rough: .34, vary: .25, bump: 1.2, scale: 4, stretch: [1, .4, 1] }), dark = mat({ color: 0x1d2a33, rough: .6 });
	mesh(new THREE.LatheGeometry([[.0, 0], [.33, 0], [.33, .06], [.29, .3], [.25, .52], [.2, .64], [.1, .7], [0, .71]].map(p => new THREE.Vector2(...p)), 28), oil, { parent: man, size: [1, 1, .8] });
	const headM = new THREE.Group(); headM.position.set(0, .8, -.02); man.add(headM);
	mesh(new THREE.SphereGeometry(.125, 20, 16), mat({ color: 0x8a5a3c, rough: .6 }), { parent: headM }); mesh(new THREE.SphereGeometry(.15, 24, 12, 0, 6.3, 0, 1.5), oil, { at: [0, .03, .01], parent: headM }); mesh(new THREE.CylinderGeometry(.15, .25, .06, 28, 1, true), Object.assign(oil.clone(), { side: THREE.DoubleSide, onBeforeCompile: oil.onBeforeCompile, customProgramCacheKey: oil.customProgramCacheKey }), { at: [0, .02, .035], turn: [.2, 0, 0], parent: headM });
	const limb = (a, b, r, m) => { const d = V(...b).sub(V(...a)), o = mesh(new THREE.CapsuleGeometry(r, d.length(), 6, 12), m, { parent: man }); o.position.copy(V(...a)).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
	limb([.22, .56, 0], [.36, .33, -.12], .075, oil); limb([.36, .33, -.12], [.22, .2, -.38], .065, oil); limb([-.22, .56, 0], [-.38, .34, .08], .075, oil); limb([-.38, .34, .08], [-.26, .26, .42], .065, oil); limb([.12, .02, -.1], [.14, -.05, -.5], .09, dark); limb([-.12, .02, -.1], [-.14, -.05, -.5], .09, dark); limb([.14, -.05, -.5], [.14, -.5, -.55], .08, dark); limb([-.14, -.05, -.5], [-.14, -.5, -.55], .08, dark);
	pole([-.28, .7, 2.5], [0, .8, 3.3], .03, spar);

	/* the lantern: hangs from the arm and swings */
	const lamp = new THREE.Group(); lamp.position.set(0, 2.9, .3); g.add(lamp); const brass = mat({ color: 0xb0813a, metal: 1, rough: .35, vary: .3 });
	mesh(new THREE.CylinderGeometry(.008, .008, .3, 6), rope, { at: [0, -.15, 0], parent: lamp }); mesh(new THREE.ConeGeometry(.17, .12, 20), brass, { at: [0, -.34, 0], parent: lamp }); mesh(new THREE.CylinderGeometry(.13, .15, .06, 20), brass, { at: [0, -.76, 0], parent: lamp });
	for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.009, .009, .36, 6), brass, { at: [.13 * Math.cos(i * 1.047), -.57, .13 * Math.sin(i * 1.047)], parent: lamp });
	const core = mesh(new THREE.CapsuleGeometry(.075, .16, 8, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .5, .16).multiplyScalar(26), fog: false }), { at: [0, -.57, 0], parent: lamp, shadow: false });
	const light = new THREE.PointLight(0xff9238, 60, 40, 2); light.position.set(0, -.57, 0); lamp.add(light);
	return { group: g, lamp, core, light, man, headM };
}
