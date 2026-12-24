import * as THREE from 'three';
import { LOOKS } from '../person.js';
import { brassLamp, lampLight, steam } from '../props.js';
import { own } from '../moves.js';
import { noise2, rng, smooth } from '../util.js';

/** Things that only Part 9 needs: wet people, rushing water, foam, drips, and people with a lamp in the left or the right hand. */
const V = (...a) => new THREE.Vector3(...a), M4 = new THREE.Matrix4();
const water = () => new THREE.MeshStandardMaterial({ color: 0x9aa6a8, roughness: .22 });

/** The ninth neighbour, and one more to fill the row. */
LOOKS.aai4 = { ...LOOKS.aai, bindi: false, hair: [[.10, .095, .09], [.36, .35, .33]], blouseColour: [.10, .09, .04], saree: { cloth: [.07, .15, .17], border: [.30, .12, .05], fold: 0 } };

/** Clothes and hair soaked through: darker, and shining. Give soaked people their own names in `cast`, so that a dry shot never gets them. */
export function soak(...actors) {
	for (const a of actors) {
		if (a.soaked) continue; a.soaked = true;
		for (const m of new Set(Object.values(a.materials))) {
			const k = Object.keys(a.materials).find(n => a.materials[n] === m); if (['eyes', 'lens', 'glasses', 'teeth', 'tongue', 'lashes', 'gold'].includes(k)) continue;
			const dark = { skin: .92, hair: .75, loose: .75, braid: .75, plaits: .75, brows: 1, moustache: .8, stubble: 1 }[k] ?? .56, rough = { skin: .62 }[k] ?? .42, before = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
			m.onBeforeCompile = (s, r) => { before?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `diffuseColor.rgb *= ${dark.toFixed(2)}; roughnessFactor = max( roughnessFactor * ${rough.toFixed(2)}, .16 );\n#include <lights_physical_fragment>`); };
			m.customProgramCacheKey = () => 'soaked' + k + (key?.() ?? ''); m.needsUpdate = true;
		}
	}
}

/** A crowd of small drops, placed for every moment by f(i, t) => [x, y, z, size] or null. */
export function drops(world, root, count, f, material = water(), detail = 0) {
	const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, detail), material, count); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = false; m.receiveShadow = false; root.add(m); world.props.push(m);
	m.set = t => { for (let i = 0; i < count; i++) { const p = f(i, t); if (p) M4.makeScale(p[3], p[4] ?? p[3], p[5] ?? p[3]).setPosition(p[0], p[1], p[2]); else M4.makeScale(0, 0, 0).setPosition(0, -99, 0); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; };
	return m;
}
const dice = (n, k, seed = 1) => { const r = rng(seed); return Array.from({ length: n }, () => Array.from({ length: k }, r)); };

/** Foam that drifts on the surface (y = 0) inside a box [x0, x1, z0, z1]. */
export function froth(world, [x0, x1, z0, z1], { count = 900, flow = [0, .3], size = .006, seed = 3 } = {}) {
	const d = dice(count, 5, seed), w = x1 - x0, l = z1 - z0, wrap = (a, b) => ((a % b) + b) % b;
	return drops(world, world.root ?? world.air, count, (i, t) => { const [a, b, c, e] = d[i], x = x0 + wrap(a * w + flow[0] * t + .06 * Math.sin(t * 1.7 + e * 40), w), z = z0 + wrap(b * l + flow[1] * t * (.6 + .8 * e) + .06 * Math.cos(t * 1.4 + a * 30), l); return noise2(x * 3.1 + t * .2, z * 3.1) + .3 * c < .62 ? null : [x, 0, z, size * (.25 + 1.2 * c ** 4)]; }, new THREE.MeshStandardMaterial({ color: 0x6a7472, roughness: .4 }));
}

