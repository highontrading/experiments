import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvas, fbm2, finishTexture, halton, loadModel, loadSurface, noise2, rng, shadowed } from './util.js';

const cache = new Map();
const once = (key, make) => cache.get(key) ?? cache.set(key, make()).get(key);

/** World-space texture mapping: a scanned surface covers `metres` whatever the size of the part. */
function mapWorld(g, metres) {
	g = g.index ? g.toNonIndexed() : g;
	const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
	for (let i = 0; i < p.count; i += 3) {
		const a = [0, 0, 0];
		for (let k = 0; k < 3; k++) { a[0] += Math.abs(n.getX(i + k)); a[1] += Math.abs(n.getY(i + k)); a[2] += Math.abs(n.getZ(i + k)); }
		const axis = a.indexOf(Math.max(...a));
		for (let k = 0; k < 3; k++) {
			const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k);
			const [u, v] = axis === 0 ? [z, y] : axis === 1 ? [x, z] : [x, y];
			uv[(i + k) * 2] = u / metres; uv[(i + k) * 2 + 1] = v / metres;
		}
	}
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	return g;
}

/** A scanned surface as a material. */
export async function surface(name, { metres = 1, color = 0xffffff, rough = 1, bump = 1, metal = 0, turn = false } = {}) {
	const s = await once(name, () => loadSurface(name));
	const m = new THREE.MeshStandardMaterial({ map: s.diff, normalMap: s.nor, roughnessMap: s.rough, color, roughness: rough, metalness: metal });
	m.normalScale.set(bump, bump);
	m.userData = { metres, turn };
	return m;
}

export const plain = (color, roughness = .7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

/** A picture painted in code. */
export const painting = (w, h, draw, o = {}) => finishTexture(new THREE.CanvasTexture(canvas(w, h, draw)), { srgb: true, repeat: false, anisotropy: 8, ...o });

/** A room: parts, lamps and people, with light that bounces once off everything in it. */
export class Room {
	constructor() {
		this.root = new THREE.Group();
		this.lamps = [];
		this.solids = [];
		this.moving = [];
		this.bounces = [];
	}

	add(g, m, x = 0, y = 0, z = 0, { solid = true, parent = this.root, rot } = {}) {
		if (rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));
		if (m.userData?.metres) { g.translate(x, y, z); g = mapWorld(g, m.userData.metres); g.translate(-x, -y, -z); }
		const o = new THREE.Mesh(g, m);
		o.position.set(x, y, z);
		o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial;
		parent.add(o);
		if (solid && o.castShadow) this.solids.push(o);
		return o;
	}

	box(w, h, d, m, x, y, z, o = {}) { return this.add(new RoundedBoxGeometry(w, h, d, 3, Math.min(o.r ?? .01, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, o); }

	rod(a, b, r, m, o = {}) {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A), mid = A.clone().add(B).multiplyScalar(.5);
		const g = new THREE.CylinderGeometry(r, r, dir.length(), 12);
		g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
		return this.add(g, m, mid.x, mid.y, mid.z, { solid: false, ...o });
	}

	pipe(points, r, m, o = {}) {
		return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.tension ?? .15), points.length * 10, r, 12), m, 0, 0, 0, { solid: false, ...o });
	}

	/** A scanned prop standing on y. `size` is its height in metres when given. */
	async prop(name, x, y, z, { turn = 0, size, tint, rot } = {}) {
		const model = (await once('model ' + name, () => loadModel(name))).clone(true);
		if (rot) model.rotation.set(...rot);
		const g = new THREE.Group();
		g.add(model);
		model.updateMatrixWorld(true);
		const box = new THREE.Box3().setFromObject(model), k = size ? size / (box.max.y - box.min.y) : 1, c = box.getCenter(new THREE.Vector3());
		model.position.sub(new THREE.Vector3(c.x, box.min.y, c.z));
		g.scale.setScalar(k); g.position.set(x, y, z); g.rotation.y = turn;
		model.traverse(o => { if (o.isMesh && tint) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(tint)); } });
		this.root.add(shadowed(g));
		return g;
	}

	/** size: radius of a round lamp, or [x, y, z] half extents of a window. Power is candela-like. */
	lamp(rgb, power, x, y, z, size, { near = .05, map = 1024, bounce = 1 } = {}) {
		const light = new THREE.PointLight(new THREE.Color(...rgb), power, 0, 2);
		light.castShadow = true;
		light.shadow.mapSize.set(map, map); light.shadow.camera.near = near; light.shadow.camera.far = 14;
		light.shadow.bias = -.0006; light.shadow.normalBias = .006;
		this.root.add(light);
		const l = { light, home: new THREE.Vector3(x, y, z), size, power, bounce };
		this.lamps.push(l);
		return l;
	}

	person(p, x, y, z, turn = 0) {
		p.group.position.set(x, y, z); p.group.rotation.y = turn;
		this.root.add(p.group);
		return p;
	}

	/** Follow light from the lamps to the first thing it hits, and remember those points as small lamps. */
	bake(samples, perPass = 2) {
		this.root.updateMatrixWorld(true);
		const ray = new THREE.Raycaster(), sources = this.lamps.filter(l => l.bounce > 0);
		const total = sources.reduce((a, l) => a + l.power * l.bounce, 0), count = samples * perPass;
		for (let i = 0; i < perPass; i++) {
			const s = new THREE.SpotLight(0xffffff, 1, 0, 1.36, 1, 2);
			s.castShadow = true; s.shadow.mapSize.set(512, 512);
			s.shadow.camera.near = .42; s.shadow.camera.far = 14; s.shadow.bias = -.002; s.shadow.normalBias = .02;
			this.root.add(s, s.target);
			this.bounces.push(s);
		}
		this.hits = [];
		for (let i = 0; i < count; i++) {
			let pick = ((i + .5) / count * 7.13 % 1) * total, lamp = sources[0];
			for (const l of sources) { if (pick < l.power * l.bounce) { lamp = l; break; } pick -= l.power * l.bounce; }
			const y = 1 - 2 * halton(i + 1, 2), a = 2 * Math.PI * halton(i + 1, 3), r = Math.sqrt(1 - y * y);
			const dir = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
			ray.set(lamp.home.clone().addScaledVector(dir, .1), dir);
			const hit = ray.intersectObjects(this.solids, false)[0];
			if (!hit) { this.hits.push(null); continue; }
			const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
			if (n.dot(dir) > 0) n.negate();
			const c = hit.object.material.color.clone().multiplyScalar(hit.object.material.map ? .30 : 1).multiply(lamp.light.color);
			// Standing behind the surface and starting its light at the surface keeps a bounce from burning a hot spot.
			this.hits.push({ at: hit.point.clone().addScaledVector(n, -.40), to: hit.point.clone().addScaledVector(n, 1), color: c, power: 4 * total / perPass * 1.35 });
		}
	}

	setTime(t, shot, s, samples) {
		for (const f of this.moving) f(t);
		this.bounces.forEach((light, i) => {
			const h = this.hits[(s * this.bounces.length + i) % this.hits.length];
			light.visible = !!h;
			if (!h) return;
			light.position.copy(h.at); light.target.position.copy(h.to);
			light.color.copy(h.color); light.intensity = h.power * (this.dim ?? 1);
		});
	}
}

