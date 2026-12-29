import * as THREE from 'three';
import { V, mat, mesh } from '../src/kit.js';
import { place, model, letters } from '../src/place.js';
export default async film => {
	const scene = new THREE.Scene(), P = await place(film, scene, new URLSearchParams(location.search).get('place') ?? 'ballroom', { shadow: 2, center: V(0, .5, -2.5) });
	const b = (await model('marble_bust_01')).clone(); b.scale.setScalar(2); b.position.set(-.35, 0, -2.8); scene.add(b);
	mesh(new THREE.SphereGeometry(.25, 64, 48), new THREE.MeshStandardMaterial({ metalness: 1, roughness: .08, color: 0xffffff }), { at: [.45, .25, -2.3], parent: scene });
	mesh(new THREE.SphereGeometry(.15, 64, 48), new THREE.MeshStandardMaterial({ roughness: .9, color: 0xbbbbbb }), { at: [.1, .15, -1.9], parent: scene });
	const L = await letters('3D', new THREE.MeshPhysicalMaterial({ color: 0xff4a12, roughness: .35, clearcoat: 1 }), { size: .4 }); L.position.set(.4, 0, -3.2); scene.add(L);
	return { duration: 2, scene, update: (t, s) => P.update(t, s), camera: t => ({ eye: V(.3 * t, 1.1, 1.6), target: V(0, .6, -2.6), fov: 34, aperture: .02 }), grade: () => ({ vignette: .2, grain: .02 }) };
};
