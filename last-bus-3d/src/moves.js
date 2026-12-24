import * as THREE from 'three';
import { clamp, mix, smooth } from './util.js';

/**
 * Things that people do in many parts, tried and looking right. Each gives (part of) what a `cast` function returns; add to it with { ...sit(..), look, face }.
 * The person's own directions: x to their left, y up, z the way they face.
 */
const V = (...a) => new THREE.Vector3(...a), arr = v => (v.isVector3 ? v : V(...v));
/** From the person's own directions to the world. */
export const own = (at, turn) => (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).add(arr(at));
const way = turn => (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).toArray();
export const between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/**
 * Walk along points: const go = stroll([[x, z], ..], { speed: 1.1, ground: w.stand }) and then go(t) gives { at, turn, walk, stride }. It starts and stops softly and stands still at the end.
 * from: second at which they start; run: true with speed about 3; ground: (x, z) => height or point (w.stand on the shore, y => 12 on the dam).
 */
export function stroll(points, { speed = 1.1, from = 0, ground = () => 0, run = false, face } = {}) {
	const curve = points.length > 2 ? new THREE.CatmullRomCurve3(points.map(p => V(p[0], 0, p[1])), false, 'centripetal') : new THREE.LineCurve3(V(points[0][0], 0, points[0][1]), V(points[1][0], 0, points[1][1])), L = curve.getLength();
	return t => {
		const k = Math.max(0, t - from), soft = .5, s = Math.min(L, speed * (k < soft ? k * k / 2 / soft : k - soft / 2)), end = clamp((L - s) / .45), going = clamp(k / soft) * end;
		const p = curve.getPointAt(clamp(s / L)), d = curve.getTangentAt(clamp(s / L, .001, .999)), y = ground(p.x, p.z), turn = Math.atan2(d.x, d.z);
		return { at: [p.x, y?.isVector3 ? y.y : y, p.z], turn: face !== undefined ? mix(face, turn, end) : turn, walk: s, stride: Math.max(.02, going), run };
	};
}

/** Sit on something `height` high. at is the point on the floor under the seat. */
export function sit(at, turn = 0, height = .46, { knees = .38, apart = .10 } = {}) {
	const p = own(at, turn); return { at: arr(at).toArray(), turn, hips: p(0, height + .04, 0).toArray(), feet: [p(apart, 0, knees).toArray(), p(-apart, 0, knees).toArray()] };
}

/** Squat, as children do over their marbles; k = 0 stands, 1 is all the way down. h: height of the person. */
export function squat(at, turn = 0, k = 1, h = 1.2) { const p = own(at, turn); return { at: arr(at).toArray(), turn, crouch: .33 * h * k, lean: [.55 * k, 0, 0], feet: [p(.10, 0, .03).toArray(), p(-.10, 0, -.02).toArray()], knees: way(turn)(0, .2, 1) }; }

/** The receiver of the telephone at the right ear. h: height of the person; up: how much lower they are than standing (for sitting use the seat: sitting Meera is -.355). Hold it with holdReceiver. */
export function listen(at, turn = 0, h = 1.54, up = 0, k = 1) {
	const p = own(at, turn), d = way(turn); return { handR: { at: p(-.128, .885 * h + up + .006, .050).toArray(), dir: d(.12, -.15, -1), palm: d(1, 0, .05), curl: .80, elbow: d(-.55, -1, .35), k } };
}
export function holdReceiver(actor, world) {
	const h = world.phone.hand; actor.hold('R', h, { at: [.012, 0, .056] }); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0))); return h;
}

/** A brass lamp on the open right hand, in front of the chest. */
export function lampHand(at, turn = 0, h = 1.5, up = 0) { const p = own(at, turn), d = way(turn); return { handR: { at: p(-.05, .72 * h + up, .27).toArray(), dir: d(.55, 0, .75), palm: [0, 1, 0], curl: .42, elbow: d(-.5, -1, 0) } }; }
export function holdLamp(actor, lamp) { return actor.hold('R', lamp, { at: [-.01, 0, .012], rot: [Math.PI / 2, 0, 0] }); }

