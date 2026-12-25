import * as THREE from 'three';
import { torch, torchLight } from '../props.js';
import { between, holdTorch, own, row, squat, stroll, combed } from '../moves.js';
import { mix, smooth } from '../util.js';
import { FACING, SEAT, V, atHome, beamDown, drape, flow, hazy, inOne, night, one, rope, street, submerge, wetRing } from './03-things.js';

// Part 3, Forty Feet Down. One shot for every line of plan/03.json.
const BOAT = { x: .3, z: -2, turn: .5, at: [.7, -11.4, 1.9] };
const lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), watch = o => ({ set: 'watch', fov: 42, ...o }), deep = o => ({ set: 'street', opt: { boat: BOAT }, ...o });
let L, K, B, H, G, R, go;

/** A light that goes out (or comes on) with a stutter at `at`. */
const off = (t, at) => t < at ? 1 : t < at + .06 ? .2 : t < at + .14 ? .8 : 0, on = (t, at) => t < at ? 0 : t < at + .08 ? .5 : t < at + .16 ? .1 : smooth(at + .16, at + 1.0, t);
/** The boat crosses the lake from the dam to the street, bow first. */
const heading = (a, b) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
/** Joshi's paper: held by both edges in front of him. low: how far it has sunk. Gives { at, turn, tilt } and his hands. */
const paperAt = (w, low = 0) => ({ at: inOne(w, SEAT.x, 1.03 - .10 * low, SEAT.z).add(V(0, 0, .40).applyAxisAngle(V(0, 1, 0), w.street.houses[0].turn + FACING)), turn: w.street.houses[0].turn + FACING + Math.PI, tilt: .32 + .25 * low });
function reads(w, t, { low = 0, wave = 1, turn = 0, fold = 0, open = .42 } = {}) {
	const p = paperAt(w, low), s = H.sheet; s.position.copy(p.at); s.rotation.set(-p.tilt, p.turn, 0, 'YXZ'); s.updateMatrixWorld(true);
	const edge = drape(s, t, { wave, turn, fold, open }), hand = (j, u, y) => s.localToWorld(edge(j, u, y));
	return { left: hand(0, .97, -.06), right: hand(1, .97, -.06), leaf: hand(2, 1, -.12) };
}
/** Joshi in his chair, with the paper in his hands. */
function seated(w, t, o = {}) {
	const turn = w.street.houses[0].turn + FACING, e = reads(w, t, o), p = own(SEAT, turn), d = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn).toArray(), at = inOne(w, SEAT.x, 0, SEAT.z), mine = own(at, turn), T = o.turn ?? 0, busy = T > 0 && T < 1 ? smooth(0, .12, T) * (1 - smooth(.86, 1, T)) : 0;
	const right = e.right.clone().lerp(e.leaf, busy);
	return { at: at.toArray(), turn, hips: mine(0, .50, 0).toArray(), feet: [mine(.12, 0, .36).toArray(), mine(-.12, 0, .30).toArray()], lean: [.16, o.twist ?? 0, 0],
		handL: { at: e.left.toArray(), palm: d(-.75, .1, .35), dir: d(-.25, .75, .55), curl: .62, elbow: d(.7, -1, -.1) }, handR: { at: right.toArray(), palm: d(.75, .1, .35), dir: d(.25, .75, .55), curl: .62, elbow: d(-.7, -1, -.1) },
		look: H.sheet.localToWorld(V(-.10, .04, .05)).toArray(), face: { blink: .12 }, ...o.also };
}
const home = (o = {}) => async (w, a) => { street(w, { near: true, lamp: o.power ?? .12, torch: o.torch }); H = await atHome(w, o); if (a.joshi) submerge(a.joshi); };
const inHouse = f => (p, t, w) => one(w, ...f(p, t));

