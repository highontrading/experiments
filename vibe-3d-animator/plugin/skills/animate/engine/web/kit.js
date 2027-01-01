import * as THREE from 'three';

/* ---------- numbers and movement ---------- */
export const halton = (i, b) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Seeded random numbers. Never use Math.random: two browsers draw different frames of the same film. */
export function rng(seed) {
	let s = seed >>> 0;
	return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** 0 to 1 with overshoot and settle: `hz` swings a second, `damp` how fast they die. */
export const spring = (t, hz = 3, damp = 7) => t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(2 * Math.PI * hz * t);
export const easeOut = (t, p = 3) => 1 - (1 - clamp(t)) ** p;
export const easeIn = (t, p = 3) => clamp(t) ** p;
/** Smooth path through keys [[time, value or [x,y,z]], ...]. */
export function keys(list) {
	const at = (i, d) => { const v = list[clamp(i, 0, list.length - 1)][1]; return Array.isArray(v) ? v[d] : v; };
	const one = (t, d) => {
		if (t <= list[0][0]) return at(0, d);
		let i = list.findIndex(k => k[0] > t); if (i < 0) return at(list.length - 1, d); i--;
		const [t0, t1] = [list[i][0], list[i + 1][0]], u = (t - t0) / (t1 - t0), h = t1 - t0;
		const slope = j => j <= 0 || j >= list.length - 1 ? 0 : (at(j + 1, d) - at(j - 1, d)) / (list[j + 1][0] - list[j - 1][0]);
		const u2 = u * u, u3 = u2 * u;
		return (2 * u3 - 3 * u2 + 1) * at(i, d) + (u3 - 2 * u2 + u) * h * slope(i) + (3 * u2 - 2 * u3) * at(i + 1, d) + (u3 - u2) * h * slope(i + 1);
	};
	return Array.isArray(list[0][1]) ? t => V(one(t, 0), one(t, 1), one(t, 2)) : t => one(t, 0);
}
/** Handheld camera drift, a small Vector3. */
export const drift = (t, size = .02, speed = 1, seed = 0) => V(...[0, 1, 2].map(i => size * (Math.sin(t * speed * (1.7 + i * .6) + seed + i * 2.1) * .6 + Math.sin(t * speed * (3.9 - i * .7) + seed * 2 + i) * .4)));
/** A hit at time t0 that shakes and dies away. */
export const shake = (t, t0, size = .1, hz = 11, damp = 6) => t < t0 ? V() : V(Math.sin((t - t0) * hz * 6.3), Math.cos((t - t0) * hz * 5.1), Math.sin((t - t0) * hz * 4.3 + 1)).multiplyScalar(size * Math.exp(-(t - t0) * damp));

/* ---------- surfaces ---------- */
const CUT = 'uniform float uSweep; uniform vec2 kitScreen;\n', HIDE = 'if (uSweep > -1. && gl_FragCoord.x / kitScreen.x > uSweep) discard;';
export const SCREEN = { value: new THREE.Vector2(1080, 1920) };
export const U = { time: { value: 0 }, pass: { value: 0 }, rand: { value: new THREE.Vector4() }, sweep: { value: -9 }, sweepSoft: { value: .0015 }, soft: { value: 0 } };
export const NOISE = `
float kh(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float kn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
	return mix(mix(mix(kh(i), kh(i + vec3(1,0,0)), f.x), mix(kh(i + vec3(0,1,0)), kh(i + vec3(1,1,0)), f.x), f.y),
	           mix(mix(kh(i + vec3(0,0,1)), kh(i + vec3(1,0,1)), f.x), mix(kh(i + vec3(0,1,1)), kh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float kf(vec3 p){ return (kn(p) * .5 + kn(p * 2.03 + 7.1) * .25 + kn(p * 4.1 + 3.7) * .125 + kn(p * 8.3 + 1.9) * .0625) / .9375; }
`;
/**
 * A physical material whose wear is computed, not painted: colour patches, uneven shine, fine relief, dirt.
 *   mat({ color, rough, metal, vary: .2, roughVary: .2, bump: .3, scale: 3, stretch: [1,1,1], ...any MeshPhysicalMaterial option })
 * GLSL hooks: `vertex` may change `transformed` (and `objectNormal`), `paint` may change diffuseColor.rgb, `rough_`, `glow` (emitted light) and `height` (relief).
 * In hooks: kitP = place on the object, kitW = place in the world, uTime, noises kn() and kf(). `uniforms` adds your own.
 * U.sweep wipes any scene between a flat plastic look (right of the line) and the finished look (left): -9 finished, 0..1 = position across the screen.
 */
export function mat({ color = 0xffffff, rough = .6, metal = 0, vary = .12, roughVary = .15, bump = .15, scale = 3, stretch = [1, 1, 1], vertex = '', paint = '', head = '', uniforms = {}, flat, normals = '', ...rest } = {}) {
	const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...rest });
	const own = { uVary: { value: vary }, uRV: { value: roughVary }, uBump: { value: bump }, uScale: { value: scale }, uStretch: { value: V(...stretch) }, uFlat: { value: new THREE.Color(flat ?? color) }, uTime: U.time, uPass: U.pass, uRand: U.rand, uSweep: U.sweep, uSoft: U.sweepSoft, ...uniforms };
	const decl = 'uniform float uVary, uRV, uBump, uScale, uTime, uPass, uSweep, uSoft; uniform vec3 uStretch, uFlat; uniform vec4 uRand; varying vec3 kitP, kitW;\n' + NOISE + head + '\n';
	m.userData.u = own;
	m.onBeforeCompile = s => {
		Object.assign(s.uniforms, own);
		s.vertexShader = decl + s.vertexShader
			.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + normals)
			.replace('#include <begin_vertex>', `#include <begin_vertex>\n kitP = position;\n #ifdef USE_INSTANCING\n kitP += instanceMatrix[3].xyz * 7.13;\n #endif\n ${vertex}`)
			.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 kw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n kw = instanceMatrix * kw;\n #endif\n kitW = (modelMatrix * kw).xyz;`);
		s.fragmentShader = decl + s.fragmentShader
			.replace('#include <color_fragment>', `#include <color_fragment>
				vec3 kp = kitP * uScale * uStretch; float kBig = kf(kp), height = kf(kp * 5.3 + 11.), rough_ = roughness; vec3 glow = vec3(0.);
				diffuseColor.rgb *= 1. + (kBig - .5) * 2. * uVary + (height - .5) * uVary;
				rough_ = clamp(rough_ + (kBig - .5) * 2. * uRV, .02, 1.);
				${paint}`)
			.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough_, .02, 1.);')
			.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
				if (uBump > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
					vec2 dh = vec2(dFdx(height), dFdy(height)) * uBump * .06 / uScale; normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`)
			.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += glow;')
			.replace('#include <dithering_fragment>', `#include <dithering_fragment>
				if (uSweep > -1.) { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float up = dot(fn, normalize((viewMatrix * vec4(.35, .85, .4, 0.)).xyz));
					gl_FragColor.rgb = mix(gl_FragColor.rgb, uFlat * (.42 + .4 * max(up, 0.)), smoothstep(uSweep - uSoft, uSweep + uSoft, gl_FragCoord.x / kitScreen.x)); }`)
			.replace('void main() {', 'uniform vec2 kitScreen;\nvoid main() {');
		s.uniforms.kitScreen = SCREEN;
	};
	m.customProgramCacheKey = () => vertex + '|' + paint + '|' + head + '|' + normals;
	return m;
}
/** A light source you can see: neon, bulb, screen. */
export const lit = (color, power = 5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), fog: false });

/* ---------- building ---------- */
export function mesh(geo, material, { at = [0, 0, 0], turn = [0, 0, 0], size = 1, parent, shadow = true } = {}) {
	const m = new THREE.Mesh(geo, material); m.position.set(...at); m.rotation.set(...turn);
	if (Array.isArray(size)) m.scale.set(...size); else m.scale.setScalar(size);
	m.castShadow = m.receiveShadow = shadow; parent?.add(m); return m;
}
/** Many copies in one draw call. list: [{ at, turn, size, color }]. */
export function many(geo, material, list, parent) {
	const m = new THREE.InstancedMesh(geo, material, list.length), d = new THREE.Object3D(), c = new THREE.Color();
	list.forEach(({ at = [0, 0, 0], turn = [0, 0, 0], size = 1, color }, i) => {
		d.position.set(...at); d.rotation.set(...turn); if (Array.isArray(size)) d.scale.set(...size); else d.scale.setScalar(size);
		d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (color !== undefined) m.setColorAt(i, c.set(color));
	});
	m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent?.add(m); return m;
}
/** A canvas picture as a texture: draw(ctx, w, h). */
export function picture(w, h, draw, { repeat, data } = {}) {
	const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h);
	const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
	if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
/** Reflections for every material: a small room of soft boxes. boxes: [{ at, size, color, power }], base = colour of the walls. */
export function studio(film, scene, boxes, base = 0x202020) {
	const s = new THREE.Scene(); s.background = new THREE.Color(base);
	for (const { at, size = [4, 4], color = 0xffffff, power = 5 } of boxes) { const b = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); b.position.set(...at); b.lookAt(0, 0, 0); s.add(b); }
	const p = new THREE.PMREMGenerator(film.renderer); scene.environment = p.fromScene(s, .02).texture; return scene.environment;
}
/** A sky with sun, haze and clouds, also used for reflections. colors: top, low, sun. */
export function sky(film, scene, { top = 0x2a5fb0, low = 0xd8c4a8, ground = 0x3a3530, sun = V(.4, .3, -.8), sunColor = 0xffd9a0, sunPower = 12, clouds = .5, cloudColor = 0xffffff, cloudScale = 2.2, speed = .01, radius = 2000, flat = 0x7fa6c9 } = {}) {
	const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: { top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) }, ground: { value: new THREE.Color(ground) }, sun: { value: sun.clone().normalize() }, sc: { value: new THREE.Color(sunColor) }, power: { value: sunPower }, clouds: { value: clouds }, cc: { value: new THREE.Color(cloudColor) }, cs: { value: cloudScale }, sp: { value: speed }, uTime: U.time, uSweep: U.sweep, kitScreen: SCREEN, flat_: { value: new THREE.Color(flat) } },
		vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }',
		fragmentShader: CUT + NOISE + `varying vec3 d; uniform vec3 flat_, top, low, ground, sun, sc, cc; uniform float power, clouds, cs, sp, uTime;
			void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = mix(low, top, pow(smoothstep(-.02, .75, h), .6)); float s = max(dot(n, sun), 0.);
				c += sc * (pow(s, 6.) * .25 + pow(s, 60.) * .8 + smoothstep(.9994, .9998, s) * power);
				if (clouds > 0. && h > 0.) { vec3 p = vec3(n.xz / (h + .18) * cs, uTime * sp); p.x += uTime * sp; float f = kf(p + kf(p * 2.) * .7), a = smoothstep(1. - clouds * .75, 1.05 - clouds * .35, f + .12) * smoothstep(0., .12, h);
					float g = kf(p + vec3(sun.x, sun.z, 0.) * .18 + kf(p * 2.) * .7); c = mix(c, cc * (.55 + clamp((f - g) * 3. + .35, 0., 1.2)) + sc * pow(s, 8.) * .9, a * .92); }
				gl_FragColor = vec4(mix(ground, c, smoothstep(-.06, .01, h)), 1.); if (uSweep > -1. && gl_FragCoord.x / kitScreen.x > uSweep) gl_FragColor.rgb = flat_; }` });
	const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); dome.scale.setScalar(radius); dome.frustumCulled = false; dome.renderOrder = -10; dome.userData.sky = true; scene.add(dome);
	const s = new THREE.Scene(), d2 = dome.clone(); d2.scale.setScalar(50); s.add(d2);
	scene.environment = new THREE.PMREMGenerator(film.renderer).fromScene(s, 0, .1, 100).texture; return dome;
}
/** Sunlight with shadows around `center`. Add { light, home, size } to `lamps` to soften it. */
export function sunLight(scene, dir, color, power, { radius = 12, map = 2048, center = V(), far = 80 } = {}) {
	const l = new THREE.DirectionalLight(color, power); l.castShadow = true; l.shadow.mapSize.setScalar(map); Object.assign(l.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: .5, far });
	l.shadow.bias = -.0004; l.shadow.normalBias = radius / 600; l.target.position.copy(center); const home = dir.clone().normalize().multiplyScalar(far * .5).add(center); l.position.copy(home); scene.add(l, l.target); return { light: l, home, size: far * .012 };
}

/* ---------- air, rain, water ---------- */
/** Rain in a box that follows the camera. */
export function rain({ count = 2500, box = [14, 9, 14], fall = 11, wind = [.8, 0], length = .45, width = .006, color = 0xbfd4ff, alpha = .35 } = {}) {
	const g = new THREE.InstancedBufferGeometry(); g.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1);
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3));
	const r = rng(5), a = new Float32Array(count * 4).map(r); g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
		uniforms: { uTime: U.time, box: { value: V(...box) }, vel: { value: V(wind[0], -fall, wind[1]) }, len: { value: length }, wid: { value: width }, col: { value: new THREE.Color(color) }, alpha: { value: alpha }, eye: { value: V() }, uSweep: U.sweep, kitScreen: SCREEN },
		vertexShader: `attribute vec4 seed; uniform float uTime, len, wid; uniform vec3 box, vel, eye; varying float a; varying vec2 q;
			void main(){ vec3 p = mod(seed.xyz * box + vel * uTime * (.85 + .3 * seed.w) - eye, box) - box * .5 + eye; vec3 d = normalize(vel), side = normalize(cross(d, cameraPosition - p));
				q = position.xy; float z = distance(p, cameraPosition); a = smoothstep(.8, 2.6, z) * (1. - smoothstep(box.z * .35, box.z * .5, z)); p += side * position.x * wid + d * position.y * len; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
		fragmentShader: CUT + 'uniform vec3 col; uniform float alpha; varying float a; varying vec2 q; void main(){ ' + HIDE + ' gl_FragColor = vec4(col, alpha * a * (1. - abs(q.x)) * smoothstep(0., .3, q.y) * smoothstep(1., .5, q.y)); }' });
	const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.onBeforeRender = (_, __, cam) => m.uniforms.eye.value.setFromMatrixPosition(cam.matrixWorld); return o;
}
/**
 * Soft puffs: smoke, spray, dust, steam, mist. place(i, t) returns { at: Vector3, size, alpha, color? } or null, and must depend on t alone.
 * near: puffs closer to the lens than about this many metres fade out, so none fills the picture.
 * light: sprays and mist look best with a colour close to the light behind them.
 */