/** A torch in the right hand, pointed at a point. The light: L = torchLight(w), then in tick L.follow(T, point). */
export function torchHand(at, turn, to, h = 1.54, up = 0) { const p = own(at, turn), d = way(turn), from = p(-.20, .62 * h + up, .30); return { handR: { at: from.toArray(), dir: arr(to).clone().sub(from).normalize().toArray(), palm: d(1, -.25, 0), curl: 1.05, elbow: d(-.4, -1, -.3) } }; }
export function holdTorch(actor, torch) { return actor.hold('R', torch, { at: [.01, 0, .030] }); }

/**
 * Row the boat, facing its stern, at `phase` (2 pi is one stroke; t * 2.6 is steady). Call world.boat.place(x, z, turn, t) first, in the same function. k: 0 rests on the oars.
 * h: the height of the seat in the boat.
 */
export function row(world, phase, k = 1) {
	const b = world.boat, turn = b.rotation.y - Math.PI / 2, d = way(turn); b.row(phase, k); b.updateMatrixWorld(true);
	const hand = s => ({ at: b.grip(s).add(V(0, -.008, 0)).add(V(...d(0, 0, -.012))).toArray(), dir: d(0, -.15, 1), palm: [0, -1, 0], curl: 1.1, elbow: d(s * .6, -1, -.4) });
	return { at: b.spot(.15, -.05, 0).toArray(), turn, hips: b.spot(.17, .26, 0).toArray(), feet: [b.spot(-.36, -.05, .13).toArray(), b.spot(-.36, -.05, -.13).toArray()], lean: [.24 + .24 * k * Math.cos(phase), 0, 0], handL: hand(1), handR: hand(-1) };
}

/**
 * Combed hair that catches the light like hair. The strands come with the smooth normal of the scalp, which makes them shine together like a polished ball.
 * Here each strand is turned about its own length, as a round hair would be, and neighbours that run to the nape together turn together, as locks do. The back of the head gets a little more hair (body, metres).
 * Call it once in a shot's enter: combed(a.meera).
 */
export function combed(person, { each = .45, lock = .5, body = .011, shine = .22, points = 22 } = {}) {
	const mesh = person.group.getObjectByName('hair'), g = mesh.geometry; if (g.userData.combed) return; g.userData.combed = true;
	Object.assign(mesh.material, { defines: { ...mesh.material.defines, STANDARD: '', PHYSICAL: '' }, specularIntensity: shine, needsUpdate: true });
	const p = g.attributes.position.array, n = g.attributes.normal.array, strands = p.length / 3 / points, V3 = () => new THREE.Vector3();
	const middle = V3(), nape = V3(), v = V3();
	for (let s = 0; s < strands; s += 7) { middle.add(v.fromArray(p, s * points * 3)); nape.add(v.fromArray(p, (s * points + points - 1) * 3)); }
	const count = Math.ceil(strands / 7); middle.divideScalar(count); nape.divideScalar(count);
	const axis = nape.sub(middle).normalize(), x = V3().set(1, 0, 0).addScaledVector(axis, -axis.x).normalize(), y = V3().crossVectors(axis, x), along = V3(), side = V3(), m = V3(), rest = p.slice();
	const waves = [[23, .4, .9], [41, 2.1, .7], [67, 4.4, .5], [103, 1.3, .35]];
	for (let s = 0; s < strands; s++) {
		const own = Math.sin(s * 12.9898) * 43758.5453, turn = (own - Math.floor(own)) * 2 - 1;
		for (let k = 0; k < points; k++) {
			const i = (s * points + k) * 3, a = Math.min(points - 2, (k & ~1) + 2), b = Math.max(0, (k & ~1) - 2);
			along.fromArray(rest, (s * points + a) * 3).sub(v.fromArray(rest, (s * points + b) * 3)).normalize();
			v.fromArray(rest, i).sub(middle); const back = smooth(.02, -.07, v.z), rise = Math.sin(Math.PI * Math.min(1, (k >> 1) / 10 * 1.6) / 2), phi = Math.atan2(v.dot(y), v.dot(x)); let w = 0; for (const [f, o, h] of waves) w += h * Math.sin(phi * f + o);
			m.fromArray(n, i); side.crossVectors(along, m).normalize();
			const angle = each * turn + lock * w; m.multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle)).normalize().toArray(n, i);
			const out = rise * (body * back + .0012 * w * (.3 + back)); v.normalize(); for (let q = 0; q < 3; q++) p[i + q] = rest[i + q] + v.getComponent(q) * out;
		}
	}
	g.attributes.normal.needsUpdate = g.attributes.position.needsUpdate = true;
}
