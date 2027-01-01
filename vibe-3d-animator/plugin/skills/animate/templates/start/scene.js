// A soft block drops in, looks at a lamp, hops over and switches it on.
// The smallest complete film: copy its structure, not its idea.
import { THREE, V, mesh, mix, seg, E, settle, hop, drop, bounces, squash, shots, look, lights, backdrop, box, turned, bulb, smooth } from 'vibe3d';

const COLOR = { ground: 0xd9c4a5, hero: 0xe2703a, accent: 0xffcf70 };   // one background, one hero, one accent
const LAND = .5, JUMP = 2.1, PRESS = JUMP + .45, T = 5;                 // the moments everything else hangs on

export default async film => {
	const scene = new THREE.Scene(), hero = new THREE.Group(), lamp = new THREE.Group();
	backdrop(scene, { color: COLOR.ground });
	const light = lights(film, scene, 'soft', { radius: 4 });

	mesh(box(1, 1, 1, .2), look.clay(COLOR.hero), { at: [0, .5, 0], parent: hero });
	for (const x of [-.2, .2]) mesh(new THREE.SphereGeometry(.07, 24, 16), look.gloss(0x1d1a1a), { at: [x, .62, .5], parent: hero });
	scene.add(hero);

	const shade = look.ceramic(0xfff3dc, { emissive: COLOR.accent, emissiveIntensity: 0 });
	mesh(turned([[.42, 0], [.42, 0], [.42, .07], [.42, .07], [.05, .1], [.05, 1.5]]), look.metal(0x8d8577), { parent: lamp });
	mesh(new THREE.SphereGeometry(.38, 48, 32), shade, { at: [0, 1.75, 0], parent: lamp });
	const glow = bulb(scene, [1.35, 1.75, 0], COLOR.accent, 0, { size: .3, shadow: false }); lamp.position.set(1.35, 0, -.2); scene.add(lamp);

	return {
		duration: T, scene, ...light,
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.12, eye: [[-1.1, 1.9, 7.2], [-.1, 1.45, 5.9]], target: [[.36, 1.22, 0], [.5, 1.08, 0]], lens: 25, aperture: .04, shake: [[LAND, .12]], hand: .008 }]),
		update(t) {
			const go = E.inOut(seg(t, JUMP, PRESS)), on = E.out3(seg(t, PRESS, PRESS + .25));
			hero.position.set(mix(-.42, .25, go), drop(t, LAND, 2.7, .3) + hop(t, JUMP, .8, PRESS - JUMP), 0);
			hero.rotation.y = mix(.1, .65, smooth(1.3, 1.7, t)); hero.rotation.z = settle(t, PRESS, .07, 2.5, 5);
			squash(hero, settle(t, LAND, .3, 2.6, 7) + .2 * smooth(JUMP - .25, JUMP - .03, t) * (1 - smooth(JUMP - .03, JUMP + .04, t)) + settle(t, PRESS, .2, 3, 8) + .01 * Math.sin(t * 4));
			shade.emissiveIntensity = on * 2.2; glow.light.intensity = on * 9;
		},
		grade: t => ({ exposure: mix(.82, .98, smooth(PRESS, PRESS + .4, t)), vignette: .3 }),
		sound: [...bounces(LAND, 2.7, .3).slice(0, 2).map(([t, p]) => ({ t, s: 'thud', gain: .8 * p + .1 })), { t: JUMP, s: 'zip', gain: .25 }, { t: PRESS, s: 'soft', gain: .5, pan: .2 }, { t: PRESS, s: 'switch', gain: .6, pan: .2 }, { t: PRESS + .06, s: 'chime', gain: .6, pan: .2 }],
		music: { style: 'warm', gain: .25 },
	};
};