export function puffs(count, place, { color = 0xffffff, add = false, softness = 1, detail = 2.2, near = .6 } = {}) {
	const g = new THREE.InstancedBufferGeometry(); g.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1);
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
	const p = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); g.setAttribute('pos', p); g.setAttribute('tint', c); g.instanceCount = count;
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { soft: { value: softness }, det: { value: detail }, near: { value: near }, uSweep: U.sweep, kitScreen: SCREEN },
		vertexShader: `attribute vec4 pos, tint; uniform float near; varying vec4 c; varying vec3 q; void main(){ c = tint; q = vec3(position.xy, float(gl_InstanceID) * 3.7); vec4 v = viewMatrix * vec4(pos.xyz, 1.); v.xy += position.xy * pos.w; c.a *= smoothstep(near * .4, near * 1.6, -v.z); gl_Position = projectionMatrix * v; }`,
		fragmentShader: CUT + NOISE + `uniform float soft, det; varying vec4 c; varying vec3 q; void main(){ ${HIDE} float r = length(q.xy), n = kf(vec3(q.xy * det, q.z)); float a = smoothstep(1., .1, r + (n - .5) * 1.1 * soft); gl_FragColor = vec4(c.rgb * (.75 + .5 * n), a * a * c.a); }` });
	const o = new THREE.Mesh(g, m), base = new THREE.Color(color), k = new THREE.Color(); o.frustumCulled = false; o.renderOrder = 5;
	o.set = t => { for (let i = 0; i < count; i++) { const s = place(i, t); if (!s || s.alpha <= 0) { p.setXYZW(i, 0, -999, 0, 0); continue; } p.setXYZW(i, s.at.x, s.at.y, s.at.z, s.size); k.copy(s.color === undefined ? base : k.set(s.color)); c.setXYZW(i, k.r, k.g, k.b, s.alpha); } p.needsUpdate = c.needsUpdate = true; };
	return o;
}
/** A visible beam of light: a cone from the lamp, with drifting dust in it. */
export function beam(length, r0, r1, color, power = .5) {
	const g = new THREE.CylinderGeometry(r1, r0, length, 40, 1, true).translate(0, length / 2, 0).rotateX(Math.PI / 2);
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color(color).multiplyScalar(power) }, L: { value: length }, uTime: U.time, uSweep: U.sweep, kitScreen: SCREEN },
		vertexShader: 'varying vec3 n, e, w; varying float z; uniform float L; void main(){ z = position.z / L; vec4 v = modelViewMatrix * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; n = normalMatrix * normal; e = -v.xyz; gl_Position = projectionMatrix * v; }',
		fragmentShader: CUT + NOISE + 'varying vec3 n, e, w; varying float z; uniform vec3 col; uniform float uTime; void main(){ ' + HIDE + ' float f = abs(dot(normalize(n), normalize(e))); gl_FragColor = vec4(col * pow(f, 2.5) * pow(1. - z, 1.6) * (.6 + .8 * kn(w * 1.3 + vec3(0., uTime * .3, uTime * .2))), 1.); }' });
	const o = new THREE.Mesh(g, m); o.renderOrder = 6; return o;
}
/**
 * A wet floor at y = 0 that truly mirrors the scene. Call mirror.draw(renderer, lens) from the scene's before().
 * Returns { mesh, draw }. `puddles` 0..1 how much stands under water, `blur` how far lights smear on the rough parts.
 */
