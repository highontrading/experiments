import * as THREE from 'three';
import { painting, plain } from '../room.js';
import { PASS, noise2, rng } from '../util.js';

/** Things that only Part 6 needs: the red ribbon from wrist to wrist, an old clock, drops of water. */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), RED = 0xa01218;
const satin = wet => new THREE.MeshPhysicalMaterial({ color: wet ? 0x8a0d14 : RED, roughness: wet ? .16 : .45, clearcoat: wet ? .8 : 0, clearcoatRoughness: .12, side: THREE.DoubleSide, sheen: wet ? 0 : .5, sheenColor: new THREE.Color(.6, .1, .1) });

/** A flat strip through points that can move every pass: strip.set(points, up). */
export function strip(width, material, n = 60) {
	const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array((n + 1) * 9), 3), idx = [];
	for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
	g.setAttribute('position', pos); g.setIndex(idx);
	const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
	m.set = (points, up = [0, 1, 0], twist = .5) => {
		const c = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : V(...p))), U = V(...up);
		for (let i = 0; i <= n; i++) {
			const t = i / n, p = c.getPoint(t), d = c.getTangent(t), s = d.clone().cross(U); if (s.lengthSq() < 1e-5) s.set(1, 0, 0); s.normalize().applyAxisAngle(d, twist * Math.sin(t * 9));
			for (const k of [-1, 0, 1]) pos.setXYZ(i * 3 + k + 1, p.x + s.x * k * width / 2, p.y + s.y * k * width / 2, p.z + s.z * k * width / 2);
		}
		pos.needsUpdate = true; g.computeVertexNormals(); return m;
	};
	return m;
}

/**
 * A ribbon tied round a wrist, for actor.hold(side, tie(..)): in the hand's frame x runs along the fingers and z out of the palm. ry, rz: half width and half thickness of the wrist.
 * bow: two loops and two short ends; without it a small tight knot. The long ribbon leaves from tie.from (a point of the group).
 */
export function tie({ x = -.062, ry = .024, rz = .018, width = .011, bow = true, wet = false, side = -1, loop = false } = {}) {
	const g = new THREE.Group(), m = satin(wet), q = new THREE.Group(); g.add(q); q.position.x = x;
	const turns = loop ? 1 : 2;
	for (let k = 0; k < turns; k++) {                                // the band
		const n = 48, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), b = .0018 * Math.sin(a * 2 + k * 2) + k * .004; for (const e of [-1, 0, 1]) pos.push(b + e * width / 2, (ry + .0012 * k + (e ? 0 : .0006)) * c, (rz + .0012 * k + (e ? 0 : .0006)) * s); }
		for (let i = 0; i < n; i++) for (const e of [0, 1]) { const a = i * 3 + e; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
		const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals(); const o = new THREE.Mesh(b, m); o.castShadow = o.receiveShadow = true; q.add(o);
	}
	const top = side * (rz + .004), out = side, knot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(.0068, .0058, .0045), m); knot.position.set(.002, 0, top); knot.castShadow = knot.receiveShadow = true; q.add(knot);
	const piece = (pts, w = width) => q.add(strip(w, m, 40).set(pts, [1, 0, 0], .25));
	g.loops = [];
	if (bow) {
		for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(.002, 0, top); q.add(h); const l = strip(width * 1.05, m, 44).set([[0, 0, 0], [.004, s * .012, out * .010], [.003, s * .027, out * .011], [-.001, s * .033, out * .004], [-.004, s * .024, out * -.001], [-.002, s * .010, out * .001], [0, 0, 0]], [1, 0, 0], .15); l.castShadow = l.receiveShadow = false; h.add(l); g.loops.push(h); }
		piece([[.002, 0, top], [.012, .010, top + out * .003], [.026, .017, top - out * .001], [.040, .020, top - out * .006]]); piece([[.002, 0, top], [.011, -.010, top + out * .003], [.024, -.019, top], [.034, -.026, top - out * .007]]);
	} else { piece([[.002, 0, top], [.010, .009, top + out * .003], [.020, .014, top]]); piece([[.002, 0, top], [.010, -.008, top + out * .003], [.017, -.013, top]]); }
	g.from = V(x + .002, 0, top); g.material = m; g.band = q; return g;
}

