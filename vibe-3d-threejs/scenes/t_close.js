import * as THREE from 'three';
import { V } from '../src/kit.js';
import { place, model } from '../src/place.js';
export default async film => { const q = new URLSearchParams(location.search), scene = new THREE.Scene(), P = await place(film, scene, 'brown_photostudio_02', { shadow: 1, center: V(0, .05, 0) }), g = (await model(q.get('m'))).clone(), S = +(q.get('s') ?? 1), tx = q.get('t').split(',').map(Number); g.scale.setScalar(S); scene.add(g); if (q.get('hide')) g.traverse(o => { if (q.get('hide').split(',').includes(o.name)) o.visible = false; });
	const d = +(q.get('d') ?? 1); return { duration: 1, scene, update: (t, s) => P.update(t, s), camera: t => { const a = Math.round(t * 24 - .3) * .7 - .7; return { eye: V(tx[0] + Math.sin(a) * d, tx[1] + d * .25, tx[2] + Math.cos(a) * d), target: V(...tx), fov: 30 }; } }; };
