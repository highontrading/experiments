import * as THREE from 'three';
import { marble, padlock, schoolBag } from '../props.js';
import { plain } from '../room.js';
import { SKIES } from '../shore.js';
import { combed, squat, stroll } from '../moves.js';
import { mix, smooth } from '../util.js';
import { atEar, ceilings, floorOf, holdReceiver, lift, low, grains, runningWater, soft, steelGlass, talk, washed, wetRing } from './02-bits.js';

// Part 2, Wrong Number. One shot for every line of plan/02.json.
const V = (...a) => new THREE.Vector3(...a), between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const night = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), watch = o => ({ set: 'watch', fov: 42, ...o }), house = ({ enter, sky = 1, ...o }) => ({ set: 'house', opt: { kind: 'joshi', time: 'grey' }, ...o, enter: (w, a) => { w.door(1.62); w.daylight(.3, .9); w.fill.intensity = .55; w.room.dim = 1; w.baked = 0; w.out?.material.color.setScalar(sky); grains(w.plate); enter?.(w, a); } });
/** The shore by day: every bulb is off except the one over house ten. */
const shore = ({ sky = 'dawn', enter, cast, ...o }) => ({ set: 'lake', opt: { sky: 'dawn' }, ...o, cast, enter: (w, a) => {
	ceilings(w); w.sky(sky); w.night([1, 2, 3, 4, 5, 6, 7, 8, 9], 0); w.broom.visible = true; for (const h of w.houses) h.leaf.rotation.y = 0;
	for (const [k, x] of Object.entries(a)) if (k !== 'meera') x.shadow(false);
	enter?.(w, a);
} });
/** Points of the shore: x to the right and z out of house n when you look at it from the lake, `up` over the ground. */
const at = (n, x, z, up = 0) => (p, t, w) => w.front(n, x, z, up).toArray(), F = (w, n, x, z, up = 0) => w.front(n, x, z, up).toArray();
const move = (n, a, b, ease = k => k * k * (3 - 2 * k)) => (p, t, w) => F(w, n, ...between(a, b, ease(p)));
const on = (w, n, x, y, z) => w.houses[n - 1].local(V(x, y, z)).toArray(), faces = (w, n, x, z) => w.houses[n - 1].turn + Math.atan2(x, z);

/** Meera stands behind the desk with the receiver. */
const DESK = [.10, 0, -.40], TURN = 1.0, REST = [.363, .935, .134];
const clear = w => { w.chair.visible = w.shawl.visible = false; sharp(w, 1024); };
/** How fine the shadows of the lamps are: the camera of shot 2 is so near to the wire that the usual ones show steps. */
const sharp = (w, n) => { for (const { light: l } of w.lamps) if (l.castShadow && l.shadow.mapSize.x !== n) { l.shadow.mapSize.set(n, n); l.shadow.map?.dispose(); l.shadow.map = null; } };
let drops, ring, balls, glass, ground, go, wet;

