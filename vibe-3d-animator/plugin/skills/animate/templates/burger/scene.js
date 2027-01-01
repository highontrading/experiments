// A burger builds itself. Every layer lands on the last one, the stack gives under the weight, and the top bun finishes it.
// Change LAYERS to build another one: the order here is the order it is built in.
import { THREE, V, mesh, mix, seg, E, settle, shots, look, lights, backdrop, box, turned, tube, mat, many, rng, steam, smooth, blob } from 'vibe3d';

const LAYERS = ['bottom', 'lettuce', 'patty', 'cheese', 'tomato', 'onion', 'top'], FIRST = .45, STEP = .42, T = 6;
const COLOR = { ground: 0x8c3b22, bun: 0xd98a3d, board: 0x9a6236 };

const bun = mat({ color: COLOR.bun, rough: .42, vary: .07, bump: .12, scale: 2, clearcoat: .45, clearcoatRoughness: .3, paint: 'float baked = smoothstep(.0, .5, kitP.y + (kn(kitP * 2.5) - .5) * .3); diffuseColor.rgb = mix(vec3(.85, .5, .18), vec3(.43, .14, .03), baked) * (.9 + .2 * kn(kitP * 11.)); height += kn(kitP * 24.) * .25;' });
const crumb = mat({ color: 0xf3d8a0, rough: .95, vary: .12, bump: .9, scale: 9 });
// each maker gives { thick, add(group) }: the group's origin is the underside of the layer
const r = rng(5), wave = (R, h, n, amp, thick) => { const g = new THREE.RingGeometry(.05, R, 220, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), a = Math.atan2(z, x), q = Math.hypot(x, z) / R, e = smooth(.55, 1, q), k = 1 + e * (.07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9)); p.setXYZ(i, x * k, h + e * (amp * Math.sin(a * n + Math.sin(a * 3) * 2) - thick * e), z * k); } g.computeVertexNormals(); return g; };
const MAKE = {
	bottom: g => { mesh(turned([[0, 0], [.92, 0], [1.04, .1], [1.05, .22], [.98, .3], [.98, .3], [0, .3]]), bun, { parent: g }); mesh(new THREE.CylinderGeometry(.96, .96, .02, 96), crumb, { at: [0, .3, 0], parent: g }); return .31; },
	top: g => { const dome = mesh(turned([[0, 0], [.96, 0], [.96, 0], [1.06, .1], [1.05, .28], [.86, .52], [.5, .68], [0, .73]]), bun, { parent: g });
		const P_ = dome.geometry.attributes.position, N_ = dome.geometry.attributes.normal, seeds = []; while (seeds.length < 110) { const i = Math.floor(r() * P_.count), at = V().fromBufferAttribute(P_, i), up = V().fromBufferAttribute(N_, i); if (at.y < .42 || r() > Math.hypot(at.x, at.z) || seeds.some(s => s.p.distanceTo(at) < .085)) continue;
			const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.3)), e = new THREE.Euler().setFromQuaternion(q); seeds.push({ p: at, at: at.toArray(), turn: [e.x, e.y, e.z], size: [.024, .014, .042] }); } many(new THREE.SphereGeometry(1, 12, 8), look.ceramic(0xfbe9bd), seeds, g); return .73; },
	patty: g => { const p = blobby(1.06, .27); mesh(p, mat({ color: 0x5a2c18, rough: .55, vary: .35, bump: 1.6, scale: 7, clearcoat: .35, clearcoatRoughness: .35, paint: 'float c_ = kn(kitP * 17.); diffuseColor.rgb *= .55 + .8 * c_; height += c_ * 1.1;' }), { at: [0, .14, 0], parent: g }); return .28; },
	cheese: g => { const c = new THREE.BoxGeometry(1.84, .045, 1.84, 60, 1, 60), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.max(0, Math.hypot(x, z) - .96); p.setY(i, p.getY(i) + .03 - Math.min(.3, q * 1.05 + q * q * .8)); const s = q > 0 ? 1 - q * .28 : 1; p.setX(i, x * s); p.setZ(i, z * s); } c.computeVertexNormals(); mesh(c, look.plastic(0xffa814, { rough: .34, sheen: .3 }), { turn: [0, .5, 0], parent: g }); return .05; },
	lettuce: g => { const m = look.leaf(0x7db83a, { rough: .45, clearcoat: .3, paint: 'float v_ = abs(kn(kitP * 6.) - .5); diffuseColor.rgb = mix(diffuseColor.rgb * 1.35, diffuseColor.rgb, smoothstep(0., .12, v_)); height += v_;' }); mesh(wave(1.18, .05, 13, .06, .1), m, { parent: g }); mesh(wave(1.13, .08, 11, .06, .06), m, { turn: [0, 1.4, 0], parent: g }); return .1; },
	tomato: g => { const skin = look.gloss(0xd3281a), flesh = mat({ color: 0xe2492e, rough: .22, clearcoat: .8, vary: .06, bump: .2, scale: 6, paint: 'float a_ = atan(kitP.z, kitP.x), q_ = length(kitP.xz); float s_ = smoothstep(.2, .5, abs(sin(a_ * 3.))) * smoothstep(.1, .16, q_) * smoothstep(.37, .31, q_); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.75, .2, .05), s_ * .7); height -= s_ * .5;' }); for (const [x, z] of [[-.46, .3], [.46, .36], [.02, -.44]]) { mesh(new THREE.CylinderGeometry(.47, .47, .09, 64), [skin, flesh, flesh], { at: [x, .05, z], turn: [.03, x, 0], parent: g }); } return .1; },
	onion: g => { const m = look.plastic(0xf0e3ee, { rough: .3 }), e = look.gloss(0x8d3a70); for (const [x, z, s] of [[-.5, .42, .38], [.48, .45, .36], [.0, -.3, .42], [-.03, .5, .26]]) { mesh(new THREE.TorusGeometry(s, .03, 12, 64), e, { at: [x, .03, z], turn: [Math.PI / 2, 0, 0], parent: g }); mesh(new THREE.TorusGeometry(s - .05, .032, 12, 64), m, { at: [x, .032, z], turn: [Math.PI / 2, 0, 0], parent: g }); } return .06; },
};
function blobby(R, h) { const g = new THREE.SphereGeometry(1, 128, 64), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z) ** .35, k = R * (1 + .018 * Math.sin(a * 7) + .014 * Math.sin(a * 13 + 2)) * q / (Math.hypot(x, z) || 1); p.setXYZ(i, x * k, Math.sign(y) * Math.abs(y) ** .6 * h / 2, z * k); } g.computeVertexNormals(); return g; }

