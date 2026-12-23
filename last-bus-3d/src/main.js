import * as THREE from 'three';
import { FilmCamera } from './film.js';
import { buildGround, vergeHeight } from './ground.js';
import { buildSet } from './set.js';
import { buildBus } from './bus.js';
import { buildFigure } from './figure.js';
import { DURATION, FPS, SHOTS, WOMAN, shotAt } from './story.js';
import { smooth } from './util.js';

const query = new URLSearchParams(location.search);
const width = +query.get('w') || 1080, height = Math.round(width * 16 / 9 / 2) * 2;

/** The faint light of a clouded night, for reflections and shadow detail. */
function nightEnvironment(renderer) {
	const scene = new THREE.Scene();
	scene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({
		side: THREE.BackSide,
		vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
		fragmentShader: `varying vec3 d; void main() {
			float y = normalize( d ).y;
			vec3 c = mix( vec3( .010, .015, .020 ), vec3( .030, .046, .062 ), smoothstep( -.05, .8, y ) );
			gl_FragColor = vec4( c * ( y < 0. ? .35 : 1. ), 1. );
		}`,
	})));
	return new THREE.PMREMGenerator(renderer).fromScene(scene).texture;
}

async function start() {
	const canvas = document.getElementById('film');
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
	renderer.setPixelRatio(1);
	renderer.setSize(width, height, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.BasicShadowMap;
	renderer.shadowMap.autoUpdate = false;
	renderer.toneMapping = THREE.NoToneMapping;

	const scene = new THREE.Scene();
	scene.background = null;
	scene.environment = nightEnvironment(renderer);
	const film = new FilmCamera(renderer, scene, width, height);

	const [ground, set, bus, woman] = await Promise.all([
		buildGround(film.reflection), buildSet(), buildBus(), buildFigure()]);
	woman.group.position.y = vergeHeight(WOMAN.x, WOMAN.z) - 0.004;
	scene.add(ground, set.group, bus.root, woman.group);

	// Left out of the wet road's reflection: the ground itself, fine plants, and the bare lamps,
	// whose highlights the road shader already computes.
	const unmirrored = [ground, ...set.fine, ...bus.lenses];
	// Cloud-filtered moonlight from the valley, only ever seen as a cold edge on things.
	const moon = new THREE.DirectionalLight(new THREE.Color(.50, .72, 1), 0);
	moon.position.set(7, 6, 11);
	scene.add(moon);

	const world = {
		lamps: bus.lamps,
		setTime(t, shot, jitter) {
			bus.update(t + (shot.busLead ?? 0), jitter);
			woman.update(t);
			moon.intensity = shot.moon;
		},
		beforeMirror() {
			for (const o of unmirrored) o.visible = false;
		},
		afterMirror() {
			for (const o of unmirrored) o.visible = true;
		},
		fade: t => smooth(0, 0.35, t + 0.05) * (1 - smooth(DURATION - 0.09, DURATION - 0.04, t)),
	};

	window.FILM = {
		width, height, fps: FPS, frames: Math.round(DURATION * FPS),
		shots: SHOTS.map(s => ({ name: s.name, start: s.start, end: s.end })),
		/** Render frame n and return it as a JPEG data URL. Pass a camera to look around. */
		render(n, samples, view) {
			const t = n / FPS, shot = view ? { ...shotAt(t), ...view, exposure: () => view.exposure ?? 1, camera: () => ({
				eye: new THREE.Vector3(...view.eye), target: new THREE.Vector3(...view.target), focus: view.focus ?? 6 }) } : shotAt(t);
			film.expose(world, shot, t, n, samples, FPS);
			return canvas.toDataURL('image/jpeg', 0.97);
		},
		renderer, scene,
	};
}

start().then(() => { window.READY = true; }, e => { console.error(e.stack ?? e); window.FAILED = String(e); });
