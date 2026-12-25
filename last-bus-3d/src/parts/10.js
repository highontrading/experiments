import * as THREE from 'three';
import { WRITING, anklet, brassLamp, lampLight, notebook, pencil, silver, steam, torch } from '../props.js';
import { between, combed, holdLamp, holdReceiver, holdTorch, lampHand, listen, sit, stroll, torchHand } from '../moves.js';
import { BED, rowingBoat } from '../village.js';
import { plain, surface } from '../room.js';
import { lightning } from '../shore.js';
import { PASS, clamp, mix, noise2, smooth } from '../util.js';
import { adrift, bubbles, deepTorch, doorLamps, garland, key, marigolds, mouth, namesInStone, silt, tear } from './10-things.js';

// Part 10, The Tenth Lamp. One shot for every line of plan/10.json.
const V = (...a) => new THREE.Vector3(...a), UP = -BED;
const deep = o => ({ set: 'street', fov: 46, ...o }), home = o => ({ set: 'village', fov: 40, ...o }), inside = o => ({ set: 'house', opt: { kind: 'ten', time: 'night' }, fov: 36, ...o }), watch = o => ({ set: 'watch', fov: 42, ...o }), lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o });
const SEAT = { at: [.30, 0, -.62], hips: [.30, .50, -.60], feet: [[.40, 0, -.22], [.20, 0, -.22]] };
let L, T, K, B, D, tears = [], flame, more;

/** The lamps inside the houses stand still, so their shadows are drawn once a frame, on the first pass, instead of on every pass. A third less time. */
function steady(w) {
	for (const l of w.street.lamps) if (l.light.castShadow && l.light.shadow.autoUpdate) { l.size = 0; l.light.shadow.autoUpdate = false; Object.defineProperty(l.light.shadow, 'needsUpdate', { get: () => PASS.n === 0, set() {} }); }
}
/** Under the lake: which windows burn, and how light the water is. */
function water(w, lit, doors = [], { fill = .75, moon = .30, sky = [.10, .20, .21], tint = [.0022, .0185, .0200], haze = 1 } = {}) {
	steady(w); w.street.setLit(lit, doors); w.street.fill.intensity = fill; w.street.moon.intensity = moon; w.ceiling.material.uniforms.sky.value.set(...sky); w.waterLight.set(...tint); w.thick = 1;
	for (const g of w.street.glows) g.color.multiplyScalar(haze);
}
/** The street as she sees it: whole and clean, in soft green dark. */
function whole(w, { doors = 9, lit = 9 } = {}) {
	steady(w); w.street.setLit(lit, doors); const u = w.dome.mesh.material.uniforms; u.horizon.value.set(.012, .040, .034); u.zenith.value.set(.004, .015, .014); u.k.value.set(0, 0, 0); u.silver.value.set(.02, .06, .05); w.airLight.set(.010, .034, .029); w.mist = 5; w.dome.sun.color.setRGB(.42, .90, .80); w.dome.fill.color.setHex(0x2f6a62); w.exposure = 2.2;
}
/** Boards under the roof of house n, for a look through the open door from below. */
function boards(w, n) { const m = new THREE.Mesh(new THREE.BoxGeometry(4.4, .04, 3.6), plain(0x2a1c12, .9)); m.position.set(0, 2.80, 0); m.castShadow = false; m.receiveShadow = true; w.street.houses[n - 1].group.add(m); w.props.push(m); }
/** A point in front of house n of the street: x along the wall, z out of it, up over the ground. */
function by(w, n, x, z, up = 0) { const s = w.street, p = s.houses[n - 1].local(V(x, 0, z)); p.y = s.bed(p.x, p.z) + up; return p.add(s.holder.position); }
const ground = w => (x, z) => w.street.bed(x, z) + w.street.holder.position.y;
/** Somebody who floats: their group hangs in another one that may lean any way. p(g, point) and d(g, direction) give their own coordinates. */
function raft(w, actor) { const g = new THREE.Group(); w.stage.add(g); w.props.push(g); g.add(actor.group); return g; }
const at_ = (g, q) => g.worldToLocal(V(...q)).toArray(), dir_ = (g, q) => V(...q).applyQuaternion(g.quaternion.clone().invert()).toArray();
const place = (g, p, rx = 0, ry = 0, rz = 0) => { g.position.set(...p); g.rotation.set(rx, ry, rz, 'YXZ'); g.updateMatrixWorld(true); };
const talk = (t, a, b) => t < a || t > b ? 0 : .08 + .26 * Math.abs(Math.sin(t * 8.3) * Math.sin(t * 4.9 + 1));
const quiet = a => ['aaji', 'joshi', 'chotu'].forEach(k => a[k]?.shadow(false));
const sink = f => ({ rig: 'meera', as: 'meera', do: f }), pale = f => ({ rig: 'rane', as: 'rane', do: f });
let raftM, raftR, lamps;

