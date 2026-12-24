import * as THREE from 'three';
import { StageCamera } from './stage.js';
import { loadPerson } from './person.js';

/** A plain dark studio for looking at the cast: ?who=kishan&w=720 */
const q = new URLSearchParams(location.search), who = q.get('who') ?? 'kishan';
const width = +(q.get('w') ?? 720), height = Math.round(width * 16 / 9 / 2) * 2;

async function start() {
	const canvas = document.getElementById('film');
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
	renderer.toneMapping = THREE.NoToneMapping;
	const scene = new THREE.Scene(), film = new StageCamera(renderer, scene, width, height);
	const person = await loadPerson(who, q.get('file') ?? who);
	scene.add(person.group);
	const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ color: 0x4b5a55, roughness: .9 }));
	wall.position.set(0, 1.5, -1.4); wall.receiveShadow = true;
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: .8 }));
	floor.receiveShadow = true;
	scene.add(wall, floor, new THREE.HemisphereLight(0x33424c, 0x1a130d, .55));
	const lamp = (color, power, x, y, z, size) => {
		const light = new THREE.PointLight(color, power, 0, 2);
		light.castShadow = true;
		light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = .05; light.shadow.camera.far = 12;
		light.shadow.bias = -.0008; light.shadow.normalBias = .004;
		scene.add(light);
		return { light, home: new THREE.Vector3(x, y, z), size };
	};
	const eye = (person.joints['eye.L'].head[1] + person.joints['eye.R'].head[1]) / 2;
	const world = { setTime() {}, lamps: [
		lamp(new THREE.Color(1, .78, .54), 4.6, .75, eye + .55, .75, .06), lamp(new THREE.Color(.45, .65, 1), 2.6, -1.0, eye + .35, -.45, .15)] };
	window.FILM = {
		frames: 1, renderer, scene, joints: person.joints,
		render(n, samples, view) {
			view ??= {};
			const at = new THREE.Vector3(...(view.target ?? [0, eye - .035, .05])), from = new THREE.Vector3(...(view.eye ?? [.22, eye + .01, 1.15]));
			film.expose(world, { aperture: view.aperture ?? .006, fov: view.fov ?? 24, exposure: () => view.exposure ?? 1,
				camera: () => ({ eye: from, target: at, focus: view.focus ?? from.distanceTo(at) - .07 }) }, 0, 0, samples, 24);
			return canvas.toDataURL('image/jpeg', .95);
		},
	};
}
start().then(() => { window.READY = true; }, e => { console.error(e.stack ?? e); window.FAILED = String(e); });
