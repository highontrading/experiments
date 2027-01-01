// Forty penguins tiptoe behind a polar bear. It turns round, everybody freezes, and one of them keeps sliding.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, rng, keys, mat, mesh, many, studio, puffs, sunLight, wetFloor, drift, shake, smooth, clamp, mix, spring, easeOut, lit, NOISE, U } from 'vibe3d';

/* "Everybody freeze". Sixty small penguins sneak across a frozen lake behind a sleepy snow-bear. It turns round. One of them cannot stop. */

const FREEZE = 3.02, CUT1 = 3.75, CUT2 = 6.5, BUMP = 6.95, LAKE = V(0, 0, 5);      // seconds; the middle of the lake
const TAU = Math.PI * 2, UP = V(0, 1, 0), quat = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));

/* ---------- soft shapes: a few ellipsoids melted together, and hair grown on them ---------- */
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function n3(x, y, z) {                                                                  // smooth noise, 0..1
	const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k);
	return mix(mix(mix(h(i, j, k), h(i + 1, j, k), u), mix(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), mix(mix(h(i, j, k + 1), h(i + 1, j, k + 1), u), mix(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
}
const melt = (k, ...parts) => p => {                                                    // parts: [centre, radii]
	let d = 1e9;
	for (const [c, r] of parts) { const x = p.x - c[0], y = p.y - c[1], z = p.z - c[2], a = Math.hypot(x / r[0], y / r[1], z / r[2]), b = Math.hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2) || 1e-6, e = a * (a - 1) / b, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k / 4; }
	return d;
};
const slope = (f, p, e = .004) => V(f(V(p.x + e, p.y, p.z)) - f(V(p.x - e, p.y, p.z)), f(V(p.x, p.y + e, p.z)) - f(V(p.x, p.y - e, p.z)), f(V(p.x, p.y, p.z + e)) - f(V(p.x, p.y, p.z - e))).normalize();
/** The outermost point of a shape along a ray from `o`. */
function surface(f, o, dir, far) { const at = r => V().copy(dir).multiplyScalar(r).add(o); let b = far; const s = far / 60; while (b > 0 && f(at(b)) > 0) b -= s; let a = Math.max(b, 0); b = a + s; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (f(at(m)) > 0) b = m; else a = m; } return at(a); }
function blob(f, o, detail, far, tint) {
	const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), memo = new Map();
	for (let i = 0; i < p.count; i++) {
		const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(4)).join();
		if (!memo.has(key)) { const q = surface(f, o, V().fromBufferAttribute(p, i).normalize(), far); memo.set(key, [q, slope(f, q), tint(q)]); }
		const [q, m, t] = memo.get(key); p.setXYZ(i, q.x, q.y, q.z); n.setXYZ(i, m.x, m.y, m.z); c.set(t, i * 3);
	}
	g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
/** Hair on a geometry: curved blades of three triangles. opts(point, normal) => { len, comb: Vector3, tint } or null for bare skin. */
function hair(geo, count, width, seed, opts) {
	const R = rng(seed), P = geo.attributes.position, N = geo.attributes.normal, tri = P.count / 3, sum = new Float32Array(tri), a = V(), b = V(), c = V(); let total = 0;
	for (let i = 0; i < tri; i++) { a.fromBufferAttribute(P, i * 3); b.fromBufferAttribute(P, i * 3 + 1).sub(a); c.fromBufferAttribute(P, i * 3 + 2).sub(a); total += b.cross(c).length(); sum[i] = total; }
	const pos = [], nor = [], col = [], idx = [];
	for (let k = 0; k < count; k++) {
		const x = R() * total; let lo = 0, hi = tri - 1; while (lo < hi) { const m = lo + hi >> 1; if (sum[m] < x) lo = m + 1; else hi = m; }
		let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const q = V(), n = V();
		for (const [j, w] of [[0, 1 - u - v], [1, u], [2, v]]) { q.addScaledVector(a.fromBufferAttribute(P, lo * 3 + j), w); n.addScaledVector(a.fromBufferAttribute(N, lo * 3 + j), w); } n.normalize();
		const o = opts(q, n, R); if (!o) continue;
		const comb = o.comb.clone().addScaledVector(n, -o.comb.dot(n)), L = o.len * (.65 + .6 * R()), wild = V(R() - .5, R() - .5, R() - .5).multiplyScalar(o.wild ?? .5);
		const d0 = n.clone().multiplyScalar(.9).addScaledVector(comb, .5).add(wild).normalize(), d1 = n.clone().multiplyScalar(o.lift ?? .35).addScaledVector(comb, 1).add(wild).normalize();
		const root = o.root ?? .5; const side = V().crossVectors(d0, V(R() - .5, R() - .5, R() - .5).add(n)).normalize().multiplyScalar(width * (.7 + .6 * R())), m = q.clone().addScaledVector(d0, L * .5), e = m.clone().addScaledVector(d1, L * .55), base = pos.length / 3, ev = o.even ?? 0, sh = mix(.86, .97, ev) + mix(.28, .08, ev) * R(), md = mix(.88, 1, ev), nn = n.clone().addScaledVector(d1, mix(.35, .06, ev)).normalize();
		q.addScaledVector(n, -.01);
		for (const [at, s, tone] of [[q, -1, root], [q, 1, root], [m, -.8, md], [m, .8, md], [e, 0, mix(1.12, 1.05, ev)]]) { pos.push(at.x + side.x * s, at.y + side.y * s, at.z + side.z * s); nor.push(nn.x, nn.y, nn.z); col.push(...o.tint.map(t => t * tone * sh)); }
		idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3, base + 2, base + 3, base + 4);
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

/* Only hair that can be seen is drawn. Blades keep their order in `hair`: 5 points and 9 indices each. */
const seen = new THREE.Matrix4(), local = new THREE.Matrix4(), eyeL = V(), FLIP = new THREE.Matrix4().makeScale(1, -1, 1);
/** Leave out the blades on the far side and outside the picture, both for the lens and for its mirror image in the ice. */
function trim(m, lens) {
	const g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 15, idx = g.index.array, views = [null, FLIP].map(f => { local.copy(m.matrixWorld); if (f) local.premultiply(f); seen.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse).multiply(local); eyeL.setFromMatrixPosition(lens.matrixWorld).applyMatrix4(local.clone().invert()); return [seen.elements.slice(), eyeL.x, eyeL.y, eyeL.z]; }); let k = 0;
	for (let i = 0; i < n; i++) { const a = i * 15, x = P[a], y = P[a + 1], z = P[a + 2];
		for (const [e, ex, ey, ez] of views) { const dx = ex - x, dy = ey - y, dz = ez - z; if (N[a] * dx + N[a + 1] * dy + N[a + 2] * dz < -.55 * Math.sqrt(dx * dx + dy * dy + dz * dz)) continue; const w = e[3] * x + e[7] * y + e[11] * z + e[15], lim = w * 1.06 + .7; if (w < -.5 || Math.abs(e[0] * x + e[4] * y + e[8] * z + e[12]) > lim + .9 || Math.abs(e[1] * x + e[5] * y + e[9] * z + e[13]) > lim) continue;
			const b = i * 5; idx[k++] = b; idx[k++] = b + 1; idx[k++] = b + 2; idx[k++] = b + 2; idx[k++] = b + 1; idx[k++] = b + 3; idx[k++] = b + 2; idx[k++] = b + 3; idx[k++] = b + 4; break; } }
	g.setDrawRange(0, k); g.index.needsUpdate = true;
}
/** Cut the down of a penguin into eight slices, like an orange, so that the slices at the back can be left out. */
function slices(g) { const P = g.attributes.position.array, out = Array.from({ length: 8 }, () => []); for (let i = 0; i < P.length / 15; i++) { const b = i * 5; out[Math.round(Math.atan2(P[i * 15], P[i * 15 + 2]) / TAU * 8 + 8) % 8].push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4); } return out.map(idx => { const q = new THREE.BufferGeometry(), map = new Map(), use = []; const id = idx.map(v => { if (!map.has(v)) { map.set(v, use.length); use.push(v); } return map.get(v); }); for (const k of ['position', 'normal', 'color']) { const A = g.attributes[k].array; q.setAttribute(k, new THREE.Float32BufferAttribute(use.flatMap(v => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]]), 3)); } q.setIndex(id); return q; }); }

/* A simple soft material for hair and feathers. `bend` turns the head of each penguin about its neck. */
const NECK = V(0, .56, 0);
const BEND = `attribute vec4 hq; vec3 turnHead(vec3 v, float y){ vec4 q = normalize(mix(vec4(0., 0., 0., 1.), hq, smoothstep(.44, .7, y))); return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }\n`;
const bendIt = s => { s.vertexShader = BEND + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed = turnHead(position - vec3(0., ${NECK.y}, 0.), position.y) + vec3(0., ${NECK.y}, 0.);`); };
function soft({ bend = false, rim = [.5, .9, 1], rimPower = .5, side = THREE.DoubleSide, above = 0 } = {}) {
	const m = new THREE.MeshLambertMaterial({ vertexColors: true, side });
	m.onBeforeCompile = s => {
		if (bend) { bendIt(s); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = turnHead(objectNormal, position.y);'); }
		if (above) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', `#ifdef USE_SHADOWMAP\n worldPosition.xyz += inverseTransformDirection(transformedNormal, viewMatrix) * ${above.toFixed(3)};\n#endif\n#include <shadowmap_vertex>`);
		s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
			.replace('#include <emissivemap_fragment>', `float edge = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.6), over = .35 + .65 * clamp((vec4(normal, 0.) * viewMatrix).y * .7 + .5, 0., 1.);
				totalEmissiveRadiance += diffuseColor.rgb * vec3(${rim.map(v => v.toFixed(3))}) * edge * over * ${rimPower.toFixed(3)};`);
	};
	m.customProgramCacheKey = () => `soft${bend}${rim}${rimPower}${above}`; return m;
}

