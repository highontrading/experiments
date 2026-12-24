import * as THREE from 'three';
import { anklet, padlock } from '../props.js';
import { painting, plain } from '../room.js';
import { clamp, fbm2, mix, noise2, rng, smooth } from '../util.js';

/** Things that only Part 5 needs: the blanket's loose fold and the mark in it, the stone, breath in cold air, dust, and points around the trunk and on the shore. */
const V = (...a) => new THREE.Vector3(...a);

/** A point given in the tin trunk's own directions (x along its front, z out of its front), in the room. */
export const T = (w, x, y, z) => { const g = w.trunk.group; g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)).toArray(); };
/** A direction given the same way. */
export const D = (w, x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), w.trunk.group.rotation.y).toArray();

/** The things of Baba's room that the shots move. */
export function roomThings(w) {
	return w.things ??= { stool: w.root.children.find(o => Math.hypot(o.position.x + .95, o.position.z - .85) < .02), coat: w.root.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.x + .35) < .001 && o.position.y > 1.2), blanket: w.trunk.group.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry') };
}

/** Where the anklet lies on the blanket, and where the other one once lay (trunk directions). */
export const LIES = [-.030, .030], EMPTY = [.055, .036];
const WIDE = .57, DEEP = .36;
/** Height of the blanket: stiff ridges, and one flat hollow for the anklets. */
const cloth = (x, z) => { const flat = smooth(1.5, .75, Math.hypot((x - .012) / .088, (z - .033) / .058)), folds = .104 + .034 * fbm2(x * 7 + 3, z * 7, 4) + .016 * Math.abs(Math.sin(x * 12 + 3 * noise2(z * 8, 2))); return mix(folds, .1060 + .0016 * noise2(x * 60, z * 60), flat); };
const ring = a => .0315 * (1 + .10 * Math.sin(2 * a + .6) + .05 * Math.sin(3 * a));

/** The weave, the faded checks, dried mud with its cracks, and the ring that a second anklet pressed into it: a colour picture and a height picture. */
let woven;
function mudCloth() {
	if (woven) return woven;
	const W = 2048, H = 1294, colour = new ImageData(W, H), height = new ImageData(W, H), rand = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
	for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
		const x = (i / W - .5) * WIDE, z = (j / H - .5) * DEEP, o = (j * W + i) * 4;
		const big = fbm2(x * 13 + 7, z * 13 + 3, 4), fine = noise2(x * 420, z * 420), mud = smooth(.35, .52, big * .75 + noise2(x * 85, z * 85) * .25 + .10 * smooth(.10, .04, Math.hypot(x - .012, z - .033)));
		let f1 = 9, f2 = 9; if (mud > .02) { const s = 62, u = x * s + noise2(x * 90, z * 90) * .5, v = z * s + noise2(z * 90, x * 90) * .5, a = Math.floor(u), b = Math.floor(v); for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const d = Math.hypot(a + q + rand(a + q, b + r) - u, b + r + rand(b + r + 9, a + q) - v); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; } }
		const crack = mud * smooth(.10, .02, f2 - f1) * smooth(.35, .6, noise2(x * 30 + 5, z * 30));
		const thread = .5 + .5 * Math.sin(i * 1.45) * Math.sin(j * 1.45), red = smooth(.008, .0095, Math.abs(((x + 1) % .056) - .028)), blue = smooth(.006, .0075, Math.abs(((z + 1) % .056) - .028));
		let c = [168, 146, 112]; c = c.map((v, k) => mix(v, [118, 52, 44][k], .66 * (1 - red))); c = c.map((v, k) => mix(v, [62, 66, 78][k], .52 * (1 - blue))); const shade = .72 + .30 * thread + .12 * (fine - .5);
		const tone = .72 + .55 * noise2(x * 48 + 2, z * 48) + .22 * (fine - .5); c = c.map((v, k) => mix(v * shade, [112, 88, 62][k] * tone, mud * .90) * (1 - .62 * crack));
		const dx = x - EMPTY[0], dz = z - EMPTY[1], r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), groove = Math.exp(-(((r - ring(a)) / .0021) ** 2)), bell = Math.max(0, Math.cos(a * 6.5)) ** 8 * Math.exp(-(((r - ring(a) - .0042) / .0022) ** 2)), press = Math.min(1, groove + bell), lip = Math.exp(-(((r - ring(a) - .0075) / .0018) ** 2));
		c = c.map(v => v * (1 - .66 * press) * (1 + .16 * lip)); for (let k = 0; k < 3; k++) colour.data[o + k] = c[k]; colour.data[o + 3] = 255;
		const h = 110 + 26 * thread * (1 - .8 * mud) + 52 * mud * (.7 + .5 * noise2(x * 130, z * 130)) - 60 * crack - 95 * press + 26 * lip; height.data[o] = height.data[o + 1] = height.data[o + 2] = h; height.data[o + 3] = 255;
	}
	const put = (d, o) => painting(W, H, c => c.putImageData(d, 0, 0), o); return woven = plain(0xffffff, 1, 0, { map: put(colour), bumpMap: put(height, { srgb: false }), bumpScale: 2.2, side: THREE.DoubleSide });
}

