import * as THREE from 'three';
import { plain, surface } from '../room.js';
import { canvas, finishTexture, loadImage, mix, noise2, rng } from '../util.js';

/** Things that only Part 10 needs: hair and cloth that float, bubbles, a white torch under water, tears, the names on the dam and the flowers in front of them. */
const V = (...a) => new THREE.Vector3(...a);

const DRIFT = /* glsl */`
	uniform float driftTime, driftK;
	// A strand that hangs down from A is laid along an arc that rises towards h. c: its middle here, s: metres along it, from..to: angles over the horizon, was: the angle it had.
	void arc( inout vec3 p, inout vec3 n, vec3 A, vec3 c, vec3 h, float s, float from, float to, float was, float L ) {
		float k = ( to - from ) / L, a = from + k * s, r = a - was; vec3 up = vec3( 0., 1., 0. ), ax = normalize( cross( h, up ) );
		vec3 o = p - c, q = o * cos( r ) + cross( ax, o ) * sin( r ) + ax * dot( ax, o ) * ( 1. - cos( r ) );
		vec3 m = n * cos( r ) + cross( ax, n ) * sin( r ) + ax * dot( ax, n ) * ( 1. - cos( r ) );
		vec3 at = A + h * ( sin( a ) - sin( from ) ) / k + up * ( cos( from ) - cos( a ) ) / k + ax * .045 * s / L * sin( s * 13. - driftTime * 1.5 );
		p = mix( p, at + q, driftK ); n = normalize( mix( n, m, driftK ) );
	}`;
const PLAIT = `if ( p.y < 1.285 && p.z > .045 && p.x > .06 ) { float d = 1.285 - p.y, s = d * 1.25;
	vec3 c = vec3( .092 + .068 * exp( - pow( d / .10, 1.4 ) ), p.y, .181 - .112 * exp( - pow( d / .065, 1.25 ) ) ), A = vec3( .160, 1.285, .069 );
	arc( p, n, A, c, normalize( vec3( .55, 0., .75 ) ), s, -.87, 1.15 + .30 * sin( driftTime * .7 ), mix( -.87, -1.571, smoothstep( 0., .15, s ) ), .36 ); }`;
const HOOK = {
	braid: PLAIT, plaits: PLAIT,
	shawl: `if ( p.y < 1.235 && p.x < -.025 && p.z > .03 ) { float d = 1.235 - p.y, s = d * 1.1;
		vec3 c = vec3( -.080, p.y, .178 - .062 * exp( - pow( d / .07, 1.3 ) ) ), A = vec3( -.080, 1.235, .116 );
		arc( p, n, A, c, normalize( vec3( -.62, 0., .70 ) ), s, -1.0, .95 + .35 * sin( driftTime * .6 + 1. ), mix( -1.0, -1.571, smoothstep( 0., .12, s ) ), .31 ); }`,
	uniform: `if ( scalp > PIECE - .5 && scalp < PIECE + .5 && p.y < 1.02 && abs( p.x ) < .30 ) { float d = ( 1.02 - p.y ) / .30, a = atan( p.x, p.z );
		vec2 o = normalize( p.xz - vec2( 0., .03 ) ); float w = .5 + .5 * sin( a * 3. + driftTime * 1.1 + d * 2. );
		p.xz += o * d * d * ( .035 + .070 * w ) * driftK; p.y += d * d * ( .03 + .05 * w ) * driftK; }`,
	pallu: `{ float d = clamp( ( 1.10 - p.y ) / .45, 0., 1. ); p.z += ( p.z < 0. ? -1. : .15 ) * d * d * ( .10 + .05 * sin( driftTime * .9 + p.y * 9. + p.x * 6. ) ) * driftK; p.y += .07 * d * d * driftK; p.x += .03 * d * sin( driftTime * .7 + p.y * 7. ) * driftK; }`,
};