export default [
	// 1 Rane Saheb pulled me off the dam, into the lake. I cannot swim.
	deep({ fov: 44, ease: 'line', aperture: .005, shake: .5,
		eye: (p, t) => { const y = fall(t); return [mix(.34, .56, p), y + mix(1.14, 1.12, p), 4 + mix(.72, 1.22, p)]; }, target: (p, t) => [mix(-.09, -.03, p), fall(t) + mix(.42, .26, p), 4 - .16], focus: (p, t, w, a) => a.sink.at('head').toArray(), exposure: 1.25,
		enter: (w, a) => { mouth(a.sink, { back: .001, narrow: .97, teeth: .5 }); water(w, 10, [], { fill: .7 }); lamps = doorLamps(w, { power: 14, haze: 2.6, ball: .13, bright: 3, light: [3, 4, 5, 6] }); raftM = raft(w, a.sink); raftR = raft(w, a.rane); adrift(a.sink); adrift(a.rane, { piece: 11, hair: false }); K = key(w, [0, 0, 0], 1.6, [1, .60, .24], 7); D = key(w, [0, 0, 0], 5, [.62, .86, 1], 9);
			B = bubbles(w, t => V(0, fall(t) + .42, 4 - .10), { rate: 26, a: -1.2, b: 5.6, size: 1.05, spread: .16, seed: 4 }); },
		tick: (t, w, p, a) => { const f = lightning(t, .05, 1) + lightning(t, 2.55, 1.1), y = fall(t); w.ceiling.material.uniforms.sky.value.set(.10, .20, .21).multiplyScalar(1 + 16 * f); w.street.moon.intensity = .5 + 5 * f; w.street.fill.intensity = .7 + 1.4 * f; K.position.set(.25, y - .9, 4.2); D.position.set(-.5, y + 1.9, 4.5); D.intensity = 4.5 + 26 * f; a.sink.drift.set(t + 3, 1); a.rane.drift.set(t, 1); B.set(t); },
		cast: {
			sink: sink(t => { const y = fall(t); place(raftM, [0, y, 4], -.70 - .05 * t / 5.8, .10 + .04 * Math.sin(t * .8), .10 + .05 * Math.sin(t * .6)); const g = grip(t), k = smooth(2.5, 3.5, t);
				return { at: [0, -1.0, 0], look: at_(raftM, between([g[0], g[1] + .3, g[2] + .2], [.10, y + 1.6, 4.9], k)), lookAmount: .55, face: { fear: .75 - .2 * k, open: .30 + .12 * Math.sin(t * 2.1) }, lean: [-.10, .06 * Math.sin(t), .05],
					handR: { at: at_(raftM, g), dir: dir_(raftM, [-.10 + .2 * k, .95, .28]), palm: dir_(raftM, [.5, .2, .8]), curl: mix(.45, .12, k), elbow: dir_(raftM, [-1, -.3, .1]) },
					handL: { at: [.52 + .04 * Math.sin(t * .9), .22 + .10 * smooth(0, 5, t) + .03 * Math.sin(t * 1.3), .22], palm: [0, -1, .3], dir: [.8, .35, .4], curl: .25 }, feet: [[.17, -.86, -.12 + .05 * Math.sin(t)], [-.10, -.93, .10 - .05 * Math.sin(t)]], footPitch: .8 }; }),
			rane: t => { const y = fall(t), k = smooth(2.45, 4.6, t), g = grip(t), h = [g[0] + .008 - .22 * k, g[1] + .006 + .26 * k, g[2] + .030 + .02 * k]; place(raftR, [g[0] - .47 - .40 * k, h[1] + .02, g[2] - .16], .10, Math.PI / 2 - .25, -.12);
				return { at: [0, -1.28, 0], look: at_(raftR, [0, y + .4, 4]), face: { fear: 1, open: .4 }, handR: { at: at_(raftR, h), dir: dir_(raftR, [.88, -.28, -.25]), palm: dir_(raftR, [.25, -.25, -.93]), curl: mix(1.0, .30, smooth(2.3, 2.8, t)), elbow: dir_(raftR, [-.2, -1, .3]) }, handL: { at: [.42, -.10, -.15], palm: [0, -1, 0], dir: [.7, -.5, -.3], curl: .3 } }; } } }),
	// 2 I went down, and down, towards the lights.
	deep({ fov: 60, ease: 'line', eye: [[-.35, BED + .75, 10.2], [-.30, BED + .85, 9.5]], target: [[-.1, BED + 4.3, 0], [-.1, BED + 3.9, 0]], focus: 8, exposure: 1.25,
		enter: (w, a) => { water(w, 10, 10, { sky: [.16, .32, .33], fill: .9 }); lamps = doorLamps(w, { power: 16, haze: 2.6, ball: .08, bright: 2 }); raftM = raft(w, a.sink); adrift(a.sink); K = key(w, [-.2, BED + 1.9, 5.2], 16, [1, .58, .20], 14); D = key(w, [.6, BED + 7.6, 1], 18, [.55, .85, .95], 9); B = bubbles(w, t => V(-.25, BED + 5.9 - .50 * t, 4.4), { rate: 14, a: -4, b: 4, size: 2.2, spread: .3, seed: 9 }); },
		tick: (t, w, p, a) => { a.sink.drift.set(t + 9, 1); B.set(t); },
		cast: { sink: sink(t => { place(raftM, [-.25, BED + 5.5 - .50 * t, 4.4], -.12 - .10 * Math.sin(t * .5), .25 + .12 * t, -.10 + .10 * Math.sin(t * .7)); return { at: [0, -1.0, 0], look: [.1, -.4, 1], face: { }, handR: { at: [-.62, .52 + .05 * Math.sin(t * 1.1), .10], dir: [-.75, .65, 0], palm: [.4, .2, 1], curl: .25 }, handL: { at: [.60, .60 + .05 * Math.sin(t * .9 + 1), .06], dir: [.7, .75, 0], palm: [-.4, .2, 1], curl: .25 }, feet: [[.14, -.90, -.18], [-.12, -.99, .06]], footPitch: .9 }; }) } }),
	// 3 And then, it was not cold any more.
	home({ fov: 31, aperture: .006, eye: [[.42, 1.50, 11.02], [.36, 1.47, 10.90]], target: [[-.02, 1.435, 10.05], [-.01, 1.435, 10.05]], focus: (p, t, w, a) => a.sink.at('eye.L').toArray(), exposure: .9,
		enter: (w, a) => { mouth(a.sink, { teeth: .25 }); whole(w); combed(a.sink); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2, light: [1, 2, 3, 4] }); adrift(a.sink); K = key(w, [-.75, 1.35, 10.75], 1.5); D = key(w, [.8, 1.9, 9.4], 1.3, [.45, .95, .85]); }, tick: (t, w, p, a) => a.sink.drift.set(t + 14, mix(.75, .35, smooth(0, 3, t))),
		cast: { sink: sink(t => { const k = smooth(1.15, 1.95, t); return { at: [0, 0, 10], turn: .06, head: [mix(.16, 0, smooth(.8, 2.3, t)), 0, .05 * (1 - k)], look: [mix(-.1, -.35, k), mix(1.15, 1.42, k), 12], face: { blink: 1 - k, open: .10 * smooth(1.9, 2.6, t), sad: .10 } }; }) } }),
	// 4 I was standing in a street. Nine doors were open. Nine lamps.
	home({ fov: 58, eye: [[-1.0, 1.95, 13.9], [-1.0, 2.0, 12.6]], target: [[-.35, 1.75, 0], [-.35, 1.75, -1]], focus: (p, t) => mix(4.2, 13, smooth(1.4, 2.8, t)), aperture: .010, ease: 'inout',
		enter: (w, a) => { whole(w); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2 }); adrift(a.sink); K = key(w, [-1.4, 2.2, 9.2], 3); D = key(w, [1.5, 2.4, 10.6], 1.6, [.45, .95, .85]); }, tick: (t, w, p, a) => a.sink.drift.set(t + 17, .30),
		cast: { sink: sink(t => ({ at: [-.95, 0, 9.2], turn: Math.PI, look: [mix(-2.6, 2.2, smooth(1.6, 4.6, t)), 1.45, 3], lookAmount: .75 })) } }),
	// 5 Aaji. Joshi. Chotu, waving.
	home({ fov: 34, aperture: .007, ease: 'line',
		eye: (p, t, w) => five(w, t).eye, target: (p, t, w) => five(w, t).target, exposure: 1.0,
		enter: (w, a) => { whole(w); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2, light: [1, 2, 6] }); quiet(a); a.joshi.capLift ??= lifted(a.joshi); K = [2, 1, 6].map(n => { boards(w, n); const q = by(w, n, -.35, 4.7, 1.9); return key(w, q.toArray(), 6.5, [1, .80, .56], 3.4); }); }, tick: (t, w, p, a) => { a.joshi.capLift.value.set(0, .055, .012).multiplyScalar(smooth(1.30, 1.65, t)); },
		cast: { aaji: (t, w) => { const q = by(w, 2, -.95, 3.25), h = w.street.houses[1].turn; return { at: q.toArray(), turn: h + .15, hidden: t > 1.10, look: by(w, 2, -.55, 5.2, 1.36).toArray(), head: [.16 * Math.sin(clamp((t - .30) / .65) * Math.PI), 0, .03], face: { smile: .55 } }; },
			joshi: (t, w) => { const q = by(w, 1, -.95, 3.25), h = w.street.houses[0].turn, k = smooth(1.05, 1.5, t), side = way(h); return { at: q.toArray(), turn: h + .12, hidden: t < 1.0 || t > 2.12, look: by(w, 1, -.55, 5.2, 1.48).toArray(), face: { smile: .5 }, handR: { at: V(...side(-.088, 1.560 + .05 * smooth(1.30, 1.65, t), .125)).add(q).toArray(), dir: side(.35, .9, -.1), palm: side(.75, 0, -.5), curl: .55, elbow: side(-1, -.4, .1), k: mix(.6, 1, k) } }; },
			chotu: (t, w) => { const q = by(w, 6, -.95, 3.25), h = w.street.houses[5].turn, side = way(h); return { at: q.toArray(), turn: h + .1, hidden: t < 2.0, look: by(w, 6, -.55, 5.2, 1.3).toArray(), face: { smile: .9, open: .12 }, handR: { at: V(...side(-.215 + .045 * Math.sin(t * 13), 1.19, .13)).add(q).toArray(), dir: side(.28 * Math.sin(t * 13), 1, .05), palm: side(0, 0, 1), curl: .08, elbow: side(-.25, -1, .1) } }; } } }),
	// 6 And at the last house, a woman with a lamp in her hand. She was twenty-four. Younger than me.
	home({ fov: 40, ease: 'inout', eye: [[-.9, 1.62, -8.2], [.62, 1.42, -15.6]], target: [[1.0, 1.30, -18], [1.72, 1.22, -18.1]], focus: (p, t, w, a) => a.aai.at('head').toArray(), exposure: (p) => mix(1.1, .95, p),
		enter: (w, a) => { whole(w); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2, light: [7, 8, 9] }); K = [holdLamp(a.aai, brassLamp()), lampLight(w, { power: 1.0, haze: 5 })]; D = key(w, [.6, 2.3, -19.6], 1.6, [.45, .95, .85]); }, tick: (t, w) => K[1].follow(K[0], t),
		cast: { aai: (t, w) => ({ at: MOTHER, turn: -.52, ...lampHand(MOTHER, -.52, 1.52, .02), look: [.75, 1.44, -15.6], face: { sad: .35, smile: .10 } }) } }),
	// 7 Has my little girl come home?
	home({ fov: 28, aperture: .006, ease: 'line', eye: [[1.62, 1.41, -16.98], [1.58, 1.405, -17.08]], target: [1.735, 1.385, -18.0], focus: (p, t, w, a) => a.aai.at('eye.R').toArray(), exposure: .85,
		enter: (w, a) => { mouth(a.aai, { back: 0, narrow: .97, teeth: .7 }); whole(w); combed(a.aai); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2, light: [7, 8, 9] }); K = [holdLamp(a.aai, brassLamp()), lampLight(w, { power: .62, haze: 3 })]; D = key(w, [2.7, 1.9, -18.7], 1.2, [.45, .95, .85]); key(w, [.95, 1.5, -17.2], .35); }, tick: (t, w) => K[1].follow(K[0], t),
		cast: { aai: t => ({ at: MOTHER, turn: -.52, ...lampHand(MOTHER, -.52, 1.52, .02), look: [.95, 1.46, -16.6], head: [0, 0, .05 * smooth(.8, 2, t)], face: { sad: .55, smile: .12 * smooth(1.6, 2.6, t), open: talk(t, .15, 1.95) } }) } }),
	// 8 Yes, Aai, I said. I am home.
	home({ fov: 28, aperture: .006, ease: 'line', eye: [[1.12, 1.44, -17.42], [1.10, 1.435, -17.32]], target: [.93, 1.415, -16.45], focus: (p, t, w, a) => a.meera.at('eye.L').toArray(), exposure: .95,
		enter: (w, a) => { mouth(a.meera, { teeth: .25 }); whole(w); combed(a.meera); lamps = doorLamps(w, { power: 8, haze: 5, ball: .06, bright: 2, light: [5, 6, 7, 8, 9] }); K = key(w, [1.55, 1.22, -17.35], 1.15, [1, .58, .24]); D = key(w, [.1, 1.8, -15.8], 1.5, [.45, .95, .85]); tears = [tear(a.meera, 1, { smile: .5, sad: .4 }), tear(a.meera, -1, { smile: .5, sad: .4 })]; }, tick: (t, w) => { K.intensity = 1.15 * (.92 + .16 * noise2(t * 6, 3)); tears[0].set(smooth(.5, 3.3, t) * .95); tears[1].set(smooth(1.5, 4.6, t) * .9); },
		cast: { meera: t => ({ at: [.93, 0, -16.5], turn: 2.72, look: [1.72, 1.40, -18.0], head: [.05 * Math.sin(clamp((t - .1) / .9) * Math.PI), 0, -.04], face: { sad: mix(.55, .35, smooth(1.5, 2.8, t)), smile: mix(.10, .62, smooth(.9, 2.7, t)), open: .04 * smooth(2.0, 2.6, t) } }) } }),
	// 9 Inside, dinner was ready. The other anklet lay by my plate.
	inside({ fov: 38, aperture: .006, eye: [[.80, 1.18, .22], [.10, 1.10, .20]], target: [[.52, .71, -.44], [.315, .71, -.315]], focus: (p, t) => mix(.86, .60, smooth(1.9, 3.2, t)), exposure: 1.15, enter: w => { table(w); key(w, [.15, 1.55, .15], .75, [1, .70, .40], 3); }, tick: (t, w) => w.anklet.shake(t, smooth(2.95, 3.05, t) * (1 - smooth(3.3, 4.2, t))) }),
	// 10 I was so tired. I wanted to stay.
	inside({ fov: 36, aperture: .006, eye: [[-.42, 1.16, -1.10], [-.30, 1.14, -.98]], target: [[.50, 1.00, .10], [.50, .99, .08]], focus: (p, t, w, a) => a.meera.at('eye.R').toArray(), exposure: 1.1, enter: (w, a) => { table(w); w.anklet.visible = false; key(w, [-.6, 1.6, .9], .30, [.5, .7, 1]); key(w, [.1, 1.1, -.9], .22); },
		cast: { meera: t => { const s = smooth(.4, 3.4, t), b = .45 + .25 * s + .40 * Math.max(0, Math.sin(t * 1.9 - .8)); return { ...sit([.55, 0, .22], Math.PI, .44), lean: [.20 + .06 * s, 0, .05 * s], look: [.40, .72, -.55], head: [.10 * s, 0, .16 * s], face: { blink: Math.min(1, b), smile: .12, sad: .1 }, handL: { at: [.33, .735, -.17], palm: [0, -1, 0], dir: [.5, 0, -.8], curl: .3 }, handR: { at: [.79, .735, -.19], palm: [0, -1, 0], dir: [-.5, 0, -.8], curl: .3 } }; } } }),
	// 11 She touched my face. She found one white hair, and she laughed, and she cried.
	inside({ fov: 42, aperture: .005, ease: 'line', eye: [[.70, 1.22, -1.52], [.80, 1.20, -1.38]], target: [[.88, 1.08, .24], [.88, 1.09, .24]], focus: (p, t, w, a) => a.meera.at('eye.L').toArray(), exposure: 1.0, enter: (w, a) => { table(w); two(w); combed(a.meera); combed(a.aai); hair(a.meera); tears = [tear(a.aai, 1, { smile: .6, sad: .3 })]; }, tick: (t, w, p, a) => { tears[0].set(smooth(4.6, 6.2, t) * .9); a.meera.far = a.aai.far = 1 / 2; },
		cast: { meera: t => ({ ...sit(MEERA2.at, MEERA2.turn, .44), look: [1.2, 1.08, .24], head: [.04, 0, .06 * smooth(.2, 1.2, t)], face: { smile: .20 + .15 * smooth(4, 5, t), sad: .35, blink: .15 } }),
			aai: t => { const k = smooth(.0, .8, t), h = smooth(1.75, 2.55, t), l = smooth(3.7, 4.3, t), c = smooth(4.9, 5.7, t), f = .012 * Math.sin(t * 15) * l * (1 - c); const cheek = [.735, 1.035, .165], up = [.722, 1.180, .150], pull = [.770, 1.208, .132]; const to = h < 1 ? between(cheek, up, h) : between(up, pull, smooth(2.6, 3.3, t)); return { ...sit(AAI2.at, AAI2.turn, .46), lean: [.12 + f, 0, 0], look: between([.62, 1.08, .24], [.70, 1.18, .20], h * (1 - l)), face: { smile: mix(.18, .75, l) - .25 * c, sad: mix(.25, .60, c), open: .25 * l * (1 - c) * (.6 + .4 * Math.sin(t * 15)), blink: .35 * l }, handL: { at: between([.90, .85, .0], to, k), dir: between([-.6, .7, .2], [-.85, .35, .25], h), palm: between([-.75, .1, .65], [-.1, -.35, .9], h), curl: mix(.22, .75, h), elbow: [.4, -1, -.3] } }; } } }),
	// 12 Look at you. You grew up.
	inside({ fov: 27, aperture: .005, ease: 'line', eye: [[.36, 1.14, -.28], [.40, 1.135, -.24]], target: [1.08, 1.085, .24], focus: (p, t, w, a) => a.aai.at('eye.R').toArray(), exposure: .95, enter: (w, a) => { mouth(a.aai, { back: .001, narrow: .97, teeth: .6 }); table(w); two(w); key(w, [.42, 1.25, -.05], .22, [1, .62, .30], 2); tears = [tear(a.aai, 1, { smile: .6, sad: .5 }), tear(a.aai, -1, { smile: .6, sad: .5 })]; }, tick: t => { tears[0].set(.5 + .45 * smooth(0, 2, t)); tears[1].set(smooth(.8, 3.2, t)); },
		cast: { aai: t => ({ ...sit(AAI2.at, AAI2.turn, .46), lean: [.10, 0, 0], look: [.52, 1.14, .08], head: [.03 * Math.sin(t * 2.2), 0, -.05 + .04 * Math.sin(t * 1.1)], face: { sad: .45 + .15 * smooth(2, 3, t), smile: .50, open: Math.max(talk(t, .15, 1.15), talk(t, 1.55, 2.6)) } }) } }),
	// 13 For twenty-six years, she had kept that lamp burning, so that I would find my way home.
	inside({ fov: 34, near: .03, aperture: (p, t) => mix(.006, .0020, smooth(3.5, 4.7, t)), ease: 'line', eye: [[.80, .765, -.13], [.86, .770, -.19]], target: [[.965, .835, -.62], [.965, .845, -.62]], focus: (p, t, w, a) => mix(V(.95, .80, -.62).distanceTo(V(.83, .77, -.16)), a.aai.at('eye.R').distanceTo(V(.83, .77, -.16)), smooth(3.7, 5.0, t)), exposure: .62, enter: (w, a) => { table(w); w.lamp.traverse(m => { if (m.material?.metalness > .9) m.material.roughness = .46; }); w.plate.visible = w.anklet.visible = w.steam.visible = false; },
		cast: { aai: t => ({ ...sit([1.02, 0, -1.30], -.12, .30), lean: [.40, 0, 0], look: [.96, .83, -.62], face: { sad: .45, smile: .10 }, handR: { at: [.84, .73, -.90], palm: [0, -1, 0], dir: [.6, 0, .6], curl: .3 }, handL: { at: [1.12, .73, -1.02], palm: [0, -1, 0], dir: [-.9, 0, .2], curl: .3 } }) } }),
	// 14 Now she blew it out. So that I would not stay.
	inside({ fov: 21.5, near: .05, aperture: .004, ease: 'line', eye: [[-.43, 1.265, .84], [-.42, 1.265, .76]], target: [-.405, 1.245, -.2], focus: (p, t, w, a) => a.aai.at('eye.L').toArray(), exposure: (p, t) => mix(.85, 1.9, smooth(1.0, 1.9, t)),
		enter: (w, a) => { table(w); w.flame(0); w.lamp.visible = false; K = [holdLamp(a.aai, brassLamp()), lampLight(w, { power: .85, haze: 3 })]; D = key(w, [.25, 1.95, -.35], .75, [.50, .74, 1]); K[2] = steam({ width: .07, height: .30, strength: 0, color: [.42, .52, .62] }); w.stage.add(K[2]); w.props.push(K[2]); },
		tick: (t, w) => { const k = t < .78 ? 1 : t < 1.05 ? 1 - .75 * smooth(.78, .92, t) + .25 * Math.sin(t * 60) * .3 : 0; K[1].follow(K[0], t, Math.max(0, k)); K[0].flame.rotation.z = -.9 * smooth(.76, .9, t); w.room.dim = Math.max(0, k); const q = K[0].localToWorld(K[0].flameAt.clone()); K[2].position.copy(q); K[2].setTime(t, 0.42 * smooth(1.02, 1.3, t) * (1 - .6 * smooth(2.8, 4.0, t))); },
		cast: { aai: t => { const p = [-.62, 0, -.2], b = smooth(.25, .70, t) * (1 - smooth(1.05, 1.5, t)); return { at: p, turn: Math.PI / 2, look: [-.10, 1.27, -.2], lean: [.05 + .05 * b, 0, 0], face: { sad: .60, open: .16 * b, blink: .20 + .8 * smooth(1.6, 1.9, t) * (1 - smooth(2.6, 3.0, t)) }, handR: { at: [-.36, 1.145, -.235], dir: [.35, 0, .85], palm: [0, 1, 0], curl: .42, elbow: [-.3, -1, -.2] }, handL: { at: [-.35, 1.15, -.165], dir: [.35, .1, -.85], palm: [0, 1, .2], curl: .45, elbow: [-.3, -1, .2] } }; } } }),
	// 15 In the dark, far above, I saw one torch. Baba.
	deep({ fov: 62, ease: 'inout', eye: [[.35, BED + .5, 6.6], [.35, BED + .9, 6.3]], target: [[-.05, -2, 1.2], [.0, -2, 1.6]], focus: 10, exposure: (p, t) => mix(1.5, 1.2, smooth(1.4, 3.4, t)),
		enter: async w => { water(w, 0, [], { fill: .10, moon: .10, sky: [.008, .017, .019], tint: [.0005, .0036, .0044] }); D = deepTorch(w, { power: 700, cone: .12, beam: 26, lens: .07 }); more ??= rowingBoat(await surface('weathered_planks', { metres: 1.4, color: 0x8a7a66 }), 0, 0, 0); more.position.set(.1, 0, .2); more.rotation.set(0, .6, 0); w.under.add(more); w.props.push(more); },
		tick: (t, w) => { const k = t < 1.15 ? 0 : t < 1.22 ? .7 : t < 1.32 ? .1 : 1, s = smooth(2.2, 4.6, t); w.street.refresh(); more.rotation.x = .04 * Math.sin(t * 1.3); D.set(V(.55, -.25, .75), V(mix(-3.4, 1.9, s) + .25 * Math.sin(t * 1.1), BED + 1, mix(-1.5, 5.6, s) + .2 * Math.sin(t * .8)), k); } }),
	// 16 And my mother lifted me up, once more, with both hands.
	deep({ fov: 54, ease: 'line', eye: [[2.05, BED + 1.10, 5.55], [1.95, BED + 1.15, 5.60]], target: (p, t) => [.05, BED + mix(1.52, 2.22, smooth(1.0, 4.2, t)), 3.9], focus: (p, t, w, a) => a.sink.at('head').toArray(), aperture: .004, exposure: 1.15,
		enter: (w, a) => { water(w, 0, [], { fill: .35, moon: .25, sky: [.03, .06, .066], tint: [.0010, .0080, .0092] }); raftM = raft(w, a.sink); adrift(a.sink); combed(a.aai); matt(w, a.aai); D = deepTorch(w, { power: 760, cone: .13, beam: 230, lens: .06 }); K = key(w, [1.2, BED + 1.0, 4.9], 1.6, [.42, .80, .86], 5); for (const s of ['L', 'R']) { const q = anklet(.052, false); a.sink.attach('foot.' + s, q, { at: [0, .075, -.012] }); a.sink['ring' + s] = q; } B = bubbles(w, t => V(.05, BED + 2.6, 3.9), { rate: 8, a: -1, b: 4, size: 1.1, spread: .3, seed: 12 }); },
		tick: (t, w, p, a) => { w.street.refresh(); D.set(V(.35, -.3, 2.6), V(.0, BED + 1.2, 4.0), 1); a.sink.drift.set(t + 30, 1); a.aai.far = 1 / 6; B.set(t); for (const s of ['L', 'R']) a.sink['ring' + s].shake(t, 1); },
		cast: { sink: sink(t => { const y = lift(t); place(raftM, [0, BED + y, 3.9], -.22, .35 + .06 * t, .05 * Math.sin(t)); return { at: [0, -1.0, 0], look: [.1, 2, .9], lookAmount: .7, face: { blink: 1 - smooth(1.6, 2.4, t), open: .1 }, handR: { at: [-.42, .62 + .10 * smooth(1, 4, t), .20], dir: [-.4, .9, .2], palm: [.5, .1, .9], curl: .3 }, handL: { at: [.46, .50 + .14 * smooth(1, 4, t), .16], dir: [.5, .8, .2], palm: [-.5, .1, .9], curl: .3 }, feet: [[.12, -.92, -.10 + .04 * Math.sin(t * 1.6)], [-.10, -.98, .06 - .04 * Math.sin(t * 1.6)]], footPitch: .85 }; }),
			aai: (t, w) => { const y = BED + lift(Math.min(t, 2.6)) + .02 - .10 * smooth(2.6, 4.4, t), o = .06 * smooth(2.5, 3.4, t); return { at: [0, w.street.bed(0, 3.9), 3.9], turn: .35, look: [0, BED + 5.6, 4.2], face: { sad: .4, smile: .35 }, handL: { at: [.165 + o, y, 3.93], dir: [-.10, .92, .25], palm: [-1, 0, 0], curl: .32, elbow: [1, -.2, .3] }, handR: { at: [-.165 - o, y, 3.95], dir: [.10, .92, .25], palm: [1, 0, 0], curl: .32, elbow: [-1, -.2, .3] } }; } } }),
	// 17 Their names are carved on the dam now. Everyone knows.
	{ set: 'lake', opt: { sky: 'day' }, fov: 44, ease: 'line', eye: [[17.15, 13.30, 44.75], [16.75, 13.28, 44.95]], target: [[15.0, 12.64, 42.55], [15.0, 12.64, 42.55]], exposure: .85, shadow: 7, enter: async w => { w.night(10, 0); await memorial(w); } },
	// 18 I am the night watchman.
	watch({ eye: [[-.42, 1.50, 2.35], [-.34, 1.46, 2.12]], target: [[-.24, 1.00, -.8], [-.21, 1.01, -.8]], fov: 52, exposure: 1.3,
		enter: async (w, a) => { await w.night(9); w.shawl.visible = false; w.log.visible = true; book(w); const c = CHAIR ??= await w.prop('painted_wooden_chair_01', 0, 0, 0, { size: .92 }); c.position.set(-.86, 0, -.86); c.rotation.y = .45; w.root.add(c); w.props.push(c); a.meera.hold('R', pencil(0x1d2a55), { at: [.055, .036, .052], along: [-.35, .25, -.9] }); w.serve(.80, .10); key(w, [-.6, 1.6, .3], .8, [1, .66, .36], 3); },
		cast: { meera: t => ({ ...SEAT, lean: [.22, 0, 0], look: between([.05, .8, .02], [-.1, 1.22, 1.7], smooth(.9, 1.7, t)), handL: { at: [.21, .80, -.06], palm: [0, -1, 0], dir: [-.45, -.1, .9], curl: .2 }, handR: { at: [-.045 + .004 * Math.sin(t * 15), .832, -.02], palm: [.62, -.75, .1], dir: [.45, -.25, .85], curl: .62, elbow: [-1, -.6, -.4] }, face: { smile: .22 * smooth(1.1, 2, t) } }),
			baba: t => ({ ...sit([-.84, 0, -.84], .45, .46), lean: [.14, 0, -.10], look: [-.45, .45, .25], head: [.10 + .02 * Math.sin(t * 1.3), 0, .14], face: { blink: 1, smile: .08, open: .06 }, handL: { at: [-.60, .57, -.52], palm: [0, -1, 0], dir: [-.3, -.1, 1], curl: .3 }, handR: { at: [-.80, .57, -.45], palm: [0, -1, 0], dir: [.5, -.1, .8], curl: .3 } }) } }),
	// 19 The phone rang one last time, and I said, she is safe, Aai.
	watch({ fov: 33, aperture: .006, ease: 'line', eye: [[-.30, 1.17, .38], [-.24, 1.165, .29]], target: [.28, 1.075, -.52], focus: (p, t, w, a) => a.meera.at('eye.L').toArray(), exposure: 1.05, enter: async (w, a) => { mouth(a.meera, { teeth: .25 }); await w.night(9); w.shawl.visible = false; holdReceiver(a.meera, w); combed(a.meera); tears = [tear(a.meera, -1, { smile: .5, sad: .3 })]; key(w, [-.55, 1.35, .15], .30, [1, .66, .36], 3); }, tick: t => tears[0].set(smooth(3.4, 5.6, t) * .8),
		cast: { meera: t => ({ ...SEAT, ...listen(SEAT.at, 0, 1.54, -.355), handL: { at: [.215, .985, -.440], dir: [-.70, .62, -.05], palm: [-.35, .35, -.85], curl: .70, elbow: [.7, -1, 0] }, look: [.10, 1.08, .9], head: [.02, 0, .05], face: { smile: mix(.10, .58, smooth(1.6, 3.6, t)), sad: .28, open: talk(t, 3.35, 4.45) * .6, blink: .12 } }) } }),
	// 20 It never rang again.
	watch({ fov: 33, aperture: .006, eye: [.74, 1.00, 1.04], target: [.335, .905, .10], focus: .98, exposure: 1.1, enter: async w => { await w.night(9); w.chair.visible = true; w.shawl.visible = false; w.serve(.02, -.02); w.log.visible = false; }, tick: (t, w) => { w.phone.ring(-1); w.lantern(1 - .18 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1))); } }),
	// 21 Nine lights in the water.
	lake({ fov: 46, eye: [[9, 24, 6], [8.6, 21.5, 0]], target: [[3.6, -6, -36], [3.8, -6, -37]], exposure: 1.35, enter: w => { w.night(10, 9); calm(w, .45); } }),
	// 22 Every night, I count them.
	watch({ fov: 34, near: .05, aperture: .006, ease: 'line', eye: [[.52, .20, .72], [.46, .19, .64]], target: [[.305, .125, -.24], [.305, .12, -.24]], exposure: 1.9, enter: async (w, a) => { await w.night(9); w.shawl.visible = false; barefoot(a.feet); key(w, [-.35, .55, .55], .55, [1, .62, .28], 3); key(w, [.9, .35, -.8], .30, [.5, .74, 1], 3); for (const s of ['L', 'R']) { const q = anklet(.037, false); a.feet.attach('foot.' + s, q, { at: [.002, .028, .007], rot: [.05, 0, s === 'L' ? -.07 : .07] }); q.scale.x = .74; a.feet['ring' + s] = q; } }, tick: (t, w, p, a) => { const k = tap(t); a.feet.ringR.shake(t, k > 0 ? 1 : .15); a.feet.ringL.shake(t, .1); },
		cast: { feet: { rig: 'aai', as: 'aai', do: t => ({ at: [.30, 0, -.62], hips: [.30, .50, -.60], feet: [[.40, 0, -.26], [.21, .030 * tap(t), -.20]], footPitch: 0 }) } } }),
	// 23 But last night, there were ten. The tenth was not in a house.
	lake({ fov: 50, eye: [[5.6, 32, -42.6], [5.6, 28.5, -43.0]], target: [[5.4, -8, -43.9], [5.4, -8, -44.0]], exposure: 1.4, enter: w => { w.night(10, 9); D = deepTorch(w, { power: 420, cone: .30, beam: 110, lens: .20 }); },
		tick: (t, w) => { w.street.refresh(); calm(w, .28); const k = t < 1.62 ? 0 : t < 1.70 ? .6 : t < 1.80 ? .1 : 1, z = mix(-31.5, -41.5, smooth(1.9, 5.4, t)), x = 5.5 + .5 * Math.sin(t * 1.1); D.set(V(x, BED + 1.5, z), V(x + 3.2 * Math.sin(t * 1.7 + .6), BED + .6, z - 3.4), k); } }),
	// 24 It was a torch, moving from door to door.
	deep({ fov: 50, ease: 'line', eye: (p, t) => [-.35 + .10 * p, BED + 1.72, 7.9 - .62 * t], target: (p, t) => [-1.05, BED + 1.62, 2.4 - .62 * t], focus: 3.0, exposure: 1.2, shake: .3,
		enter: (w, a) => { water(w, 9, [], { fill: .55 }); lamps = doorLamps(w, { power: 9, haze: 1.5, ball: .06, bright: 1.5 }); adrift(a.dead, { piece: 11, hair: false }); wan(a.dead); T = holdTorch(a.dead, torch()); D = deepTorch(w, { power: 95, cone: .19, beam: 34 }); L = stroll([[-1.15, 5.6], [-1.30, 3.2], [-1.45, -2]], { speed: .72, from: -3, ground: ground(w) }); K = key(w, [0, 0, 0], 1.1, [.55, .85, .92], 5); },
		tick: (t, w, p, a) => { w.street.refresh(); lamps.set(); T.updateWorldMatrix(true, true); const f = T.lens.localToWorld(V(.02, 0, 0)); D.set(f, beamAt(t), 1); a.dead.drift.set(t, .8); const h = a.dead.at('head'); K.position.set(h.x + 1.0, h.y + .7, h.z + 1.2); },
		cast: { dead: pale((t, w) => { const g = L(t), to = beamAt(t); return { ...g, ...torchHand(g.at, g.turn, to, 1.69), look: to.toArray(), lookAmount: .8 }; }) } }),
	// 25 Knocking.
	deep({ fov: 34, near: .05, aperture: .005, ease: 'line', eye: (p, t, w) => by(w, 4, -.02 - .05 * p, 3.05 - .06 * p, 1.70).toArray(), target: (p, t, w) => by(w, 4, -.84, 2.20, 1.56).toArray(), focus: (p, t, w, a) => a.dead.at('wrist.R').toArray(), exposure: 1.05,
		enter: (w, a) => { water(w, 9, [], { fill: .5 }); adrift(a.dead, { piece: 11, hair: false }); wan(a.dead); D = deepTorch(w, { power: 7, cone: .42, beam: 1.2 }); K = silt(w, by(w, 4, -.86, 2.02, 1.55), w.street.houses[3].out.clone()); key(w, by(w, 4, .5, 3.2, 2.1).toArray(), .8, [.6, .88, 1], 4); },
		tick: (t, w, p, a) => { w.street.refresh(); D.set(by(w, 4, -.30, 3.0, 1.25), by(w, 4, -.88, 2.0, 1.60), 1); K.set(t, KNOCKS); a.dead.drift.set(t, .8); },
		cast: { dead: pale((t, w) => { const h = w.street.houses[3].turn, d = way(h), p = by(w, 4, -1.02, 2.70), k = knock(t); return { at: p.toArray(), turn: h + Math.PI, look: by(w, 4, -.9, 2, 1.6).toArray(), handR: { at: by(w, 4, -.86, 2.045 + .13 * (1 - k), 1.60 + .03 * (1 - k)).toArray(), dir: d(-.05, .92, -.34), palm: d(0, .34, .94), curl: 1.02, elbow: d(1, -.8, .3) } }; }) } }),
	// 26 And nobody opened.
	deep({ fov: 62, ease: 'out', eye: [[-.5, BED + 3.6, -6.0], [-.2, BED + 6.6, 4.0]], target: [[1.0, BED + 1.0, -17.6], [.2, BED + 1.0, -12.0]], focus: 13, exposure: 1.35,
		enter: (w, a) => { water(w, 9, [], { fill: .5 }); w.thick = .6; lamps = doorLamps(w, { power: 16, haze: 2.4, ball: .10, bright: 2 }); adrift(a.dead, { piece: 11, hair: false }); wan(a.dead); T = holdTorch(a.dead, torch()); D = deepTorch(w, { power: 200, cone: .24, beam: 130, lens: .05 }); },
		tick: (t, w, p, a) => { const s = w.street, order = [3, 4, 5, 6, 1, 2, 7, 8, 9]; order.forEach((n, i) => { const at = .22 + i * .205; s.houses[n - 1].level = t < at ? 1 : t < at + .05 ? .25 : t < at + .09 ? .6 : 0; }); s.refresh(); lamps.set(); s.fill.intensity = mix(.5, .16, smooth(.3, 2.1, t)); T.updateWorldMatrix(true, true); D.set(T.lens.localToWorld(V(.02, 0, 0)), by(w, 10, -.92, 2.0, 1.3), 1); a.dead.drift.set(t, .8); },
		cast: { dead: pale((t, w) => { const h = w.street.houses[9].turn, p = by(w, 10, -.95, 3.35).toArray(), to = by(w, 10, -.92, 2.0, 1.3), k = knock(t - 2.0); return { at: p, turn: h + Math.PI, ...torchHand(p, h + Math.PI, to, 1.69), look: to.toArray(), handL: { at: by(w, 10, -1.12, 2.12 + .16 * (1 - k), 1.55).toArray(), dir: way(h)(0, .9, -.4), palm: way(h)(0, .4, .9), curl: 1.0 } }; }) } }),
];