export default [
	// 1 My father vanished. On my first night, a light came on in the drowned village.
	night({ eye: [[9, 21, 10], [6.5, 17.5, 1]], target: [[-1.5, 0, -30], [-1.2, 0, -32]], fov: 52, exposure: 1.15, enter: w => w.night(1),
		tick: (t, w) => { const h = w.street.houses[0]; h.level = .30 + .04 * Math.sin(t * 2.3) + (t < 6.10 ? 0 : t < 6.17 ? .5 : t < 6.27 ? 0 : .95 * smooth(6.27, 7.2, t)); w.street.refresh(); } }),
	// 2 And a telephone with a cut wire began to ring.
	watch({ eye: (p, t) => between([.655, .835, .385], [.70, 1.10, .98], smooth(.5, 2.5, t)), target: (p, t) => between([.585, .774, .286], [.34, 1.10, -.05], smooth(.5, 2.4, t)), focus: (p, t) => between([.594, .785, .262], [.36, .94, .18], smooth(.5, 2.4, t)), fov: (p, t) => mix(27, 41, smooth(.5, 2.5, t)), aperture: (p, t) => mix(.0025, .006, smooth(.5, 2.5, t)), near: .03, shake: .15,
		enter: async w => {
			await w.night(1); clear(w); sharp(w, 4096);
			const end = new THREE.Mesh(new THREE.CircleGeometry(.00318, 24), new THREE.MeshStandardMaterial({ color: 0x0b0a0a, roughness: .5, side: THREE.DoubleSide })); end.position.set(.235, .010, .0799); end.rotation.y = -.24; w.phone.group.add(end); w.props.push(end);
		}, tick: (t, w) => { sharp(w, t < 1.4 ? 4096 : 1024); w.phone.ring(t - .1); },
		cast: { meera: t => ({ at: [.24, 0, -.42], turn: .1, lean: [.12, 0, 0], look: [.36, .95, .16], face: { fear: .42, open: -.24 }, handR: { at: between([.10, .98, -.10], [.30, 1.04, .08], smooth(2.2, 3.5, t)), palm: [0, -1, .1], dir: [.35, -.12, .9], curl: .28 } }) } }),
	// 3 I picked it up.
	watch({ eye: [[.16, 1.36, .74], [.12, 1.40, .62]], target: (p, t) => between([.24, 1.12, -.20], [.17, 1.32, -.36], smooth(.1, 1.0, t)), fov: 38, enter: async (w, a) => { await w.night(1); clear(w); holdReceiver(a.meera, w); },
		cast: { meera: t => ({ at: DESK, turn: TURN, lean: [.16 * (1 - smooth(.1, 1, t)), 0, 0], look: between([.4, 1.0, .1], [1.5, 1.30, .6], smooth(.2, .9, t)), face: { fear: .42, open: -.24 }, handR: lift(DESK, TURN, REST, smooth(.05, 1.05, t)) }) } }),
	// 4 First, only water. Then a woman's voice.
	watch({ fov: (p, t) => (face4(t) ? 29 : 34), aperture: .004,
		eye: (p, t) => (face4(t) ? between([.44, 1.43, .30], [.40, 1.42, .23], (t - 5.4) / 4.8) : between([-.06, 1.45, .26], [-.03, 1.445, .20], smooth(0, 6.4, t))), target: (p, t) => (face4(t) ? [.165, 1.355, -.33] : between([.12, 1.36, -.32], [.11, 1.345, -.31], smooth(0, 6.4, t))), enter: async (w, a) => {
			await w.night(1); clear(w); const h = holdReceiver(a.meera, w); soft(w, [-.25, 1.75, .55], .40, [.66, .80, 1]); a.meera.update(4, 0); a.meera.group.updateMatrixWorld(true); h.updateWorldMatrix(true, true);
			const view = { eye: between([-.06, 1.45, .26], [-.03, 1.445, .20], .15), target: between([.12, 1.36, -.32], [.11, 1.345, -.31], .15), fov: 34 };
			drops = [[0, 1], [.022, .8], [-.018, .9]].map(([dx, s]) => runningWater(a.meera, h.parent, view, [[.255 + dx, .30], [.215 + dx, .38], [.185 + dx, .465], [.165 + dx, .53], [.185 + dx, .60], [.245 + dx, .665], [.32 + dx, .715]], [h], .0040 * s));
		},
		tick: t => { const run = (t, a, b) => (t < a ? 0 : .04 * smooth(a, a + .5, t) + .96 * smooth(a + .4, b, t) ** 1.3); drops[0].set(run(t, 1.0, 4.6)); drops[1].set(run(t, 4.4, 7.0)); drops[2].set(run(t, 7.4, 10.0)); },
		cast: { meera: t => ({ at: DESK, turn: TURN, ...low(DESK, TURN), look: between([1.5, 1.30, .7], [1.4, 1.18, .9], smooth(5.0, 6.2, t)), face: { fear: .30 + .12 * smooth(5.6, 6.4, t), open: -.17 - .07 * smooth(5.6, 6.4, t) } }) } }),
	// 5 Hello? Is that the dam? Has my little girl come home?
	{ set: 'street', eye: (p, t, w) => between([1.5, w.BED + 2.7, -8], [2.3, w.BED + 2.15, .1], p), target: (p, t, w) => between([-1.2, w.BED + 1.7, 11], [-2.7, w.BED + 1.5, 10.5], p), fov: 46, exposure: 2.0, enter: w => w.street.setLit([1], [1]) },
	// 6 Wrong number, I whispered.
	watch({ eye: [[.36, 1.34, .16], [.35, 1.34, .12]], target: [.150, 1.365, -.32], fov: 34, aperture: .004, enter: async (w, a) => { await w.night(1); clear(w); holdReceiver(a.meera, w); },
		cast: { meera: t => ({ at: DESK, turn: TURN, ...atEar(DESK, TURN), look: [1.5, 1.24, .8], face: { fear: .42, open: -.24 + .36 * (talk(t, .12, .42) + talk(t, .5, 1.25)) } }) } }),
	// 7 Sorry. I will try again tomorrow.
	watch({ eye: [.36, 1.40, .37], target: [.46, .80, -.05], fov: 42, aperture: .005, focus: V(.49, .78, -.07), enter: async (w, a) => { await w.night(1); clear(w); holdReceiver(a.meera, w); ring = wetRing(); ring.position.set(.489, w.desk + .0012, -.073); w.root.add(ring); w.props.push(ring); },
		tick: t => { ring.visible = t > .85; },
		cast: { meera: t => { const down = smooth(.0, .85, t), away = smooth(2.1, 2.9, t), rest = between([.40, .812, -.07], [.10, 1.0, -.02], away); rest[1] += .22 * (1 - down) + .10 * Math.sin(away * Math.PI); return { at: [.50, 0, -.46], crouch: .24, turn: -.05, lean: [.34, 0, 0], look: [.4, .8, .1], face: { fear: .4, open: -.23 }, handR: { ...lift([.50, 0, -.46], -.05, rest, .22 * (1 - down)), elbow: [-1, .4, -.2] } }; } } }),
	// 8 At sunrise, I walked down to the ten new houses.
	shore({ eye: move(1, [-5.4, 10.6, 3.4], [-4.6, 10.6, 3.8]), target: move(1, [5, 2.6, .8], [6, 2.6, .7]), fov: 50, exposure: 1.15, shadow: 34, enter: (w, a) => { go = stroll([w.front(1, -1.2, 5.6), w.front(1, 3, 5.2), w.front(2, -2, 5.2)].map(p => [p.x, p.z]), { ground: w.stand, from: -2, speed: 1.0 }); },
		cast: { meera: t => go(t) } }),
	// 9 An old woman, Savitri Aaji, gave me tea.
	shore({ sky: 'early', eye: move(2, [-.62, 5.95, 1.76], [-.48, 5.80, 1.72]), target: move(2, [.62, 3.9, .97], [.62, 3.85, .99]), fov: 47, exposure: 1.35, shadow: 7, enter: (w, a) => { combed(a.meera); glass = a.aaji.hold('R', steelGlass(), { at: [0, 0, .036] }); bare(glass); soft(w, F(w, 2, -.6, 5.2, 1.7), 1.4); },
		cast: {
			meera: (t, w) => { const p = F(w, 2, .34, 4.82); return { at: p, turn: faces(w, 2, .38, -1), look: F(w, 2, .80, 3.62, 1.30), handR: { at: between(F(w, 2, .60, 4.55, .85), F(w, 2, .62, 4.33, 1.00), smooth(.5, 2.2, t)), palm: way(w, 2, -1, 0), dir: way(w, 2, .1, -1), curl: .4 } }; },
			aaji: (t, w) => { const k = smooth(.0, 1.3, t); return { at: F(w, 2, .80, 3.62), turn: faces(w, 2, -.30, 1), look: F(w, 2, .34, 4.82, 1.42), face: { smile: .55 }, lean: [.12 * k, 0, 0], handR: { at: between(F(w, 2, .58, 3.90, .92), F(w, 2, .52, 4.10, 1.04), k), dir: way(w, 2, -.15, 1), palm: way(w, 2, 1, .15), curl: .62 } }; } } }),
	// 10 A small boy, Chotu, showed me his marbles.
	shore({ sky: 'early', eye: move(3, [-.46, 5.85, .46], [-.38, 5.70, .46]), target: (p, t, w) => between(F(w, 3, .06, 4.78, .10), F(w, 3, .22, 4.48, .29), smooth(2.35, 3.5, t)), focus: (p, t, w) => between(F(w, 3, .06, 4.95, .02), F(w, 3, .33, 4.22, .60), smooth(2.4, 3.3, t)), fov: 40, aperture: .005, shadow: 4.5, exposure: 1.4,
		enter: w => { soft(w, F(w, 3, -.9, 5.6, .9), .8); ground = floorOf(w); balls = Array.from({ length: 6 }, (_, i) => { const m = marble(i); m.scale.setScalar(1.35); w.stage.add(m); w.props.push(m); return m; }); },
		tick: (t, w) => { const T = [[.30, 4.55, -.05, 5.12, -.6, 1.7], [.28, 4.6, .16, 5.02, -.9, 1.3], [.05, 4.98, .05, 4.98, 0, 1], [.13, 4.86, .13, 4.86, 0, 1], [-.10, 4.90, -.16, 4.96, .62, 1.6], [.24, 5.00, .24, 5.00, 0, 1]];
			T.forEach(([x0, z0, x1, z1, a, b], i) => { const k = 1 - (1 - Math.min(1, Math.max(0, (t - a) / (b - a)))) ** 2, p = w.front(3, mix(x0, x1, k), mix(z0, z1, k)), d = k * Math.hypot(x1 - x0, z1 - z0); balls[i].position.set(p.x, ground(p.x, p.z) + .0105, p.z); balls[i].rotation.set(d / .0115, i, i * 2); }); },
		cast: {
			chotu: (t, w) => { const p = F(w, 3, .36, 4.10), q = smooth(2.0, 3.0, t); return { ...squat(p, faces(w, 3, -.25, 1), 1, 1.22), lean: [mix(1.1, .75, q), 0, 0], look: between(F(w, 3, 0, 5.0, .05), F(w, 3, .2, 6.6, 1.25), q), face: { smile: .35 + .5 * q }, handR: { at: between(F(w, 3, .24, 4.42, .06), F(w, 3, .24, 4.40, .12), q), palm: [0, -1, 0], dir: V(...F(w, 3, -.3, 1)).sub(V(...F(w, 3, 0, 0))).setY(0).normalize().toArray(), curl: .45 } }; },
			meera: (t, w) => ({ at: sunward(w, 3, -.36, 4.80, 2.35), turn: faces(w, 3, -.8, -.5), look: F(w, 3, .2, 4.6, .4) }) } }),
	// 11 But they all looked at me a little too long.
	shore({ sky: 'early', eye: at(5, -1, 9, 1.7), target: (p, t, w) => between(F(w, 5, -.7, 2.2, 1.55), F(w, 6, .75, 2.4, 1.5), smooth(.4, 3.3, t)), focus: (p, t) => mix(6.9, 17, smooth(.4, 3.0, t)), fov: (p, t) => mix(33, 23, smooth(.4, 3.4, t)), shadow: 24, exposure: (p, t) => mix(1.25, 1.75, smooth(.6, 2.6, t)),
		enter: w => { for (const n of [5, 6, 7, 8, 9]) w.houses[n - 1].leaf.rotation.y = 1.25; w.mist = 1; }, tick: (t, w) => { const k = smooth(.6, 2.6, t); w.dome.now = { ...SKIES.early, power: mix(4.2, .4, k), light: between(SKIES.early.light, [.86, .88, 1], k), fill: [...SKIES.early.fill.slice(0, 2), mix(.95, 1.0, k)] }; w.dome.sun.color.setRGB(...w.dome.now.light); },
		cast: Object.fromEntries([['aai2', 5, -.95, 1.95, 'aai', .38], ['baba2', 6, -.95, 1.95, 'baba', .38], ['aaji2', 6, 2.15, 3.3, 'aaji'], ['baba3', 6, 4.3, 1.2, 'baba']].map(([k, n, x, z, rig, up]) => [k, { rig, as: k, do: (t, w) => ({ at: up ? on(w, n, x, up, z) : F(w, n, x, z), turn: faces(w, n, k === 'aai2' ? .1 : -.55, 1), look: F(w, 5, -1, 9, 1.7), face: { smile: .12 } }) }])) }),
	// 12 How tall you have become, said Aaji.
	shore({ sky: 'veiled', eye: move(2, [.05, 4.86, 1.42], [.10, 4.76, 1.41]), target: at(2, .60, 4.02, 1.33), fov: 30, aperture: .006, shadow: 5, exposure: 1.45, enter: w => soft(w, F(w, 2, 1.3, 4.9, 1.65), 1.8, [1, .86, .72]),
		cast: { aaji: (t, w) => ({ at: F(w, 2, .62, 3.98), turn: faces(w, 2, -.25, 1), look: F(w, 2, -.45, 5.3, 1.50), face: { smile: .45, sad: .35, open: talk(t, .15, 2.07) * .8 }, head: [0, 0, .06] }) } }),
	// 13 I had never met her before.
	shore({ sky: 'veiled', eye: move(2, [.80, 4.34, 1.42], [.76, 4.42, 1.42]), target: at(2, .04, 5.04, 1.37), fov: 30, aperture: .006, shadow: 5, exposure: 1.4, enter: w => soft(w, F(w, 2, .1, 4.1, 1.7), 1.2),
		cast: { meera: (t, w) => { const k = smooth(.3, 1.7, t); return { at: F(w, 2, .0, 5.05), turn: faces(w, 2, .45, -1), look: between(F(w, 2, .95, 3.9, 1.33), F(w, 2, 1.1, 3.9, 1.25), k), face: { smile: .55 * (1 - k), fear: .4 * k, open: -.23 * k } }; } } }),
	// 14 House number one was dark. The door was open. The floor was wet.
	house({ eye: (p, t) => between([-1.02, 1.40, 4.1], [-.96, 1.22, 1.35], smooth(-.12, 1, p)), target: (p, t) => between([-.86, 1.02, 0], [.34, .46, -.25], smooth(.1, .95, p)), fov: 52, exposure: .85 }),
	// 15 Dinner was on the plate, still warm.
	house({ eye: [.36, 1.03, .16], target: [.585, .73, -.30], fov: 36, aperture: .004, exposure: .9 }),
	// 16 That is Joshi, the postmaster, said Chotu. He went home last night.
	house({ sky: 2.4, eye: [[-.36, .40, -1.35], [-.42, .42, -1.10]], target: [[-.86, .80, 1.6], [-.90, .82, 1.6]], fov: 42, exposure: .9, enter: (w, a) => { a.chotu.shadow(false); const b = schoolBag(); b.scale.setScalar(.92); w.daylight(.5, .001); w.fill.intensity = .05; w.room.dim = .22; bare(a.chotu.attach('spine02', b, { at: [-.13, .20, -.02], rot: [0, -Math.PI / 2, 0] })); },
		cast: { chotu: t => ({ at: [-.95, 0, 1.52], turn: Math.PI - .20 + .10 * smooth(3.4, 4.6, t), look: between([-.4, .7, -1], [-2.4, .8, 3.6], smooth(3.6, 4.6, t) - smooth(5.4, 6.4, t)), head: [0, 0, .05 * Math.sin(t * .9)], face: { open: talk(t, .15, 5.4) } }) } }),
	// 17 The boy pointed at the lake.
	shore({ sky: 'grey', eye: move(1, [-1.10, 4.72, 1.24], [-1.04, 4.78, 1.22]), target: at(1, .22, 5.62, .84), focus: (p, t, w) => mix(1.28, 9, smooth(1.5, 2.4, t)), fov: 38, aperture: .008, shadow: 6, exposure: 2.3,
		cast: { chotu: (t, w, a) => { const p = F(w, 1, -.02, 5.0), turn = faces(w, 1, .10, 1), k = smooth(-.3, .7, t), far = V(...F(w, 1, .15, 9.0, .55)), hand = between(F(w, 1, .0, 5.35, .75), F(w, 1, -.03, 5.52, 1.00), k), d = far.sub(V(...hand)).normalize(), own = d.clone().applyAxisAngle(V(0, 1, 0), -turn).toArray();
			return { at: p, turn, look: F(w, 1, .4, 12, .7), pose: { 'finger2-1.R': own, 'finger2-2.R': own, 'finger2-3.R': own }, handR: { at: hand, dir: d.toArray(), palm: [0, -1, 0], curl: 1.1 } }; } } }),
	// 18 I walked fast, past every door, to the last house.
	shore({ sky: 'grey', fov: (p, t) => (t < 1.375 ? 40 : t < 3.375 ? 46 : 44), shake: .8, shadow: 9, aperture: .005, exposure: (p, t) => (cut18(t).k === 'door' ? 2.3 : 1.8),
		eye: (p, t, w) => { const c = cut18(t); if (c.k === 'side') return go(t).at.map((v, i) => v + F(w, 2, .55, 7.1, 1.36)[i] - F(w, 2, 0, 5.0)[i]); if (c.k === 'door') return F(w, c.n, -1.05 + .42 * c.p, 4.7, 1.55); const m = go(t).at; return m.map((v, i) => v + F(w, 9, -1.9, 5.75, 1.62)[i] - F(w, 9, 0, 5.0)[i]); },
		target: (p, t, w) => { const c = cut18(t); if (c.k === 'side') return go(t).at.map((v, i) => v + (i === 1 ? 1.18 : 0)); if (c.k === 'door') return F(w, c.n, -.72 + .42 * c.p, 2.0, 1.62); return F(w, 10, -.8, 3.2, 1.25); },
		enter: (w, who) => { combed(who.meera); const a = [w.front(2, -1, 5), w.front(3, -1, 5)], b = [w.front(9, -1.2, 5), w.front(10, -.6, 5)], A = stroll(a.map(p => [p.x, p.z]), { ground: w.stand, from: -2, speed: 1.75 }), B = stroll(b.map(p => [p.x, p.z]), { ground: w.stand, from: 1.2, speed: 1.75 }); go = t => (t < 1.375 ? A(t) : B(t)); },
		cast: { meera: (t, w) => { const c = cut18(t), g = go(t); return { ...g, hidden: c.k === 'door', lean: [.10, 0, 0], look: F(w, t < 1.375 ? 4 : 10, -.8, 3, 1.35), face: { fear: .45, open: -.20 } }; } } }),
	// 19 Number ten. Locked. But its bulb was burning, and somebody had washed the step.
	shore({ sky: 'grey', eye: move(10, [.40, 6.3, 1.45], [-.55, 4.25, 1.40]), fov: 42, shadow: 7, aperture: .005, exposure: 1.1,
		target: (p, t, w) => between(between(on(w, 10, -.85, 1.40, 2.0), on(w, 10, -.80, 2.15, 2.1), smooth(2.3, 3.6, t)), on(w, 10, -.90, .35, 2.7), smooth(4.7, 6.2, t)), enter: w => { w.broom.visible = false; w.bulbs = 1; w.refresh(); w.mist = 1.2; dress10(w); } }),
	// 20 Who lives here, I asked.
	shore({ sky: 'grey', eye: (p, t, w) => between(on(w, 10, -.42, 1.70, 2.55), on(w, 10, -.46, 1.70, 2.48), p), target: at(10, -.30, 5.0, 1.12), focus: (p, t, w) => between(F(w, 10, -.62, 4.15, 1.4), F(w, 10, .22, 5.6, 1.3), smooth(1.0, 1.9, t)), fov: 42, aperture: .007, shadow: 7, exposure: 2.1, enter: (w, a) => { w.mist = .8; broomOf(w, a.aaji); },
		cast: { meera: (t, w) => ({ at: F(w, 10, -.62, 4.15), turn: faces(w, 10, .15, -1), look: between(on(w, 10, -.80, 1.50, 2.0), F(w, 10, 1.2, 4.6, 1.3), smooth(.9, 2.0, t)), face: { fear: .25 } }), aaji: (t, w) => sweeper(w, F(w, 10, .24, 5.65), faces(w, 10, -.45, -1), F(w, 10, -.62, 4.15, 1.42), { smile: .30 }) } }),
	// 21 Nobody yet, said Aaji, and she smiled at me.
	shore({ sky: 'grey', eye: move(10, [-.28, 4.92, 1.42], [-.22, 5.00, 1.415], k => k), target: at(10, .12, 5.75, 1.33), fov: 30, aperture: .006, shadow: 5, exposure: 1.75, enter: (w, a) => { broomOf(w, a.aaji); soft(w, F(w, 10, .75, 4.95, 1.75), 1.5, [.95, .96, 1]); },
		cast: { aaji: (t, w) => sweeper(w, F(w, 10, .12, 5.75), faces(w, 10, -.35, -1), F(w, 10, -.60, 4.55, 1.42), { smile: mix(.12, .95, smooth(1.4, 2.6, t)), open: talk(t, .15, 1.27) * .8, blink: 0 }) } }),
	// 22 We are keeping it ready for her.
	shore({ sky: 'weak', eye: (p, t, w) => between(on(w, 10, -.80, 2.20, 3.0), on(w, 10, -.80, 2.42, 2.25), p), target: at(10, -.70, 5.2, .62), ease: 'line', fov: 50, shadow: 9, aperture: .003, exposure: 2.3, enter: (w, a) => { w.bulbs = .12; w.refresh(); w.mist = .8; broomOf(w, a.aaji); },
		cast: { meera: (t, w) => ({ at: F(w, 10, -.85, 5.15), turn: faces(w, 10, 0, -1), look: on(w, 10, -.95, 1.5, 2.0), face: { fear: .5, open: -.28 } }), aaji: (t, w) => sweeper(w, F(w, 10, .15, 6.3), faces(w, 10, -.3, -1), heads22(w, t), { smile: .5 }),
			...Object.fromEntries([['chotu', -1.60, 6.05, 'chotu'], ['aai2', -.38, 6.75, 'aai'], ['baba2', -1.28, 6.75, 'baba'], ['aai3', .62, 6.75, 'aai']].map(([k, x, z, rig]) => [k, { rig, as: k, do: (t, w) => ({ at: F(w, 10, x, z), turn: faces(w, 10, -.3 * x - .3, -1), look: heads22(w, t), face: { smile: .3 } }) }])) } }),
];

