import * as THREE from 'three';
import { Room, glow, nightGlass, noise2, painting, plain, surface } from './room.js';

/** Kishan and Pinu's one room in Ghatmali. x: -1.7 to 1.7, z: -1.9 (back wall) to 1.9, lit by one oil lamp on the table. */
export async function home() {
	const room = new Room();
	const [wall, floor, plank, wood, quilt, iron] = await Promise.all([
		surface('blue_plaster_weathered', { metres: 2.4, color: 0xf2ece2, rough: 1 }), surface('clay_floor_001', { metres: 1.8, color: 0xc9a98a }),
		surface('weathered_planks', { metres: 1.5, color: 0x8a7460 }), surface('wood_table_worn', { metres: 1.1, color: 0x9c7b5c }),
		surface('fabric_pattern_07', { metres: .7, color: 0xc08a78 }), surface('green_metal_rust', { metres: 1, color: 0xb9b2a4, rough: .6, metal: .7 })]);
	const H = 2.55, X = 1.7, Z = 1.9;
	room.box(X * 2, .06, Z * 2, floor, 0, -.03, 0);
	room.box(X * 2, H, .10, wall, 0, H / 2, -Z - .05);
	room.box(.10, H, Z * 2, wall, -X - .05, H / 2, 0); room.box(.10, H, Z * 2, wall, X + .05, H / 2, 0);
	room.box(X * 2, H, .10, wall, 0, H / 2, Z + .05);
	// plank roof on round beams
	room.box(X * 2, .05, Z * 2, plank, 0, H + .03, 0);
	for (const z of [-1.35, -.45, .45, 1.35]) room.rod([-X, H - .06, z], [X, H - .06, z], .055, plank, { solid: true });
	// door, bolted, in the back wall
	const dx = .92;
	for (let i = 0; i < 5; i++) room.box(.158, 1.95, .035, plank, dx - .33 + i * .165, .99, -Z + .02, { r: .006 });
	for (const y of [.45, 1.5]) room.box(.80, .11, .03, wood, dx, y, -Z + .05);
	for (const s of [-1, 1]) room.box(.09, 2.08, .10, wood, dx + s * .46, 1.04, -Z + .02);
	room.box(1.02, .10, .10, wood, dx, 2.09, -Z + .02);
	room.rod([dx - .36, 1.12, -Z + .085], [dx - .08, 1.12, -Z + .085], .011, iron);
	for (const x of [-.32, -.14]) room.box(.03, .06, .03, iron, dx + x, 1.12, -Z + .075);
	// shuttered window with rain behind it
	const wx = -.72;
	room.add(new THREE.PlaneGeometry(.60, .62), nightGlass(), wx, 1.52, -Z + .012);
	for (const [w, h, x, y] of [[.72, .06, 0, .34], [.72, .06, 0, -.34], [.06, .74, -.33, 0], [.06, .74, .33, 0], [.03, .62, 0, 0]]) room.box(w, h, .07, wood, wx + x, 1.52 + y, -Z + .03);
	for (let i = 1; i < 6; i++) room.rod([wx - .30 + i * .10, 1.21, -Z + .05], [wx - .30 + i * .10, 1.83, -Z + .05], .006, iron);
	// photograph of Pinu's mother, with a dry garland
	const photo = painting(384, 480, (g, w, h) => {
		const f = g.createRadialGradient(w / 2, h * .4, 20, w / 2, h / 2, h * .62);
		f.addColorStop(0, '#a08d6d'); f.addColorStop(1, '#3a2f22'); g.fillStyle = f; g.fillRect(0, 0, w, h);
		g.filter = 'blur(5px)'; g.fillStyle = '#241a13';
		g.beginPath(); g.ellipse(w / 2, h * .40, 74, 96, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * 1.02, 168, 190, 0, 0, 7); g.fill();
		g.fillStyle = '#8c6d50'; g.beginPath(); g.ellipse(w / 2, h * .42, 50, 68, 0, 0, 7); g.fill(); g.filter = 'none';
	});
	room.box(.30, .37, .022, wood, .08, 1.62, -Z + .015, { rot: [.05, 0, 0] });
	room.add(new THREE.PlaneGeometry(.24, .31).rotateX(.05), plain(0xffffff, .25, 0, { map: photo }), .08, 1.62, -Z + .031);
	const dry = plain(0x6b4413, .95);
	for (let i = 0; i <= 40; i++) { const u = i / 40, a = Math.PI * u; room.add(new THREE.IcosahedronGeometry(.012, 1), dry, .08 - Math.cos(a) * .15, 1.80 - Math.sin(a) * .20, -Z + .05, { solid: false }); }
	// cot along the right wall
	room.box(.80, .06, 1.75, wood, 1.26, .40, .70);
	for (const x of [.90, 1.62]) for (const z of [-.12, 1.52]) room.box(.07, .52, .07, wood, x, .26, z);
	room.box(.78, .09, 1.70, quilt, 1.26, .475, .70, { r: .045 });
	room.box(.52, .10, .30, plain(0x9c8f7c, .95), 1.26, .55, -.02 + .05, { r: .05 });
	// kitchen corner: shelf, pots, stove
	room.box(.95, .03, .26, wood, -1.18, 1.06, -Z + .14); room.box(.95, .03, .26, wood, -1.18, .70, -Z + .14);
	await Promise.all([
		room.prop('brass_pot_01', -1.45, 1.075, -Z + .15, { size: .17 }), room.prop('pot_enamel_01', -1.20, 1.075, -Z + .15, { size: .13 }), room.prop('brass_pot_02', -.94, 1.075, -Z + .15, { size: .12 }),
		room.prop('jug_01', -1.42, .715, -Z + .15, { size: .24 }), room.prop('wicker_basket_01', -1.0, .715, -Z + .15, { size: .16 }),
		room.prop('brass_pot_01', -1.42, 0, -Z + .30, { size: .42 }), room.prop('vintage_suitcase', 1.40, .0, -.62, { size: .30, turn: .4 }),
		room.prop('wooden_stool_01', -.30, 0, -.30, { size: .42 }), room.prop('vintage_oil_lamp', -.68, .70, .22, { size: .30, turn: .8 })]);
	// table, facing the camera side of the room
	room.box(1.10, .035, .62, wood, -.36, .682, .32, { r: .006 });
	for (const x of [-.86, .14]) for (const z of [.06, .58]) room.box(.05, .665, .05, wood, x, .333, z);
	for (const z of [.06, .58]) room.box(1.0, .08, .022, wood, -.36, .62, z);
	// Pinu's drawing: a crayon bus in the rain, and somebody standing beside the road
	const crayon = painting(1024, 720, (g, w, h) => {
		g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, h);
		const line = (pts, c, b, times = 3) => { for (let k = 0; k < times; k++) { g.strokeStyle = c; g.lineWidth = b; g.globalAlpha = .55; g.beginPath(); pts.forEach(([x, y], i) => { const X = x + 7 * noise2(i * 3 + k, 2), Y = y + 7 * noise2(i * 3 + k, 5); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); } g.globalAlpha = 1; };
		const fill = (x, y, W, H, c) => { for (let i = 0; i < H; i += 6) line([[x, y + i], [x + W, y + i + 5]], c, 7, 1); };
		fill(180, 250, 470, 190, '#a8261b'); line([[180, 250], [650, 245], [655, 440], [178, 442], [180, 250]], '#1d1a18', 8);
		for (let i = 0; i < 4; i++) { fill(210 + i * 104, 280, 74, 62, '#d8b843'); line([[210 + i * 104, 280], [284 + i * 104, 280], [284 + i * 104, 342], [210 + i * 104, 342], [210 + i * 104, 280]], '#1d1a18', 5); }
		for (const x of [280, 560]) line([...Array(20)].map((_, i) => [x + 42 * Math.cos(i / 3), 450 + 42 * Math.sin(i / 3)]), '#1d1a18', 9);
		line([[20, 505], [1000, 498]], '#4a4a46', 10); for (let i = 0; i < 46; i++) { const x = noise2(i, 71) * w * 1.3 - 100, y = noise2(i, 72) * 230; line([[x, y], [x - 12, y + 40]], '#2f5688', 4, 1); }
		line([[832, 500], [830, 330], [800, 420]], '#1b1f55', 10); line([[830, 340], [868, 410]], '#1b1f55', 10); line([...Array(14)].map((_, i) => [830 + 24 * Math.cos(i / 2), 304 + 27 * Math.sin(i / 2)]), '#1b1f55', 9); line([[842, 318], [838, 505]], '#111', 12, 4);
		g.fillStyle = '#1d1a18'; g.font = '700 62px "DejaVu Sans"'; g.fillText('13', 900, 470);
	});
	room.box(.30, .004, .22, plain(0xffffff, .9), -.33, .7035, .27, { r: .001 });
	room.add(new THREE.PlaneGeometry(.298, .21).rotateX(-Math.PI / 2).rotateY(Math.PI), plain(0xffffff, .9, 0, { map: crayon }), -.33, .7062, .27, { solid: false });
	[0xa8261b, 0x2f5688, 0xd8b843, 0x1d1a18, 0x2c6a3a].forEach((c, i) => room.rod([-.10 + i * .022, .706, .16 + (i % 2) * .05], [-.06 + i * .03, .706, .23 + (i % 3) * .03], .0042, plain(c, .7)));
	// the flame
	const flame = new THREE.SphereGeometry(.010, 16, 12); flame.scale(1, 2.6, 1);
	const f = room.add(flame, glow(60, 30, 9), -.68, .845, .22);
	const l = room.lamp([1, .60, .27], 2.6, -.68, .86, .22, .014, { near: .075 });
	room.moving.push(t => { l.light.intensity = l.power * (.90 + .16 * noise2(t * 6.3, 4) + .05 * noise2(t * 19, 8)); f.scale.y = .9 + .25 * noise2(t * 6.3, 4); });
	room.root.add(new THREE.HemisphereLight(0x3a4a58, 0x241a12, .10));
	room.lampAt = new THREE.Vector3(-.68, .85, .22);
	return room;
}
