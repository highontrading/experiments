import * as THREE from 'three';
import { V, keys, drift, smooth, clamp, mix, rng, puffs, beam } from '../src/kit.js';
import { place, model, mirror } from '../src/place.js';
import { voice, sign, orange, phys, water, splash, spray } from '../src/reel.js';

/* The sea comes in through the ballroom doors, and a ship of the line follows it. */
export default async film => {
	const scene = new THREE.Scene(), R = await voice('ship'), CTA = R.at('comment'), IN = R.at('then') - .1, SEA = 1.25, BACK = -10.3, DEEP = -24, S = .125;
	const P = await place(film, scene, 'old_hall', { height: 3.2, radius: 10.9, shadow: 5, center: V(0, 2, -5.5), catcher: false, gain: 1.25, bgGain: .8 }), M = mirror(scene, { size: [540, 960], clear: 1 });
	const ship = new THREE.Group(), hull = (await model('dutch_ship_large_01')).clone(); hull.scale.setScalar(S); hull.position.x = -2.2 * S; ship.add(hull); scene.add(ship);
	hull.traverse(o => { if (!o.isMesh) return; o.material = phys(o.material); if (o.name.includes('sails')) { o.material.emissive = new THREE.Color(1, .9, .72); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = .42; o.material.side = THREE.DoubleSide; } else o.material.color.setScalar(1.35); });
	const path = keys([[IN, [-5.2, -9.0]].map((v, i) => i ? [v[0], 0, v[1]] : v), [IN + 1.6, [-2.6, 0, -8.6]], [IN + 3.6, [-.35, 0, -7.6]], [R.at('plugin'), [.55, 0, -6.6]], [R.at('so'), [.5, 0, -5.9]], [CTA + .6, [.25, 0, -6.6]], [R.duration + .5, [.0, 0, -6.4]]]), head = keys([[IN, .02], [IN + 1.6, -.12], [IN + 3.6, -.62], [R.at('plugin'), -1.05], [R.at('so'), -1.2], [CTA, -1.12], [R.duration, -1.0]]);
	const uni = { lvl: { value: 0 }, rough: { value: 0 }, back: { value: BACK }, sp: { value: V(), type: 'vec3' }, sh: { value: V(1, 0, 0), type: 'vec3' }, speed: { value: 0 } }, thick = { value: .5 };
	const duck = (await model('rubber_duck_toy')).clone(); duck.scale.setScalar(1.35); scene.add(duck); const DK = R.at('what') - .5;
	const LZ = -4.3, letters = await sign(scene, orange(), { size: .47, at: [0, SEA, LZ], t0: CTA + .02, step: .1, fall: 4, keep: 0, depth: .34 });
	const ring = (x, z, t0, a, k) => `{ float r = length(p - vec2(${x.toFixed(3)}, ${z.toFixed(3)})), u = t - ${t0.toFixed(3)}; if (u > 0.) { float e = r - u * 1.8; h += ${a.toFixed(3)} * sin(e * ${(4.2 / k).toFixed(2)}) * exp(-e * e * ${(.5 / k / k).toFixed(2)}) * exp(-u * .9) * smoothstep(0., .25, u); } }`;
	const sea = water(P, M, { radius: 17, uniforms: uni, thick, body: [.16, .5, .5], tint: [.8, 1, .98], room: true, calm: .035, bend: 1.1, choppy: 1.1, seg: 300, cut: `w.y < .02 || (w.z < back && (w.x * -10.3 / back < .5 || w.x * -10.3 / back > 1.85))`,
		waves: `float k = 1.; h += lvl + rough * ((kf(vec3(p * .9 + vec2(0., -t * 1.6), t * 1.1)) - .5) * .62 + .07 * sin(p.y * 3.1 + p.x * .9 - t * 7.) + .035 * sin(p.x * 4.3 - p.y * 2. + t * 8.));
			h += k * (.05 * sin(p.x * 1.1 + t * 1.5) * sin(p.y * .9 - t * 1.3) + .022 * sin(p.x * 2.7 - t * 2.1 + p.y * 1.9));
			{ vec2 q = p - sp.xz; float a = dot(q, sh.xz), b = dot(q, vec2(-sh.z, sh.x)), d = max(1.9 - a, 0.); h += speed * .075 * sin(d * 5. - abs(b) * 7.) * exp(-pow((abs(b) - .22 - d * .3) * 2.6, 2.)) * exp(-d * .28) * step(a, 1.9); }
			${letters.hits.map((t, i) => ring(letters.children[i].userData.home.x, LZ, t, .03, .3)).join('')}`,
		foam: `rough * smoothstep(.80, .99, 1. - abs(2. * kf(vec3(w.xz * vec2(1.5, 2.3) + vec2(0., -uTime * 1.6), uTime * .8)) - 1.)) * smoothstep(.42, .62, kf(vec3(w.xz * 9., uTime * 2.))) * .85 + speed * smoothstep(.40, .66, kf(vec3(w.xz * 4.5, uTime * .7))) * ( smoothstep(.42 + max(1.6 - dot(w.xz - sp.xz, sh.xz), 0.) * .06, .12, abs(dot(w.xz - sp.xz, vec2(-sh.z, sh.x)))) * step(dot(w.xz - sp.xz, sh.xz), 2.0) * exp(-max(-1.4 - dot(w.xz - sp.xz, sh.xz), 0.) * .5) * 1.1)` });
	const hits = letters.hits.map((t, i) => ({ at: [letters.children[i].userData.home.x, 0, 0], t0: t, up: 2.8, out: .8, rim: .16, count: 340, big: .55, puffs: 10 })), wet = new THREE.Group(); wet.position.set(0, SEA, LZ); scene.add(wet); const drops = splash(wet, hits, { size: .017 }), mist = spray(wet, hits);
	const L = keys([[0, .26], [.5, .56], [1.4, 1.04], [2.4, SEA], [30, SEA]]);
	const bow = puffs(60, (i, t) => { const per = .9, q = (t * 1 + i * per / 60 * 7.13) % per, t0 = t - q; if (t0 < IN + .2) return null; const p = path(t0), h = head(t0), v = path(t0 + .05).distanceTo(path(t0)) / .05; const s = i % 2 ? 1 : -1, k = 1 - Math.exp(-3 * q), a = (i * .618) % 1; const f = V(Math.cos(h), 0, -Math.sin(h)), n = V(-f.z, 0, f.x); return { at: p.clone().addScaledVector(f, 1.55 - .5 * a).addScaledVector(n, s * (.12 + .35 * k)).setY(SEA + .03 + .16 * k * a - .3 * q * q), size: .035 + .11 * k, alpha: .3 * clamp(v * 1.1) * (1 - q / per) }; }, { color: 0xf0f6f4, softness: 1.5 }); scene.add(bow);
	const rays = new THREE.Group(); for (const [x, y, tx, pw, w] of [[-.1, 5.6, -1.6, .55, .62], [1.0, 8.6, .4, .4, .5], [-4.6, 5.6, -3.6, .5, .62]]) { const b = beam(11, w, w * 2.2, 0xfff0cf, pw); b.position.set(x, y, BACK + .1); b.lookAt(tx, .2, -.8); rays.add(b); } scene.add(rays); M.hide.push(rays);
	const sunny = new THREE.SpotLight(0xffe6bd, 72, 0, .5, .9, 2), home = V(-3.2, 8.2, .6); sunny.position.copy(home); sunny.target.position.set(.1, 2, -6.6); sunny.castShadow = true; sunny.shadow.mapSize.setScalar(1024); sunny.shadow.bias = -.0006; scene.add(sunny, sunny.target);
	const eye = keys([[0, [.1, 1.15, .6]], [1.1, [.05, 1.75, .9]], [2.4, [-.25, 2.35, .6]], [IN + 2.4, [-.5, 2.15, -.2]], [R.at('describe'), [.5, 1.95, -1.4]], [R.at('plugin'), [.75, 1.85, -1.7]], [R.at('so'), [-.2, 2.3, -.7]], [CTA + .3, [-.1, 2.35, .7]], [R.duration, [.1, 2.2, .4]]]), aim = keys([[0, [0, 2.2, -8]], [1.1, [0, 2.3, -8]], [2.4, [-.5, 3.1, -8]], [IN + 2.4, [-.7, 3.1, -8]], [R.at('describe'), [.1, 3.0, -7.5]], [R.at('plugin'), [.4, 2.9, -7]], [R.at('so'), [.15, 2.7, -7]], [CTA + .3, [0, 2.15, -6]], [R.duration, [0, 2.1, -6]]]);
	return { duration: R.duration, scene, busy: [[0, 2.2], [CTA - .7, CTA + .9]], lamps: [{ light: sunny, home, size: .35 }],
		update(t, s) {
			P.update(t, s); const lv = L(t); uni.lvl.value = lv; uni.back.value = mix(DEEP, BACK, clamp((lv - .5) / (SEA - .5))); uni.rough.value = 1 - smooth(1.3, 2.7, t); thick.value = lv * 1.1; M.rise(lv);
			const p = path(t), h = head(t), v = t < IN ? 0 : path(t + .05).distanceTo(p) / .05; ship.visible = t > IN - .3; ship.position.set(p.x, SEA - .02 + .05 * Math.sin(t * 1.35) + .02 * Math.sin(t * 2.3), p.z); ship.rotation.set(0, h, 0); hull.rotation.set(.05 * Math.sin(t * 1.15 + 1) + .02, 0, .028 * Math.sin(t * 1.5)); uni.sp.value.set(p.x, 0, p.z); uni.sh.value.set(Math.cos(h), 0, -Math.sin(h)); uni.speed.value = ship.visible ? clamp(v * 1.1) : 0;
			const u = t - DK; duck.position.set(mix(-1.6, .46, smooth(0, 3.4, u + .4)), SEA - .035 + .025 * Math.sin(t * 2.4), -2.35 - .1 * smooth(0, 4, u)); duck.rotation.set(.08 * Math.sin(t * 2.1), .9 + .5 * Math.sin(t * .6), .1 * Math.sin(t * 1.8 + 1)); duck.visible = u > -.5;
			letters.set(t); letters.children.forEach((m, i) => { const w = t - letters.hits[i]; if (w > 0) { m.position.y += -.05 - .22 * Math.exp(-w * 1.6) * Math.cos(w * 6.2) * (1 - Math.exp(-w * 9)) + .018 * Math.sin(t * 2.2 + i); m.rotation.z += .05 * Math.sin(t * 1.9 + i * 1.3); } });
			drops.set(t); mist.set(t); bow.set(t);
		},
		before: (r, lens) => M.draw(r, lens),
		camera: t => ({ eye: eye(t).add(drift(t, .03)), target: aim(t), fov: 42, roll: .012 * Math.sin(t * .9), aperture: .012, focus: t > CTA ? eye(t).distanceTo(V(0, 1.4, LZ)) : 8 }),
		grade: t => ({ exposure: 1, vignette: .36, grain: .02, saturation: 1.05, contrast: 1.1, bloom: .5, warmth: .02 }) };
};