export default async film => {
	const scene = new THREE.Scene(); backdrop(scene, { color: COLOR.ground, radius: 6, lift: .04 }); const light = lights(film, scene, 'warm', { radius: 3, center: [0, .9, 0], fill: 1.3, rim: 1.8 });
	mesh(turned([[0, 0], [1.62, 0], [1.7, .05], [1.7, .12], [1.62, .17], [1.62, .17], [0, .17]]), look.wood(COLOR.board), { parent: scene });
	let y = .17; const stack = LAYERS.map((kind, i) => { const g = new THREE.Group(), thick = MAKE[kind](g); g.rotation.y = i * .7; const o = { g, kind, thick, y, t: FIRST + i * STEP + (kind === 'top' ? .28 : 0) }; y += thick * .96; scene.add(g); return o; }), LAST = stack.at(-1).t, high = y;
	const hot = steam([0, high * .5, .2], { amount: 22, height: 1.7, width: .5, alpha: .03 }); scene.add(hot);
	const press = t => stack.reduce((s, o) => s + settle(t, o.t, o.kind === 'top' ? .09 : .045, 3.4, 8), 0);      // how far the whole stack gives

	return {
		duration: T, scene, ...light,
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.1, eye: [[-1.9, 1.35, 6.2], [1.1, 1.75, 5.5]], target: [[0, .95, 0], [0, high * .5 + .02, 0]], lens: [30, 27], aperture: .06, focus: [0, high * .5, .9], shake: [[LAST, .12]], hand: .006 }]),
		update(t) {
			const p = press(t);
			stack.forEach((o, i) => { const fall = .42, k = 1 - E.in2(seg(t, o.t - fall, o.t)), here = t >= o.t ? p : 0; o.g.visible = t > o.t - fall || i === 0 && t >= 0; o.g.position.y = .17 + (o.y - .17) * (1 - p) + k * 3.2; o.g.rotation.x = k * .35 * (i % 2 ? 1 : -1); o.g.rotation.z = k * .25 + settle(t, o.t, .03, 4, 7); const s = 1 + here * .45; o.g.scale.set(s, 1 - here, s); });
			hot.set(t); hot.visible = t > FIRST + STEP * 2;
		},
		grade: () => ({ exposure: 1.02, bloom: .3, vignette: .4, saturation: 1.1, warmth: .015 }),
		sound: stack.flatMap(({ kind, t }) => ({ bottom: [{ t, s: 'soft', gain: .7 }, { t, s: 'thud', gain: .35 }], lettuce: [{ t, s: 'crunch', gain: .5 }], patty: [{ t, s: 'thud', gain: .6 }, { t: t + .02, s: 'sizzle', gain: .4, dur: 2.2 }], cheese: [{ t, s: 'soft', gain: .55, pitch: 1.3 }], tomato: [{ t, s: 'drip', gain: .3, pitch: .7 }, { t, s: 'soft', gain: .5 }], onion: [{ t, s: 'crunch', gain: .35, pitch: 1.3 }], top: [{ t: t - .4, s: 'swish', gain: .25 }, { t, s: 'thud', gain: .8 }, { t, s: 'soft', gain: .7 }, { t: t + .1, s: 'chime', gain: .35, pitch: .8 }] })[kind] ?? []),
		music: { style: 'bounce', gain: .35 }, room: 'small',
	};
};