export default [
	// 1 Every night, one bulb goes out on the shore, and one comes on under the lake.
	lake({ eye: [0, 32, 27], target: [-3.4, 0, -32], fov: 53, exposure: 1.7, enter: w => { night(w, 0); },
		tick: (t, w) => { const S = w.houses, D = w.street.houses; S[0].level = off(t, .75); D[0].level = on(t, 1.35); S[1].level = off(t, 3.35); D[1].level = on(t, 4.75); w.refresh(); w.street.refresh(); } }),
	// 2 Every night, a woman calls, and asks if her little girl has come home.
	watch({ eye: [[.02, 1.10, .74], [.07, 1.05, .64]], target: [[.33, .80, .20], [.32, .785, .21]], fov: 38, aperture: .005, enter: async w => { await w.night(2); w.chair.visible = w.shawl.visible = false; G = wetRing(w, V(.36, w.desk + .0005, .17)); const l = new THREE.PointLight(new THREE.Color(1, .70, .40), .85, 0, 2); l.position.set(-.10, 1.45, .75); w.root.add(l); w.props.push(l);
		const S = w.lamps[1].light.shadow; S.mapSize.set(3072, 3072); S.normalBias = .02; S.radius = 2; S.map?.dispose(); S.map = null; },      // the moon draws a saw edge on the telephone's rim without this
		tick: (t, w) => { w.phone.ring(t < 1.12 ? t - .06 : -1); G.set(t, 3.6, w.phone.hand.localToWorld(V(-.094, -.036, .012))); } }),
	// 3 Night three. Three houses dark. Three lights in the water.
	lake({ eye: [[44, 24.5, -31], [39.5, 22, -31]], target: [[-3, -1.5, -32.5], [-3, -1.5, -32.5]], fov: 56, exposure: 1.8, enter: w => night(w, 3), tick: (t, w) => { w.houses[2].level = off(t, .35); w.street.houses[2].level = on(t, 1.0); w.refresh(); w.street.refresh(); } }),
	// 4 I had to see what was down there.
	watch({ eye: [[.17, 1.36, -1.98], [.20, 1.37, -1.90]], target: [[.385, 1.415, -.95], [.385, 1.42, -.95]], fov: 24, exposure: 1.7, aperture: .006, ease: 'line', enter: async (w, a) => { combed(a.meera); await w.night(3); w.lamps[1].light.intensity = .35; w.chair.visible = w.shawl.visible = false;
			for (const [x, y, z, k] of [[.02, 1.16, -2.3, .085], [.28, 1.08, -2.35, .12], [.56, 1.18, -2.3, .085]]) { const l = new THREE.PointLight(new THREE.Color(1, .72, .30), k, 0, 2); l.position.set(x, y, z); w.root.add(l); w.props.push(l); } },
		cast: { meera: t => ({ at: [.40, 0, -.90], turn: Math.PI, still: true, look: [mix(.02, .42, smooth(.2, 1.7, t)) + .012 * Math.sin(t * 7), 1.20 + .01 * Math.sin(t * 5), -2.6], lean: [.02 + .05 * smooth(0, 2.4, t), 0, 0], face: { fear: .22 + .14 * smooth(.8, 2, t), open: -.85 * (.22 + .14 * smooth(.8, 2, t)) } }) } }),
	// 5 I must tell you one thing. I cannot swim.
	lake({ eye: [[21.4, 2.55, 36.0], [21.1, 2.65, 36.4]], target: [[18.95, 2.82, 38.7], [18.92, 2.95, 38.7]], fov: 40, exposure: 4.0, shadow: 8, enter: w => { night(w, 3); const l = new THREE.PointLight(new THREE.Color(1, .70, .38), 5, 16, 2); l.position.set(17.6, 5.2, 36.0); w.stage.add(l); w.props.push(l); },
		cast: { meera: t => STEP(t) } }),
	// 6 Her toes stop at the edge of the last wet step.
	lake({ eye: [[24.3, .42, 35.9], [24.15, .38, 36.0]], target: [23.17, .16, 37.35], fov: 35, exposure: 4.4, shadow: 5, enter: (w, a) => { night(w, 3); w.waterLight.multiplyScalar(.3); },
		cast: { meera: t => { const k = smooth(.2, 1.0, t), j = smooth(1.0, 1.75, t), up = s => .06 * Math.sin(Math.PI * s), z = mix(38.0, 37.40, (k + j) / 2); return { at: [23.2, .12, z], turn: Math.PI, feet: [[23.09, .12 + up(j), mix(37.98, 37.30, j)], [23.31, .12 + up(k), mix(37.98, 37.32, k)]], hips: [23.2, .90, z + .04], look: [23.2, -.5, 36.6] }; } } }),
	// 7 But his boat was there. So I took his torch, and I rowed.
	lake({ eye: [[25.75, 1.80, 39.1], [25.55, 1.70, 38.8]], target: [[24.72, .50, 35.4], [24.72, .47, 35.2]], fov: 49, exposure: 3.0, shadow: 6, enter: w => { night(w, 3); w.waterLight.multiplyScalar(.5); const l = new THREE.PointLight(new THREE.Color(1, .74, .44), 4.5, 12, 2); l.position.set(22.6, 3.4, 37.4); w.stage.add(l); w.props.push(l); R = rope(w); K = torch(); w.boat.add(K); w.props.push(K); K.position.set(.10, .245, .12); K.rotation.y = 1.1; K.lens.visible = false; },
		tick: (t, w) => { const pull = Math.sin(t * 1.35 - .6); w.boat.place(25.25 + .05 * Math.sin(t * .8), 35.05 - .07 * pull, -Math.PI / 2 + .035 * Math.sin(t * 1.1), t); const p = w.dam.post; R(V(p.x, p.y + .52, p.z - .06), w.boat.spot(1.79, .575, 0), .07 - .06 * pull, w.boat.spot(1.42, .30, .06)); } }),
	// 8 The lake was so still that I was rowing over the stars.
	lake({ ease: 'inout', eye: (p, t, w) => { const b = w.boat.position, k = p * p * (3 - 2 * p); return [b.x + mix(2.5, 3.0, k), mix(5.5, 14.5, k), b.z + mix(15, 8.5, k)]; }, target: (p, t, w) => { const b = w.boat.position, k = p * p * (3 - 2 * p); return [b.x - .3, mix(2.2, 0, k), b.z - mix(2, .4, k)]; }, fov: 46, exposure: 2.0, shadow: 9,
		enter: w => { G = night(w, 3, { stars: 5, calm: 0, mirror: 1, milky: 1, moon: 0 }); K = torch(); w.boat.add(K); w.props.push(K); K.position.set(-1.02, .27, .1); L = torchLight(w, { power: 9, cone: .5, beam: 2 }); },
		tick: (t, w) => { L.follow(K, w.boat.spot(.2, .75, 0)); for (let i = 0; i < 5; i++) for (const s of [0, 1]) { const n = Math.floor((t * 2.6 - 1.2) / 6.283) - i, at = (n * 6.283 + 1.2) / 2.6, q = ROW(at); G.sea.rings.value[i * 2 + s].set(q[0] + (s ? 1 : -1) * 1.75 * Math.sin(q[2]), q[1] + (s ? 1 : -1) * 1.75 * Math.cos(q[2]), T0[8] + at); } },
		cast: { meera: (t, w) => { const [x, z, turn] = ROW(t); w.boat.place(x, z, turn, t); return { ...row(w, t * 2.6), look: w.boat.spot(-3, .9, .2).toArray() }; } } }),
	// 9 Then the stars ended, and I saw a roof.
	lake({ eye: (p, t, w) => w.boat.spot(.25, 1.75, 1.05).toArray(), target: (p, t, w) => w.boat.spot(.55, -6, 1.75).toArray(), fov: 44, aperture: .0015, exposure: 1.7, shadow: 6, enter: (w, a) => { G = night(w, 3, { stars: 5, calm: .18, mirror: 1, milky: 1, moon: 0 }); B = beamDown(w, { power: 800, cone: .36, haze: 26 }); K = holdTorch(a.meera, torch()); L = torchLight(w, { power: 3, cone: .3, beam: 2 }); },
		tick: (t, w) => { const k = smooth(.9, 2.3, t); G.sea.lift.value = 1 - k; const h = w.boat.spot(.42, .34, .98); B.set(V(h.x, -.12, h.z), w.boat.spot(.75, -11, 2.0), .15 + .85 * k); L.follow(K, w.boat.spot(.75, -8, 2.0)); K.lens.visible = false; },
		cast: { meera: (t, w) => { const x = 12.4 - .5 * t, z = -29.5 - 1.55 * t, turn = 1.88; w.boat.place(x, z, turn, t); const f = turn - Math.PI / 2 - Math.PI / 2; return LEAN(w, t, .30); } } }),
	// 10 A whole street, under my boat. Doors. A well.
	deep({ eye: [[-1.1, -11.65, 13.6], [-.9, -11.55, 12.4]], target: [[.5, -7.6, 0], [.5, -8.4, 0]], fov: 58, exposure: 1.55, enter: w => { street(w, { torch: 1, lit: 3, glow: 1.2, spill: 3, thick: .8 }); }, tick: (t, w) => { const s = w.street, b = s.boat, x = .3 - .25 * (t - 2.4), z = -2 + .35 * (t - 2.4); b.position.set(x, 0, z); b.row(t * 1.6, .7); AIM(s, V(x + .55, -.10, z + .15), V(mix(-1.2, .8, smooth(.4, 3.6, t)), -11.4, mix(3.4, 1.9, smooth(.4, 3.6, t)))); } }),
	// 11 A bicycle against a wall. All green, all silent.
	deep({ eye: [[-.95, -10.85, 3.2], [-1.05, -10.95, 1.9]], target: [[-3.1, -11.3, 1.75], [-3.1, -11.25, 1.5]], fov: 50, aperture: .006, ease: 'line', exposure: 1.7, enter: w => street(w, { lit: 3, spill: 1.2 }) }),
	// 12 And three windows, glowing yellow.
	deep({ eye: (p, t) => GLIDE(t / 6.24, [[-1.7, -10.3, 20.6], [.7, -10.4, 15.6], [1.0, -10.5, 8.6]]), target: (p, t) => GLIDE(t / 6.24, [[2.0, -10.75, 12.4], [-2.5, -10.7, 8.8], [-2.9, -10.65, 1.9]]), fov: 52, exposure: 1.7, enter: w => street(w, { lit: 3, glow: 1.6, spill: 5, thick: .55, lamp: 2.2, others: 2.2 }) }),
	// 13 I leaned over the first one.
	lake({ eye: (p, t, w) => w.boat.spot(1.15 - .1 * p, .62, 2.05 - .12 * p).toArray(), target: (p, t, w) => w.boat.spot(.12, .72, .72).toArray(), fov: 34, exposure: 1.8, shadow: 5, enter: (w, a) => { combed(a.meera); night(w, 3, { calm: .4 }); K = holdTorch(a.meera, torch()); L = torchLight(w, { power: 8, cone: .3, beam: 5 }); G = new THREE.PointLight(new THREE.Color(1, .76, .30), 3.2, 6, 2); w.stage.add(G); w.props.push(G); },
		tick: (t, w) => { G.position.copy(w.boat.spot(.3, .02, 1.25)); L.follow(K, w.boat.spot(.55, -3, 1.6)); },
		cast: { meera: (t, w) => { w.boat.place(3.6, -31.0, Math.PI / 2, t); return LEAN(w, t, mix(.30, .55, smooth(0, 1.3, t))); } } }),
	// 14 There was a table inside. A chair. And in the chair sat an old man in a postman's coat,
	deep({ eye: inHouse((p, t) => between([1.7, 1.70, 5.0], [1.22, 1.55, 2.85], smooth(0, .95, p))), target: inHouse((p, t) => between([1.07, 1.40, 1.6], [1.17, 1.20, .8], smooth(0, .9, p))), fov: 42, exposure: 1.2, enter: home({ power: .2 }), tick: t => flow(t), cast: { joshi: (t, w) => seated(w, t) } }),
	// 15 forty feet under water, reading his newspaper.
	deep({ eye: inHouse(p => between([1.50, 1.60, 2.10], [1.38, 1.56, 2.02], p)), target: inHouse(() => [1.02, 1.02, .70]), fov: 40, exposure: .9, enter: home(), tick: t => flow(t + 7), cast: { joshi: (t, w) => seated(w, t + 7) } }),
	// 16 Joshi.
	deep({ eye: inHouse(p => between([.60, 1.34, 1.36], [.63, 1.33, 1.34], p)), target: inHouse(() => [1.23, 1.15, .86]), fov: 29, aperture: .005, exposure: .8, enter: home(), tick: t => flow(t + 11.3), cast: { joshi: (t, w) => seated(w, t + 11.3, { low: .4 }) } }),
	// 17 He turned the page.
	deep({ eye: inHouse(p => between([1.06, 1.46, 1.36], [1.05, 1.44, 1.32], p)), target: inHouse(() => [1.06, 1.01, .60]), fov: 48, aperture: .005, exposure: .8, enter: home(), tick: t => flow(t + 12.7), cast: { joshi: (t, w) => seated(w, t + 12.7, { turn: smooth(-.2, 1.75, t) * .92, also: { hidden: false } }) } }),
	// 18 Slowly, he looked up. Past the window. Past the water.
	deep({ eye: inHouse((p, t) => between([.86, 1.36, 2.72], [.92, 1.38, 2.42], smooth(.8, 6.2, t))), target: inHouse(() => [1.26, 1.24, .92]), fov: 31, aperture: .006, exposure: .9, enter: home(), tick: t => flow(t + 14.4),
		cast: { joshi: (t, w) => { const a = smooth(1.7, 3.6, t), b = smooth(3.4, 5.6, t), s = seated(w, t + 14.4, { wave: 1 - .5 * smooth(0, 1, t), low: .7 * a, twist: .55 * b }); return { ...s, look: between(between(s.look, one(w, -.6, 1.5, .9), a), one(w, .7, 3.6, 4.2), b), head: [-.05 * b, 0, .05 * b] }; } } }),
	// 19 Straight at me.
	deep({ eye: inHouse(p => between([.5, 5.1, 8.6], [.6, 4.4, 7.1], p)), target: inHouse(() => [1.2, 1.35, 1.3]), fov: 14, exposure: 1.45,
		enter: async (w, a) => { await home({ torch: .3 })(w, a);      // seen from above, the tails of the rafters came through the tiles
			w.hidden = w.street.houses[0].group.children.filter(o => o.isMesh && Math.abs(o.rotation.x) > .3); w.hidden.forEach(o => { o.visible = false; }); },
		tick: (t, w) => { flow(t + 21); AIM(w.street, inOne(w, .0, 9.5, 9.6), inOne(w, 1.2, 1.3, 1.3)); }, cast: { joshi: (t, w) => { const s = seated(w, t + 21, { low: .7, twist: .55, wave: .5 }); return { ...s, look: one(w, .6, 4.4, 7.1), head: [-.05, 0, .05] }; } } }),
	// 20 He folded his newspaper. He stood up.
	deep({ eye: inHouse(p => between([2.05, 1.42, -.75], [2.0, 1.55, -.85], p)), target: inHouse((p, t) => between([.9, 1.05, .95], [.65, 1.22, 1.1], smooth(1.6, 3, t))), fov: 50, exposure: .95, enter: home({ power: .16 }), tick: t => flow(t + 22.7),
		cast: { joshi: (t, w) => { const s = seated(w, t + 22.7, { low: .5, fold: smooth(.2, 1.4, t), wave: .6 }), k = smooth(1.75, 3.1, t), a = inOne(w, SEAT.x - .10 * k, 0, SEAT.z), hips = inOne(w, SEAT.x - .16 * k, mix(.50, .84, k), SEAT.z - .03 * k); return { ...s, hips: hips.toArray(), lean: [.16 + .45 * Math.sin(Math.PI * k), 0, 0], look: one(w, -1.0, 1.3, 1.9) }; } } }),
	// 21 And he opened the front door.
	deep({ eye: inHouse(p => between([.25, .80, 7.4], [.15, .76, 7.0], p)), target: inHouse(() => [-.55, .80, 2]), fov: 48, exposure: 1.3, enter: home({ lamp: V(-1.05, 1.35, -.75), power: 1 }), tick: (t, w) => { const h = w.street.houses[0]; h.door_ = smooth(.45, 2.6, t); w.street.refresh(); hazy(w.street, .5); flow(t + 26); },
		cast: { joshi: (t, w) => { const turn = w.street.houses[0].turn; return { at: one(w, -.95, 0, 1.25), turn, look: one(w, -.6, 1.6, 6), handR: { at: one(w, -1.2, 1.0, 1.6), dir: [1, .2, 0], curl: .5, k: 0 } }; } } }),
];