/** A direction on the shore: x along house n, z out of it. */
function way(w, n, x, z) { const a = w.houses[n - 1].local(V(x, 0, z)), b = w.houses[n - 1].local(V(0, 0, 0)); return a.sub(b).normalize().toArray(); }
/** Where somebody stands so that the head of their shadow, s metres long, falls on (x, z) in front of house n. */
function sunward(w, n, x, z, s) { const p = w.front(n, x, z), d = V(...w.dome.now.to).setY(0).normalize(); return w.stand(p.x + d.x * s, p.z + d.z * s).toArray(); }
/** What the people of the shore carry has no shadow either. */
function bare(o) { o.traverse(m => { m.castShadow = false; }); return o; }
/** Shot 4 goes round to her eyes when the voice begins. */
function face4(t) { return Math.floor(t * 24 + .01) >= 129; }
/** Shot 18 is three things: Meera from the side, six doors one after another, and the last house ahead of her. Whole frames, so that no cut falls inside one. */
function cut18(t) { const f = Math.floor(t * 24 + .01); if (f < 33) return { k: 'side' }; if (f < 81) { const i = Math.floor((f - 33) / 8); return { k: 'door', n: [3, 5, 6, 7, 8, 9][i], p: (t * 24 - 33 - i * 8) / 8 }; } return { k: 'end' }; }
/** They all look at Meera, and at the end at the door. */
function heads22(w, t) { return between(F(w, 10, -.85, 5.15, 1.40), on(w, 10, -.95, 2.45, 2.1), smooth(1.9, 2.7, t)); }
/** Lock and wet step of house ten. */
function dress10(w) {
	const g = w.houses[9].group, put = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); w.props.push(o); return o; }, iron = plain(0x2a2521, .6, .5);
	const bar = new THREE.Mesh(new THREE.BoxGeometry(.30, .035, .008), iron); bar.castShadow = true; put(bar, -.58, 1.44, 1.985); const l = put(padlock(), -.60, 1.425, 2.0); l.scale.setScalar(1.5);
	wet = [put(washed(1.46, .82, 3), -.95, .192, 2.50), put(washed(1.86, .42, 5), -.95, .032, 3.17)];
}
/** A broom for Aaji, the same as the one that leans at house ten. */
function broomOf(w, a) { w.broom.visible = false; const b = w.broom.clone(); b.visible = true; bare(b); a.hold('R', b, { at: [.005, -.24, .030] }); }
function sweeper(w, p, turn, look, face) { const d = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn); return { at: p, turn, look, face, lean: [.08, 0, 0], handR: { at: V(...p).add(d(-.17, .88, .24)).toArray(), dir: d(.55, -.10, .8).toArray(), palm: d(.9, -.1, -.4).toArray(), curl: 1.05 } }; }
