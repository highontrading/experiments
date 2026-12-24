import * as THREE from 'three';
import { LakeCamera } from './lake.js';
import { StageCamera } from './stage.js';
import { loadActor } from './rig.js';
import { SETS } from './sets.js';
import { fonts } from './props.js';
import { clamp, mix, noise2, smooth } from './util.js';

/**
 * Plays one part of the story: ?part=01&w=720. The times come from village-under-the-lake/plan/NN.json,
 * the pictures from src/parts/NN.js, which exports one shot for every line of the plan.
 *
 * A shot:
 *   set: 'lake'            a name from sets.js; opt: { .. } options for building it (each different opt is a new copy of the set, so reuse)
 *   eye, target            [x, y, z], or [[from], [to]] for a move, or (p, t, world) => [x, y, z]; p runs 0..1 through the shot, t is seconds
 *   focus                  metres, or a point / function giving a point; without it the camera focuses on the target
 *   fov, aperture, exposure   lens; numbers, or [from, to]
 *   ease                   'inout' (default), 'line', 'out', 'in'
 *   shake                  handheld movement, about .3 (calm) to 2 (running)
 *   cast: { meera: t => ({..}) }   what each person does (see rig.js); { key: { rig: 'aaji', as: 'aaji2', do: t => .. } } for a double
 *   enter(world, actors)   once at the start: lamps, night, props in hands. Everything must follow from t, because any frame can be rendered alone
 *   tick(t, world, p, actors)   every pass: flicker, moving props
 *   black: true            a black picture
 *   fade: [in, out]        seconds
 */
const q = new URLSearchParams(location.search), width = +(q.get('w') ?? 720), height = Math.round(width * 16 / 9 / 2) * 2, FPS = 24;
const V = a => a.isVector3 ? a.clone() : new THREE.Vector3(...a);
const EASE = { inout: x => x * x * (3 - 2 * x), line: x => x, out: x => 1 - (1 - x) ** 2, in: x => x * x };

/** A light copy of a small thing for when it is far away: corners that share a cell of a coarse grid become one. */
function rough(geometry, cells = 9) {
	const g = geometry, P = g.attributes.position, index = g.index?.array, n = index ? index.length : P.count, box = new THREE.Box3().setFromBufferAttribute(P), size = box.getSize(new THREE.Vector3()), cell = Math.max(size.x, size.y, size.z) / cells;
	const first = new Map(), of = new Uint32Array(P.count);
	for (let i = 0; i < P.count; i++) {
		const k = Math.floor((P.getX(i) - box.min.x) / cell) + 64 * Math.floor((P.getY(i) - box.min.y) / cell) + 4096 * Math.floor((P.getZ(i) - box.min.z) / cell);
		if (!first.has(k)) first.set(k, i);
		of[i] = first.get(k);
	}
	const keep = [], seen = new Set();
	for (let i = 0; i < n; i += 3) {
		const [a, b, c] = [0, 1, 2].map(j => of[index ? index[i + j] : i + j]); if (a === b || b === c || a === c) continue;
		const key = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(key)) continue; seen.add(key); keep.push(a, b, c);
	}
	const out = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) out.setAttribute(k, v);
	out.setIndex(keep.length >= 12 ? keep : index ? [...index] : null); out.boundingSphere = g.boundingSphere; return out;
}

/**
 * Stones, grass and weed are scattered over the whole shore. For each frame, draw only the ones that this camera (or its reflection) can see, leave out dots, and use the light copy for
 * the small ones; without this they took four fifths of the time of a lake frame.
 */
