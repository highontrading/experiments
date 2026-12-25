import * as THREE from 'three';
import { mix, noise2, smooth } from '../util.js';

// Part 8, shots 15 and 16: a child held above the water. Everything hangs on one place, the child's waist: her body, the hands that hold her and her dress are all worked out from it.
const V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0);

/** Where the child is held. waist: a point in the world; turn: which way she faces. on(side, front, up) gives a point on her: metres to her left, forward, and up from the waist. */
export function hold(waist, turn) {
	const left = V(1, 0, 0).applyAxisAngle(UP, turn), front = V(0, 0, 1).applyAxisAngle(UP, turn);
	return { waist, turn, left, front, on: (x, z, y = 0) => waist.clone().addScaledVector(left, x).addScaledVector(front, z).add(V(0, y, 0)), way: (x, y, z) => V(0, y, 0).addScaledVector(left, x).addScaledVector(front, z).normalize().toArray() };
}

/** The child at that place: upright, knees bent, feet hanging. hands: [left, right] as the rig wants them. */
export function carried(h, { look, hands, face = {}, head } = {}) {
	const foot = s => h.on(s * .038, .205, -.345).toArray();
	return { at: h.on(0, -.01, -.61).toArray(), turn: h.turn, hips: h.on(0, 0, -.093).toArray(), feet: [foot(1), foot(-1)], footPitch: .55, knees: h.way(0, .1, 1), look, head, handL: hands[0], handR: hands[1], face };
}

/** Shoulders lifted as far as they go: the arms reach higher. */
export const RAISED = { 'clavicle.L': [.80, .60, 0], 'clavicle.R': [-.80, .60, 0], 'shoulder01.L': [.85, .50, 0], 'shoulder01.R': [-.85, .50, 0] };

/** The lower half of her frock. The scanned one is short and tears when she sits; this one goes from her waist over her knees to the middle of her shins, falls in still folds and is closed below. */
export function longSkirt(actor) {
	const mesh = n => actor.group.children.find(c => c.name === n), own = mesh('uniform'), skin = mesh('skin'), N = 30, M = 96, g = new THREE.BufferGeometry(), count = (N + 1) * (M + 1);
	const pos = new Float32Array(count * 3), rest = new Float32Array(count * 3), index = [];
	for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const k = i * (M + 1) + j, a = j / M * Math.PI * 2; rest.set([.1 * Math.sin(a), .60 - .46 * i / N, .1 * Math.cos(a)], k * 3); if (i < N && j < M) index.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); }
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2).fill(.5), 2)); g.setIndex(index);
	const cloth = new THREE.Mesh(g, own.material), lidShape = new THREE.BufferGeometry(), lidAt = new Float32Array((M + 2) * 3), lidIndex = []; for (let j = 0; j < M; j++) lidIndex.push(0, j + 1, j + 2);
	lidShape.setAttribute('position', new THREE.BufferAttribute(lidAt, 3)); lidShape.setIndex(lidIndex);
	const lid = new THREE.Mesh(lidShape, new THREE.MeshStandardMaterial({ color: 0x3a2a10, roughness: 1, side: THREE.DoubleSide })), group = new THREE.Group(); group.add(cloth, lid);
	for (const m of [cloth, lid]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
	// what the long skirt covers would come through it
	const cut = (m, gone) => { const u = m.geometry.userData; u.whole ??= m.geometry.index; const r = m.geometry.attributes.rest ?? m.geometry.attributes.position, a = u.whole.array, keep = []; for (let i = 0; i < a.length; i += 3) if (![0, 1, 2].every(q => gone(r.getX(a[i + q]), r.getY(a[i + q])))) keep.push(a[i], a[i + 1], a[i + 2]); return new THREE.BufferAttribute(new Uint32Array(keep), 1); };
	const short = cut(own, (x, y) => y < .545), bare = cut(skin, (x, y) => y > .225 && y < .42 && Math.abs(x) < .17);
	return { group, set(on = true) {
		group.visible = on; own.geometry.setIndex(on ? short : own.geometry.userData.whole); skin.geometry.setIndex(on ? bare : skin.geometry.userData.whole); if (!on) return;
		const two = b => actor.at(b + '.L').add(actor.at(b + '.R')).multiplyScalar(.5), waist = actor.at('spine03'), hip = two('upperleg01'), knee = two('lowerleg01'), ankle = two('foot');
		const X = actor.at('upperleg01.L').sub(actor.at('upperleg01.R')).normalize(), wide = actor.at('lowerleg01.L').distanceTo(actor.at('lowerleg01.R')) / 2;
		const line = new THREE.CatmullRomCurve3([waist, hip, hip.clone().lerp(knee, .55), knee, knee.clone().lerp(ankle, .35), knee.clone().lerp(ankle, .68)], false, 'centripetal'), P = V(), T = V(), F = V(), v = V();
		for (let i = 0; i <= N; i++) {
			const s = i / N, u = s; line.getPointAt(u, P); line.getTangentAt(Math.min(.999, Math.max(.001, u)), T); F.crossVectors(T, X).normalize();
			const tuck = .022 * (1 - smooth(0, .07, s)), seat = Math.exp(-(((s - .22) / .16) ** 2)), low = smooth(.45, 1, s), a = mix(mix(.094, .122, smooth(0, .25, s)), wide + .068, smooth(.3, .75, s)) + .012 * low, front = mix(mix(.094, .078, smooth(0, .25, s)), .062, smooth(.3, .6, s)) + .010 * low, back = mix(.050, .078, smooth(0, .3, s)) + .030 * seat + .012 * low;
			for (let j = 0; j <= M; j++) {
				const q = (j % M) / M * Math.PI * 2, c = Math.cos(q), n = Math.sin(q), fold = (.0008 + .0062 * smooth(.45, 1, s)) * (1 - .55 * n * n) * (Math.sin(q * 7 + 1.3 * Math.sin(q * 2 + s)) + .35 * Math.sin(q * 11 + 2 * s + .7)) - tuck, k = i * (M + 1) + j;
				v.copy(P).addScaledVector(X, n * (a + fold)).addScaledVector(F, c * ((c > 0 ? front : back) + fold)); if (i > N - 2) v.addScaledVector(T, .006 * noise2(q * 2, 3)); pos.set([v.x, v.y, v.z], k * 3);
				if (i === N - 3) lidAt.set([v.x, v.y, v.z], (j + 1) * 3);
			}
			if (i === N - 3) lidAt.set([P.x, P.y, P.z], 0);
		}
		// the skirt stands in the stage's own space, as the actors do
		if (group.parent) { const back = group.parent.matrixWorld.clone().invert(); g.applyMatrix4(back); lidShape.applyMatrix4(back); }
		g.attributes.position.needsUpdate = lidShape.attributes.position.needsUpdate = true; g.computeVertexNormals(); lidShape.computeVertexNormals();
	} };
}
