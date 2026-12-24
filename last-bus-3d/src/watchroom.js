import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Room, glow, painting, plain, rng, surface } from './room.js';
import { loadTexture } from './util.js';

/** The old black telephone. Its wire ends in the air. */
export function telephone(room, x, y, z, turn = 0) {
	const g = new THREE.Group(), o = { parent: g, solid: false }, black = new THREE.MeshPhysicalMaterial({ color: 0x0b0a0a, roughness: .28, clearcoat: .5, clearcoatRoughness: .25 }), steel = plain(0xb0aca4, .3, .9);
	const side = new THREE.Shape(); side.moveTo(-.095, 0); side.lineTo(.105, 0); side.lineTo(.105, .022); side.bezierCurveTo(.090, .050, .045, .100, .010, .118); side.lineTo(-.060, .118); side.bezierCurveTo(-.080, .110, -.092, .050, -.095, .022); side.lineTo(-.095, 0);
	const body = new THREE.ExtrudeGeometry(side, { depth: .150, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 6, curveSegments: 24, steps: 10 });
	const p = body.attributes.position; body.translate(0, 0, -.075);
	for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1.18 - 2.6 * Math.max(0, p.getY(i))));
	body.rotateY(-Math.PI / 2); body.computeVertexNormals(); room.add(body, black, 0, .012, 0, o);
	// dial, on the slope at the front
	const dial = new THREE.Group(); dial.position.set(0, .099, .083); dial.rotation.x = -.78; g.add(dial);
	const face = painting(512, 512, (c, w) => { c.fillStyle = '#d9d0b4'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = '#1b1714'; c.font = '700 44px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { const a = -1.05 - i * .50; c.fillText((i + 1) % 10, 256 + 186 * Math.cos(a), 256 + 186 * Math.sin(a)); } });
	const d = { parent: dial, solid: false };
	room.add(new THREE.CylinderGeometry(.052, .054, .010, 64).rotateX(Math.PI / 2), black, 0, 0, 0, d); room.add(new THREE.CircleGeometry(.049, 64), plain(0xffffff, .6, 0, { map: face }), 0, 0, .0056, d);
	const wheel = new THREE.Shape(); wheel.absarc(0, 0, .046, 0, Math.PI * 2); for (let i = 0; i < 10; i++) { const a = 1.05 + i * .50, h = new THREE.Path(); h.absarc(.0345 * Math.cos(a), .0345 * Math.sin(a), .0072, 0, Math.PI * 2); wheel.holes.push(h); }
	room.add(new THREE.ExtrudeGeometry(wheel, { depth: .002, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0008, bevelSegments: 2, curveSegments: 24 }), steel, 0, 0, .009, d); room.add(new THREE.CylinderGeometry(.018, .018, .004, 32).rotateX(Math.PI / 2), plain(0xcfc6aa, .6), 0, 0, .0125, d);
	// cradle and receiver
	for (const s of [-1, 1]) for (const k of [-1, 1]) room.box(.016, .036, .012, black, s * .046, .142, -.026 + k * .030, { ...o, r: .005 });
	const hand = new THREE.Group(); hand.position.set(0, .165, -.026); g.add(hand); const h = { parent: hand, solid: false };
	room.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.088, .004, 0], [-.06, .022, 0], [0, .029, 0], [.06, .022, 0], [.088, .004, 0]].map(q => new THREE.Vector3(...q))), 40, .0135, 20), black, 0, 0, 0, h);
	for (const s of [-1, 1]) room.add(new THREE.LatheGeometry([[0, -.030], [.027, -.030], [.031, -.024], [.029, -.010], [.018, .006], [0, .012]].map(q => new THREE.Vector2(...q)), 36).rotateZ(s * .32), black, s * .094, -.002, 0, h);
	// the cord, and the wire that somebody cut
	const cord = []; for (let i = 0; i <= 260; i++) { const t = i / 260, a = t * 2 * Math.PI * 34; cord.push(new THREE.Vector3(-.098 - .055 * Math.sin(t * Math.PI) + .006 * Math.cos(a), .150 * (1 - t) ** 1.6 + .012, -.026 - .05 * t + .006 * Math.sin(a))); }
	room.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 900, .0021, 6), black, 0, 0, 0, o);
	room.pipe([[.04, .02, -.10], [.12, .006, -.14], [.20, .006, -.09], [.25, .006, .02], [.235, .010, .08]], .0032, black, { ...o, tension: .5 });
	for (const [a, b, c] of [[.004, .006, 0xb5652a], [-.004, .004, 0xb5652a], [.001, .010, 0xc7b48a]]) room.rod([.235, .010, .08], [.235 + a, .010 + b, .098], .0009, plain(c, .35, .8), o);
	g.position.set(x, y, z); g.rotation.y = turn; room.root.add(g);
	return { group: g, hand };
}

