import * as THREE from 'three';
import { LakeCamera } from './lake.js';
import { BED, lakeside, drowned } from './village.js';
import { Room } from './room.js';

/** Stills of the lake and the drowned street: ?view=lake&w=720 */
const q = new URLSearchParams(location.search), width = +(q.get('w') ?? 720), height = Math.round(width * 16 / 9 / 2) * 2;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const VIEWS = {
	// From the watch room on the dam: nine bulbs, and one light where there should be none.
	lake: { fov: 50, aperture: .01, exposure: 2.2, eye: v(8, 15, 38), target: v(-5.0, 9.2, -40), focus: 60, build: (film, r) => lakeside(film, r, { off: 1, lit: 1 }) },
	street: { fov: 70, aperture: .008, exposure: 2.8, eye: v(1.9, BED + 1.55, 7.5), target: v(-2.2, BED + 3.35, -1.6), focus: 7,
		async build(film) {
			const under = new Room(), street = await drowned(under, { lit: 5, boat: { x: -1.9, z: -5.2, turn: .5, at: [-.9, BED, 2.6] } });
			return { air: new THREE.Group(), under: under.root, water: film.waterMesh(), ceiling: film.ceilingMesh(), lamps: street.lamps, glows: { air: [], water: street.glows },
				airLight: v(0, 0, 0), waterLight: v(.0022, .0185, .0200), setTime: street.setTime, street };
		} },
};

async function start() {
	const canvas = document.getElementById('film'), view = VIEWS[q.get('view') ?? 'lake'];
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
	renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene(), film = new LakeCamera(renderer, scene, width, height), world = await view.build(film, renderer);
	scene.add(world.air, world.under, world.water, world.ceiling);
	window.FILM = { frames: 1, renderer, scene, world,
		render(n, samples, o) {
			o ??= {};
			const eye = o.eye ? v(...o.eye) : view.eye, target = o.target ? v(...o.target) : view.target;
			film.expose(world, { aperture: o.aperture ?? view.aperture, fov: o.fov ?? view.fov, exposure: () => o.exposure ?? view.exposure, camera: () => ({ eye, target, focus: o.focus ?? view.focus }) }, n / 24, n, samples, 24);
			return canvas.toDataURL('image/jpeg', .95);
		} };
}
start().then(() => { window.READY = true; }, e => { console.error(e.stack ?? e); window.FAILED = String(e); });
