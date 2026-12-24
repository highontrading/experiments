import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Room, glow, painting, plain, rng, surface } from './room.js';
import { WRITING, fonts, notebook, pencil, steam, teaGlass } from './props.js';
import { loadTexture, noise2 } from './util.js';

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

/**
 * Baba's watch room on top of the dam. The back wall with the window on the lake is z = -1.3; the desk stands at z .10, the chair behind it, so whoever sits there has the lake behind them.
 * What can be moved: world.night(n) picture of the lake outside (n lights under the water, or 'dusk', 'dawn', 'storm'), world.lantern(k) 0..1, world.phone.ring(t) / .rest(), world.phone.hand (the receiver),
 * world.chair, world.book (open notebook on the desk, hidden until you show it), world.tea, world.steam, world.shawl (on the chair), world.calendar, world.time(23.5) (the clock over the calendar), world.log (the register), world.view (which part of the lake picture stands in the window).
 */
export async function watchroom({ night = 1 } = {}) {
	const room = new Room(), H = 2.6;
	await fonts();	const [wall, floor, wood, planks] = await Promise.all([surface('blue_plaster_weathered', { metres: 2.2, color: 0xa9b4a4 }), surface('concrete_floor_worn_001', { metres: 2, color: 0x9a9184 }), surface('wood_table_worn', { metres: 1.0, color: 0x8a684c }), surface('green_rough_planks', { metres: 1.1, color: 0x9aa890 })]);
	const w0 = -.10, w1 = 1.25, y0 = 1.02, y1 = 2.02, back = -1.3;
	room.box(4.2, .06, 4.2, floor, 0, -.03, .6); room.box(4.2, .06, 4.2, wall, 0, H + .03, .6);
	room.box(4.2, y0, .2, wall, 0, y0 / 2, back - .1); room.box(4.2, H - y1, .2, wall, 0, (H + y1) / 2, back - .1); room.box(w0 + 2.1, y1 - y0, .2, wall, (w0 - 2.1) / 2, (y0 + y1) / 2, back - .1); room.box(2.1 - w1, y1 - y0, .2, wall, (w1 + 2.1) / 2, (y0 + y1) / 2, back - .1);
	for (const x of [-2.05, 2.05]) room.box(.1, H, 4.2, wall, x, H / 2, .6); room.box(4.2, H, .1, wall, 0, H / 2, 2.65);
	const FRAME = { solid: false };
	const mid = (w0 + w1) / 2;
	for (const [y, h] of [[y0 + .02, .07], [y1, .07]]) room.box(w1 - w0 + .14, h, .13, planks, mid, y, back - .02, FRAME); for (const x of [w0, mid, w1]) room.box(.065, y1 - y0, .11, planks, x, (y0 + y1) / 2, back - .03, FRAME);
	for (const x of [w0 + (mid - w0) / 2, mid + (mid - w0) / 2]) room.box(.022, y1 - y0, .04, planks, x, (y0 + y1) / 2, back - .05, FRAME); room.box(w1 - w0, .022, .04, planks, mid, (y0 + y1) / 2 + .12, back - .05, FRAME);
	room.box(w1 - w0 + .26, .04, .22, planks, mid, y0 - .03, back + .06, FRAME);
	const views = new Map(); let pane = null;
	// The lake is far away, so what you see of it depends only on the direction you look in: view = [x, y of the picture straight ahead, how wide the picture is (tangent of half its angle)]
	const outside = { map: { value: null }, view: { value: new THREE.Vector3(.5, .40, .40) }, light: { value: new THREE.Vector3(.55, .60, .68) } };
	pane = room.add(new THREE.PlaneGeometry(12, 9), new THREE.ShaderMaterial({ uniforms: outside, vertexShader: 'varying vec3 vAt; void main() { vAt = ( modelMatrix * vec4( position, 1. ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vAt, 1. ); }',
		fragmentShader: `varying vec3 vAt; uniform sampler2D map; uniform vec3 view, light; void main() { vec3 d = vAt - cameraPosition; vec2 q = d.xy / max( - d.z, .01 ), u = view.xy + q * .5 / vec2( view.z, view.z * 1.7778 ); u.x = 1. - abs( 1. - mod( u.x, 2. ) ); gl_FragColor = vec4( texture2D( map, vec2( u.x, clamp( u.y, .01, .99 ) ) ).rgb * light, 1. ); }` }), .5, 1.6, back - 1.2, { solid: false });
	pane.castShadow = pane.receiveShadow = false;
	// desk under the window, with the register, the lantern and the telephone
	const top = .77;
	room.box(1.75, .045, .72, wood, .55, top - .022, .10, { r: .006 }); for (const [a, b] of [[-.27, -.2], [1.37, -.2], [-.27, .4], [1.37, .4]]) room.box(.06, top - .04, .06, wood, a, (top - .04) / 2, b); room.box(1.6, .11, .03, wood, .55, top - .10, .43);
	const lantern = await room.prop('Lantern_01', .67, top, -.16, { size: .33, turn: .6 });
	const register = painting(512, 700, (g, w, h) => { g.fillStyle = '#d8cda9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,80,120,.45)'; for (let y = 70; y < h; y += 30) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); } g.fillStyle = '#1d2747'; const r = rng(4); g.font = 'italic 21px "DejaVu Serif"'; for (let y = 66, d = 1; y < h - 20; y += 30, d++) { g.fillText(`${d}   412.${Math.floor(r() * 9)} m`, 40, y); g.fillText('0', 400 + r() * 6, y); } });
	// the register: world.log can be moved; turn it by Math.PI for somebody who sits behind the desk
	const log = new THREE.Group(); log.position.set(.98, top, .20); log.rotation.y = .12; room.root.add(log);
	for (const s of [-1, 1]) room.add(new THREE.PlaneGeometry(.17, .235).rotateX(-Math.PI / 2), plain(0xffffff, .9, 0, { map: register }), s * .087, .022, 0, { parent: log, solid: false });
	room.box(.36, .020, .25, plain(0x3c1a14, .7), 0, .010, 0, { r: .004, parent: log, solid: false });
	const phone = telephone(room, .36, top, .16, -.12);
	// flame, moonlight through the window, and a little cold fill
	const at = new THREE.Vector3(.67, top + .155, -.16);
	const flame = room.add(new THREE.SphereGeometry(.013, 16, 12).scale(1, 1.9, .7), glow(150, 78, 24), at.x, at.y, at.z, { solid: false }); flame.castShadow = false;
	lantern.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material.transparent || /glass/i.test(o.material.name)) o.material = new THREE.MeshPhysicalMaterial({ color: 0xffd9a8, transparent: true, opacity: .14, roughness: .1, depthWrite: false }); } });
	const wick = room.lamp([1, .60, .26], 1.55, at.x - .05, at.y + .03, at.z + .06, .035, { near: .05, bounce: 1.2 });
	const moon = room.lamp([.52, .74, 1], 1.1, mid - .1, 1.75, back + .34, [.5, .3, .02], { near: .06, bounce: .4 });
	room.lamp([.62, .78, 1], .55, -.75, 1.95, 1.75, .25, { near: .1, bounce: 0 });
	room.root.add(new THREE.HemisphereLight(0x31454f, 0x18120c, .20));
	// Baba's chair, his shawl, the tea he did not finish
	const chair = await room.prop('painted_wooden_chair_01', .30, 0, -.62, { size: .94, turn: 0 }), woolly = await surface('quatrefoil_jacquard_fabric', { metres: .5, color: 0x6a5a48 });
	// the shawl hangs over the back of the chair in folds, longer in front than behind, one end slipping down
	const sheet = new THREE.PlaneGeometry(.40, .84, 90, 90), sp = sheet.attributes.position;
	for (let i = 0; i < sp.count; i++) {
		const x = sp.getX(i), v = .5 - sp.getY(i) / .84, d = (v - .40) * .84, far = Math.min(1, Math.abs(d) * 6), fold = Math.sin(x * 62 + 1.7 * Math.sin(d * 5) + (d > 0 ? 0 : 1.4)) * .6 + .4 * Math.sin(x * 121 + d * 9 + 2);
		sp.setXYZ(i, x * (1 - .24 * far - .10 * Math.abs(d)) + .05 * d, -Math.abs(d) * (1 + .22 * x) - .018 * Math.abs(x * 5) ** 2 * (1 - far) - .003 * fold, Math.sign(d) * (.024 * Math.min(1, Math.abs(d) * 25)) + .016 * fold * far + .05 * d * d);
	}
	sheet.computeVertexNormals();
	chair.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setHex(0x9a7352); } });
	const wool = woolly.clone(); wool.map = null; wool.color.set(0x5d4f40); wool.side = THREE.DoubleSide; const shawl = room.add(sheet, wool, .30, .955, -.83, { solid: false });
	const tea = teaGlass(); tea.position.set(.80, top + .048, .12); room.root.add(tea); const mist = steam({ width: .09, height: .22, strength: .55 }); mist.position.set(.80, top + .085, .12); room.root.add(mist); room.moving.push(t => mist.setTime(t));
	// June 1998 on the wall, and a clock above it
	const month = painting(700, 980, (g, w, h) => { g.fillStyle = '#cfc5a2'; g.fillRect(0, 0, w, h); const sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, '#8aa0a0'); sky.addColorStop(1, '#c8b890'); g.fillStyle = sky; g.fillRect(30, 30, w - 60, 390); g.fillStyle = '#4c5f4c'; g.beginPath(); g.moveTo(30, 420); g.lineTo(30, 270); g.lineTo(200, 170); g.lineTo(340, 290); g.lineTo(500, 200); g.lineTo(w - 30, 300); g.lineTo(w - 30, 420); g.fill(); g.fillStyle = '#6f8f92'; g.fillRect(30, 350, w - 60, 70); g.fillStyle = '#8c1d14'; g.textAlign = 'center'; g.font = '700 74px FreeSerif'; g.fillText('JUNE 1998', w / 2, 510); g.font = '700 34px FreeSans'; ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => g.fillText(d, 85 + i * 88, 570)); g.fillStyle = '#26221c'; g.font = '700 50px FreeSans'; for (let d = 1; d <= 30; d++) { const k = d, x = 85 + (k % 7) * 88, y = 640 + Math.floor(k / 7) * 76; g.fillText(d, x, y); if (d === 14) { g.strokeStyle = '#a3130f'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y - 17, 42, 36, .1, 0, 7); g.stroke(); } } const e = rng(8); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(90,60,20,${.02 + .06 * e()})`; const s = 10 + 90 * e() ** 3; g.beginPath(); g.ellipse(e() * w, e() * h, s, s * e(), 0, 0, 7); g.fill(); } });
	const calendar = room.add(new THREE.PlaneGeometry(.40, .56), plain(0xffffff, .85, 0, { map: month }), -.62, 1.62, back + .012, { solid: false }); room.box(.42, .014, .012, wood, -.62, 1.905, back + .014, { solid: false });
	// a round clock in a wooden ring; world.time(hours) sets the hands
	const clock = new THREE.Group(), oc = { parent: clock, solid: false }; clock.position.set(-.62, 2.16, back + .01); room.root.add(clock);
	const dialFace = painting(512, 512, (g, w) => { g.fillStyle = '#cbbf9b'; g.fillRect(0, 0, w, w); const e = rng(12); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,55,20,${.03 * e()})`; g.beginPath(); g.arc(e() * w, e() * w, 20 + 90 * e(), 0, 7); g.fill(); } g.fillStyle = '#1c1712'; for (let i = 0; i < 60; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 30); g.fillRect(-2, -236, i % 5 ? 3 : 7, i % 5 ? 12 : 22); g.restore(); } g.font = '700 58px FreeSerif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) g.fillText(i, 256 + 182 * Math.sin(i * Math.PI / 6), 260 - 182 * Math.cos(i * Math.PI / 6)); });
	room.add(new THREE.CircleGeometry(.125, 48), plain(0xffffff, .6, 0, { map: dialFace }), 0, 0, .03, oc); room.add(new THREE.TorusGeometry(.135, .018, 14, 60), wood, 0, 0, .025, oc); room.add(new THREE.CylinderGeometry(.13, .13, .03, 40).rotateX(Math.PI / 2), wood, 0, 0, .012, oc);
	const hands = [[.066, .009], [.100, .006]].map(([l, w], i) => { const h = new THREE.Group(); h.position.z = .034 + i * .003; clock.add(h); room.box(w, l + .02, .002, plain(0x14100c, .5), 0, l / 2 - .01, 0, { parent: h, solid: false, r: .001 }); return h; });
	const time = h => { hands[0].rotation.z = -h % 12 / 12 * 2 * Math.PI; hands[1].rotation.z = -(h % 1) * 2 * Math.PI; };
	// the notebook from the drawer, open on the desk in front of the chair (it lies for a reader who sits behind the desk, so its top points to the room)
	const book = notebook(WRITING.zeros, WRITING.zeros); book.position.set(.02, top, .02); book.rotation.y = Math.PI; book.visible = false; room.root.add(book);
	const pen = pencil(); pen.visible = false; room.root.add(pen);
	const rest = phone.hand.position.clone();
	const world = Object.assign(room, { log, time, phone, flame, chair, shawl, tea, steam: mist, calendar, clock, book, pencil: pen, desk: top, exposure: 2.0, view: outside.view.value, windowAt: new THREE.Vector3(mid, 1.5, back),
		async night(n) { const f = typeof n === 'number' ? String(n).padStart(2, '0') : n; if (!views.has(f)) views.set(f, await loadTexture(`baked/lake-${f}.jpg`, { srgb: true, repeat: false }).catch(() => null)); outside.map.value = views.get(f); const day = n === 'dawn' ? [1, .72, .52, 5] : n === 'dusk' ? [.55, .66, 1, 2.4] : [.52, .74, 1, 1.1]; moon.light.color.setRGB(day[0], day[1], day[2]); moon.power = moon.light.intensity = day[3]; },
		lantern(k) { world.oil = k; }, oil: 1 });
	room.moving.push(t => { const f = world.oil * (.93 + .10 * noise2(t * 5.1, 2) + .04 * noise2(t * 17, 7)); wick.light.intensity = 1.55 * f; wick.light.visible = f > .01; flame.visible = f > .01; flame.scale.y = .7 + .35 * noise2(t * 5.1, 2) + .1 * world.oil; flame.material.color.setRGB(150 * world.oil, 78 * world.oil, 24 * world.oil); room.dim = .25 + .75 * world.oil; });
	/** The bell shakes the receiver: call it from tick with the time since the ringing began. Two rings, then a pause. */
	phone.ring = t => { const c = ((t % 2.4) + 2.4) % 2.4, on = t >= 0 && (c < .42 || (c > .62 && c < 1.04)); phone.hand.position.copy(rest); phone.hand.rotation.set(0, 0, 0); if (on) { phone.hand.position.y += .0022 * Math.abs(Math.sin(t * 95)); phone.hand.rotation.set(.012 * Math.sin(t * 120), .010 * Math.sin(t * 101), .016 * Math.sin(t * 133)); } return on; };
	phone.rest = () => { if (phone.hand.parent !== phone.group) phone.group.add(phone.hand); phone.hand.visible = true; phone.ring(-1); };
	const seat = chair.position.clone(), shawlAt = shawl.position.clone();
	/** Put the glass of tea somewhere on the desk, steaming (k = 1) or cold. */
	world.serve = (x, z, k = 1) => { tea.visible = true; mist.visible = k > 0; tea.position.set(x, top + .048, z); mist.position.set(x, top + .085, z); };
	world.reset = () => { phone.rest(); world.lantern(1); book.visible = pen.visible = false; tea.visible = mist.visible = false; shawl.visible = true; chair.visible = true; chair.position.copy(seat); shawl.position.copy(shawlAt); log.position.set(.98, top, .20); log.rotation.y = .12; tea.position.set(.80, top + .048, .12); mist.position.set(.80, top + .085, .12); world.exposure = 2.0; room.dim = 1; world.view.set(.5, .40, .40); time(23.2); };
	await world.night(night); world.reset();
	return world;
}
