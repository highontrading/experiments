/* The studio: ready materials, lights, backdrops, logos, 3D lettering, models, movement, camera shots and physics.
   Everything from kit.js is passed on, so a scene needs only:  import { ... } from 'vibe3d';  */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, rng, clamp, mix, smooth, mat, studio, sunLight, puffs, drift, U } from './kit.js';
export * from './kit.js';
export { THREE };

/* ---------- movement: every function gives a value for a time t ---------- */
/** 0 to 1 between two times. */
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const E = {
	inOut: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, soft: x => (1 - Math.cos(Math.PI * x)) / 2, in2: x => x * x, in3: x => x ** 3, out2: x => 1 - (1 - x) ** 2, out3: x => 1 - (1 - x) ** 3, out5: x => 1 - (1 - x) ** 5, linear: x => x,
	back: (x, s = 1.5) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
	/** already moving on the first frame and still gliding on the last: for cameras */
	glide: x => x * .55 + (1 - Math.cos(Math.PI * x)) / 2 * .45,
};
/** A wobble that starts at t0, is at full strength one frame later and dies away: for squash, tilt, antennas, liquids. */
export const settle = (t, t0, size = 1, hz = 3, damp = 6) => t < t0 ? 0 : size * Math.min(1, (t - t0) / .035) * Math.exp(-damp * (t - t0)) * Math.cos(2 * Math.PI * hz * (t - t0));
/** Height of a jump from t0 that lasts `time` seconds. */
export const hop = (t, t0, height, time) => { const x = (t - t0) / time; return x <= 0 || x >= 1 ? 0 : 4 * height * x * (1 - x); };
/** Height of something dropped from `height` which touches the ground at t0, then bounces. keep = speed kept by each bounce. */
export function drop(t, t0, height, keep = .35, g = 18) {
	const T = Math.sqrt(2 * height / g); if (t < t0) return Math.max(0, height - g * Math.max(0, t - t0 + T) ** 2 / 2);
	let v = g * T * keep, u = t - t0; while (v > .1) { const L = 2 * v / g; if (u < L) return v * u - g * u * u / 2; u -= L; v *= keep; } return 0;
}
/** The times at which that drop touches the ground: [time, how hard 0..1]. Use them for sounds and squash. */
export function bounces(t0, height, keep = .35, g = 18) { const r = [[t0, 1]]; let v = g * Math.sqrt(2 * height / g) * keep, t = t0, p = keep; while (v > .5 && r.length < 5) { t += 2 * v / g; r.push([t, p]); v *= keep; p *= keep; } return r; }
/** Flatten (+) or stretch (-) an object and keep its volume. Its origin must be where it touches the ground. */
export const squash = (o, k, size = 1) => { const s = Math.max(.2, 1 - k); o.scale.set(size / Math.sqrt(s), size * s, size / Math.sqrt(s)); return o; };
/** A swing that repeats exactly n times in a film of T seconds: for idles in a loop. */
export const cycle = (t, T, n = 1, phase = 0) => Math.sin(2 * Math.PI * (n * t / T + phase));
/** A value that goes up between a and b, holds, and comes back between c and d. */
export const hold = (t, a, b, c, d, ease = E.soft) => ease(seg(t, a, b)) * (1 - ease(seg(t, c, d)));
/**
 * Moves a piece from somewhere else to its own place, arriving at t1.
 *   arrive(piece, t, t1, { from: [0, 3, 0], turn: [0, 2, 0], time: .7, over: .04 })
 * from = offset at the start, turn = extra rotation at the start, over = how far it goes past and comes back, size = its size at the start.
 */
export function arrive(o, t, t1, { from = [0, 3, 0], turn = [0, 0, 0], time = .7, over = .04, size = 1, arc = 0 } = {}) {
	const h = o.userData.home ??= o.position.clone(), r = o.userData.rest ??= o.rotation.clone(), z = o.userData.size ??= o.scale.clone(), x = seg(t, t1 - time, t1), k = 1 - E.in2(x) * .35 - E.out3(x) * .65, after = t > t1 ? -over * Math.exp(-9 * (t - t1)) * Math.sin(20 * (t - t1)) : 0, q = k + after;
	o.visible = t > t1 - time; o.position.set(h.x + from[0] * q, h.y + from[1] * q + arc * 4 * x * (1 - x), h.z + from[2] * q); o.rotation.set(r.x + turn[0] * q, r.y + turn[1] * q, r.z + turn[2] * q); o.scale.copy(z).multiplyScalar(mix(size, 1, E.out3(x))); return o;
}

/* ---------- camera ---------- */
/**
 * A list of shots, each with its own move:
 *   camera: shots([{ time: 3, eye: [[0, 1, 9], [0, 1.2, 7]], target: [0, 1, 0], lens: 28 }, { time: 2, ... }])
 * room makes the view wider without touching the rest, for other picture shapes: room: film.shape === 'tall' ? 1 : 1.25.
 * eye, target, lens, focus, aperture, roll take one value or [from, to]. ease: a name from E. shake: [[time in the film, size], ...]. hand: size of the handheld drift.
 */
export function shots(list) {
	let at = 0; const S = list.map(s => { const r = { ...s, t0: at }; at += s.time; return r; });
	const pair = (v, x, deep) => { if (v === undefined) return undefined; if (v.isVector3) return v; if (deep ? Array.isArray(v[0]) || v[0]?.isVector3 : Array.isArray(v)) { if (!deep) return mix(v[0], v[1], x); const a = v.map(p => p.isVector3 ? p : V(...p)); return a.length === 2 ? a[0].clone().lerp(a[1], x) : new THREE.CatmullRomCurve3(a).getPoint(x); } return deep ? V(...v) : v; };
	return t => {
		const s = S.findLast(s => t >= s.t0 - 1e-5) ?? S[0], x = (E[s.ease ?? 'glide'])(seg(t, s.t0, s.t0 + s.time)), eye = pair(s.eye, x, true).clone(), target = pair(s.target, x, true).clone(), d = eye.distanceTo(target);
		if (s.hand) { eye.add(drift(t, s.hand, 1, s.t0)); target.add(drift(t, s.hand * .6, .8, s.t0 + 4)); }
		for (const [t0, size = .05] of s.shake ?? []) if (t >= t0) { const u = t - t0, k = size * Math.exp(-7 * u) * d * .1; eye.add(V(Math.sin(u * 71) * k * .6, -Math.sin(u * 57) * k, 0)); target.add(V(Math.sin(u * 63 + 1) * k * .5, -Math.sin(u * 49) * k, 0)); }
		const f = s.focus; return { eye, target, lens: (pair(s.lens, x) ?? 30) * (s.room ?? 1), aperture: pair(s.aperture, x) ?? 0, roll: pair(s.roll, x) ?? 0, focus: f === undefined || typeof f === 'number' ? f : f.isVector3 || f.length === 3 && typeof f[0] === 'number' ? f : pair(f, x, Array.isArray(f[0])) };
	};
}

