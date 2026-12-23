import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvas, fbm2, finishTexture, loadSurface, noise2, rng, wet } from './util.js';
import { busState } from './story.js';

const HALF = 1.24, LENGTH = 9.8, WAIST = 1.42, TOP = 2.98;
export const LAMP = { x: 0.90, y: 0.90, z: 0.07 };

const std = p => new THREE.MeshStandardMaterial(p);

function rect(s, x0, y0, x1, y1, r) {
	s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r);
	s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
	s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r);
	s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
	return s;
}
const hole = (x0, y0, x1, y1, r = 0.06) => rect(new THREE.Path(), x0, y0, x1, y1, r);

/** Sheet metal: a flat outline with holes, thickness and rolled edges. */
function panel(shape, holes, thick = 0.03, bevel = 0.012) {
	shape.holes.push(...holes);
	const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
	return toCreasedNormals(g, 0.6);
}

/** Old paint: sun-faded, streaked, with road dirt thrown up from below. y runs 0.4 to 3.2 m. */
function paintTexture(base) {
	const r = rng(44);
	return finishTexture(new THREE.CanvasTexture(canvas(1024, 1024, (g, w, h) => {
		g.fillStyle = base; g.fillRect(0, 0, w, h);
		const d = g.getImageData(0, 0, w, h);
		for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
			const m = 0.72 + 0.5 * fbm2(x * 0.011, y * 0.011, 5) + 0.10 * (noise2(x * .2, y * .02) - .5);
			for (let c = 0; c < 3; c++) d.data[o + c] *= m;
			if (fbm2(x * 0.03 + 50, y * 0.03, 4) > 0.71) { d.data[o] = 66; d.data[o + 1] = 40; d.data[o + 2] = 27; }
		}
		g.putImageData(d, 0, 0);
		for (let i = 0; i < 140; i++) {
			const x = r() * w, y = r() * h, l = 60 + r() * 300, a = 0.04 + r() * .14;
			const f = g.createLinearGradient(0, y, 0, y + l);
			f.addColorStop(0, `rgba(25,18,14,${a})`); f.addColorStop(1, 'rgba(25,18,14,0)');
			g.fillStyle = f; g.fillRect(x, y, 2 + r() * 9, l);
		}
		const f = g.createLinearGradient(0, h, 0, h * 0.62);
		f.addColorStop(0, 'rgba(62,48,34,.95)'); f.addColorStop(1, 'rgba(62,48,34,0)');
		g.fillStyle = f; g.fillRect(0, 0, w, h);
	})), { srgb: true });
}

/** UVs from position so one dirt map wraps the whole body. */
function bodyUv(g) {
	const p = g.attributes.position, uv = new Float32Array(p.count * 2);
	for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i)) / 2.8; uv[i * 2 + 1] = (p.getY(i) - 0.4) / 2.8; }
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	return g;
}

function sign(w, h, back, draw) {
	return finishTexture(new THREE.CanvasTexture(canvas(w, h, g => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g); })), { srgb: true, repeat: false });
}

/** Halogen low beam: a bright flat core, a wide soft spill and a dim top half. */
function beamTexture() {
	return finishTexture(new THREE.CanvasTexture(canvas(512, 512, (g, w, h) => {
		const d = g.createImageData(w, h);
		for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
			const a = (x / w - .5) * 2, b = (y / h - .5) * 2;          // b > 0 is below the axis
			const core = Math.exp(-(((a) / .20) ** 2) - (((b - .05) / .085) ** 2));
			const spread = Math.exp(-((a / .52) ** 2) - (((b - .13) / .20) ** 2));
			const spill = Math.exp(-((a / .72) ** 2) - ((b / .62) ** 2)) * (b < 0 ? .10 : .16);
			const flutes = 1 + .10 * Math.sin(a * 46) * Math.exp(-Math.abs(b) * 3) + .10 * (noise2(x * .05, y * .08) - .5);
			const rim = Math.min(1, Math.max(0, (1 - Math.hypot(a, b)) * 5));
			// Low beam: a soft cut just above the axis keeps the light off anything taller.
			const cut = b < 0 ? .07 + .93 * Math.exp(-((b / .055) ** 2)) : 1;
			const v = 255 * Math.min(1, (core * .8 + spread * .36 + spill) * cut * flutes * rim);
			d.data.set([v, v, v, 255], o);
		}
		g.putImageData(d, 0, 0);
	})), { repeat: false });
}

