import * as THREE from 'three';
import { StageCamera } from './stage.js';
import { loadPerson } from './person.js';
import { busInside } from './businside.js';
import { depot } from './depot.js';
import { home } from './home.js';
import { watchroom } from './watchroom.js';

/** Stills of the rooms with people in them: ?view=aisle&w=720 */
const q = new URLSearchParams(location.search), width = +(q.get('w') ?? 720), height = Math.round(width * 16 / 9 / 2) * 2;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

/** Put someone's hips at a point: for sitting. */
function sit(room, p, x, y, z, turn = 0) {
	const h = p.joints['upperleg01.L'].head;
	return room.person(p, x - Math.sin(turn) * h[2], y - h[1], z - Math.cos(turn) * h[2], turn);
}

const VIEWS = {
	aisle: { fov: 50, aperture: .006, exposure: 3.0, eye: v(-.10, 2.02, -1.55), target: v(.02, 1.66, -5), focus: 2.0,
		async build() {
			const room = await busInside();
			room.person(await loadPerson('kishan', 'kishan-rail'), .02, room.floor, -3.9, .12);
			return room;
		} },
	cabin: { fov: 57, aperture: .005, exposure: 1.9, eye: v(.14, 2.08, -3.25), target: v(-.44, 1.90, -.3), focus: 2.2,
		async build() {
			const room = await busInside();
			sit(room, await loadPerson('tukaram', 'tukaram-drive'), room.driver.x, room.driver.y, room.driver.z);
			return room;
		} },
	driver: { fov: 36, aperture: .007, exposure: 2.6, eye: v(-.26, 1.88, -.16), target: v(-.70, 1.82, -1.2), focus: .95,
		async build() {
			const room = await busInside();
			sit(room, await loadPerson('tukaram', 'tukaram-drive'), room.driver.x, room.driver.y, room.driver.z);
			return room;
		} },
	home: { fov: 46, aperture: .006, exposure: 1.6, eye: v(-.12, 1.22, 1.82), target: v(-.42, 1.00, -.6), focus: 1.75,
		async build() {
			const room = await home();
			sit(room, await loadPerson('pinu', 'pinu-draw'), -.30, .52, -.26, 0);
			return room;
		} },
	// The Village Under the Lake: Meera on her first night, when the dead telephone rings
	watch: { fov: 45, aperture: .009, exposure: 2.0, eye: v(.34, 1.36, 1.50), target: v(.21, 1.17, -.4), focus: 1.72,
		async build() {
			const room = await watchroom();
			room.person(await loadPerson('meera', 'meera-hear'), -.02, 0, -.40, .30);
			return room;
		} },
	depot: { fov: 58, aperture: .004, exposure: 1.5, eye: v(1.45, 1.66, 1.95), target: v(-.72, 1.12, -1.0), focus: 2.9, build: depot },
};

async function start() {
	const canvas = document.getElementById('film'), view = VIEWS[q.get('view') ?? 'aisle'];
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
	renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene(), film = new StageCamera(renderer, scene, width, height);
	const room = await view.build();
	scene.add(room.root);
	let baked = 0;
	window.FILM = {
		frames: 1, renderer, scene, room,
		render(n, samples, o) {
			o ??= {};
			if (baked !== samples) { for (const b of room.bounces) b.removeFromParent(); room.bounces = []; room.bake(samples); baked = samples; }
			const eye = o.eye ? v(...o.eye) : view.eye, target = o.target ? v(...o.target) : view.target;
			film.expose(room, { aperture: o.aperture ?? view.aperture, fov: o.fov ?? view.fov, exposure: () => o.exposure ?? view.exposure,
				camera: () => ({ eye, target, focus: o.focus ?? view.focus }) }, 0, 0, samples, 24);
			return canvas.toDataURL('image/jpeg', .95);
		},
	};
}
start().then(() => { window.READY = true; }, e => { console.error(e.stack ?? e); window.FAILED = String(e); });