export function wetFloor(scene, geo, { color = 0x16181c, rough = .55, puddles = .5, blur = .05, scale = .5, paint = '', bump = .5, ripples = 1, uniforms = {}, size = [540, 960], ...rest } = {}) {
	const rt = new THREE.WebGLRenderTarget(...size, { type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(), view = { value: new THREE.Matrix4() }, flip = new THREE.Matrix4().makeScale(1, -1, 1);
	const m = mat({ color, rough, bump, scale: 1.2, ...rest, uniforms: { mirror: { value: rt.texture }, view, puddles: { value: puddles }, spread: { value: blur }, ps: { value: scale }, ripples: { value: ripples }, ...uniforms },
		head: 'uniform sampler2D mirror; uniform mat4 view; uniform float puddles, spread, ps, ripples;',
		paint: `float wet = smoothstep(.62 - puddles * .45, .72 - puddles * .45, kf(vec3(kitW.xz * ps, 3.)) + (height - .5) * .18);
			${paint}
			vec2 rp = vec2(0.); if (ripples > 0.) for (int i = 0; i < 2; i++) { vec2 g = kitW.xz * (3.1 + float(i)) + float(i) * 5.3, id = floor(g); float ph = kh(vec3(id, 7.)); float tt = fract(uTime * 1.6 + ph); vec2 o = fract(g) - .5 - (vec2(kh(vec3(id, 1. + floor(uTime * 1.6 + ph))), kh(vec3(id, 2. + floor(uTime * 1.6 + ph)))) - .5) * .4;
				float d = length(o), w = sin((d - tt * .45) * 60.) * smoothstep(.1, 0., abs(d - tt * .45)) * (1. - tt); rp += o / max(d, .01) * w * ripples; }
			vec4 mp = view * vec4(kitW.x, 0., kitW.z, 1.); vec2 muv = mp.xy / mp.w * .5 + .5; float far = clamp(length(kitW - cameraPosition) * .08, .15, 1.);
			float sp = mix(spread, spread * .06, wet); muv += ((uRand.xy - .5) * vec2(.35, 1.6) * sp + (vec2(height, kBig) - .5) * vec2(.3, .8) * sp + rp * .012 * wet) * vec2(1., 1.) / (.5 + far);
			vec3 ve = normalize(cameraPosition - kitW); float fr = .04 + .96 * pow(1. - clamp(ve.y, 0., 1.), 5.);
			glow = texture2D(mirror, muv).rgb * mix(.1 + .5 * fr, .22 + .78 * fr, wet);
			diffuseColor.rgb *= mix(1., .35, wet); rough_ = mix(rough_, .12, wet); height = mix(height, .5, wet);` });
	const floor = new THREE.Mesh(geo, m); floor.receiveShadow = true; scene.add(floor);
	const at = V(), dir = V();
	return { mesh: floor, material: m, draw(renderer, lens) {
		// The camera seen in the mirror: same lens, scene turned upside down about y = 0, faces drawn the other way round.
		cam.projectionMatrix.copy(lens.projectionMatrix); cam.projectionMatrixInverse.copy(lens.projectionMatrixInverse);
		lens.updateMatrixWorld(); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; cam.matrixWorld.copy(flip).multiply(lens.matrixWorld).multiply(flip); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
		// flip on both sides keeps right-handedness; the picture comes out upside down, which `view` accounts for.
		view.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
		const s = U.sweep.value; floor.visible = false; renderer.setRenderTarget(rt); renderer.setClearColor(0, 1); renderer.clear(); SCREEN.value.set(...size); renderer.render(scene, cam); floor.visible = true; SCREEN.value.copy(this.screen ??= new THREE.Vector2(renderer.domElement.width, renderer.domElement.height)); U.sweep.value = s;
	} };
}