/** Let the plait, the shawl, the coat and loose hair of an actor float. Returns { set(t, k) }, k 0..1. Do it once for an actor of its own (its materials are changed). */
export function adrift(actor, { piece = 1, hair = true } = {}) {
	if (actor.drift) return actor.drift;
	const u = { driftTime: { value: 0 }, driftK: { value: 1 } };
	for (const [key, code] of Object.entries(HOOK)) {
		const mesh = actor.group.children.find(m => m.name === key); if (!mesh || (key === 'uniform' && !mesh.geometry.attributes.scalp)) continue;
		const m = mesh.material = Object.assign(mesh.material.clone(), { defines: { ...mesh.material.defines } }), old = actor.materials[key], own = old.onBeforeCompile, name = old.customProgramCacheKey();
		m.onBeforeCompile = (s, r) => {
			own.call(m, s, r); Object.assign(s.uniforms, u);
			s.vertexShader = s.vertexShader.replace('void main() {', `${DRIFT}\n${key === 'uniform' && !/attribute float scalp/.test(s.vertexShader) ? 'attribute float scalp;' : ''}
				void drift( inout vec3 p, inout vec3 n ) { ${code.replaceAll('PIECE', piece.toFixed(1))} }\nvoid main() { vec3 floatP = position, floatN = normal; drift( floatP, floatN );`)
				.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = floatN;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += floatP - position;');
		};
		m.customProgramCacheKey = () => 'adrift' + key + piece + name;
	}
	if (hair) actor.wisps = wisps(actor, u);
	return actor.drift = { set(t, k = 1) { u.driftTime.value = t; u.driftK.value = k; } };
}

/** Locks that have come loose and stand in the water around the head. */
function wisps(actor, u) {
	const roots = actor.group.children.find(m => m.name === 'hair').geometry.attributes.position, r = rng(17), pos = [], nor = [], way = [], uv = [], idx = [], base = actor.head[actor.index.head], N = 11;
	for (let l = 0; l < 170; l++) {
		let p; do p = V().fromBufferAttribute(roots, Math.floor(r() * roots.count)); while (p.y < 1.452 || (p.z > .10 && p.y < 1.50));
		const out = p.clone().sub(V(0, 1.45, .03)).normalize(), long = .10 + .24 * r() ** 1.3, phase = r() * 6.3, side = V(r() - .5, .3 * r(), r() - .5), curl = (r() - .5) * 5;
		for (let k = 0; k < 13; k++) {
			const a = p.clone().add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(.012)), d = out.clone().multiplyScalar(.8).addScaledVector(side, .9).add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(.22)).normalize(), step = long * (.7 + .5 * r()) / N, first = pos.length / 3;
			for (let i = 0; i <= N; i++) {
				const s = i / N, w = d.clone().cross(out).normalize().multiplyScalar(.00055 * (1 - .7 * s)); if (!w.lengthSq()) w.set(.0003, 0, 0);
				for (const e of [-1, 1]) { pos.push(a.x - base.x + e * w.x, a.y - base.y + e * w.y, a.z - base.z + e * w.z); nor.push(out.x, out.y, out.z); way.push(s, phase + k * .05); uv.push(s, 0); }
				if (i < N) idx.push(first + i * 2, first + i * 2 + 1, first + i * 2 + 2, first + i * 2 + 1, first + i * 2 + 3, first + i * 2 + 2);
				d.add(V(0, .16, 0)).add(V(Math.cos(s * curl * 2 + phase), 0, Math.sin(s * curl * 2 + phase)).multiplyScalar(.16)).normalize(); a.addScaledVector(d, step);
			}
		}
	}
	const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['way', way, 2], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(idx);
	const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(.012, .009, .008), roughness: .42, side: THREE.DoubleSide });
	m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float driftTime, driftK; attribute vec2 way;')
		.replace('#include <begin_vertex>', `#include <begin_vertex>
			transformed += vec3( sin( driftTime * .9 + way.y + way.x * 3.2 ), .35 * sin( driftTime * .7 + way.y * 2. ), cos( driftTime * .8 + way.y * 1.7 + way.x * 2.6 ) ) * .042 * way.x * way.x;`); };
	const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; return mesh;
}