const sphere = new THREE.Sphere(), one = new THREE.Matrix4(), full = new THREE.Matrix4();
function thin(root, cones, scale) {
	const list = []; root.traverse(o => { if (o.isInstancedMesh && !o.copyOf) list.push(o); });
	for (const o of list) {
		o.all ??= { matrix: o.instanceMatrix.array.slice(0, o.count * 16), count: o.count };
		if (o.all.count < 20 || o.instanceMatrix.usage === THREE.DynamicDrawUsage) continue;
		if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
		const tris = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
		if (!o.small && tris > 200) { o.small = new THREE.InstancedMesh(rough(o.geometry), o.material, o.all.count); o.small.copyOf = o; o.small.frustumCulled = false; o.small.receiveShadow = o.receiveShadow; o.small.castShadow = false; o.add(o.small); }
		const from = o.all.matrix, big = o.instanceMatrix.array, few = o.small?.instanceMatrix.array; let k = 0, m = 0;
		for (let i = 0; i < o.all.count; i++) {
			full.multiplyMatrices(o.matrixWorld, one.fromArray(from, i * 16)); sphere.copy(o.geometry.boundingSphere).applyMatrix4(full);
			let seen = 0;                                          // radius on the picture, in half picture heights
			for (const { eye, dir, half } of cones) { const v = sphere.center.clone().sub(eye), d = v.length(); if (d < sphere.radius + 1.5) seen = 9; else if (Math.acos(clamp(v.dot(dir) / d, -1, 1)) < half + Math.asin(Math.min(1, (sphere.radius + .6) / d))) seen = Math.max(seen, sphere.radius / d / scale); }
			if (seen < .0025) continue;
			if (few && seen < .034) { for (let j = 0; j < 16; j++) few[m * 16 + j] = from[i * 16 + j]; m++; } else { for (let j = 0; j < 16; j++) big[k * 16 + j] = from[i * 16 + j]; k++; }
		}
		o.count = k; o.instanceMatrix.needsUpdate = true; if (few) { o.small.count = m; o.small.instanceMatrix.needsUpdate = true; }
	}
}

