// A glass bottle on warm stone. The cap comes down, clicks shut, and a bar of light runs across the gold.
// Change BRAND and COLOR, or put your own artwork in assets/label.png (any shape, transparent or not).
import { THREE, V, mesh, picture, image, mix, seg, E, settle, shots, look, lights, backdrop, box, turned, smooth, rng, motes, mat, many } from 'vibe3d';

const BRAND = { name: 'AMBRA', line: 'eau de parfum', size: '50 ml', label: null };      // label: 'assets/label.png' uses your own picture
const COLOR = { ground: 0xa9775a, stone: 0xdcc3a4, liquid: 0xf0a040, metal: 0xffc878, ink: '#3a2113', paper: '#f6ead6' };
const T = 6, CLICK = 2.35;

export default async film => {
	const scene = new THREE.Scene(), bottle = new THREE.Group(), cap = new THREE.Group();
	backdrop(scene, { color: COLOR.ground, radius: 5, curve: 3, lift: .05 });
	const light = lights(film, scene, 'warm', { radius: 3.2, center: [0, 1, 0], fill: 1.1, rim: 1.4 });

	// the stone it stands on, in two steps
	const stone = mat({ color: COLOR.stone, rough: .8, vary: .1, bump: .3, scale: 1.3, stretch: [.4, 5, .4], paint: 'float pit = smoothstep(.74, .8, kn(kitP * vec3(14., 46., 14.))); diffuseColor.rgb *= 1. - pit * .3; height -= pit * .6;' });
	mesh(box(2.9, .42, 2.1, .05), stone, { at: [.15, .21, -.1], turn: [0, .18, 0], parent: scene });
	mesh(box(1.7, .3, 1.35, .04), stone, { at: [-.05, .57, 0], turn: [0, -.12, 0], parent: scene });
	mesh(new THREE.SphereGeometry(.3, 48, 32), stone, { at: [1.22, .7, .3], size: [1, .92, 1], parent: scene });

	// bottle: thick glass, the perfume inside it, a gold collar
	const W = 1.02, H = 1.28, D = .56;
	mesh(box(W, H, D, .11, 8), look.glass(0xfff4e4, { thickness: .12, attenuationDistance: 3, clearcoat: 1 }), { at: [0, H / 2, 0], parent: bottle });
	mesh(box(W - .17, H - .3, D - .17, .06, 8), look.liquid(COLOR.liquid), { at: [0, H / 2 - .07, 0], parent: bottle, shadow: false });
	mesh(new THREE.CylinderGeometry(.018, .018, H - .25, 12), look.plastic(0xfff3df), { at: [.03, H / 2, 0], turn: [0, 0, .03], parent: bottle });
	mesh(turned([[.19, 0], [.19, 0], [.19, .1], [.19, .1], [.15, .11], [.15, .2], [.15, .2], [0, .2]], { smoothing: false }), look.gold({ color: COLOR.metal }), { at: [0, H, 0], parent: bottle });
	const art = BRAND.label ? await image(film, BRAND.label) : picture(1024, 1024, (x, w) => {
		x.fillStyle = COLOR.paper; x.fillRect(0, 0, w, w); x.strokeStyle = COLOR.ink; x.lineWidth = 5; x.strokeRect(44, 44, w - 88, w - 88); x.fillStyle = COLOR.ink; x.textAlign = 'center';
		x.beginPath(); x.arc(w / 2, 265, 78, 0, 7); x.lineWidth = 7; x.stroke(); x.beginPath(); x.arc(w / 2, 265, 30, 0, 7); x.fill();
		x.font = '400 190px "Instrument Serif"'; x.letterSpacing = '22px'; x.fillText(BRAND.name, w / 2 + 11, 585); x.letterSpacing = '3px'; x.font = 'italic 76px "Instrument Serif"'; x.fillText(BRAND.line, w / 2, 705); x.font = '600 36px Inter'; x.letterSpacing = '8px'; x.fillText(BRAND.size, w / 2, 880);
	});
	const ratio = (art.image.height || 1) / (art.image.width || 1), lw = Math.min(.6, .66 / ratio);
	mesh(new THREE.PlaneGeometry(lw, lw * ratio), look.paper(0xffffff, { map: art, bump: .1, transparent: !!BRAND.label }), { at: [0, H * .46, D / 2 + .004], parent: bottle }).castShadow = false;
	mesh(turned([[.3, 0], [.3, 0], [.315, .03], [.315, .5], [.28, .55], [.28, .55], [0, .55]]), look.brushed(COLOR.metal, { rough: .24 }), { parent: cap }); cap.position.y = H + .015; bottle.add(cap);
	bottle.position.set(-.05, .722, .05); scene.add(bottle);

	// leaves between the sun and the set, so their shadows move over the stone
	const r = rng(7), leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(.16, .35, 0, 1); leaf.quadraticCurveTo(-.16, .35, 0, 0);
	const leaves = Array.from({ length: 3 }, (_, b) => { const g = new THREE.Group(), home = light.lamps[0].home.clone().sub(V(0, 1, 0)).normalize().multiplyScalar(4.6); g.position.set(home.x + (b - 1) * .9, home.y + (film.shape === 'tall' ? 1.9 : 2.5) + b * .5, home.z - (b - 1) * .9); g.rotation.set(.3, r() * 6, 2.5 + b * .35);
		many(new THREE.ShapeGeometry(leaf), look.leaf(), Array.from({ length: 22 }, (_, i) => ({ at: [0, i * .12, 0], turn: [r() * .4, 0, (i % 2 ? 1 : -1) * (.9 + r() * .25)], size: .9 - i * .025 })), g); scene.add(g); return g; });
	const air = motes({ amount: 60, area: [3, 2.5, 2], center: [0, 1.8, .6], size: .007, alpha: .5, loop: T }); scene.add(air);

	return {
		duration: T, scene, ...light, room: 'small',
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.28, eye: [[-1.7, 1.9, 6.2], [.7, 1.65, 4.9]], target: [[0, 1.55, 0], [0, 1.42, 0]], lens: [26, 25], aperture: .05, focus: [-.05, 1.4, .3], hand: .006 }]),
		update(t) {
			const down = E.inOut(seg(t, .15, CLICK - .2)), press = E.in2(seg(t, CLICK - .2, CLICK));
			cap.position.y = H + .015 + mix(1.5, .12, down) * (1 - press); cap.rotation.y = mix(2.6, 0, E.out3(seg(t, .1, CLICK))); cap.rotation.z = .1 * (1 - down);
			bottle.position.y = .722 - Math.abs(settle(t, CLICK, .008, 6, 14)); bottle.rotation.y = mix(-.45, .04, E.soft(seg(t, 0, T)));
			leaves.forEach((g, i) => { g.rotation.z = 2.5 + i * .35 + .05 * Math.sin(t * 1.1 + i * 2); }); air.set(t);
			scene.environmentRotation.y = mix(-.9, .9, E.soft(seg(t, CLICK - .5, T)));      // the reflections slide over the glass and the gold
		},
		grade: () => ({ exposure: .95, bloom: .26, vignette: .4, warmth: .02, contrast: 1.08 }),
		sound: [{ t: .9, s: 'air', gain: .22, dur: 1.5 }, { t: CLICK, s: 'latch', gain: .7 }, { t: CLICK, s: 'clink', gain: .22, pitch: .7 }, { t: CLICK + .1, s: 'chime', gain: .42, pitch: .75 }, { t: 3.3, s: 'sparkle', gain: .16, pan: .2 }],
		ambience: { s: 'birds', gain: .05 }, music: { style: 'elegant', gain: .45 },
	};
};
