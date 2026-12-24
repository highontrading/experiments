import * as THREE from 'three';
import { Room, glow, nightGlass, painting, plain, surface } from './room.js';
import { fbm2, loadTexture, mix, noise2, rng, smooth } from './util.js';
import { SKIES, rainfall, scatter, skyDome } from './shore.js';
import { treeCards } from './village.js';
import * as P from './props.js';

const o = { solid: false };

/** Wrap a Room as a world for the lake camera, so that the air in it can glow. */
export function indoors(film, room, { air = [0, 0, 0], mist = 3, exposure = 1.6, dust = 0, baking = true, ...more } = {}) {
	const world = { kind: 'lake', room, root: room.root, air: room.root, under: new THREE.Group(), water: film.waterMesh(), ceiling: film.ceilingMesh(), nowater: true, baking, stage: room.root, mist, dust, exposure, home: exposure,
		glows: { air: [], water: [] }, base: [], airLight: new THREE.Vector3(...air), waterLight: new THREE.Vector3(), get lamps() { return room.lamps; }, setTime: (...a) => room.setTime(...a), ...more };
	return world;
}

/** What you see through doors and windows, painted by the lake set (see backdrops in README). */
const outside = (room, name, w, x, y, z, k, turn = 0) => loadTexture(`baked/out-${name}.jpg`, { srgb: true, repeat: false }).then(map => { const b = room.add(new THREE.PlaneGeometry(w, w * 16 / 9), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k) }), x, y, z, o); b.rotation.y = turn; b.castShadow = b.receiveShadow = false; return b; }, () => null);

const DAY = { dawn: { door: [1, .68, .48], k: 1.5 }, grey: { door: [.80, .90, 1], k: 1.0 }, day: { door: [1, .95, .86], k: 2.2 }, dusk: { door: [.42, .56, 1], k: .32 }, night: { door: [.45, .62, 1], k: .10 } };

/** A bed on four legs with a blanket. The head is at -z. */
function cot(room, wood, quilt, x, z, { turn = 0, w = .84, l = 1.85, pillow = 0x9c8f7c } = {}) {
	const g = new THREE.Group(), q = { parent: g }; room.box(w, .06, l, wood, 0, .40, 0, q); for (const a of [-1, 1]) for (const b of [-1, 1]) room.box(.07, b < 0 ? .72 : .50, .07, wood, a * (w / 2 - .035), b < 0 ? .36 : .25, b * (l / 2 - .035), q);
	room.box(w, .20, .04, wood, 0, .58, -l / 2 + .035, q); const sheet = room.box(w - .02, .10, l - .06, quilt, 0, .47, 0, { ...q, r: .045 }); room.box(w - .22, .10, .30, plain(pillow, .95), 0, .55, -l / 2 + .24, { ...q, r: .05 });
	g.position.set(x, 0, z); g.rotation.y = turn; room.root.add(g); return Object.assign(g, { sheet });
}

/** A naked bulb on a wire: world.bulb(k) sets its strength, 0..1, the wire inside sinking to orange. */
function hangingBulb(world, x, y, z, { power = 7, H = 2.45 } = {}) {
	const room = world.room; room.rod([x, H, z], [x, y + .10, z], .0035, P.black, o); room.add(new THREE.CylinderGeometry(.015, .018, .05, 20), P.black, x, y + .075, z, o);
	const glass = room.add(new THREE.LatheGeometry([[.013, .055], [.014, .040], [.026, .014], [.030, -.006], [.026, -.024], [.014, -.034], [0, -.037]].map(p => new THREE.Vector2(...p)), 32), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .12, roughness: .03, depthWrite: false, side: THREE.DoubleSide }), x, y, z, o); glass.castShadow = false;
	const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([x - .012 + .024 * t, y + .004 + .010 * Math.sin(t * Math.PI) + .002 * Math.sin(t * 60), z + .002 * Math.cos(t * 60)]); }
	const wire = room.pipe(pts, .0007, glow(1, 1, 1)); wire.castShadow = false; for (const s of [-1, 1]) room.rod([x + s * .012, y + .004, z], [x + s * .006, y + .045, z], .0006, P.iron, o);
	const halo = room.add(new THREE.SphereGeometry(.024, 20, 14), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x, y, z, o); halo.castShadow = false;
	const l = room.lamp([1, .70, .38], power, x, y, z, .022, { near: .06 }), g = { at: new THREE.Vector3(x, y, z), color: new THREE.Vector3() }; world.base.push(g);
	world.bulbAt = new THREE.Vector3(x, y, z);
	world.bulb = k => { const hot = [1, mix(.28, .70, smooth(0, 1, k)), mix(.03, .38, smooth(.1, 1, k))]; l.light.intensity = power * k ** 1.5; l.light.color.setRGB(...hot); l.light.visible = k > .001; wire.material.color.setRGB(...hot.map(v => v * (240 * k ** 1.6 + (k > .001 ? 2.0 : .02)))); halo.material.color.setRGB(...hot.map(v => v * 26 * k ** 2)); g.color.set(...hot).multiplyScalar(7 * k ** 1.5); room.dim = room.dim2 * (.08 + .92 * k); };
	room.dim2 = 1; world.bulb(1); return l;
}

/**
 * Inside one of the ten houses. Floor at y = 0, x from -2.2 to 2.2, the back wall at z = -1.8; the front wall at z = 1.8 has the door (x -.95) and the window (x 1.07).
 * kind: 'joshi' (house one), 'six' (Chotu), 'dust' (house six in the real, dead village), 'ten' (kept ready). time: dawn, grey, day, dusk, night.
 * world.door(k) opens the door, world.shutters(k) the window. Look at each kind below for the things you can move.
 */