/** Raindrops on a dark window, as a normal map. */
export const dropNormals = () => once('drops', () => {
	const w = 1024, height = new Float32Array(w * w);
	let seed = 5; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	for (let i = 0; i < 1100; i++) {
		const big = r() ** 5, R = 3.5 + 14 * big, x = r() * w, y = r() * w, run = big > .25 ? 1 + r() * 5 : 1;
		for (let dy = -R * run; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
			const q = Math.hypot(dx * (dy < 0 ? 1 + .8 * -dy / (R * run) : 1), dy / (dy < 0 ? run : 1)) / R;
			if (q >= 1) continue;
			const k = ((Math.floor(y + dy) + w) % w) * w + ((Math.floor(x + dx) + w) % w);
			height[k] = Math.max(height[k], R * Math.sqrt(1 - q * q));
		}
	}
	return finishTexture(new THREE.CanvasTexture(canvas(w, w, g => {
		const d = g.createImageData(w, w);
		for (let y = 0, o = 0; y < w; y++) for (let x = 0; x < w; x++, o += 4) {
			const at = (a, b) => height[((b + w) % w) * w + ((a + w) % w)];
			const nx = at(x - 1, y) - at(x + 1, y), ny = at(x, y + 1) - at(x, y - 1), l = Math.hypot(nx, ny, 2);
			d.data.set([127.5 + 127.5 * nx / l, 127.5 + 127.5 * ny / l, 127.5 + 255 / l, 255], o);
		}
		g.putImageData(d, 0, 0);
	})), { anisotropy: 8 });
});

/** Wet glass you can see the road through. */
export const wetGlass = () => { const m = new THREE.MeshPhysicalMaterial({ color: 0x101416, roughness: .08, transparent: true, opacity: .22, normalMap: dropNormals(), depthWrite: false }); m.normalScale.set(1.2, 1.2); m.userData = { metres: .7 }; return m; };
export const nightGlass = (tint = 0x05080a) => { const m = new THREE.MeshStandardMaterial({ color: tint, roughness: .12, normalMap: dropNormals() }); m.normalScale.set(.9, .9); m.userData = { metres: .55 }; return m; };
export { fbm2, noise2, rng };