/** Baba's watch room on top of the dam. Back wall with the window on the lake at z = -1.3. */
export async function watchroom() {
	const room = new Room(), H = 2.6;
	const [wall, floor, wood, planks] = await Promise.all([surface('blue_plaster_weathered', { metres: 2.2, color: 0xa9b4a4 }), surface('concrete_floor_worn_001', { metres: 2, color: 0x9a9184 }), surface('wood_table_worn', { metres: 1.0, color: 0x8a684c }), surface('green_rough_planks', { metres: 1.1, color: 0x9aa890 })]);
	const w0 = -.10, w1 = 1.25, y0 = 1.02, y1 = 2.02, back = -1.3;
	room.box(4.2, .06, 4.2, floor, 0, -.03, .6); room.box(4.2, .06, 4.2, wall, 0, H + .03, .6);
	room.box(4.2, y0, .2, wall, 0, y0 / 2, back - .1); room.box(4.2, H - y1, .2, wall, 0, (H + y1) / 2, back - .1); room.box(w0 + 2.1, y1 - y0, .2, wall, (w0 - 2.1) / 2, (y0 + y1) / 2, back - .1); room.box(2.1 - w1, y1 - y0, .2, wall, (w1 + 2.1) / 2, (y0 + y1) / 2, back - .1);
	for (const x of [-2.05, 2.05]) room.box(.1, H, 4.2, wall, x, H / 2, .6); room.box(4.2, H, .1, wall, 0, H / 2, 2.65);
	const FRAME = { solid: false };
	const mid = (w0 + w1) / 2;
	for (const [y, h] of [[y0 + .02, .07], [y1, .07]]) room.box(w1 - w0 + .14, h, .13, planks, mid, y, back - .02, FRAME); for (const x of [w0, mid, w1]) room.box(.065, y1 - y0, .11, planks, x, (y0 + y1) / 2, back - .03, FRAME);
	for (const x of [w0 + (mid - w0) / 2, mid + (mid - w0) / 2]) room.box(.022, y1 - y0, .04, planks, x, (y0 + y1) / 2, back - .05, FRAME); room.box(w1 - w0, .022, .04, planks, mid, (y0 + y1) / 2 + .12, back - .05, FRAME);
	room.box(w1 - w0 + .26, .04, .22, planks, mid, y0 - .03, back + .06, FRAME);
	const view = await loadTexture('baked/lake.jpg', { srgb: true, repeat: false }).catch(() => null);
	if (view) { const b = room.add(new THREE.PlaneGeometry(2.9, 2.9 * 16 / 9), new THREE.MeshBasicMaterial({ map: view, color: new THREE.Color(.55, .60, .68) }), .10, 1.86, back - 2.4, { solid: false }); b.castShadow = b.receiveShadow = false; }
	// desk under the window, with the register, the lantern and the telephone
	const top = .77;
	room.box(1.75, .045, .72, wood, .55, top - .022, .10, { r: .006 }); for (const [a, b] of [[-.27, -.2], [1.37, -.2], [-.27, .4], [1.37, .4]]) room.box(.06, top - .04, .06, wood, a, (top - .04) / 2, b); room.box(1.6, .11, .03, wood, .55, top - .10, .43);
	const lantern = await room.prop('Lantern_01', .67, top, -.16, { size: .33, turn: .6 });
	const page = painting(512, 700, (g, w, h) => { g.fillStyle = '#d8cda9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,80,120,.45)'; for (let y = 70; y < h; y += 30) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); } g.fillStyle = '#1d2747'; const r = rng(4); g.font = 'italic 21px "DejaVu Serif"'; for (let y = 66, d = 1; y < h - 20; y += 30, d++) { g.fillText(`${d}   412.${Math.floor(r() * 9)} m`, 40, y); g.fillText('0', 400 + r() * 6, y); } });
	for (const s of [-1, 1]) { const p = room.add(new THREE.PlaneGeometry(.17, .235).rotateX(-Math.PI / 2), plain(0xffffff, .9, 0, { map: page }), .98 + s * .087, top + .022, .20, { solid: false }); p.rotation.set(0, .12, 0); }
	room.box(.36, .020, .25, plain(0x3c1a14, .7), .98, top + .010, .20, { r: .004, rot: [0, .12, 0] });
	const phone = telephone(room, .36, top, .16, -.12);
	// flame, moonlight through the window, and a little cold fill
	const at = new THREE.Vector3(.67, top + .155, -.16);
	const flame = room.add(new THREE.SphereGeometry(.013, 16, 12).scale(1, 1.9, .7), glow(150, 78, 24), at.x, at.y, at.z, { solid: false }); flame.castShadow = false;
	lantern.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material.transparent || /glass/i.test(o.material.name)) o.material = new THREE.MeshPhysicalMaterial({ color: 0xffd9a8, transparent: true, opacity: .14, roughness: .1, depthWrite: false }); } });
	room.lamp([1, .60, .26], 1.55, at.x - .05, at.y + .03, at.z + .06, .035, { near: .05, bounce: 1.2 });
	room.lamp([.52, .74, 1], 1.1, mid - .1, 1.75, back + .34, [.5, .3, .02], { near: .06, bounce: .4 });
	room.lamp([.62, .78, 1], .55, -.75, 1.95, 1.75, .25, { near: .1, bounce: 0 });
	room.root.add(new THREE.HemisphereLight(0x31454f, 0x18120c, .20));
	return Object.assign(room, { phone, flame });
}