/** Air that rises from a point. from(t): where it came out at that second; rate a second, between a and b. set(t) */
export function bubbles(world, from, { rate = 9, a = 0, b = 99, size = 1, seed = 1, spread = .03, speed = .42 } = {}) {
	const n = Math.min(240, Math.ceil((Math.min(b, 12) - a) * rate)), r = rng(seed), seeds = Array.from({ length: n }, (_, i) => [a + (i + r()) / rate, r() * 6.3, (.0014 + .0085 * r() ** 4) * size, r() - .5, r() - .5, r() - .5]);
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { tint: { value: V(.10, .16, .16) } },
		vertexShader: 'varying vec3 vN, vE; void main() { vec4 q = modelViewMatrix * instanceMatrix * vec4( position, 1. ); vN = normalize( normalMatrix * mat3( instanceMatrix ) * normal ); vE = normalize( - q.xyz ); gl_Position = projectionMatrix * q; }',
		fragmentShader: 'varying vec3 vN, vE; uniform vec3 tint; void main() { vec3 n = normalize( vN ); float f = 1. - abs( dot( n, normalize( vE ) ) ); float s = smoothstep( .93, .99, dot( n, normalize( vec3( -.3, .85, .45 ) ) ) ) + .5 * smoothstep( .95, .99, dot( n, normalize( vec3( .3, -.8, .4 ) ) ) ); gl_FragColor = vec4( tint * ( .10 + 1.4 * pow( f, 2.6 ) + 5. * s ), 1. ); }' });
	const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), m, n), M = new THREE.Matrix4(); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.stage.add(mesh); world.props.push(mesh);
	mesh.set = (t, k = 1) => { m.uniforms.tint.value.set(.10, .16, .16).multiplyScalar(k); seeds.forEach(([at, ph, s, x, y, z], i) => { const age = t - at; if (age < 0) { M.makeScale(0, 0, 0); } else { const p = from(at), v = speed * (.6 + 45 * s); M.makeScale(s, s * (.82 + .1 * Math.sin(t * 9 + ph)), s); M.setPosition(p.x + x * spread + .014 * Math.sin(age * 7 + ph) * Math.min(1, age * 3), p.y + y * spread + v * age, p.z + z * spread + .014 * Math.cos(age * 6 + ph) * Math.min(1, age * 3)); } mesh.setMatrixAt(i, M); }); mesh.instanceMatrix.needsUpdate = true; };
	return mesh;
}

/** A torch that burns under water. set(from, to, k) after street.refresh(). */
export function deepTorch(world, { power = 60, cone = .20, color = [.88, .96, 1], beam = 26, lens = 0 } = {}) {
	const L = new THREE.SpotLight(new THREE.Color(...color), power, 40, cone, .5, 2), near = new THREE.PointLight(new THREE.Color(...color), 0, 5, 2), s = world.under;
	L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.camera.near = .12; L.shadow.camera.far = 26; L.shadow.bias = -.002; L.shadow.normalBias = .01; s.add(L, L.target, near); world.props.push(L, L.target, near);
	const g = { at: V(), color: V(...color), dir: V(0, 0, 1), cone: Math.cos(cone * .85) }, ball = lens ? new THREE.Mesh(new THREE.SphereGeometry(lens, 16, 12), new THREE.MeshBasicMaterial()) : null; if (ball) { s.add(ball); world.props.push(ball); }
	return { light: L, near, glow: g, ball, set(from, to, k = 1) {
		L.position.copy(from); L.target.position.copy(to); L.target.updateMatrixWorld(); L.intensity = power * k; near.position.copy(from); near.intensity = power * .010 * k; L.visible = near.visible = k > .001;
		g.at.copy(from); g.dir.copy(to).sub(from).normalize(); g.color.set(...color).multiplyScalar(beam * k); if (ball) { ball.position.copy(from); ball.material.color.setRGB(...color.map(v => v * 420 * k)); }
		const list = world.street.glows; if (!list.includes(g)) { if (list.length > 11) list.length = 11; list.push(g); } } };
}

