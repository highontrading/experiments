import * as THREE from 'three';
import { Room, glow, noise2, painting, plain, rng, surface } from './room.js';

/** Shinde Saheb's office at the Sonwadi depot, the morning after. x: -1.9 to 1.9, z: -2.1 (back wall) to 2.4. */
export async function depot() {
	const room = new Room();
	const [wall, floor, wood, steel] = await Promise.all([
		surface('painted_plaster_wall', { metres: 2.6, color: 0xe9d9a8 }), surface('concrete_floor_worn_001', { metres: 2, color: 0xb0a596, rough: .8 }),
		surface('wood_table_worn', { metres: 1.1, color: 0x9c7b5c }), surface('green_metal_rust', { metres: 1, color: 0xb9b2a4, rough: .6, metal: .6 })]);
	const dado = plain(0x37584c, .55), H = 2.9;
	room.box(3.8, .06, 4.5, floor, 0, -.03, .15);
	room.box(3.8, H, .1, wall, 0, H / 2, -2.15); room.box(3.8, H, .1, wall, 0, H / 2, 2.45);
	room.box(.1, H, 4.5, wall, 1.95, H / 2, .15);
	room.box(3.8, .06, 4.5, wall, 0, H + .03, .15);
	// left wall with a barred window, the morning coming through it
	const w0 = -1.05, w1 = .15, y0 = .95, y1 = 2.10;
	room.box(.1, y0, 4.5, wall, -1.95, y0 / 2, .15); room.box(.1, H - y1, 4.5, wall, -1.95, (H + y1) / 2, .15);
	room.box(.1, y1 - y0, w0 + 2.1, wall, -1.95, (y0 + y1) / 2, (w0 - 2.1) / 2); room.box(.1, y1 - y0, 2.4 - w1, wall, -1.95, (y0 + y1) / 2, (w1 + 2.4) / 2);
	for (const [y, h] of [[y0, .06], [y1, .06], [(y0 + y1) / 2 + .2, .035]]) room.box(.12, h, w1 - w0, wood, -1.93, y, (w0 + w1) / 2);
	for (const z of [w0, (w0 + w1) / 2, w1]) room.box(.12, y1 - y0, .05, wood, -1.93, (y0 + y1) / 2, z);
	for (let i = 1; i < 10; i++) room.rod([-1.97, y0, w0 + i * .12], [-1.97, y1, w0 + i * .12], .007, steel);
	const yard = painting(512, 512, (g, w, h) => {
		const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#dfe6e6'); f.addColorStop(.55, '#b9c2be'); f.addColorStop(.62, '#8a8374'); f.addColorStop(1, '#6d6455');
		g.fillStyle = f; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; g.fillStyle = '#8c2a20'; g.fillRect(120, 190, 420, 190); g.fillStyle = '#c4b58a'; g.fillRect(120, 262, 420, 16); g.fillStyle = '#2b3030'; for (let i = 0; i < 6; i++) g.fillRect(140 + i * 66, 206, 52, 46);
	});
	room.add(new THREE.PlaneGeometry(3.4, 2.6).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: yard, color: new THREE.Color(1.5, 1.6, 1.7) }), -3.2, 1.5, -.4, { solid: false });
	// green dado, painted by hand
	for (const [w, d, x, z] of [[3.8, .012, 0, -2.096], [3.8, .012, 0, 2.396]]) room.box(w, .92, d, dado, x, .46, z, { r: .002 });
	for (const x of [-1.896, 1.896]) room.box(.012, .92, 4.5, dado, x, .46, .15, { r: .002 });
	// desk and chairs
	await Promise.all([
		room.prop('metal_office_desk', .05, 0, -.55, { size: .76, turn: 0 }),
		room.prop('steel_frame_shelves_01', 1.52, 0, -1.72, { size: 1.95 }), room.prop('wall_clock', .75, 2.10, -2.09, { size: .34 }),
		room.prop('ceiling_fan', 0, 2.38, .0, { size: .52 }), room.prop('tea_set_01', -1.62, .92, 1.2, { size: .16 }), room.prop('drawer_cabinet', -1.55, 0, -1.78, { size: 1.0 }),
		room.prop('book_encyclopedia_set_01', -1.55, 1.0, -1.80, { size: .24 }), room.prop('binder_notebook', -.38, .765, -.42, { size: .035, turn: .5 }),
		room.prop('cardboard_box_01', 1.50, 1.95, -1.72, { size: .24, turn: .2 }), room.prop('wooden_military_crate', 1.45, 0, .5, { size: .42, turn: 1.5 })]);
	for (const x of [-.18, .28]) { room.box(.04, .46, .04, wood, x, .23, -1.12); room.box(.04, 1.0, .04, wood, x, .50, -1.55, { rot: [-.05, 0, 0] }); room.box(.05, .03, .46, wood, x, .66, -1.33); }
	room.box(.52, .035, .48, wood, .05, .47, -1.33, { r: .012 }); for (const y of [.66, .80, .94]) room.box(.46, .07, .018, wood, .05, y, -1.555);
	// years of ledgers on the shelves
	const r = rng(13);
	for (const y of [.44, .88, 1.32]) for (let x = 1.06; x < 1.94;) { const t = .022 + .03 * r(), h = .22 + .09 * r(); room.box(t, h, .22, plain([0x5a2a1c, 0x2d3b34, 0x6b5a3a, 0x3b2f28, 0x7a6b52][Math.floor(r() * 5)], .85), x, y + h / 2, -1.72, { r: .004, rot: [0, 0, (r() - .5) * .10] }); x += t + .004 + (r() > .9 ? .06 : 0); }
	// key board
	room.box(.72, .46, .025, wood, -.62, 1.68, -2.085);
	for (let i = 0; i < 10; i++) { const x = -.90 + (i % 5) * .14, y = 1.80 - Math.floor(i / 5) * .20; room.rod([x, y, -2.07], [x, y, -2.03], .004, steel); if (i !== 7) { room.box(.034, .05, .005, plain(0x9a6d25, .4, .9), x, y - .05, -2.04, { r: .002 }); } }
	// calendar for July 1996, red-letter days and all
	const cal = painting(512, 680, (g, w, h) => {
		g.fillStyle = '#e8dfc6'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d1712'; g.fillRect(0, 0, w, 120); g.textAlign = 'center'; g.fillStyle = '#e8dfc6'; g.font = '700 66px "DejaVu Serif"'; g.fillText('JULY', w / 2, 84);
		g.font = '600 38px "DejaVu Sans"'; for (let i = 0; i < 31; i++) { const c = (i + 1) % 7; g.fillStyle = c === 0 ? '#a3211a' : '#231d17'; g.fillText(i + 1, 56 + c * 67, 220 + Math.floor((i + 1) / 7) * 88); }
		g.strokeStyle = '#a3211a'; g.lineWidth = 7; g.beginPath(); g.ellipse(56, 220 + 2 * 88 - 14, 36, 32, 0, 0, 7); g.stroke();
	});
	room.add(new THREE.PlaneGeometry(.36, .48), plain(0xffffff, .9, 0, { map: cal }), .20, 1.70, -2.092);
	// the red logbook
	room.box(.24, .045, .33, plain(0x6e1210, .55), .22, .785, -.38, { r: .006, rot: [0, .22, 0] });
	room.box(.225, .035, .318, plain(0xcdbf9c, .95), .226, .785, -.377, { r: .002, rot: [0, .22, 0] });
	// light: the whole window, plus a weak bulb
	room.lamp([.90, .96, 1], 17, -1.72, 1.56, -.45, [.02, .48, .54], { near: .10, bounce: 1.4 });
	room.lamp([1, .84, .62], 1.2, .6, 2.55, 1.2, .10, { near: .10, bounce: 1 });
	room.box(.03, .25, .03, plain(0x222222), 0, 2.78, 0);
	room.root.add(new THREE.HemisphereLight(0x8f9a9a, 0x5a5040, .22));
	return room;
}