// ---------------------------------------------------------------- how things move
/** Less light hanging in the water, so that each lamp stands alone. */
function calm(w, k) { for (const g of w.street.glows) g.color.multiplyScalar(k); }
/** The height of the middle of her body while she sinks. */
function fall(t) { return -2.0 - .10 * t - .062 * t * t; }
/** Where the two hands hold each other, until they do not: hers stays behind his. */
function grip(t) { const k = smooth(2.45, 3.6, t); return [-.06 + .02 * k, fall(t) + .565 - .02 * k + .012 * Math.sin(t * 2.3), 4 + .10 + .02 * k]; }
/** How high her hips are over the bed while her mother lifts her. */
function lift(t) { return 1.86 + .10 * smooth(0, 1, t) + .20 * smooth(.4, 2.6, t) + 1.15 * smooth(2.3, 5.4, t) ** 1.3; }
function way(turn) { return (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).toArray(); }
/** Three faces, one after the other, each at their own door. */
function five(w, t) { const [n, a, b, eye, up] = t < 1.10 ? [2, 0, 1.10, 1.45, 1.35] : t < 2.08 ? [1, 1.10, 2.08, 1.56, 1.46] : [6, 2.08, 3.92, 1.24, 1.06], k = (t - a) / (b - a); return { eye: by(w, n, mix(-.28, -.42, k), mix(5.0, 4.85, k), eye).toArray(), target: by(w, n, n === 6 ? -1.02 : -.93, 3.2, up).toArray() }; }
const MOTHER = [1.75, 0, -18.1], MEERA2 = { at: [.66, 0, .24], turn: Math.PI / 2 }, AAI2 = { at: [1.13, 0, .24], turn: -Math.PI / 2 };
let CHAIR, own, stone, feet;
/** The table of house ten as it stands ready. */
function table(w) {
	w.plate.traverse(m => { if (m.material?.metalness > .9) m.material.roughness = .48;      // used steel: no hard mirror patches
		if (m.isInstancedMesh) m.frustumCulled = false; else if (m.isMesh && Math.abs(m.position.x + .035) < 1e-6 && Math.abs(m.position.z - .012) < 1e-6) m.scale.set(.90, .72, .90); });      // the grains stand clear of the mound under them
	w.plate.visible = w.steam.visible = w.anklet.visible = w.lamp.visible = true; w.flame(1); w.room.dim = 1; w.daylight(0, 0);
}
/** The light for two people beside the table: the plate makes room. */
function two(w) { w.anklet.visible = false; key(w, [.9, 1.9, .9], .45, [.5, .72, 1], 4); key(w, [.55, 1.2, -.9], .30, [1, .62, .30], 4); }
/** Black hair right under a strong lamp: without its shine, which would make the head look bare. The shine comes back when the shot is over. */
function matt(w, actor) { for (const k of ['hair', 'loose', 'braid', 'plaits']) { const m = actor.materials[k]; if (!m) continue; const old = [m.specularIntensity, m.roughness], c = m.color.clone(); m.specularIntensity = .02; m.roughness = .9; m.color.multiplyScalar(.35); w.props.push({ removeFromParent() { [m.specularIntensity, m.roughness] = old; m.color.copy(c); } }); } }
/** One white hair on her left temple: it lies on the others, combed back from the hairline, and stands off them a little where the fingers have it. */
function hair(actor) {
	const P = actor.group.children.find(m => m.name === 'hair').geometry.attributes.position, base = actor.head[actor.index.head];
	const over = (y, z) => { let x = .06; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - base.y - y) < .004 && Math.abs(P.getZ(i) - base.z - z) < .004) x = Math.max(x, P.getX(i) - base.x); return x; };
	const c = new THREE.CatmullRomCurve3([[.066, .097, .004], [.050, .094, .0055], [.030, .083, .003], [.008, .066, .0008], [-.014, .046, .0006], [-.036, .020, .0004]].map(([z, y, off]) => V(over(y, z) + off, y, z)));
	actor.attach('head', new THREE.Mesh(new THREE.TubeGeometry(c, 60, .00028, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0x3a3632, roughness: .3 })));
}
/** Lifts a cap off the head: moves its points before the head bone turns them. */
function lifted(actor) { const mesh = actor.group.children.find(m => m.name === 'cap'), u = { value: V(0, 0, 0) }, m = mesh.material, old = m.onBeforeCompile, name = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.uniforms.lifted = u; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform vec3 lifted;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += lifted;'); }; m.customProgramCacheKey = () => 'lifted' + name; m.needsUpdate = true; return u; }
/** Meera's own notebook: nine, every night. */
function book(w) { own ??= notebook((c, x, y) => WRITING.nine(c, x, y, 9), (c, x, y) => WRITING.nine(c, x, y, 9)); own.position.set(.05, w.desk, .02); own.rotation.y = Math.PI; w.root.add(own); w.props.push(own); }
/** Bare feet and trousers from the mother's body: only the legs are seen. */
function barefoot(actor) { for (const m of actor.group.children) if (['saree', 'pallu'].includes(m.name)) m.visible = false; const u = actor.group.children.find(m => m.name === 'uniform'); if (!actor.trousers) { actor.trousers = u.material = u.material.clone(); u.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = max( transformed.y, .121 + .003 * sin( position.x * 90. ) );'); }; u.material.customProgramCacheKey = () => 'trousers'; u.material.map = null; u.material.color.set(0x2a2f38); } }
/** One foot keeps time: three small taps. */
function tap(t) { return [.55, .95, 1.35].reduce((a, k) => a + Math.max(0, 1 - Math.abs(t - k) / .16), 0); }
const KNOCKS = [.16, .50, .84];
/** 1 when the knuckles are on the wood. */
function knock(t) { return Math.min(1, KNOCKS.reduce((a, k) => a + Math.max(0, 1 - Math.abs(t - k) / (t < k ? .12 : .20)) ** .8, 0)); }
/** What the dead torch shines on, door after door. */
function beamAt(t) { const k = smooth(.7, 1.9, t), q = smooth(2.5, 3.4, t); return V(mix(mix(-3.0, 3.0, k), -3.0, q), BED + 1.5 + .1 * Math.sin(t * 1.7), mix(mix(2.4, .8, k), -4.6, q)); }
/** He has been in the water for a while. */
function wan(actor) { actor.materials.skin.color.setRGB(.62, 1.05, 1.25); }
/** Ten names on the wall of the dam, and what people have brought. */
async function memorial(w) {
	if (!stone) {
		stone = new THREE.Group(); const s = await namesInStone(['JOSHI', 'SAVITRI', 'SHINDE', 'PATIL', 'KAMBLE', 'CHOTU', 'MORE', 'JADHAV', 'GAIKWAD', 'AAI'], { w: 1.0, h: 1.30 }); s.position.set(0, .16, 0); s.rotation.x = -.06; stone.add(s);
		const lie = []; for (let i = 0; i < 46; i++) { const a = noise2(i * 3.7, 1), b = noise2(i * 5.1, 8), c = noise2(i * 2.3, 4); lie.push([(a - .5) * 1.9, .03 + .05 * c, .17 + .55 * b * b, .034 + .016 * c, c, [a - .5, 1, .6 * b]]); }
		stone.add(marigolds([...garland([[-.56, 1.53, .02], [-.50, 1.52, .08], [-.25, 1.475, .10], [0, 1.46, .105], [.25, 1.475, .10], [.50, 1.52, .08], [.56, 1.53, .02]]), ...garland([[-.52, 1.46, .09], [-.545, 1.1, .10], [-.54, .70, .115], [-.55, .42, .13]]), ...garland([[.52, 1.46, .09], [.545, 1.1, .10], [.54, .70, .115], [.55, .42, .13]]), ...lie]));
		const l = brassLamp(); l.position.set(.24, 0, .52); l.scale.setScalar(1.5); stone.add(l);
	}
	stone.position.set(15, 12.0, 42.55); stone.rotation.y = .72; w.air.add(stone); w.props.push(stone);
}