/* ---------- materials ---------- */
const P = (base, o) => mat({ ...base, ...o });
/** Metal shows only what it reflects, so it gets a stronger reflection than the rest of the set. */
const shiny = c => new THREE.Color(c).multiplyScalar(1.6);
/** Surfaces which already look right. Any option of mat() can be changed: look.clay(0xff7733, { rough: .5 }). */
export const look = {
	clay: (color = 0xe07a4b, o) => P({ color, rough: .72, vary: .06, roughVary: .1, bump: .5, scale: 2.4, sheen: .35, sheenRoughness: .6, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .5) }, o),
	matte: (color = 0xdddddd, o) => P({ color, rough: .85, vary: .03, roughVary: .05, bump: .06 }, o),
	plastic: (color = 0x3366ff, o) => P({ color, rough: .38, vary: .02, roughVary: .05, bump: .03, clearcoat: .25, clearcoatRoughness: .3 }, o),
	gloss: (color = 0xd8232a, o) => P({ color, rough: .25, vary: .01, roughVary: .03, bump: 0, clearcoat: 1, clearcoatRoughness: .04 }, o),
	rubber: (color = 0x222428, o) => P({ color, rough: .78, vary: .05, bump: .18, scale: 9 }, o),
	ceramic: (color = 0xf1ece2, o) => P({ color, rough: .3, vary: .025, roughVary: .08, bump: .1, scale: 1.5, clearcoat: .8, clearcoatRoughness: .12 }, o),
	metal: (color = 0xc9ccd1, o) => P({ color: shiny(color), metal: 1, rough: .32, vary: .03, roughVary: .12, bump: .04, scale: 4 }, o),
	brushed: (color = 0xb9bdc4, o) => P({ color: shiny(color), metal: 1, rough: .36, vary: .06, roughVary: .2, bump: .1, scale: 5, stretch: [.25, 14, .25] }, o),
	chrome: (o) => P({ color: shiny(0xf2f4f7), metal: 1, rough: .05, vary: 0, roughVary: .02, bump: 0 }, o),
	gold: (o) => P({ color: shiny(0xffc15a), metal: 1, rough: .2, vary: .02, roughVary: .08, bump: .02 }, o),
	copper: (o) => P({ color: shiny(0xe08a5b), metal: 1, rough: .26, vary: .05, roughVary: .12, bump: .03 }, o),
	glass: (color = 0xffffff, o) => P({ color, rough: .02, vary: 0, roughVary: 0, bump: 0, transmission: 1, thickness: .25, ior: 1.48, attenuationDistance: 1.2, attenuationColor: new THREE.Color(color), specularIntensity: 1 }, o),
	/** What is inside a glass: perfume, juice, tea. Put it in a look.glass() shape; two glass surfaces cannot see each other, so this one is not glass itself. */
	liquid: (color = 0xf0a040, o) => P({ color, rough: .08, vary: 0, roughVary: 0, bump: 0, uniforms: { lc: { value: new THREE.Color(color) } }, head: 'uniform vec3 lc;', paint: 'float rim_ = pow(1. - abs(normalize(vNormal).z), 1.4); diffuseColor.rgb *= .45; glow = lc * lc * .16 + lc * rim_ * .5;' }, o),
	frosted: (color = 0xffffff, o) => P({ color, rough: .38, vary: 0, roughVary: .03, bump: .02, transmission: 1, thickness: .4, ior: 1.45, attenuationDistance: 1, attenuationColor: new THREE.Color(color) }, o),
	wood: (color = 0xa8703f, o) => P({ color, rough: .55, vary: .06, roughVary: .15, bump: .25, scale: 1.6, stretch: [1, 1, 1], head: '', paint: 'vec3 q = kitP * vec3(7., 7., .7); float ring = sin((length(q.xy + kn(q * .5) * 1.6) + kn(q * .3) * 2.) * 4.2); float fibre = kn(kitP * vec3(60., 60., 3.)); diffuseColor.rgb *= mix(.8, 1.08, smoothstep(-.9, .9, ring)) * mix(.88, 1.06, fibre); height = ring * .06 + fibre * .4; rough_ += (1. - fibre) * .12;' }, o),
	fabric: (color = 0xc44b4f, o) => P({ color, rough: .95, vary: .08, bump: .35, scale: 3, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .35), paint: 'vec3 w = kitP * 190.; float weave = sin(w.x) * sin(w.y + w.z) ; diffuseColor.rgb *= .92 + .12 * weave; height = weave * .25 + .5;' }, o),
	paper: (color = 0xf3ead8, o) => P({ color, rough: .92, vary: .03, roughVary: .04, bump: .3, scale: 7 }, o),
	concrete: (color = 0x9a9a96, o) => P({ color, rough: .88, vary: .14, roughVary: .1, bump: .7, scale: 2.2, paint: 'float pit = smoothstep(.69, .75, kn(kitP * 22.)); diffuseColor.rgb *= 1. - pit * .35; height -= pit * .8;' }, o),
	marble: (color = 0xf2efea, o) => P({ color, rough: .16, vary: .03, roughVary: .05, bump: 0, clearcoat: .6, clearcoatRoughness: .08, uniforms: { vein: { value: new THREE.Color(0x6d6a70) } }, head: 'uniform vec3 vein;', paint: 'float v1 = abs(kf(kitP * 1.3 + kf(kitP * 2.1) * 2.2) - .5), v2 = abs(kf(kitP * 2.9 + 5.) - .5); diffuseColor.rgb = mix(diffuseColor.rgb, vein, smoothstep(.05, 0., v1) * .7 + smoothstep(.02, 0., v2) * .3);' }, o),
	leaf: (color = 0x4f8a3c, o) => P({ color, rough: .6, vary: .2, bump: .2, side: THREE.DoubleSide, sheen: .3, sheenColor: new THREE.Color(0xd8ffb0) }, o),
	skin: (color = 0xd99a72, o) => P({ color, rough: .55, vary: .05, bump: .08, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color(0xff9a80) }, o),
	/** Something that shines: a bulb, a screen, a neon tube. */
	glow: (color = 0xffc36b, power = 4, o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), fog: false, ...o }),
};

