import { torch, torchLight, lampLight, brassLamp } from '../props.js';
import t3 from './t3.js';
const T = (o) => ({ set: 'tunnel', fov: 55, ...o });
let L, K;
export default [t3[0], t3[4], t3[6], t3[7], t3[8],
	T({ eye: [.35, 1.35, -8.6], target: [-.1, .75, -12], enter: (w, a) => { L = torchLight(w, { power: 60 }); }, tick: (t, w) => L.set({ x: .5, y: 1.3, z: -8 }, { x: -.4, y: .5, z: -12 }),
		cast: { baba: t => ({ at: [-.35, 0, -12], hips: [-.45, .12, -12.05], turn: .9, feet: [[-.05, 0, -11.35], [.18, 0, -11.75]], lean: [.25, 0, 0], look: [.35, 1.35, -8.6], face: { fear: .4 }, handL: { at: [-.02, .52, -11.6], palm: [0, -1, 0] }, handR: { at: [-.12, .42, -11.9], palm: [0, -1, 0] } }) } }),
	T({ eye: [.2, .35, -14.5], target: [-.2, .55, -20], enter: (w, a) => { w.level(1.0); const l = brassLamp(); a.aaji.hold('R', l, { at: [0, .02, -.05], rot: [0, 0, -1.57] }); K = { l, f: lampLight(w, { power: 1.5, haze: 1 }) }; }, tick: (t, w) => K.f.follow(K.l, t),
		cast: { aaji: t => ({ at: [-.1, 0, -18.5], turn: 0, handR: { at: [-.12, 1.25, -18.1], dir: [.6, 0, .6], palm: [0, 1, 0], curl: .7 }, handL: { at: [-.8, 1.35, -18.3], dir: [-1, 0, 0], palm: [0, -1, 0], curl: .2 }, look: [0, 1.4, -14], still: true }) } }),
	{ set: 'lake', opt: {}, eye: [8, 15, 38], target: [-5, 9.2, -40], fov: 50, enter: w => w.night(3) },
];