/** The child's blanket, finer than the one in the set, with the anklet on it. */
export function blanket(w, silver = true) {
	const { blanket: plainOne } = roomThings(w); plainOne.visible = false; w.root.updateMatrixWorld(true);
	if (!w.mudded) {
		const g = new THREE.PlaneGeometry(WIDE, DEEP, 228, 144).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, cloth(P.getX(i), P.getZ(i))); g.computeVertexNormals();
		w.mudded = new THREE.Mesh(g, mudCloth()); w.mudded.castShadow = w.mudded.receiveShadow = true; w.trunk.group.add(w.mudded);
	}
	const a = w.trunk.anklet; a.visible = silver; a.position.set(LIES[0], .1072, LIES[1]); a.rotation.set(0, .5, 0); a.shake(0, 0);
}

/** A stiff corner of the blanket that lies over the anklet. set(k) folds it back, 0..1; edge is the middle of its free edge, in the trunk's directions. */
export function fold(w) {
	const nx = 48, nz = 46, x0 = -.110, L = .215, z0 = -.050, W = .160, g = new THREE.PlaneGeometry(1, 1, nx, nz), P = g.attributes.position, uv = g.attributes.uv;
	for (let i = 0; i < P.count; i++) { const u = i % (nx + 1) / nx, v = Math.floor(i / (nx + 1)) / nz; uv.setXY(i, .04 + L / WIDE * u, .92 - W / DEEP * v); }
	const mesh = new THREE.Mesh(g, mudCloth()); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; w.trunk.group.add(mesh); w.props.push(mesh);
	const edge = V(), bend = .05;
	const set = k => {
		for (let j = 0; j <= nz; j++) {
			const q = j / nz, L_ = L * (1 - .16 * noise2(q * 5, 3) - .30 * smooth(.75, 1, q) - .20 * smooth(.2, 0, q)), z = z0 + W * q, over = 2.98 * k; let x = x0 + .014 * noise2(z * 30, 5), y = cloth(x0, z) + .003;
			for (let i = 0; i <= nx; i++) {
				const d = L_ * i / nx, a = over * clamp(d / bend), lie = smooth(0, .03, d) * (1 - k); if (i) { x += L_ / nx * Math.cos(a); y += L_ / nx * Math.sin(a); }
				const wave = .010 * (fbm2(d * 20 + 9, z * 20, 3) - .5) * smooth(0, .03, d);
				P.setXYZ(j * (nx + 1) + i, x - Math.sin(a) * wave, y + (cloth(x0 + d, z) - cloth(x0, z) + .008) * lie + Math.cos(a) * wave, z);
			}
		}
		P.needsUpdate = true; g.computeVertexNormals(); edge.fromBufferAttribute(P, Math.round(nz * .5) * (nx + 1) + nx);
	};
	set(0); return { mesh, set, edge };
}

/** A stone from the yard that fills a hand. */
export function stone() {
	const g = new THREE.IcosahedronGeometry(1, 48), p = g.attributes.position, tint = new Float32Array(p.count * 3), n3 = (x, y, z, f) => (noise2(x * f + z * f * .7, y * f + 3) + noise2(y * f - x * f * .4 + 9, z * f + 5)) / 2;
	for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rough = n3(x, y, z, 9), grain = n3(x, y, z, 26), k = .74 + .42 * n3(x, y, z, 1.4) + .05 * rough + .018 * grain, c = .55 + .5 * n3(x, y, z, 4) + .35 * (grain - .5); p.setXYZ(i, x * k * .050, y * k * .036, z * k * .040); tint.set([.105 * c, .096 * c, .084 * c], i * 3); }
	g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, plain(0xffffff, .95, 0, { vertexColors: true })); m.castShadow = m.receiveShadow = true; return m;
}

