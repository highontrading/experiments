// Big 3D words slam down, then a wave of balls pours over them. Made for the first three seconds of a reel.
// Change LINES (short words work best), COLOR and, for another script, FONT: 'Baloo 2' has Hindi.
import { THREE, V, mesh, mix, seg, E, settle, shots, look, lights, backdrop, words, tumble, rng, dust, smooth } from 'vibe3d';

const LINES = ['BIG', 'NEWS'], FONT = 'Anton';
const COLOR = { ground: 0xf2b21d, words: 0xe8402a, sides: 0xa3160c, balls: [0xfff3dc, 0xfff3dc, 0x1b2a6b] };
const SLAM = [.34, .72], POUR = .8, T = 4, WIDTH = 3.1;

export default async film => {
	const scene = new THREE.Scene(); backdrop(scene, { color: COLOR.ground }); const light = lights(film, scene, 'bold', { radius: 4, center: [0, 1.5, 0], key: 1.15, fill: 1.15 });
	// every line is made as wide as the frame likes, and they stand on each other
	const lines = []; let y = 0; for (const text of [...LINES].reverse()) { let w = await words(text, { size: 1, depth: .7, bevel: .03, font: FONT, material: look.gloss(COLOR.words) }); const size = Math.min(WIDTH / w.userData.width, 2.1); w = await words(text, { size, depth: .6, bevel: .035, font: FONT, gap: .07, material: look.gloss(COLOR.words), side: look.matte(COLOR.sides) }); w.position.y = y; y += w.userData.height + .05; scene.add(w); lines.push(w); }
	const r = rng(12), balls = Array.from({ length: 56 }, (_, i) => { const size = .1 + r() ** 2 * .2; return { mesh: mesh(new THREE.SphereGeometry(size, 32, 20), look.gloss(COLOR.balls[i % COLOR.balls.length]), { parent: scene }), shape: 'ball', at: [(r() - .5) * 2.6, y + 2.2 + r() * 1.6, -.1 + r() * .7], push: [(r() - .5) * 2, -5, .3 + r() * 1.2], from: POUR + i * .016, bounce: .5 }; });
	const walls = lines.flatMap(w => w.children.map(l => { const m = new THREE.Mesh(new THREE.BoxGeometry(l.userData.w, l.userData.h, l.userData.d)); m.position.copy(l.position).add(w.position); return { mesh: m, fixed: true }; }));
	const fall = await tumble([...balls, ...walls], { time: T, bounce: .4, gravity: 14 }), puff = dust([0, 0, .5], SLAM[0], { spread: 2.2, color: 0xffdf9a, alpha: .25, size: .4 }); scene.add(puff);
	const hits = fall.hits.filter(h => h.power > .25 && h.t < T - .2).filter((h, i, a) => !i || h.t - a[i - 1].t > .03).slice(0, 36);

	return {
		duration: T, scene, ...light,
		camera: shots([{ time: T, room: film.shape === 'tall' ? 1 : 1.25, eye: [[-1.3, .7, 8.3], [.9, 1.5, 7.9]], target: [[0, y * .5, 0], [0, y * .47, 0]], lens: 29, aperture: .03, focus: [0, 1.4, .4], ease: 'glide', shake: SLAM.map((t, i) => [t, .2 + i * .15]) }]),
		update(t) {
			fall.set(t); balls.forEach(b => { b.mesh.visible = t >= b.from; });
			lines.forEach((w, n) => { const at = SLAM[n] ?? SLAM.at(-1) + (n - 1) * .3, k = 1 - E.in2(seg(t, at - .34, at)), base = lines.slice(0, n).reduce((s, q) => s + q.userData.height + .05, 0); w.position.y = base + k * 3.9; w.rotation.z = k * (n % 2 ? .12 : -.12);
				const q = settle(t, at, .1, 4, 10) + (SLAM[n + 1] ? settle(t, SLAM[n + 1], .07, 4, 10) : 0); w.scale.set(1 + q * .4, 1 - q, 1); }); puff.set(t);
		},
		grade: () => ({ exposure: 1, bloom: .15, vignette: .15, saturation: 1.12, contrast: 1.08 }),
		sound: [{ t: 0, s: 'whoosh', gain: .4, dur: .34 }, { t: SLAM[0], s: 'heavy', gain: .8 }, { t: SLAM[1], s: 'hit', gain: .75 }, ...hits.map((h, i) => ({ t: h.t, s: i % 3 ? 'pop' : 'bubble', gain: .1 + h.power * .25, pitch: .8 + (i * 7 % 9) * .07, pan: Math.max(-.7, Math.min(.7, h.x * .4)) }))],
		music: { style: 'bounce', gain: .4 }, room: 'small',
	};
};
