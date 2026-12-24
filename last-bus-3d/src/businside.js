import * as THREE from 'three';
import { loadTexture } from './util.js';
import { Room, glow, nightGlass, wetGlass, noise2, painting, plain, surface } from './room.js';

const FLOOR = .66, HALF = 1.24, ROOF = 2.78, BACK = -9.7;

/** Seat rows, front to back. A sitting person's hips go at (side * .52 or .90, FLOOR + .46, row z). */
export const ROWS = [...Array(8)].map((_, i) => -2.75 - i * .80);

/** Inside bus 4417. Same axes as the outside of the bus: front bumper at z = 0, facing +z, driver on -x. */
export async function busInside({ clock = '11:52' } = {}) {
	const room = new Room();
	const [green, cream, steelFloor, rexine, wornSteel, wood, blanket] = await Promise.all([
		surface('rusty_painted_metal', { metres: 1.6, color: 0x7fae9c, rough: .8 }), surface('painted_plaster_wall', { metres: 2.2, color: 0xe6d6ae, rough: .75, bump: .5 }),
		surface('metal_plate', { metres: .7, color: 0x5d5650, rough: .55, metal: .25 }), surface('leather_red_03', { metres: .55, color: 0x5fae9a, rough: .8 }),
		surface('green_metal_rust', { metres: 1, color: 0xb9b2a4, rough: .55, metal: .75 }), surface('wood_table_worn', { metres: 1, color: 0x9a7a5a }), surface('fabric_leather_02', { metres: .6, color: 0x4a3a30 })]);
	// Rexine on the scan is red: keep its grain, lose its colour.
	rexine.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
		float grain = dot( texture2D( map, vMapUv ).rgb, vec3( .5, .3, .2 ) );
		diffuseColor.rgb = vec3( .055, .15, .125 ) * ( .35 + 4.2 * grain );`); };
	rexine.color.set(0x2e5a4e);
	const chrome = plain(0xa8a49a, .32, .9), black = plain(0x14120f, .6), rubber = plain(0x0b0b0b, .7);

	// shell
	room.box(HALF * 2, .06, 9.8, steelFloor, 0, FLOOR - .03, -4.9);
	room.box(HALF * 2, .05, 9.8, cream, 0, ROOF + .025, -4.9);
	for (const s of [-1, 1]) {
		room.box(.05, 1.62 - FLOOR, 9.8, green, s * (HALF - .02), (1.62 + FLOOR) / 2, -4.9);
		room.box(.05, ROOF - 2.36, 9.8, cream, s * (HALF - .02), (ROOF + 2.36) / 2, -4.9);
		room.box(.30, .05, 9.8, cream, s * (HALF - .12), ROOF - .09, -4.9, { rot: [0, 0, -s * .75] });
		room.box(.07, .035, 8.1, wornSteel, s * (HALF - .055), 1.625, -5.7);
		for (let i = 0; i <= 7; i++) {
			const z = -1.68 - i * 1.12;
			room.box(.06, .76, .12, green, s * (HALF - .02), 1.99, z);
			if (i === 7) continue;
			const mid = z - .56;
			room.add(new THREE.PlaneGeometry(1.0, .74).rotateY(-s * Math.PI / 2), nightGlass(), s * (HALF - .012), 1.99, mid);
			for (const k of [.18, .42]) room.rod([s * (HALF - .05), 1.64 + k, z], [s * (HALF - .05), 1.64 + k, z - 1.12], .008, chrome);
			// sliding frame, not quite shut
			room.box(.018, .74, .024, wornSteel, s * (HALF - .035), 1.99, mid + .12 * Math.sin(i * 3 + s));
			room.box(.018, .022, 1.0, wornSteel, s * (HALF - .035), 2.352, mid);
		}
	}
	room.box(HALF * 2, ROOF - FLOOR, .05, green, 0, (ROOF + FLOOR) / 2, BACK);
	room.add(new THREE.PlaneGeometry(1.5, .55), nightGlass(), 0, 2.02, BACK + .035);
	for (let i = 0; i < 9; i++) room.box(HALF * 2 - .3, .022, .05, wornSteel, 0, ROOF - .008, -1.12 - i * 1.02);

	// seats
	for (const z of ROWS) for (const s of [-1, 1]) {
		const x = s * .74, w = .88;
		for (const k of [-1, 1]) {
			room.box(w / 2 - .012, .13, .44, rexine, x + k * w / 4, FLOOR + .42, z + .02, { r: .055 });
			room.box(w / 2 - .012, .60, .10, rexine, x + k * w / 4, FLOOR + .76, z - .24, { r: .045, rot: [-.14, 0, 0] });
		}
		room.box(w, .54, .014, green, x, FLOOR + .75, z - .305, { rot: [-.14, 0, 0] });
		room.pipe([[x - w / 2, FLOOR + .45, z - .20], [x - w / 2, FLOOR + 1.0, z - .29], [x - w / 2 + .05, FLOOR + 1.14, z - .31], [x + w / 2 - .05, FLOOR + 1.14, z - .31], [x + w / 2, FLOOR + 1.0, z - .29], [x + w / 2, FLOOR + .45, z - .20]], .013, chrome);
		for (const k of [-1, 1]) for (const d of [-.18, .20]) room.rod([x + k * (w / 2 - .03), FLOOR, z + d], [x + k * (w / 2 - .03), FLOOR + .38, z + d], .014, black);
	}
	// rails, straps and the bell cord
	for (const s of [-1, 1]) {
		room.rod([s * .36, 2.52, -1.6], [s * .36, 2.52, -9.4], .015, chrome);
		for (let z = -1.7; z > -9.5; z -= 1.52) room.rod([s * .36, 2.52, z], [s * .36, ROOF, z], .009, chrome);
		for (const r of [1, 4]) room.rod([s * .30, FLOOR, ROWS[r] - .30], [s * .36, 2.52, ROWS[r] - .30], .016, chrome);
		// luggage rack
		for (let k = 0; k < 4; k++) room.rod([s * (.80 + k * .13), 2.44 + .0 * k, -2.2], [s * (.80 + k * .13), 2.44, -9.4], .008, chrome);
		for (let z = -2.2; z > -9.5; z -= .9) room.pipe([[s * .78, 2.52, z], [s * .79, 2.44, z], [s * 1.20, 2.44, z]], .009, chrome);
		room.rod([s * .78, 2.52, -2.2], [s * .78, 2.52, -9.4], .008, chrome);
	}
	const cord = [];
	for (let i = 0; i <= 16; i++) cord.push([.06, 2.70 - .035 * Math.sin((i % 2) * Math.PI / 2 + .3), -1.2 - i * .5]);
	room.pipe(cord, .005, plain(0xa58a5a, .9), { tension: .5 });
	const brass = plain(0x9a6d25, .30, .95);
	room.add(new THREE.LatheGeometry([[0, .055], [.012, .055], [.020, .048], [.030, .022], [.048, 0], [.044, -.002], [.026, .018], [0, .040]].map(p => new THREE.Vector2(...p)), 40), brass, .06, 2.62, -1.12);
	await Promise.all([
		room.prop('vintage_suitcase', 1.0, 2.45, -3.6, { turn: 1.57, size: .2 }), room.prop('wicker_basket_01', -1.0, 2.45, -4.4, { size: .22 }),
		room.prop('cardboard_box_01', 1.0, 2.45, -5.6, { turn: .3, size: .22 }), room.prop('wooden_crate_01', -1.0, 2.45, -6.6, { turn: 1.5, size: .2 })]);

	// bulbs in wire cages
	const bulbs = [-1.95, -4.35, -6.75, -8.9], bulbMat = glow(16, 10, 5);
	bulbs.forEach((z, i) => {
		room.add(new THREE.CylinderGeometry(.06, .07, .03, 24), wornSteel, 0, ROOF - .015, z, { solid: false });
		room.add(new THREE.SphereGeometry(.032, 20, 14), bulbMat, 0, ROOF - .08, z);
		for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; room.pipe([[Math.cos(a) * .062, ROOF - .03, z + Math.sin(a) * .062], [Math.cos(a) * .058, ROOF - .10, z + Math.sin(a) * .058], [0, ROOF - .14, z], [-Math.cos(a) * .058, ROOF - .10, z - Math.sin(a) * .058], [-Math.cos(a) * .062, ROOF - .03, z - Math.sin(a) * .062]], .0022, wornSteel).castShadow = false; }
		const l = room.lamp([1, .68, .37], i === 2 ? 1.2 : 2.3, 0, ROOF - .10, z, .03, { map: 1024 });
		if (i === 2) room.moving.push(t => { l.light.intensity = l.power * (noise2(t * 17, 77) > .72 ? .35 : 1); });
	});

	// --- the driver's end
	room.box(HALF * 2, 1.42 - FLOOR, .06, green, 0, (1.42 + FLOOR) / 2, -.10);
	room.box(HALF * 2 - .06, .10, .36, black, 0, 1.40, -.28, { r: .04 });
	for (const s of [-1, 1]) {
		room.add(new THREE.PlaneGeometry(1.10, .88).rotateY(Math.PI), wetGlass(), s * .585, 1.93, -.075).castShadow = false;
		room.box(.05, .96, .06, green, s * (HALF - .05), 1.92, -.10);
		for (const y of [1.475, 2.385]) room.box(1.14, .03, .035, rubber, s * .585, y, -.10);
	}
	const road = await loadTexture('baked/plates/road.jpg', { srgb: true, repeat: false });
	room.add(new THREE.PlaneGeometry(4.32, 7.67).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: road, color: new THREE.Color(.55, .55, .55) }), -.55, 1.62, 3.2);
	room.box(.07, .96, .07, green, 0, 1.92, -.11);
	room.box(HALF * 2, ROOF - 2.38, .08, cream, 0, (ROOF + 2.38) / 2, -.13);
	const rule = painting(2048, 360, (g, w, h) => {
		g.fillStyle = '#d9c795'; g.fillRect(0, 0, w, h);
		for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(60,40,20,${.05 * noise2(i, 3)})`; g.fillRect(noise2(i * 1.7, 1) * w * 1.3 - 200, noise2(i * 1.3, 9) * h * 1.3 - 40, 4 + 60 * noise2(i, 5), 2 + 4 * noise2(i, 8)); }
		g.strokeStyle = '#7d1712'; g.lineWidth = 12; g.strokeRect(26, 26, w - 52, h - 52);
		g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a1510'; g.font = '700 168px "DejaVu Sans Condensed", "DejaVu Sans"';
		g.fillText('NEVER STOP AT MILESTONE 13', w / 2, h / 2 + 6, w - 190);
		// brush strokes worn thin
		g.globalCompositeOperation = 'source-atop';
		for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(217,199,149,${.35 * noise2(i, 33)})`; g.fillRect(w * (noise2(i * 2.1, 31) * 1.3 - .15), h * noise2(i * 3.3, 32), 3 + 34 * noise2(i, 34), 1.5 + 2 * noise2(i, 35)); }
	});
	room.add(new THREE.PlaneGeometry(1.50, .264).rotateY(Math.PI), plain(0xffffff, .55, 0, { map: rule }), -.30, 2.575, -.178);
	// clock
	const [hh, mm] = clock.split(':').map(Number);
	const face = painting(512, 512, (g, w) => {
		g.fillStyle = '#e2d6b4'; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2);
		g.fillStyle = g.strokeStyle = '#17130e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 54px "DejaVu Serif"';
		for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(i, Math.sin(a) * 182, -Math.cos(a) * 182); }
		for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-2, -238, i % 5 ? 3 : 7, i % 5 ? 12 : 20); g.restore(); }
		const hand = (a, l, b) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-b, 26); g.lineTo(-b * .5, -l); g.lineTo(b * .5, -l); g.lineTo(b, 26); g.fill(); g.restore(); };
		hand((hh % 12 + mm / 60) * Math.PI / 6, 118, 11); hand(mm * Math.PI / 30, 192, 7);
		g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
	});
	room.add(new THREE.CylinderGeometry(.125, .125, .05, 48).rotateX(Math.PI / 2), brass, .72, 2.575, -.185);
	room.add(new THREE.CircleGeometry(.110, 48).rotateY(Math.PI), plain(0xffffff, .35, 0, { map: face }), .72, 2.575, -.2115);
	// inside mirror
	room.box(.40, .13, .025, black, .10, 2.27, -.22, { r: .012, rot: [.18, 0, 0] });
	room.add(new THREE.PlaneGeometry(.37, .105).rotateY(Math.PI).rotateX(.18), plain(0x3a4144, .08, 1), .10, 2.268, -.236);
	// garland of marigolds along the top of the windscreen
	const marigold = [plain(0xb8560c, .9), plain(0xa87f0e, .9)];
	for (let i = 0; i <= 64; i++) { const u = i / 64, x = -1.05 + 2.1 * u, sag = .055 * Math.abs(Math.sin(u * Math.PI * 3)); room.add(new THREE.IcosahedronGeometry(.017, 1), marigold[(i >> 2) & 1], x, 2.40 - sag, -.165 + .006 * Math.sin(i * 2.4), { solid: false }); }
	// engine cover between driver and door
	room.box(.72, .62, 1.15, green, .10, FLOOR + .31, -.92, { r: .09 });
	room.box(.60, .03, .98, blanket, .10, FLOOR + .635, -.92, { r: .014 });
	room.pipe([[-.12, FLOOR + .30, -1.02], [-.16, FLOOR + .66, -1.02], [-.14, FLOOR + .86, -.98]], .011, chrome);
	room.add(new THREE.SphereGeometry(.028, 20, 14), black, -.14, FLOOR + .87, -.98, { solid: false });
	// driver's seat, wheel, dials
	const dx = -.68;
	room.box(.50, .13, .46, rexine, dx, FLOOR + .43, -1.16, { r: .055 });
	room.box(.50, .52, .11, rexine, dx, FLOOR + .74, -1.44, { r: .05, rot: [-.10, 0, 0] });
	room.box(.38, .36, .38, black, dx, FLOOR + .18, -1.18);
	const wheel = new THREE.Group();
	wheel.position.set(dx, FLOOR + .80, -.62); wheel.rotation.x = -.95 - Math.PI / 2 + Math.PI / 2;
	room.root.add(wheel);
	const o = { parent: wheel, solid: false };
	room.add(new THREE.TorusGeometry(.235, .0155, 16, 72), plain(0x1a1613, .35), 0, 0, 0, o);
	for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) room.rod([0, 0, -.03], [Math.cos(a) * .232, Math.sin(a) * .232, 0], .008, chrome, o);
	room.add(new THREE.CylinderGeometry(.045, .05, .03, 32).rotateX(Math.PI / 2), plain(0x1a1613, .35), 0, 0, -.02, o);
	room.rod([dx, FLOOR + .80, -.62], [dx, FLOOR + .35, -.26], .022, black);
	const dial = painting(256, 256, g => {
		g.fillStyle = '#0b0a08'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = '#e8c878'; g.lineWidth = 5;
		for (let i = 0; i <= 10; i++) { const a = -2.3 + i * .46; g.beginPath(); g.moveTo(Math.sin(a) * 104, -Math.cos(a) * 104); g.lineTo(Math.sin(a) * 86, -Math.cos(a) * 86); g.stroke(); }
		g.strokeStyle = '#d8481e'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(-52, -62); g.stroke();
	});
	for (const [x, r] of [[dx - .17, .055], [dx, .072], [dx + .17, .055]]) {
		room.add(new THREE.TorusGeometry(r, .007, 10, 40).rotateX(-.6), chrome, x, 1.455, -.455, { solid: false });
		room.add(new THREE.CircleGeometry(r, 40).rotateY(Math.PI).rotateX(.6), new THREE.MeshBasicMaterial({ map: dial, color: new THREE.Color(1.1, .62, .26) }), x, 1.455, -.455);
	}
	room.box(.62, .14, .10, black, dx, 1.44, -.40, { r: .04, rot: [.6, 0, 0] });
	// the dials light the driver from below, the headlights throw a little cold light back through the glass
	room.lamp([1, .60, .30], .16, dx, 1.52, -.50, .06, { map: 512, bounce: 0 });
	room.lamp([.62, .78, 1], .55, -.2, 1.75, .6, [.8, .2, .05], { map: 512, bounce: 0 }).light.castShadow = false;
	room.driver = new THREE.Vector3(dx, FLOOR + .57, -1.22);
	room.floor = FLOOR;
	room.root.add(new THREE.HemisphereLight(0x5a4a38, 0x2a2018, .10));
	return room;
}