/** Years of dust under the cot, thin where the trunk has stood, with fluff in it. */
export function dust(w) {
	const pic = painting(1024, 1536, (c, W, H) => { const d = c.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / W, y = j / H, edge = smooth(0, .12, x) * smooth(1, .85, x) * smooth(0, .06, y) * smooth(1, .92, y), a = edge * smooth(.25, .75, fbm2(x * 9, y * 13, 5) * .75 + noise2(x * 160, y * 240) * .25), o = (j * W + i) * 4, t = 150 + 40 * noise2(x * 300, y * 450); d.data[o] = t; d.data[o + 1] = t * .95; d.data[o + 2] = t * .86; d.data[o + 3] = 215 * a; } c.putImageData(d, 0, 0); });
	const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.95).rotateX(-Math.PI / 2), plain(0xffffff, 1, 0, { map: pic, transparent: true, depthWrite: false })); sheet.position.set(.48, .003, -.58); sheet.receiveShadow = true;
	const r = rng(12), g = new THREE.BufferGeometry(), at = []; for (let k = 0; k < 26; k++) { const x = -.02 + 1.0 * r(), z = -1.35 + 1.5 * r(), s = .006 + .016 * r() ** 2; for (let i = 0; i < 34; i++) { let q = V(r() - .5, r() * .6, r() - .5).multiplyScalar(s * 1.6), d = V(r() - .5, r() - .5, r() - .5).normalize(); for (let j = 0; j < 5; j++) { const e = q.clone().addScaledVector(d, s * .35); e.y = Math.abs(e.y); const u = V(0, .0004, 0); at.push(x + q.x, q.y + .003, z + q.z, x + e.x, e.y + .003, z + e.z, x + e.x + u.x, e.y + .0036, z + e.z); q = e; d.add(V(r() - .5, r() - .5, r() - .5)).normalize(); } } }
	g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.computeVertexNormals(); const fluff = new THREE.Mesh(g, plain(0x8d877b, 1, 0, { side: THREE.DoubleSide })); fluff.receiveShadow = true;
	for (const m of [sheet, fluff]) { w.root.add(m); w.props.push(m); }
}

/** Water that gathers on the lower lids and then runs down from her right eye. fill(k, run) both 0..1. */
export function tears(actor) {
	const wet = new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, specularIntensity: 1, depthWrite: false }), H = actor.head[actor.index.head], lids = [];
	for (const s of ['L', 'R']) { const e = actor.head[actor.index['eye.' + s]].clone().sub(H), m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), wet); m.castShadow = false; actor.attach('head', m, { at: [e.x, e.y - .0050, e.z + .0118] }); lids.push(m); }
	// the cheek under the eye, read from her own skin
	const skin = []; actor.group.traverse(o => { if (o.isSkinnedMesh && o.geometry.attributes.to_sad) skin.push(o.geometry); });
	const eye = actor.head[actor.index['eye.R']], close = []; for (const g of skin) { const p = g.attributes.rest, d = g.attributes.to_sad; for (let i = 0; i < p.count; i++) { const q = V(p.getX(i) + .45 * d.getX(i), p.getY(i) + .45 * d.getY(i), p.getZ(i) + .45 * d.getZ(i)); if (Math.abs(q.x - eye.x) < .03 && q.y < eye.y + .005 && q.y > eye.y - .07 && q.z > eye.z - .002) close.push(q); } }
	const z = (x, y) => { const n = close.map(q => [Math.hypot(q.x - x, q.y - y), q.z]).sort((a, b) => a[0] - b[0]).slice(0, 5); let a = 0, b = 0; for (const [d, v] of n) { const f = 1 / (d + 1e-4); a += f * v; b += f; } return a / b; };
	const path = Array.from({ length: 40 }, (_, i) => { const y = eye.y - .0095 - .034 * i / 39, x = eye.x + .0035 + .0025 * Math.sin(i * .11) + .0005 * Math.sin(i * .7); return V(x, y, z(x, y)); }).map((p, i, l) => { const near = l.slice(Math.max(0, i - 3), i + 4); return V(p.x, p.y, near.reduce((a, q) => a + q.z, 0) / near.length + mix(.0022, .0010, smooth(0, 26, i))); });
	const line = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(p => p.clone().sub(H))), 120, .0010, 10), trail = new THREE.Mesh(line, wet); trail.castShadow = false; actor.attach('head', trail);
	const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), wet); drop.castShadow = false; actor.attach('head', drop);
	return (k, run = 0) => {
		lids.forEach(m => m.scale.set(.0086 + .0012 * k, .0003 + .0016 * k, .0008 + .0012 * k));
		const f = run * 39; line.setDrawRange(0, Math.floor(run * 120) * 60); trail.visible = run > .01; drop.visible = run > .001; const i = Math.min(38, Math.floor(f)); drop.position.copy(path[i]).lerp(path[i + 1], f - i); drop.scale.set(.0017, .0023, .0015);
	};
}

/** A little warm light on the silver, as if from the sun behind the cloud. */
export function glint(w, k = 1) { const l = new THREE.PointLight(new THREE.Color(1, .66, .34), .10 * k, 0, 2); l.position.set(...T(w, .16, .46, -.02)); w.root.add(l); w.props.push(l); }

