import { brassLamp, lampLight, torch, torchLight } from '../props.js';
import { holdLamp, holdReceiver, holdTorch, lampHand, listen, row, sit, squat, stroll, torchHand } from '../moves.js';
import { mix } from '../util.js';
const W = o => ({ set: 'watch', fov: 40, ...o }), S = o => ({ set: 'lake', opt: { sky: 'dawn' }, fov: 42, ...o });
let L, T, K, go;
export default [
	W({ eye: [-.55, 1.45, .55], target: [.22, 1.30, -.5], enter: (w, a) => { w.chair.visible = w.shawl.visible = false; holdReceiver(a.meera, w); }, cast: { meera: t => ({ at: [.25, 0, -.55], turn: -.3, ...listen([.25, 0, -.55], -.3), look: [-.6, 1.3, 1.6], face: { fear: .4 } }) } }),
	W({ eye: [.85, 1.25, .75], target: [.28, 1.0, -.6], enter: (w, a) => holdReceiver(a.meera, w), cast: { meera: t => ({ ...sit([.30, 0, -.62], 0), ...listen([.30, 0, -.62], 0, 1.54, -.355), look: [.6, 1.0, 1.5] }) } }),
	S({ eye: (p, t, w) => w.front(3, -1.5, 9, 1.5).toArray(), target: (p, t, w) => w.front(2, 0, 5, 1.0).toArray(), enter: (w, a) => { w.night(1); a.chotu.shadow(false); a.aaji.shadow(false); go = stroll([w.front(1, 0, 5), w.front(2, 0, 5.3), w.front(3, 0, 5)].map(p => [p.x, p.z]), { ground: w.stand, from: -4 }); },
		cast: { meera: t => go(t), chotu: (t, w) => { const p = w.front(2, 1.2, 4.6), turn = w.houses[1].turn; return { ...squat(p, turn, 1, 1.22), look: w.front(2, 1.2, 5.4, .1).toArray(), handR: { at: w.front(2, 1.35, 5.1, .12).toArray(), palm: [0, -1, 0], curl: .3 } }; }, aaji: (t, w) => ({ at: w.front(2, -1.2, 3.6), turn: w.houses[1].turn, look: w.front(2, 0, 5, 1.4).toArray() }) } }),
	{ set: 'tunnel', fov: 48, eye: [.35, 1.45, -10], target: [-.1, 1.15, -13], enter: (w, a) => { T = holdTorch(a.meera, torch()); L = torchLight(w, { power: 40 }); const l = holdLamp(a.aaji, brassLamp()); K = [l, lampLight(w, { power: 1.6 })]; }, tick: (t, w) => { L.follow(T, [.1, .9, -9]); K[1].follow(K[0], t); },
		cast: { meera: t => ({ at: [.25, 0, -12.4], turn: .1, ...torchHand([.25, 0, -12.4], .1, [.1, .9, -9]), look: [.1, 1.2, -9] }), aaji: t => ({ at: [-.35, 0, -12.6], turn: .15, ...lampHand([-.35, 0, -12.6], .15, 1.47), look: [.3, 1.4, -10] }) } },
	S({ opt: { sky: 'night' }, eye: [20.0, 1.35, 27.6], target: [22, .75, 27.1], fov: 40, exposure: 1.8, enter: w => { w.night(3); w.boat.place(22, 27, .5, 0); K = torch(); w.boat.add(K); K.position.set(-1.0, .27, .1); K.rotation.y = 0; L = torchLight(w, { power: 12 }); }, tick: (t, w) => { L.follow(K, w.boat.spot(.2, .8, 0)); },
		cast: { meera: (t, w) => { w.boat.place(22, 27, .5, t); return { ...row(w, t * 2.6), look: [18, 1.0, 29] }; } } }),
];