/** A small light without a shadow, for a face. */
export function key(world, at, power, color = [1, .62, .28], reach = 4) { const l = new THREE.PointLight(new THREE.Color(...color), power, reach, 2); l.position.set(...at); world.stage.add(l); world.props.push(l); return l; }

/** A tear on somebody's cheek: tear.set(k), k 0 at the eye .. 1 at the jaw. side: 1 their left. The face is taken as it is with these shapes. */
export function tear(actor, side = 1, shapes = {}) {
	const skin = actor.group.children.find(m => m.name === 'skin').geometry, g = skin.clone(), p = g.attributes.position = skin.attributes.position.clone();
	for (const [k, v] of Object.entries(shapes)) { const q = skin.attributes['to_' + k]; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + v * q.getX(i), p.getY(i) + v * q.getY(i), p.getZ(i) + v * q.getZ(i)); }
	g.boundingSphere = null; g.boundingBox = null; const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), eye = actor.head[actor.index['eye.L']], path = [], base = actor.head[actor.index.head];
	for (let i = 0; i <= 24; i++) { const s = i / 24, x = side * (eye.x + .002 + .009 * s + .0016 * Math.sin(s * 7)), y = eye.y - .0125 - .052 * s; ray.set(V(x, y, .4), V(0, 0, -1)); const h = ray.intersectObject(mesh)[0]; path.push(h ? h.point.addScaledVector(h.face.normal, .0002).sub(base) : V(x, y, .12).sub(base)); }
	const c = new THREE.CatmullRomCurve3(path), wet = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .04, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false }), group = new THREE.Group();
	const tube = new THREE.TubeGeometry(c, 60, .0008, 8), trail = new THREE.Mesh(tube, wet), drop = new THREE.Mesh(new THREE.SphereGeometry(.0017, 20, 14).scale(.9, 1.35, .75), wet); group.add(trail, drop); actor.attach('head', group);
	group.set = k => { group.visible = k > 0; drop.position.copy(c.getPoint(Math.min(1, Math.max(0, k)))); tube.setDrawRange(0, Math.floor(60 * Math.min(1, k)) * 48); }; group.set(0); return group;
}

