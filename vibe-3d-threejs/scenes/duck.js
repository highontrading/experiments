import * as THREE from 'three';
import { V, keys, drift, shake, smooth, clamp, mix, U } from '../src/kit.js';
import { place, model, mirror } from '../src/place.js';
import { voice, water, splash, spray, sign, wire, orange, drop } from '../src/reel.js';

/* A giant rubber duck drops into a hotel pool. Then it turns into its own wire drawing, and a crowd of small ones follows. */
export default async film => {
	const scene = new THREE.Scene(), R = await voice('duck'), HIT = R.at('wet') - .05, W0 = R.at("it's") - .1, W1 = R.at('with') - .1, D2 = R.at('drop'), CTA = R.at('comment');
	const P = await place(film, scene, 'pool', { height: .85, radius: 13, shadow: 5, center: V(0, 1, -6.5), catcher: false, sun: { dir: [.55, .8, .5], E: [3.4, 3.0, 2.4], size: .02 }, gain: .42 });
	const M = mirror(scene, { hide: [P.dome], size: [540, 960] });
	const LZ = -4.1, Z = -6.6, big = new THREE.Group(), src = await model('rubber_duck_toy'), duck = src.clone(); duck.scale.setScalar(8.6); big.add(duck); scene.add(big); big.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshPhysicalMaterial().copy(o.material); o.material.roughness = 1; o.material.color.setRGB(1.5, 1.62, 1); o.material.clearcoat = .5; o.material.clearcoatRoughness = .18; } });
	const W = wire(big, 0xffffff);
	// the small ones: where and when each lands
	const small = [[-1.25, -3.9, 0, 1.5, .6], [1.2, -4.3, .16, 1.7, -2.4], [-1.9, -6.2, .3, 1.9, 1.4], [2.05, -6.0, .42, 1.6, -1], [-.95, -3.2, .55, 1.1, .2], [-2.6, -8.6, .2, 2, 2.2], [2.7, -8.8, .34, 2, -.6]].map(([x, z, d, s, turn]) => { const g = src.clone(); g.scale.setScalar(s); scene.add(g); return { g, x, z, s, turn, t: D2 + d }; });
	const letters = await sign(scene, orange(), { size: .56, at: [0, 0, LZ], t0: CTA + .02, step: .1, fall: 5, keep: 0, depth: .34 });
	const hits = [{ at: [0, 0, Z], t0: HIT, up: 9.5, out: 3.6, rim: 1.0, count: 5200, big: 1, puffs: 170 }, { at: [0, 0, Z], t0: HIT + .16, up: 6, out: 5.2, rim: 1.2, count: 3000, big: .8, puffs: 80 }, ...small.map(s => ({ at: [s.x, 0, s.z], t0: s.t, up: 3.6, out: 1.1, rim: .16 * s.s, count: 420, big: .5, puffs: 14 })), ...letters.hits.map((t, i) => ({ at: [letters.children[i].userData.home.x, 0, LZ], t0: t, up: 2.8, out: .8, rim: .2, count: 380, big: .42, puffs: 10 }))];
	const drops = splash(scene, hits, { size: .019 }), mist = spray(scene, hits); drops.renderOrder = 3;
	const ring = (x, z, t0, a, k = 1) => `{ float r = length(p - vec2(${x.toFixed(3)}, ${z.toFixed(3)})), u = t - ${t0.toFixed(3)}; if (u > 0.) { float e = r - u * 2.6; h += ${a.toFixed(3)} * sin(e * ${(4.2 / k).toFixed(2)}) * exp(-e * e * ${(.5 / k / k).toFixed(2)}) * exp(-u * .75) * smoothstep(0., .25, u); h -= ${(a * 1.9).toFixed(3)} * exp(-r * r * ${(.9 / k / k).toFixed(2)}) * exp(-u * 3.2) * cos(u * 7.) * smoothstep(0., .08, u); } }`;
	const sea = water(P, M, { radius: 13, tint: [.9, 1.05, 1.02], calm: .03, bend: 2.0, cut: 'length(w.xz) > 12.6', glint: { dir: [.3, .5, -.8], E: [.5, .5, .45] },
		waves: `h += (sin(p.x * 1.7 + t * 1.5) * sin(p.y * 1.3 - t * 1.2)) * .012; ${ring(0, Z, HIT, .2)} ${small.map(s => ring(s.x, s.z, s.t, .035, .35)).join('')} ${letters.hits.map((t, i) => ring(letters.children[i].userData.home.x, LZ, t, .025, .3)).join('')} h *= 1. - smoothstep(9., 12.6, length(p));`,
		foam: `(1. - smoothstep(.15, .9, abs(length(w.xz - vec2(0., ${Z.toFixed(2)})) - 1.0 - max(uTime - ${HIT.toFixed(3)}, 0.) * 1.5))) * smoothstep(0., .1, uTime - ${HIT.toFixed(3)}) * exp(-max(uTime - ${HIT.toFixed(3)}, 0.) * 1.1) * smoothstep(.42, .7, kf(vec3(w.xz * 3.2, uTime * .5))) * 1.3` });
	const bob = (t, t0, a) => { const u = t - t0; return u < 0 ? 0 : -a * Math.exp(-u * 1.5) * Math.cos(u * 6.2) * (1 - Math.exp(-u * 9)) - .0; };
	const eye = keys([[0, [.25, .62, .6]], [HIT, [.2, .62, .5]], [R.at("there's"), [-.9, .95, .1]], [W0, [-1.0, 1.25, .1]], [W1, [.6, 1.15, .2]], [D2, [.5, 1.3, .9]], [CTA, [.12, .95, 1.5]], [R.duration, [-.12, .8, 1.25]]]), aim = keys([[0, [0, 1.9, Z]], [HIT, [0, 1.35, Z]], [W0, [0, 1.3, Z]], [D2, [0, .95, Z]], [CTA, [0, .85, -5]], [R.duration, [0, .85, -5]]]);
	return { duration: R.duration, scene, busy: [[HIT - .9, HIT + 1.1], [D2 - .8, D2 + 1.1], [CTA - .7, CTA + .9]], glow: 1.4,
		update(t, s) {
			P.update(t, s); const u = t - HIT, y = u < 0 ? 3.2 * u * u - u : 0;
			big.position.set(0, (u < 0 ? y : 0) - .32 * smooth(-.02, .12, u) - .9 * (u > 0 ? Math.exp(-u * 3.4) * Math.sin(u * 8.5) : 0) + .05 * Math.sin(t * 2.1) * smooth(.8, 2, u), Z);
			big.rotation.set(.1 * Math.sin(t * 1.7) * smooth(0, 1, u) + (u > 0 ? .3 * Math.exp(-u * 1.6) * Math.sin(u * 5) : -.12), .55 + .25 * Math.sin(t * .5) + .12 * smooth(0, 3, u), .07 * Math.sin(t * 1.3 + 1) * smooth(0, 1, u));
			const sq = u > 0 ? Math.exp(-u * 5) * Math.sin(u * 20) * .1 : 0; big.scale.set(1 + sq * .6, 1 - sq, 1 + sq * .6);
			const on = t > W0 && t < W1 + .8; W.set(mix(3.2, -.6, smooth(W0, W0 + .75, t)) + (t > W1 - .1 ? mix(0, 3.8, smooth(W1 - .1, W1 + .7, t)) : 0), on);
			for (const q of small) { const v = t - q.t; q.g.visible = v > -.9; q.g.position.set(q.x, v < 0 ? 9 * v * v : -.035 * q.s + bob(t, q.t, .22) + .012 * Math.sin(t * 3 + q.x * 5), q.z); q.g.rotation.set(v < 0 ? v * 2.4 : .22 * Math.exp(-v * 1.5) * Math.sin(v * 7), q.turn + t * .15, v < 0 ? v * 1.5 : .1 * Math.sin(t * 2.2 + q.x)); }
			letters.set(t); letters.children.forEach((m, i) => { const v = t - letters.hits[i]; if (v > 0) { m.position.y += -.06 + bob(t, letters.hits[i], .3) + .018 * Math.sin(t * 2.4 + i); m.rotation.z += .05 * Math.sin(t * 1.9 + i * 1.3); m.rotation.x = .1 * Math.sin(t * 1.6 + i); } });
			drops.set(t); mist.set(t);
		},
		before: (r, lens) => M.draw(r, lens),
		camera: t => ({ eye: eye(t).add(drift(t, .02)).add(shake(t, HIT, .09, 9, 4)), target: aim(t), fov: 40, aperture: .018, focus: t > CTA ? eye(t).distanceTo(V(0, .5, LZ)) : undefined }),
		grade: t => ({ exposure: 1.02, vignette: .22, grain: .018, saturation: 1.12, contrast: 1.08, bloom: .35, warmth: .02 + .05 * smooth(R.at('light'), R.at('light') + .6, t) }) };
};
