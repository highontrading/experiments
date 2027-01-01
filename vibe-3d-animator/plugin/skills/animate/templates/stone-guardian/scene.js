// Old stones in a jungle tremble, lock together and wake up as a gentle giant. A small bird is not afraid of it.
import * as THREE from 'three';
import { V, rng, keys, mat, mesh, many, picture, studio, puffs, drift, shake, smooth, clamp, mix, U, NOISE } from 'vibe3d';
import { block, headShape, earShape, carving, box, ball, join, noise, sculpt, worn } from './guardian/sculpt.js';
import { jungle, leafMat, leafGeo, fernGeo, tube, ground, SUN } from './guardian/jungle.js';

/* A heap of carved stones in a lost temple wakes, builds itself, picks up its own head, and meets a bird. */

const STIR = .7, GRAB = 3.2, SNAP = 3.42, SEAT = 4.18, WAKE = 4.42, CUT = 5, BIRD = 7.5, END = 9;
const q4 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const basis = (y, z) => { const Y = y.clone().normalize(), X = Y.clone().cross(z).normalize(), Z = X.clone().cross(Y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };

export default async film => {
	film.shutter = .4; const world = new THREE.Scene(), R = rng(8), rr = (a, b) => a + (b - a) * R();
	studio(film, world, [{ at: [-6, 9, -6], size: [9, 7], color: 0xffe2a8, power: 2.2 }, { at: [0, 6, 10], size: [16, 8], color: 0x7fb0a0, power: .5 }], 0x1c2a20); world.environmentIntensity = .5;

	/* ---- the stone ---- */
	const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
	const stoneMat = ({ scale = 1.2, moss = 0, carved = none, size = 1, grown = V(), wet = 0, at = [0, 0] } = {}) => mat({ color: 0xffffff, rough: .88, vary: .22, roughVary: .1, bump: 1.5, scale,
		uniforms: { carved: { value: carved }, cs: { value: 1 / size }, cAt: { value: new THREE.Vector2(...at) }, grown: { value: grown }, mossy: { value: moss }, uLit: { value: 0 } },
		head: 'uniform sampler2D carved; uniform float cs, mossy, uLit; uniform vec3 grown; uniform vec2 cAt; varying vec3 kitN; varying float kitA;', shadowSide: THREE.DoubleSide, vertex: 'kitN = objectNormal; kitA = uv.x;',
		paint: `vec3 wn = normalize((vec4(vNormal, 0.) * viewMatrix).xyz), on = normalize(kitN); float up = dot(grown, grown) > .1 ? dot(on, grown) : wn.y, fine = kn(kp * 23.), speck = kn(kp * 61.);
			vec3 st = mix(vec3(.30, .255, .19), vec3(.47, .42, .33), kBig); st = mix(st, vec3(.14, .135, .12), smoothstep(.5, .72, kf(kp * vec3(1.7, .5, 1.7) + 9.)) * .75); st *= .72 + .5 * height; st *= .74 + .5 * speck; st *= 1. - .55 * smoothstep(.3, .22, fine) * smoothstep(.45, .6, kn(kp * 4.3 + 2.)); float gr = kn(kp * 140.); st *= .9 + .2 * gr;
			float li = smoothstep(.66, .74, kn(kp * 3.1 + 5.) * .7 + fine * .3); st = mix(st, vec3(.50, .50, .36), li * .6);
			float cut = 0.; vec2 cuv = (kitP.xy - cAt) * cs + .5; if (on.z > .25 && all(greaterThan(cuv, vec2(0.))) && all(lessThan(cuv, vec2(1.)))) cut = texture2D(carved, cuv).r * smoothstep(.25, .5, on.z) * (.2 + .8 * smoothstep(.34, .5, kBig + (fine - .5) * .22));
			float mo = smoothstep(.42, .72, up * .62 + (kBig - .5) * 1.5 + (height - .5) * .7 + mossy + .12); mo = max(mo, cut * smoothstep(.45, .65, kBig + mossy) * .5);
			vec3 mc = mix(vec3(.045, .075, .01), vec3(.17, .235, .04), clamp(height * .7 + fine * .5, 0., 1.)); st *= 1. - .72 * cut; st = mix(st, mc, mo); diffuseColor.rgb = st * mix(vec3(1.), diffuseColor.rgb * 2.1, .6) * mix(.16, 1.12, smoothstep(.1, .95, kitA));
			rough_ = mix(rough_, 1., mo); height += fine * .22 + mo * (.25 + fine * .7) - cut * 1.6 * (1. - mo * .5);
			glow += vec3(1., .36, .045) * cut * cut * uLit * (1. - mo * .8) * (.25 + 1.1 * smoothstep(.35, .65, kn(kitP * 2.3 + vec3(0., 0., uTime * .4)))) * 2.6;` });
	const place = jungle(world, stoneMat);

	/* ---- the skeleton: nodes that say where each stone belongs ---- */
	const node = (parent, at = [0, 0, 0], turn = [0, 0, 0]) => { const o = new THREE.Object3D(); o.position.set(...at); o.rotation.set(...turn); parent?.add(o); return o; };
	const root = node(null), torso = node(root, [0, 1.6, -.35]), neck = node(torso, [0, 3.95, .2]), headN = node(null), L1 = 1.95, L2 = 2.3;
	const arms = [-1, 1].map(s => ({ s, joint: node(torso, [s * 2.7, 2.85, 0]), upper: node(null), fore: node(null), hand: node(null), fingers: [] }));
	const stones = [];
	/** half size, node, place in the heap, turn in the heap, first move, moment it locks */
	const stone = (h, n, at, turn, t0, t1, { geo, seed = stones.length + 40, detail = 15, carve, size, cAt, moss = 0, arc = .8, extra, ...o } = {}) => {
		const heapQ = q4(...turn), grown = V(0, 1, 0).lerp(V(0, 1, 0).applyQuaternion(heapQ.clone().invert()), .45).normalize();
		const m = mesh(geo ?? block(h, seed, { n: detail, extra, ...o }), stoneMat({ carved: carve && carving(carve), size, at: cAt, grown, moss }), { parent: world }); m.matrixAutoUpdate = false;
		const st = { m, n, h, heapP: V(...at), heapQ, t0, t1, arc, seed, axis: V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(), locked: false }; stones.push(st); return st;
	};
	stone([1.75, .8, 1.25], node(root, [0, .82, -.35]), [0, .7, -.5], [0, .04, .03], 1.0, 1.5, { arc: .1, detail: 18, r: .3 });
	for (const s of [-1, 1]) {
		stone([.7, .66, 1.15], node(root, [s * 1.7, .86, 1.0], [0, s * .32, 0]), [s * 2.0, .62, .8], [.05, s * .75, s * .12], 1.15, 1.62, { arc: .25, r: .3 });
		stone([.72, .98, .5], node(root, [s * 2.3, 1.0, 2.55], [-.12, s * .3, 0]), [s * 2.55, .5, 2.4], [-1.35, s * .5, 0], 1.25, 1.78, { arc: .4, r: .32, detail: 26, carve: 'spiral', size: 1.5, cAt: [0, -.18], extra: (x, y, z, d) => { for (const o of [-.44, 0, .44]) d = join(d, ball(x - o, (y - .86) * .9, z - .28, .27), .05); return d; } });
	}
	const belly = stone([1.5, .9, 1.2], node(torso, [0, .85, .05]), [-.9, 1.35, .1], [.3, .5, .55], 1.35, 1.95, { arc: .8, r: .5, detail: 22, carve: 'step', size: 2.6 });
	const chest = stone([1.95, 1.05, 1.2], node(torso, [0, 2.72, -.05]), [.75, 2.0, -.3], [-.5, -.35, -.32], 1.55, 2.2, { arc: 1.2, r: .45, detail: 28, carve: 'chest', size: 2.0 });
	stone([1.0, .34, .9], node(torso, [0, 3.92, .1]), [1.9, 2.95, .3], [.3, .8, -.5], 1.9, 2.72, { arc: 1.2, r: .2, carve: 'band', size: 1.4 });
	const shoulders = [-1, 1].map((s, i) => stone([1.0, .95, 1.0], node(torso, [s * 2.65, 3.1, -.05], [0, 0, s * -.12]), i ? [2.55, 1.5, .1] : [-2.6, 1.55, -.1], [.1, s * .4, s * -.3], 1.75 + i * .1, 2.42 + i * .12, { arc: 1.3, r: .5, detail: 22, carve: 'dots', size: 1.5, moss: .12 }));
	arms.forEach((a, i) => { const s = a.s;
		stone([.56, .92, .56], a.upper, [s * 3.5, .55, .2], [1.4, s * .5, .2], 1.95 + i * .1, 2.62 + i * .1, { arc: 1.6, r: .25 });
		stone([.78, 1.12, .74], a.fore, [s * 3.35, .75, 1.6], [1.35, s * -.4, .3], 2.05 + i * .1, 2.76 + i * .1, { arc: 1.7, r: .32, detail: 20, carve: 'band', size: 2.1 });
		stone([.68, .55, .3], node(a.hand), [s * 3.6, .32, 3.0], [1.5, 0, s * .5], 2.15 + i * .1, 2.88 + i * .1, { arc: 1.4, r: .2, carve: 'spiral', size: .95 });
		for (let f = 0; f < 4; f++) { const thumb = f === 3, b = node(a.hand, thumb ? [s * .62, -.18, -.08] : [s * (.46 - f * .46), .5, 0], thumb ? [0, 0, s * -.75] : [0, 0, 0]), c = node(b, [0, .66, 0]); a.fingers.push([b, c]);
			for (const [k, n] of [[0, b], [1, c]]) stone([.2 - k * .015, .34, .21 - k * .01], node(n, [0, .33, 0]), [s * rr(2.6, 4), .2, rr(2.4, 4.3)], [1.5, R() * 6, 0], 2.25 + f * .05 + i * .08, 2.95 + f * .04 + k * .05 + i * .06, { arc: rr(1, 1.8), r: .12, detail: 8, chips: 3, rough: .035 }); }
	});
	for (let i = 0; i < 26; i++) { const a = R() * 6.28, up = rr(.2, 3.7), k = rr(.16, .34), n = node(torso, [Math.cos(a) * (1.55 + (up > 2 ? .5 : 0)), up < 1.9 ? 1.75 + rr(-.15, .15) : 3.72 + rr(-.1, .1), Math.sin(a) * 1.02], [R() * 6, R() * 6, 0]); stone([k, k * .8, k], n, [Math.cos(a) * rr(2, 4.6), .15, 1 + Math.sin(a) * rr(1.5, 3)], [R(), R() * 6, R()], rr(1.3, 2), rr(2.2, 2.9), { arc: rr(1, 2.6), r: .06, detail: 6, chips: 4 }); }

	/* ---- the head ---- */
	const HEAP = { p: V(-.12, 1.02, 3.55), q: q4(-.2, .1, .3) };
	const head = mesh(headShape(), stoneMat({ carved: carving('step'), size: 1.5, at: [0, 1.02], grown: V(.15, 1, -.1).normalize(), moss: .0 }), { parent: world }); head.matrixAutoUpdate = false;
	const partMat = (o = {}) => stoneMat({ grown: V(0, 1, 0), ...o });
	const ears = [-1, 1].map(s => mesh(earShape(60 + s), partMat({ moss: -.1 }), { at: [s * 1.62, .72, -.2], turn: [.05, s * .35, s * -.82], size: s < 0 ? 1.08 : [.98, .86, 1], parent: head }));
	for (const [x, k, z] of [[0, 1, -.05], [-.42, .72, -.15], [.42, .66, -.15]]) mesh(block([.17, .42 * k, .3], 70 + Math.round(x * 5), { n: 10, r: .08, chips: 5 }), partMat({ moss: .1 }), { at: [x, 1.12 + .2 * k, z], turn: [-.25, 0, -x * .5], parent: head });
	const look = { value: V(0, 0, 1) }, eyePower = { value: 0 };
	const eyeM = mat({ color: 0x0a0806, rough: .16, bump: 0, vary: 0, clearcoat: 1, clearcoatRoughness: .05, uniforms: { look, power: eyePower }, head: 'uniform vec3 look; uniform float power;',
		paint: `vec3 ed = normalize(kitP); float an = acos(clamp(dot(ed, look), -1., 1.)), spokes = .72 + .28 * kn(normalize(ed - look * dot(ed, look)) * 7.); float iris = (1. - smoothstep(.62, .70, an)) * smoothstep(.22, .27, an), rim = exp(-pow((an - .65) / .05, 2.));
			glow = (mix(vec3(1., .46, .06), vec3(.9, .15, .008), smoothstep(.24, .66, an)) * iris * spokes * 1.35 + vec3(1., .5, .1) * rim * .5) * power; diffuseColor.rgb = mix(vec3(.012), vec3(.12, .06, .02), iris);
			vec3 hl = normalize(vec3(-.35, .5, .8)); glow += vec3(1., .95, .8) * smoothstep(.985, .992, dot(ed, hl)) * min(power, 1.) * 3.;` });
	const lidM = partMat({ moss: -.35 }), eyes = [-1, 1].map(s => { const g = node(head, [s * .66, .12, .72]); mesh(new THREE.SphereGeometry(.4, 40, 28), eyeM, { parent: g, shadow: false }); const shell = q => { const o = new THREE.SphereGeometry(q, 36, 14, 0, 6.2832, 0, 1.6), uv = o.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .8, 0); return o; }; const top = mesh(shell(.445), lidM, { parent: g }), low = mesh(shell(.44), lidM, { parent: g }); return { g, top, low, s }; });
	const eyeLight = new THREE.PointLight(0xff8a2a, 0, 9, 1.8); world.add(eyeLight);
	const coreLight = new THREE.PointLight(0xff8a2a, 0, 7, 1.8); world.add(coreLight);

	/* ---- what grows on it ---- */
	const growM = leafMat({ sway: .05, single: true }), greenOf = l => new THREE.Color().setHSL(.25, .6, l), tuft = (parent, geo, at, turn, size, l = .16) => { const m = growM.clone(); m.onBeforeCompile = growM.onBeforeCompile; m.customProgramCacheKey = growM.customProgramCacheKey; m.color.copy(greenOf(l)); return mesh(geo, m, { at, turn, size, parent }); };
	const fern = fernGeo(9, 8, 1), small = fernGeo(4, 7, 1);
	tuft(head, fern, [-.75, 1.0, -.2], [.1, 0, .2], .62); tuft(head, small, [.85, .98, -.35], [-.1, 1, -.25], .5, .19); tuft(head, small, [.1, 1.1, -.6], [-.3, 2, 0], .55, .14);
	tuft(shoulders[0].m, fern, [.35, .85, .3], [.2, 0, 0], .7); tuft(shoulders[1].m, small, [-.2, .85, .2], [.1, 0, -.1], .75, .18); tuft(chest.m, small, [1.1, .92, .4], [.2, 0, 0], .6, .15); tuft(belly.m, small, [-1.2, .6, .5], [.3, 0, .4], .5, .17);
	// a sapling on the left shoulder
	const trunk = mesh(tube([V(0, 0, 0), V(-.1, .6, .05), V(.12, 1.2, 0), V(.02, 1.9, -.1)], .1, .03, 14, 7), place.bark, { at: [-.25, .8, -.1], parent: shoulders[0].m }), crown = [];
	for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = .75 * Math.sqrt(R()); crown.push({ at: [Math.cos(a) * r, 1.9 + (R() - .4) * .9 * (1 - r * .7), Math.sin(a) * r], turn: [rr(1, 2.4), R() * 6.3, 0], size: rr(.22, .42), color: new THREE.Color().setHSL(.22 + R() * .05, .7, .2 + R() * .12) }); }
	many(leafGeo(.32, .35), place.leaf, crown, trunk);

	/* ---- roots that hold the heap, and snap ---- */
	const holds = [[head, [-1.0, .9, .3], [-2.6, 0, 4.9], .1, SNAP], [head, [-.2, 1.1, .2], [-1.2, 0, 5.4], .085, SNAP + .03], [head, [.9, .95, .2], [2.5, 0, 4.9], .11, SNAP - .05], [head, [1.2, .2, .5], [2.4, 0, 3.9], .07, SNAP - .1], [head, [-1.25, .1, .5], [-2.3, 0, 4.2], .07, SNAP - .13],
		[chest.m, [1.4, .9, .6], [3.4, 0, 2.6], .11, 1.86], [chest.m, [-.8, 1, .7], [-3.0, 0, 3.0], .12, 1.92], [belly.m, [-1.2, .4, .9], [-3.6, 0, 1.6], .1, 1.72], [shoulders[0].m, [-.4, .8, .6], [-4.2, 0, 1.4], .1, 2.02], [shoulders[1].m, [.6, .7, .6], [4.3, 0, 1.6], .11, 2.12]];
	const SEG = 26, SIDE = 6; const ropes = holds.flatMap(([m, at, g0, r, snap], i) => [0, 1].map(half => { const geo = new THREE.BufferGeometry(), id = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * SIDE * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((SEG + 1) * SIDE * 3), 3)); for (let a = 0; a < SEG; a++) for (let b = 0; b < SIDE; b++) { const p = a * SIDE + b, q = a * SIDE + (b + 1) % SIDE; id.push(p, q, p + SIDE, q, q + SIDE, p + SIDE); } geo.setIndex(id); const o = mesh(geo, place.bark, { parent: world }); o.frustumCulled = false; return { o, geo, m, at: V(...at), g: V(g0[0], ground(g0[0], g0[2]) + .02, g0[2]), r, snap, half, i }; }));
	const bendRope = (k, t) => { const a = k.g, b = k.m.localToWorld(k.at.clone()), rest = k.rest ??= a.distanceTo(b) * 1.12, d = a.distanceTo(b), slack = Math.sqrt(Math.max(0, rest * rest - d * d)) * .45, u = t - k.snap, P = k.geo.attributes.position, N = k.geo.attributes.normal, pts = [], mid = .48 + .1 * Math.sin(k.i * 3);
		const at = s => { const p = a.clone().lerp(b, s), w = 4 * s * (1 - s); p.y += w * slack * .5; p.x += Math.sin(s * 9 + k.i) * .1 * Math.min(1, slack * 2 + .15); p.z += Math.cos(s * 7 + k.i * 2) * .1 + w * slack * .45; return p; };
		for (let i = 0; i <= SEG; i++) { let s = i / SEG; if (u <= 0) { if (k.half) { pts.push(b.clone()); continue; } pts.push(at(s)); continue; }
			const cut = k.cut ??= a.clone().lerp(b, mid), len = rest * .5 * s, e = 1 - Math.exp(-u * 9), wob = Math.exp(-u * 3.2) * Math.sin(u * 21 + s * 4) * s * .35;
			if (!k.half) { const dir = cut.clone().sub(a).normalize(), out = V(dir.x, 0, dir.z).normalize().multiplyScalar(-.7), p = a.clone().addScaledVector(dir, len * (1 - e)).addScaledVector(out, len * e * .8); p.y = Math.max(a.y + .03, p.y + Math.sin(s * 3.14) * .35 * e + wob * .6 + (1 - e) * .1); p.x += Math.sin(s * 8 + k.i) * .12; pts.push(p); }
			else { const dir = cut.clone().sub(b).normalize(), p = b.clone().addScaledVector(dir, len * (1 - e * .8) * .8); p.y -= len * e * .62; p.z += len * .15 * e; p.x += wob + Math.sin(s * 7 + k.i) * .07; p.z += wob * .6; pts.push(p); } }
		const T = V(), X = V(), Y = V(), up = V(.3, .2, .93); for (let i = 0; i <= SEG; i++) { T.copy(pts[Math.min(SEG, i + 1)]).sub(pts[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-8) T.set(0, 1, 0); T.normalize(); X.crossVectors(T, up).normalize(); Y.crossVectors(T, X); const r = (k.half && u <= 0 ? 0 : 1) * (k.half ? 1 - smooth(.35, .9, u) : 1) * k.r * (1 + .3 * Math.sin(i * 1.3 + k.i)) * (u > 0 ? 1 - .8 * (i / SEG) ** 3 : 1); for (let j = 0; j < SIDE; j++) { const c = Math.cos(j / SIDE * 6.2832), q = Math.sin(j / SIDE * 6.2832), n = i * SIDE + j; N.setXYZ(n, X.x * c + Y.x * q, X.y * c + Y.y * q, X.z * c + Y.z * q); P.setXYZ(n, pts[i].x + N.getX(n) * r, pts[i].y + N.getY(n) * r, pts[i].z + N.getZ(n) * r); } }
		P.needsUpdate = N.needsUpdate = true; };

	/* ---- the bird ---- */
	const bird = new THREE.Group(); world.add(bird);
	const feather = (c, o = {}) => mat({ color: c, rough: .45, bump: .5, scale: 14, vary: .2, sheen: .4, ...o }), blue = feather(0x1b8cf5), sea = feather(0x25d6e0), rust = feather(0xff7a1e), white = feather(0xf4ead8), ink = mat({ color: 0x0c0b0d, rough: .25, bump: .1 });
	const birdLight = new THREE.PointLight(0xfff0d0, 0, 3, 1.6); world.add(birdLight); const bodyB = node(bird), headB = node(bodyB, [0, .235, .1]);
	mesh(new THREE.SphereGeometry(.13, 24, 18), rust, { at: [0, .07, .03], size: [.92, 1.15, .95], turn: [.35, 0, 0], parent: bodyB }); mesh(new THREE.SphereGeometry(.13, 24, 18), blue, { at: [0, .085, -.03], size: [.98, 1.18, .95], turn: [.45, 0, 0], parent: bodyB });
	mesh(new THREE.SphereGeometry(.112, 24, 18), blue, { at: [0, .01, -.012], size: [1, .95, 1.05], parent: headB }); mesh(new THREE.SphereGeometry(.1, 24, 18), white, { at: [0, -.045, .03], size: [.92, .6, .9], parent: headB }); mesh(new THREE.ConeGeometry(.032, .23, 10).rotateX(Math.PI / 2), ink, { at: [0, -.012, .2], parent: headB });
	for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.05, 14, 10), rust, { at: [s * .072, -.018, .04], size: [.6, .62, 1], parent: headB }); mesh(new THREE.SphereGeometry(.021, 12, 10), ink, { at: [s * .083, .022, .065], parent: headB }); mesh(new THREE.SphereGeometry(.0065, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), { at: [s * .096, .032, .078], parent: headB, shadow: false }); mesh(new THREE.CylinderGeometry(.007, .007, .1, 6), rust, { at: [s * .04, -.09, .02], parent: bodyB }); }
	for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.045, .12, 6), blue, { at: [0, .11 - i * .02, -.05 - i * .025], turn: [-1.0 - i * .2, 0, 0], size: [.5, 1, .5], parent: headB });
	const tail = node(bodyB, [0, .0, -.13]); for (const x of [-1, 0, 1]) mesh(new THREE.SphereGeometry(.1, 10, 8), x ? sea : blue, { at: [x * .025, 0, -.09], turn: [0, x * -.15, 0], size: [.3, .1, 1.3], parent: tail });
	const wingGeo = (() => { const s = new THREE.Shape(); s.moveTo(0, .07); s.quadraticCurveTo(.2, .13, .4, .02); for (let i = 0; i < 7; i++) { const x = .4 - i * .055; s.lineTo(x - .02, -.13 - .05 * Math.sin(i * .5) - .03); s.lineTo(x - .05, -.1 - .05 * Math.sin(i * .5)); } s.lineTo(0, -.1); return new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }).rotateX(Math.PI / 2); })();
	const wings = [-1, 1].map(s => { const w = node(bodyB, [s * .09, .15, -.01]); const m = mesh(wingGeo, sea, { parent: w }); m.scale.x = s; m.material.side = THREE.DoubleSide; return { w, s }; });

	/* ---- loose stuff: rubble, dust, light in the air ---- */
	const locks = stones.filter(s => Math.max(...s.h) > .5).map(s => [s.t1, s]); const bits = Array.from({ length: 230 }, (_, i) => { const s = stones[Math.floor(R() * 14)], late = i % 5 === 0; return { t: late ? SNAP + rr(-.05, .5) : i % 3 ? s.t0 + rr(0, .5) : s.t1 + rr(-.02, .06), from: late ? head : s.m, at: V(rr(-1, 1), rr(-1, .2), rr(-1, 1)), v: V(rr(-1.6, 1.6), rr(-.3, 2.4), rr(-.6, 2.2)), k: rr(.03, .11) * (i % 9 ? 1 : 1.7), s: V(rr(-9, 9), rr(-9, 9), 0) }; });
	const rubble = many(block([1, .8, .9], 90, { n: 4, r: .2, chips: 7 }), stoneMat({ scale: 2, moss: -.6 }), bits.map(() => ({ color: 0x9a9080 })), world);
	const dustSeed = Array.from({ length: 520 }, () => [R(), R(), R(), R(), R()]);
	const EVENTS = [...locks.map(([t, s]) => ({ t, from: s.m, n: 1, big: Math.max(...s.h) > .9 })), { t: SEAT, from: head, big: true, low: -1 }, { t: SEAT + .01, from: head, big: true, low: -1 }, { t: SNAP, from: head, big: true, low: -.9 }, { t: 1.0, from: stones[0].m, big: true }, { t: 1.4, from: chest.m, big: true }];
	const dust = puffs(520, (i, t) => { const [a, b, c, d, e] = dustSeed[i];
		if (i < 330) { const ev = EVENTS[i % EVENTS.length], u = t - ev.t; if (u < 0 || u > 1.7) return null; ev.p ??= ev.where(); const w = 6.283 * a, v = (ev.big ? 2.3 : 1.4) * (.4 + b), g = 1 - Math.exp(-u * 3.4); return { at: V(ev.p.x + Math.cos(w) * v * g, ev.p.y + (ev.low ?? 0) + (c - .5) * .7 - u * .35 * d + .1, ev.p.z + Math.sin(w) * v * g * .8 + .5), size: (.16 + .75 * g) * (.6 + .8 * e), alpha: .34 * (1 - u / 1.7) ** 1.6 * smooth(0, .05, u) }; }
		// thin streams that trickle off the trembling stones
		const T = .8 + a * .5, born = STIR - .1 + b * 4.1, u = t - born; if (u < 0 || u > T) return null; const s = i % 3 ? stones[Math.floor(c * 12)] : null, p = s ? s.now : head.now; if (!p) return null; return { at: V(p.x + (d - .5) * 2.2, Math.max(.1, p.y + .4 - 2.4 * u * u - .2 * u), p.z + .9 + (e - .5) * .5), size: .07 + u * .28, alpha: .3 * (1 - u / T) }; }, { color: 0xd8c39a, softness: 1.1 });
	const motes = puffs(230, (i, t) => { const [a, b, c, d, e] = dustSeed[i]; const z = -5 + c * 20; return { at: V((a - .5) * 11 + Math.sin(t * .5 + i) * .4, (b * 11 + t * .12 * (d - .3)) % 11, z), size: .012 + .022 * e, alpha: .65 * (.35 + .65 * Math.sin(t * (1 + d * 2) + i) ** 2) }; }, { color: 0xffe9b0, add: true, softness: .2 });
	const fall = Array.from({ length: 46 }, () => ({ x: rr(-5, 5), z: rr(-4, 12), h: rr(6, 13), t: rr(-3, 4), v: rr(.9, 1.6), k: rr(.13, .24), s: R() * 6 })), leaves = many(leafGeo(.34, .35), place.leaf, fall.map(() => ({ color: new THREE.Color().setHSL(rr(.12, .22), .7, .26) })), world);
	world.add(dust, motes);
	const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); gl_FragColor = vec4(mix(vec3(.85, .85, .38), vec3(.22, .46, .34), smoothstep(0., .6, n.y)) * .8, 1.); }' })); dome.renderOrder = -9; world.add(dome);

	/* ---- light ---- */
	const sun = new THREE.DirectionalLight(0xffdc9c, 7.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 75 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; const sunHome = SUN.clone().multiplyScalar(40).add(V(0, 3, 0)); sun.position.copy(sunHome); sun.target.position.set(0, 3, 0); world.add(sun, sun.target);
	// The closed roof of the forest, seen only by the sun: it has a few openings, placed so that each shaft falls where the picture wants it.
	const RY = 20, over = (x, y, z) => { const k = (RY - y) / SUN.y; return [x + SUN.x * k, z + SUN.z * k]; }, Z0 = over(0, 3, -11)[1], GAPS = [[-.6, 2.2, 3.0, 1.9], [2.2, 3.6, .2, 1.1], [-3.4, 3, -.6, .6], [3.8, 3, 1.3, .55], [-1.9, 7.4, .3, 1.25], [3.0, 1, 5.6, .7], [-2.4, 0, 6.8, .8], [.8, 0, 9.0, .8], [-3.8, 3, -5, .9], [1.0, 3, -6, .8], [4.4, 3, -4.4, .7], [-6.5, 3, 2, .9], [6.5, 3, 6, .9], [2.4, 0, 11.8, .7], [-1.4, 0, 12.6, .6], [2.6, 6.2, .8, .8], [.2, 5.4, 3.6, 1.0]];
	const sieve = picture(2048, 2048, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); for (const [x, y, z, a] of GAPS) { const [cx, cz] = over(x, y, z), X = (cx + 35) / 55 * w, Y = (cz - Z0) / 55 * w, A = a / 55 * w, k = R() * 6; c.fillStyle = '#000'; c.beginPath(); for (let i = 0; i < 40; i++) { const b = i / 40 * 6.2832, q = A * (1 + .25 * Math.sin(b * 3 + k) + .15 * Math.sin(b * 7 + k * 2)); c.lineTo(X + Math.cos(b) * q, Y + Math.sin(b) * q * 1.2); } c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const b = R() * 6.3, q = A * rr(.45, 1.15); c.beginPath(); c.ellipse(X + Math.cos(b) * q, Y + Math.sin(b) * q * 1.2, A * .22, A * .09, R() * 3, 0, 7); c.fill(); } } }, { data: true }); sieve.flipY = false;
	const lid = new THREE.Mesh(new THREE.PlaneGeometry(55, 55).rotateX(Math.PI / 2).translate(-35 + 27.5, RY, Z0 + 27.5), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, alphaMap: sieve, alphaTest: .5 })); lid.castShadow = true; lid.frustumCulled = false; world.add(lid);
	const fill = new THREE.HemisphereLight(0x9fc9b4, 0x4a4a22, .95); world.add(fill);

	/* ---- the air: light is followed through the dust, step by step, asking the sun's shadow at each step ---- */
	const back = new THREE.WebGLRenderTarget(film.width, film.height, { type: THREE.HalfFloatType }); back.depthTexture = new THREE.DepthTexture(film.width, film.height, THREE.UnsignedIntType);
	const air = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: back.texture }, tD: { value: back.depthTexture }, sh: { value: null }, shM: { value: new THREE.Matrix4() }, inv: { value: new THREE.Matrix4() }, camW: { value: new THREE.Matrix4() }, sunD: { value: SUN }, uTime: U.time, uRand: U.rand, pulse: { value: 0 }, core: { value: V() }, eyeA: { value: V() } },
		vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
		fragmentShader: `precision highp sampler2DShadow; varying vec2 v; uniform sampler2D tC, tD; uniform sampler2DShadow sh; uniform mat4 shM, inv, camW; uniform vec3 sunD, core, eyeA; uniform vec4 uRand; uniform float uTime, pulse;\n${NOISE}
			void main(){ vec4 p = inv * vec4(vec3(v, texture2D(tD, v).r) * 2. - 1., 1.); vec3 vp = p.xyz / p.w; float dist = length(vp), L = min(dist, 46.); vec3 ro = camW[3].xyz, rd = normalize(mat3(camW) * vp);
				float c = dot(rd, sunD), ph = .30 + 1.0 * pow(max(.5 + .5 * c, 0.), 4.), T = 1., j = fract(kh(vec3(gl_FragCoord.xy, 1.)) + uRand.x); vec3 sum = vec3(0.); const float N = 14.;
				for (float i = 0.; i < N; i++) { float a = i / N, b = (i + 1.) / N, t = mix(a, b, j); float dt = (b - a) * L; vec3 w = ro + rd * t * L; vec3 s = (shM * vec4(w, 1.)).xyz; float lit = all(greaterThan(s, vec3(0.))) && all(lessThan(s, vec3(1.))) ? texture(sh, vec3(s.xy, s.z - .001)) : step(w.z, -11.);
					float n = kn(w * .55 + vec3(uTime * .25, -uTime * .1, uTime * .12)); float den = (.0022 + .0072 * n) * (1. + .8 * exp(-max(w.y, 0.) * .35)) * smoothstep(0., 5., t * L); den *= 1. + smoothstep(-8., -22., w.z) * 3.;
					vec3 li = vec3(1., .77, .36) * lit * ph * 8.2 * mix(1., .8, smoothstep(-9., -22., w.z)) + mix(vec3(.05, .115, .10), vec3(.20, .32, .19), smoothstep(-6., -28., w.z)); T *= exp(-den * dt); sum += li * den * dt * T; }
				gl_FragColor = vec4(texture2D(tC, v).rgb * T + sum, 1.); }` });
	const stage = new THREE.Scene(), pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), air); pane.frustumCulled = false; stage.add(pane);

	/* ---- acting ---- */
	const lean = keys([[2.55, 0], [3.08, .62], [3.34, .58], [3.46, .46], [3.95, .04], [4.18, -.05], [4.4, .02], [5.05, -.05], [5.3, -.03], [6.15, .82], [6.5, .77], [7.2, .64], [9, .66]]);
	const sway = keys([[0, 0], [5.2, 0], [6.1, .05], [6.9, .02], [7.6, -.05], [9, -.06]]);
	const carry = keys([[SNAP - .1, HEAP.p.toArray()], [SNAP, [-.12, 1.25, 3.6]], [3.62, [-.08, 2.9, 3.9]], [3.86, [0, 5.4, 3.0]], [4.04, [0, 7.5, .9]], [4.2, [0, 7.4, .2]]]);
	const lids = keys([[WAKE, 0], [WAKE + .12, .7], [WAKE + .22, .12], [WAKE + .36, .92], [5.6, .9], [6.42, .9], [6.5, 0], [6.62, 1.05], [7.7, 1.02], [8.05, .95], [9, .93]]), squint = keys([[7.9, 0], [8.25, 1], [9, 1]]), tiltHead = keys([[5, 0], [6.2, 0], [6.75, .2], [7.3, .16], [7.8, -.1], [9, -.13]]);
	const PERCH = V(.62, 2.62, 5.75);
	const flight = keys([[6.55, [4.2, 6.4, 3.6]], [6.85, [2.0, 5.0, 6.1]], [7.12, [-.55, 3.9, 6.5]], [7.34, [-.35, 3.35, 6.05]], [BIRD, PERCH.toArray()]]);
	const eyeB = keys([[CUT, [-1.0, .75, 9.3]], [6.1, [-.5, 1.3, 8.35]], [6.7, [-.35, 1.7, 8.55]], [7.4, [-.1, 2.5, 9.6]], [9, [.12, 2.75, 9.2]]]), aimB = keys([[CUT, [0, 5.6, .5]], [5.4, [0, 5.4, 1]], [6.15, [0, 3.95, 3.5]], [6.7, [0, 3.95, 3.7]], [7.5, [.1, 3.75, 4]], [9, [.12, 3.72, 4]]]);
	const eyeA = keys([[0, [1.1, 1.5, 15.4]], [1.2, [.35, 1.75, 11.6]], [2.0, [-.3, 1.9, 12.8]], [3.0, [-.6, 2.1, 15.2]], [4.15, [-.35, 2.5, 15.6]], [5, [-.15, 3.3, 12.6]]]), aimA = keys([[0, [-.1, 2.7, 0]], [1.2, [-.1, 2.35, 1]], [2.1, [0, 3.3, 0]], [3.2, [0, 3.4, 1]], [4.1, [0, 5.0, 0]], [5, [0, 5.75, 0]]]);
	const hits = t => { let a = 0; for (const [k, s] of locks) if (t > k) a += Math.max(...s.h) * .035 * Math.exp(-(t - k) * 9) * Math.cos((t - k) * 38); return a + (t > SEAT ? .13 * Math.exp(-(t - SEAT) * 8) * Math.cos((t - SEAT) * 30) : 0); };
	const jolts = t => smooth(STIR - .1, 1.2, t) * smooth(3, 2.4, t) * .012 + (t > SEAT ? .05 * Math.exp(-(t - SEAT) * 5) : 0);
	const HEADC = V(0, .98, .42), headAt = (t, p, q) => { neck.updateWorldMatrix(true, false); const np = neck.localToWorld(HEADC.clone()), nq = neck.getWorldQuaternion(new THREE.Quaternion());
		const w = smooth(3.8, 4.1, t); p.copy(t < SNAP - .1 ? HEAP.p : carry(t)); np.y += .75 * (1 - smooth(4.03, SEAT, t) ** 2) * (t < SEAT ? 1 : 0); p.lerp(np, w); q.copy(HEAP.q).slerp(nq, smooth(3.45, 4.0, t));
		if (t > 3.9 && t < 5) q.multiply(q4(0, keys([[3.9, .0], [SEAT, .34], [4.36, -.05], [4.5, 0]])(t), 0));
		if (t > CUT) { const cam = eyeB(t), f = cam.clone().sub(p).normalize(), to = basis(V(0, 1, 0), f), fwd = basis(V(0, 1, 0).addScaledVector(f, -f.y).normalize(), f); q.slerp(fwd, smooth(5.15, 5.9, t) * .92); const b = smooth(7.3, 7.8, t); q.multiply(q4(b * .10, b * .10, tiltHead(t))); }
		if (t < SNAP) { const k = smooth(STIR, 1.3, t) * smooth(3.0, 2.2, t) * .007 + smooth(3.2, 3.3, t) * .02; p.add(V(Math.sin(t * 58), Math.sin(t * 71 + 1), Math.sin(t * 49)).multiplyScalar(k)); q.multiply(q4(0, 0, Math.sin(t * 52) * k * .8)); } };
	const hp = V(), hq = new THREE.Quaternion(), pp = V(), qq = new THREE.Quaternion(), ss = V(), one = V(1, 1, 1);
	const pose = t => {
		torso.rotation.set(lean(t), 0, sway(t)); torso.position.y = 1.6 + hits(t) + Math.sin(t * 2.2) * .02 * smooth(4.4, 5, t); torso.scale.setScalar(1); root.updateMatrixWorld(true);
		headAt(t, hp, hq); headN.position.copy(hp); headN.quaternion.copy(hq); headN.updateMatrixWorld(true);
		const hold = smooth(2.75, GRAB, t) * smooth(4.55, 4.25, t), ground_ = smooth(5.3, 6.1, t), offer = smooth(6.45, 7.15, t);
		for (const a of arms) { const s = a.s, S = a.joint.getWorldPosition(V()), rest = V(s * 3.25, .55, 1.5).lerp(V(s * 2.95, .45, 4.0), ground_), open = 1 + .35 * (1 - smooth(GRAB - .15, GRAB, t)) + .5 * smooth(4.22, 4.4, t);
			const side = V(s * 1.72 * open, -.35, .05).applyQuaternion(hq).add(hp); let W = rest.lerp(side, hold), fd = V(s * .12, -.12, 1).lerp(V(-s * .1, mix(-.55, .75, smooth(3.6, 4, t)), .75), hold), pd = V(0, -1, .05).lerp(V(-s, 0, 0), hold);
			if (s > 0 && offer > 0) { const dip = t > BIRD ? -.09 * Math.exp(-(t - BIRD) * 5) * Math.cos((t - BIRD) * 14) - .0 : 0, br = Math.sin(t * 2.4) * .015; W.lerp(V(PERCH.x + 1.42, PERCH.y - .52 + dip + br, PERCH.z - .36), offer); W.y += Math.sin(offer * 3.14) * .5; fd.lerp(V(-1, .10, .22), offer); pd.lerp(V(0, -.25, -1), offer); }
			fd.normalize(); pd.normalize(); const d = W.clone().sub(S); let L = d.length(); const max = L1 + L2 - .03; if (L > max) { W = S.clone().addScaledVector(d, max / L); L = max; } d.normalize();
			const c = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - c * c)), pole = V(s * 1.0, -.35, -.55); pole.addScaledVector(d, -pole.dot(d)).normalize(); const E = S.clone().addScaledVector(d, c).addScaledVector(pole, h);
			a.upper.position.copy(S).lerp(E, .5); a.upper.quaternion.copy(basis(S.clone().sub(E), V(0, .2, 1))); a.fore.position.copy(E).lerp(W, .5); a.fore.quaternion.copy(basis(E.clone().sub(W), V(s * .3, .2, 1))); a.hand.position.copy(W).addScaledVector(fd, .4); a.hand.quaternion.copy(basis(fd, pd.clone().negate()));
			const grip = hold * (1 - smooth(4.22, 4.4, t)); a.fingers.forEach(([b, k], f) => { const point = s > 0 ? offer : 0, base = .22 + f * .03 + grip * .28; if (f === 3) { b.rotation.x = -.3 - point * .5; k.rotation.x = -.25 - point * .4; return; } const curl = f === 0 ? mix(base, .02, point) : mix(base, 1.35, point); b.rotation.x = -curl; k.rotation.x = -(f === 0 ? mix(base, .06, point) : mix(base * 1.1, 1.5, point)); });
			for (const n of [a.upper, a.fore, a.hand]) n.updateMatrixWorld(true); }
		for (const s of stones) { s.n.updateWorldMatrix(true, false); s.n.matrixWorld.decompose(pp, qq, ss); const u = clamp((t - s.t0) / (s.t1 - s.t0));
			if (u < 1) { const e = u < 1 ? .28 * smooth(0, .6, u) + .72 * u ** 3.4 : 1, up = s.arc * Math.sin(Math.PI * Math.min(1, u * 1.12) ** .8) * (u < .893 ? 1 : 0), tr = smooth(STIR, 1.4, t) * (1 - u) * (.010 + .014 * smooth(0, .1, u)); pp.lerpVectors(s.heapP, pp, e); pp.y += Math.max(0, up); pp.add(V(Math.sin(t * 55 + s.seed), Math.sin(t * 67 + s.seed * 2), Math.sin(t * 48 + s.seed * 3)).multiplyScalar(tr)); qq.copy(s.heapQ.clone().slerp(qq, e)); qq.multiply(new THREE.Quaternion().setFromAxisAngle(s.axis, .5 * Math.sin(Math.PI * u) * (1 - u) + Math.sin(t * 51 + s.seed) * tr)); }
			s.m.matrix.compose(pp, qq, one); s.m.matrixWorldNeedsUpdate = true; (s.now ??= V()).copy(pp); }
		head.matrix.compose(hp, hq, one); head.matrixWorldNeedsUpdate = true; (head.now ??= V()).copy(hp); world.updateMatrixWorld();
	};
	for (const e of EVENTS) e.where = () => { throw new Error('unset'); };
	for (const e of EVENTS) { pose(e.t); e.p = e.from.getWorldPosition(V()); }
	for (const b of bits) { pose(b.t); b.p = b.from.localToWorld(b.at.clone()); if (b.p.y < .1) b.p.y = .1; }
	pose(0); for (const k of ropes) k.rest = k.g.distanceTo(k.m.localToWorld(k.at.clone())) * 1.1; for (const k of ropes) { pose(k.snap); k.cut = k.g.clone().lerp(k.m.localToWorld(k.at.clone()), .48 + .1 * Math.sin(k.i * 3)); }
	const o3 = new THREE.Object3D();

	return {
		sound: [
			{ t: 0.35, s: 'thunder', gain: 0.35, pitch: 0.6, far: 0.3 },
			{ t: 1.5, s: 'stone', gain: 0.5, pitch: 0.8, pan: 0 },
			{ t: 1.62, s: 'stone', gain: 0.35, pitch: 1.1, pan: 0 },
			{ t: 1.78, s: 'stone', gain: 0.4, pitch: 1, pan: 0 },
			{ t: 1.95, s: 'stone', gain: 0.6, pitch: 0.85, pan: 0 },
			{ t: 2.2, s: 'stone', gain: 0.75, pitch: 0.75, pan: -0.3 },
			{ t: 2.42, s: 'stone', gain: 0.55, pitch: 0.95, pan: 0.3 },
			{ t: 2.54, s: 'stone', gain: 0.55, pitch: 1, pan: -0.3 },
			{ t: 2.62, s: 'stone', gain: 0.35, pitch: 1.2, pan: 0.3 },
			{ t: 2.72, s: 'stone', gain: 0.5, pitch: 1.1, pan: -0.3 },
			{ t: 2.86, s: 'stone', gain: 0.45, pitch: 1.15, pan: 0.3 },
			{ t: 2.98, s: 'stone', gain: 0.3, pitch: 1.4, pan: -0.3 },
			{ t: 1.95, s: 'thud', gain: 0.4 },
			{ t: 2.2, s: 'thud', gain: 0.5 },
			{ t: GRAB, s: 'stone', gain: 0.4, pitch: 1.3 },
			{ t: SNAP, s: 'crack', gain: 0.5 },
			{ t: SNAP + .1, s: 'crunch', gain: 0.4 },
			{ t: SEAT, s: 'heavy', gain: 1 },
			{ t: SEAT, s: 'stone', gain: 0.7, pitch: 0.6 },
			{ t: WAKE + .13, s: 'swell', gain: 0.45, dur: 2.4 },
			{ t: WAKE + .6, s: 'chime', gain: 0.25, pitch: 0.6 },
			{ t: 5.85, s: 'stone', gain: 0.35, pitch: 0.7 },
			{ t: 6.2, s: 'moan', gain: 0.45, dur: 1.6, pitch: 1.3 },
			{ t: 6.65, s: 'flap', gain: 0.4, pan: 0.1 },
			{ t: 6.85, s: 'flap', gain: 0.35, pan: 0.1 },
			{ t: BIRD - .2, s: 'chirp', gain: 0.35, pan: 0.1 },
			{ t: 8.3, s: 'chirp', gain: 0.4, pan: 0.1 },
		], room: 'cave',
		music: { style: 'suspense', gain: .22, parts: ['low', 'pad'] }, ambience: [{ s: 'night', gain: .2 }, { s: 'birds', gain: .25 }],
		duration: END, scene: stage, glow: 1.25,
		update(t) {
			pose(t); place.setJolt(jolts(t)); ropes.forEach(k => bendRope(k, t));
			// eyes
			const L = clamp(lids(t), 0, 1.1), sq = squint(t), on = smooth(WAKE, WAKE + .3, t), power = on * (1 + 1.6 * Math.exp(-Math.max(0, t - WAKE - .3) * 5)); eyePower.value = power;
			for (const e of eyes) { e.top.rotation.x = mix(1.52, -.42, L); e.low.rotation.x = mix(3.62, 3.02, Math.max(sq * .4, 1 - Math.min(1, L * 1.6))); e.top.rotation.z = -e.s * .12; }
			const b = t < 6.6 ? eyeB(Math.max(t, CUT)) : null, target = t < CUT ? eyeA(t) : eyeB(t); if (t > 6.6) target.lerp(bird.position.clone().setY(bird.position.y + .15), smooth(6.62, 6.8, t)); const l = head.worldToLocal(target.clone()); l.y -= .1; l.normalize(); l.x = clamp(l.x, -.42, .42); l.y = clamp(l.y, -.24, .3); look.value.copy(l.setZ(Math.max(.6, l.z)).normalize());
			eyeLight.position.copy(head.localToWorld(V(0, .1, 1.9))); eyeLight.intensity = power * Math.min(1, L) * .26;
			// light runs through the carvings from the chest outwards
			for (const s of stones) s.m.material.userData.u.uLit.value = (s === chest ? smooth(SEAT - .02, SEAT + .1, t) : smooth(SEAT + .05 + s.now.distanceTo(chest.now) * .05, SEAT + .18 + s.now.distanceTo(chest.now) * .05, t)) * (1 + 1.5 * Math.exp(-Math.max(0, t - SEAT - .15) * 4) - .45 * smooth(4.8, 5.6, t)); head.material.userData.u.uLit.value = smooth(WAKE - .1, WAKE + .1, t) * .9;
			coreLight.position.copy(chest.m.localToWorld(V(0, 0, 2.0))); coreLight.intensity = 1.8 * smooth(SEAT, SEAT + .1, t) * (.14 + Math.exp(-Math.max(0, t - SEAT) * 3));
			// bird
			birdLight.position.copy(bird.position).add(V(-.5, .7, 1.3)); birdLight.intensity = t > 6.5 ? 2.2 : 0; const landed = t >= BIRD, u = t - BIRD, tip = arms[1].fingers[0][1].localToWorld(V(.0, .42, 0)), perch = V(tip.x, tip.y + .2 + .09, tip.z), f = flight(Math.min(t, BIRD)); if (t < 6.5) bird.position.set(0, -50, 0); else if (!landed) bird.position.copy(f).lerp(perch, smooth(7.2, BIRD, t)); else { bird.position.copy(perch); const hop = clamp((t - 8.32) / .2); bird.position.y += Math.sin(hop * Math.PI) * .1; }
			bird.scale.setScalar(1.35); const v = flight(Math.min(t + .03, BIRD)).sub(flight(Math.min(t, BIRD) - .03)), yaw = Math.atan2(v.x, v.z), settle = smooth(7.25, BIRD, t); bird.rotation.set(mix(.5, -.0, settle) - .5 * Math.sin(settle * 3.14), mix(yaw, landed && t > 8.32 ? mix(.95, -.55, smooth(8.32, 8.5, t)) : .95, settle), 0);
			const fold = smooth(BIRD + .02, BIRD + .2, t), flap = Math.sin(t * 2 * Math.PI * 8.5); for (const { w, s } of wings) { w.rotation.set(mix(0, .25, fold), s * mix(-.1, 1.42, fold), s * mix(flap * .95 + .2, -.1, fold), 'ZYX'); w.scale.setScalar(mix(1, .8, fold)); w.scale.z = mix(1, .7, fold); } tail.rotation.x = -.2 + (landed ? .5 * Math.exp(-u * 5) * Math.sin(u * 22) : 0); headB.rotation.set(0, t > 7.8 ? .5 * (smooth(7.8, 7.86, t) - 1.6 * smooth(8.1, 8.16, t) + .7 * smooth(8.6, 8.66, t)) : 0, t > 8 ? .35 * (smooth(8.1, 8.16, t) - smooth(8.6, 8.66, t)) : 0);
			// rubble and leaves
			bits.forEach((k, i) => { const a = t - k.t; if (a < 0) o3.position.set(0, -20, 0); else { const g = .05, drop = k.p.y + k.v.y * a - 4.9 * a * a, land = (k.v.y + Math.sqrt(k.v.y ** 2 + 19.6 * Math.max(0, k.p.y - g))) / 9.8, w = Math.min(a, land + .12 * (1 - Math.exp(-Math.max(0, a - land) * 6))); const b = a > land ? Math.max(0, .9 * (a - land) - 4.9 * (a - land) ** 2) : 0; o3.position.set(k.p.x + k.v.x * w, a > land ? g + b : drop, k.p.z + k.v.z * w); o3.rotation.set(k.s.x * w, k.s.y * w, i); } o3.scale.setScalar(k.k); o3.updateMatrix(); rubble.setMatrixAt(i, o3.matrix); }); rubble.instanceMatrix.needsUpdate = true;
			fall.forEach((k, i) => { const a = t - k.t, y = k.h - k.v * a; o3.position.set(k.x + Math.sin(a * 2 + k.s) * .5, a < 0 ? 40 : Math.max(.06, y), k.z + Math.cos(a * 1.7 + k.s) * .3); if (y < .06) { o3.rotation.set(1.6, k.s, 0); } else o3.rotation.set(1.2 + Math.sin(a * 3 + k.s) * .8, k.s + a, Math.cos(a * 2.6) * .7); o3.scale.setScalar(k.k); o3.updateMatrix(); leaves.setMatrixAt(i, o3.matrix); }); leaves.instanceMatrix.needsUpdate = true;
			dust.set(t); motes.set(t); world.updateMatrixWorld();
		},
		before(renderer, lens, t, s) {
			const r = U.rand.value; sun.position.set(sunHome.x + (r.x - .5) * .8, sunHome.y, sunHome.z + (r.y - .5) * .8);
			if (!sky) makeSky(); const z = r.x, q = 6.2832 * r.y, y = Math.sqrt(1 - z * .9), d = Math.sqrt(1 - y * y), D = 34; sky.position.set(d * Math.cos(q) * D, 3 + y * D, 1 + d * Math.sin(q) * D);
			renderer.setRenderTarget(back); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(world, lens);
			const u = air.uniforms; u.sh.value = sun.shadow.map.depthTexture; u.shM.value.copy(sun.shadow.matrix); u.inv.value.copy(lens.projectionMatrixInverse); u.camW.value.copy(lens.matrixWorld);
		},
		camera(t) {
			const bump = shake(t, SEAT, .11).add(shake(t, SNAP, .05)); for (const [k, s] of locks) if (Math.max(...s.h) > .9) bump.add(shake(t, k, .035, 11, 8)); const rum = smooth(STIR, 1.2, t) * smooth(3, 2.3, t) * .007; bump.add(V(Math.sin(t * 43), Math.sin(t * 57 + 1), 0).multiplyScalar(rum)).add(drift(t, .035, 1.4));
			if (t < CUT - 1e-4) return { eye: eyeA(t).add(bump), target: aimA(t).add(bump.clone().multiplyScalar(.5)), fov: 47, roll: 0, aperture: .03, focus: eyeA(t).z - mix(3.8, .8, smooth(1.4, 2.4, t)) };
			const e = eyeB(t); return { eye: e.clone().add(bump), target: aimB(t), fov: 58, roll: .03 * Math.sin(t * .8), aperture: .022, focus: mix(e.distanceTo(head.now) - 1.1, e.distanceTo(PERCH) + .55, smooth(6.9, 7.5, t)) };
		},
		grade: t => ({ exposure: t < CUT ? .86 : .92, bloom: .45, vignette: .6, saturation: 1.14, contrast: t < CUT ? 1.34 : 1.22, lift: [.0, .014, .018], grain: .035, warmth: .02, fade: smooth(END, END - .12, t) * .0 + 1 }),
	};
	var sky; function makeSky() { sky = new THREE.DirectionalLight(0xa9d2c4, 1.5); Object.assign(sky.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 25, far: 70 }); sky.castShadow = true; sky.shadow.mapSize.setScalar(1024); sky.shadow.bias = -.0008; sky.shadow.normalBias = .03; sky.target.position.set(0, 3, 1); world.add(sky, sky.target); sky.target.updateMatrixWorld(); }
};
