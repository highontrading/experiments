import * as THREE from 'three';
/** The cliche: bright shapes turning in an empty room. */
export default async () => {
	const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8f97b8);
	const m = (c) => new THREE.MeshLambertMaterial({ color: c }), add = (g, c, x, y, z, s) => { const o = new THREE.Mesh(g, m(c)); o.position.set(x, y, z); o.userData.s = s; o.userData.y = y; scene.add(o); return o; };
	const all = [add(new THREE.BoxGeometry(1.25, 1.25, 1.25), 0x7a5cff, -.75, .95, 0, 1.6), add(new THREE.TorusGeometry(.72, .27, 20, 48), 0xff5fa8, .85, 2.35, -.4, -1.9), add(new THREE.ConeGeometry(.72, 1.35, 32), 0x35c6ff, .95, -.55, .1, 2.2), add(new THREE.SphereGeometry(.62, 32, 24), 0xffc83a, -.95, -1.15, .2, 1.2), add(new THREE.IcosahedronGeometry(.6, 0), 0x3fe0a0, -1.05, 2.9, -.6, -2.4)];
	scene.add(new THREE.AmbientLight(0xffffff, 2.1)); const l = new THREE.DirectionalLight(0xffffff, .7); l.position.set(0, 2, 6); scene.add(l);
	return { duration: 6, shutter: .2, scene, clear: 0x8f97b8, update(t) { all.forEach((o, i) => { o.rotation.set(t * o.userData.s * .7, t * o.userData.s, 0); o.position.y = o.userData.y + .1 * Math.sin(t * 2 + i); }); }, camera: () => ({ eye: new THREE.Vector3(0, .8, 7.6), target: new THREE.Vector3(0, .8, 0), fov: 46 }), grade: () => ({ exposure: .62, bloom: 0, vignette: 0, grain: 0, saturation: 1, contrast: 1 }) };
};