/** The long part between two ties. sag in metres. Call .follow(a, b, t) in tick. */
export function between(world, { sag = .10, wet = false } = {}) {
	const m = strip(.011, satin(wet)), stage = world.stage ?? world.root; stage.add(m); world.props.push(m);
	return Object.assign(m, { follow(a, b, t = 0, floor = null) {
		const [p, q] = [a, b].map(x => x.isVector3 ? x : (x.updateWorldMatrix(true, true), stage.worldToLocal(x.localToWorld(x.from.clone())))), pts = [];
		for (let i = 0; i <= 8; i++) { const k = i / 8, c = p.clone().lerp(q, k); c.y -= sag * 4 * k * (1 - k); c.x += .012 * Math.sin(k * 7 + 1) * 4 * k * (1 - k); c.z += (.010 * Math.sin(k * 9) + .004 * Math.sin(t * 1.3 + k * 5)) * 4 * k * (1 - k); if (floor !== null) c.y = Math.max(c.y, floor + .002); pts.push(c); }
		return m.set(pts);
	} });
}

/** The wet ribbon hanging from a wrist, the empty loop that was round his wrist still tied at its end. follow(tie, t) */
export function hanging(world, { long = .36 } = {}) {
	const stage = world.stage ?? world.root, m = strip(.011, satin(true)), end = tie({ x: 0, ry: .027, rz: .025, wet: true, loop: true }), holder = new THREE.Group(); holder.add(end); end.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0))); stage.add(m, holder); world.props.push(m, holder);
	const drops = Array.from({ length: 4 }, () => { const d = drop(.0032); stage.add(d); world.props.push(d); return d; });
	return { end: holder, follow(a, t) {
		a.updateWorldMatrix(true, true); const p = stage.worldToLocal(a.localToWorld(a.from.clone())), w = .035 * Math.sin(t * 1.9) * Math.exp(-t * .16), at = k => V(p.x + w * k * k * .6, p.y - long * k, p.z + w * k * k + .004 * Math.sin(k * 8)), pts = []; for (let i = 0; i <= 8; i++) pts.push(at(i / 8));
		m.set(pts, [1, 0, 0], .7);
		const e = at(1); holder.position.set(e.x, e.y - .029, e.z); holder.rotation.set(0, .95 + .25 * Math.sin(t * .9), 0); 
		// a drop grows on the lowest point, then falls
		drops.forEach((d, i) => { const T = 1.45, q = (t + i * T) % (T * drops.length), low = V(e.x, e.y - .058, e.z); d.visible = q < 1.9; const f = Math.max(0, q - 1.1); d.scale.set(1, f > 0 ? 1.35 : 1, 1).multiplyScalar(Math.min(1, .25 + q * .7)); d.position.copy(low); d.position.y -= 4.9 * f * f; if (d.position.y < .02) d.visible = false; });
	} };
}

/** A bead of water. */
export function drop(r = .003) {
	const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), new THREE.MeshPhysicalMaterial({ color: 0x4a5a5c, roughness: .16, metalness: 0, transparent: true, opacity: .38, clearcoat: 1, clearcoatRoughness: .12, specularIntensity: 1, ior: 1.5, depthWrite: false })); m.castShadow = false; m.receiveShadow = false; return m;
}