export async function houseInside(film, renderer, { kind = 'joshi', time = 'grey' } = {}) {
	const room = new Room(), H = 2.45, X = 2.2, Z = 1.8, T = .14, dead = kind === 'dust', D = DAY[time];
	const tone = { joshi: 0xbcc6b8, six: 0xd9c6a0, dust: 0x8f897a, ten: 0xe0cfae }[kind];
	const [wall, floor, planks, wood, blue, quilt] = await Promise.all([surface(dead ? 'worn_mossy_plasterwall' : 'painted_plaster_wall', { metres: 2.3, color: tone, bump: 1.3 }), surface('clay_floor_001', { metres: 1.9, color: dead ? 0x8a7d6c : 0xb8987c }), surface('weathered_planks', { metres: 1.5, color: dead ? 0x5d5348 : 0x7f6a56 }), surface('wood_table_worn', { metres: 1.1, color: dead ? 0x5a4c40 : 0x8f7053 }), surface(dead ? 'weathered_planks' : 'blue_painted_planks', { metres: 1.3, color: dead ? 0x77797a : 0x8fb0b8 }), surface('fabric_pattern_07', { metres: .7, color: { ten: 0xb87a5c, six: 0x7a94a8 }[kind] ?? 0xa89a88 })]);
	const world = indoors(film, room, { air: D.door.map(v => v * .010 * D.k), mist: dead ? 9 : 3, exposure: { dawn: 1.6, grey: 1.7, day: 1.5, dusk: 1.6, night: 1.9 }[time], dust: dead ? .5 : 0 });
	room.box(X * 2, .06, Z * 2, floor, 0, -.03, 0); room.box(X * 2 + .3, H, T, wall, 0, H / 2, -Z - T / 2); for (const s of [-1, 1]) room.box(T, H, Z * 2, wall, s * (X + T / 2), H / 2, 0);
	const d0 = -1.42, d1 = -.48, w0 = .55, w1 = 1.60, y0 = .98, y1 = 1.98, f = Z + T / 2, part = (a, b, c, d) => room.box(b - a, d - c, T, wall, (a + b) / 2, (c + d) / 2, f);
	part(-X, d0, 0, H); part(d0, d1, 2.02, H); part(d1, w0, 0, H); part(w0, w1, 0, y0); part(w0, w1, y1, H); part(w1, X, 0, H);
	room.box(X * 2, .05, Z * 2, planks, 0, H + .03, 0); for (const z of [-1.3, -.43, .43, 1.3]) room.rod([-X, H - .06, z], [X, H - .06, z], .055, planks, { solid: true });
	for (const x of [d0, d1]) room.box(.09, 2.06, .10, wood, x, 1.03, Z - .01, o); room.box(1.06, .10, .10, wood, -.95, 2.05, Z - .01, o); for (const y of [y0, y1]) room.box(1.2, .07, .10, wood, 1.075, y, Z - .01, o); for (const x of [w0, w1]) room.box(.07, 1.06, .10, wood, x, 1.48, Z - .01, o); for (let k = 1; k < 7; k++) room.rod([w0 + k * .15, y0, Z + .05], [w0 + k * .15, y1, Z + .05], .008, P.iron, o);
	// the door swings inwards; the bolt is on this side
	const leaf = new THREE.Group(); leaf.position.set(d1 - .05, .01, Z + .01); room.root.add(leaf); const q = { parent: leaf, solid: false }; for (let k = 0; k < 5; k++) room.box(.166, 1.98, .034, blue, -.09 - k * .169, 1.0, 0, { ...q, r: .004 }); for (const y of [.35, 1.0, 1.68]) room.box(.84, .10, .03, blue, -.43, y, -.032, { ...q, r: .005 });
	const bolt = new THREE.Group(); bolt.position.set(-.70, 1.22, -.055); leaf.add(bolt); const b = { parent: bolt, solid: false }; const bar = room.rod([-.16, 0, 0], [.10, 0, 0], .0075, P.steel, b); room.rod([.05, 0, 0], [.05, -.035, -.012], .006, P.steel, b); for (const x of [-.09, .02]) room.box(.022, .036, .022, P.iron, x, 0, .004, b);
	world.door = k => { leaf.rotation.y = 1.75 * k; }; world.bolt = k => { bolt.position.x = -.70 + (k - 1) * -.09; }; world.leaf = leaf; world.door(0);
	const sh = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(1.075 + s * .525, 1.48, Z - .02); room.root.add(g); room.box(.50, .98, .028, blue, -s * .255, 0, 0, { parent: g, solid: false, r: .004 }); for (const y of [-.32, .32]) room.box(.46, .07, .02, blue, -s * .255, y, -.022, { parent: g, solid: false, r: .003 }); return g; });
	world.shutters = k => sh.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * -2.2 * k; }); world.shutters(time === 'night' || dead ? 0 : 1); world.shutter = sh;
	// daylight comes in at the door and the window
	world.out = await outside(room, time, 7, 0, 1.6, 6, time === 'night' ? .7 : time === 'dusk' ? .8 : 1.0, Math.PI);
	const doorLamp = room.lamp(D.door, 22 * D.k, -.95, 1.15, Z - .10, [.40, .8, .02], { near: .1, bounce: .9 }), windowLamp = room.lamp(D.door, 17 * D.k, 1.07, 1.5, Z - .12, [.42, .42, .02], { near: .1, bounce: .9 });
	const p0 = [doorLamp.power, windowLamp.power]; world.daylight = (door = 1, win = 1) => { doorLamp.light.intensity = p0[0] * door; windowLamp.light.intensity = p0[1] * win; doorLamp.light.visible = door > .001; windowLamp.light.visible = win > .001; };
	world.daylight(kind === 'six' || kind === 'dust' ? .001 : 1, dead ? .001 : 1);
	const fill = new THREE.HemisphereLight(time === 'night' ? 0x2c3c4c : 0x5c6a76, 0x241c14, time === 'night' ? .14 : .55 * D.k); room.root.add(fill); world.fill = fill;
	const table = (x, z, w = 1.0, l = .62) => { room.box(w, .035, l, wood, x, .682, z, { r: .006 }); for (const a of [-1, 1]) for (const c of [-1, 1]) room.box(.05, .665, .05, wood, x + a * (w / 2 - .05), .333, z + c * (l / 2 - .05), o); };
	const put = (thing, x, y, z, turn = 0) => { thing.position.set(x, y, z); thing.rotation.y = turn; room.root.add(thing); return thing; };
	const shelf = async (x, y) => { room.box(1.0, .03, .24, wood, x, y, -Z + .13, o); await Promise.all([room.prop('brass_pot_01', x - .35, y + .015, -Z + .14, { size: .17 }), room.prop('pot_enamel_01', x - .10, y + .015, -Z + .14, { size: .13 }), room.prop('brass_pot_02', x + .14, y + .015, -Z + .14, { size: .12 }), room.prop('jug_01', x + .36, y + .015, -Z + .14, { size: .20 })]); };
	if (kind === 'joshi') {
		table(.60, -.40); await shelf(.9, 1.50); world.chair = await room.prop('painted_wooden_chair_01', .42, 0, .48, { size: .88, turn: 2.5 });
		world.plate = put(P.dinner(), .60, .70, -.30); world.steam = put(P.steam({ width: .16, height: .30, strength: .5 }), .57, .735, -.29); room.moving.push(t => world.steam.setTime(t)); put(P.teaGlass(), .88, .748, -.42);
		cot(room, wood, quilt, -1.70, -.85); const bag = P.schoolBag(); bag.scale.setScalar(1.2); put(bag, 1.75, 1.9, -Z + .02); room.box(.05, .02, .05, P.iron, 1.75, 1.9, -Z + .02, o);
		// water that nobody spilled lies on the floor
		const u = { time: { value: 0 } }, sheet = room.add(new THREE.PlaneGeometry(X * 2, Z * 2, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x0a0d0c, roughness: .05, transparent: true, opacity: .55, depthWrite: false }), 0, .006, 0, o); sheet.castShadow = false;
		sheet.material.onBeforeCompile = s => { s.uniforms.time = u.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float time; float wq( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); } float wv( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( wq( i ), wq( i + vec2( 1, 0 ) ), f.x ), mix( wq( i + vec2( 0, 1 ) ), wq( i + 1. ), f.x ), f.y ); }`)
			.replace('#include <map_fragment>', 'float shore_ = wv( vW.xz * 1.5 + 3. ) * .6 + wv( vW.xz * 4. ) * .3 + wv( vW.xz * 13. ) * .1; diffuseColor.a *= smoothstep( .40, .46, shore_ );').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 rp = vec2( wv( vW.xz * 9. + time * .5 ) - .5, wv( vW.zx * 9. - time * .45 ) - .5 ) * .07; normal = normalize( normal + ( viewMatrix * vec4( rp.x, 0., rp.y, 0. ) ).xyz );'); };
		room.moving.push(t => { u.time.value = t; }); world.puddle = sheet;
	}
	if (kind === 'six' || dead) {
		cot(room, wood, dead ? plain(0x4a443a, 1) : quilt, 1.68, -.80); room.box(.04, .02, .05, P.iron, -.70, 1.72, -Z + .02, o); world.bag = put(P.schoolBag(), -.70, 1.72, -Z + .035); if (!dead) await shelf(.55, 1.62);
		world.marbles = Array.from({ length: 7 }, (_, i) => put(P.marble(i), -.33 + i * .105, .0085, .42, i * 1.3));
		if (!dead) {
			hangingBulb(world, .05, 1.92, -.05); world.clock = await room.prop('wall_clock', -X + .06, 1.55, -.55, { size: .30, turn: Math.PI / 2 });
			world.under_ = room.lamp([1, .55, .16], .001, -.95, .02, Z + .20, [.40, .012, .02], { near: .03, bounce: 0 }); world.underDoor = k => { world.under_.light.intensity = 9 * k; world.under_.light.visible = k > .001; leaf.position.y = .01 + .02 * (k > 0); }; world.underDoor(0);
			world.prints = footprints(room, [[-.95, 1.62], [-.80, 1.25], [-.52, .95], [-.22, .62], [.10, .34], [.42, .08], [.74, -.16], [1.02, -.38]]); world.prints.visible = false;
		} else {
			// dust on the floor, undisturbed, except under the marbles
			const dirt = room.add(new THREE.PlaneGeometry(X * 2, Z * 2, 220, 180).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8d857a, roughness: 1 }), 0, .004, 0, o), p = dirt.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .003 + .004 * fbm2(p.getX(i) * 9, p.getZ(i) * 9, 3)); dirt.geometry.computeVertexNormals(); dirt.castShadow = false;
			const r = rng(5); for (let i = 0; i < 60; i++) { const s = .02 + .10 * r() ** 2; room.box(s, .012 + .02 * r(), s * (.5 + r()), r() < .5 ? wood : plain(0x6a3a26, .95), (r() - .5) * 4, .008, (r() - .5) * 3.2, { ...o, rot: [0, r() * 6, 0], r: .003 }); }
			world.shaft = { at: new THREE.Vector3(1.07, 1.65, Z + .1), color: new THREE.Vector3(1, .92, .78).multiplyScalar(34), dir: new THREE.Vector3(-.42, -.66, -.78).normalize(), cone: .90 }; const s = new THREE.SpotLight(new THREE.Color(1, .93, .80), 0, 12, .42, .25, 2); s.position.set(1.42, 2.35, Z + .75); s.target.position.set(-.15, 0, .20); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = .2; s.shadow.camera.far = 8; s.shadow.bias = -.001; room.root.add(s, s.target);
			/** k 0..1: how far the shutters have been broken open */
			world.break = k => { world.shutters(k); s.intensity = 170 * smooth(0, .4, k); s.visible = k > 0; world.glows.air = k > 0 ? [{ ...world.shaft, color: world.shaft.color.clone().multiplyScalar(smooth(0, .4, k)) }] : []; }; world.break(1);
			const motes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), plain(0xd8ccb4, 1), 900), h = Array.from({ length: 900 }, () => [(r() - .5) * 3.2, r() * 2.2, (r() - .4) * 3, .0007 + .0016 * r() ** 3, r() * 6]), m = new THREE.Matrix4(); motes.frustumCulled = false; room.root.add(motes); room.moving.push(t => { h.forEach(([x, y, z, s_, a], i) => { m.makeScale(s_, s_, s_); m.setPosition(x + .05 * Math.sin(t * .3 + a), (y - t * .012 + 5) % 2.2, z + .05 * Math.cos(t * .27 + a)); motes.setMatrixAt(i, m); }); motes.instanceMatrix.needsUpdate = true; });
		}
	}
	if (kind === 'ten') {
		cot(room, wood, quilt, -1.68, -.75, { pillow: 0xb8ac94 }); table(.55, -.55, 1.15, .70); await shelf(1.55, 1.55);
		world.plate = put(P.dinner(), .45, .70, -.38); world.steam = put(P.steam({ width: .16, height: .30, strength: .45 }), .42, .735, -.37); room.moving.push(t => world.steam.setTime(t));
		world.lamp = put(P.brassLamp(), .92, .70, -.62, .5); world.flame = lampOf(world, world.lamp, 2.3);
		world.anklet = put(P.anklet(.030), .22, .7005, -.24);
		world.photo = put(P.frame(await loadTexture('baked/photo.jpg', { srgb: true, repeat: false }).catch(() => null), wood), .25, 1.60, -Z + .02);
		await Promise.all([room.prop('wooden_stool_01', .55, 0, .20, { size: .44 }), room.prop('brass_pot_01', -.75, 0, -Z + .30, { size: .42 }), room.prop('wicker_basket_01', 1.85, 0, -1.2, { size: .30 })]);
	}
	const base = world.base; world.reset = () => { world.glows.air = [...base]; world.exposure = world.home; if (world.bulb) world.bulb(1); if (dead) world.break(1); if (world.prints) world.prints.visible = false; world.underDoor?.(0); world.door(0); world.bolt(1); };
	world.reset(); return world;
}

/** The light of a brass lamp that belongs to the set. world.flame(k) */
function lampOf(world, lamp, power) {
	const room = world.room; lamp.updateWorldMatrix(true, true); const at = lamp.localToWorld(lamp.flameAt.clone()), l = room.lamp([1, .60, .26], power, at.x, at.y + .02, at.z, .012, { near: .05 }), g = { at, color: new THREE.Vector3() }; world.base.push(g); let k = 1;
	room.moving.push(t => { l.light.intensity = power * k * (.90 + .16 * noise2(t * 6.3, 4) + .05 * noise2(t * 19, 8)); lamp.flame.scale.y = .9 + .25 * noise2(t * 6.3, 4); g.color.set(1, .58, .24).multiplyScalar(4 * k); });
	return v => { k = v; lamp.flame.visible = v > .01; l.light.visible = v > .01; };
}

/** Wet prints of small bare feet along a line of points, toes pointing the way the line runs. */
export function footprints(room, points, { size = .165, y = .0035, up } = {}) {
	const g = new THREE.Group(), shape = painting(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(2px)'; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(60, 214, 24, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(74, 150, 15, 50, .10, 0, 7); c.fill(); c.beginPath(); c.ellipse(62, 88, 36, 32, -.2, 0, 7); c.fill(); [[34, 36, 13, 17], [60, 26, 9, 12], [80, 32, 8, 11], [96, 43, 7, 10], [108, 58, 6, 8]].forEach(([x, q, a, b]) => { c.beginPath(); c.ellipse(x, q, a, b, .1, 0, 7); c.fill(); }); }, { srgb: false });
	const m = new THREE.MeshPhysicalMaterial({ color: 0x0c0a08, roughness: .04, transparent: true, alphaMap: shape, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;'); };
	g.steps = []; points.forEach(([x, z], i) => { const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], turn = Math.atan2(b[0] - a[0], b[1] - a[1]), s = i % 2 ? 1 : -1, f = new THREE.Mesh(new THREE.PlaneGeometry(size * .5 * s, size).rotateX(-Math.PI / 2), m); f.material = m.clone(); f.material.onBeforeCompile = m.onBeforeCompile; f.material.side = THREE.DoubleSide; f.position.set(x + s * .045 * Math.cos(turn), y + (up ? up(x, z) : 0), z - s * .045 * Math.sin(turn)); f.rotation.y = turn + Math.PI; f.receiveShadow = true; g.add(f); g.steps.push(f); });
	room.root.add(g); return g;
}

/** Baba's room behind the watch room: a cot with a tin trunk under it, a coat on a nail. x -1.5..1.5, z -1.6..1.6, window in the left wall, door in the front wall at x = .8 */
export async function bedroom(film) {
	const room = new Room(), H = 2.5, X = 1.5, Z = 1.6, world = indoors(film, room, { air: [.010, .012, .013], mist: 3, exposure: 1.7 });
	const [wall, floor, wood, quilt, planks, tin] = await Promise.all([surface('blue_plaster_weathered', { metres: 2.2, color: 0xa9b4a4 }), surface('concrete_floor_worn_001', { metres: 2, color: 0x9a9184 }), surface('wood_table_worn', { metres: 1, color: 0x7d5e44 }), surface('quatrefoil_jacquard_fabric', { metres: .8, color: 0x6f6a5a }), surface('green_rough_planks', { metres: 1.1, color: 0x9aa890 }), surface('green_metal_rust', { metres: .9, color: 0xb0b8ac, rough: .55, metal: .5 })]);
	room.box(X * 2, .06, Z * 2, floor, 0, -.03, 0); room.box(X * 2, .06, Z * 2, wall, 0, H + .03, 0); room.box(X * 2 + .2, H, .1, wall, 0, H / 2, -Z - .05); room.box(.1, H, Z * 2, wall, X + .05, H / 2, 0);
	const wx = -X - .05, zz = [-.75, .15]; room.box(.1, 1.05, Z * 2, wall, wx, .525, 0); room.box(.1, H - 1.95, Z * 2, wall, wx, (H + 1.95) / 2, 0); room.box(.1, .9, zz[0] + Z, wall, wx, 1.5, (zz[0] - Z) / 2); room.box(.1, .9, Z - zz[1], wall, wx, 1.5, (zz[1] + Z) / 2);
	for (const z of [zz[0], -.3, zz[1]]) room.box(.09, .94, .05, planks, wx + .03, 1.5, z, o); for (const y of [1.05, 1.95]) room.box(.09, .05, .95, planks, wx + .03, y, -.3, o); for (let k = 1; k < 8; k++) room.rod([wx, 1.05, zz[0] + k * .1125], [wx, 1.95, zz[0] + k * .1125], .007, P.iron, o);
	room.box(.75 + X - .4, H, .1, wall, -.375 + .0, H / 2, Z + .05); room.box(.25, H, .1, wall, 1.375, H / 2, Z + .05); room.box(.9, H - 2.02, .1, wall, .80, (H + 2.02) / 2, Z + .05); room.box(.1, 2.05, .12, wood, .33, 1.02, Z, o); room.box(.1, 2.05, .12, wood, 1.27, 1.02, Z, o);
	await outside(room, 'grey', 5, -5, 1.7, -.3, 1.0, Math.PI / 2);
	room.lamp([.86, .92, 1], 20, wx + .16, 1.55, -.3, [.02, .42, .40], { near: .1 }); room.lamp([.85, .88, .90], 5, .8, 1.2, Z - .1, [.35, .7, .02], { near: .1, bounce: .5 }); room.root.add(new THREE.HemisphereLight(0x5c6a76, 0x3a3026, .60));
	world.cot = cot(room, wood, quilt, .55, -.60, { w: .86, l: 1.9 }); room.box(.80, .07, .50, plain(0x6a5344, .98), .55, .56, .12, { r: .03 });
	// a coat on a nail, a shelf with a radio, his slippers
	const coat = new THREE.PlaneGeometry(.52, .95, 40, 40), p = coat.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .26, v = .5 - p.getY(i) / .95, w = mix(.18, 1, smooth(0, .22, v)); p.setXYZ(i, u * .26 * w, p.getY(i), .05 + .045 * Math.cos(u * 1.4) + .022 * Math.sin(u * 9 + v * 2) * smooth(.05, .5, v)); } coat.computeVertexNormals(); room.add(coat, plain(0x3b3a2c, .95, 0, { side: THREE.DoubleSide }), -.35, 1.32, -Z, o); room.box(.03, .03, .08, P.iron, -.35, 1.80, -Z + .03, o);
	room.box(.7, .03, .22, wood, -.95, 1.55, -Z + .12, o); await Promise.all([room.prop('vintage_radio_transceiver', -1.02, 1.565, -Z + .13, { size: .15 }), room.prop('jug_01', -.72, 1.565, -Z + .13, { size: .2 }), room.prop('wooden_stool_01', -.95, 0, .85, { size: .42 })]);
	// the tin trunk. world.trunk.slide(0..1) pulls it out from under the cot; .lid(0..1) opens it; .lock is the padlock
	const t = new THREE.Group(), q = { parent: t, solid: false }, W = .62, D = .40, h = .25; room.root.add(t); const side = (w, hh, d, x, y, z) => room.box(w, hh, d, tin, x, y, z, { ...q, r: .004 }); side(W, .008, D, 0, .012, 0); side(W, h, .008, 0, h / 2, D / 2); side(W, h, .008, 0, h / 2, -D / 2); side(.008, h, D, -W / 2, h / 2, 0); side(.008, h, D, W / 2, h / 2, 0); for (const z of [-D / 2 - .004, D / 2 + .004]) for (const y of [.02, h - .02]) room.rod([-W / 2, y, z], [W / 2, y, z], .006, tin, q);
	const lid = new THREE.Group(); lid.position.set(0, h, -D / 2); t.add(lid); const l = { parent: lid, solid: false }; room.box(W + .012, .010, D + .012, tin, 0, .040, D / 2, { ...l, r: .004 }); for (const z of [0, D]) room.box(W + .012, .042, .008, tin, 0, .021, z, { ...l, r: .003 }); for (const x of [-W / 2 - .003, W / 2 + .003]) room.box(.008, .042, D, tin, x, .021, D / 2, { ...l, r: .003 }); for (const x of [-.15, .15]) room.rod([x, .047, .02], [x, .047, D - .02], .005, tin, l); room.box(.045, .075, .006, P.iron, 0, -.004, D + .010, { ...l, r: .002 });
	room.add(new THREE.TorusGeometry(.012, .003, 8, 20).rotateY(Math.PI / 2), P.iron, 0, h - .045, D / 2 + .018, q); const lock = P.padlock(); lock.position.set(0, h - .050, D / 2 + .024); t.add(lock); room.pipe([[W / 2 + .004, .15, -.07], [W / 2 + .035, .135, 0], [W / 2 + .004, .15, .07]], .006, P.iron, q);
	// inside: a child's blanket stiff with old mud, one anklet in the fold
	const bl = new THREE.PlaneGeometry(W - .05, D - .04, 90, 70).rotateX(-Math.PI / 2), b = bl.attributes.position; for (let i = 0; i < b.count; i++) { const x = b.getX(i), z = b.getZ(i); b.setY(i, .10 + .030 * fbm2(x * 9 + 3, z * 9, 4) + .020 * Math.abs(Math.sin(x * 13 + 3 * noise2(z * 8, 2))) * smooth(-.2, .1, z) - .024 * Math.exp(-((x + .03) ** 2 + (z - .03) ** 2) / .0022)); } bl.computeVertexNormals();
	const cloth = plain(0xffffff, 1); cloth.map = painting(1024, 768, (c, w, hh) => { c.fillStyle = '#b98a74'; c.fillRect(0, 0, w, hh); c.fillStyle = '#d8c6a6'; for (let x = 0; x < w; x += 96) c.fillRect(x, 0, 40, hh); c.fillStyle = 'rgba(120,40,40,.5)'; for (let y = 0; y < hh; y += 96) c.fillRect(0, y, w, 26); const r = rng(9); for (let i = 0; i < 900; i++) { const s = 8 + 130 * r() ** 3; c.fillStyle = `rgba(${78 + 30 * r()},${60 + 22 * r()},${38 + 16 * r()},${.10 + .28 * r()})`; c.beginPath(); c.ellipse(r() * w, r() * hh, s, s * (.4 + r()), r() * 6, 0, 7); c.fill(); } }); room.add(bl, cloth, 0, 0, 0, q); room.box(W - .06, .09, D - .05, plain(0x5a4636, 1), 0, .055, 0, { ...q, r: .02 });
	const ank = P.anklet(.030); ank.position.set(-.03, .096, .03); ank.rotation.set(.12, .5, -.08); t.add(ank);
	world.trunk = { group: t, lid: k => { lid.rotation.x = -1.75 * k; }, lock, anklet: ank, slide: k => { t.position.set(.30 - .62 * k, 0, -.25 + .55 * k); t.rotation.y = Math.PI / 2 * -.10 * k - .35 * k; } }; world.trunk.slide(0); world.trunk.lid(0);
	world.reset = () => { world.glows.air = []; world.trunk.slide(0); world.trunk.lid(0); lock.visible = true; ank.visible = true; world.exposure = world.home; }; return world;
}

/**
 * The gallery inside the dam. Runs along -z from the iron door at z = 0; 1.7 m wide, 2.35 m high, the floor at stage y = 0.
 * At z = -20 a side passage goes left (-x) for 12 m to a shaft with an iron ladder up to the hatch. At z = -34 the gallery bends right.
 * world.level(h): height of the water over the floor. The water is always y = 0 for the camera, so floor points sit at y = -h: use world.p(x, y, z) for camera points.
 * world.door(k) opens the iron door (grille at x 0, y 1.62), world.outside(k) moonlight and lightning in the grille and the open door.
 */
export async function tunnel(film, renderer) {
	const room = new Room(), stage = new THREE.Group(), inner = new Room(); room.root.add(stage); stage.add(inner.root);
	const [wall, floor] = await Promise.all([surface('concrete_moss', { metres: 2.6, color: 0x8d8f86, bump: 1.6 }), surface('concrete_floor_worn_001', { metres: 2.4, color: 0x77756e, rough: .45 })]);
	const damp = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWet;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWet; float dh( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); } float dn( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); vec2 e = vec2( 0, 1 ); return mix( mix( mix( dh( i ), dh( i + e.yxx ), f.x ), mix( dh( i + e.xyx ), dh( i + e.yyx ), f.x ), f.y ), mix( mix( dh( i + e.xxy ), dh( i + e.yxy ), f.x ), mix( dh( i + e.xyy ), dh( i + 1. ), f.x ), f.y ), f.z ); }`)
		.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat run = smoothstep( .42, .62, dn( vWet * vec3( 2.2, .35, 2.2 ) ) * .7 + dn( vWet * vec3( 9., 1.2, 9. ) ) * .3 ); diffuseColor.rgb *= 1. - .55 * run; roughnessFactor = mix( roughnessFactor, .34, run );'); }; return m; }; damp(wall); wall.side = floor.side = THREE.DoubleSide;
	// a vaulted section swept along a path
	const sweep = (pts, W = .85, H = 1.55) => {
		const sec = [[-W, 0]]; for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI; sec.push([W * Math.cos(a), H + .80 * Math.sin(a)]); } sec.push([W, 0]);
		const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .1), n = Math.round(curve.getLength() * 2), pos = []; const P_ = [];
		for (let i = 0; i <= n; i++) { const c = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), s = new THREE.Vector3(-d.z, 0, d.x).normalize(); P_.push(sec.map(([a, y]) => c.clone().addScaledVector(s, a).add(new THREE.Vector3(0, y + .012 * noise2(i * 1.7, y * 3 + a), 0)))); }
		for (let i = 0; i < n; i++) for (let j = 0; j < sec.length - 1; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const v = P_[i + a][j + b]; pos.push(v.x, v.y, v.z); }
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
	};
	inner.add(sweep([[0, 0, .1], [0, 0, -10], [0, 0, -19.15]]), wall, 0, 0, 0); inner.add(sweep([[0, 0, -20.85], [0, 0, -28], [.4, 0, -34], [4, 0, -38.5], [12, 0, -40]]), wall, 0, 0, 0); inner.add(sweep([[-.84, 0, -20], [-6, 0, -20], [-12, 0, -20]]), wall, 0, 0, 0);
	inner.box(.2, 2.6, 1.7, wall, .95, 1.3, -20); inner.box(1.9, .2, 1.8, wall, 0, 2.42, -20); // the junction
	inner.box(1.75, .1, 42, floor, 0, -.05, -20); inner.box(13, .1, 1.75, floor, -6.6, -.05, -20); inner.box(14, .1, 9, floor, 6, -.051, -38, { solid: false });
	for (let z = -4; z > -34; z -= 4.1) if (Math.abs(z + 20) > 1.5) for (const s of [-1, 1]) inner.box(.05, 1.55, .22, wall, s * .84, .775, z, { ...o, r: .02 });
	// pipe and wall marks
	for (const [y, r] of [[1.72, .055], [1.52, .030]]) inner.pipe([[-.76, y, -.2], [-.76, y, -10], [-.76, y, -18.9]], r, P.rust, { tension: 0 }); for (let z = -1; z > -19; z -= 2.6) inner.add(new THREE.TorusGeometry(.064, .013, 8, 20), P.iron, -.76, 1.72, z, o);
	world_marks(inner); 
	// the iron door with its grille
	const door = new THREE.Group(); door.position.set(-.55, 0, .02); inner.root.add(door); const q = { parent: door, solid: false }, dW = 1.10; for (const [x, y, w, h] of [[dW / 2, .70, dW, 1.40], [dW / 2, 1.90, dW, .20], [.16, 1.60, .32, .40], [dW - .16, 1.60, .32, .40]]) inner.box(w, h, .05, P.rust, x, y, 0, { ...q, r: .006 }); for (const y of [.12, .7, 1.3, 1.92]) for (let k = 0; k < 9; k++) inner.add(new THREE.SphereGeometry(.013, 10, 8), P.rust, .06 + k * .122, y, -.028, q); for (let k = 0; k < 6; k++) inner.rod([.36 + k * .077, 1.40, 0], [.36 + k * .077, 1.80, 0], .008, P.iron, q); inner.rod([.95, .85, -.05], [.95, 1.15, -.05], .014, P.iron, q);
	inner.box(.30, 2.6, .25, wall, -.72, 1.3, .06); inner.box(.30, 2.6, .25, wall, .72, 1.3, .06); inner.box(1.8, .6, .25, wall, 0, 2.32, .06);
	// ladder and shaft
	for (const s of [-.21, .21]) inner.rod([-11.75, 0, -20 + s], [-11.75, 7, -20 + s], .022, P.rust, o); for (let y = .3; y < 7; y += .31) inner.rod([-11.75, y, -20.21], [-11.75, y, -19.79], .014, P.rust, o);
	inner.box(.2, 7.2, 1.9, wall, -12.35, 3.6, -20); for (const s of [-1, 1]) { inner.box(1.6, 5, .2, wall, -11.6, 4.85, -20 + s * .80); } inner.box(.2, 4.9, 1.9, wall, -10.9, 4.85, -20);
	const sky = inner.add(new THREE.PlaneGeometry(1.4, 1.4).rotateX(Math.PI / 2), glow(1, 1, 1), -11.6, 7.4, -20, o); sky.castShadow = false; const moonAt = new THREE.PointLight(0x9ab8ff, 0, 14, 2); moonAt.position.set(-11.5, 6.9, -20); moonAt.castShadow = true; moonAt.shadow.camera.near = .1; moonAt.shadow.camera.far = 14; moonAt.shadow.bias = -.003; inner.root.add(moonAt);
	const out = inner.add(new THREE.PlaneGeometry(4, 4), glow(1, 1, 1), 0, 1.4, 1.6, o); out.rotation.y = Math.PI; out.castShadow = false; const moon = new THREE.SpotLight(0x9ab8ff, 0, 30, .5, .6, 2); moon.position.set(.3, 2.1, 1.3); moon.target.position.set(-.1, .2, -5); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.near = .2; moon.shadow.bias = -.002; inner.root.add(moon, moon.target);
	inner.root.add(new THREE.HemisphereLight(0x24323a, 0x14110d, .55));
	const world = indoors(film, room, { air: [.0007, .0010, .0012], mist: 3, dust: .5, exposure: 2.4, baking: false, single: true });
	Object.assign(world, { stage: inner.root, inner, setTime(t) { for (const f of inner.moving) f(t); }, murk: .6, thick: 7, waterLight: new THREE.Vector3(.0012, .0030, .0028),
		level(h) { world.h = h; stage.position.y = h > 0 ? -h : 0; world.nowater = !(h > 0); room.root.updateMatrixWorld(true); }, p: (x, y, z) => new THREE.Vector3(x, y - world.h, z), door: k => { door.rotation.y = 1.5 * k; }, h: 0,
		outside(k = 0, flash = 0) { const v = .06 * k + 3 * flash; out.material.color.setRGB(v * .55, v * .7, v); moon.intensity = 9 * k + 260 * flash; moon.visible = k + flash > .001; world.doorGlow.color.set(.55, .7, 1).multiplyScalar(5 * k + 90 * flash); sky.material.color.setRGB(v * .55, v * .7, v); moonAt.intensity = 3 * k + 60 * flash; moonAt.visible = moon.visible; world.hatchGlow.color.set(.55, .7, 1).multiplyScalar(3 * k + 60 * flash); },
		doorGlow: { at: new THREE.Vector3(0, 1.6, .5), color: new THREE.Vector3(), dir: new THREE.Vector3(0, -.12, -1).normalize(), cone: .93 }, hatchGlow: { at: new THREE.Vector3(-11.6, 7.2, -20), color: new THREE.Vector3(), dir: new THREE.Vector3(0, -1, 0), cone: .9 } });
	// small things where Baba sat: a biscuit packet, a bottle
	const pack = new THREE.Group(); inner.root.add(pack); pack.position.set(-.42, .018, -11.3); inner.box(.055, .032, .15, plain(0xb8862a, .35), 0, 0, 0, { parent: pack, solid: false, r: .008 }); inner.box(.056, .010, .10, plain(0x8a1c14, .35), 0, .012, 0, { parent: pack, solid: false, r: .003 }); pack.rotation.y = .7;
	world.reset = () => { world.level(0); world.door(0); world.glows.air = [world.doorGlow, world.hatchGlow]; world.glows.water = []; world.outside(0); world.exposure = world.home; }; world.reset(); return world;
	function world_marks(r) { const m = painting(256, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(214,204,176,.85)'; c.font = '700 60px FreeSans'; for (let i = 0; i <= 20; i++) c.fillRect(0, 24 + i * 48, i % 5 ? 60 : 130, 8); for (let i = 0; i <= 4; i++) c.fillText(['2.0', '1.5', '1.0', '0.5', '0'][i], 142, 52 + i * 238); }); for (const z of [-6, -13]) { const p = r.add(new THREE.PlaneGeometry(.45, 2), plain(0xffffff, .8, 0, { map: m, transparent: true, depthWrite: false }), .835, 1.0, z, o); p.rotation.y = -Math.PI / 2; p.castShadow = false; } }
}

/** The valley side of the dam: a wall that fills the sky, one small iron door at its foot. The door is at x = 0, z = 0, facing +z. */
export async function damFoot(film) {
	const room = new Room(), [wall, rocks, moss] = await Promise.all([surface('concrete_moss', { metres: 5, color: 0xb0a8a0, bump: 1.4 }), surface('river_small_rocks', { metres: 2.2, color: 0x77736a }), surface('concrete_moss', { metres: 2, color: 0xb4aca6 })]);
	const g = new THREE.PlaneGeometry(120, 38, 60, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .05 * fbm2(p.getX(i) * .3, p.getY(i) * .3, 3)); g.computeVertexNormals(); const w = room.add(g, wall, 0, 18, -6.2, { solid: false }); w.rotation.x = -.34;
	room.box(3.4, 3.2, 3.2, moss, 0, 1.6, -1.65, { ...o, r: .05 }); room.box(1.2, 2.05, .08, P.rust, 0, 1.02, -.02, { ...o, r: .01 }); room.box(1.5, .14, .5, moss, 0, 2.2, .1, { ...o, r: .02 }); for (let k = 0; k < 6; k++) room.rod([-.19 + k * .077, 1.42, .03], [-.19 + k * .077, 1.80, .03], .008, P.iron, o); room.box(.42, .42, .02, plain(0x020202, 1), 0, 1.61, .024, o);
	const lock = P.padlock(); lock.position.set(.48, 1.12, .05); lock.scale.setScalar(1.6); room.root.add(lock);
	const ground = new THREE.PlaneGeometry(120, 60, 200, 100).rotateX(-Math.PI / 2), q = ground.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, .5 * (fbm2(q.getX(i) * .25, q.getZ(i) * .25, 4) - .5) * smooth(1.2, 5, Math.abs(q.getX(i)) + Math.max(0, q.getZ(i) - 2) * .4)); ground.computeVertexNormals(); room.add(ground, rocks, 0, 0, 20, o);
	const world = indoors(film, room, { baking: false, exposure: 2.4 }), dome = skyDome(); room.root.add(dome.mesh, dome.sun, dome.fill, dome.sun.target); world.dome = dome; world.moving = []; world.setTime = t => { dome.setTime(t); }; dome.set('night', world); dome.now = { ...dome.now, to: [.5, .62, .6], power: 4 }; dome.mesh.material.uniforms.to.value.set(.5, .62, .6).normalize(); world.exposure = 3.0; world.mist = 2; dome.fill.intensity = .8; dome.now.fill = [0, 0, 1.6];
	await scatter(room.root, 'weed_plant_02', Array.from({ length: 70 }, (_, i) => { const r = rng(i + 3), x = (r() - .5) * 26, z = 1 + 9 * r(); return [x + Math.sign(x) * 1.6, 0, z, 1 + 1.6 * r(), r() * 6]; }), [.6, .65, .42]); world.lock = lock;
	world.reset = () => { world.glows.air = []; lock.visible = true; }; world.reset(); return world;
}

