const L = (sky, eye, target, o = {}) => ({ set: 'lake', opt: { sky }, eye, target, fov: 50, ...o });
export default [
	L('night', [8, 15, 38], [-5, 9.2, -40], { enter: w => w.night(1) }),
	L('night', [14, 13.1, 44.6], [-24, 13.2, 43.6], { enter: w => w.night(1) }),
	{ set: 'lake', opt: { sky: 'dawn' }, fov: 42, eye: (p, t, w) => w.front(2, 7, 7.5, 1.5).toArray(), target: (p, t, w) => w.front(2, 0, 3.2, 1.1).toArray(), enter: w => w.night(1),
		cast: { aaji: (t, w) => { const at = w.front(2, 1.0, 4.4), k = w.front(1, 0, 6); return { at, turn: w.houses[1].turn, look: [k.x, k.y + 1.4, k.z] }; }, meera: (t, w) => { const at = w.front(2, 2.6, 5.6); return { at, turn: w.houses[1].turn + 2.4, walk: .4 }; } } },
	{ set: 'lake', opt: { sky: 'dawn' }, fov: 40, eye: (p, t, w) => w.board.position.clone().add({ x: 2.2, y: 1.6, z: 1.2 }).toArray(), target: (p, t, w) => w.board.position.clone().add({ x: 0, y: 1.45, z: 0 }).toArray() },
];