/** The inside of a mouth. The teeth go back a little, so that they no longer come through the lips, and stand in the dark, and the lining of the cheeks is dark, so that no light shows in the corners. */
export function mouth(actor, { back = .003, narrow = .93, teeth = .5 } = {}) {
	const find = n => actor.group.children.find(m => m.name === n), mesh = find('teeth'), skin = find('skin'), g = mesh.geometry, p = g.attributes.position; if (skin.userData.mouth) return;
	g.computeBoundingBox(); const c = g.boundingBox.getCenter(V());
	for (let i = 0; i < p.count; i++) p.setXYZ(i, c.x + (p.getX(i) - c.x) * narrow, p.getY(i), p.getZ(i) - back);
	p.needsUpdate = true; mesh.material.color.multiplyScalar(teeth); mesh.material.roughness = .6; find('tongue').material.color.multiplyScalar(teeth);
	// everything on the skin that looks towards the middle of the mouth is its lining: that goes dark, softly from the lips inwards
	const q = skin.geometry.attributes.position, n = skin.geometry.attributes.normal, d = V(), shade = new Float32Array(q.count * 3).fill(1);
	for (let i = 0; i < q.count; i++) { d.set(c.x - q.getX(i), c.y - q.getY(i), c.z - q.getZ(i)); const l = d.length(); if (l > .075) continue; const k = THREE.MathUtils.clamp((d.dot(V(n.getX(i), n.getY(i), n.getZ(i))) / l + .15) / .4, 0, 1); shade.set([1 - .97 * k, 1 - .985 * k, 1 - .985 * k], i * 3); }
	skin.geometry.setAttribute('color', new THREE.BufferAttribute(shade, 3)); skin.userData.mouth = true;
	const m = skin.material, own = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.vertexColors = true; m.needsUpdate = true;
	m.onBeforeCompile = (s, r) => { own?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= vColor.g;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'mouth' + (key?.() ?? '');
}

/** Letters cut into stone: picture and slopes from one drawing. */
export async function namesInStone(names, { w = 1.0, h = 1.55 } = {}) {
	const W = 1024, H = Math.round(W * h / w), stone = await surface('concrete_moss', { metres: 1.3, color: 0xb9b8b0, bump: 1 });
	const cut = canvas(W, H, c => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 74px FreeSerif'; c.fillText('NEELKUND', W / 2, 118); c.font = '400 44px FreeSerif'; c.fillText('14 June 1998', W / 2, 178); c.fillRect(W / 2 - 150, 206, 300, 4);
		c.font = '700 92px FreeSerif'; c.letterSpacing = '6px'; names.forEach((n, i) => c.fillText(n, W / 2, 306 + i * 98)); });
	const soft = canvas(W, H, c => { c.filter = 'blur(2.2px)'; c.drawImage(cut, 0, 0); }), a = soft.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, diff = await loadImage('assets/tex/concrete_moss/diff.jpg'), at = (x, y) => a[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
	const map = finishTexture(new THREE.CanvasTexture(canvas(W, H, c => { c.filter = 'saturate(.55) brightness(1.25)'; for (let y = 0; y < H; y += 800) for (let x = 0; x < W; x += 800) c.drawImage(diff, x, y, 800, 800); c.filter = 'none'; const d = c.getImageData(0, 0, W, H); for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const k = 1 - .74 * at(x, y), wet = .72 + .28 * noise2(x * .004 + 3, y * .0016); for (let j = 0; j < 3; j++) d.data[i + j] *= k * wet; } c.putImageData(d, 0, 0); })), { srgb: true, repeat: false, anisotropy: 16 });
	const normalMap = finishTexture(new THREE.CanvasTexture(canvas(W, H, c => { const d = c.createImageData(W, H); for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const g = 1.6 * (noise2(x * .11, y * .11) - .5) * .25, nx = (at(x + 1, y) - at(x - 1, y)) * 3.4 + g, ny = -(at(x, y + 1) - at(x, y - 1)) * 3.4 + 1.6 * (noise2(x * .11 + 40, y * .11) - .5) * .25, l = Math.hypot(nx, ny, 1); d.data.set([127.5 + 127.5 * nx / l, 127.5 + 127.5 * ny / l, 127.5 + 127.5 / l, 255], i); } c.putImageData(d, 0, 0); })), { repeat: false, anisotropy: 16 });
	const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(w + .10, h + .08, .13), stone), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, normalMap, roughness: .46 }));
	body.position.y = h / 2; face.position.set(0, h / 2, .0665); for (const m of [body, face]) { m.castShadow = m === body; m.receiveShadow = true; g.add(m); } return g;
}