const T0 = { 8: 36.97 };
/** Where the boat is while she rows over the stars: x, z and the way its bow points. */
function ROW(t) { const a = [15, 8], b = [8, -20], turn = heading(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = .85 * t + .10 * Math.sin(t * 2.6); return [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, turn]; }
/** Through three points, without a stop at the middle one; k 0..1. */
function GLIDE(k, p) { const c = new THREE.CatmullRomCurve3(p.map(q => V(...q))), e = mix(k, k * k * (3 - 2 * k), .6); return c.getPoint(Math.min(1, Math.max(0, e))).toArray(); }
/** Point the beam of the boat over the drowned street. */
function AIM(s, from, to) { const l = s.torch; l.position.copy(from); l.target.position.copy(to); l.target.updateMatrixWorld(); l.glow.at.copy(from); l.glow.dir.copy(to).sub(from).normalize(); }
/** On the long stair in the wall of the dam, a few steps above the water, one hand on the rail. */
function STEP(t) {
	const rail = x => { const u = (x - 4) / 18; return [x, 12.9 - 11.88 * u + .035, 40.18 - 2.11 * u]; };
	return { at: [19.0, 2.0, 38.92], turn: Math.PI * .78, lean: [.10, 0, 0], look: between([24, .2, 33], [21, 2.9, 20], smooth(2.6, 4.2, t) * (1 - smooth(5.0, 6.2, t))), face: { fear: .12, sad: .45 },
		handL: { at: rail(18.80 + .03 * smooth(3.2, 4.6, t)), palm: [0, -1, 0], dir: [.75, -.45, -.25], curl: .85 } };
}
/** Kneeling in the boat and bending over its side (+z), the torch held down over the water. k: how far. */
function LEAN(w, t, k) {
	const b = w.boat, s = (x, y, z) => b.spot(x, y, z).toArray(), turn = b.rotation.y; b.updateMatrixWorld(true);
	return { at: s(.12, -.05, .10), turn, hips: s(.12, .30, .16 + .10 * k), feet: [s(.30, -.05, -.32), s(-.06, -.05, -.32)], lean: [.35 + 1.1 * k, 0, 0], look: s(.35, -2, 1.7),
		handL: { at: s(.42, .40, .66), palm: [0, -1, 0], dir: V(.2, -.3, 1).applyAxisAngle(V(0, 1, 0), turn).toArray(), curl: .8 }, handR: { at: s(-.12, .30, .98), palm: V(1, 0, .2).applyAxisAngle(V(0, 1, 0), turn).toArray(), dir: V(.15, -1, .35).normalize().applyAxisAngle(V(0, 1, 0), turn).toArray(), curl: 1.05 } };
}