/** An old wall clock with a wooden ring, facing +z. set(hours); dissolve(a, b, k) shows one time through the other. */
export function clock(wood, R = .15) {
	const g = new THREE.Group(), add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
	const face = painting(1024, 1024, (c, w) => {
		c.fillStyle = '#cdc09a'; c.fillRect(0, 0, w, w); const e = rng(17); for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(${80 + 40 * e()},${55 + 20 * e()},20,${.05 * e()})`; c.beginPath(); c.arc(e() * w, e() * w, 20 + 190 * e() ** 2, 0, 7); c.fill(); }
		const v = c.createRadialGradient(512, 512, 330, 512, 512, 520); v.addColorStop(0, 'rgba(70,42,14,0)'); v.addColorStop(1, 'rgba(70,42,14,.55)'); c.fillStyle = v; c.fillRect(0, 0, w, w);
		c.fillStyle = '#191410'; for (let i = 0; i < 60; i++) { c.save(); c.translate(512, 512); c.rotate(i * Math.PI / 30); c.fillRect(i % 5 ? -2 : -6, -474, i % 5 ? 4 : 12, i % 5 ? 22 : 40); c.restore(); }
		c.font = '700 118px FreeSerif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) c.fillText(i, 512 + 362 * Math.sin(i * Math.PI / 6), 518 - 362 * Math.cos(i * Math.PI / 6));
		c.strokeStyle = 'rgba(40,26,12,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(250, 70); c.lineTo(330, 260); c.lineTo(300, 420); c.stroke();
	});
	add(new THREE.CylinderGeometry(R * 1.10, R * 1.14, .03, 64).rotateX(Math.PI / 2), wood, 0, 0, .015); add(new THREE.CircleGeometry(R * .95, 64), plain(0xffffff, .55, 0, { map: face }), 0, 0, .031); add(new THREE.TorusGeometry(R * 1.02, R * .115, 20, 90), wood, 0, 0, .032);
	const ink = plain(0x0e0b09, .4), pair = [[.50, .060], [.80, .042]].map(([l, w], i) => { const h = new THREE.Group(); h.position.z = .040 + i * .005; g.add(h); const s = new THREE.Shape(); s.moveTo(-w * R / 2, -R * .14); s.lineTo(w * R / 2, -R * .14); s.lineTo(w * R * .62, R * l * .62); s.lineTo(0, R * l); s.lineTo(-w * R * .62, R * l * .62); add(new THREE.ExtrudeGeometry(s, { depth: .0016, bevelEnabled: false }), ink, 0, 0, 0, h); return h; });
	add(new THREE.CylinderGeometry(R * .05, R * .05, .012, 24).rotateX(Math.PI / 2), plain(0x8a6a34, .35, .9), 0, 0, .046);
	const glass = add(new THREE.CircleGeometry(R * .94, 64), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .07, roughness: .05, color: 0xffffff, depthWrite: false }), 0, 0, .056); glass.castShadow = glass.receiveShadow = false;
	g.set = h => { pair[0].rotation.z = -h % 12 / 12 * 2 * Math.PI; pair[1].rotation.z = -(h % 1) * 2 * Math.PI; };
	g.dissolve = (a, b, k) => g.set((PASS.n * .618034 + .31) % 1 < k ? b : a); g.set(11); return g;
}

/** Wet prints on the uneven bank, lying in the slope of the ground. Each is a little larger than life so that it reads from above. */
export function lay(prints, stand, up = .012) {
	for (const f of prints.steps) { const p = f.position, y = stand(p.x, p.z).y, e = .10, n = V(stand(p.x - e, p.z).y - stand(p.x + e, p.z).y, 2 * e, stand(p.x, p.z - e).y - stand(p.x, p.z + e).y).normalize(), turn = f.rotation.y; p.y = y + up; f.quaternion.setFromUnitVectors(V(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), turn)); }
	return prints;
}
/** The wet print of a small bare foot, better drawn for looking at closely, and wet enough to shine under a low torch. */
let sole;
export function barefoot(prints) {
	sole ??= painting(512, 1024, (c, w, h) => {
		c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.filter = 'blur(5px)'; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(238, 985);
		c.bezierCurveTo(140, 985, 128, 860, 170, 760); c.bezierCurveTo(215, 640, 210, 560, 120, 440); c.bezierCurveTo(70, 350, 90, 250, 200, 235); c.bezierCurveTo(300, 222, 420, 260, 428, 370); c.bezierCurveTo(434, 480, 385, 600, 362, 740); c.bezierCurveTo(352, 860, 345, 985, 238, 985); c.fill();
		for (const [x, y, a, b, q] of [[138, 150, 50, 66, -.12], [238, 112, 33, 46, 0], [312, 132, 29, 40, .12], [376, 172, 26, 35, .22], [428, 226, 23, 30, .32]]) { c.beginPath(); c.ellipse(x, y, a, b, q, 0, 7); c.fill(); }
		c.filter = 'blur(2px)'; const r = rng(4); for (let i = 0; i < 46; i++) { const x = 90 + 350 * r(), y = 90 + 880 * r(), s = 3 + 9 * r() ** 3; c.fillStyle = r() < .55 ? '#fff' : 'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(x, y, s, s * (.6 + r()), r() * 6, 0, 7); c.fill(); }
	}, { srgb: false });
	if (!prints.fine) { prints.fine = true; for (const f of prints.steps) { Object.assign(f.material, { alphaMap: sole, roughness: .20, clearcoat: 1, clearcoatRoughness: .12, opacity: .80 }); f.material.color.setHex(0x0a0705); if (f.geometry.parameters.width < 0) { const i = f.geometry.index; for (let k = 0; k < i.count; k += 3) { const v = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, v); } i.needsUpdate = true; } f.material.needsUpdate = true; } }
	return prints;
}

/** The bulb of the house, blown smoother, with a wire that can be looked at from a hand's breadth away. */
export function filament(world, on) {
	if (!world.fine) {
		const at = world.bulbAt, near = []; world.root.traverse(o => { if (o.isMesh && o.position.distanceTo(at) < 1e-4) near.push(o); });
		const prof = new THREE.SplineCurve([[.0125, .055], [.0135, .044], [.019, .028], [.0275, .008], [.0302, -.008], [.026, -.024], [.014, -.0345], [.0001, -.037]].map(p => new THREE.Vector2(...p))).getPoints(60);
		const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: .10, roughness: .08, depthWrite: false, side: THREE.DoubleSide })); glass.position.copy(at); world.root.add(glass);
		const mist = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => p.clone().multiplyScalar(.985)), 72), new THREE.ShaderMaterial({ uniforms: { k: { value: V() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n, e; void main() { vec4 p = modelViewMatrix * vec4( position, 1. ); n = normalMatrix * normal; e = - p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, e; uniform vec3 k; void main() { float f = abs( dot( normalize( n ), normalize( e ) ) ); gl_FragColor = vec4( k * ( .06 + .9 * pow( 1. - f, 2.2 ) ), 1. ); }' })); mist.position.copy(at); world.root.add(mist);
		world.root.traverse(o => { if (o.isMesh && o.material.isMeshBasicMaterial && o.geometry.type === 'TubeGeometry') near.push(o); });
		const line = Array.from({ length: 301 }, (_, i) => { const u = i / 300, a = u * 2 * Math.PI * 34; return V(-.012 + .024 * u + .0011 * Math.cos(a), .004 + .010 * Math.sin(u * Math.PI) + .0011 * Math.sin(a), .0006 * Math.sin(a * .5)); });
		const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 1500, .00033, 6), new THREE.MeshBasicMaterial()); wire.position.copy(at); world.root.add(wire);
		world.fine = { near, glass, mist, wire, set(k) { wire.material.color.setRGB(1, .20 + .55 * k, .02 + .40 * k * k).multiplyScalar(170 * k ** 1.9 + 1); mist.material.uniforms.k.value.set(1, .22 + .42 * k, .03 + .28 * k).multiplyScalar(1.0 * k ** 1.7 + .003); } };
	}
	const { near, glass, mist, wire } = world.fine; wire.visible = on; near.forEach(o => { o.visible = !on; }); glass.visible = mist.visible = on;
}
export const flutter = (t, s = 1) => (noise2(t * 7, s) - .5);