/* ---------- shapes ---------- */
/** A box with soft edges. Real things have no knife-sharp edges: only a rounded edge catches light. */
export const box = (w = 1, h = 1, d = 1, r = .06, detail = 5) => new RoundedBoxGeometry(w, h, d, detail, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
/** A turned shape (bottle, cup, lamp, vase): [[radius, height], ...] from bottom to top. Repeat a point for a hard edge. */
export function turned(points, { sides = 96, smoothing = true, steps = 8 } = {}) {
	let p = points.map(([r, y]) => new THREE.Vector2(Math.max(r, 0), y));
	if (smoothing) { const out = [], n = p.length; for (let i = 0; i < n - 1; i++) { if (p[i].equals(p[i + 1])) { out.push(p[i].clone()); continue; } const a = i && !p[i - 1].equals(p[i]) ? p[i - 1] : p[i], d = i + 2 < n && !p[i + 1].equals(p[i + 2]) ? p[i + 2] : p[i + 1]; for (let k = 0; k < steps; k++) { const u = k / steps, f = (a, b, c, e) => { const m0 = (c - a) * .5 * .8, m1 = (e - b) * .5 * .8, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c + (u3 - u2) * m1; }; out.push(new THREE.Vector2(Math.max(0, f(a.x, p[i].x, p[i + 1].x, d.x)), f(a.y, p[i].y, p[i + 1].y, d.y))); } } out.push(p.at(-1)); p = out.filter((v, i) => !i || v.distanceToSquared(out[i - 1]) > 1e-9); }
	const g = new THREE.LatheGeometry(p, sides); return smoothing ? g : toCreasedNormals(g, .6);
}
/** A tube through points: cables, handles, steam pipes, straws. */
export const tube = (points, r = .05, { steps = 120, sides = 20, closed = false } = {}) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : V(...p)), closed), steps, r, sides, closed);
/** Front and back stay perfectly flat; only the soft edge is rounded. */
function flatCaps(g, crease) { g = toCreasedNormals(g, crease); const p = g.attributes.position, n = g.attributes.normal, a = V(), b = V(), c = V(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); if (Math.abs(b.z) > .999 * b.length()) for (let k = 0; k < 3; k++) n.setXYZ(i + k, 0, 0, Math.sign(b.z)); } return g; }
/** A flat outline made solid with soft edges. shape: THREE.Shape, or a list of [x, y]. */
export function solid(shape, depth = .2, bevel = .03) { const s = shape.isShape ? shape : new THREE.Shape(shape.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 24 }); g.translate(0, 0, -depth / 2 + bevel); return flatCaps(g, .7); }
/** An organic lump: a ball pushed in and out by smooth noise. */
export function blob(r = 1, uneven = .15, seed = 1, detail = 48) { const g = new THREE.SphereGeometry(r, detail * 2, detail), p = g.attributes.position, v = V(), q = rng(seed), w = Array.from({ length: 7 }, () => ({ d: V(q() - .5, q() - .5, q() - .5).normalize().multiplyScalar(1.5 + q() * 2.5), o: q() * 6.3 })); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); let h = 0; for (const { d, o } of w) h += Math.sin(n.dot(d) + o); v.copy(n).multiplyScalar(r * (1 + uneven * h / 4)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

/* ---------- studio ---------- */
/** A seamless backdrop: floor and wall in one sweep, all the way round. color = the background tone. Returns the mesh. */
export function backdrop(scene, { color = 0xe8ded0, radius = 9, height = 40, curve = 4, y = 0, rough = .9, lift = .0, ...o } = {}) {
	const p = [new THREE.Vector2(.001, 0), new THREE.Vector2(radius * .5, 0), new THREE.Vector2(radius, 0)]; for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI / 2; p.push(new THREE.Vector2(radius + Math.sin(a) * curve, curve - Math.cos(a) * curve)); } p.push(new THREE.Vector2(radius + curve, height));
	const m = new THREE.Mesh(new THREE.LatheGeometry(p, 128), mat({ color, rough, vary: .015, roughVary: .04, bump: .03, scale: .6, side: THREE.DoubleSide, uniforms: { lift_: { value: lift } }, head: 'uniform float lift_;', paint: 'glow = diffuseColor.rgb * lift_;', ...o }));
	m.position.y = y; m.receiveShadow = true; m.castShadow = false; scene.add(m); return m;
}
const MOODS = {
	// key: direction, colour, power. The boxes are what shiny things reflect; the first one is behind the camera, so that flat metal facing us is not black.
	soft: { sky: [0xe9eeff, .75], key: [[-.75, .8, .5], 0xfff1df, 2.3, 2], rim: [[.7, .55, -.8], 0xffffff, .8], base: 0x55524e, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xfffaf2, 3], [[-5, 4, 4], [5, 6], 0xfff4e6, 5], [[6, 3, 1], [2, 7], 0xe8efff, 4], [[0, 7, -2], [7, 4], 0xffffff, 3], [[3, 2, -6], [3, 5], 0xffffff, 3]] },
	warm: { sky: [0xffdcc0, .5], key: [[-.85, .62, .45], 0xffd0a0, 2.6, 1.6], rim: [[.8, .4, -.7], 0xffb070, 1.2], base: 0x3a2a20, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xffe2c0, 2.4], [[-5, 3, 4], [4, 6], 0xffd9a8, 6], [[6, 2, -1], [2, 6], 0xff9a5a, 4], [[0, 7, 0], [6, 4], 0xffead2, 2]] },
	product: { sky: [0xffffff, .6], key: [[-.6, .9, .5], 0xffffff, 1.9, 3], rim: [[.9, .5, -.6], 0xffffff, 1.6], base: 0x141414, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xffffff, 3], [[-4.5, 2.5, 2.5], [1.6, 9], 0xffffff, 9], [[4.5, 2.5, 1.5], [1.1, 9], 0xffffff, 9], [[0, 7, 1], [6, 3], 0xffffff, 4], [[0, 2, -7], [9, 5], 0xffffff, 1.2]] },
	dark: { sky: [0x8fa4d8, .22], key: [[-.75, .7, .25], 0xffe9d0, 3.4, 2], rim: [[.8, .5, -.8], 0x9db8ff, 3.4], base: 0x040406, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xfff0dd, 1.8], [[-5, 3, 1], [1.2, 8], 0xfff0dd, 8], [[5, 3, -2], [1, 8], 0xa8c0ff, 8], [[0, 7, -3], [5, 2], 0xffffff, 2]] },
	night: { sky: [0x5068b8, .35], key: [[.5, .9, -.3], 0x90a8ff, 1.2, 2], rim: [[-.7, .5, -.8], 0x7f95ff, 1.6], base: 0x05070f, boxes: [[[-1.5, 3.2, 8], [8, 4], 0x8fa4e8, 1.2], [[0, 7, -3], [8, 4], 0x6f86e0, 1.6], [[-5, 2, 3], [2, 4], 0xffb870, 1.5]] },
	golden: { sky: [0x9fb4e8, .5], key: [[-.9, .42, .2], 0xffb060, 3.6, 1.2], rim: [[.5, .4, -.9], 0xffd090, 1.5], base: 0x30304a, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xffe0c0, 2.2], [[-6, 1.5, -1.5], [3, 3], 0xffb868, 10], [[0, 6, 2], [8, 6], 0x9fb8f0, 1.4]] },
	bold: { sky: [0xffffff, .95], key: [[-.5, .9, .5], 0xffffff, 1.9, .8], rim: [[.8, .6, -.5], 0xffffff, .6], base: 0x888888, boxes: [[[-1.5, 3.2, 8], [8, 4], 0xffffff, 1], [[-4, 5, 4], [6, 6], 0xffffff, 4], [[5, 3, 2], [3, 6], 0xffffff, 3]] },
};
/**
 * The lights of a scene in one call. Spread the result into what the scene returns:  ...lights(film, scene, 'soft')
 * moods: soft, warm, product, dark, night, golden, bold. radius = half the width of the area with shadows. key, rim, fill = make one stronger or weaker (1 = normal).
 */