/** Marigolds: list of [x, y, z, size, tone 0 yellow..1 orange, tilt]. */
export function marigolds(list) {
	const r = rng(23), petal = new THREE.PlaneGeometry(1, 1, 2, 3).translate(0, .5, 0), p = petal.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setXYZ(i, x * (.45 + .75 * y) , y + .10 * Math.sin(x * 9) * y, .35 * y * y + .22 * x * x); } petal.computeVertexNormals();
	const N = 64, mesh = new THREE.InstancedMesh(petal, new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide }), list.length * N), up = V(0, 1, 0), M = new THREE.Matrix4(); let k = 0;
	for (const [x, y, z, s, tone, axis = [0, 1, 0]] of list) {
		const base = new THREE.Quaternion().setFromUnitVectors(up, V(...axis).normalize());
		for (let i = 0; i < N; i++) { const f = i / N, a = i * 2.39996, lean = 1.45 * Math.sqrt(f) + .10 * (r() - .5), l = s * (.55 + .45 * f) * (.9 + .2 * r()), q = base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(up, a)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), lean)); M.compose(V(x, y, z), q, V(l * .62, l, l)); mesh.setMatrixAt(k, M); mesh.setColorAt(k, new THREE.Color().setRGB(.80, mix(.42, .13, tone) * (.75 + .5 * r()), .012).multiplyScalar(.55 + .5 * f)); k++; }
	}
	mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
}
/** A string of flowers hanging between points. */
export function garland(points, { step = .040, size = .030 } = {}) { const c = new THREE.CatmullRomCurve3(points.map(p => V(...p))), n = Math.round(c.getLength() / step), r = rng(points.length * 7 + n), out = []; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n); out.push([q.x + .006 * (r() - .5), q.y, q.z + .006 * (r() - .5), size * (.85 + .3 * r()), i % 5 === 0 ? 0 : .55 + .45 * r(), [r() - .5, .5 * (r() - .5), 1]]); } return out; }

/** Fine silt that falls after a knock. set(t): seconds since it began. */
export function silt(world, at, out, seed = 3) {
	const r = rng(seed), n = 420, S = Array.from({ length: n }, () => [(r() - .5) * .9, r() * .9 - .2, r() * .05, .0009 + .0030 * r() ** 4, r() * 6.3, r()]), mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), plain(0xb7b49a, 1), n), M = new THREE.Matrix4(), side = V(out.z, 0, -out.x); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.stage.add(mesh); world.props.push(mesh);
	mesh.set = (t, hits) => { S.forEach(([x, y, z, s, ph, e], i) => { const b = hits[i % hits.length] + .12 * e, k = t - b; if (k < 0) M.makeScale(0, 0, 0); else { M.makeScale(s, s, s); const p = at.clone().addScaledVector(side, x + .02 * Math.sin(k * 3 + ph)).addScaledVector(out, z + .11 * (1 - Math.exp(-k * 5)) * (.3 + e)); p.y += y - .10 * k - .02 * Math.sin(k * 2 + ph); M.setPosition(p); } mesh.setMatrixAt(i, M); }); mesh.instanceMatrix.needsUpdate = true; }; return mesh;
}

/** The bulbs over the doors of the street: a lamp you can see, a pool of light on the ground, and its glow in the air or the water. set() follows houses[i].level; call it after street.refresh(). `light` = the houses whose lamp really lights things: a close shot far from the others is drawn faster without them. */
export function doorLamps(world, { power = 9, haze = 3, ball = .05, bright = 1, light = null } = {}) {
	const s = world.street, stage = world.stage, list = s.houses.map(h => {
		const at = h.bulb.clone().add(s.holder.position), l = new THREE.PointLight(new THREE.Color(1, .54, .18), power, 11, 2), b = new THREE.Mesh(new THREE.SphereGeometry(ball, 16, 12), new THREE.MeshBasicMaterial());
		l.position.copy(at).addScaledVector(h.out, .25); b.position.copy(at); stage.add(l, b); world.props.push(l, b); return { h, l, b, g: { at, color: V() } };
	});
	const set = () => { s.glows.length = 0; for (const { h, l, b, g } of list) { const k = h.level; b.visible = k > .01; l.visible = b.visible && (!light || light.includes(h.n)); l.intensity = power * k; b.material.color.setRGB(150 * k * bright, 68 * k * bright, 17 * k * bright); g.color.set(1, .54, .17).multiplyScalar(haze * k); if (k > .01 && s.glows.length < 11) s.glows.push(g); } };
	set(); return { set, list };
}
