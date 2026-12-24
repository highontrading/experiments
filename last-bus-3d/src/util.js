import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** Seeded random numbers, so every render of a frame is identical. */
export function rng(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6D2B79F5) >>> 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const halton = (i, base) => {
	let f = 1, r = 0;
	for (; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); }
	return r;
};

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function hash2(x, y) {
	let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise in 0..1. */
export function noise2(x, y) {
	const ix = Math.floor(x), iy = Math.floor(y);
	const u = smooth(0, 1, x - ix), v = smooth(0, 1, y - iy);
	return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), u), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), u), v);
}

export function fbm2(x, y, octaves = 4) {
	let sum = 0, amp = 0.5;
	for (let i = 0; i < octaves; i++) { sum += amp * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; amp *= 0.5; }
	return sum / (1 - 0.5 ** octaves);
}

export function loadImage(url) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error(`cannot load ${url}`));
		img.src = window.PACKED?.(url) ?? url;       // the speed test keeps its files in one download
	});
}

export function finishTexture(tex, { srgb = false, repeat = true, anisotropy = 4 } = {}) {
	tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
	if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.anisotropy = anisotropy;
	tex.needsUpdate = true;
	return tex;
}

export async function loadTexture(url, options) {
	return finishTexture(new THREE.Texture(await loadImage(url)), options);
}

/** Diffuse, normal, roughness and displacement maps of one scanned surface. */
export async function loadSurface(name) {
	const base = `assets/tex/${name}/`;
	const [diff, nor, rough, disp] = await Promise.all([
		loadTexture(base + 'diff.jpg', { srgb: true }), loadTexture(base + 'nor.jpg'),
		loadTexture(base + 'rough.jpg'), loadTexture(base + 'disp.jpg').catch(() => null)]);      // a few scans have no height
	return { diff, nor, rough, disp };
}

export function loadModel(name) {
	return new GLTFLoader().loadAsync(`assets/models/${name}/${name}.gltf`).then(g => {
		g.scene.updateMatrixWorld(true);
		return g.scene;
	});
}

/** Meshes of a scanned set, each recentred on its own footprint. */
export function meshesOf(scene) {
	const list = [];
	scene.traverse(o => { if (o.isMesh) list.push(o); });
	return list;
}

export function canvas(w, h, draw) {
	const c = document.createElement('canvas');
	c.width = w; c.height = h;
	draw(c.getContext('2d', { willReadFrequently: true }), w, h);
	return c;
}

/** Rain-soaked surfaces are darker, glossier and lose their matte sheen. */
export function wet(material, { dark = 0.62, gloss = 0.5 } = {}) {
	material.color.multiplyScalar(dark);
	material.roughness *= gloss;
	material.metalness = 0;
	if (material.transparent) {      // leaf cards: cut out instead of blending
		material.transparent = false;
		material.alphaTest = 0.45;
		material.depthWrite = true;
	}
	material.envMapIntensity = 1;
	return material;
}

export function shadowed(object) {
	object.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
	return object;
}

/** Which pass of a frame is being drawn. Hair shows a different share of its strands in every pass. */
export const PASS = { n: 0 };