/** Bus 4417. Origin at the foot of the front bumper, front facing +z. */
export async function buildBus() {
	const scan = await loadSurface('green_metal_rust');
	const root = new THREE.Group(), body = new THREE.Group();
	root.add(body);
	const paint = (base) => {
		const m = wet(std({ map: paintTexture(base), normalMap: scan.nor, roughnessMap: scan.rough, roughness: 1 }), { dark: 0.8, gloss: 0.55 });
		m.normalScale.set(.5, .5);
		return m;
	};
	const red = paint('#97231a'), cream = paint('#b9a878');
	const black = wet(std({ color: 0x15130f, roughness: .7 }), { dark: 1, gloss: .7 });
	const steel = wet(std({ color: 0x8d8b86, roughness: .55, normalMap: scan.nor }), { dark: .7, gloss: .6 });
	steel.metalness = .8;
	const rubber = std({ color: 0x0c0c0c, roughness: .55 });
	const add = (g, m, x = 0, y = 0, z = 0, parent = body) => {
		const o = new THREE.Mesh(g, m);
		o.position.set(x, y, z);
		parent.add(o);
		return o;
	};
	const box = (w, h, d, r = .015) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
	const rod = (a, b, r, m, parent = body) => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A);
		const o = add(new THREE.CylinderGeometry(r, r, dir.length(), 10), m, ...A.clone().add(B).multiplyScalar(.5), parent);
		o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
		return o;
	};

	// --- front, lower half: grille, lamps, number plate
	const low = rect(new THREE.Shape(), -HALF, .52, HALF, WAIST, .05);
	const lampHole = s => { const p = new THREE.Path(); p.absarc(s * LAMP.x, LAMP.y, .115, 0, Math.PI * 2, true); return p; };
	add(bodyUv(panel(low, [hole(-.56, .74, .56, 1.10, .05), lampHole(1), lampHole(-1)], .04, .02)), red);
	add(box(1.2, .44, .04), black, 0, .92, -.06);
	for (let i = 0; i < 9; i++) add(box(1.10, .014, .03, .006), steel, 0, .755 + i * .041, .02);
	for (const x of [-.28, 0, .28]) add(box(.02, .36, .03, .006), steel, x, .92, .03);
	add(bodyUv(box(2.50, .07, .03, .012)), cream, 0, WAIST - .03, .052);
	add(box(2.56, .20, .10, .035), steel, 0, .50, .14);
	for (const x of [-.75, .75]) add(box(.09, .32, .07, .02), steel, x, .52, .19);
	const plate = sign(512, 128, '#c49a24', g => { g.fillStyle = '#12100c'; g.font = '700 92px "DejaVu Sans"'; g.fillText('MHQ 4417', 256, 70, 480); });
	add(new THREE.PlaneGeometry(.52, .13), wet(std({ map: plate, roughness: .6 }), { dark: .7 }), 0, .50, .196);

	// --- front, upper half: split windscreen, route board, leaning back slightly
	const upper = new THREE.Group();
	upper.position.y = WAIST; upper.rotation.x = -.065;
	body.add(upper);
	const topShape = new THREE.Shape(), T = TOP - WAIST;
	topShape.moveTo(-HALF, 0); topShape.lineTo(HALF, 0); topShape.lineTo(HALF, T - .24);
	topShape.quadraticCurveTo(HALF, T - .02, HALF - .30, T); topShape.quadraticCurveTo(0, T + .07, -HALF + .30, T);
	topShape.quadraticCurveTo(-HALF, T - .02, -HALF, T - .24); topShape.lineTo(-HALF, 0);
	add(bodyUv(panel(topShape, [hole(-1.13, .10, -.035, .98, .10), hole(.035, .10, 1.13, .98, .10), hole(-.72, 1.13, .72, 1.42, .03)], .04, .02)), red, 0, 0, 0, upper);
	for (const s of [-1, 1]) {
		const seal = new THREE.Shape(rect(new THREE.Path(), -.565, -.455, .565, .455, .11).getPoints(8));
		seal.holes.push(hole(-.525, -.415, .525, .415, .09));
		add(new THREE.ExtrudeGeometry(seal, { depth: .02, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), rubber, s * .582, .54, .045, upper);
	}
	const glass = new THREE.MeshPhysicalMaterial({ color: 0x0a0d0c, roughness: .05, metalness: 0, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
	add(new THREE.PlaneGeometry(2.2, .9), glass, 0, .54, .03, upper);
	const board = sign(1440, 290, '#e9cf8c', g => {
		g.fillStyle = '#1a120b';
		g.font = '700 170px FreeSans'; g.fillText('घाटमळी', 380, 150);
		g.font = '700 118px "DejaVu Sans"'; g.fillText('GHATMALI', 1010, 155, 720);
		const f = g.createLinearGradient(0, 0, 1440, 0);
		f.addColorStop(0, 'rgba(40,20,5,.75)'); f.addColorStop(.3, 'rgba(40,20,5,.12)'); f.addColorStop(.7, 'rgba(40,20,5,.05)'); f.addColorStop(1, 'rgba(40,20,5,.65)');
		g.fillStyle = f; g.fillRect(0, 0, 1440, 290);
	});
	const boardLight = new THREE.MeshBasicMaterial({ map: board, color: new THREE.Color(1, .72, .38).multiplyScalar(2.4) });
	add(new THREE.PlaneGeometry(1.46, .31), boardLight, 0, 1.275, .005, upper);
	const wipers = [-1, 1].map(s => {
		const w = new THREE.Group();
		w.position.set(s * .62, .10, .075);
		rod([0, 0, 0], [0, .50, .012], .007, black, w);
		add(box(.016, .56, .016, .004), rubber, .0, .56, .0, w);
		upper.add(w);
		return w;
	});
	for (const [x, c] of [[-1.02, 0xff8a1e], [1.02, 0xff8a1e]]) {
		add(box(.10, .05, .05, .02), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(5) }), x, 1.40, .07, upper);
	}

	// --- sides, roof, back
	const windows = [];
	for (let i = 0; i < 7; i++) windows.push([1.75 + i * 1.12, 1.62, 2.72 + i * 1.12, 2.36]);
	for (const s of [-1, 1]) {
		const shape = rect(new THREE.Shape(), .03, .52, LENGTH, 2.80, .05);
		const holes = windows.map(w => hole(...w, .05));
		holes.push(hole(.34, s > 0 ? .62 : 1.55, 1.10, 2.36, .05));
		const g = panel(shape, holes, .03, .008);
		g.rotateY(Math.PI / 2);                    // shape x runs back along the bus
		g.translate(s * HALF - (s > 0 ? .03 : 0), 0, 0);
		add(bodyUv(g), red);
		for (const y of [WAIST - .03, .95]) add(bodyUv(box(.02, .05, LENGTH - .1, .008)), cream, s * (HALF + .012), y, -LENGTH / 2);
		for (const w of windows) for (const k of [.33, .66]) rod([s * HALF, w[1] + k * .74, -w[0]], [s * HALF, w[1] + k * .74, -w[2]], .008, steel);
		// mirrors on long arms
		rod([s * (HALF - .02), 2.30, .02], [s * (HALF + .26), 2.24, .20], .010, black);
		rod([s * (HALF - .02), 1.72, .02], [s * (HALF + .26), 1.86, .20], .010, black);
		add(box(.17, .34, .04, .03), black, s * (HALF + .27), 2.05, .20);
	}
	const roof = new THREE.Shape();
	roof.moveTo(-HALF, 0); roof.quadraticCurveTo(-HALF, .20, -HALF + .32, .23); roof.quadraticCurveTo(0, .32, HALF - .32, .23); roof.quadraticCurveTo(HALF, .20, HALF, 0); roof.closePath();
	add(bodyUv(new THREE.ExtrudeGeometry(roof, { depth: LENGTH - .12, bevelEnabled: false, curveSegments: 14 })), red, 0, 2.76, -LENGTH + .02);
	add(bodyUv(box(HALF * 2, 2.3, .05, .02)), red, 0, 1.68, -LENGTH);
	add(box(HALF * 2 - .1, .06, LENGTH - .2), black, 0, .60, -LENGTH / 2);

	// --- roof carrier with tarpaulin-covered luggage
	for (const s of [-1, 1]) rod([s * .92, 3.22, -1.2], [s * .92, 3.22, -8.8], .016, steel);
	for (let z = -1.2; z > -9; z -= 1.08) {
		rod([-.92, 3.22, z], [.92, 3.22, z], .012, steel);
		for (const s of [-1, 1]) rod([s * .92, 2.98, z], [s * .92, 3.24, z], .012, steel);
	}
	const tarp = new THREE.SphereGeometry(1, 48, 24), tp = tarp.attributes.position;
	for (let i = 0; i < tp.count; i++) {
		const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), n = .82 + .4 * fbm2(x * 3 + 9, z * 3 + y * 2, 4);
		tp.setXYZ(i, Math.sign(x) * Math.abs(x) ** .6 * .82 * n, Math.max(0, y) ** .7 * .50 * n, z * 1.7 * n);
	}
	tarp.computeVertexNormals();
	add(tarp, wet(std({ color: 0x4a4a38, roughness: .8 }), { dark: .6, gloss: .6 }), .05, 3.18, -3.5);

	// --- wheels
	const tyre = new THREE.LatheGeometry([[.27, -.13], [.42, -.14], [.48, -.11], [.50, -.05], [.50, .05], [.48, .11], [.42, .14], [.27, .13]].map(p => new THREE.Vector2(...p)), 40);
	tyre.rotateZ(Math.PI / 2);
	const wheels = [];
	for (const z of [-1.75, -7.2]) for (const s of [-1, 1]) {
		const w = new THREE.Group();
		w.position.set(s * 1.06, .50, z);
		w.add(new THREE.Mesh(tyre, rubber));
		const hub = new THREE.Mesh(new THREE.CylinderGeometry(.27, .24, .18, 24).rotateZ(Math.PI / 2), steel);
		w.add(hub);
		root.add(w); wheels.push(w);
		add(box(.40, .07, 1.25, .03), black, s * 1.05, 1.10, z);
	}

	// --- inside: tungsten bulbs, seats, driver. Lit by a simple bake from the bulbs.
	const bulbs = [-1.5, -3.6, -5.7, -7.8].map(z => new THREE.Vector3(0, 2.72, z));
	const inside = new THREE.Group();
	body.add(inside);
	const lit = (g, colour, x, y, z) => {
		g = g.index ? g.toNonIndexed() : g;
		g.translate(x, y, z);
		const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
		const base = new THREE.Color(colour), P = new THREE.Vector3(), N = new THREE.Vector3();
		for (let i = 0; i < p.count; i++) {
			P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i);
			let e = .035;
			for (const b of bulbs) { const to = b.clone().sub(P), d2 = to.lengthSq(); e += .55 * Math.max(0, to.normalize().dot(N)) / (d2 + .25); }
			c.set([base.r * e, base.g * e * .66, base.b * e * .34], i * 3);
		}
		g.setAttribute('color', new THREE.BufferAttribute(c, 3));
		const m = new THREE.Mesh(g, insideMaterial);
		inside.add(m);
	};
	const insideMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
	lit(new THREE.PlaneGeometry(2.4, 9.4, 16, 60).rotateX(Math.PI / 2), 0xb9b093, 0, 2.80, -4.9);
	lit(new THREE.PlaneGeometry(2.4, 9.4, 16, 60).rotateX(-Math.PI / 2), 0x4a4038, 0, .66, -4.9);
	lit(new THREE.PlaneGeometry(2.4, 2.2, 16, 16), 0x9fae96, 0, 1.75, -9.7);
	for (const s of [-1, 1]) lit(new THREE.PlaneGeometry(9.3, .92, 60, 6).rotateY(-s * Math.PI / 2), 0x8fa394, s * 1.19, 1.12, -4.95);
	for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
		if (i === 0 && s < 0) continue;
		const z = -2.2 - i * .82;
		lit(box(.92, .62, .10, .05), 0x3f5d55, s * .68, 1.34, z);
		lit(box(.92, .12, .44, .05), 0x3f5d55, s * .68, 1.05, z + .24);
		lit(new THREE.CylinderGeometry(.014, .014, .90, 8).rotateZ(Math.PI / 2), 0xc8c4b8, s * .68, 1.70, z);
	}
	for (const s of [-1, 1]) lit(new THREE.CylinderGeometry(.016, .016, 7.8, 8).rotateX(Math.PI / 2), 0xd0ccc0, s * .32, 2.52, -5);
	const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .62, .27).multiplyScalar(16) });
	for (const b of bulbs) {
		const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), bulbMat);
		m.position.copy(b);
		inside.add(m);
	}
	// The driver sits on the right, which is -x.
	const cloth = 0x8c7f5e, skin = 0x5d3b28, dx = -.60, dz = -.95;
	const torso = new THREE.CapsuleGeometry(.185, .36, 8, 20); torso.scale(1.15, 1, .72);
	lit(torso, cloth, dx, 1.48, dz);
	const skull = new THREE.SphereGeometry(.105, 24, 18); skull.scale(.88, 1.18, 1);
	lit(skull, skin, dx, 1.94, dz + .03);
	lit(new THREE.CylinderGeometry(.045, .055, .12, 12), skin, dx, 1.80, dz + .01);
	const cap = new THREE.CylinderGeometry(.075, .105, .085, 24); cap.scale(.9, 1, 1.12);
	lit(cap, 0xd8d2c2, dx, 2.045, dz + .02);
	for (const s of [-1, 1]) {
		const arm = new THREE.CapsuleGeometry(.045, .42, 6, 10); arm.rotateX(1.25); arm.rotateY(-s * .12);
		lit(arm, cloth, dx + s * .21, 1.50, dz + .24);
	}
	const steer = new THREE.TorusGeometry(.24, .014, 10, 40); steer.rotateX(-.95);
	lit(steer, 0x2a2622, dx, 1.42, dz + .52);
	lit(box(2.3, .12, .34, .04), 0x33302b, 0, 1.40, -.28);

	// Its own lamps point away from it, so the bus neither casts nor catches their shadows.

	// --- headlights
	const lamps = [], beam = beamTexture(), lenses = [];
	const lensTex = finishTexture(new THREE.CanvasTexture(canvas(256, 256, (g, w) => {
		const f = g.createRadialGradient(w / 2, w * .54, 4, w / 2, w / 2, w * .5);
		f.addColorStop(0, '#fff'); f.addColorStop(.22, '#f6f0e4'); f.addColorStop(.55, '#a89c86'); f.addColorStop(1, '#3a342b');
		g.fillStyle = f; g.fillRect(0, 0, w, w);
		g.fillStyle = 'rgba(0,0,0,.28)';
		for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, w);
	})), { srgb: true, repeat: false });
	for (const s of [-1, 1]) {
		const bezel = new THREE.TorusGeometry(.118, .018, 12, 40);
		add(bezel, steel, s * LAMP.x, LAMP.y, LAMP.z - .005);
		const lens = add(new THREE.CircleGeometry(.112, 40), new THREE.MeshBasicMaterial({ map: lensTex, color: new THREE.Color(1, .80, .52).multiplyScalar(150) }), s * LAMP.x, LAMP.y, LAMP.z - .012);
		lenses.push(lens);
		add(box(.13, .06, .03, .015), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .16, .02) }), s * LAMP.x, .705, .06);

		const l = new THREE.SpotLight(new THREE.Color(1, .80, .53), 5200, 0, .66, .15, 2);
		l.map = beam;
		l.castShadow = true;
		l.shadow.mapSize.set(2048, 2048);
		l.shadow.camera.near = .3; l.shadow.camera.far = 120;
		l.shadow.autoUpdate = false;
		l.shadow.bias = -0.00002; l.shadow.normalBias = .012;
		body.add(l, l.target);
		l.userData.home = new THREE.Vector3(s * LAMP.x, LAMP.y, LAMP.z + .06);
		l.target.position.set(s * (LAMP.x + .1), LAMP.y - .20, 10);
		lamps.push(l);
	}
	// Light the fog throws back at the front of the bus.
	const bounce = new THREE.PointLight(new THREE.Color(1, .82, .60), 26, 9, 2);
	bounce.position.set(0, 1.15, 3.0);
	root.add(bounce);

	/** jitter: one small offset per lamp, or null to leave that lamp where its shadow map was drawn. */
	function update(t, jitter) {
		const s = busState(t);
		root.position.set(s.x, 0, s.z);
		root.rotation.y = s.heading;
		body.position.y = s.lift;
		body.rotation.set(s.pitch, 0, s.roll);
		for (const w of wheels) w.rotation.x = s.z / .5;
		const swing = Math.sin(t * 3.4);
		wipers.forEach(w => { w.rotation.z = .62 * swing + .12; });
		lamps.forEach((l, i) => { if (jitter[i]) l.position.copy(l.userData.home).add(jitter[i]); });
		// One bulb is failing.
		const f = noise2(t * 17, 77) > .72 ? .35 : 1;
		bulbMat.color.setRGB(9 * f, 5.4 * f, 2.3 * f);
		insideMaterial.color.setScalar(2.0 * (.75 + .25 * f));
		root.updateMatrixWorld(true);
	}
	return { root, lamps, lenses, bounce, update };
}
