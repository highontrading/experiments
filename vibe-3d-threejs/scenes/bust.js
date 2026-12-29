import * as THREE from 'three';
import { V, mat, keys, drift, smooth, clamp, mix, rng, puffs, easeOut } from '../src/kit.js';
import { place, model, mirror } from '../src/place.js';
import { voice, sign, gloss, slabs, phys } from '../src/reel.js';

/* A marble head in a real ballroom comes apart in slices, solid gold inside. */
export default async film => {
	const scene = new THREE.Scene(), R = await voice('bust'), A = R.at('this', 2) - .15, B = R.at('this', 3) - .2, C = R.at('every') - .1, CTA = R.at('comment');
	const P = await place(film, scene, 'ballroom', { height: 1.62, radius: 16, shadow: 2.2, center: V(0, .9, -3), gain: .75, bgGain: .82 }), M = mirror(scene, { hide: [P.dome, P.floor] }); gloss(P, M, { power: .55, blur: .03 });
	const key = new THREE.SpotLight(0xfff1dc, 46, 0, .5, .8, 2); key.position.set(-2.2, 3.4, -.6); key.target.position.set(0, 1, -3); key.castShadow = true; key.shadow.mapSize.setScalar(1024); key.shadow.bias = -.0005; key.shadow.radius = 4; scene.add(key, key.target);
	const root = new THREE.Group(); root.position.set(0, .06, -3); scene.add(root); const src = (await model('marble_bust_01')).children[0], S = 3.1, H = .515, N = 17; src.updateMatrixWorld();
	const g = src.geometry.clone().applyMatrix4(src.matrixWorld), marble = phys(src.material); marble.color.setRGB(1.55, 1.5, 1.46); marble.clearcoat = .35; marble.clearcoatRoughness = .25; marble.shadowSide = THREE.DoubleSide; marble.side = THREE.DoubleSide;
	const gold = mat({ color: 0xd07a10, metal: 1, rough: .2, roughVary: .12, vary: .1, bump: .5, scale: 26, side: THREE.DoubleSide, paint: 'height = height * .7 + .5 * sin(length(kitP.xz + (kBig - .5) * .02) * 420.) * .5;' }), goldL = new THREE.MeshPhysicalMaterial({ color: 0xffb23e, metalness: 1, roughness: .16 });
	const cuts = Array.from({ length: N + 1 }, (_, i) => .085 + (H - .085 + .001) * i / N); cuts.unshift(-.01);
	const list = slabs(g, cuts).map((s, i) => { const q = new THREE.Group(); for (const [geo, m] of [[s.skin, marble], [s.low, gold], [s.high, gold]]) if (geo) { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; q.add(o); } q.scale.setScalar(S); root.add(q); return q; });
	const r = rng(8), dust = puffs(60, (i, t) => { const u = (t - (i % 2 ? A : B)) - r() * 0; if (u < 0 || u > 1.6) return null; const a = i * 2.4, k = 1 - Math.exp(-3 * u); return { at: V(Math.cos(a) * (.3 + .5 * k), .3 + (i % 17) / 17 * 1.3 - .15 * u * u, -3 + Math.sin(a) * (.3 + .5 * k)), size: .05 + .16 * k, alpha: .1 * (1 - u / 1.6) }; }, { color: 0xfff0dd, softness: 1.4 }); scene.add(dust);
	const letters = await sign(scene, goldL, { size: .31, at: [0, 0, -1.85], t0: CTA + .02, step: .1, fall: 3, keep: .3, depth: .32 });
	const wave = (t, i, t0, gap, len) => { const u = clamp((t - t0 - i * gap) / len); return u * u * u * (u * (6 * u - 15) + 10); };
	const eye0 = keys([[0, [.05, 1.52, -1.25]], [R.at('here'), [-.1, 1.5, -1.0]], [A + .3, [-.5, 1.5, -.1]], [B, [-.75, 1.4, .5]], [B + 1.2, [-.3, 1.25, 1.75]], [C, [.65, 1.3, 1.7]], [CTA, [.25, 1.15, 1.35]], [R.duration, [-.12, 1.0, 1.05]]]), aim0 = keys([[0, [-.05, 1.46, -3]], [R.at('here'), [-.04, 1.44, -3]], [A + .3, [0, 1.3, -3]], [B, [0, 1.3, -3]], [B + 1.2, [0, 1.62, -3]], [C, [0, 1.6, -3]], [CTA, [0, .9, -2.8]], [R.duration, [0, .84, -2.8]]]);
	const back = t => smooth(C, CTA, t), eye = t => eye0(t).add(V(0, 0, .55 * back(t))), aim = t => aim0(t).add(V(0, -.16 * back(t) - .08 * smooth(CTA, R.duration, t), 0));      // steps back at the end, so the letters stay above Instagram's own caption
	return { duration: R.duration, scene, busy: [[A, A + 1.7], [B, B + 1.4], [C, C + 1], [CTA - .6, CTA + .9]], lamps: [{ light: key, home: key.position.clone(), size: .18 }],
		update(t, s) {
			P.update(t, s);
			list.forEach((q, i) => { const j = N - i, twist = wave(t, i, A, .035, 1.15) * Math.PI * 2, open = wave(t, j, B, .028, .8) * (1 - wave(t, i, C, .028, .55)), air = Math.sin(t * 1.5 + i * .55);
				q.rotation.y = -.35 + twist + open * (Math.sin(i * .5 + t * 1.1) * .55); q.position.set(open * Math.sin(i * .62 + t * .9) * .16, open * (i * .062 + .012 * air), open * Math.cos(i * .62 + t * .9) * .1); });
			dust.set(t); letters.set(t);
		},
		before: (rr, lens) => M.draw(rr, lens),
		camera: t => ({ eye: eye(t).add(drift(t, .012)), target: aim(t), fov: 38, aperture: .022, focus: t > CTA ? mix(eye(t).distanceTo(V(0, 1, -2.8)), eye(t).distanceTo(V(0, .4, -1.9)), smooth(CTA, CTA + .5, t)) : eye(t).distanceTo(aim(t)) - .15 }),
		grade: t => ({ exposure: .95, vignette: .38, grain: .02, saturation: 1.08, contrast: 1.1, bloom: .4, warmth: .02 }) };
};
