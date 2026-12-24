import * as THREE from 'three';
import { WRITING, notebook, pencil, torch, torchLight } from '../props.js';
import { footprints } from '../inside.js';
import { Room } from '../room.js';
import { combed, holdTorch, own, sit, squat, stroll, torchHand } from '../moves.js';
import { mix, smooth } from '../util.js';
import { barefoot, between, clock, drop, filament, hanging, lay, tie } from './06-things.js';

// Part 6, Number Six. One shot for every line of plan/06.json.
const lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), home = o => ({ set: 'house', opt: { kind: 'six', time: 'night' }, ...o }), dusk = o => home({ opt: { kind: 'six', time: 'dusk' }, ...o });
const mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), LEFT = -Math.PI / 2;
/** A mouth that talks between a and b seconds. */
const talk = (t, a, b) => t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1));
/** The shutters of this house open into the room. k = 1 is open. */
const shutters = (w, k) => w.shutter.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * 1.95 * k; });
/** Where a hand pushes shutter i (0 the left one of the picture's back, at small x). */
const push = (i, k, y) => { const s = i ? 1 : -1, a = (i ? -1 : 1) * 1.95 * k, x = -s * .40, z = -.05; return [1.075 + s * .525 + x * Math.cos(a) + z * Math.sin(a), y, 1.78 - x * Math.sin(a) + z * Math.cos(a)]; };

/** Meera on the edge of the bed, Chotu at her right side, so that she sits between him and the door. */
const M = [1.60, 0, -.44], C = [1.60, 0, -.80], BED = .52;
const meera = (t, o = {}) => ({ ...sit(M, LEFT, BED, { knees: .42, apart: .09 }), ...o });
const chotu = (t, o = {}) => { const p = own(C, LEFT); return { ...sit(C, LEFT, BED), feet: [p(.08, .17, .36).toArray(), p(-.07, .17, .36 + .03 * Math.sin(t * 2.1)).toArray()], ...o }; };
const C2 = [1.52, 1.08, -.80], m = own(M, LEFT), c = own(C, LEFT), way = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), LEFT).toArray();
/** How far he leans on her arm: 1 sleeps. */
const asleep = k => ({ lean: [.10 * k, 0, -.62 * k], head: [.12 * k, 0, -.42 * k], face: { blink: k, smile: .12 } });

/** How much of the green under the lake can be seen: at the last moment it is only black. */
const deep = (w, k) => { w.deepLight ??= [w.street.fill.intensity, w.street.moon.intensity]; w.waterLight.set(.0035, .0105, .0095).multiplyScalar(k); w.street.fill.intensity = w.deepLight[0] * k; w.street.moon.intensity = w.deepLight[1] * k; };
/** Shot 5 cuts from the bolt to the shutters here, between two frames. */
const CUT = 1.475;
/** Shot 15 looks at the door between these two times, also between two frames. */
const IN = 1.725, OUT = 2.975;
/** The door of the house, seen from the shore. */
const DOOR = -.92;
let L, T, A, B, R, H, go, book, dial, wetPrints;
/** Nothing that he wears throws a shadow either. */
const light = () => { A.traverse(o => { o.castShadow = false; }); R.castShadow = false; };
/** The ribbon: his left wrist (a bow) to her right wrist (a knot). */
const tied = (w, a, o = {}) => { A = a.chotu.hold('L', tie({ bow: true, x: -.052, ry: .0225, rz: .0175 })); B = a.meera.hold('R', tie({ bow: false, x: -.034, ry: .026, rz: .0150 })); R = between(w, { sag: .10, ...o }); light(); };
/** A night without sleep: the whites of her eyes go red. */
const tired = (who, k) => who?.group.traverse(o => { if (o.name === 'eyes') o.material.color.setRGB(1, 1 - .50 * k, 1 - .54 * k); });
/** The size of the bulb's shadow map: larger where a shadow falls close to the lens. */
const sharp = (bulb, n) => { const s = bulb.light.shadow; if (s.mapSize.x === n) return; s.mapSize.set(n, n); s.map?.dispose(); s.map = null; };
/** His marbles are still in his pocket. */
const pocket = w => w.marbles.forEach(b => { b.visible = false; });
/** Every shot in the house: the bulb where it hangs, no shadow from the boy, the clock on the wall. */
const house = (w, a, k = 1, tiredness = 0) => {
	filament(w, false); barefoot(w.prints); tired(a.meera, tiredness);
	const bulb = w.lamps.find(l => l.power === 7); bulb.home.copy(w.bulbAt); w.bulb(k); if (!k) w.room.dim = .04;
	// the light that comes back from the walls is worked out again for every shot, always from the same bulb, so that every part of a shot looks the same whoever renders it
	w.baked = null; w.room.bake = n => { w.bulb(k); if (!k) w.room.dim = .04; Room.prototype.bake.call(w.room, n); }; w.clock.visible = false; a.chotu?.shadow(false);
	if (!w.oldClock) { let wood; w.bag.parent.traverse(o => { if (!wood && o.isMesh && o.material.userData?.metres === 1.1) wood = o.material; }); w.oldClock = clock(wood); w.oldClock.position.set(-2.195, 1.55, -.55); w.oldClock.rotation.y = Math.PI / 2; w.root.add(w.oldClock); }
	w.mist = 3; w.daylight(.001, 1); sharp(bulb, 1024); w.oldClock.set(11); w.marbles.forEach((b, i) => { b.visible = true; b.position.x = -.144 + i * .048; }); return bulb;
};

