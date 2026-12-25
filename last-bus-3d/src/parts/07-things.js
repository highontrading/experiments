import * as THREE from 'three';
import { clamp, mix, rng, smooth } from '../util.js';
import { own } from '../moves.js';

/** Things that only Part 7 needs: the ribbon that is still tied, dust in the air, kneeling. */
const V = (...a) => new THREE.Vector3(...a);

/** A flat strip through points; side(t) is the direction of its width. */
export function strip(points, side, { width = .012, color = 0x8a0f14, wet = 1, n = 90 } = {}) {
	const curve = new THREE.CatmullRomCurve3(points.map(p => V(...p))), pos = [], idx = [];
	for (let i = 0; i <= n; i++) { const t = i / n, c = curve.getPoint(t), s = V(...side(t)).normalize(); for (const k of [-1, 0, 1]) { const p = c.clone().addScaledVector(s, k * width / 2); pos.push(p.x, p.y, p.z); } if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
	const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: wet ? .22 : .42, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color(.6, .1, .1) })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}

const round = (R, k = 1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.283; return [R * Math.sin(a), -R * k * (1 - Math.cos(a)), 0]; });
const knot = () => { const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: 0x7c0d12, roughness: .25 }); for (const [x, y, z, s, a] of [[0, 0, 0, .0062, .3], [.003, -.002, .002, .0050, 1.1], [-.003, .001, -.001, .0052, 2.0]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), m); b.position.set(x, y, z); b.scale.set(s * 1.25, s * .85, s); b.rotation.z = a; b.castShadow = true; g.add(b); } return g; };

/** The band on her wrist, for hold('R', ..): it runs round the arm just behind the hand. */
export function band(R = .031) { const g = new THREE.Group(), n = 18, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.283; return [0, R * .82 * Math.cos(a), R * Math.sin(a)]; }); g.add(strip(pts, () => [1, 0, 0], { width: .013 })); g.add(strip(pts.map(([, y, z]) => [.004, y * 1.05, z * 1.05]), () => [1, 0, 0], { width: .011 })); return g; }

/** What hangs from the band: a length of ribbon, and at its end the small loop that held a boy's wrist, still knotted. Origin at the top. .drop(t) lets water fall from it every `every` seconds. */
export function emptyLoop(length = .15, R = .029) {
	const g = new THREE.Group(), swing = new THREE.Group(); g.add(swing);
	swing.add(strip([[0, 0, 0], [.004, -length * .35, .003], [-.003, -length * .7, -.002], [0, -length, 0]], t => [Math.cos(.4 + t * 2.2), 0, Math.sin(.4 + t * 2.2)]));
	const loop = new THREE.Group(); loop.position.y = -length; loop.rotation.y = .35; swing.add(loop);
	loop.add(strip(round(R, 1.08), t => [.10 * Math.sin(t * 6.283), .12, 1])); loop.add(knot());
	for (const s of [-1, 1]) loop.add(strip([[0, 0, 0], [s * .012, .006, .004], [s * .023, -.004, .008], [s * .029, -.024, .008], [s * .031, -.044, .005]], t => [.35 * s, .15, 1], { width: .011 }));
	const water = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ea, roughness: .02, transparent: true, opacity: .55, clearcoat: 1 }), drops = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(.0034, 16, 12), water); d.frustumCulled = false; g.add(d); return d; });
	for (const [x, y] of [[-.020, -.040], [.012, -.056], [.024, -.024], [-.026, -.022]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.0020, 12, 8), water); b.position.set(x, y, .006); loop.add(b); }
	const low = -length - R * 2.16 - .003;
	g.set = (t, every = 1.55, first = .5) => { swing.rotation.set(.030 * Math.sin(t * 2.1 + 1), .16 * Math.sin(t * .75), .045 * Math.sin(t * 2.5)); const c = (t - first + every * 9) % every, k = c / every; const [a, b] = drops; a.scale.setScalar(.3 + .8 * k); a.position.set(-.045 * Math.sin(t * 2.5) * low * -1, low - .001 * k, 0); const fall = 4.9 * c * c; b.visible = fall < 1.6; b.scale.set(.9, 1.35, .9); b.position.set(0, low - .004 - fall, 0); };
	g.set(0); return g;
}