export default async film => {
	const scene = new THREE.Scene(), R = rng(21);
	scene.fog = new THREE.FogExp2(0x0d2a40, .0165);
	studio(film, scene, [{ at: [0, 9, -3], size: [16, 7], color: 0x4dffb8, power: 1.5 }, { at: [-8, 5, 4], size: [4, 7], color: 0x9a7bff, power: 1.6 }, { at: [6, 6, 8], size: [3, 3], color: 0xffffff, power: 6 }, { at: [8, 1, -2], size: [2, 2], color: 0xffa040, power: 6 }], 0x0a1824);

	/* ---------- the sky: curtains of light, worked out once a frame and hung on a dome ---------- */
	const auroraRT = new THREE.WebGLRenderTarget(448, 512, { type: THREE.HalfFloatType, depthBuffer: false });
	const flat = (frag, uniforms) => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: NOISE + 'varying vec2 v;\n' + frag })); q.frustumCulled = false; s.add(q); return s; }, flatCam = new THREE.Camera();
	const auroraScene = flat(`uniform float T;
		float ribbon(vec2 p, float k){ p.x += 1.1 * sin(p.y * .55 + T * .22 + k) + .45 * sin(p.y * 1.4 - T * .31 + k * 2.); float c = p.x - k * 2.6 + (kn(vec3(p * .8, k + T * .12)) - .5) * 1.6; return exp(-c * c * 26.); }
		void main(){ float az = (v.x * 2. - 1.) * 1.9, el = v.y * 1.45 + .02; vec3 d = vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el)), sum = vec3(0.); float j = kh(vec3(gl_FragCoord.xy, 1.));
			for (int i = 0; i < 44; i++) { float h = (float(i) + j) / 44., t = (1.5 + h * 2.6) / (d.y + .06); if (t > 26.) continue; vec2 p = vec2(d.x, d.z) * t; p = vec2(p.x * .92 + p.y * .4, p.y * .92 - p.x * .4);
				float r = ribbon(p, -1.) + ribbon(p, .15) * 1.25 + ribbon(p, 1.5) * .8; if (r < .004) continue;
				float ray = .35 + 1.3 * pow(kn(vec3(p * vec2(1.2, 5.), T * .35)), 2.), foot = smoothstep(0., .07, h) * exp(-h * 3.1);
				vec3 c = mix(vec3(.08, 1., .5), vec3(.1, .55, 1.), smoothstep(.08, .42, h)); c = mix(c, vec3(.85, .16, .95), smoothstep(.34, .85, h)); sum += c * r * ray * foot * exp(-t * .05); }
			gl_FragColor = vec4(sum * .34, 1.); }`, { T: { value: 0 } });
	const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { aur: { value: auroraRT.texture }, uTime: U.time },
		vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = (projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.)).xyww; }',
		fragmentShader: NOISE + `varying vec3 d; uniform sampler2D aur; uniform float uTime;
			void main(){ vec3 n = normalize(d); float az = atan(n.x, -n.z), el = asin(n.y), h = max(el, 0.); vec3 c = mix(vec3(.022, .1, .16), vec3(.004, .012, .045), smoothstep(0., .8, h));
				vec3 g = floor(n * 190.), f = fract(n * 190.) - .5; float s = kh(g); if (s > .9935) c += vec3(.7, .85, 1.) * smoothstep(.34, 0., length(f)) * (s - .9935) * 480. * (.7 + .3 * sin(uTime * 5. * kh(g + 3.) + s * 900.)) * smoothstep(.05, .3, h);
				c += texture2D(aur, vec2(az / 3.8 + .5, (h - .02) / 1.45)).rgb;
				for (int i = 0; i < 2; i++) { float k = float(i), a = az * (3. + k * 1.6) + k * 9., r = .17 - k * .055 + (kf(vec3(a, k * 4., 0.)) - .5) * (.3 - k * .1), m = smoothstep(r + .003, r - .003, el);
					float lightSide = kf(vec3(a * 3., el * 26. + a * 2.5, 2. + k)); c = mix(c, mix(vec3(.014, .06, .095), vec3(.05, .2, .24), smoothstep(.42, .66, lightSide)) * (1. - k * .35), m); }
				gl_FragColor = vec4(c, 1.); }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

	/* ---------- the ice: cracks baked once, then looked into at several depths ---------- */
	const crackRT = new THREE.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
	film.renderer.setRenderTarget(crackRT); film.renderer.render(flat(`
		vec2 h2(vec2 p, float n){ p = mod(p, n); return vec2(kh(vec3(p, n)), kh(vec3(p, n + 5.))); }
		float wrapN(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i, n).x, h2(i + vec2(1, 0), n).x, f.x), mix(h2(i + vec2(0, 1), n).x, h2(i + vec2(1, 1), n).x, f.x), f.y); }
		vec2 cells(vec2 p, float n){ vec2 i = floor(p), f = fract(p), mr, mg; float md = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + h2(i + g, n) * .9 - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
			float e = 9., id = 0.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), r = g + h2(i + g, n) * .9 - f; if (dot(mr - r, mr - r) > .0001) { float d = dot(.5 * (mr + r), normalize(r - mr)); if (d < e) { e = d; id = h2(i + g, n).y + h2(i + mg, n).y; } } } return vec2(e, fract(id * 7.3)); }
		void main(){ vec2 w = vec2(wrapN(v * 24., 24.), wrapN(v * 24. + 7., 24.)) - .5 + (vec2(wrapN(v * 90., 90.), wrapN(v * 90. + 9., 90.)) - .5) * .35;
			vec2 a = cells(v * 5. + w * .22, 5.), b = cells(v * 13. + w * .3, 13.); float keep = smoothstep(.25, .45, a.y), keepB = smoothstep(.62, .8, b.y) * smoothstep(.35, .65, wrapN(v * 8., 8.));
			float line = smoothstep(.011, .001, a.x) * keep + smoothstep(.02, .002, b.x) * keepB * .7, veil = exp(-a.x * 22.) * keep * (.3 + .7 * wrapN(v * 40., 40.));
			vec2 g = v * 46., o = fract(g) - .5 - (h2(floor(g), 46.) - .5) * .6; float big = h2(floor(g) + 3., 46.).x, bub = smoothstep(.05 + .2 * big * big, .02 + .15 * big * big, length(o)) * step(.68, h2(floor(g) + 9., 46.).y) * smoothstep(.45, .7, wrapN(v * 6. + 2., 6.));
			gl_FragColor = vec4(line, veil, bub, wrapN(v * 12., 12.) * .55 + wrapN(v * 31., 31.) * .3 + wrapN(v * 80., 80.) * .15); }`, {}), flatCam); film.renderer.setRenderTarget(null);
	const iceU = { cracks: { value: crackRT.texture }, lantern: { value: V(2.5, .55, 2.6) }, flick: { value: 1 } };
	const floor = wetFloor(scene, new THREE.CircleGeometry(27, 64).rotateX(-Math.PI / 2).translate(LAKE.x, 0, LAKE.z), { color: 0xa9c3d2, rough: .85, bump: .5, vary: .06, puddles: .5, blur: .16, ripples: 0, size: [Math.round(film.width / 2), Math.round(film.height / 2)], uniforms: iceU, paint: `
		vec4 near_ = texture2D(cracks, kitW.xz / 7.); float far_ = texture2D(cracks, kitW.zx / 23. + .37).a, drifted = smoothstep(.5, .66, far_ * .72 + near_.a * .34 + smoothstep(17., 23., length(kitW.xz - vec2(0., 5.))) * .5);
		wet = 1. - drifted * .92; float scuff = texture2D(cracks, kitW.xz * vec2(.11, .43) + .2).a; wet -= smoothstep(.55, .8, scuff) * .1;
		vec3 vd = normalize(kitW - cameraPosition), rd = refract(vd, vec3(0., 1., 0.), .76); vec2 go = rd.xz / max(-rd.y, .2); float walls = near_.r * 1.3, veil = near_.g * .3, bub = 0.;
		for (int i = 1; i < 8; i++) { float d = float(i) * .055; vec4 c = texture2D(cracks, (kitW.xz + go * d) / 7.); walls += c.r * .62 * exp(-d * 4.); veil += c.g * .13 * exp(-d * 3.); }
		bub = texture2D(cracks, (kitW.xz + go * .35) / 5. + .4).b * .8 + texture2D(cracks, (kitW.xz + go * .8) / 6. + .1).b * .45; float deep = texture2D(cracks, (kitW.xz + go * 1.4) / 19.).a;
		vec2 lp = kitW.xz - lantern.xz; float ld = dot(lp, lp); vec3 warm = vec3(1., .42, .1) * flick * 2.6 / (1. + ld * .75), cold = vec3(.1, .52, .6);
		ice = (mix(vec3(.002, .02, .045), vec3(.008, .085, .125), deep) + (walls * .34 + veil * .2 + bub * .16) * (cold + warm * 1.2) + warm * .07) * wet;
		height = mix(height, near_.a + near_.r * -.7, .7); diffuseColor.rgb = mix(vec3(.05, .14, .19), diffuseColor.rgb, clamp(1. - wet + near_.r * .5, 0., 1.));` });
	const src = floor.material.onBeforeCompile; floor.material.onBeforeCompile = (s, r) => { src(s, r); s.fragmentShader = s.fragmentShader.replace('uniform sampler2D mirror;', 'uniform sampler2D cracks; uniform vec3 lantern; uniform float flick;\nuniform sampler2D mirror;').replace('float wet =', 'vec3 ice = vec3(0.); float wet =').replace('glow = texture2D(mirror, muv).rgb *', 'glow = ice + texture2D(mirror, muv).rgb * vec3(.85, .97, 1.) *'); };
	floor.material.customProgramCacheKey = () => 'lake';

	/* ---------- the shore ---------- */
	const SNOWY = 'float lie = smoothstep(.2, .6, normalize((vec4(vNormal, 0.) * viewMatrix).xyz).y + (height - .5) * .7);';
	const shore = (x, z) => { const r = Math.hypot(x - LAKE.x, z - LAKE.z) + (n3(x * .16, 3, z * .16) - .5) * 5, far = clamp((r - 21) / 50); return r < 18 ? -.6 : -.6 + smooth(18, 23, r) * 1.5 + far * 11 * n3(x * .045 + 4, 1, z * .045) + n3(x * .35, 0, z * .35) * .5 * smooth(20, 24, r); };
	const land = new THREE.PlaneGeometry(190, 150, 150, 120).rotateX(-Math.PI / 2).translate(0, 0, -30); for (let i = 0, p = land.attributes.position; i < p.count; i++) p.setY(i, shore(p.getX(i), p.getZ(i))); land.computeVertexNormals();
	mesh(land, mat({ color: 0xd9e9f2, rough: .9, bump: .8, scale: .8, vary: .08 }), { parent: scene });
	const tiers = []; for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(1.05 - i * .15, 1.15, 11, 3), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), a = Math.atan2(x, z), k = 1 + .22 * Math.sin(a * 5 + i * 2) ; p.setXYZ(j, x * k, p.getY(j) - .18 * Math.hypot(x, z) ** 2, z * k); } g.translate(0, 1 + i * .62, 0); tiers.push(g); } tiers.push(new THREE.CylinderGeometry(.13, .18, 1, 7, 1).translate(0, .3, 0)); const treeGeo = mergeGeometries(tiers); treeGeo.computeVertexNormals();
	const trees = []; while (trees.length < 230) { const a = R() * TAU, r = 22.5 + R() ** 1.6 * 42, x = LAKE.x + Math.sin(a) * r, z = LAKE.z + Math.cos(a) * r; if (z > 12 || n3(x * .09, 7, z * .09) < .38) continue; const s = .75 + R() * 1.05; trees.push({ at: [x, shore(x, z) - .2, z], turn: [0, R() * 6, (R() - .5) * .08], size: [s, s * (.9 + R() * .5), s] }); }
	many(treeGeo, mat({ color: 0x0b2a2c, rough: .85, bump: .4, vary: .4, paint: SNOWY + 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .76, .85), lie * .85);' }), trees, scene);
	const lumps = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 16.5 + R() * 4; lumps.push({ at: [LAKE.x + Math.sin(a) * r, -.05, LAKE.z + Math.cos(a) * r], turn: [0, R() * 6, 0], size: [.5 + R() * 1.5, .2 + R() * .5, .4 + R()] }); }
	many(new THREE.IcosahedronGeometry(1, 3), mat({ color: 0xe2eff6, rough: .9, bump: .7, vary: .06 }), lumps, scene);

	/* ---------- lantern and bucket of fish ---------- */
	const tin = mat({ color: 0x4a4038, rough: .38, metal: .85, bump: .3, vary: .3 }), things = new THREE.Group(); scene.add(things);
	const lan = new THREE.Group(); lan.position.set(2.5, 0, 2.6); lan.rotation.y = .4; things.add(lan);
	for (const [r0, r1, h, y] of [[.3, .33, .1, .05], [.25, .25, .06, .13], [.14, .28, .16, .86], [.09, .12, .1, .99]]) mesh(new THREE.CylinderGeometry(r0, r1, h, 28), tin, { at: [0, y, 0], parent: lan });
	for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.016, .016, .66, 8), tin, { at: [Math.cos(i * TAU / 4 + .4) * .235, .47, Math.sin(i * TAU / 4 + .4) * .235], parent: lan, shadow: false }); mesh(new THREE.TorusGeometry(.2, .014, 8, 30, Math.PI), tin, { at: [0, 1.03, 0], parent: lan });
	const flame = mesh(new THREE.SphereGeometry(.085, 16, 12), lit(0xffb050, 26), { at: [0, .42, 0], size: [1, 1.9, 1], parent: lan, shadow: false }), globe = mesh(new THREE.SphereGeometry(.2, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .72, .2), transparent: true, opacity: .5, depthWrite: false }), { at: [0, .47, 0], size: [1, 1.45, 1], parent: lan, shadow: false });
	const fishGeo = (() => { const g = new THREE.SphereGeometry(1, 16, 10).scale(.2, .066, .036), t = new THREE.ConeGeometry(.075, .12, 4).scale(1, 1, .22).rotateZ(-Math.PI / 2).translate(.22, 0, 0), f = new THREE.ConeGeometry(.03, .07, 4).scale(1.4, 1, .2).translate(0, .075, 0); return mergeGeometries([g, t, f]); })();
	const fishM = mat({ color: 0xd4e2ea, rough: .25, metal: .35, bump: .25, scale: 14, vary: .2, head: 'varying vec3 pp;', vertex: 'pp = position;', paint: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .2, .1), smoothstep(-.01, .03, pp.y)); if (length(pp.xy - vec2(-.145, .012)) < .013) diffuseColor.rgb = vec3(.01);' });
	const pail = new THREE.Group(); pail.position.set(-3.1, 0, 1.5); things.add(pail); const zinc = mat({ color: 0x8fa3ad, rough: .4, metal: .8, bump: .3, vary: .3, side: THREE.DoubleSide });
	mesh(new THREE.CylinderGeometry(.52, .4, .78, 36, 1, true), zinc, { at: [0, .39, 0], parent: pail }); for (const y of [.12, .6, .78]) mesh(new THREE.TorusGeometry(.4 + .12 * y / .78, .022, 8, 40).rotateX(Math.PI / 2), zinc, { at: [0, y, 0], parent: pail });
	many(fishGeo, fishM, Array.from({ length: 22 }, () => { const a = R() * TAU, r = R() * .34; return { at: [Math.cos(a) * r, .68 + R() * .16, Math.sin(a) * r], turn: [R() * 3, R() * 6, (R() - .5) * 1.6], size: 1.5 }; }), pail);

	/* ---------- the bear ---------- */
	const bear = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); scene.add(bear); bear.add(torso); torso.add(head); head.position.set(0, 3.85, .3);
	const fur = soft({ rim: [.42, .95, 1], rimPower: .75, above: .16 }), skinM = soft({ rimPower: .2, side: THREE.FrontSide }), cream = [.83, .79, .72], white = [.93, .92, .89], tan = [.62, .52, .42], paw = [.7, .63, .55];
	const grow = (f, o, detail, far, count, opts, parent, seed, width = .021) => { const g = blob(f, o, detail, far, p => opts(p, UP, () => .5)?.tint.map(v => v * .86) ?? tan.map(v => v * .8)); mesh(g, skinM, { parent }); const h = mesh(hair(g, count, width, seed, opts), fur, { parent }); h.castShadow = false; hairs.push(h); return f; }, hairs = [];
	const clump = (p, k = 2.6) => V(n3(p.x * k, p.y * k, p.z * k) - .5, n3(p.x * k + 9, p.y * k, p.z * k) - .5, n3(p.x * k, p.y * k + 9, p.z * k) - .5).multiplyScalar(1.5);
	grow(melt(.7, [[0, 1.75, 0], [2.05, 1.8, 1.8]], [[0, 3.0, .08], [1.62, 1.35, 1.35]], [[0, 1.55, .75], [1.45, 1.3, 1.35]], [[0, .8, -1.55], [.45, .42, .42]]), V(0, 2.1, 0), 22, 4.2, 84000, p => p.y < .12 ? null : ({ len: .34, comb: V(p.x * .1, -1, 0).add(clump(p)), tint: lerp3(lerp3(cream, white, smooth(1.2, 2.4, p.z) * .8), tan, .35 * smooth(.9, .1, p.y) + .2 * n3(p.x * 2, p.y * 2, p.z * 2)) }), torso, 1, .0135);
	const claw = mat({ color: 0x17130f, rough: .3, bump: .2, clearcoat: .5 }), arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 1.5, 3.25, .35); torso.add(g); grow(melt(.4, [[s * .12, -.55, 0], [.6, .95, .64]], [[s * .1, -1.35, .4], [.5, .72, .55]], [[0, -1.85, .78], [.52, .42, .56]]), V(s * .1, -1.1, .25), 12, 2.4, 19000, p => ({ len: .28, comb: V(0, -1, .35).add(clump(p)), tint: lerp3(cream, paw, .5 * smooth(-1.4, -2.1, p.y)) }), g, 5 + s, .013); for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.055, .2, 8).rotateX(1.9), claw, { at: [(i - 1.5) * .2, -1.98, 1.32 - Math.abs(i - 1.5) * .06], parent: g }); return g; });
	const padM = mat({ color: 0x6b4048, rough: .62, bump: .5, scale: 7, vary: .25, clearcoat: .25, clearcoatRoughness: .5 }), pads = [[0, .1, .4, .3], [-.42, .52, .14, .16], [-.15, .7, .15, .17], [.15, .7, .15, .17], [.42, .52, .14, .16]];
	const legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 1.2, .78, 1); bear.add(g);
		const f = melt(.35, [[0, 0, 0], [.85, .74, 1.15]], [[0, .22, 1.35], [.74, .84, .52]]), bare = p => p.z > 1.55 && pads.some(([x, y, a, b]) => Math.hypot((p.x - x) / (a + .03), (p.y - y) / (b + .03)) < 1);
		grow(f, V(0, 0, .75), 14, 2.6, 24000, p => bare(p) || p.y < -.66 ? null : ({ len: .24, comb: V(p.x * .4, p.z > 1.6 ? .3 : -.5, p.z > 1.6 ? 0 : .6).add(clump(p)), tint: lerp3(cream, paw, .35 * smooth(1.2, 1.8, p.z)) }), g, 9 + s, .0115);
		const beans = pads.map(([x, y, a, b]) => { const q = surface(f, V(x, y, .9), V(0, 0, 1), 1.5); return mesh(new THREE.SphereGeometry(1, 24, 16), padM, { at: [x, y, q.z - .02], size: [a, b, .11], parent: g }); }); return { g, beans, s }; });
	const headF = melt(.42, [[0, .78, .05], [1.16, 1.0, 1.02]], [[0, .45, 1.0], [.54, .41, .62]], [[-.62, .36, .42], [.6, .54, .6]], [[.62, .36, .42], [.6, .54, .6]], [[0, 1.06, .55], [.78, .4, .5]]), HO = V(0, .7, .1);
	const LIPS = [[[0, .5], [0, .36], [0, .27]], [[-.36, .32], [-.22, .22], [-.08, .22], [0, .28], [.08, .22], [.22, .22], [.36, .32]]].map(l => new THREE.CatmullRomCurve3(l.map(([x, y]) => surface(headF, V(0, .45, .9), V(x, y - .45, .62).normalize(), 2)))), lipPts = LIPS.flatMap(c => c.getPoints(24)), eyeAt = [-1, 1].map(s => surface(headF, HO, V(s * .41, .17, 1).normalize(), 3)), noseAt = surface(headF, V(0, .58, .8), V(0, .08, 1).normalize(), 2);
	grow(headF, HO, 22, 3, 66000, p => { if (eyeAt.some(e => e.distanceTo(p) < .185) || noseAt.distanceTo(p) < .2 || p.y < -.5 || (p.z > 1.2 && lipPts.some(e => e.distanceTo(p) < .035))) return null; const m = smooth(.95, 1.4, p.z); return { len: mix(.26, .075, m), root: mix(.6, .92, m), even: m * .9 + .1, wild: mix(.5, .25, m), comb: V(p.x * 1.1, p.y - .5, -.9).normalize().add(clump(p, 3.2).multiplyScalar(1 - m * .6)), tint: lerp3(lerp3(cream, white, m), tan, .22 * smooth(.32, .1, Math.min(...eyeAt.map(e => e.distanceTo(p)))) + .12 * n3(p.x * 3, p.y * 3, p.z * 3)) }; }, head, 31, .0092);
	const gloss = mat({ color: 0x07080a, rough: .08, bump: 0, vary: 0, clearcoat: 1, clearcoatRoughness: .03 }), noseM = mat({ color: 0x141015, rough: .32, bump: .7, scale: 22, vary: .2, clearcoat: .7, clearcoatRoughness: .25 });
	const ears = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .86, 1.42, -.05); g.rotation.set(-.1, s * .35, -s * .5); head.add(g); grow(melt(.1, [[0, .2, 0], [.38, .4, .19]]), V(0, .2, 0), 7, 1, 4200, p => ({ len: p.z > .1 && Math.hypot(p.x, p.y - .2) < .24 ? .1 : .17, comb: V(p.x, p.y, -.1).add(clump(p, 4)), tint: p.z > .08 && Math.hypot(p.x, p.y - .18) < .25 ? [.5, .3, .3] : cream }), g, 40 + s, .015); return g; });
	const eyes = eyeAt.map((e, i) => { const g = new THREE.Group(); g.position.copy(e).addScaledVector(slope(headF, e), -.045); g.scale.setScalar(1.22); g.lookAt(e.clone().addScaledVector(slope(headF, e), 1).add(V(0, 0, .8))); g.rotateZ(i ? -.42 : .42); head.add(g); const ball = mesh(new THREE.SphereGeometry(.135, 28, 20), gloss, { parent: g }); mesh(new THREE.SphereGeometry(.026, 10, 8), lit(0xe8fbff, 6), { at: [.045, .06, .112], parent: g, shadow: false }); mesh(new THREE.SphereGeometry(.013, 8, 6), lit(0x8dffd0, 3), { at: [-.05, -.045, .115], parent: g, shadow: false });
		const lidM = mat({ color: 0x5a4a42, rough: .95, bump: .4, scale: 10, side: THREE.DoubleSide }), lid = mesh(new THREE.SphereGeometry(.156, 28, 12, 0, TAU, 0, Math.PI / 2), lidM, { parent: g }), low = mesh(new THREE.SphereGeometry(.153, 28, 12, 0, TAU, 0, Math.PI / 2), lidM, { parent: g }); for (const [o, n] of [[lid, 3200], [low, 1500]]) mesh(hair(new THREE.SphereGeometry(.154, 28, 12, 0, TAU, 0, Math.PI / 2).toNonIndexed(), n, .005, 90 + i, (p, m, q) => ({ len: .05, root: .8, wild: .4, lift: .3, comb: V(p.x * 2, o === lid ? 1 : .6, -.4), tint: lerp3(cream, tan, .3 * smooth(.05, 0, p.y)) })), fur, { parent: o }).castShadow = false; return { g, lid, low, ball }; });
	mesh(new THREE.SphereGeometry(1, 32, 22), noseM, { at: noseAt.toArray(), size: [.235, .165, .15], parent: head }); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(1, 12, 8), gloss, { at: [noseAt.x + s * .1, noseAt.y - .045, noseAt.z + .115], size: [.05, .034, .03], parent: head });
	LIPS.forEach(c => mesh(new THREE.TubeGeometry(c, 32, .024, 8), noseM, { parent: head, shadow: false }));
	// its nightcap: wool, with a tail that lags behind the head
	const KNIT = (N, rows) => `float ka = atan(pp.x, pp.z) / 6.2832 * ${N.toFixed(1)}, kv = pp.y * ${rows.toFixed(1)}, kfx = abs(fract(ka) - .5) * 2., st = fract(kv + kfx * .55); float loop = (1. - pow(abs(st - .5) * 2., 2.)) * (1. - pow(abs(kfx - .5) * 2., 4.)); height = loop + kBig * .2; diffuseColor.rgb *= .5 + .6 * loop;`;
	const TAIL = 26, RING = 40, tailG = new THREE.BufferGeometry(), tp = new THREE.BufferAttribute(new Float32Array((TAIL + 1) * (RING + 1) * 3), 3), ti = []; for (let i = 0; i < TAIL; i++) for (let j = 0; j < RING; j++) { const a = i * (RING + 1) + j, b = a + RING + 1; ti.push(a, b, a + 1, b, b + 1, a + 1); }
	const tuv = new Float32Array((TAIL + 1) * (RING + 1) * 2); for (let i = 0; i <= TAIL; i++) for (let j = 0; j <= RING; j++) tuv.set([j / RING, i / TAIL], (i * (RING + 1) + j) * 2);
	tailG.setAttribute('position', tp); tailG.setAttribute('uv2k', new THREE.BufferAttribute(tuv, 2)); tailG.setIndex(ti);
	const woolCap = mat({ color: 0xffffff, rough: .92, bump: 2, vary: .06, side: THREE.DoubleSide, head: 'varying vec2 tuv;', vertex: 'tuv = uv2k;', paint: `float ku = tuv.x * 44., kv = tuv.y * 46., kx = abs(fract(ku) - .5) * 2., st = fract(kv + kx * .55), loop = (1. - pow(abs(st - .5) * 2., 2.)) * (1. - pow(abs(kx - .5) * 2., 4.)); height = loop;
		diffuseColor.rgb = mix(vec3(.62, .045, .06), vec3(.86, .82, .72), step(.5, fract(tuv.y * 5.5 + .25))) * (.5 + .6 * loop);` }); { const c = woolCap.onBeforeCompile; woolCap.onBeforeCompile = (s, r) => { c(s, r); s.vertexShader = 'attribute vec2 uv2k;\n' + s.vertexShader; }; }
	const capG = new THREE.Group(); capG.position.set(.12, 1.52, -.12); capG.rotation.set(-.12, 0, -.16); head.add(capG); const tail = mesh(tailG, woolCap, { parent: capG }); tail.frustumCulled = false;
	const ballOf = (r, count, seed, tint, w) => { const g = new THREE.IcosahedronGeometry(r * .62, 3); return hair(g, count, w, seed, (p, n, q) => ({ len: r * .55, wild: .6, lift: .9, comb: V(q() - .5, q() - .5, q() - .5), tint })); };
	mesh(new THREE.TorusGeometry(.74, .13, 16, 60).rotateX(Math.PI / 2), mat({ color: 0xe6dcc6, rough: .95, bump: 2.2, vary: .06, head: 'varying vec3 pp;', vertex: 'pp = position;', paint: 'float rib = abs(fract(atan(pp.x, pp.z) / 6.2832 * 46.) - .5) * 2.; height = rib; diffuseColor.rgb *= .6 + .45 * rib;' }), { size: [1, 1.25, 1], parent: capG });
	const tassel = mesh(ballOf(.27, 2600, 77, [.88, .84, .74], .012), soft({ rimPower: .5 }), { parent: capG }); mesh(new THREE.IcosahedronGeometry(.17, 2), mat({ color: 0xb8ae98 }), { parent: tassel });

	/* ---------- what the bear does: everything follows from t ---------- */
	const heroAt = t => { const from = V(-2.3, 0, 5.2), to = V(.6, 0, 3.98), q = (t - FREEZE) / (BUMP - FREEZE); if (q <= 1) { const s = q < 0 ? 1.45 * q : .55 * q + .45 * (1 - (1 - q) ** 2); return from.lerp(to, s); } return to.add(V(-.1, 0, .06).multiplyScalar(easeOut((t - BUMP) / .5))); };
	const bodyYaw = t => t < 2.62 ? Math.PI : Math.PI * (1 - spring(t - 2.62, 1.05, 6.2) * smooth(2.62, 2.74, t)) + 0;
	const lookX = keys([[2.2, 0], [2.5, .75], [2.72, .5], [2.95, -.1], [3.1, .3], [3.4, .42], [3.75, -.42]]);          // the head leads the body, then sweeps the crowd
	const headYaw = t => { const h = heroAt(t), aim = Math.atan2(h.x - .0, h.z + 1.2) * 1.05; return mix(lookX(t), aim, smooth(3.6, 4.1, t)); }, lean = keys([[2.6, 0], [2.95, -.07], [3.3, .1], [6.9, .12], [7.12, .06], [8.15, .44], [9.2, .47]]), nod = keys([[0, .32], [1.2, .42], [2.1, .36], [2.35, -.05], [2.8, .05], [3.3, .2], [3.8, .24], [6.8, .3], [7.05, .12], [8.1, .42], [9.2, .44]]);
	const lids = keys([[2.2, .95], [2.5, .3], [3.1, .22], [3.7, .5], [4.6, .62], [5.6, .5], [6.9, .56], [7.05, .1], [7.7, .12], [8.2, .36], [9.2, .5]]), blink = t => [4.75, 7.55].reduce((a, b) => Math.max(a, 1 - Math.abs(t - b) / .1), 0);
	function moveBear(t) {
		const yaw = bodyYaw(t), tuck = smooth(2.98, 3.2, t), plop = spring(t - 3.0, 3, 9), breathe = Math.sin(t * 1.7), bump = t - BUMP;
		bear.rotation.y = yaw; bear.position.y = .12 * Math.sin(clamp((t - 2.6) / .42) * Math.PI); torso.rotation.set(lean(t), 0, .03 * Math.sin(t * .9)); torso.scale.set(1 + .006 * breathe, 1 + .008 * breathe, 1 + .012 * breathe);
		head.rotation.set(nod(t) + .02 * breathe, headYaw(t), .07 * Math.sin(t * .8 + 1) + .16 * smooth(7.2, 8, t) - .06, 'YXZ');
		arms.forEach((g, i) => { const s = i * 2 - 1, fly = Math.exp(-(((t - 2.88) / .2) ** 2)); g.rotation.set(-lean(t) * .9 - .06 - .25 * fly, 0, s * (.06 + .5 * fly)); });
		legs.forEach(({ g, beans, s }) => { const hero = s > 0, curl = hero && bump > 0 ? Math.exp(-bump * 3.2) * Math.sin(bump * 17) : 0; g.position.z = mix(-.15, 1 + (hero ? .3 : 0), clamp(tuck * plop, 0, 1.2)); g.position.y = .78 + .1 * Math.sin(clamp((t - 2.98) / .24) * Math.PI) ; g.rotation.set(-.12 * curl, s * .1 + (hero ? -.06 : 0), 0); beans.forEach((b, i) => { if (i) b.position.y = pads[i][1] + (i ? .06 * curl : 0); }); });
		const twitch = Math.exp(-(((t - 2.16) / .05) ** 2)) + Math.exp(-(((t - 2.34) / .05) ** 2)); ears.forEach((g, i) => { g.rotation.x = -.1 + (i ? .55 : .15) * twitch; g.rotation.z = -(i * 2 - 1) * (.5 + .3 * twitch); });
		const b = Math.max(lids(t), blink(t)); eyes.forEach(({ lid, low }) => { lid.rotation.x = mix(-1.0, .26, clamp(b)); low.rotation.x = Math.PI + mix(.75, .2, clamp(b)); });
		// nightcap: a chain of rings that bends down to one side and swings after the head
		const world = q => bodyYaw(q) + headYaw(q), swing = u => clamp(world(t - .2 * u) - world(t), -1.9, 1.9), pts = [], p = V(0, .02, 0); let dir = 0;
		for (let i = 0; i <= TAIL; i++) { const u = i / TAIL; pts.push([p.clone(), dir]); dir = 2.5 * smooth(.08, .8, u); const a = -.55 + swing(u) * 1.15 * u; const l = 2.75 / TAIL; p.add(V(Math.sin(dir) * Math.cos(a) * l, Math.cos(dir) * l * .82, Math.sin(dir) * Math.sin(a) * -l)); }
		pts.forEach(([c, d], i) => { const u = i / TAIL, r = .74 * Math.sqrt(Math.max(0, 1 - u * .55)) * (1 - smooth(.05, 1, u) * .86), a = -.55 + swing(u) * 1.15 * u, fx = V(Math.cos(d) * Math.cos(a), -Math.sin(d), -Math.cos(d) * Math.sin(a)), fz = V(Math.sin(a), 0, Math.cos(a)); for (let j = 0; j <= RING; j++) { const q = j / RING * TAU, w = 1 + .04 * Math.sin(u * 26 + j * .4) * u; tp.setXYZ(i * (RING + 1) + j, c.x + (fx.x * Math.cos(q) + fz.x * Math.sin(q)) * r * w, c.y + (fx.y * Math.cos(q) + fz.y * Math.sin(q)) * r * w, c.z + (fx.z * Math.cos(q) + fz.z * Math.sin(q)) * r * w); } });
		tp.needsUpdate = true; tailG.computeVertexNormals(); tassel.position.copy(pts[TAIL][0]);
	}

	/* ---------- the penguins ---------- */
	const navy = [.028, .045, .1], chalk = [.86, .88, .88], peach = [.95, .62, .25];
	const plume = p => { const front = p.z - .02 - .55 * Math.max(0, Math.abs(p.x) - .16), belly = smooth(.05, .1, front) * smooth(.68, .62, p.y + Math.abs(p.x) * .25); return lerp3(navy, lerp3(chalk, peach, .75 * smooth(.5, .63, p.y)), belly); };
	const penF = melt(.14, [[0, .4, 0], [.36, .4, .345]], [[0, .77, .01], [.285, .255, .275]]), penG = blob(penF, V(0, .5, 0), 9, 1, plume);
	const down = hair(penG, 2900, .0066, 60, (p, n, q) => p.y > .9 || p.y < .04 || (p.z > .18 && Math.abs(p.y - .79) < .09 && Math.abs(p.x) < .19) ? null : ({ len: .062, root: .95, even: .9, wild: .45, lift: .5, comb: V(0, -1, -.1), tint: plume(p) }));
	const ball = (c, r, a = 14, b = 10) => new THREE.SphereGeometry(1, a, b).scale(...r).translate(...c), orange = mat({ color: 0xff7d14, rough: .42, bump: .2, vary: .12, clearcoat: .35 });
	const HERO = 0, STACK = [1, 2, 3], N = 62, lane = t => heroAt(t);
	const caps = [0xe0332f, 0x1f8fe0, 0x24b36b, 0xf06aa8, 0x7a55e0, 0xf28a1c, 0x12b5b0, 0xe8e2d2];
	const crowd = [{ kind: 'hero', x: 0, z: 0, dir: 0, v: 0, f: 99, color: 0xffc400, size: 1.06, fish: false, id: .2 }];
	// three on each other's shoulders
	for (let i = 0; i < 3; i++) crowd.push({ kind: 'stack', level: i, x: .78, z: 7.7, dir: -.05, v: .62, f: FREEZE + .1 + i * .05, ph: 1.2 + i, color: [0x24b36b, 0xf06aa8, 0x1f8fe0][i], size: .96, id: R(), side: 1 });
	const path = (p, t) => { const u = t - p.f, s = u < 0 ? u * p.v : (1 - Math.exp(-u * (p.kind === 'walk' || p.kind === 'stack' ? 26 : 9))) * p.v / (p.kind === 'walk' || p.kind === 'stack' ? 26 : 9); return [p.x + Math.sin(p.dir) * s, p.z + Math.cos(p.dir) * s]; };
	const clear = p => { for (let t = 0; t <= 3.6; t += .15) { const [x, z] = path(p, t); if (Math.hypot(x, z) < 2.75 || Math.hypot(x - 2.5, z - 2.6) < .8 || Math.hypot(x + 3.1, z - 1.5) < 1) return false; for (const o of crowd) { if (o.kind === 'hero') { if (t > 1.2) { const h = heroAt(t); if (Math.hypot(h.x - x, h.z - z) < .85) return false; } continue; } const [a, b] = path(o, t); if (Math.hypot(a - x, b - z) < .8) return false; } } for (let t = FREEZE; t < BUMP; t += .1) { const h = heroAt(t); if (Math.hypot(h.x - p.x, h.z - p.z) < .92) return false; } return !(Math.abs(p.x) < 2.3 && p.z < 4.9 && p.z > 0); };
	for (let tries = 0; crowd.length < N && tries < 60000; tries++) {
		const z = tries < 30000 ? 3 + R() ** .9 * 11.2 : -3 + R() * 17, half = .42 + (19.4 - z) * .245, x = (R() * 2 - 1) * Math.min(half, 5.4), k = R(), kind = k < .56 ? 'walk' : k < .8 ? 'belly' : 'sit', v = kind === 'walk' ? .75 + R() * .35 : 1.7 + R() * 1.5;
		const p = { kind, x, z, dir: x * .05 + (R() - .5) * .5, v, f: FREEZE + (4 + Math.hypot(x, z)) * .012 + R() * .07, ph: R(), color: caps[Math.floor(R() * caps.length)], size: .86 + R() * .26, fish: R() < .2, id: R(), side: R() < .5 ? -1 : 1, spin: R() < .5 ? (R() - .5) * 5 : 0 };
		if (clear(p)) crowd.push(p);
	}
	const count = crowd.length, set = (geo, m, k = 1, cast = true) => { const i = new THREE.InstancedMesh(geo, m, count * k); i.castShadow = cast; i.receiveShadow = true; i.frustumCulled = false; scene.add(i); return i; };
	const hq = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); penG.setAttribute('hq', hq);
	const bodies = set(penG, soft({ bend: true, rimPower: .6, side: THREE.FrontSide, above: .05 }), 1), fluffM = soft({ bend: true, rim: [.5, 1, 1], rimPower: 1.1, above: .06 }), fluff = slices(down).map(g => { g.setAttribute('hq', new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)); return set(g, fluffM, 1, false); }); bodies.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); bodies.customDepthMaterial.onBeforeCompile = bendIt;
	const wingM = mat({ color: 0x0a1226, rough: .62, bump: .5, scale: 9, vary: .3, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0x3f86a8) });
	const wings = set(ball([0, -.17, 0], [.045, .205, .1]), wingM, 2), feet = set(mergeGeometries([ball([0, .025, .02], [.075, .03, .085]), ...[-1, 0, 1].map(i => ball([i * .052, .022, .1 - Math.abs(i) * .015], [.03, .024, .062], 10, 8))]), orange, 2);
	const beaks = set(mergeGeometries([ball([0, .012, .05], [.062, .036, .088])]), orange), jaws = set(ball([0, -.008, .035], [.05, .02, .07]), orange), whiteM = mat({ color: 0xffffff, rough: .12, bump: 0, vary: 0, clearcoat: 1, clearcoatRoughness: .04, head: 'varying vec3 pp; uniform float pupil;', vertex: 'pp = position;', uniforms: { pupil: { value: .7 } }, paint: 'float er = length(pp.xy) / .07; diffuseColor.rgb = pp.z > 0. ? mix(vec3(.004), vec3(.95), smoothstep(pupil - .05, pupil + .05, er)) : vec3(.95); glow = diffuseColor.rgb * .1;' });
	const balls = set(new THREE.SphereGeometry(.07, 22, 16), whiteM, 2, false), glints = set(new THREE.SphereGeometry(.0135, 8, 6), lit(0xf2fdff, 3.2), 2, false);
	const ID = { head: 'varying vec3 pp; varying float who;', vertex: 'pp = position; who = fract(float(gl_InstanceID) * .618); kitP = position + float(gl_InstanceID) * 1.7;' };
	const domes = set(new THREE.SphereGeometry(.292, 36, 18, 0, TAU, 0, 1.32).scale(1, 1.12, .98), mat({ color: 0xffffff, rough: .95, bump: 1.5, vary: .06, side: THREE.DoubleSide, ...ID, paint: `float bandy = who < .3 ? 0. : who < .65 ? step(.5, fract(pp.y * 9.)) : step(.5, fract(pp.y * 6. + abs(fract(atan(pp.x, pp.z) * 1.91) - .5) * .7)) * step(pp.y, .27); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .84, .78), bandy);` + KNIT(34, 46) }));
	const brims = set(new THREE.TorusGeometry(.272, .044, 12, 40).rotateX(Math.PI / 2).scale(1, 1.35, .98), mat({ color: 0xffffff, rough: .95, bump: 1.4, vary: .05, ...ID, paint: 'float rib = abs(fract(atan(pp.x, pp.z) / 6.2832 * 30.) - .5) * 2.; height = rib; diffuseColor.rgb *= .5 + .6 * rib;' }));
	const poms = set(mergeGeometries([ballOf(.12, 420, 5, [1, 1, 1], .0085)]), soft({ rimPower: .6 })), fishes = set(fishGeo, fishM);
	{ const c = new THREE.Color(); crowd.forEach((p, i) => { for (const m of [domes, brims]) m.setColorAt(i, c.set(p.color)); poms.setColorAt(i, p.id < .5 ? c.set(0xf4eee0) : c.set(p.color).lerp(new THREE.Color(0xffffff), .35)); }); }
	const scarf = mesh(new THREE.TorusGeometry(.305, .062, 12, 52).rotateX(Math.PI / 2), mat({ color: 0xd8262c, rough: .95, bump: 1.4, vary: .08, head: 'varying vec3 pp;', vertex: 'pp = position;', paint: 'float rib = abs(fract(atan(pp.x, pp.z) / 6.2832 * 34. + pp.y * 9.) - .5) * 2.; height = rib; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .85, .74), step(.62, fract(atan(pp.x, pp.z) * 1.9))) * (.5 + .6 * rib);' }), { size: [1, .95, .98], parent: scene }); scarf.matrixAutoUpdate = false;
	const scarfEnd = mesh(new THREE.CapsuleGeometry(.05, .2, 6, 14).scale(1, 1, .45).translate(0, -.12, 0), scarf.material, { parent: scene }); scarfEnd.matrixAutoUpdate = false;

	/** Where one penguin is and what it is doing at time t. */
	const heroYaw = keys([[0, 1.2], [2.9, 1.15], [3.75, .75], [4.8, .15], [5.8, -.35], [6.95, -.62], [7.1, -.42], [9.2, -.4]]);
	function pose(p, t) {
		const u = t - p.f, frozen = u >= 0, fear = spring(u, 4.5, 8) * smooth(0, .04, u), o = { lift: 0, pitch: 0, roll: 0, wings: [.25, .25], feet: [0, 0], hx: 0, hy: 0, hz: 0, eye: 1 + .2 * fear, gx: 0, gy: 0, jaw: .05 + .5 * fear, squash: 1, cap: 0, blink: 1 }, tick = frozen ? .012 * Math.sin(t * 61 + p.id * 40) * Math.exp(-u * .5) : 0;
		if (p.kind === 'hero') {
			const h = heroAt(t), go = smooth(0, .25, t - FREEZE), w = t * 3.1, hit = t - BUMP, wob = hit > 0 ? Math.exp(-hit * 4.5) * Math.sin(hit * 21) : 0; o.x = h.x; o.z = h.z; o.yaw = heroYaw(t); o.roll = mix(.13 * Math.sin(t * 8), .17 + .11 * Math.sin(w) + .03 * Math.sin(t * 9), go); o.roll = hit > 0 ? mix(.17 + .11 * Math.sin(BUMP * 3.1), 0, smooth(0, .22, hit)) + .2 * wob : o.roll; o.pitch = hit > 0 ? .1 * wob : .05 * Math.sin(w * .8 + 1) * go;
			const up = 1 - smooth(-.02, .16, hit); o.feet = [mix(Math.max(0, Math.sin(t * 8)) * .1, .17, go) * up, 0]; o.wings = [mix(.5, 1.25 + .3 * Math.sin(w * 2), go), mix(.5, 1.45 + .32 * Math.sin(w * 2 + 1.4), go)].map(a => mix(a, 1.0 - .75 * smooth(.5, .9, hit), smooth(0, .2, hit)));
			o.eye = 1 + .28 * go; o.gx = hit > 0 ? 0 : mix(0, .5 * Math.sin(t * 2.6), go) ; o.gy = .5 * smooth(1.0, 1.25, hit); o.hz = hit > 0 ? 0 : -o.roll * .7; o.hx = -.2 * smooth(1.0, 1.5, hit) - .03 * wob; o.hy = -o.yaw * 0 + .5 * smooth(.6, 1.1, hit) * 0; o.jaw = .1 + .5 * smooth(0, .1, hit) * smooth(1.0, .5, hit); o.cap = .12 * wob; o.hop = hit > 0 && hit < .34 ? .5 * hit * (.34 - hit) * 8 : 0; o.squash = 1 - .16 * (hit > 0 ? Math.exp(-hit * 9) * Math.cos(hit * 24) * smooth(0, .03, hit) : 0);
			o.blink = 1 - Math.max(0, 1 - Math.abs(t - 5.35) / .08, 1 - Math.abs(t - 7.86) / .07, 1 - Math.abs(t - 8.06) / .07); return o;
		}
		[o.x, o.z] = path(p, t); o.yaw = p.dir; o.gx = p.side * .55 * smooth(.05, .16, u); o.gy = .12 * smooth(.05, .2, u); o.blink = frozen ? 1 : 1 - Math.max(0, 1 - Math.abs((t + p.id * 3) % 1.9 - .5) / .07);
		if (p.kind === 'walk' || p.kind === 'stack') {
			const s = p.side ?? 1, ph = Math.PI / 2 * s + (p.id - .5) * .8 + 9.4 * Math.min(u, 0), roll = Math.sin(ph), deep = p.kind === 'stack' ? .1 : .2; o.roll = -deep * roll * (1 + .35 * fear) + tick; o.lift = .02 * Math.abs(roll); o.yaw += .16 * Math.cos(ph); o.feet = [Math.max(0, -roll) * .11, Math.max(0, roll) * .11]; o.wings = [.42 + .25 * roll + .75 * fear * p.id, .42 - .25 * roll + .75 * fear * (1 - p.id)]; o.hz = -o.roll * .8; o.hy = p.side * .3 * smooth(.1, .3, u); o.squash = 1 + .1 * Math.exp(-u * 9) * Math.sin(u * 28) * (frozen ? 1 : 0);
			if (p.kind === 'stack') { const L = p.level; o.lift = L * .93 + (L ? .02 * Math.abs(roll) : 0); const sway = .11 * Math.sin(t * 2.2) * (frozen ? 0 : 1) + (frozen ? .11 * Math.sin(p.f * 2.2) + .16 * fear + .02 * Math.sin(t * 7) * Math.exp(-u * .6) : 0); o.x += sway * L * L * .55; o.roll = -sway * L * .8 + (L ? 0 : o.roll); if (L) { o.feet = [0, 0]; o.wings = [1.2 + .3 * fear, 1.3 + .2 * fear]; } }
		} else if (p.kind === 'belly') { const sp = p.spin * .5 * Math.min(u, 0); o.pitch = 1.42; o.lift = .3 + .025 * Math.sin(t * 9 + p.ph * 6) * (frozen ? 0 : 1); o.yaw += sp + .1 * tick; o.hx = -1.28 - .12 * fear; o.wings = [.95 + .25 * Math.sin(t * 7 + p.ph * 9) * (frozen ? 0 : 1) + .4 * fear, 1 + .4 * fear]; o.back = .55; o.feet = [.02, .02]; o.gx = p.side * .5 * smooth(.05, .16, u); }
		else { const sp = p.spin * Math.min(u, 0); o.pitch = -.92 + .1 * fear; o.lift = .27; o.yaw += sp + tick * .4; o.hx = .45; o.wings = [1.25 + .3 * Math.sin(t * 11 + p.ph * 9) * (frozen ? 0 : 1) + .4 * fear, 1.25 - .3 * Math.sin(t * 11 + p.ph * 9) * (frozen ? 0 : 1) + .4 * fear]; o.feet = [.05, .05]; o.toe = -.5; }
		return o;
	}
	const M = new THREE.Matrix4(), L4 = new THREE.Matrix4(), one = V(1, 1, 1), hide = new THREE.Matrix4().makeScale(0, 0, 0), tmpP = V(), tmpQ = new THREE.Quaternion();
	let shot = 0, show; const lensNow = new THREE.PerspectiveCamera(40, 1, .05, 400), eyeNow = V(), frustum = new THREE.Frustum(), ballS = new THREE.Sphere(V(), 1);
	function movePenguins(t) {
		const c = show.camera(t); eyeNow.copy(c.eye); lensNow.fov = c.fov + 3; lensNow.aspect = film.width / film.height * 1.05; lensNow.position.copy(c.eye); lensNow.lookAt(c.target); lensNow.updateMatrixWorld(); lensNow.updateProjectionMatrix(); frustum.setFromProjectionMatrix(seen.multiplyMatrices(lensNow.projectionMatrix, lensNow.matrixWorldInverse)); fluff.forEach(m => { m.count = 0; });
		crowd.forEach((p, i) => {
			const o = pose(p, t), s = p.size, drop = [bodies, beaks, jaws, domes, brims, poms, fishes];
			// for the close shots the way to the lens is cleared
			const gone = p.kind !== 'hero' && ((shot === 1 && p.z > 5 && !(p.z < 7.2 && (p.x > 2.0 || p.x < -4.2))) || (shot === 2 && p.z > 4.6 && Math.abs(p.x) < 3.4 && !(p.kind === 'none')));
			if (gone) { drop.forEach(m => m.setMatrixAt(i, hide)); for (const m of [wings, feet, balls, glints]) { m.setMatrixAt(i * 2, hide); m.setMatrixAt(i * 2 + 1, hide); } return; }
			M.compose(V(o.x, o.lift, o.z), quat(o.pitch, o.yaw, o.roll), V(s / Math.sqrt(o.squash), s * o.squash, s / Math.sqrt(o.squash)));
			const q = quat(o.hx, o.hy, o.hz); hq.setXYZW(i, q.x, q.y, q.z, q.w); bodies.setMatrixAt(i, M);
			// the down: only on penguins in the picture (or in its mirror image), and not on the side that faces away
			ballS.center.set(o.x, o.lift + .5, o.z); let inside = frustum.intersectsSphere(ballS); ballS.center.y *= -1; inside ||= frustum.intersectsSphere(ballS);
			if (inside) { const to = Math.atan2(eyeNow.x - o.x, eyeNow.z - o.z) - o.yaw, tilted = p.kind === 'belly' || p.kind === 'sit'; fluff.forEach((m, k) => { if (!tilted && Math.cos(to - k * TAU / 8) < -.8) return; m.setMatrixAt(m.count, M); m.geometry.attributes.hq.setXYZW(m.count++, q.x, q.y, q.z, q.w); }); }
			const put = (m, k, at, r, sc = one) => m.setMatrixAt(k, L4.compose(at, r, sc).premultiply(M)), onHead = (m, k, at, r, sc) => put(m, k, tmpP.copy(at).sub(NECK).applyQuaternion(q).add(NECK), tmpQ.copy(q).multiply(r), sc);
			onHead(beaks, i, V(0, .735, .255), quat(-.06 - o.jaw * .25, 0, 0)); onHead(jaws, i, V(0, .715, .25), quat(.1 + o.jaw * .7, 0, 0));
			for (const e of [0, 1]) { const sx = e * 2 - 1, at = V(sx * .108, .815, .222); onHead(balls, i * 2 + e, at, quat(-o.gy, sx * .28 * (1 - Math.abs(o.gx)) + o.gx, 0), V(o.eye, o.eye * Math.max(.08, o.blink), .82)); onHead(glints, i * 2 + e, at.clone().add(V(-.024 * o.eye, .03 * o.eye, .0555)), quat(0, 0, 0), V(1, o.blink > .5 ? 1 : .01, 1));
				put(wings, i * 2 + e, V(sx * .315, .58, -.01), quat(o.back ?? 0, 0, sx * o.wings[e])); put(feet, i * 2 + e, V(sx * .135, .0 + o.feet[e], .06 + o.feet[e] * .7), quat((o.toe ?? 0) - o.feet[e] * 2, sx * .25, 0)); }
			const cq = quat(-.3 + o.cap, 0, (p.id - .5) * .16), cap = (y) => V(0, y, 0).applyQuaternion(cq).add(V(0, .812 + (o.hop ?? 0), -.004)); onHead(domes, i, cap(.008), cq); onHead(brims, i, cap(.105), cq); onHead(poms, i, cap(.365), cq, V(1, 1, 1).multiplyScalar(p.kind === 'hero' ? 1.35 : 1));
			if (p.fish && p.kind === 'walk') onHead(fishes, i, V(0, .705, .345), quat(.1, 0, .12 * Math.sin(t * 9 * (t < p.f ? 1 : .2) + p.id * 9)), V(.95, .95, .95)); else fishes.setMatrixAt(i, hide);
			if (p.kind === 'hero') { scarf.matrix.copy(L4.compose(V(0, .6, .01), quat(.1, 0, 0), one).premultiply(M)); scarfEnd.matrix.copy(L4.compose(V(.15, .6, .335), quat(-.12 - .1 * Math.sin(t * 4), .5, .2 + .1 * Math.sin(t * 3)), one).premultiply(M)); }
		});
		for (const m of [bodies, ...fluff, beaks, jaws, domes, brims, poms, fishes, wings, feet, balls, glints]) m.instanceMatrix.needsUpdate = true; for (const m of fluff) m.geometry.attributes.hq.needsUpdate = true; hq.needsUpdate = true;
		whiteM.userData.u.pupil.value = mix(.74, .5, smooth(FREEZE, FREEZE + .15, t));
	}

	/* ---------- light ---------- */
	const moon = sunLight(scene, V(-.62, .8, .42), 0xbfeaff, 1.9, { radius: 13, map: 2048, center: V(0, 0, 6), far: 60 });
	const back = new THREE.DirectionalLight(0x5dffc4, 1.5); back.position.set(.5, .55, -1); scene.add(back); scene.add(new THREE.HemisphereLight(0x4f8fb8, 0x1c3a4c, .55));
	const glowL = new THREE.PointLight(0xff8a30, 26, 16, 1.9); glowL.position.set(2.5, .95, 2.95); scene.add(glowL);
	const throwL = new THREE.SpotLight(0xff9440, 120, 17, 1.12, .7, 1.6); throwL.position.set(2.5, .62, 2.85); throwL.target.position.set(.2, .1, 9); throwL.castShadow = true; throwL.shadow.mapSize.setScalar(1024); throwL.shadow.camera.near = .3; throwL.shadow.bias = -.002; scene.add(throwL, throwL.target);

	/* ---------- snow, breath, flying ice ---------- */
	const q = rng(8), seeds = Array.from({ length: 700 }, () => [q(), q(), q(), q(), q()]);
	const snow = puffs(420, (i, t) => { const [a, b, c, d, e] = seeds[i], y = 9 - ((b * 9 + t * (.45 + .4 * d)) % 9); return { at: V((a - .5) * 14 + Math.sin(t * .8 + e * 9) * .3, y, -6 + c * 24), size: .018 + .022 * d, alpha: .75 }; }, { color: 0xe6f6ff, softness: .1 });
	const mist = puffs(26, (i, t) => { const a = seeds[i + 420]; return { at: V((a[0] - .5) * 30 + t * .25, .5 + a[1] * .9, -16 + a[2] * 11), size: 2.4 + a[3] * 2.4, alpha: .085 }; }, { color: 0x4fa5b5 });
	const breathers = crowd.map((p, i) => i).filter(i => crowd[i].kind !== 'belly');
	const breath = puffs(330, (i, t) => {
		if (i < 230) { const n = breathers[i % breathers.length], p = crowd[n], k = Math.floor(i / breathers.length), age = ((t + p.id * 1.6 + k * .4) % 1.6) - .1; if (age < 0 || age > 1 || (shot && p.z > 5 && n)) return null; const o = pose(p, t - age); return { at: V(o.x + Math.sin(o.yaw) * (.42 + age * .3), (o.lift || 0) + .74 * p.size + age * .22, o.z + Math.cos(o.yaw) * (.42 + age * .3)), size: .05 + age * .17, alpha: .2 * (1 - age) * smooth(0, .15, age) }; }
		const j = i - 230, [a, b, c, d, e] = seeds[i], born = j < 40 ? 3.35 + a * .35 : 8.16 + a * .5, age = t - born; if (age < 0 || age > 1.3) return null; bear.updateMatrixWorld(); const n = head.localToWorld(V((b - .5) * .2, .5, 1.72)), f = head.localToWorld(V((b - .5) * .8, .5 - .5 + c * .5, 3.1)).sub(n).normalize(); return { at: n.addScaledVector(f, 1.7 * (1 - Math.exp(-age * 1.6))).add(V(0, age * .16, 0)), size: .1 + age * (.28 + .4 * d), alpha: (j < 40 ? .06 : .075) * (1 - age / 1.3) * smooth(0, .1, age) }; }, { color: 0xbfe4ee });
	const chips = puffs(270, (i, t) => { const [a, b, c, d, e] = seeds[i + 420];
		if (i < 120) { const age = t - 2.78 - a * .3; if (age < 0 || age > .9) return null; const an = b * TAU, r = 2 + (1.5 + 2.2 * c) * age; return { at: V(Math.cos(an) * r, Math.max(.03, .1 + (1 + 2.2 * d) * age - 4 * age * age), Math.sin(an) * r), size: i % 3 ? .02 + .02 * e : .18 + age * .7, alpha: (i % 3 ? .9 : .22) * (1 - age / .9) }; }
		if (i < 250) { const p = crowd[4 + i % (count - 4)], age = t - p.f - a * .06; if (age < 0 || age > .55 || p.kind === 'walk' || shot) return null; const [x, z] = path(p, p.f); return { at: V(x + Math.sin(p.dir) * (.35 + age * 2) + (b - .5) * (.3 + age), .03 + (1.2 * d + .5) * age - 3 * age * age + .02, z + Math.cos(p.dir) * (.35 + age * 2.2)), size: i % 2 ? .016 + .014 * e : .08 + age * .5, alpha: (i % 2 ? .9 : .25) * (1 - age / .55) }; }
		const age = t - BUMP; if (age < 0 || age > .7) return null; return { at: V(.9 + (b - .5) * .5 + (a - .5) * age, .55 + d * .6 + .8 * age * c - 3 * age * age, 3.62 + age * .8 * e), size: .02 + .02 * e, alpha: .9 * (1 - age / .7) }; }, { color: 0xdff4ff, softness: .5 });
	scene.add(snow, mist, breath, chips);

	const camA = keys([[0, [.55, .85, 15.4]], [1.1, [.35, 1.9, 17.2]], [2.3, [.1, 3.3, 19]], [2.9, [0, 3.35, 18.8]], [3.8, [0, 3.05, 17.2]]]), aimA = keys([[0, [.1, 1.75, 5]], [1.1, [0, 1.9, 4]], [2.3, [0, 2.0, 3]], [3.8, [0, 2.2, 3]]]);
	let last = -1;
	return show = {
		sound: [
			{ t: 0.15, s: 'tap', gain: 0.16, pitch: 1.3, pan: -0.4 },
			{ t: 0.4, s: 'tap', gain: 0.16, pitch: 1.4, pan: -0.13 },
			{ t: 0.65, s: 'tap', gain: 0.16, pitch: 1.5, pan: 0.14 },
			{ t: 0.9, s: 'tap', gain: 0.16, pitch: 1.3, pan: 0.41 },
			{ t: 1.15, s: 'tap', gain: 0.16, pitch: 1.4, pan: -0.4 },
			{ t: 1.4, s: 'tap', gain: 0.16, pitch: 1.5, pan: -0.13 },
			{ t: 1.65, s: 'tap', gain: 0.16, pitch: 1.3, pan: 0.14 },
			{ t: 1.9, s: 'tap', gain: 0.16, pitch: 1.4, pan: 0.41 },
			{ t: 2.15, s: 'tap', gain: 0.16, pitch: 1.5, pan: -0.4 },
			{ t: 2.4, s: 'tap', gain: 0.16, pitch: 1.3, pan: -0.13 },
			{ t: 2.65, s: 'tap', gain: 0.16, pitch: 1.4, pan: 0.14 },
			{ t: 0.9, s: 'chirp', gain: 0.12, pan: -0.4 },
			{ t: 2.0, s: 'chirp', gain: 0.12, pan: 0.4 },
			{ t: 3.05, s: 'whoosh', gain: 0.5, dur: 0.7 },
			{ t: 3.05, s: 'thud', gain: 0.8 },
			{ t: 3.08, s: 'swish', gain: 0.4 },
			{ t: 3.08, s: 'squeak', gain: 0.3, pitch: 0.8 },
			{ t: 3.45, s: 'squeak', gain: 0.16, dur: 0.42, pitch: 0.8, pan: -0.3 },
			{ t: 3.95, s: 'squeak', gain: 0.18, dur: 0.42, pitch: 0.85, pan: -0.24 },
			{ t: 4.45, s: 'squeak', gain: 0.2, dur: 0.42, pitch: 0.9, pan: -0.18 },
			{ t: 4.95, s: 'squeak', gain: 0.22, dur: 0.42, pitch: 0.8, pan: -0.12 },
			{ t: 5.45, s: 'squeak', gain: 0.24, dur: 0.42, pitch: 0.85, pan: -0.06 },
			{ t: 5.95, s: 'squeak', gain: 0.26, dur: 0.42, pitch: 0.9, pan: 0.0 },
			{ t: 6.45, s: 'squeak', gain: 0.28, dur: 0.42, pitch: 0.8, pan: 0.06 },
			{ t: 6.97, s: 'soft', gain: 0.8, pitch: 1.2 },
			{ t: 6.97, s: 'boing', gain: 0.35, pitch: 0.9 },
			{ t: 7.55, s: 'moan', gain: 0.3, dur: 1.4, pitch: 1.4 },
			{ t: 8.5, s: 'chirp', gain: 0.25 },
		], room: 'outside',
		music: { style: 'bounce', gain: .4, bpm: 120, parts: ['mallet', 'bass', 'ticks'], until: 3 }      /* silence when everybody freezes */, ambience: { s: 'wind', gain: .14 },
		duration: 9, scene, clear: 0x06121c, glow: 1.15,
		sky: { color: 0x7fd8e0, intensity: 1.15, radius: 11, map: 1024, center: t => t < CUT1 ? V(0, 0, 6) : V(0, 1, 3) },
		lamps: [{ ...moon, size: 1.6 }, { light: throwL, home: throwL.position.clone(), size: .07 }],
		update(t) {
			shot = t < CUT1 - 1e-4 ? 0 : t < CUT2 - 1e-4 ? 1 : 2; const f = 1 + .07 * Math.sin(t * 13) + .05 * Math.sin(t * 23.7 + 1); iceU.flick.value = f; const dim = shot ? .5 : 1; glowL.intensity = 17 * f * dim; throwL.intensity = 105 * f * dim; flame.scale.set(1, 1.8 + .25 * Math.sin(t * 17), 1);
			moveBear(t); movePenguins(t); snow.set(t); mist.set(t); breath.set(t); chips.set(t);
		},
		before(renderer, lens, t, s) {
			if (!s) hairs.forEach(m => { m.updateWorldMatrix(true, false); trim(m, lens); });
			if (Math.abs(t - last) > .03 || t < last) { last = t; auroraScene.children[0].material.uniforms.T.value = t; renderer.setRenderTarget(auroraRT); renderer.render(auroraScene, flatCam); }
			for (const o of [snow, mist, breath, chips]) o.visible = false; floor.draw(renderer, lens); for (const o of [snow, mist, breath, chips]) o.visible = true;
		},
		camera(t) {
			const d = drift(t, .02, 1.2);
			if (t < CUT1 - 1e-4) return { eye: camA(t).add(d).add(shake(t, 3.0, .05)), target: aimA(t), fov: 36, aperture: .02, focus: 13 };
			const h = heroAt(t);
			if (t < CUT2 - 1e-4) { const u = (t - CUT1) / (CUT2 - CUT1); return { eye: V(h.x * .78 - .25, mix(.95, .8, u), h.z + mix(5.7, 5.3, u)).add(d), target: V(h.x * .8, mix(1.8, 1.75, u), h.z - .6), fov: 39, aperture: .03, focus: 5.2 }; }
			const u = t - CUT2, k = smooth(.9, 2.1, u); return { eye: V(mix(-.55, -.3, k), mix(.75, .95, k), mix(9.2, 10.9, k)).add(d.multiplyScalar(.6)).add(shake(t, BUMP, .012)), target: V(mix(.75, .22, k), mix(1.15, 2.05, k), 3.6), fov: 36, aperture: .025, focus: mix(5.3, 7, k) };
		},
		grade: t => ({ exposure: 1.2, bloom: .5, vignette: .42, saturation: 1.12, contrast: 1.08, lift: [.0, .01, .022], grain: .028, fade: smooth(9, 8.85, t) }),
	};
};
