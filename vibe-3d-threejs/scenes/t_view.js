import * as THREE from 'three';
import { V } from '../src/kit.js';
import { place, model } from '../src/place.js';
export default async film => { const q = new URLSearchParams(location.search), scene = new THREE.Scene(), names = q.get('m').split(','), P = await place(film, scene, 'brown_photostudio_02', { shadow: 6, center: V(0, .5, 0), catcher: true }); let i = 0;
	const G = []; for (const n of names) { const g = (await model(n)).clone(), b = new THREE.Box3().setFromObject(g), s = b.getSize(V()), c = b.getCenter(V()), k = 1 / Math.max(s.x, s.y, s.z); console.warn(n + ' min ' + b.min.toArray().map(x => x.toFixed(3)) + ' max ' + b.max.toArray().map(x => x.toFixed(3))); const h = new THREE.Group(); g.position.sub(c); h.add(g); h.scale.setScalar(k); h.position.set(0, .5, -30); scene.add(h); G.push(h); i++; }
	return { duration: G.length * 2 / 24, scene, update(t, s) { P.update(t, s); const f = Math.floor(t * 24 + .01); G.forEach((g, i) => { g.position.z = i === f >> 1 ? 0 : 50; }); }, camera: t => { const f = Math.floor(t * 24 + .01) % 2; return f ? { eye: V(1.6, 1.4, 2), target: V(0, .5, 0), fov: 26 } : { eye: V(0, .5, 3.2), target: V(0, .5, 0), fov: 22 }; } }; };