/** The padlock after the blow: open, falling, turning. drop(t) with the time since the blow. */
export function brokenLock(w) {
	const at = w.trunk.lock.position, g = padlock(1); w.trunk.group.add(g); w.props.push(g);
	g.drop = t => { g.visible = t >= 0; const d = Math.max(0, t - .24), swing = Math.sin(Math.min(Math.max(t, 0), .24) * 26) * .22, y = at.y + .012 * Math.sin(Math.min(t, .05) / .05 * Math.PI) - 4.9 * d * d; g.position.set(at.x - .10 * d, Math.max(.02, y), at.z + .02 + .45 * d); g.rotation.set(2.2 * d, .5 * d, -.25 - swing - 5 * d); }; g.drop(-1); return g;
}

/** Breath that shows in cold air. set(t, from, dir, k): t seconds since it left the lips; it slows, widens and is gone after about 2.2 s. */
export function breath(w, count = 9) {
	const puffs = Array.from({ length: count }, (_, i) => {
		const u = { k: { value: 0 }, at: { value: i * 7.3 }, time: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
			vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 c = modelViewMatrix * vec4( 0., 0., 0., 1. ); c.xy += position.xy * length( modelMatrix[ 0 ].xyz ); gl_Position = projectionMatrix * c; }',
			fragmentShader: `varying vec2 vUv; uniform float k, at, time; float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); } float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1. ), f.x ), f.y ); }
				void main() { vec2 p = vUv * 2. - 1.; float cloud = n( vUv * 3. + at + time * .3 ) * .6 + n( vUv * 7. - at - time * .5 ) * .4, a = smoothstep( 1., .1, length( p ) + ( cloud - .5 ) * .9 ) * smoothstep( .2, .75, cloud ) * k; gl_FragColor = vec4( vec3( .62, .60, .60 ), a ); }` }));
		m.castShadow = false; m.frustumCulled = false; m.renderOrder = 5; (w.stage ?? w.root).add(m); w.props.push(m); return { m, u };
	});
	return { set(t, from, dir, k = 1) { puffs.forEach(({ m, u }, i) => { const s = t - i * .085, far = .22 * (1 - Math.exp(-Math.max(0, s) * 2.2)), size = .022 + .135 * (1 - Math.exp(-Math.max(0, s) * 1.3)); m.visible = s > 0 && s < 2.6; u.time.value = t; u.k.value = k * .34 * smooth(0, .12, s) * Math.exp(-Math.max(0, s) * 1.25);
		m.position.copy(from).addScaledVector(dir, far + .01).add(V(.010 * Math.sin(i * 2.4) * far * 8, .035 * Math.max(0, s) ** 1.3 + .008 * Math.cos(i * 1.7), 0)); m.scale.setScalar(size); }); } };
}

/** An anklet hanging from a finger: at(point, t, turn) */
export function hanging(w) {
	const g = new THREE.Group(), a = anklet(.030), swing = new THREE.Group(); a.rotation.x = Math.PI / 2; a.scale.set(.84, 1, 1.16); a.position.y = -.034; swing.add(a); g.add(swing); w.stage.add(g); w.props.push(g);
	return { group: g, at(p, t, turn, k = 1) { g.position.copy(p); g.rotation.y = turn + .35 * Math.sin(t * 1.3) * k; swing.rotation.z = .08 * k * Math.sin(t * 4.1); a.shake(t, .2 * k); } };
}

/** The real height of the ground of the shore under a point (between its corners the ground is flat, so stand() can be a few centimetres off). */
const ray = new THREE.Raycaster();
export function ground(w, x, z) {
	w.soil ??= w.air.children.find(o => o.isMesh && o.geometry.attributes.position?.count > 1e5); w.known ??= new Map(); const key = x.toFixed(3) + z.toFixed(3);
	if (!w.known.has(key)) { w.soil.updateWorldMatrix(true, false); ray.set(V(x, 60, z), V(0, -1, 0)); w.known.set(key, ray.intersectObject(w.soil, false)[0]?.point.y ?? w.land(x, z)); }
	return w.known.get(key);
}

/** A hand on its way from one hold to another: both are { at, dir, palm, elbow, curl }. */
export function reachFor(a, b, k) {
	const q = h => { const x = V(...h.dir).normalize(), y = V(...h.palm); y.addScaledVector(x, -y.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); }, r = q(a).slerp(q(b), k), l = (p, s) => p.map((v, i) => mix(v, s[i], k));
	return { at: l(a.at, b.at), dir: V(1, 0, 0).applyQuaternion(r).toArray(), palm: V(0, 1, 0).applyQuaternion(r).toArray(), elbow: l(a.elbow, b.elbow), curl: mix(a.curl, b.curl, k) };
}