/** The first wave: a wall of white water that comes up the tunnel towards +z. set(t); front(t) is where it is. */
export function wave(world, { from = -31, speed = 12.5, height = 1.25 } = {}) {
	const cols = 90, rows = 230, long = 11, g = new THREE.PlaneGeometry(1, 1, cols, rows), p = g.attributes.position, tint = new Float32Array(p.count * 3); g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
	const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, side: THREE.DoubleSide })); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; world.stage.add(m); world.props.push(m);
	const front = t => from + speed * t, bend = z => z > -29 ? 0 : .010 * (z + 29) ** 2 * 1.6, face = (x, t) => .35 * (1 - (x / .85) ** 2) + .9 * (noise2(x * 2.2 + 5, t * 4) - .5) + .5 * (noise2(x * 7, t * 9) - .5);
	const n = 7000, d = dice(n, 7, 11), mat = water(); mat.roughness = .4;
	const spray = drops(world, world.stage, n, (i, t) => {
		const [a, b, c, e, f_, h, k] = d[i], life = .28 + .42 * c, age = (t / life + b) % 1 * life, x = (a - .5) * 1.6, z = front(t - age) + face(x, t - age) + (speed * (.95 + .35 * e)) * age - .25 * h, y = height * (.15 + .95 * f_) + (2.6 * k - .4) * age - 4.9 * age * age;
		const q = .0022 + .011 * h ** 6 + .002 * k; return y < .01 || z > -11.6 ? null : [x * (1 + .2 * age) + bend(z), y, z, q, q, q + .016]; }, mat);
	const mist = Array.from({ length: 7 }, (_, i) => { const o = steam({ width: 2.0, height: 1.9, strength: .55, color: [.62, .66, .66] }); world.stage.add(o); world.props.push(o); return o; });
	return { front, set(t) {
		for (let j = 0, i = 0; j <= rows; j++) { const s = long * (j / rows) ** 1.9; for (let q = 0; q <= cols; q++, i++) {
			const x = (q / cols - .5) * 1.70, f = front(t) + face(x, t), z = f - s, r = .5 * noise2(x * 4 + 3, z * 2.2 - t * 9) + .3 * noise2(x * 10, z * 6 - t * 16) + .2 * noise2(x * 23, z * 15 - t * 20);
			const lump = noise2(x * 3 + 9, s * 2.4 + t * 5), fine = noise2(x * 11 + 2, s * 8 + t * 13), tiny = noise2(x * 27, s * 22 - t * 17), up = height * (1 - Math.exp(-s / .55)) * (.30 + .62 * lump + .42 * fine + .16 * tiny) + .10 * height * smooth(.5, .85, Math.abs(x) / .85), curl = .55 * Math.exp(-((s - .25) ** 2) / .06) * (.4 + r) * lump; p.setXYZ(i, x + bend(z), up, z + curl + .30 * (fine - .5) + .14 * (tiny - .5));
			const w = Math.min(1, Math.max(.05, 1.5 * Math.exp(-s / 1.6) * (.45 + r) + 2.6 * (r - .47))); const v = w * smooth(.10, .85, .5 * fine + .5 * tiny + .12); tint.set([.045 + .52 * v, .05 + .55 * v, .04 + .55 * v], i * 3); } }
		p.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); spray.set(t);
		mist.forEach((o, i) => { const z = front(t) - .9 * i + .5; o.position.set(bend(z) + .25 * Math.sin(i * 2.4), .25, z); o.setTime(t * 2.6 + i * 3.7); }); } };
}

/** Water that spurts from a joint of the pipe. */
export function spurt(world, at, dir, { count = 900, speed = 2.4, from = 0, seed = 5, size = 1 } = {}) {
	const d = dice(count, 5, seed); return drops(world, world.stage, count, (i, t) => { const [a, b, c, e, f] = d[i], age = ((t * 1.7 + b) % 1) / 1.7; if (t - age < from) return null; const v = speed * (.55 + .6 * a); return [at[0] + dir[0] * v * age + (c - .5) * .7 * age, at[1] + dir[1] * v * age - 4.9 * age * age + (e - .5) * .4 * age, at[2] + dir[2] * v * age + (f - .5) * .9 * age, size * (.0012 + .0035 * c ** 3), size * (.0012 + .0035 * c ** 3) * (1 + 14 * age)]; });
}

/** Rain that jumps up from the road (y = 12) in a circle. */
export function patter(world, x, z, r = 2.4, count = 1100, y = 12.0) {
	const d = dice(count, 3, 8); return drops(world, world.stage, count, (i, t) => { const [a, b, c] = d[i], life = .16 + .10 * c, n = Math.floor(t / life + b * 9), age = (t / life + b * 9 - n) * life, q = rng(n * 977 + i * 13), u = q() * 6.283, s = r * Math.sqrt(q()), v = .55 + .75 * q(), w = .5 * q(); return [x + s * Math.cos(u) + w * age * Math.cos(u * 7), y + v * age - 4.9 * age * age, z + s * Math.sin(u) + w * age * Math.sin(u * 7), .0016 + .0016 * c]; });
}

/** Drops that fall from people: from() gives a list of points, `floor` is where they end. */
export function dripping(world, from, floor, per = 7) {
	const n = from().length, d = dice(n * per, 3, 23); return drops(world, world.stage, n * per, (i, t) => { const p = from()[i % n], [a, b, c] = d[i], beat = .55 + .7 * a, age = (t / beat + b) % 1 * beat, y = p.y - 4.9 * age * age; return y < floor ? null : [p.x + (c - .5) * .10, y, p.z + (a - .5) * .10, .0024, .0055]; });
}