export function lights(film, scene, mood = 'soft', { radius = 5, center = [0, 1, 0], key = 1, rim = 1, fill = 1, reflections = 1, turn = 0 } = {}) {
	const m = MOODS[mood]; if (!m) throw Error(`There is no light mood "${mood}". Use ${Object.keys(MOODS).join(', ')}`); const c = V(...center), spin = d => V(...d).applyAxisAngle(V(0, 1, 0), turn);
	studio(film, scene, m.boxes.map(([at, size, color, power]) => ({ at: spin(at).toArray(), size, color, power: power * reflections })), m.base); const lamps = [];
	const add = ([dir, color, power, soft = 1], k) => { if (k <= 0) return; const l = sunLight(scene, spin(dir), color, power * k, { radius, center: c, far: radius * 8 }); l.size *= soft * 2.2; lamps.push(l); }; add(m.key, key); add(m.rim, rim);
	const up = new THREE.HemisphereLight(0x000000, new THREE.Color(m.key[1]).multiplyScalar(.5), m.key[2] * key * .28); scene.add(up);      // light thrown back up by the floor
	scene.environmentIntensity = .5; return { sky: { color: m.sky[0], intensity: m.sky[1] * fill, radius: radius * 1.2, center: c }, lamps };
}
/** A lamp in the scene that throws light and soft shadows in every direction. Change .intensity in update(). Put it in `lamps` for soft shadows: { light, home, size }. */
export function bulb(scene, at, color = 0xffc98a, power = 20, { reach = 14, size = .12, shadow = true } = {}) { const l = new THREE.PointLight(color, power, reach, 2); l.position.set(...at); l.castShadow = shadow; l.shadow.mapSize.setScalar(1024); l.shadow.bias = -.002; l.shadow.normalBias = .02; l.shadow.radius = 3; scene.add(l); return { light: l, home: V(...at), size }; }
/** A spotlight pointing at a place, with a soft edge. */
export function spot(scene, at, target, color = 0xffffff, power = 200, { angle = .4, soft = .6, size = .2, reach = 40 } = {}) { const l = new THREE.SpotLight(color, power, reach, angle, soft, 2); l.position.set(...at); l.target.position.set(...target); l.castShadow = true; l.shadow.mapSize.setScalar(2048); l.shadow.bias = -.0005; l.shadow.normalBias = .02; l.shadow.radius = 3; scene.add(l, l.target); return { light: l, home: V(...at), size }; }

