import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier as SIM } from '../node_modules/meshoptimizer/meshopt_simplifier.js';
import { V, keys, drift, shake, smooth, clamp, mix, rng, U } from '../src/kit.js';
import { place, model } from '../src/place.js';
import { voice, sign, orange, phys, early } from '../src/reel.js';

/* Three in the morning. One alarm clock, then hundreds. Time stops, and the whole pile flies away again. The fall is real physics (tools/flood.mjs). */
export default async film => {
	const scene = new THREE.Scene(), R = await voice('clocks'), CTA = R.at('comment'), OR = R.at('or'), UP = R.at('do') - .15, info = await (await fetch('./assets/sim/clocks.json')).json(), D = new Float32Array(await (await fetch('./assets/sim/clocks.bin')).arrayBuffer()), { N, F, HZ, START, END, S } = info;
	const P = await place(film, scene, 'small_empty_room_3', { height: 2.6, radius: 3.45, shadow: 3.2, center: V(0, 1.2, -1), gain: .34, bgGain: .85, map: 1024 });
	const src = await model('alarm_clock_01'), paint = tint => m => { const q = phys(m); q.clearcoat = .4; q.clearcoatRoughness = .2; q.onBeforeCompile = s => { s.uniforms.coat = { value: new THREE.Color(tint ?? 0xffffff) }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 coat; void main() {').replace('#include <color_fragment>', `vec3 co = ${tint ? 'coat' : 'vColor.rgb'}; float isPaint = smoothstep(.012, .06, diffuseColor.g - diffuseColor.r); diffuseColor.rgb = mix(diffuseColor.rgb, co * clamp(dot(diffuseColor.rgb, vec3(.1, .7, .2)) * 3.6, 0., 1.4), isPaint);`); }; q.customProgramCacheKey = () => 'clock' + !!tint; return q; };
	const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .02, clearcoat: 1, clearcoatRoughness: .01, envMapIntensity: 1.6, depthWrite: false });
	const hero = src.clone(), hg = new THREE.Group(), hm = paint(0xff4a14)(src.getObjectByName('alarm_clock_01').material ?? src.getObjectByProperty('isMesh', true).material); hero.scale.setScalar(S); hg.add(hero); scene.add(hg); const hands = {}; hero.traverse(o => { if (/hand/.test(o.name)) hands[o.name] = o; if (o.isMesh) { if (/Glass/i.test(o.material.name)) { o.material = glassM; o.castShadow = o.receiveShadow = false; o.renderOrder = 4; } else o.material = hm; } });
	const H0 = Object.fromEntries(Object.entries(hands).map(([k, o]) => [k, o.quaternion.clone()])), spin = (k, a) => hands[k].quaternion.copy(H0[k]).multiply(new THREE.Quaternion().setFromAxisAngle(k === 'second_hand' ? V(1, 0, 0) : V(0, 1, 0), a));
	// the light copies: one shape, made of an eighth of the triangles
	src.updateMatrixWorld(true); const parts = []; src.traverse(o => { if (o.isMesh && !/Glass/i.test(o.material.name)) { const g = o.geometry.clone().applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); parts.push(g); } });
	const geo = mergeGeometries(parts); await SIM.ready; const [ix] = SIM.simplify(new Uint32Array(geo.index.array), new Float32Array(geo.attributes.position.array), 3, Math.floor(geo.index.count * .36 / 3) * 3, .004); console.warn('clock triangles ' + geo.index.count / 3 + ' -> ' + ix.length / 3); geo.setIndex(new THREE.BufferAttribute(ix, 1));
	const crowd = new THREE.InstancedMesh(geo, paint()(src.getObjectByProperty('isMesh', true).material), N), glass = new THREE.InstancedMesh(new THREE.CircleGeometry(.057, 24).translate(0, .065, .043), glassM, N), r = rng(3), tones = [0xff5a1e, 0xf4c02a, 0xf3e7d0, 0x3fa58c, 0xe8432e, 0x3a6fb4, 0xf39ab0, 0xf4efe4].map(c => new THREE.Color(c)); for (let i = 0; i < N; i++) crowd.setColorAt(i, tones[Math.floor(r() * tones.length)]);
	crowd.castShadow = crowd.receiveShadow = true; crowd.frustumCulled = glass.frustumCulled = false; glass.renderOrder = 4; scene.add(crowd, glass); early(crowd);
	const mold = new THREE.SpotLight(0xffc27a, 1, 0, .75, .8, 2), home = V(-1.5, 3.9, 1.5); mold.position.copy(home); mold.target.position.set(.05, .5, -1.4); mold.castShadow = true; mold.shadow.mapSize.setScalar(1024); mold.shadow.bias = -.0005; scene.add(mold, mold.target);
	const moon = new THREE.SpotLight(0x86b4ff, 34, 0, .8, .9, 2); moon.position.set(1.4, 3.6, -3.1); moon.target.position.set(0, .4, -.8); scene.add(moon, moon.target);
	const letters = await sign(scene, orange(), { size: .3, at: [0, 0, -.42], t0: CTA + .02, step: .1, fall: 3, keep: .3, depth: .34 });
	const T1 = R.at('tweak'), FL = R.at('one', 3), sim = t => t < OR ? t : t < UP ? OR + (t - OR) * .012 : OR - Math.pow(Math.max(0, t - UP), 1.7) * 3.4;
	const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), p0 = V(), p1 = V(), m4 = new THREE.Matrix4(), one = V(S, S, S);
	const eye = keys([[0, [.32, .62, .25]], [R.at('moving'), [.1, .75, .75]], [T1 + .3, [-.2, 1.05, 1.7]], [FL, [.0, 1.55, 2.35]], [OR, [.15, 1.75, 2.45]], [R.at('claude'), [.7, 1.55, 2.15]], [UP, [.35, 1.35, 1.9]], [UP + 1.6, [.0, .95, 2.0]], [CTA - .2, [-.1, .8, 1.35]], [CTA + .5, [.1, 1.2, 2.0]], [R.duration, [-.08, 1.12, 1.8]]]), aim = keys([[0, [0, .36, -1.35]], [R.at('moving'), [0, .42, -1.35]], [T1 + .3, [0, .62, -1.35]], [FL, [0, 1.05, -1.35]], [OR, [0, 1.25, -1.3]], [R.at('claude'), [-.05, 1.25, -1.1]], [UP, [0, 1.25, -1.2]], [UP + 1.6, [0, .75, -1.3]], [CTA - .2, [0, .45, -1.3]], [CTA + .5, [0, .5, -1.1]], [R.duration, [0, .48, -1.1]]]);
	return { duration: R.duration, scene, busy: [[T1 - .5, T1 + .3], [R.at('render') - .5, R.at('render') + .5], [FL, OR], [UP, UP + 1.5], [CTA - .6, CTA + .9]], lamps: [{ light: mold, home, size: .12 }],
		update(t, s) {
			P.update(t, s); const st = sim(t), f = clamp((st - START) * HZ, 0, F - 1.001), a = Math.floor(f), k = f - a, on = st >= START;
			const ring = t < T1 - .5 ? smooth(.0, .1, t) * (1 - smooth(R.end('keyframes') - .1, R.end('keyframes') + .1, t)) : 0, pulse = .5 + .5 * Math.sign(Math.sin(t * 9)), jx = Math.sin(t * 150) * ring;
			hg.position.set(.012 * jx, .004 * Math.abs(jx), -1.35); hg.rotation.set(0, .12 + .02 * Math.sin(t * 97) * ring, .035 * jx); hg.visible = true;
			const work = t < OR ? t : t > UP ? OR + (t - UP) : OR; spin('second_hand', -Math.floor(work) * Math.PI / 30 - .03 * Math.exp(-(work % 1) * 20)); spin('minute_hand', HM[0]); spin('houd_hand', HM[1]);
			for (let i = 0; i < N; i++) { const o = (a * N + i) * 7, n = o + N * 7; if (!on || i === 0 || D[o + 1] > 40) { m4.makeTranslation(0, -60, 0); } else { p0.fromArray(D, o); q0.fromArray(D, o + 3); if (D[n + 1] < 40) { p1.fromArray(D, n); q1.fromArray(D, n + 3); p0.lerp(p1, k); q0.slerp(q1, k); } if (t > OR && t < UP) p0.y += .012 * Math.sin((t - OR) * 2 + i); m4.compose(p0, q0, one); } crowd.setMatrixAt(i, m4); glass.setMatrixAt(i, m4); }
			crowd.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = true;
			const warm = smooth(UP, UP + 1.4, t); mold.intensity = mix(38, 62, warm); moon.intensity = mix(34, 12, warm); P.uniforms.tint.value.setRGB(...[0, 1, 2].map(i => mix([.34, .5, .92][i], [2.7, 2.15, 1.55][i], warm))); P.strength = mix(.55, 2.2, warm); letters.set(t);
		},
		camera: t => { const e = eye(t).add(drift(t, .018)); if (t > FL && t < OR) e.add(shake(t, FL, .02, 9, .6)); e.add(shake(t, T1, .025, 10, 7)).add(shake(t, R.at('render'), .025, 10, 7)); return { eye: e, target: aim(t), fov: 44, aperture: .012, focus: t > CTA ? e.distanceTo(V(0, .3, -.6)) : e.distanceTo(V(0, .5, -1.25)) }; },
		grade: t => { const w = smooth(UP, UP + 1.4, t); return { exposure: 1, vignette: .42, grain: .025, saturation: 1.1, contrast: 1.1, bloom: .4, warmth: mix(-.04, .05, w) }; } };
};
const HM = [-60 * Math.PI / 180, 72 * Math.PI / 180];