async function start() {
	const canvas = document.getElementById('film'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping;
	const scenes = { lake: new THREE.Scene(), room: new THREE.Scene() }, films = {};
	const film = kind => films[kind] ??= kind === 'lake' ? new LakeCamera(renderer, scenes.lake, width, height) : new StageCamera(renderer, scenes.room, width, height);
	await fonts();
	const part = q.get('part') ?? '01', shots = (await import(`./parts/${q.get('file') ?? part}.js`)).default;
	const plan = q.get('file') ? null : await fetch(`/story/plan/${part}.json`).then(r => r.json());
	if (plan && plan.shots.length !== shots.length) throw new Error(`the plan has ${plan.shots.length} shots, src/parts/${part}.js has ${shots.length}`);
	let at = 0; const times = shots.map((s, i) => { const a = plan ? plan.shots[i].start : at, b = plan ? plan.shots[i].end : a + (s.length ?? 1); at = b; return [a, b]; });
	const total = Math.round((plan ? plan.shots.at(-1).end : at) * FPS), worlds = new Map(), people = new Map();
	let current = -1, world = null, actors = {};

	const worldOf = async s => {
		const key = s.set + JSON.stringify(s.opt ?? {});
		if (!worlds.has(key)) {
			const make = SETS[s.set]; if (!make) throw new Error('no set called ' + s.set);
			const w = await make(film(make.kind ?? 'room'), renderer, s.opt ?? {}); w.kind = make.kind ?? 'room'; w.props = [];
			w.stage ??= w.kind === 'lake' ? (w.dry === false ? w.under : w.air) : w.root;
			worlds.set(key, w);
		}
		return worlds.get(key);
	};
	const enter = async i => {
		if (current === i) return;
		const s = shots[i], next = await worldOf(s);
		if (world !== next) {
			if (world) for (const o of world.kind === 'lake' ? [world.air, world.under, world.water, world.ceiling] : [world.root]) o.removeFromParent();
			world = next; scenes[world.kind].add(...(world.kind === 'lake' ? [world.air, world.under, world.water, world.ceiling] : [world.root]));
		}
		for (const a of people.values()) { a.group.removeFromParent(); a.drop(); }
		for (const p of world.props) p.removeFromParent(); world.props = [];
		world.reset?.(); actors = {};
		for (const [key, c] of Object.entries(s.cast ?? {})) {
			const d = typeof c === 'function' ? { do: c } : c, rig = d.rig ?? key, as = d.as ?? rig, id = `${key}|${rig}|${as}`;
			if (!people.has(id)) people.set(id, await loadActor(rig, as));
			const a = actors[key] = people.get(id); a.act = t => d.do(t, world, actors); (s.under ? world.under : world.stage).add(a.group);
		}
		await s.enter?.(world, actors);
		current = i;
	};
	window.FILM = {
		frames: total, renderer, get world() { return world; }, get actors() { return actors; }, times,
		async render(n, samples, o) {
			o ??= {};
			let i = times.findIndex(([a, b]) => n >= Math.round(a * FPS) && n < Math.round(b * FPS)); if (i < 0) i = times.length - 1;      // whole frames, as film.py cuts them
			const s = shots[i], [a, b] = times[i], len = b - a, T = Math.max(a + .00001, (n + .001) / FPS);
			if (s.black) { renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 1); renderer.clear(); return canvas.toDataURL('image/jpeg', .95); }
			await enter(i);
			const prog = t => clamp((t - a) / len), ease = EASE[s.ease ?? 'inout'];
			const val = (v, t, d) => v === undefined ? d : typeof v === 'function' ? v(prog(t), t - a, world, actors) : Array.isArray(v) && Array.isArray(v[0]) ? V(v[0]).lerp(V(v[1]), ease(prog(t))) : Array.isArray(v) && v.length === 2 ? mix(v[0], v[1], ease(prog(t))) : v;
			const camera = t => {
				const eye = V(o.eye ?? val(s.eye, t)), target = V(o.target ?? val(s.target, t));
				if (s.shake) { const k = s.shake, j = (f, m) => (noise2(t * f + m, m * 3.1) - .5); const d = eye.distanceTo(target); eye.add(new THREE.Vector3(j(1.1, 3), j(1.4, 9), j(1.0, 17)).multiplyScalar(.05 * k)); target.add(new THREE.Vector3(j(1.6, 23), j(1.9, 31), j(1.3, 41)).multiplyScalar(.045 * k * d)); }
				let focus = o.focus ?? val(s.focus, t); if (focus === undefined) focus = eye.distanceTo(target); else if (typeof focus !== 'number') { const dir = target.clone().sub(eye).normalize(); focus = Math.max(.1, V(focus).sub(eye).dot(dir)); }
				return { eye, target, focus };
			};
			const mid = (T + .5 / FPS), aim = camera(mid), f = films[world.kind];
			for (const x of Object.values(actors)) {
				x.update(T, a); const d = x.at('head').distanceTo(aim.eye), big = .12 / d / Math.tan((o.fov ?? val(s.fov, mid, 40)) * Math.PI / 360);       // size of the head in the picture: 1 is half its height
				x.far = big > .16 ? 1 : big > .08 ? 2 : big > .04 ? 4 : 10;
			}
			s.tick?.(T - a, world, prog(T), actors);
			if (world.dome) { const d = aim.eye.distanceTo(aim.target), far = typeof s.shadow === 'number' ? s.shadow : clamp(d * 1.5, 5, 78); world.dome.focus(far > 60 ? new THREE.Vector3(0, 0, -55) : aim.target, far); }
			world.rain?.set(aim.eye, T);
			const R = world.kind === 'room' ? world : world.baking ? world.room : null;
			if (R && world.baked !== samples) { for (const x of R.bounces) x.removeFromParent(); R.bounces = []; const hidden = Object.values(actors).map(x => x.group), home = world.stage ?? world.root; hidden.forEach(g => g.removeFromParent()); R.bake(samples); hidden.forEach(g => home.add(g)); world.baked = samples; }
			if (world.kind === 'lake') {
				const fov = o.fov ?? val(s.fov, mid, 40), half = Math.atan(Math.tan(fov * Math.PI / 360) * 1.16) + .04, dir = aim.target.clone().sub(aim.eye).normalize(), up = new THREE.Vector3(1, -1, 1);
				world.air.updateMatrixWorld(true); world.under.updateMatrixWorld(true);
				const scale = Math.tan(fov * Math.PI / 360), cones = [{ eye: aim.eye, dir, half }];
				if (!world.nowater) cones.push({ eye: aim.eye.clone().multiply(up), dir: dir.clone().multiply(up), half });
				thin(world.air, cones, scale); thin(world.under, cones, scale);
			}
			const proxy = Object.create(world, { lamps: { get: () => world.lamps }, fade: { value: () => 1 }, setTime: { value: (t, shot, k, m) => {
				world.setTime(t, shot, k, m);
				for (const x of Object.values(actors)) x.update(t, a);
				s.tick?.(t - a, world, prog(t), actors);
			} } });
			const near = s.fade ? (s.fade[0] ? smooth(0, s.fade[0], T - a) : 1) * (s.fade[1] ? 1 - smooth(len - s.fade[1], len, T - a) : 1) : 1;
			f.expose(proxy, { near: s.near, aperture: o.aperture ?? val(s.aperture, mid, .008), fov: o.fov ?? val(s.fov, mid, 40), camera,
				exposure: () => (o.exposure ?? val(s.exposure, mid, 1) * (world.exposure ?? 1)) * near }, T, n, samples, FPS);
			return canvas.toDataURL('image/jpeg', .95);
		},
	};
}
start().then(() => { window.READY = true; }, e => { console.error(e.stack ?? e); window.FAILED = String(e); });