/* ---------- the user's own files (put them in assets/) ---------- */
const loaded = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(`The picture ${url.split('project/')[1]} could not be opened`)); i.src = url; });
/** A picture as a texture: const art = await image(film, 'assets/label.png'); then look.paper(0xffffff, { map: art }). */
export async function image(film, file, { repeat } = {}) { const t = new THREE.Texture(await loaded(film.path + file)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
/** A 3D model (.glb .gltf .obj .stl .fbx), standing on y = 0, centred and scaled to `height` (or to `size`, its longest side). g.play(t, clip) poses an animated model. */
export async function model(film, file, { height, size = height ? undefined : 2, turn = [0, 0, 0], material } = {}) {
	const url = film.path + file, kind = file.split('.').pop().toLowerCase(), load = L => new Promise((ok, no) => L.load(url, ok, undefined, e => no(Error(`The model ${file} could not be opened: ${e?.message ?? e}`)))); let o, clips = [];
	if (kind === 'glb' || kind === 'gltf') { const [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]), L = new GLTFLoader(); L.setDRACOLoader(new DRACOLoader().setDecoderPath(new URL('vendor/addons/libs/draco/gltf/', location.href).href)); L.setMeshoptDecoder(MeshoptDecoder); const g = await load(L); o = g.scene; clips = g.animations; }
	else if (kind === 'obj') o = await load(new (await import('three/addons/loaders/OBJLoader.js')).OBJLoader());
	else if (kind === 'fbx') { o = await load(new (await import('three/addons/loaders/FBXLoader.js')).FBXLoader()); clips = o.animations; }
	else if (kind === 'stl') { const g = await load(new (await import('three/addons/loaders/STLLoader.js')).STLLoader()); o = new THREE.Mesh(toCreasedNormals(g, .6), look.plastic(0xcccccc)); turn = turn.some(Boolean) ? turn : [-Math.PI / 2, 0, 0]; }
	else throw Error(`${file}: use a .glb, .gltf, .obj, .stl or .fbx model`);
	o.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; if (m.isSkinnedMesh) m.frustumCulled = false; if (material) m.material = material; });
	const inner = new THREE.Group(), g = new THREE.Group(); inner.add(o); inner.rotation.set(...turn); g.add(inner); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(inner), s = b.getSize(V()), k = height ? height / s.y : size / Math.max(s.x, s.y, s.z), c = b.getCenter(V());
	inner.scale.setScalar(k); inner.position.set(-c.x * k, -b.min.y * k, -c.z * k); g.userData.size3 = s.multiplyScalar(k);
	if (clips.length) { const mixer = new THREE.AnimationMixer(o); let now; g.clips = clips.map(c => c.name); g.play = (t, clip = 0) => { const c = typeof clip === 'number' ? clips[clip] : clips.find(c => c.name === clip); if (now !== c) { mixer.stopAllAction(); mixer.clipAction(c).play(); now = c; } mixer.setTime(t % c.duration); }; } return g;
}
/** Light and background from a 360 degree picture (.hdr), for example from polyhaven.com. */
export async function surroundings(film, scene, file, { power = 1, show = true, blur = 0, turn = 0 } = {}) { const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js'), t = await new Promise((ok, no) => new HDRLoader().load(film.path + file, ok, undefined, () => no(Error(`${file} could not be opened`)))); t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = new THREE.PMREMGenerator(film.renderer).fromEquirectangular(t).texture; scene.environmentIntensity = power; scene.environmentRotation.y = turn; if (show) { scene.background = t; scene.backgroundIntensity = power; scene.backgroundBlurriness = blur; scene.backgroundRotation.y = turn; } return t; }

/* ---------- flat artwork into solid pieces ---------- */
/** Outlines of the filled parts of a picture (alpha 0..1, w x h), each a list of points, holes the other way round. */
function outlines(a, w, h, level = .5) {
	const W = w + 2, H = h + 2, at = (x, y) => x < 1 || y < 1 || x > w || y > h ? 0 : a[(y - 1) * w + x - 1], next = new Map(), pts = new Map(), id = (x, y, v) => (y * W + x) * 2 + v;
	const cut = (x, y, v) => { const k = id(x, y, v); if (!pts.has(k)) { const p = at(x, y), q = v ? at(x, y + 1) : at(x + 1, y), f = clamp((level - p) / (q - p || 1e-6), .02, .98); pts.set(k, v ? [x - .5, y - .5 + f] : [x - .5 + f, y - .5]); } return k; };
	for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
		const A = at(x, y) >= level, B = at(x + 1, y) >= level, C = at(x + 1, y + 1) >= level, D = at(x, y + 1) >= level, n = A | B << 1 | C << 2 | D << 3; if (!n || n === 15) continue;
		const T = () => cut(x, y, 0), R = () => cut(x + 1, y, 1), Bt = () => cut(x, y + 1, 0), L = () => cut(x, y, 1), go = (p, q) => next.set(p, q);
		({ 1: () => go(T(), L()), 2: () => go(R(), T()), 3: () => go(R(), L()), 4: () => go(Bt(), R()), 5: () => { go(T(), L()); go(Bt(), R()); }, 6: () => go(Bt(), T()), 7: () => go(Bt(), L()), 8: () => go(L(), Bt()), 9: () => go(T(), Bt()), 10: () => { go(R(), T()); go(L(), Bt()); }, 11: () => go(R(), Bt()), 12: () => go(L(), R()), 13: () => go(T(), R()), 14: () => go(L(), T()) })[n]();
	}
	const rings = []; while (next.size) { const s = next.keys().next().value; let k = s; const r = []; do { r.push(pts.get(k)); const n = next.get(k); next.delete(k); k = n; } while (k !== undefined && k !== s); if (r.length > 7) rings.push(r); } return rings;
}
const areaOf = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const inside = ([x, y], r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
/** Fewer points, same shape: drops points closer than `eps` to the line between their neighbours. */
function simpler(r, eps) {
	const keep = new Uint8Array(r.length), far = r.reduce((b, p, i) => { const d = (p[0] - r[0][0]) ** 2 + (p[1] - r[0][1]) ** 2; return d > b[0] ? [d, i] : b; }, [0, 0])[1], todo = [[0, far], [far, r.length]]; keep[0] = keep[far] = 1;
	while (todo.length) { const [i, j] = todo.pop(), a = r[i], b = r[j % r.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-9; let m = 0, k = -1; for (let n = i + 1; n < j; n++) { const d = Math.abs((r[n][0] - a[0]) * dy - (r[n][1] - a[1]) * dx) / L; if (d > m) { m = d; k = n; } } if (m > eps) { keep[k] = 1; todo.push([i, k], [k, j]); } }
	return sharpen(r.filter((_, i) => keep[i]));
}
/** Tracing pixels cuts every corner off by a pixel. Where two long lines meet at such a tiny cut, the real corner is put back. */
function sharpen(r) {
	for (let i = 0; i < r.length && r.length > 4; i++) {
		const n = r.length, [a, b, c, d] = [r[(i + n - 1) % n], r[i], r[(i + 1) % n], r[(i + 2) % n]], L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), s = L(b, c); if (s > 4 || L(a, b) < s * 3 || L(c, d) < s * 3) continue;
		const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - d[0], vy = c[1] - d[1], k = ux * vy - uy * vx; if (Math.abs(k) < .2 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) continue;
		const t = ((d[0] - a[0]) * vy - (d[1] - a[1]) * vx) / k, p = [a[0] + ux * t, a[1] + uy * t]; if (Math.max(L(p, b), L(p, c)) > 6) continue; r[i] = p; r.splice((i + 1) % n, 1); if (i) i--;
	} return r;
}
function cutOut(canvas, { size, depth, bevel, material, side, picture, join = false, detail = .3, by = 'width' }) {
	const { width: w, height: h } = canvas, px = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
	const rings = outlines(a, w, h).map(r => simpler(r, detail)).filter(r => r.length > 2 && Math.abs(areaOf(r)) > w * h * 2e-5).sort((p, q) => Math.abs(areaOf(q)) - Math.abs(areaOf(p))); if (!rings.length) throw Error('Nothing to make solid was found in this artwork');
	const deep = rings.map((r, i) => rings.reduce((n, q, j) => n + (j < i && inside(r[0], q)), 0)), outer = []; rings.forEach((r, i) => { if (deep[i] % 2 === 0) outer.push({ r, i, holes: [] }); else { let host; for (const o of outer) if (deep[o.i] === deep[i] - 1 && inside(r[0], o.r)) host = o; host?.holes.push(r); } });
	let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const { r } of outer) for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
	const k = size / (by === 'height' ? y1 - y0 : x1 - x0), cx = (x0 + x1) / 2, pt = ([x, y]) => new THREE.Vector2((x - cx) * k, (y1 - y) * k), g = new THREE.Group(), b = Math.min(bevel, depth * .45);
	const groups = join ? [outer] : outer.map(o => [o]); const tint = o => { const s = [0, 0, 0]; let n = 0; const xs = o.r.map(p => p[0]), ys = o.r.map(p => p[1]), [l, rr, t, bb] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], st = Math.max(1, Math.floor((rr - l) / 24)); for (let y = Math.floor(t); y < bb; y += st) for (let x = Math.floor(l); x < rr; x += st) { const i = (y * w + x) * 4; if (px[i + 3] > 250) { s[0] += px[i]; s[1] += px[i + 1]; s[2] += px[i + 2]; n++; } } return n ? new THREE.Color().setRGB(s[0] / n / 255, s[1] / n / 255, s[2] / n / 255, THREE.SRGBColorSpace) : new THREE.Color(0x888888); };
	for (const list of groups) {
		const shapes = list.map(o => { const s = new THREE.Shape(o.r.map(pt)); s.holes = o.holes.map(q => new THREE.Path(q.map(pt))); return s; });
		// the front keeps the exact outline and the soft edge goes outwards from it, so fine details can never fold over
		let q = new THREE.ExtrudeGeometry(shapes, { depth: Math.max(.001, depth - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: 0, bevelSegments: 4, curveSegments: 1 });
		{ const p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) / k + cx) / w, 1 - (y1 - p.getY(i) / k) / h); } q = flatCaps(q, .75);
		q.computeBoundingBox(); const c = q.boundingBox.getCenter(V()), s = q.boundingBox.getSize(V()); q.translate(-c.x, -c.y, -c.z);
		const color = tint(list[0]), face = material ? (typeof material === 'function' ? material(g.children.length, color) : material) : look.plastic(0xffffff, { map: picture }), edge = side ? (typeof side === 'function' ? side(g.children.length, color) : side) : material ? face : look.plastic(color.clone().multiplyScalar(.72));
		const m = new THREE.Mesh(q, [face, edge]); m.castShadow = m.receiveShadow = true; m.position.set(c.x, c.y, 0); Object.assign(m.userData, { home: m.position.clone(), rest: m.rotation.clone(), size: m.scale.clone(), w: s.x, h: s.y, d: s.z, color }); g.add(m);
	}
	g.children.sort((p, q) => p.userData.home.x - q.userData.home.x); Object.assign(g.userData, { width: (x1 - x0) * k, height: (y1 - y0) * k }); return g;
}
/**
 * A flat logo (.svg or .png) as solid pieces which can move on their own: const mark = await logo(film, 'assets/logo.png', { size: 3, depth: .4 }).
 * The pieces are mark.children, from left to right, each with its place in userData.home. It stands on y = 0, centred.
 * With no material the front keeps the logo's own colours. Or give one: material: look.gold(). join: true keeps everything in one piece.
 * A logo on a plain background (no transparency) works too: the background colour is removed.
 */