/** The hill road above the lake: dust, grass, an old jeep. The road runs along x; the hill rises towards -z, the valley opens towards +z. sky: 'dawn' | 'day' | 'evening' */
export async function hillRoad(film, renderer, { sky = 'dawn' } = {}) {
	const room = new Room(), [dirt, rocks] = await Promise.all([surface('mud_cracked_dry_riverbed_002', { color: 0xb09878 }), surface('river_small_rocks', { color: 0x8f887a })]);
	const mid = x => 1.4 * Math.sin(x * .045) + .6 * Math.sin(x * .11 + 1), ground = (x, z) => { const d = z - mid(x), a = Math.abs(d); return .05 * fbm2(x * .8, z * .8, 3) * 2 - .06 * Math.exp(-(((a - .72) / .22) ** 2)) + (d < 0 ? 1.0 * smooth(2.3, 4.2, a) + .62 * Math.max(0, a - 3.4) * (.7 + .6 * fbm2(x * .06, z * .06, 3)) : -.42 * Math.max(0, a - 2.6) * (.6 + .8 * fbm2(x * .05 + 3, z * .05, 3))) + .5 * (fbm2(x * .4, z * .4, 3) - .5) * smooth(2, 4, a); };
	const xs = [], zs = []; for (let i = 0; i <= 360; i++) { const t = i / 360 * 2 - 1; xs.push(160 * Math.sign(t) * Math.abs(t) ** 2.2); zs.push(110 * Math.sign(t) * Math.abs(t) ** 2.4); }
	const pos = [], uv = [], idx = [], n = 361; for (const z of zs) for (const x of xs) { pos.push(x, ground(x, z), z); uv.push(x / 2.4, z / 2.4); } for (let j = 0; j < 360; j++) for (let i = 0; i < 360; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	const m = rocks.clone(); m.userData = {}; m.onBeforeCompile = s => { s.uniforms.stones = { value: rocks.map }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform sampler2D stones;').replace('#include <map_fragment>', `#include <map_fragment>\nfloat off = abs( vAt.z - 1.4 * sin( vAt.x * .045 ) - .6 * sin( vAt.x * .11 + 1. ) ); vec3 side_ = texture2D( stones, vMapUv * .9 ).rgb * vec3( .34, .33, .20 ); vec3 fine = texture2D( stones, vMapUv * 1.7 ).rgb; float track = exp( - pow( ( off - .72 ) / .26, 2. ) ); diffuseColor.rgb = mix( mix( fine * vec3( .86, .66, .46 ) + .03, vec3( .30, .225, .15 ) * ( .7 + fine.g ), .45 + .4 * track ), side_, smoothstep( 1.7, 2.7, off + .5 * diffuseColor.r ) );`); };
	const land = new THREE.Mesh(g, m); land.castShadow = land.receiveShadow = true; room.root.add(land);
	const r = rng(17), grass = []; while (grass.length < 620) { const x = (r() - .5) * 46, d = (r() < .5 ? -1 : 1) * (2.1 + 7 * r() ** 1.6), z = mid(x) + d; grass.push([x, ground(x, z) - .02, z, .8 + 1.3 * r(), r() * 6.3]); } await scatter(room.root, 'grass_medium_01', grass, [.78, .72, .44]); await scatter(room.root, 'searsia_lucida', grass.filter((_, i) => i % 9 === 0).map(([x, y, z, s, a]) => { const zz = z + Math.sign(z - mid(x)) * 1.4; return [x, ground(x, zz) - .1, zz, s * .8, a]; }), [.8, .85, .6]);
	const card = await treeCards(renderer), many = []; card.material.color.setHex(0x7d8a68); for (let i = 0; i < 300; i++) { const x = (r() - .5) * 260, d = (r() < .65 ? -1 : 1) * (11 + 80 * r() ** 1.4), z = mid(x) + d, s = 5 + 5 * r(); many.push(new THREE.Matrix4().compose(new THREE.Vector3(x, ground(x, z) - .4, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6), new THREE.Vector3(s, s, s))); } const wood = new THREE.InstancedMesh(card.geometry, card.material, many.length); many.forEach((q, i) => wood.setMatrixAt(i, q)); wood.castShadow = true; wood.frustumCulled = false; room.root.add(wood);
	// far below, the lake
	const lake = room.add(new THREE.PlaneGeometry(500, 300).rotateX(-Math.PI / 2), plain(0x26343a, .12, .1), 0, -26, 190, o); lake.castShadow = false;
	const world = indoors(film, room, { baking: false }), dome = skyDome(); room.root.add(dome.mesh, dome.sun, dome.sun.target, dome.fill); Object.assign(world, { dome, moving: [], stand: (x, z) => new THREE.Vector3(x, ground(x, z), z), road: mid, setTime(t) { dome.setTime(t); for (const f of world.moving) f(t); } });
	dome.set(sky, world); if (sky === 'dawn') { dome.now = { ...dome.now, to: [.72, .20, .62] }; dome.mesh.material.uniforms.to.value.set(.72, .20, .62).normalize(); } world.mist = 1.3; world.home = world.exposure;
	const jeep = world.jeep = makeJeep(); room.root.add(jeep); jeep.place = (x, back = false) => { const z = mid(x), a = Math.atan2(mid(x + .5) - mid(x - .5), 1); jeep.position.set(x, ground(x, z) + .02, z); jeep.rotation.y = -a + (back ? Math.PI : 0); }; jeep.place(0);
	world.reset = () => { world.glows.air = []; world.exposure = world.home; jeep.visible = true; }; world.reset(); return world;
}

/** An old open-sided police jeep, khaki and blue, nose towards +x. spin(angle) turns the wheels. */
export function makeJeep() {
	const r = new Room(), g = r.root, q = { parent: g, solid: false }, paint = plain(0x6f6846, .5, .25), dark = plain(0x15140f, .8), tyre = plain(0x141413, .95), chrome = P.steel, canvas_ = plain(0x5a5236, 1);
	const B = (w, h, d, m, x, y, z, e = {}) => r.box(w, h, d, m, x, y, z, { ...q, r: .02, ...e });
	B(3.3, .10, .75, dark, 0, .52, 0); B(1.15, .42, 1.02, paint, 1.02, .88, 0, { r: .05 }); B(1.18, .05, 1.08, paint, 1.02, 1.10, 0, { r: .025 }); B(.05, .48, 1.06, paint, 1.60, .86, 0, { r: .015 });
	for (let k = 0; k < 7; k++) B(.03, .36, .045, dark, 1.622, .86, -.27 + k * .09, { r: .01 }); for (const s of [-1, 1]) { r.add(new THREE.CylinderGeometry(.095, .095, .05, 32).rotateZ(Math.PI / 2), chrome, 1.62, .93, s * .42, q); const l = r.add(new THREE.SphereGeometry(.085, 24, 12).scale(.35, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0xcfd2c8, roughness: .08, clearcoat: 1 }), 1.64, .93, s * .42, q); (g.lights ??= []).push(l); }
	B(.09, .14, 1.60, paint, 1.80, .56, 0, { r: .02 }); B(.05, .13, .52, plain(0xe8e2cc, .6, 0, { map: painting(512, 128, (c, w, h) => { c.fillStyle = '#e4dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#17181a'; c.font = '700 70px FreeSans'; c.textAlign = 'center'; c.fillText('MH 09 P 1147', w / 2, 90, 460); }) }), 1.86, .60, 0, { r: .004 });
	for (const s of [-1, 1]) { B(.98, .06, .34, paint, 1.10, .98, s * .70, { r: .03 }); B(.06, .30, .34, paint, .62, .84, s * .70); B(1.55, .50, .06, paint, -.92, .92, s * .72, { r: .02 }); B(.70, .07, .30, paint, -1.05, 1.05, s * .74, { r: .03 }); B(.62, .16, .05, paint, .22, .66, s * .73); }
	B(2.4, .06, 1.42, paint, -.45, .66, 0); B(.06, .55, 1.44, paint, -1.70, .92, 0); B(.05, .30, 1.36, paint, .44, 1.02, 0); // dash
	for (const s of [-1, 1]) { r.rod([.46, 1.10, s * .66], [.34, 1.78, s * .64], .022, paint, q); r.rod([-1.62, 1.10, s * .66], [-1.62, 1.80, s * .64], .02, paint, q); r.rod([.34, 1.78, s * .64], [-1.62, 1.80, s * .64], .018, paint, q); B(.40, .10, .46, dark, -.28, .86, s * .34, { r: .04 }); B(.09, .48, .46, dark, -.50, 1.08, s * .34, { r: .04 }); } r.rod([.34, 1.78, -.64], [.34, 1.78, .64], .022, paint, q); r.rod([.45, 1.13, -.64], [.45, 1.13, .64], .018, paint, q);
	const pane = r.add(new THREE.PlaneGeometry(1.24, .66), new THREE.MeshPhysicalMaterial({ color: 0x9fb0ac, transparent: true, opacity: .18, roughness: .05, side: THREE.DoubleSide, depthWrite: false }), .395, 1.45, 0, q); pane.rotation.set(0, Math.PI / 2, 0); pane.rotateX(.17); pane.castShadow = false;
	const top = new THREE.PlaneGeometry(2.1, 1.44, 30, 20).rotateX(-Math.PI / 2), p = top.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .07 * Math.cos(p.getZ(i) * 1.9) - .02 * Math.abs(Math.sin(p.getX(i) * 4.6))); top.computeVertexNormals(); canvas_.side = THREE.DoubleSide; r.add(top, canvas_, -.64, 1.80, 0, q); for (const s of [-1, 1]) B(1.2, .55, .012, canvas_, -1.05, 1.52, s * .665, { r: .004 });
	B(.05, .10, .42, plain(0x1c3a7a, .4), .33, 1.92, 0, { r: .03 }); const word = painting(512, 128, (c, w, h) => { c.fillStyle = '#e4dcc0'; c.font = '700 96px FreeSans'; c.textAlign = 'center'; c.fillText('POLICE', w / 2, 98); }); for (const s of [-1, 1]) { const w = r.add(new THREE.PlaneGeometry(.72, .18), plain(0xffffff, .6, 0, { map: word, transparent: true }), -.92, .94, s * .7515, q); w.rotation.y = s > 0 ? 0 : Math.PI; w.castShadow = false; }
	r.add(new THREE.TorusGeometry(.19, .014, 10, 40), dark, .20, 1.20, .34, q).rotation.set(0, Math.PI / 2 - .0, .0); const wheels = []; for (const x of [1.12, -1.05]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, .36, s * .70); g.add(w); const e = { parent: w, solid: false }; r.add(new THREE.TorusGeometry(.265, .095, 16, 48), tyre, 0, 0, 0, e); r.add(new THREE.CylinderGeometry(.21, .21, .12, 32).rotateX(Math.PI / 2), paint, 0, 0, 0, e); r.add(new THREE.CylinderGeometry(.055, .055, .16, 20).rotateX(Math.PI / 2), chrome, 0, 0, 0, e); for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, b = r.box(.034, .03, .17, tyre, .357 * Math.cos(a), .357 * Math.sin(a), 0, { ...e, r: .006 }); b.rotation.z = a + Math.PI / 2; } wheels.push(w); }
	{ const w = new THREE.Group(); w.position.set(-1.82, 1.0, .1); w.rotation.y = Math.PI / 2; g.add(w); r.add(new THREE.TorusGeometry(.265, .095, 16, 48), tyre, 0, 0, 0, { parent: w, solid: false }); r.add(new THREE.CylinderGeometry(.21, .21, .10, 32).rotateX(Math.PI / 2), paint, 0, 0, 0, { parent: w, solid: false }); }
	const dirt = plain(0x6a5a40, 1); void dirt; g.spin = a => wheels.forEach(w => { w.rotation.z = -a; }); return g;
}

/** A plain painted backdrop for the photograph of 1998. */
export async function photoStudio(film) {
	const room = new Room(), back = room.add(new THREE.PlaneGeometry(5, 4), plain(0xffffff, .95, 0, { map: painting(1024, 820, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * .45, 60, w / 2, h / 2, h * .8); g.addColorStop(0, '#9db0a8'); g.addColorStop(1, '#4b5a58'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(60,80,70,.5)'; c.beginPath(); c.ellipse(120, 700, 300, 260, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(940, 640, 200, 340, 0, 0, 7); c.fill(); }) }), 0, 1.7, -1.1, o); back.castShadow = false;
	room.box(5, .05, 4, plain(0x7a6a58, .9), 0, -.025, 0); room.lamp([1, .94, .86], 9, .9, 2.3, 1.9, .25); room.lamp([1, .95, .9], 3.5, -1.5, 1.6, 1.7, .3); room.root.add(new THREE.HemisphereLight(0xb0b4b0, 0x6a5c4c, .8));
	return indoors(film, room, { exposure: 1.0, mist: .2 });
}