export default [
	// 1 Five lights are burning under the lake. Tonight is the sixth.
	lake({ eye: [[7.5, 18, 2], [5.5, 14.5, -6]], target: [[-.8, 3.0, -42], [-.8, 1.6, -44]], fov: 54, shadow: 70, exposure: 1.5, enter: w => { w.night(5, 5); deep(w, 1); } }),
	// 2 And number six on the list is Chotu. He is eight years old.
	{ set: 'watch', eye: [[-.016, 1.06, -.20], [-.010, .975, -.115]], target: [[-.018, .788, .014], [-.012, .788, .004]], fov: 38, aperture: .0022, near: .05, ease: 'out',
		enter: async w => { await w.night(5); if (!book) { book = notebook(WRITING.zeros, WRITING.rubbed); book.right.paint(1); } book.position.set(.05, w.desk, .02); book.rotation.y = Math.PI; w.root.add(book); w.props.push(book); w.log.visible = true; }, tick: (t, w) => w.lantern(.9 + .1 * Math.sin(t * 3.1)) },
	// 3 Not him. I would not let the lake take him.
	lake({ opt: { sky: 'dusk' }, eye: (p, t) => { const s = go(t), f = own(s.at, s.turn); return f(-.75, 1.42, 2.15 - .25 * p).toArray(); }, target: (p, t) => { const s = go(t); return own(s.at, s.turn)(-.05, 1.20, 0).toArray(); }, fov: 36, shake: 1.1, exposure: 1.75,
		enter: (w, a) => { w.night(5, 5); deep(w, .10); go = stroll([w.front(5, -2.5, 5.2), w.front(5, 3.2, 5.0), w.front(6, -.5, 4.4), w.front(6, .8, 3.2)].map(p => [p.x, p.z]), { speed: 1.9, ground: w.stand, from: -2 }); T = holdTorch(a.meera, torch()); L = torchLight(w, { power: 14, cone: .28, beam: 1.2 }); },
		tick: (t, w) => { const s = go(t); L.follow(T, own(s.at, s.turn)(.3 * Math.sin(t * 5), .1, 4.5)); },
		cast: { meera: t => { const s = go(t), f = own(s.at, s.turn); return { ...s, ...torchHand(s.at, s.turn, f(.3 * Math.sin(t * 5), .1, 4.5)), look: f(-.1, 1.30, 6).toArray(), face: { fear: .35, sad: .2 } }; } } }),
	// 4 I went to his house before dark.
	// the bag is still for a second, long enough to read the year, and then the room opens around it
	dusk({ eye: (p, t) => mid([-.79, 1.24, -.70 + .03 * t], [-2.05, 1.55, 1.66], smooth(.95, 2.05, t)), target: (p, t) => mid([-.71, 1.18, -1.67], [.34, .98, -1.15], smooth(.95, 2.05, t)), fov: (p, t) => mix(42, 69, smooth(.95, 2.05, t)), exposure: 1.15, enter: (w, a) => { house(w, a); pocket(w); shutters(w, 1); w.door(.35); w.mist = 1; }, tick: (t, w, p, a) => { a.chotu.far = 1; },
		cast: { chotu: t => chotu(t, { look: [-1.0, 1.4, 1.5], face: { smile: .5 }, handL: { at: c(.17, .56, .10).toArray(), palm: [0, -1, 0], dir: way(.1, -.1, 1), curl: .25 }, handR: { at: c(-.17, .56, .10).toArray(), palm: [0, -1, 0], dir: way(-.1, -.1, 1), curl: .25 } }) } }),
	// 5 I bolted the door. I closed the window.
	dusk({ eye: (p, t) => t < CUT ? [-.70, 1.42, 1.12 + .03 * t] : mid([-.05, 1.52, .42], [.02, 1.52, .50], (t - CUT) / 1.5), target: (p, t) => t < CUT ? [-1.15, 1.18, 1.75] : [.98, 1.40, 1.50], fov: (p, t) => t < CUT ? 38 : 48, exposure: (p, t) => t < CUT ? 3.4 : 1.2, enter: (w, a) => { sharp(house(w, a), 2048); combed(a.meera); w.out?.scale.set(2.6, 1.3, 1); },
		tick: (t, w) => { w.bolt(smooth(.30, .62, t)); const k = 1 - smooth(1.62, 2.75, t); shutters(w, k); w.daylight(.001, .001 + .999 * smooth(0, .8, k)); },
		cast: { meera: t => { if (t < CUT) { const x = -1.09 - .09 * smooth(.30, .62, t); return { at: [-.98, 0, 1.18], turn: .05, look: [-1.15, 1.2, 1.75], handR: { at: [x - .005, 1.185, 1.672], palm: [-.35, .1, .9], dir: [-.55, .55, .45], curl: .75, elbow: [-.4, -1, -.3] } }; }
			const k = 1 - smooth(1.62, 2.75, t); return { at: [1.07, 0, mix(1.02, 1.22, 1 - k)], turn: 0, look: [1.07, 1.45, 3], lean: [.10, 0, 0], face: { fear: .3 }, handL: { at: push(1, k, 1.42), palm: [0, 0, 1], dir: [0, 1, .15], curl: .15 }, handR: { at: push(0, k, 1.42), palm: [0, 0, 1], dir: [0, 1, .15], curl: .15 } }; } } }),
	// 6 I tied one end of a red ribbon to his wrist, and the other end to mine.
	home({ eye: [[1.02, 1.08, -.72], [1.06, 1.02, -.60]], target: (p, t) => mid([1.33, .665, -.72], [1.33, .665, -.60], smooth(2.2, 3.6, t)), fov: 36, aperture: .004, exposure: 1.2, enter: (w, a) => { house(w, a); pocket(w); tied(w, a, { sag: .045 }); },
		tick: (t, w) => { R.follow(A, B, t); const k = .55 + .45 * smooth(.4, 1.6, t); A.loops.forEach(h => h.scale.set(1, k, .7 + .3 * k)); },
		cast: { chotu: t => chotu(t, { look: [1.3, .65, -.6], face: { smile: .4 }, handL: { at: c(.10, .665, .27).toArray(), palm: [0, -1, 0], dir: way(.25, -.05, 1), curl: .22 } }),
			meera: t => meera(t, { lean: [.22, 0, 0], look: [1.3, .65, -.65], handR: { at: m(-.10, .675, .27).toArray(), palm: [0, -1, 0], dir: way(.15, -.05, 1), curl: .22 }, handL: { at: mid(m(-.03, .70, .22).toArray(), m(.04, .76, .22).toArray(), smooth(2.8, 4.2, t)), palm: way(-1, -.4, 0), dir: way(-.75, -.45, .5), curl: .7 } }) } }),
	// 7 He thought it was a game. He put his marbles in a line on the floor, and asked me for a story.
	home({ eye: [[.16, .10, 1.46], [.07, .15, 1.26]], target: [[-.04, .32, .10], [-.03, .35, .05]], focus: (p, t) => mix(1.05, 1.42, smooth(2.6, 3.6, t)), fov: 44, aperture: .006, exposure: 1.2, enter: (w, a) => { const b = house(w, a); b.home.set(1.25, 1.15, .30); A = a.chotu.hold('L', tie({ bow: true, x: -.052, ry: .0225, rz: .0175 })); R = between(w, { sag: .10 }); light(); },
		tick: (t, w) => { w.marbles.forEach((b, i) => { const k = smooth(.2, 2.6, t); b.position.x = -.144 + i * .048 + (i === 6 ? .12 * (1 - k) : 0); b.rotation.z = i === 6 ? 8 * k : 0; }); R.follow(A, new THREE.Vector3(1.2, .55, -.1), t, 0); },
		cast: { chotu: t => { const k = smooth(.2, 2.6, t); return { ...squat([.02, 0, -.10], 0, 1, 1.2), look: mid([.15, 0, .42], [.75, .95, .6], smooth(3.0, 3.8, t)), face: { smile: mix(.25, .9, smooth(3.0, 3.9, t)), open: talk(t, 4.4, 5.1) }, handL: { at: mid([.155 + .12 * (1 - k), .055, .36], [.25, .24, .22], smooth(2.7, 3.6, t)), palm: [0, -1, .1], dir: [.05, -.35, 1], curl: .5 }, handR: { at: [-.20, .22, .20], palm: [0, -1, 0], dir: [.2, -.4, 1], curl: .4 } }; } } }),
	// 8 I told him about a girl who was afraid of water. He laughed.
	home({ eye: [[.12, .78, 1.72], [.09, .76, 1.60]], target: [.02, .50, -.50], fov: 53, exposure: 1.2, enter: (w, a) => { const b = house(w, a); b.home.set(-1.25, .90, 1.0); tied(w, a, { sag: .16 }); }, tick: (t, w) => R.follow(A, B, t, 0),
		cast: { meera: t => { const at = [-.42, 0, -.50], f = own(at, .75), q = Math.sin(t * 2.6); return { at, turn: .75, hips: f(0, .11, 0).toArray(), feet: [f(.12, 0, .46).toArray(), f(-.10, 0, .42).toArray()], knees: [.2, 1, .5], look: [.4, .62, -.30], face: { smile: .35 }, handL: { at: f(.27, .035, -.06).toArray(), palm: [0, -1, 0], dir: [.8, 0, -.3], curl: .1, elbow: [.6, 0, -1] }, handR: { at: f(-.16 + .07 * q, .51 + .05 * Math.sin(t * 2.6 + 1), .34).toArray(), palm: [0, -1, 0], dir: [.8, .1, .6], curl: .2 } }; },
			chotu: t => { const at = [.46, 0, -.42], f = own(at, -.85), l = smooth(3.0, 3.5, t); return { at, turn: -.85, hips: f(0, .09, 0).toArray(), feet: [f(.10, 0, .34).toArray(), f(-.09, 0, .31).toArray()], knees: [-.2, 1, .4], lean: [.12 - .30 * l, 0, 0], head: [-.14 * l + .04 * l * Math.sin(t * 15), 0, 0], look: [-.35, .78, -.45], face: { smile: mix(.35, 1, l), open: .45 * l * (.6 + .4 * Math.abs(Math.sin(t * 11))) }, handL: { at: f(.12, .36, .26).toArray(), palm: [0, -1, 0], dir: [-.5, -.3, .7], curl: .35 }, handR: { at: f(-.12, .33, .25).toArray(), palm: [0, -1, 0], dir: [-.6, -.3, .5], curl: .35 } }; } } }),
	// 9 Then he put his head on my arm, and slept.
	home({ eye: [[.62, 1.16, -.62], [.72, 1.13, -.60]], target: (p, t) => mid([1.58, 1.00, -.60], [1.58, 1.00, -.555], smooth(.4, 2.0, t)), fov: [56, 48], ease: 'out', exposure: 1.2, enter: (w, a) => { house(w, a); tied(w, a, { sag: .05 }); }, tick: (t, w) => R.follow(A, B, t),
		cast: { chotu: t => chotu(t, { ...asleep(smooth(.3, 2.0, t)), handL: { at: c(.10, .60, .22).toArray(), palm: [0, -1, 0], dir: way(.2, -.1, 1), curl: .4 }, handR: { at: c(-.10, .60, .20).toArray(), palm: [0, -1, 0], dir: way(.2, -.1, 1), curl: .4 } }),
			meera: t => meera(t, { look: mid([.3, .9, -.2], [1.35, .85, -.80], smooth(.6, 1.8, t)), face: { smile: .15, sad: .25 }, handR: { at: m(-.08, .60, .26).toArray(), palm: [0, -1, 0], dir: way(.1, -.1, 1), curl: .3 }, handL: { at: m(.12, .60, .24).toArray(), palm: [0, -1, 0], dir: way(-.2, -.1, 1), curl: .3 } }) } }),
	// 10 His hand was cold. I covered it with mine.
	home({ eye: [[1.03, .86, -.55], [1.06, .84, -.58]], target: [1.33, .63, -.66], fov: 27, aperture: .003, near: .05, exposure: 1.3, enter: (w, a) => { house(w, a); tied(w, a, { sag: .03 }); H = drop(.0050); a.chotu.hold('L', H, { at: [-.018, .004, -.0170] }); }, tick: t => { R.follow(A, B, t); H.position.x = -.022 + .010 * smooth(.6, 3, t); },
		cast: { chotu: t => chotu(t, { ...asleep(1), handL: { at: c(.13, .60, .27).toArray(), palm: [0, -1, 0], dir: way(.25, -.05, 1), curl: .25 } }),
			meera: t => { const k = smooth(1.5, 2.8, t); return meera(t, { look: [1.3, .6, -.7], handR: { at: mid(m(.01, .66, .24).toArray(), m(-.215, .642, .262).toArray(), k), palm: [0, -1, 0], dir: way(mix(.1, -.35, k), -.08, 1), curl: .25 + .15 * k } }); } } }),
	// 11 Eleven. Half past eleven.
	home({ eye: [[-1.42, 1.50, -.38], [-1.50, 1.50, -.41]], target: [-2.15, 1.55, -.55], fov: 38, aperture: .005, exposure: 1.2, enter: (w, a) => house(w, a), tick: (t, w) => w.oldClock.dissolve(11 + t / 3600, 11.5 + t / 3600, smooth(1.0, 1.75, t)) }),
	// 12 I did not close my eyes.
	home({ eye: [[.98, 1.20, -.62], [1.03, 1.20, -.61]], target: [1.56, 1.17, -.375], fov: 31, aperture: .005, exposure: 1.2, enter: (w, a) => house(w, a, 1, 1), cast: { meera: t => meera(t, { look: [-.95, 1.0, 1.7], lookAmount: .7, face: { sad: .22, fear: .10 } }), chotu: t => chotu(t, asleep(1)) } }),
	// 13 At midnight, the bulb went dim.
	home({ eye: [[.29, 1.87, .20], [.24, 1.88, .16]], target: [.05, 1.925, -.05], fov: 26, aperture: .004, near: .05, exposure: (p, t) => mix(.10, 1.0, smooth(.5, 2.1, t)), enter: (w, a) => { house(w, a); filament(w, true); }, tick: (t, w) => { w.bulb(dim(t)); w.fine.set(dim(t)); } }),
	// 14 And Chotu sat up. He was smiling at the door.
	home({ eye: [[.98, 1.20, .30], [1.02, 1.18, .22]], target: [[1.60, 1.03, -.72], [1.60, 1.04, -.75]], focus: C2, fov: 38, exposure: 3.7, enter: (w, a) => { house(w, a, .42, .8); tied(w, a, { sag: .05 }); }, tick: (t, w) => { w.bulb(.42 + .03 * Math.sin(t * 9)); R.follow(A, B, t); },
		cast: { chotu: t => { const k = 1 - smooth(.35, 1.0, t); return chotu(t, { lean: [.10 * k, 0, -.62 * k], head: [.12 * k, 0, -.42 * k], look: mid([.6, .4, -.4], [-.95, .55, 1.8], smooth(.5, 1.2, t)), face: { blink: 1 - smooth(.5, .7, t), smile: 1 * smooth(1.2, 2.3, t) } }); },
			meera: t => meera(t, { look: mid([.4, 1, 1], [1.45, 1.05, -.85], smooth(.6, 1.2, t)), face: { fear: .5 * smooth(1, 2, t) } }) } }),
	// 15 Didi, let me go. Aai is calling. Dinner is getting cold.
	home({ eye: (p, t) => t < IN || t > OUT ? mid([.86, 1.02, -.34], [.94, 1.03, -.38], p) : [mix(-.40, -.46, (t - IN) / 1.25), .20, .55], target: (p, t) => t < IN || t > OUT ? [1.56, 1.06, -.80] : [-.95, .22, 1.8], fov: (p, t) => t < IN || t > OUT ? 30 : 40, exposure: (p, t) => t < IN || t > OUT ? 3.6 : 3.0, enter: (w, a) => house(w, a, .42, .8),
		tick: (t, w) => { w.bulb(.42); w.underDoor(smooth(0, .6, t) * (.9 + .1 * Math.sin(t * 5))); },
		cast: { chotu: t => chotu(t, { look: [-.95, .75, 1.8], face: { smile: .7, open: Math.max(talk(t, .15, 1.65), talk(t, 1.9, 2.95), talk(t, 3.07, 4.3)) } }), meera: t => meera(t, { look: C, face: { fear: .5 } }) } }),
	// 16 No, I said. I held him with both arms.
	home({ eye: [[.56, 1.14, -.66], [.70, 1.13, -.64]], target: [1.56, 1.02, -.62], fov: 44, exposure: 3.5, enter: (w, a) => { house(w, a, .42, .8); w.underDoor(1); }, tick: (t, w) => w.bulb(.42 * (1 - .35 * smooth(2.4, 3.9, t))),
		cast: { chotu: t => { const k = smooth(.8, 1.9, t); return chotu(t, { lean: [0, 0, -.22 * k], look: [-.95, .75, 1.8], face: { smile: .6 } }); }, meera: t => { const k = smooth(.8, 1.9, t); return meera(t, { lean: [.10 * k, -.35 * k, .22 * k], look: mid([1.4, 1.05, -.85], [-.95, .8, 1.8], smooth(1.8, 2.6, t)), face: { fear: .8, sad: .3, open: talk(t, .1, .5) }, handL: { at: mid(m(.05, .75, .30).toArray(), c(-.02, .80, .20).toArray(), k), palm: way(0, 0, -1), dir: way(-1, .05, .1), curl: .35 }, handR: { at: mid(m(-.25, .75, .25).toArray(), c(.02, .72, .22).toArray(), k), palm: way(0, 0, -1), dir: way(-.6, .1, .5), curl: .35 } }); } } }),
	// 17 The bulb went out.
	{ set: 'house', opt: { kind: 'six', time: 'night' }, black: true },
	// 18 And I was holding nothing. Only the ribbon, wet, with the knot still tied.
	home({ eye: (p, t) => mid([.36, 1.08, -.36], [.66, .72, -.50], smooth(1.6, 5.6, t)), target: (p, t) => mid([1.50, 1.07, -.52], [1.17, .60, -.60], smooth(1.6, 5.6, t)), fov: [42, 36], exposure: 1.5, enter: (w, a) => { house(w, a, 0, .8); B = a.meera.hold('R', tie({ bow: false, x: -.034, ry: .026, rz: .0150, wet: true })); H = hanging(w, { long: .17 }); T = torch(); T.position.set(.35, .022, .30); T.rotation.y = .55; w.root.add(T); w.props.push(T); L = torchLight(w, { power: 8, cone: .5, beam: 1 }); },
		tick: (t, w) => { H.follow(B, t); L.follow(T, [1.45, mix(.95, .66, smooth(1.6, 5.6, t)), -.5]); }, cast: { meera: t => meera(t, { lean: [.12, -.2, .12], look: mid([1.25, .85, -.75], [1.30, .60, -.60], smooth(1.8, 3.2, t)), face: { fear: .7, sad: .5, open: .12 }, handL: { at: m(.10, .70, .40).toArray(), palm: way(-.3, 1, -.2), dir: way(-.55, .1, .8), curl: .35, elbow: way(1, -.6, -.2) }, handR: { at: m(-.12, .80, .44).toArray(), palm: way(.3, -.2, -1), dir: way(.8, .1, .3), curl: .4 } }) } }),
	// 19 I screamed his name. I lit my torch.
	home({ eye: (p, t) => [.15, 1.36, .10], target: (p, t) => look19(t).toArray(), focus: 1.9, fov: 46, shake: 1.6, exposure: 1.5, enter: (w, a) => { house(w, a, 0); w.daylight(.001, .001); L = torchLight(w, { power: 14, cone: .34, beam: 1.5 }); }, tick: (t, w) => { L.set(new THREE.Vector3(.35, 1.12, .12), look19(t - .05), 1); } }),
	// 20 And on the dry floor I saw small wet footprints.
	home({ eye: [[.94, .36, -.48], [.82, .27, -.36]], target: [[.26, .0, .20], [.18, .02, .27]], fov: 46, aperture: .005, exposure: .85, enter: (w, a) => { house(w, a, 0); w.prints.visible = true; L = torchLight(w, { power: 3.4, cone: .42, beam: .6 }); }, tick: (t, w) => L.set(new THREE.Vector3(-.52 + .1 * Math.sin(t), mix(.24, .72, smooth(.3, 3.7, t)), 1.26), new THREE.Vector3(mix(.9, .45, smooth(0, 2, t)), 0, mix(-.4, 0, smooth(0, 2, t)))) }),
	// 21 I followed them with my light. And my heart stopped.
	home({ eye: (p, t) => mid([1.10, 1.15, -.85], [-.25, .95, .30], smooth(.2, 3.6, t)), target: (p, t) => mid([.85, 0, -.25], [-.98, mix(.45, .66, smooth(3.0, 4.2, t)), 1.72], smooth(.2, 3.3, t)), fov: 50, shake: .8, exposure: 1.5, enter: (w, a) => { house(w, a, 0); w.prints.visible = true; L = torchLight(w, { power: 14, cone: .30, beam: 1.5 }); }, tick: (t, w) => { const k = smooth(0, 3.2, t); L.set(new THREE.Vector3(...mid([1.30, 1.05, -.80], [-.05, .85, .30], k)), new THREE.Vector3(...mid([.85, 0, -.25], [-1.0, mix(.16, 1.12, smooth(3.25, 3.95, t)), 1.72], k))); } }),
	// 22 They did not go from his bed to the lake.
	home({ eye: [[.13, .30, .22], [.10, .26, .26]], target: [[-.27, .0, .60], [-.28, .0, .62]], fov: 34, aperture: .004, near: .05, exposure: 1.0, enter: (w, a) => { house(w, a, 0); w.prints.visible = true; L = torchLight(w, { power: 2.6, cone: .5, beam: 0 }); }, tick: (t, w) => L.set(new THREE.Vector3(-.75, .42, 1.25), new THREE.Vector3(-.2, 0, .6)) }),
	// 23 They came from the lake, to his bed.
	lake({ eye: (p, t, w) => w.front(6, mix(.75, 1.15, p), mix(10.2, 13.0, p), 0).setY(mix(3.0, 4.7, p)).toArray(), target: (p, t, w) => w.front(6, mix(-.55, -.45, p), mix(5.0, 5.6, p), .2).toArray(), fov: 50, exposure: 2.8,
		enter: (w, a) => {
			w.night(6, 0); deep(w, .06); T = holdTorch(a.meera, torch()); L = torchLight(w, { power: 34, cone: .26, beam: 1.6 });
			if (!wetPrints) { const pts = [], n = 17; for (let i = 0; i <= n; i++) { const k = i / n, p = w.front(6, mix(-.2, DOOR, k) + .14 * Math.sin(k * 5), mix(8.8, 2.9, k)); pts.push([p.x, p.z]); } wetPrints = barefoot(lay(footprints(w.room, pts, { size: .27 }), w.stand)); wetPrints.steps.forEach(f => f.material.emissive.setRGB(.018, .028, .034)); }
			w.stage.add(wetPrints); w.props.push(wetPrints);
		}, tick: (t, w) => L.follow(T, w.front(6, -.35, mix(4.6, 8.6, smooth(.2, 2.6, t)))),
		cast: { meera: (t, w) => { const at = w.front(6, DOOR, 2.3, .37).toArray(), turn = w.houses[5].turn, to = w.front(6, -.35, mix(4.6, 8.6, smooth(.2, 2.6, t))); return { at, turn, look: to.toArray(), face: { fear: .6 }, ...torchHand(at, turn, to) }; } } }),
];

/** The bulb gives way: 1 to a quarter, with two small attempts to come back. */
function dim(t) { return mix(1, .22, smooth(.45, 2.0, t)) + .10 * Math.exp(-(((t - 1.25) / .06) ** 2)) + .08 * Math.exp(-(((t - 1.7) / .05) ** 2)); }
/** Where she shines the torch: the school bag, the empty bed, the window, the bolted door. */
function look19(t) {
	const at = [[0, -.44, 1.10], [.45, -.40, 1.17], [1.0, .95, .75], [1.45, 1.05, .70], [2.15, 2.70, 1.45], [2.65, 3.75, 1.10], [3.4, 3.80, 1.15]]; let i = 0; while (i < at.length - 2 && t > at[i + 1][0]) i++;
	const [a, b] = [at[i], at[i + 1]], k = smooth(a[0], b[0], t), ang = mix(a[1], b[1], k), y = mix(a[2], b[2], k); return new THREE.Vector3(.15 + 1.9 * Math.sin(ang), y, .10 - 1.9 * Math.cos(ang));
}