export async function logo(film, file, { size = 3, depth = size * .12, bevel = size * .008, material, side, join, detail = .3, by = 'width', remove = 'auto' } = {}) {
	const i = await loaded(film.path + file), iw = i.naturalWidth || 1000, ih = i.naturalHeight || 1000, k = 1400 / Math.max(iw, ih), c = Object.assign(document.createElement('canvas'), { width: Math.round(iw * k), height: Math.round(ih * k) }), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
	const d = x.getImageData(0, 0, c.width, c.height), p = d.data, at = (X, Y) => { const n = (Y * c.width + X) * 4; return [p[n], p[n + 1], p[n + 2], p[n + 3]]; }, corners = [at(2, 2), at(c.width - 3, 2), at(2, c.height - 3), at(c.width - 3, c.height - 3)];
	if (remove === true || remove === 'auto' && corners.every(q => q[3] > 250 && q.every((v, n) => Math.abs(v - corners[0][n]) < 14))) { const q = corners[0]; for (let n = 0; n < p.length; n += 4) p[n + 3] = 255 * smooth(18, 70, Math.hypot(p[n] - q[0], p[n + 1] - q[1], p[n + 2] - q[2])); x.putImageData(d, 0, 0); }
	const t = new THREE.CanvasTexture(bleed(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return cutOut(c, { size, depth, bevel, material, side, join, detail, by, picture: t });
}
/** The colours run a little past their edges, so no pale line shows where the front turns into the side. */
function bleed(c) { const o = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height }), x = o.getContext('2d'); for (const r of [6, 3, 1.5]) for (let a = 0; a < 8; a++) x.drawImage(c, Math.cos(a * .785) * r, Math.sin(a * .785) * r); x.drawImage(c, 0, 0); return o; }
const JOINED = /[\u0600-\u06FF\u0900-\u0DFF\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF]/;      // scripts whose letters change shape next to each other
/**
 * Solid lettering in any language, standing on y = 0, centred: const word = await words('SALE', { size: 1.2, font: 'Anton', material: look.gloss(0xff3b2f) }).
 * size = height of a capital letter. Each letter is its own piece (word.children) with its place in userData.home. In joined scripts such as Hindi each word is a piece.
 * Fonts included: Inter, Anton, Bebas Neue, Fredoka, Baloo 2 (Hindi too), Instrument Serif, JetBrains Mono. material may be a function (i) => material.
 */
