import * as THREE from 'three';
import { painting, plain } from '../room.js';
import { holdReceiver, listen } from '../moves.js';
import { SKIES } from '../shore.js';
import { mix, rng, smooth } from '../util.js';

/** Things that only Part 2 needs: water that runs out of the receiver, the wet ring, a steel glass, a washed step, a lock, and two skies. */
const V = (...a) => new THREE.Vector3(...a);

// Soft light after the sun has gone behind a cloud, and a weak low sun over the lake for the last shot
SKIES.veiled = { ...SKIES.dawn, power: .9, disc: 0, halo: 1.2, cloud: [.15, .75], fill: [0x98a0b8, 0x54463c, 1.15], exposure: 1.4, bulbs: .2 };
SKIES.weak = { ...SKIES.grey, to: [.80, .56, .30], light: [1, .93, .84], power: 2.8, halo: .5, cloud: [.25, .85], fill: [0x9aaab8, 0x514a40, .85], bulbs: .5 };

// The same morning, a little later: the sun is high enough for a whole shadow to lie on the ground
SKIES.early = { ...SKIES.dawn, to: [.80, .50, -.42], light: [1, .70, .48], power: 4.2, halo: 1.2, fill: [0x8f9cc0, 0x5a473a, .95], exposure: 1.35 };

export const water = (more = {}) => new THREE.MeshPhysicalMaterial({ color: 0xdfeef2, roughness: .03, transparent: true, opacity: .42, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1, depthWrite: false, ...more });

/** listen() with the ear piece on the ear itself: measured on the posed head, that is lower, further back and further out. */
export function low(at, turn, h = 1.54) { const l = listen(at, turn, h); l.handR.at = V(...l.handR.at).add(V(-.034, -.056, -.018).applyAxisAngle(V(0, 1, 0), turn)).toArray(); return l; }
/** The receiver at the ear, with the elbow out to the side, so that the arm does not hide the face. */
export function atEar(at, turn, h = 1.54) { const l = low(at, turn, h); l.handR.elbow = V(-1, -.35, -.12).applyAxisAngle(V(0, 1, 0), turn).toArray(); return l; }

/** The hand with the receiver, from the cradle (k = 0) to the ear (k = 1). `rest` is where the receiver lies. */
export function lift(at, turn, rest, k, h = 1.54) {
	const ear = atEar(at, turn, h).handR, dir0 = V(.10, -.12, 1).normalize(), palm0 = V(0, -1, -.05), low = V(...rest).add(V(0, .056, 0)).addScaledVector(dir0, -.012), high = V(...ear.at);
	const way = (...v) => V(...v).applyAxisAngle(V(0, 1, 0), turn), p = low.clone().lerp(high, k).add(way(-.10, .03, .16).multiplyScalar(4 * k * (1 - k)));
	const through = (a, b, c) => a.clone().multiplyScalar((1 - k) ** 2).addScaledVector(b, 2 * k * (1 - k)).addScaledVector(V(...c), k * k).normalize().toArray();
	return { at: p.toArray(), dir: through(dir0, way(.15, 1.2, .2), ear.dir), palm: through(palm0, way(.5, -.2, -.4), ear.palm), curl: mix(.55, .80, k), elbow: ear.elbow };
}
export { holdReceiver };

/** Skin and cloth of a person as they are posed now, as plain triangles near a point, for finding the surface. */
function posed(actor, near, reach) {
	const B = actor.skeleton.boneMatrices, out = [], m = new THREE.Matrix4(), v = V(), s = V();
	actor.group.updateMatrixWorld(true);
	actor.group.traverse(o => {
		if (!o.isSkinnedMesh || !['skin', 'uniform'].includes(o.name)) return;
		const g = o.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, at = new Float32Array(P.count * 3);
		for (let i = 0; i < P.count; i++) {
			s.set(0, 0, 0); for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w) s.addScaledVector(v.fromBufferAttribute(P, i).applyMatrix4(m.fromArray(B, I.getComponent(i, j) * 16)), w); }
			s.applyMatrix4(actor.group.matrixWorld).toArray(at, i * 3);
		}
		const keep = [], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) if (v.fromArray(at, ix[i] * 3).distanceTo(near) < reach) keep.push(ix[i], ix[i + 1], ix[i + 2]);
		const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(at, 3)); q.setIndex(keep); out.push(new THREE.Mesh(q, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
	});
	return out;
}

/**
 * Water that runs over what the camera sees, fixed to `frame` (an object that moves with the hand).
 * view: { eye, target, fov } of one moment; marks: places in that picture, [0..1 from the left, 0..1 from the top], that the water passes.
 * Gives { set(k, size) }: the drop is k of the way along, with a wet line behind it.
 */
