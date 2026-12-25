import { WRITING, notebook, pencil, torch, torchLight } from '../props.js';
import { combed } from '../moves.js';
import { mix, smooth } from '../util.js';

// Part 1, The First Light. One shot for every line of plan/01.json.
const lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), watch = o => ({ set: 'watch', fov: 42, ...o });
const front = (n, x, z, y) => (p, t, w) => w.front(n, x, z, y).toArray();
const between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/** Meera in the big chair behind the desk. */
const SEAT = { at: [.30, 0, -.62], hips: [.30, .50, -.60], feet: [[.40, 0, -.22], [.20, 0, -.22]] };
let L, last;

export default [
	// 1 There is a village at the bottom of this lake.
	lake({ eye: [[10, 20, 40], [6, 14.5, 30]], target: [[-5, 9.6, -40], [-6, 8.6, -44]], fov: 50, enter: w => w.night(0, 0), fade: [1.2, 0] }),
	// 2 Tonight, somebody switched on a light.
	lake({ eye: [[2.4, 13, -27.5], [1.8, 10.5, -28.3]], target: [1.0, -4, -30.6], fov: 48, ease: 'line', shadow: 40, exposure: 1.5, enter: w => w.night(0, 0),
		tick: (t, w) => { const h = w.street.houses[0]; h.level = t < 1.35 ? 0 : t < 1.43 ? .5 : t < 1.52 ? .08 : smooth(1.52, 2.3, t); w.street.refresh(); } }),
	// 3 My name is Meera.
	watch({ eye: [[.60, 1.25, 1.02], [.62, 1.27, .86]], target: [.70, 1.33, -.5], fov: 36, enter: (w, a) => { combed(a.meera); return w.night(1); },
		cast: { meera: t => ({ at: [.78, 0, -.52], turn: -.10, look: [.55, 1.36, 3], face: { sad: .08, open: -.085 }, handR: { at: [.62, .80, -.24], palm: [0, -1, 0], dir: [.2, -.1, 1], curl: .3 } }) } }),
	// 4 This is Neelkund dam.
	lake({ eye: [[16, 12.62, 45.0], [12.5, 12.75, 44.7]], target: [-24, 13.6, 43.4], fov: 46, exposure: 1.7, enter: w => w.night(0, 1) }),
	// 5 Ten houses. The board at the gate
	lake({ eye: (p, t, w) => w.board.position.clone().add({ x: 3.3, y: 1.62, z: 1.7 - .8 * p }).toArray(), target: (p, t, w) => w.board.position.clone().add({ x: 0, y: 1.42, z: .10 - .12 * p }).toArray(), fov: 40, ease: 'line',
		enter: w => { w.night(0, 1); L = torchLight(w, { power: 55, cone: .20, beam: 2 }); }, tick: (t, w) => { const b = w.board.position, k = smooth(.2, 4.6, t); L.set(b.clone().add({ x: 3.4, y: 1.3, z: 2.4 }), b.clone().add({ x: 0, y: 1.72 - .42 * k + .02 * Math.sin(t * 2.1), z: .42 - .55 * k + .12 * Math.sin(t * 1.3) })); } }),
	// 6 Baba writes the water level
	watch({ eye: [[1.40, 1.13, .52], [1.34, 1.08, .46]], target: [[.90, .95, -.14], [.88, .93, -.10]], focus: [.90, .82, .0], fov: 47, aperture: .006,
		enter: async (w, a) => { await w.night(0); w.chair.position.x = .95; w.shawl.visible = false; w.log.position.set(.95, w.desk, .0); w.log.rotation.y = Math.PI; a.baba.hold('R', pencil(), { at: [.055, .036, .052], along: [-.35, .25, -.9] }); },
		cast: { baba: t => { const row = Math.floor(t / 2.6), q = t / 2.6 % 1, back = smooth(.82, .99, q), pen = Math.min(1 - smooth(.8, .85, q), row ? smooth(0, .05, q) : 1), x = .90 - .085 * (smooth(.05, .8, q) - back) + .004 * pen * Math.sin(t * 15), z = .035 - .018 * (row + back) + .003 * pen * Math.sin(t * 19), up = .014 * Math.sin(Math.PI * back); return { at: [.95, 0, -.62], hips: [.95, .50, -.60], feet: [[1.05, 0, -.2], [.85, 0, -.2]], lean: [.38, 0, 0], look: [.88, .8, .02], handR: { at: [x - .055, w_(.062) + up, z - .040], palm: [.62, -.75, .1], dir: [.45, -.25, .85], curl: .62, elbow: [-1, -.6, -.4] }, handL: { at: [1.10, w_(.035), -.03], palm: [0, -1, 0], dir: [-.5, -.1, .85], curl: .15 } }; } } }),
	// 7 Yesterday, he vanished. His tea was still warm.
	watch({ eye: [[-.42, 1.22, 1.20], [-.36, 1.17, 1.02]], target: [.20, .86, -.30], focus: (p, t) => mix(1.30, 1.95, smooth(1.2, 2.4, t)), fov: 38, enter: async w => { await w.night(1); w.serve(.02, -.02); } }),
	// 8 The dam engineer, Rane Saheb
	lake({ eye: [[7.15, 13.02, 45.0], [7.0, 13.06, 44.85]], target: [6.0, 13.42, 43.5], fov: 34, enter: (w, a) => { w.night(0, 1); a.rane.hold('R', torch(), { at: [0, 0, .02] }); L = torchLight(w, { power: 3.2, cone: .62, beam: 2.4 }); },
		tick: (t, w, p, a) => { const h = a.rane.at('wrist.R'); L.set(h.clone().add({ x: .05, y: .10, z: .10 }), h.clone().add({ x: .02, y: 1.0, z: -.02 }).lerp(a.rane.at('head'), .8)); },
		cast: { rane: t => ({ at: [6.0, 12, 43.5], turn: .72, look: [7.4, 13.35, 45.6], handR: { at: [6.16, 12.98, 43.92], dir: [.25, .8, .25], palm: [.6, 0, -.6], curl: 1 }, face: { smile: .25 * smooth(2.4, 4.2, t), open: talk(t, .2, 5.4) }, head: [0, 0, .04] }) } }),
	// 9 Read the water. Nothing else.
	lake({ eye: [[-18.8, 5.4, 34.6], [-18.9, 3.6, 34.4]], target: [[-20.5, 4.2, 38.9], [-20.5, 1.5, 38.9]], fov: 38, exposure: 2.6, enter: w => w.night(0, 1) }),
	// 10 So I sat in my father's chair.
	watch({ eye: [[-.95, 1.52, 1.95], [-.72, 1.44, 1.55]], target: [.12, 1.18, -.9], fov: 48, enter: w => w.night(1),
		cast: { meera: t => { const k = smooth(.15, 1.75, t); return { ...SEAT, hips: between([.30, .80, -.42], SEAT.hips, k), lean: [.50 * Math.sin(k * Math.PI), 0, 0], look: between([.3, .8, .2], [-.1, 1.25, 1.6], smooth(1.3, 2.2, t)), handL: { at: [.50, .80, -.14], palm: [0, -1, 0], dir: [-.2, -.1, 1], curl: .15 }, handR: { at: [.10, .80, -.14], palm: [0, -1, 0], dir: [.2, -.1, 1], curl: .15 } }; } } }),
	// 11 Lights in the water: zero. Zero. Zero.
	watch({ eye: (p, t) => t < 5.1 ? between([-.50, 1.10, .46], [-.42, 1.06, .40], t / 5.1) : between([.16, .985, -.07], [.08, .955, -.27], (t - 5.1) / 6.7), target: (p, t) => t < 5.1 ? [.17, .97, -.14] : between([.10, .788, .10], [.055, .788, -.06], (t - 5.1) / 6.7), focus: (p, t) => t < 5.1 ? [.24, 1.1, -.30] : between([.10, .788, .09], [.055, .788, -.07], (t - 5.1) / 6.7), fov: (p, t) => t < 5.1 ? 46 : 40, aperture: .005,
		enter: w => { w.night(1); w.book.visible = true; w.book.position.set(.05, w.desk, .02); },
		cast: { meera: t => ({ ...SEAT, hidden: t >= 5.1, lean: [.34, 0, 0], look: [.05, .8, .05], handL: { at: [.255, w_(.035), -.06], palm: [0, -1, 0], dir: [-.45, -.1, .9], curl: .2 }, handR: { at: [-.13 + .02 * Math.sin(t * .8), w_(.045), mix(.07, -.02, smooth(1, 4.8, t))], palm: [0, -1, 0], dir: [.5, -.15, .85], curl: .25 } }) } }),
	// 12 If it is ever not zero, keep Meera away from the lake.
	watch({ eye: [[-.02, 1.05, -.25], [-.035, 1.02, -.17]], target: [-.035, .788, .022], focus: (p, t) => mix(.62, .345, smooth(.3, 1.5, t)), fov: 44, aperture: .004, ease: 'line',
		enter: w => { w.night(1); last ??= notebook(WRITING.zeros, WRITING.warning); last.position.set(.05, w.desk, .02); last.rotation.y = Math.PI; w.root.add(last); w.props.push(last); },
		tick: (t, w) => w.lantern(t > 5.2 ? .55 + .45 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3)) : 1) }),
	// 13 At midnight, I looked out. Ten bulbs, burning.
	watch({ eye: [[.05, 1.56, 1.25], [.38, 1.62, -.72]], target: [[.66, 1.48, -1.3], [.38, 1.60, -1.9]], focus: (p, t) => mix(2.0, 9, smooth(1.5, 4.5, t)), fov: 42, enter: async (w, a) => { await w.night(0); w.time(0); w.view.set(.52, .44, .32); w.chair.visible = w.shawl.visible = false; combed(a.meera); },
		cast: { meera: t => ({ at: [.88, 0, -.86], turn: 2.9, look: [-2, 1.2, -9], handL: { at: [.62, 1.08, -1.12], palm: [0, -1, 0], dir: [-.2, 0, -1], curl: .3 } }) } }),
	// 14 Then one bulb went out.
	lake({ eye: front(1, 2.6, 7.6, 1.35), target: front(1, -.6, 2, 1.75), fov: 42, exposure: (p, t) => mix(1, 2.2, smooth(1.1, 1.8, t)), enter: w => w.night(0, 0), tick: (t, w) => { w.houses[0].level = t < 1.0 ? 1 : t < 1.06 ? .2 : t < 1.14 ? .8 : 0; w.refresh(); } }),
	// 15 And deep under the black water, one came on.
	lake({ eye: [[4, 15, -4], [4, 14.5, -8]], target: (p, t) => between([-12, 2, -30], [1.2, -3, -30], smooth(.0, 2.4, t)), fov: 46, enter: w => w.night(1, 0), tick: (t, w) => { const h = w.street.houses[0]; h.level = t < 1.7 ? 0 : t < 1.78 ? .5 : t < 1.86 ? .1 : smooth(1.86, 2.8, t); w.street.refresh(); } }),
	// 16 Behind me, the old telephone began to ring.
	watch({ eye: [[.66, .93, 1.02], [.63, .93, .93]], target: [.335, 1.065, 0], focus: (p, t) => mix(.88, 1.9, smooth(1.6, 2.2, t)), fov: 37, shake: .25, enter: async (w, a) => { await w.night(1); w.chair.visible = w.shawl.visible = false; combed(a.meera); }, tick: (t, w) => w.phone.ring(t - .15),
		cast: { meera: t => { const k = smooth(1.0, 2.2, t); return { at: [.20, 0, -.88], turn: mix(3.0, .15, k), look: between([-2, 1.2, -9], [.36, .95, .16], smooth(.7, 1.5, t)), face: { fear: .55 * smooth(1, 1.8, t), open: .15 * k } }; } } }),
	// 17 I reached for it. Then I saw the wire.
	watch({ eye: (p, t) => between([.72, 1.00, .92], [.74, .93, .60], smooth(1.5, 3.2, t)), target: (p, t) => between([.33, 1.06, .06], [.585, .785, .262], smooth(1.4, 2.9, t)), fov: 40, aperture: .006, enter: async (w, a) => { await w.night(1); w.chair.visible = w.shawl.visible = false; combed(a.meera); }, tick: (t, w) => w.phone.ring(t + 3.45 - .15 - .4),
		cast: { meera: t => ({ at: [.24, 0, -.40], turn: .1, lean: [.22, 0, 0], look: t < 1.7 ? [.36, .95, .16] : [.58, .78, .26], face: { fear: .6 }, handR: { at: between([.18, .90, -.12], [.345, w_(.265), .125], smooth(.0, 1.2, t)), palm: [0, -1, .1], dir: [.35, -.12, .9], curl: .28 } }) } }),
	// 18 It was cut.
	watch({ eye: [[.690, .835, .405], [.668, .825, .372]], target: [.572, .790, .268], fov: 25, aperture: .0025, near: .03, enter: w => w.night(1), tick: (t, w) => w.phone.ring(t + 6.93 - .15 - .4) }),
];

/** Height above the desk top. */
function w_(up) { return .77 + up; }
/** A mouth that talks between a and b seconds. */
function talk(t, a, b) { return t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1)); }
