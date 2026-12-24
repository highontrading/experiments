const H = (kind, time, eye, target, o = {}) => ({ set: 'house', opt: { kind, time }, eye, target, fov: 60, ...o });
export default [
	H('joshi', 'grey', [1.7, 1.5, 1.4], [-.2, .8, -.9]), H('six', 'dusk', [-1.9, 1.7, 1.5], [.6, .7, -.8]), H('dust', 'day', [-1.8, .6, -1.3], [.6, .6, 1.3]), H('ten', 'day', [1.4, 1.5, 1.5], [-.1, 1.0, -1.2]),
	{ set: 'bedroom', eye: [.75, 1.6, 1.5], target: [-.1, .6, -.8], fov: 62, enter: w => { w.trunk.slide(1); w.trunk.lid(1); } },
	{ set: 'tunnel', eye: [.3, 1.5, -5], target: [0, 1.2, -20], fov: 60, enter: w => { w.door(.5); w.outside(1); } },
	{ set: 'road', eye: [6, 1.0, 2.6], target: [0, 1.0, .4], fov: 48 }, { set: 'foot', eye: [2.5, 1.2, 9], target: [0, 4.4, 0], fov: 62 },
	{ set: 'village', eye: [.4, 1.7, 14], target: [0, 1.6, 0], fov: 58 },
	{ set: 'photo', eye: [0, 1.15, 2.7], target: [0, 1.05, 0], fov: 33, cast: { aai: t => ({ at: [-.12, 0, 0], turn: .12, look: [0, 1.2, 3] }), meeru: t => ({ at: [.27, 0, .15], turn: -.10, look: [0, 1.0, 3] }) } },
];
