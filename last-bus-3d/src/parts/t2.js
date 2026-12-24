const F = (n, x, z, y) => (p, t, w) => w.front(n, x, z, y).toArray();
const S = (sky, eye, target, o = {}) => ({ set: 'lake', opt: { sky, ruined: o.ruined }, eye, target, fov: 45, ...o });
export default [
	S('evening', F(6, 3, 9, 1.2), F(6, -1, 3, .8), { enter: w => w.night(4), cast: { chotu: (t, w) => ({ at: w.front(6, -.5, 5.2), turn: w.houses[5].turn, crouch: .42, lean: [.35, 0, 0] }) } }),
	S('evening', F(6, 0, 1.2, 1.5), F(6, .8, 9, .8), { cast: { chotu: (t, w) => ({ at: w.front(6, -.1, 6.4), turn: w.houses[5].turn, }), meera: (t, w) => ({ at: w.front(6, .9, 6.4), turn: w.houses[5].turn }) } }),
	S('day', F(3, 6, 12, 2.2), F(5, 0, 2, 1.6), { ruined: true, enter: w => w.night(9, 0) }),
	S('day', F(10, 1.8, 6, 1.3), F(10, -.9, 0, 1.5), { ruined: true, enter: w => w.night(9, 0) }),
	S('grey', [14.5, 13.55, 44.9], [9, 13.35, 44.2], { enter: w => w.night(3), cast: { rane: t => ({ at: [10.4, 12, 43.6], turn: 1.2, look: [12, 13.4, 44.6] }), meera: t => ({ at: [12.0, 12, 44.7], turn: -1.9, look: [10.4, 13.5, 43.6] }) } }),
	S('grey', [26, 14.5, 30], [16, 5, 40], { fov: 55 }),
	S('storm', [36, 13.2, 45.5], [28, 13.2, 43], { enter: w => { w.night(9); w.rain.amount = 1; }, tick: (t, w) => { w.dome.flash = .6; }, cast: { rane: t => ({ at: [31, 12, 43], turn: 1.0 }) } }),
	S('night', [22.5, 2.2, 31], [21, 1.2, 38], { enter: w => w.night(3), cast: { meera: (t, w) => ({ at: [21, .12, 38.0], turn: 3.0 }) } }),
];
