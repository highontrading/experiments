// A flat logo becomes solid pieces. They drop in one by one, knock into place, and a soft light runs across the finished mark.
// Put your own logo in assets/ (.svg, or a .png of at least 1000 px) and change LOGO and NAME.
import { THREE, V, mesh, mix, seg, E, settle, arrive, shots, look, lights, backdrop, box, logo, words, smooth } from 'vibe3d';

const LOGO = 'assets/logo.svg', NAME = 'formo';                       // NAME = '' leaves the name out
const COLOR = { ground: 0xe3d5bf, name: 0x1d2b3a };
const FIRST = .55, LAST = 1.75, LOCK = 2.15, T = 5;

export default async film => {
	const scene = new THREE.Scene(), all = new THREE.Group(); scene.add(all);
	backdrop(scene, { color: COLOR.ground }); const light = lights(film, scene, 'soft', { radius: 3.4, center: [0, 1.3, 0], key: 1.1 });
	const mark = await logo(film, LOGO, { size: 2.3, depth: .5, bevel: .04 }), high = mark.userData.height, low = NAME ? .86 : 0; mark.position.y = low; all.add(mark);
	if (NAME) mesh(box(2.9, low, 1.25, .07), look.matte(0xf3e9d8), { at: [0, low / 2, 0], parent: all });      // the block it stands on carries the name
	const name = NAME && await words(NAME, { size: .38, depth: .14, font: 'Fredoka', weight: 600, material: look.gloss(COLOR.name) }); if (name) { name.position.set(0, low / 2 - .17, .66); all.add(name); }

	// the lowest pieces land first, like building with blocks
	const pieces = [...mark.children].sort((a, b) => a.userData.home.y - a.userData.h / 2 - (b.userData.home.y - b.userData.h / 2) || a.userData.home.x - b.userData.home.x), n = pieces.length;
	const land = pieces.map((_, i) => n < 2 ? LAST : mix(FIRST, LAST, i / (n - 1))), groups = Math.min(n, 9);

	return {
		duration: T, scene, ...light,
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.25, eye: [[-2.6, 2.3, 7.6], [.5, 1.9, 7.1]], target: [[0, low + high * .47, 0], [0, low + high * .4, 0]], lens: [28, 26], aperture: .04, focus: [0, 1.6, .3], shake: [[LOCK, .1]], hand: .006 }]),
		update(t) {
			pieces.forEach((p, i) => { const s = i % 2 ? 1 : -1; arrive(p, t, land[i], { from: [s * .5, 3.4, .25], turn: [.5, s * .9, s * .7], time: .55, over: .012 }); p.position.z += .16 * (1 - E.inOut(seg(t, LOCK - .16, LOCK))) * s; });      // not quite flush until they lock
			all.scale.y = 1 - settle(t, LOCK, .012, 5, 12);
			if (name) name.children.forEach((l, i) => { const k = E.back(seg(t, LOCK + .3 + i * .05, LOCK + .65 + i * .05), 1.2); l.visible = k > 0; l.position.z = mix(-.1, 0, k); l.scale.setScalar(Math.max(.001, k)); });
			scene.environmentRotation.y = mix(-1.2, .5, E.soft(seg(t, LOCK, T - .6)));      // light slides over the front
		},
		grade: () => ({ exposure: 1, bloom: .25, vignette: .3 }),
		sound: [...Array.from({ length: groups }, (_, i) => { const j = Math.round(i * (n - 1) / Math.max(1, groups - 1)); return { t: land[j], s: 'block', gain: .55, pitch: .72 + .07 * (i % 5), pan: clampPan(pieces[j]) }; }), { t: LOCK, s: 'thud', gain: .6 }, { t: LOCK, s: 'latch', gain: .5 }, { t: LOCK + .05, s: 'chime', gain: .55 }, ...(NAME ? [{ t: LOCK + .3, s: 'swish', gain: .2, dur: .4 }] : [])],
		music: { style: 'warm', gain: .3 }, room: 'small',
	};
};
const clampPan = p => Math.max(-.5, Math.min(.5, p.userData.home.x * .3));