export function runningWater(actor, frame, view, marks, things = [], size = .0034, near = actor.at('wrist.R')) {
	const solid = [...posed(actor, near, .30), ...things], ray = new THREE.Raycaster(), cam = new THREE.PerspectiveCamera(view.fov, 9 / 16, .02, 10), line = new THREE.CatmullRomCurve3(marks.map(([x, y]) => V(x * 2 - 1, 1 - y * 2, 0))), pts = [];
	cam.position.set(...view.eye); cam.lookAt(...view.target); cam.updateMatrixWorld(true); frame.updateWorldMatrix(true, true);
	for (let i = 0; i <= 70; i++) { const p = line.getPoint(i / 70); ray.setFromCamera(new THREE.Vector2(p.x, p.y), cam); const h = ray.intersectObjects(solid, true)[0]; if (h && (!pts.length || h.point.distanceTo(pts.at(-1)) < .035)) pts.push(h.point.clone().addScaledVector(ray.ray.direction, -.0008)); }
	if (pts.length < 6) throw new Error('the water finds no hand');
	const soft = pts.map((p, i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)]; return a.clone().add(b).add(p).multiplyScalar(1 / 3).lerp(p, .5); }).map(p => frame.worldToLocal(p));
	const path = new THREE.CatmullRomCurve3(soft), group = new THREE.Group(), n = 160, tube = new THREE.TubeGeometry(path, n, size * .26, 8), wet = new THREE.Mesh(tube, water({ opacity: .20 })), drop = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), water());
	group.add(wet, drop); group.traverse(m => { m.castShadow = false; m.frustumCulled = false; }); frame.add(group);
	const per = tube.index.count / n;
	return { group, path, set(k, s = 1) { group.visible = k > 0; if (k <= 0) return; k = Math.min(1, k); tube.setDrawRange(0, Math.floor(k * n) * per); drop.position.copy(path.getPointAt(k)); const d = path.getTangentAt(Math.min(.999, k)); drop.quaternion.setFromUnitVectors(V(0, 1, 0), d); drop.scale.set(size * s, size * 1.55 * s, size * s); drop.visible = k < .995; } };
}

/** What a wet earpiece leaves on the desk. set(k): how much water there is. */
export function wetRing() {
	const map = painting(1024, 1024, (c, w) => {
		c.clearRect(0, 0, w, w); const r = rng(14), pool = (x, y, s) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, q = s * (1 + .13 * Math.sin(a * 3 + x) + .07 * Math.sin(a * 7 + y)); c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); };
		c.fillStyle = 'rgba(255,255,255,1)'; c.strokeStyle = '#fff'; c.lineCap = 'round';
		for (let i = 0; i < 240; i++) { const a = i / 240 * 6.283; c.lineWidth = 26 + 16 * Math.sin(a * 2 + 1) + 9 * Math.sin(a * 5); c.beginPath(); c.arc(512, 512, 205, a, a + .06); c.stroke(); }
		pool(700, 650, 74); pool(770, 752, 40); pool(330, 380, 46); for (let i = 0; i < 34; i++) { const a = r() * 6.3, d = 250 + 230 * r(); pool(512 + d * Math.cos(a), 512 + d * Math.sin(a), 5 + 17 * r() ** 2); }
	});
	const bump = map.clone(); const m = new THREE.MeshPhysicalMaterial({ color: 0x120b06, alphaMap: map, bumpMap: bump, bumpScale: 5, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: .85, depthWrite: false });
	const o = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15).rotateX(-Math.PI / 2), m); o.receiveShadow = true; o.renderOrder = 2; return o;
}

/** A steel tumbler of tea, held round its middle. */
export function steelGlass() {
	const g = new THREE.Group(), steel = plain(0xc4c2bc, .24, .9), lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 40), add = (a, m, y = 0) => { const o = new THREE.Mesh(a, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); };
	steel.side = THREE.DoubleSide; add(lathe([[0, -.048], [.029, -.048], [.031, -.044], [.0375, .045], [.0392, .047], [.0385, .048], [.036, .045], [.030, -.040], [0, -.040]]), steel); add(new THREE.CircleGeometry(.0355, 32).rotateX(-Math.PI / 2), plain(0x9a5a2a, .3), .036); return g;
}

/** Water on a washed step: a thin shining sheet, w x d metres. */
export function washed(w, d, seed = 3) {
	const map = painting(512, 512, (c, s) => { c.fillStyle = '#000'; c.fillRect(0, 0, s, s); const r = rng(seed); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { c.beginPath(); c.ellipse(40 + r() * (s - 80), 40 + r() * (s - 80), 40 + 90 * r(), 24 + 46 * r(), (r() - .5) * .5, 0, 7); c.fill(); } });
	const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x14120f, alphaMap: map, roughness: .07, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .62, depthWrite: false })); o.receiveShadow = true; return o;
}

/** Heights of the shore as it is drawn (the ground is a net of triangles, so it differs a little from w.land). */
export function floorOf(w) {
	const land = w.air.children.find(m => m.isMesh && m.geometry.index && m.geometry.attributes.position.count > 1e5), ray = new THREE.Raycaster(), memo = new Map();
	return (x, z) => { const k = `${x.toFixed(3)},${z.toFixed(3)}`; if (!memo.has(k)) { ray.set(V(x, 30, z), V(0, -1, 0)); memo.set(k, land ? ray.intersectObject(land)[0]?.point.y ?? w.land(x, z) : w.land(x, z)); } return memo.get(k); };
}

/** A soft light near a face, as from a pale wall or the sky. */
export function soft(w, at, power = 1, color = [1, .93, .86]) { const l = new THREE.PointLight(new THREE.Color(...color), power, 7, 2); l.position.set(...at); w.stage.add(l); w.props.push(l); return l; }

/** The rice in dinner() lies a little inside its mound, so few grains show: let the mound sink. And never cull the grains: their bounds are measured while none of them is in the picture. */
export function grains(plate) { const m = plate.children.find(o => o.geometry?.type === 'SphereGeometry' && o.geometry.boundingSphere !== undefined && !o.isInstancedMesh && o.position.x < 0); if (m) m.scale.set(.90, .72, .90); plate.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; }); }

/** The roofs are drawn from outside only, so an open door shows the sky: put a dark ceiling in every house. */
export function ceilings(w) { if (w.ceiled) return; w.ceiled = true; for (const h of w.houses) { const o = new THREE.Mesh(new THREE.BoxGeometry(4.7, .05, 3.9), plain(0x241c15, .95)); o.position.set(0, 2.80, 0); h.group.add(o); } }

/** A mouth that talks between a and b seconds. */
export const talk = (t, a, b) => (t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1)));
export { smooth };