/** Rain outside the grille of the iron door, between the wall and the night. */
export function doorRain(world) {
	const n = 420, d = dice(n, 3, 41), g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; world.stage.add(m); world.props.push(m);
	m.set = (t, flash) => { d.forEach(([a, b, c], i) => { const y = 2.6 - ((t * (7 + 2 * c) + b * 9) % 2.4), x = (a - .5) * 1.4, z = .85 + .6 * c; pos.set([x, y, z, x - .012, y + .16, z], i * 6); }); g.attributes.position.needsUpdate = true; m.material.color.setRGB(.10 + 1.1 * flash, .13 + 1.3 * flash, .17 + 1.6 * flash); }; return m;
}

/** Bubbles that burst out where something falls into the lake, seen from below; `hits` = [[x, z, when, strength], ..] */
export function plunge(world, hits, count = 5200) {
	const d = dice(count, 7, 61), mat = new THREE.MeshStandardMaterial({ color: 0xdff0f0, roughness: .12, transparent: true, opacity: .8 }); return drops(world, world.under, count, (i, t) => {
		const [a, b, c, e, f, h, k] = d[i], [x, z, when, s] = hits[i % hits.length], age = t - when - .22 * k * k; if (age < 0) return null; const deep = 2.3 * s * e ** 1.5 * (1 - Math.exp(-age * 5)), up = (.25 + .9 * c) * age * .7, r = (.10 + .75 * Math.sqrt(f)) * s * (1 - Math.exp(-age * 6)), u = a * 6.283 + .8 * age * (h - .5), y = -deep + up; return y > -.004 ? null : [x + r * Math.cos(u) + .03 * Math.sin(t * 9 + b * 30), y, z + r * Math.sin(u), .002 + .020 * b ** 6 + .004 * h]; }, mat, 1);
}

/** A lamp on the open hand. side 'L' leaves the right hand free to point. */
export function lampIn(side, at, turn, h, up = 0, out = 0) {
	const s = side === 'L' ? 1 : -1, p = own(at, turn), d = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).toArray(); return { ['hand' + side]: { at: p(s * (.05 + out), .72 * h + up, .27).toArray(), dir: d(-s * .55, 0, .75), palm: [0, 1, 0], curl: .42, elbow: d(s * .5, -1, 0) } };
}
/** Put a burning lamp into the hands of people. who = [[actor, side, power, haze], ..]; then call the answer in tick: lamps(t, k). They throw no shadow. */
export function lampsFor(world, who, { shadow = false } = {}) {
	const all = who.map(([a, side = 'R', power = 1.6, haze = 1.4]) => { const l = a.hold(side, brassLamp(), { at: [-.01, 0, .012], rot: [Math.PI / 2, 0, 0] }); a.shadow(false); return [l, lampLight(world, { power, haze, shadow })]; });
	const set = (t, k = 1) => all.forEach(([l, light], i) => light.follow(l, t, typeof k === 'function' ? k(i) : k)); set.all = all; return set;
}

/** A light without a lamp: what the walls and the water throw back. */
export function bounce(world, color, power, at, reach = 8) { const l = new THREE.PointLight(new THREE.Color(...color), power, reach, 2); l.position.set(...at); world.stage.add(l); world.props.push(l); l.power_ = power; return l; }

/** The red ribbon round a wrist, its two ends hanging. */
export function wristband(actor, side = 'L') {
	const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: 0x9a0f16, roughness: .3, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color(.6, .1, .1) }), add = (geo, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
	for (let k = 0; k < 3; k++) { const o = add(new THREE.CylinderGeometry(1, 1.03, .011, 40, 1, true).rotateZ(Math.PI / 2), -.004 + k * .008); o.scale.set(1, .040 + .0012 * k, .034 + .0012 * k); o.rotation.set(0, .10 * (k - 1), .13 * (k - 1)); }
	add(new THREE.SphereGeometry(.0085, 16, 12).scale(1.3, 1, .8), 0, .012, -.036);
	const ends = [-1, 1].map(s => { const geo = new THREE.PlaneGeometry(.011, .12, 1, 20), o = add(geo, 0, .012, -.037); o.base = geo.attributes.position.array.slice(); o.s = s; return o; });
	actor.hold(side, g, { at: [-.088, 0, -.004] });
	/** Blow the ends about; down is the direction they hang in the hand's own frame. */
	g.set = (t, k = 1) => ends.forEach(o => { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - o.base[i * 3 + 1] / .12, w = v * .12; p.setXYZ(i, o.base[i * 3] + o.s * .22 * w + .22 * k * w * Math.sin(t * 13 + v * 5 + o.s), -w * .3 + .25 * k * w * Math.sin(t * 17 + v * 6), -w * .9 + .1 * w * Math.sin(t * 9 + v * 4 + o.s)); } p.needsUpdate = true; o.geometry.computeVertexNormals(); });
	g.set(0); return g;
}
export { V, smooth };
