// A little clay robot rolls in, finds a sprout, and the sprout opens into a flower. It is so happy that it jumps.
// A character needs: weight (squash), eyes that look first, and something small it cares about.
import { THREE, V, mesh, mix, seg, E, settle, hop, squash, hold, shots, look, lights, backdrop, box, turned, tube, blob, clamp, rng, many, smooth } from 'vibe3d';

const COLOR = { ground: 0xcfe0d2, body: 0xf08a4b, dark: 0x27313c, light: 0xfff0dc, flower: 0xf05d7a, stem: 0x5d9b4a, earth: 0x7a5138 };
const STOP = 1.25, LOOK = 1.75, BLOOM = 3.1, JUMP = 3.95, LAND = JUMP + .5, T = 6.5;

export default async film => {
	const scene = new THREE.Scene(), robot = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); backdrop(scene, { color: COLOR.ground });
	const light = lights(film, scene, 'soft', { radius: 3.4, center: [0, .9, 0], key: 1.1 }), skin = look.clay(COLOR.body), pale = look.clay(COLOR.light), dark = look.rubber(COLOR.dark);

	// robot: two wheels, a body, a head on a short neck
	const wheels = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .5, .3, 0); mesh(new THREE.CylinderGeometry(.3, .3, .2, 48), dark, { turn: [0, 0, Math.PI / 2], parent: w }); for (let i = 0; i < 6; i++) mesh(box(.215, .07, .12, .02), dark, { at: [0, Math.cos(i * 1.047) * .29, Math.sin(i * 1.047) * .29], turn: [i * 1.047, 0, 0], parent: w }); mesh(new THREE.CylinderGeometry(.13, .13, .24, 32), pale, { turn: [0, 0, Math.PI / 2], parent: w }); robot.add(w); return w; });
	torso.position.y = .3; robot.add(torso); mesh(box(.8, .78, .62, .2, 10), skin, { at: [0, .42, 0], parent: torso }); mesh(new THREE.CylinderGeometry(.13, .15, .16, 32), dark, { at: [0, .86, 0], parent: torso }); mesh(box(.4, .24, .05, .05), pale, { at: [0, .46, .3], parent: torso }); const heart = new THREE.Shape(); heart.moveTo(0, -.07); heart.bezierCurveTo(-.14, .02, -.07, .11, 0, .045); heart.bezierCurveTo(.07, .11, .14, .02, 0, -.07); const love = look.gloss(COLOR.flower, { emissive: COLOR.flower, emissiveIntensity: 0 }); mesh(new THREE.ExtrudeGeometry(heart, { depth: .02, bevelSize: .008, bevelThickness: .01, curveSegments: 20 }), love, { at: [0, .45, .33], parent: torso });
	head.position.y = .9; torso.add(head); mesh(box(1.02, .72, .7, .24, 10), skin, { at: [0, .4, 0], parent: head }); mesh(box(.82, .5, .12, .14, 10), look.gloss(COLOR.dark), { at: [0, .4, .32], parent: head });
	const shine = look.glow(0xfff2cf, 1.5), eyes = [-.19, .19].map(x => mesh(new THREE.SphereGeometry(.078, 32, 20), shine, { at: [x, .42, .375], size: [1, 1.25, .3], parent: head, shadow: false })), smile = mesh(tube([[-.08, .27, .385], [0, .235, .39], [.08, .27, .385]], .016, { steps: 20, sides: 10 }), shine, { parent: head, shadow: false }); for (const x of [-.08, .08]) mesh(new THREE.SphereGeometry(.016, 16, 10), shine, { at: [x, .27, .385], parent: smile, shadow: false });
	for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.13, .15, .1, 32), pale, { at: [s * .53, .4, 0], turn: [0, 0, -s * Math.PI / 2], parent: head });
	const antenna = new THREE.Group(); antenna.position.set(.1, .74, 0); head.add(antenna); mesh(tube([[0, 0, 0], [.02, .17, 0], [0, .32, 0]], .02), dark, { parent: antenna }); const tip = look.clay(COLOR.flower, { emissive: COLOR.flower, emissiveIntensity: 0 }); mesh(new THREE.SphereGeometry(.085, 32, 20), tip, { at: [0, .37, 0], parent: antenna });
	const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .44, .62, .02); mesh(new THREE.SphereGeometry(.085, 32, 20), pale, { at: [-s * .01, 0, 0], parent: a }); mesh(tube([[0, 0, 0], [s * .12, -.1, .03], [s * .13, -.32, .09]], .055), dark, { parent: a }); mesh(new THREE.SphereGeometry(.12, 32, 20), pale, { at: [s * .13, -.4, .11], size: [1, .9, 1], parent: a }); torso.add(a); return a; }); scene.add(robot);

	// sprout that becomes a flower, in a small heap of earth
	const plant = new THREE.Group(); plant.position.set(.72, 0, .55); scene.add(plant); mesh(blob(.3, .12, 4), look.clay(COLOR.earth, { bump: 1.4, scale: 8 }), { size: [1, .38, .9], parent: plant });
	const stem = new THREE.Group(); stem.position.y = .08; plant.add(stem); const green = look.clay(COLOR.stem); mesh(tube([[0, 0, 0], [.03, .25, 0], [0, .5, 0]], .026), green, { parent: stem });
	const leafs = [-1, 1].map(s => mesh(new THREE.SphereGeometry(.13, 32, 16), green, { at: [0, .2, 0], turn: [0, 0, 0], size: [1, .28, .55], parent: stem })); leafs.forEach((l, i) => { l.geometry = l.geometry.clone().translate(i ? .13 : -.13, 0, 0); });
	const bloom = new THREE.Group(); bloom.position.set(0, .52, 0); bloom.rotation.x = .75; stem.add(bloom); const petals = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); g.rotation.y = i * 2 * Math.PI / 7; const p = mesh(new THREE.SphereGeometry(.13, 32, 16).translate(.14, 0, 0), look.clay(COLOR.flower), { size: [1, .3, .68], parent: g }); bloom.add(g); return p; }); mesh(new THREE.SphereGeometry(.1, 32, 20), look.clay(0xffc53d), { at: [0, .03, 0], size: [1, .6, 1], parent: bloom });
	const r = rng(9), bits = Array.from({ length: 16 }, (_, i) => ({ m: mesh(new THREE.SphereGeometry(.03, 16, 10), look.clay([COLOR.flower, 0xffc53d, COLOR.light][i % 3]), { parent: scene }), v: V((r() - .5) * 2.4, 2 + r() * 1.5, (r() - .5) * 2) }));

	return {
		duration: T, scene, ...light,
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.25, eye: [[-.9, 1.5, 7.2], [.5, 1.25, 5.9]], target: [[.05, 1.05, 0], [.14, .98, 0]], lens: [26, 25], aperture: .05, focus: [.2, 1, .45], shake: [[LAND, .06]], hand: .008 }]),
		update(t) {
			// rolls in, already moving on the first frame, brakes and tips forward a little
			const run = E.out2(seg(t, -.9, STOP)), x = mix(-3.1, -.38, run); robot.position.set(x, hop(t, JUMP, .62, LAND - JUMP), 0); wheels.forEach(w => { w.rotation.x = (x + .38) / .3; });
			const turn = mix(1.15, .32, E.inOut(seg(t, STOP - .35, LOOK))); robot.rotation.y = mix(turn, .12, E.inOut(seg(t, LAND + .1, LAND + .7)));
			const curious = hold(t, LOOK, LOOK + .5, BLOOM + .25, BLOOM + .6, E.inOut), crouch = .22 * smooth(JUMP - .32, JUMP - .06, t) * (1 - smooth(JUMP - .06, JUMP + .04, t));
			torso.rotation.x = .1 * settle(t, STOP - .15, 1, 1.8, 4) + .17 * curious + .01 * Math.sin(t * 2.4); torso.rotation.z = -.05 * curious; squash(torso, crouch + settle(t, LAND, .22, 2.8, 6) - .06 * hold(t, JUMP, JUMP + .1, LAND - .1, LAND) + .008 * Math.sin(t * 3));
			head.rotation.set(.3 * curious + .1 * settle(t, STOP, 1, 2, 5) - .16 * hold(t, BLOOM + .3, BLOOM + .6, LAND, LAND + .5), .42 * curious, mix(0, -.16, hold(t, LAND + .3, LAND + .7, T, T + 1)) + .1 * curious);
			antenna.rotation.z = settle(t, STOP, .5, 2.6, 3) + settle(t, BLOOM + .25, .4, 3.4, 3) + settle(t, LAND, .5, 2.8, 3) + .03 * Math.sin(t * 3.1); antenna.rotation.x = -.35 * (1 - run);
			// eyes: they look before the head turns, blink, and smile at the flower
			const look_ = hold(t, LOOK - .25, LOOK, BLOOM + .4, BLOOM + .7), blink = [.7, 2.35, 5.35].reduce((s, b) => Math.max(s, 1 - Math.abs(t - b) / .08), 0), wide_ = hold(t, BLOOM, BLOOM + .12, JUMP - .3, JUMP), joy = smooth(JUMP - .2, JUMP, t) * (1 - smooth(LAND + .5, LAND + .7, t));
			eyes.forEach((e, i) => { e.position.x = (i ? .19 : -.19) + .06 * look_; e.position.y = .42 - .05 * look_; e.scale.set(1 + .18 * wide_ + .1 * joy, Math.max(.1, 1.25 * (1 - blink) * (1 + .15 * wide_) * (1 - .72 * joy)), .3); }); smile.scale.setScalar(mix(.75, 1.35, smooth(BLOOM + .1, BLOOM + .4, t))); smile.position.y = .25 - .25 * smile.scale.y; smile.position.z = .385 * (1 - smile.scale.z);
			const up = hold(t, JUMP - .1, JUMP + .12, LAND + .1, LAND + .5, E.inOut); arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (.12 + 2.3 * up + .1 * settle(t, LAND, 1, 3, 4)); a.rotation.x = .5 * (1 - run) - .55 * curious * (i ? 1 : .3); });
			love.emissiveIntensity = tip.emissiveIntensity = 1.4 * smooth(BLOOM + .1, BLOOM + .4, t);
			// the plant: small, then it grows and opens with a little overshoot
			const grow = E.back(seg(t, BLOOM - .45, BLOOM + .1), 1.3), open = E.back(seg(t, BLOOM - .05, BLOOM + .4), 2); stem.scale.setScalar(mix(.5, 1.25, grow)); stem.rotation.z = .1 * curious * Math.sin(t * 9) * (1 - grow) + .05 * Math.sin(t * 1.8) + settle(t, LAND, .16, 2.6, 4); bloom.scale.setScalar(mix(.35, 1, grow)); petals.forEach(p => { p.rotation.z = mix(1.45, .18, open); }); leafs.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * mix(.9, .35, grow); });
			bits.forEach(({ m, v }) => { const u = t - BLOOM - .05; m.visible = u > 0 && u < 1.1; m.position.set(.72 + v.x * u * .6, Math.max(.03, .75 + v.y * u * .75 - 3.2 * u * u), .6 + v.z * u * .5); m.scale.setScalar(clamp((1.1 - u) * 3)); });
		},
		grade: () => ({ exposure: 1, bloom: .25, vignette: .28 }),
		sound: [{ t: 0, s: 'servo', gain: .3, dur: 1.2, pan: -.4 }, { t: STOP, s: 'squeak', gain: .2, pan: -.15 }, { t: LOOK, s: 'robot', gain: .3, pan: -.1 }, { t: BLOOM - .45, s: 'zip', gain: .25, dur: .45, pan: .2 }, { t: BLOOM, s: 'pop', gain: .55, pan: .2 }, { t: BLOOM + .08, s: 'sparkle', gain: .3, pan: .2 }, { t: BLOOM + .3, s: 'chirp', gain: .25 }, { t: JUMP, s: 'boing', gain: .3 }, { t: LAND, s: 'thud', gain: .7 }, { t: LAND + .03, s: 'metal', gain: .1 }, { t: LAND + .35, s: 'robot', gain: .32, pitch: 1.25 }],
		music: { style: 'bounce', gain: .28 }, room: 'small',
	};
};