export async function words(text, { size = 1, depth = size * .28, bevel = size * .018, font = 'Anton', weight = 800, style = 'normal', gap = .03, material = look.gloss(0xff5a2c), side, detail = .22 } = {}) {
	const px = 420, css = `${style} ${weight} ${px}px "${font}", "Baloo 2", Inter, sans-serif`; await document.fonts.load(css, text);
	const m = document.createElement('canvas').getContext('2d'); m.font = css; const cap = m.measureText('H').actualBoundingBoxAscent, k = size / cap, parts = []; const joined = JOINED.test(text), bits = joined ? text.split(/(\s+)/) : [...text]; let done = '';
	for (const bit of bits) { const x = m.measureText(done).width; done += bit; if (!bit.trim()) continue; parts.push({ bit, x, w: m.measureText(bit).width }); }
	const g = new THREE.Group(); parts.forEach(({ bit, x }, n) => {
		const q = m.measureText(bit), pad = 20, l = Math.ceil(q.actualBoundingBoxLeft) + pad, up = Math.ceil(q.actualBoundingBoxAscent) + pad, c = Object.assign(document.createElement('canvas'), { width: l + Math.ceil(q.actualBoundingBoxRight) + pad, height: up + Math.ceil(q.actualBoundingBoxDescent) + pad }), y = c.getContext('2d', { willReadFrequently: true }); y.font = css; y.fillText(bit, l, up);
		const box = m.measureText(bit), wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight, one = cutOut(c, { size: wide * k, depth, bevel, join: true, detail, material: typeof material === 'function' ? () => material(n) : material, side: typeof side === 'function' ? () => side(n) : side }).children[0];
		const mid = x - box.actualBoundingBoxLeft + wide / 2; one.position.set(mid * k + n * (gap * size + bevel * 2), one.position.y - box.actualBoundingBoxDescent * k, 0); g.add(one);
	});
	const b = new THREE.Box3(); for (const o of g.children) { b.expandByPoint(V(o.position.x - o.userData.w / 2, o.position.y - o.userData.h / 2, 0)); b.expandByPoint(V(o.position.x + o.userData.w / 2, o.position.y + o.userData.h / 2, 0)); } const low = Math.min(0, b.min.y);
	for (const o of g.children) { o.position.x -= (b.min.x + b.max.x) / 2; o.position.y -= low; o.userData.home = o.position.clone(); } Object.assign(g.userData, { width: b.max.x - b.min.x, height: b.max.y - low }); return g;
}

/* ---------- physics, worked out once before drawing ---------- */
/**
 * Lets things fall, hit each other and come to rest. Needs  await  and gives { set(t), hits }.
 *   const fall = await tumble([{ mesh, shape: 'box', at: [0, 4, 0], turn: [1, 0, 0], push: [0, 0, 0], spin: [0, 3, 0], from: .2 }], { time: 4, bounce: .3 });
 * shape: 'box', 'ball', 'cylinder' or 'hull' (any convex form). from = the moment it is let go. fixed: true = does not move. floor = height of the ground, null for none.
 * hits = [{ t, power 0..1, x }] for sounds: ...fall.hits.map(h => ({ t: h.t, s: 'thud', gain: h.power }))
 */
export async function tumble(items, { time = 5, floor = 0, gravity = 9.8, bounce = .25, grip = .6, rate = 120 } = {}) {
	const R = (await import('rapier')).default; await R.init(); const w = new R.World({ x: 0, y: -gravity, z: 0 }); w.timestep = 1 / rate; if (floor !== null) w.createCollider(R.ColliderDesc.cuboid(200, 1, 200).setTranslation(0, floor - 1, 0).setRestitution(bounce).setFriction(grip));
	const all = items.map(i => {
		const { mesh, at = mesh.position.toArray(), turn = mesh.rotation.toArray().slice(0, 3), push, spin, shape = 'box', fixed, from = 0, weight = 1 } = i, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), b = w.createRigidBody((fixed ? R.RigidBodyDesc.fixed() : R.RigidBodyDesc.dynamic()).setTranslation(...at).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setCcdEnabled(true));
		mesh.geometry.computeBoundingBox(); const s = mesh.geometry.boundingBox.getSize(V()).multiply(mesh.scale), c = mesh.geometry.boundingBox.getCenter(V()).multiply(mesh.scale), p = mesh.geometry.attributes.position, D = shape === 'ball' ? R.ColliderDesc.ball(s.y / 2) : shape === 'cylinder' ? R.ColliderDesc.cylinder(s.y / 2, s.x / 2) : shape === 'hull' ? R.ColliderDesc.convexHull(Float32Array.from({ length: p.count * 3 }, (_, n) => (p.array[n] - c.getComponent(n % 3) / mesh.scale.getComponent(n % 3)) * mesh.scale.getComponent(n % 3))) : R.ColliderDesc.roundCuboid(...[s.x, s.y, s.z].map(v => Math.max(.001, v / 2 - Math.min(s.x, s.y, s.z) * .04)), Math.min(s.x, s.y, s.z) * .04);
		w.createCollider(D.setTranslation(c.x, c.y, c.z).setRestitution(i.bounce ?? bounce).setFriction(i.grip ?? grip).setDensity(weight), b); if (from > 0 && !fixed) b.setEnabled(false); return { mesh, b, from, push, spin, fixed, free: false, path: [], last: V() };
	}), hits = [], n = Math.ceil(time * rate);
	for (let f = 0; f <= n; f++) { const t = f / rate; for (const o of all) { if (!o.free && t >= o.from - 1e-6 && !o.fixed) { o.free = true; o.b.setEnabled(true); if (o.push) o.b.setLinvel({ x: o.push[0], y: o.push[1], z: o.push[2] }, true); if (o.spin) o.b.setAngvel({ x: o.spin[0], y: o.spin[1], z: o.spin[2] }, true); const v = o.b.linvel(); o.last.set(v.x, v.y, v.z); } const p = o.b.translation(), q = o.b.rotation(); o.path.push([p.x, p.y, p.z, q.x, q.y, q.z, q.w]); } w.step();
		for (const o of all) if (o.free) { const v = o.b.linvel(), d = Math.hypot(v.x - o.last.x, v.y - o.last.y + gravity / rate, v.z - o.last.z); o.last.set(v.x, v.y, v.z); if (d > .7 && t - (o.hit ?? -1) > .09) { o.hit = t; hits.push({ t: t + 1 / rate, power: clamp(d / 7, .08, 1), x: o.b.translation().x, mesh: o.mesh }); } } }
	w.free(); const a = new THREE.Quaternion(), c = new THREE.Quaternion();
	return { hits: hits.sort((p, q) => p.t - q.t), set(t) { const f = clamp(t * rate, 0, n), i = Math.min(Math.floor(f), n - 1), u = f - i; for (const { mesh, path } of all) { const p = path[i], q = path[i + 1]; mesh.position.set(mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)); a.set(p[3], p[4], p[5], p[6]); c.set(q[3], q[4], q[5], q[6]); mesh.quaternion.slerpQuaternions(a, c, u); } } };
}