/** Soft clouds of dust. list: [{ at, v, born, size, grow, life, k }], one seed each; .set(t) */
export function dust(list, { color = [.95, .74, .52], light = 1 } = {}) {
	const g = new THREE.Group(), plane = new THREE.PlaneGeometry(1, 1), all = list.map((d, i) => {
		const u = { k: { value: 0 }, size: { value: 1 }, seed: { value: i * 3.71 }, age: { value: 0 }, tint: { value: V(...color).multiplyScalar(light * (d.tone ?? 1)) } };
		const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
			vertexShader: 'varying vec2 q; uniform float size; void main() { q = position.xy * 2.; vec4 c = modelViewMatrix * vec4( 0., 0., 0., 1. ); c.xy += position.xy * size; gl_Position = projectionMatrix * c; }',
			fragmentShader: `varying vec2 q; uniform float k, seed, age; uniform vec3 tint;
				float h( vec2 p ) { vec3 a = fract( vec3( p.xyx ) * .1031 ); a += dot( a, a.yzx + 33.33 ); return fract( ( a.x + a.y ) * a.z ); }
				float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1. ), f.x ), f.y ); }
				void main() { vec2 p = q * 1.7 + seed; float c = n( p + age * .25 ) * .55 + n( p * 2.1 - age * .2 ) * .30 + n( p * 4.7 ) * .15, r = length( q );
					float a = smoothstep( 1., .15, r + ( c - .5 ) * .9 ) * smoothstep( 1., .82, r ); gl_FragColor = vec4( tint * ( .55 + .75 * c + .12 * q.y ), a * k ); }` }));
		m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.renderOrder = 5; g.add(m); return [d, m, u];
	});
	g.set = t => { for (const [d, m, u] of all) { const a = t - d.born; m.visible = a > 0 && a < d.life; if (!m.visible) continue; const q = 1 - Math.exp(-a * 1.6); m.position.set(d.at[0] + d.v[0] * q, d.at[1] + d.v[1] * q, d.at[2] + d.v[2] * q); u.size.value = d.size + d.grow * q; u.age.value = a; u.k.value = d.k * smooth(0, .12, a) * (1 - smooth(d.life * .35, d.life, a)); } };
	return g;
}

/** The dust behind a jeep that brakes: x(t) is where it is, z(x) the middle of the road, y(x, z) the ground. */
export function brakeDust(x, z, y, until) {
	const r = rng(12), list = [];
	for (let i = 0; i < 46; i++) { const b = until * 1.05 * (i / 46) ** .8 + .02 * r(), X = x(b) + (r() < .5 ? 1.0 : -1.05) - .2 * r(), s = r() < .5 ? -1 : 1, Z = z(X) + s * (.72 + .15 * r()); list.push({ at: [X, y(X, Z) + .12, Z], v: [.6 + 1.5 * r(), .35 + .6 * r(), s * (.3 + .9 * r())], born: b, size: .35 + .3 * r(), grow: 1.1 + 1.3 * r(), life: 2.6 + 2.2 * r(), k: .20 + .20 * r() }); }
	return dust(list, { color: [.90, .66, .44], light: .85 });
}

/** On both knees; k = 0 stands, 1 is down. rise: height of the hips when standing. */
export function kneel(at, turn, k, rise, { back = 0, lean = .25 } = {}) {
	const p = own(at, turn), s = smooth(0, 1, k), y = mix(rise, .43 - .10 * back, s), foot = x => p(x, .03 * s, mix(0, -.36, smooth(.15, .85, k))).toArray();
	return { at: [at.x ?? at[0], at.y ?? at[1], at.z ?? at[2]], turn, hips: p(0, y, mix(0, -.02 - .10 * back, s)).toArray(), feet: [foot(.10), foot(-.10)], footPitch: 1.15 * s, knees: V(0, -.35 * s, 1).applyAxisAngle(V(0, 1, 0), turn).toArray(), lean: [lean * s + .35 * Math.sin(Math.PI * clamp(k)), 0, 0] };
}

/** Bones of the standing body: height of the hips. */
export const hipsOf = a => a.head[a.index['upperleg01.L']].y;

/** The hanging end of the scarf a little further from the body, so that the coat does not come through it when she leans forward. Once for each person. */
export function loosen(person, by = .016) {
	const g = person.group.getObjectByName('shawl').geometry; if (g.userData.loose) return; g.userData.loose = true;
	const p = g.attributes.position; g.computeBoundingBox(); const { min, max } = g.boundingBox, top = max.y - .16;
	for (let i = 0; i < p.count; i++) { const k = smooth(top, top - .08, p.getY(i)); if (p.getZ(i) > (min.z + max.z) / 2) p.setZ(i, p.getZ(i) + by * k); }
	p.needsUpdate = true;
}