/* ---------- small effects ---------- */
/** Steam rising from a place. Add it to the scene and call .set(t) in update. loop = length of the film when it loops. */
export function steam(at = [0, 1, 0], { amount = 26, height = 1.6, width = .18, alpha = .1, color = 0xffffff, life = 2.4, seed = 3, loop } = {}) { const r = rng(seed), d = Array.from({ length: amount }, () => [r(), r(), r(), r()]), L = loop ? loop / Math.max(1, Math.round(loop / life)) : life; return puffs(amount, (i, t) => { const [a, b, c, e] = d[i], u = ((t / L + a) % 1 + 1) % 1, w = width * (.5 + u * 1.6); return { at: V(at[0] + Math.sin(u * 5 + b * 6.3) * w * .6 + (c - .5) * width, at[1] + u * height, at[2] + (e - .5) * width), size: width * (.7 + u * 1.9), alpha: alpha * smooth(0, .2, u) * (1 - smooth(.45, 1, u)) }; }, { color, softness: 1.3, detail: 1.6, near: .2 }); }
/** A burst of dust where something heavy lands at t0. */
export function dust(at, t0, { amount = 40, size = .35, spread = 1.6, color = 0xd8c8b0, alpha = .22, seed = 5, life = 1.1 } = {}) { const r = rng(seed), d = Array.from({ length: amount }, () => [r() * 6.283, .4 + r() * .6, r(), r()]); return puffs(amount, (i, t) => { const u = (t - t0) / life; if (u < 0 || u > 1) return null; const [a, s, c, e] = d[i], k = E.out3(u) * spread * s; return { at: V(at[0] + Math.cos(a) * k, at[1] + .06 + c * .3 * E.out2(u), at[2] + Math.sin(a) * k), size: size * (.3 + u * (.6 + e)), alpha: alpha * (1 - u) ** 1.5 }; }, { color, softness: 1.4 }); }
/** Small bright flakes drifting in the light. */
export function motes({ amount = 120, area = [6, 4, 6], center = [0, 2, 0], size = .012, color = 0xfff0d0, alpha = .7, seed = 8, loop = 8 } = {}) { const r = rng(seed), d = Array.from({ length: amount }, () => [r(), r(), r(), r() * 6.283, 1 + Math.floor(r() * 2)]); return puffs(amount, (i, t) => { const [a, b, c, p, n] = d[i], q = 2 * Math.PI * t / loop * n + p; return { at: V(center[0] + (a - .5) * area[0] + Math.sin(q) * .12, center[1] + (b - .5) * area[1] + Math.cos(q) * .1, center[2] + (c - .5) * area[2] + Math.sin(q + 1) * .1), size: size * (.5 + b), alpha: alpha * (.5 + .5 * Math.sin(q * 2 + a * 9)) }; }, { color, add: true, softness: .2, near: .3 }); }
/** Sparks thrown from a place at t0, as thin streaks. */
export function sparks(parent, at, t0, { count = 90, speed = 6, color = 0xffc060, power = 12, life = .7, size = .014, seed = 4, up = 1, g = 9 } = {}) { const r = rng(seed), geo = new THREE.CylinderGeometry(.2, 1, 1, 5), m = new THREE.InstancedMesh(geo, look.glow(color, power), count), D = new THREE.Object3D(), Y = V(0, 1, 0), d = Array.from({ length: count }, () => { const a = r() * 6.283, z = r() * 2 - 1, s = Math.sqrt(1 - z * z); return { v: V(Math.cos(a) * s, z + up * .5, Math.sin(a) * s).multiplyScalar(speed * (.3 + r() * .9)), l: life * (.4 + r() * .8) }; }); m.frustumCulled = false; parent.add(m); m.set = t => { d.forEach(({ v, l }, i) => { const u = t - t0; if (u < 0 || u > l) D.scale.setScalar(0); else { const q = v.clone(); q.y -= g * u; const sp = q.length(); D.position.set(at[0] + v.x * u, at[1] + v.y * u - g * u * u / 2, at[2] + v.z * u); D.quaternion.setFromUnitVectors(Y, q.divideScalar(sp || 1)); const k = 1 - u / l; D.scale.set(size * k, .012 + sp * .03 * k, size * k); } D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; }; return m; }

/* ---------- lettering on top of the picture ---------- */
/** For overlay(ctx, t, w, h): a line of text that rises in, letter by letter, and leaves. Sizes are in units of 1080 across the short side. */
export function caption(x, text, t, { at = [540, 1500], t0 = 0, t1 = 99, size = 84, font = 'Inter', weight = 800, color = '#fff', align = 'center', step = .025, spacing = -.02, shadow = .35, style = 'normal' } = {}) {
	if (t < t0 || t > t1 + .4) return; x.save(); x.font = `${style} ${weight} ${size}px "${font}", "Baloo 2", Inter, sans-serif`; x.letterSpacing = `${spacing * size}px`; x.fillStyle = color; x.textBaseline = 'alphabetic'; if (shadow) { x.shadowColor = `rgba(0,0,0,${shadow})`; x.shadowBlur = size * .25; }
	const W = x.measureText(text).width, left = at[0] - (align === 'center' ? W / 2 : align === 'right' ? W : 0), bits = JOINED.test(text) ? text.split(/(?<=\s)/) : [...text]; let done = '';
	bits.forEach((c, i) => { const k = E.out5(seg(t, t0 + i * step, t0 + i * step + .5)), out = E.in3(seg(t, t1, t1 + .35)); x.globalAlpha = Math.min(1, k * 1.6) * (1 - out); x.fillText(c, left + x.measureText(done).width, at[1] + (1 - k) * size * .55 - out * size * .3); done += c; }); x.restore();
}
