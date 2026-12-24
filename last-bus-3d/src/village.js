import * as THREE from 'three';
import { Room, glow, painting, plain, surface } from './room.js';
import { SKIES, dam, dressShore, rainfall, skyDome } from './shore.js';
import { canvas, fbm2, finishTexture, loadModel, meshesOf, mix, noise2, rng, smooth } from './util.js';

/** Depth of the drowned street: forty feet. */
export const BED = -12.2;

/** Silt on everything that faces up, and algae on the rest. */
export function drown(m) {
	const s = m.clone();
	s.userData = { ...m.userData };
	s.onBeforeCompile = shader => {
		shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSilt, vUp;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSilt = ( modelMatrix * vec4( position, 1. ) ).xyz; vUp = mat3( modelMatrix ) * normal;');
		shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
			varying vec3 vSilt, vUp;
			float sh( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
			float sn( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); vec2 e = vec2( 0, 1 );
				return mix( mix( mix( sh( i ), sh( i + e.yxx ), f.x ), mix( sh( i + e.xyx ), sh( i + e.yyx ), f.x ), f.y ), mix( mix( sh( i + e.xxy ), sh( i + e.yxy ), f.x ), mix( sh( i + e.xyy ), sh( i + 1. ), f.x ), f.y ), f.z ); }`)
			.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
				float dirt = sn( vSilt * 1.7 ) * .5 + sn( vSilt * 6. ) * .3 + sn( vSilt * 23. ) * .2;
				float lies = smoothstep( .35, .85, normalize( vUp ).y + ( dirt - .5 ) * .5 );
				float algae = smoothstep( .38, .66, dirt + .16 * smoothstep( 1.6, 0., vSilt.y - ${BED.toFixed(1)} ) );
				diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .42, .58, .34 ) + vec3( .006, .012, .004 ), algae * .85 );
				diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .070, .068, .050 ) * ( .6 + .8 * dirt ), lies * .9 );
				roughnessFactor = mix( roughnessFactor, .95, .7 );`);
	};
	s.customProgramCacheKey = () => 'drowned' + m.type + !!m.map;
	return s;
}


/** Everything the ten houses are made of, dry or drowned. */
async function materials(drowned, ruined = false) {
	const dress = m => drowned ? drown(m) : m;
	const [plaster, stone, tiles, blue, wood, floor] = await Promise.all([
		ruined ? surface('worn_mossy_plasterwall', { metres: 2.6, color: 0xa7a294, bump: 1.6 }) : surface('painted_plaster_wall', { metres: 2.4, color: 0xd8d2bd, bump: 1.4 }), surface('old_stone_wall', { metres: 1.6, color: 0xa89a86 }),
		surface('clay_roof_tiles_02', { metres: 1.9, color: ruined ? 0x8a7a6c : 0xc0a08c, bump: 1.6 }), ruined ? surface('weathered_planks', { metres: 1.3, color: 0x8a8d88 }) : surface('blue_painted_planks', { metres: 1.3, color: 0x8fb0b8 }),
		surface('wood_table_worn', { metres: 1.2, color: 0x7d624a }), surface('clay_floor_001', { metres: 2, color: 0xb09a80 })]);
	return { plaster: dress(plaster), stone: dress(stone), tiles: dress(tiles), blue: dress(blue), wood: dress(wood), floor: dress(floor),
		iron: dress(plain(ruined ? 0x4a2614 : 0x2a2521, ruined ? .9 : .6, ruined ? .2 : .5)), enamel: plain(0x24443a, .35, .2), cloth: dress(plain(0x6a2f28, .95)), dark: plain(0x050505, 1) };
}

/** One of the ten: a single room, a tiled roof, a blue door and a barred window. The front faces +z. */
function house(room, M, n, { open = false, x = 0, y = 0, z = 0, turn = 0, seed = n, ruin = false } = {}) {
	const g = new THREE.Group(), r = rng(seed * 77 + 3), o = { parent: g, solid: false };
	const W = 4.8, D = 4.0, H = 2.45, T = .24, base = .38;
	const box = (w, h, d, m, a, b, c, extra = {}) => room.box(w, h, d, m, a, b, c, { r: .012, ...o, ...extra });
	box(W + .24, base + .8, D + .24, M.stone, 0, base - (base + .8) / 2, 0, { r: .03 });
	box(1.5, 1.0, .85, M.stone, -.95, -.31, D / 2 + .5, { r: .03 }); box(1.9, .9, 1.3, M.stone, -.95, -.42, D / 2 + .75, { r: .03 });
	// front wall around a door and a window
	const f = D / 2 - T / 2, door = [-1.42, -.48, 2.02], win = [.55, 1.60, .98, 1.98];
	const wall = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, T, M.plaster, (x0 + x1) / 2, base + (y0 + y1) / 2, f);
	wall(-W / 2, door[0], 0, H); wall(door[0], door[1], door[2], H); wall(door[1], win[0], 0, H); wall(win[0], win[1], 0, win[2]); wall(win[0], win[1], win[3], H); wall(win[1], W / 2, 0, H);
	box(W, H, T, M.plaster, 0, base + H / 2, -f); box(T, H, D, M.plaster, -W / 2 + T / 2, base + H / 2, 0); box(T, H, D, M.plaster, W / 2 - T / 2, base + H / 2, 0);
	box(W - .1, .05, D - .1, M.floor, 0, base + .0, 0);
	// gables and roof
	const rise = 1.35, over = .55, slope = Math.atan2(rise, D / 2), long = Math.hypot(rise, D / 2) + over / Math.cos(slope);
	const gable = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, rise)]);
	for (const s of [-1, 1]) room.add(new THREE.ExtrudeGeometry(gable, { depth: T, bevelEnabled: false }).rotateY(Math.PI / 2), M.plaster, s * (W / 2 - T / 2) - T / 2, base + H, 0, o);
	for (const s of [-1, 1]) {
		const cols = 96, rows = 40, roof = new THREE.PlaneGeometry(W + .9, long, cols, rows), p = roof.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const u = p.getX(i), v = p.getY(i) + long / 2, course = v / .29 % 1, sag = -.05 * Math.sin(v / long * Math.PI) * (1 + .5 * noise2(u * .7 + seed, s + 3));
			p.setZ(i, .028 * Math.abs(Math.sin(u * Math.PI / .19)) + .030 * (1 - course) + sag + .02 * noise2(u * 3.1 + seed * 9, v * 3.3));
		}
		if (ruin) for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .30 * smooth(.50, .72, noise2(p.getX(i) * .9 + seed * 5, p.getY(i) * .9 + s * 7)));
		roof.computeVertexNormals();
		let tiles = roof.toNonIndexed();
		if (ruin) {                                              // tiles have fallen in where the noise says so
			const a = tiles.attributes.position, keep = [];
			for (let i = 0; i < a.count; i += 3) if (noise2(a.getX(i) * 1.1 + seed * 9, a.getY(i) * 1.1 + s * 3) + .25 * noise2(a.getX(i) * 6, a.getY(i) * 6 + seed) < .82) keep.push(i, i + 1, i + 2);
			const g2 = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(tiles.attributes)) { const arr = new Float32Array(keep.length * at.itemSize); keep.forEach((v, j) => { for (let c = 0; c < at.itemSize; c++) arr[j * at.itemSize + c] = at.array[v * at.itemSize + c]; }); g2.setAttribute(k, new THREE.BufferAttribute(arr, at.itemSize)); }
			tiles = g2;
		}
		const mesh = room.add(tiles, ruin ? Object.assign(M.tiles, { side: THREE.DoubleSide }) : M.tiles, 0, 0, 0, o);
		mesh.rotation.set(-(Math.PI / 2 - slope), 0, 0);
		const pivot = new THREE.Group(); pivot.rotation.y = s > 0 ? 0 : Math.PI;
		mesh.position.set(0, base + H + rise - Math.sin(slope) * long / 2 + .06, Math.cos(slope) * long / 2);
		pivot.add(mesh); g.add(pivot);
		for (let k = 0; k < 9; k++) { const b = box(.07, .09, .62, M.wood, -W / 2 + .1 + k * (W - .2) / 8, base + H - .11, s * (D / 2 + .22)); b.rotation.x = s * slope; }
	}
	for (let k = 0; k < 15; k++) room.add(new THREE.CylinderGeometry(.095, .10, .42, 12, 1, false).rotateZ(Math.PI / 2), M.tiles, -W / 2 - .3 + k * .385, base + H + rise + .08 + .008 * r(), 0, o);
	// door frame, door, window, shutters
	const dx = (door[0] + door[1]) / 2, dw = door[1] - door[0], front = D / 2;
	for (const s of [-1, 1]) box(.09, door[2], .14, M.wood, dx + s * (dw / 2 - .03), base + door[2] / 2, front - .05);
	box(dw + .16, .11, .16, M.wood, dx, base + door[2] + .02, front - .05);
	const leaf = new THREE.Group(); leaf.position.set(door[0] + .06, base + .02, front - .10); leaf.rotation.y = open ? 1.9 : 0; g.add(leaf);
	room.box(dw - .12, door[2] - .06, .045, M.blue, (dw - .12) / 2, door[2] / 2 - .02, 0, { ...o, parent: leaf, r: .006 });
	for (const h of [.35, 1.0, 1.68]) room.box(dw - .16, .10, .03, M.blue, (dw - .12) / 2, h, .035, { ...o, parent: leaf, r: .006 });
	room.box(.03, .14, .05, M.iron, dw - .24, 1.02, .05, { ...o, parent: leaf, r: .004 });
	const wx = (win[0] + win[1]) / 2, ww = win[1] - win[0], wh = win[3] - win[2], wy = base + (win[2] + win[3]) / 2;
	for (const s of [-1, 1]) { box(.07, wh + .1, .12, M.wood, wx + s * ww / 2, wy, front - .05); box(ww + .2, .07, .14, M.wood, wx, wy + s * wh / 2, front - .04); }
	for (let k = 1; k < 7; k++) room.rod([win[0] + k * ww / 7, wy - wh / 2, front - .08], [win[0] + k * ww / 7, wy + wh / 2, front - .08], .008, M.iron, o);
	for (const s of [-1, 1]) {
		const sh = new THREE.Group(); sh.position.set(wx + s * (ww / 2 + .03), wy, front + .02); sh.rotation.y = s * (.25 + .5 * r()); g.add(sh);
		room.box(ww / 2, wh, .035, M.blue, s * ww / 4, 0, 0, { ...o, parent: sh, r: .005 }); for (const h of [-.32, .32]) room.box(ww / 2 - .04, .07, .025, M.blue, s * ww / 4, h, .028, { ...o, parent: sh, r: .004 });
	}
	if (ruin) {                                                 // a rusted lock on the door
		room.add(new THREE.TorusGeometry(.028, .006, 8, 20), M.iron, dx + .30, base + 1.03, front + .02, o); box(.06, .055, .022, M.iron, dx + .30, base + .985, front + .025, { r: .006 });
		room.rod([dx + .18, base + 1.05, front + .01], [dx + .42, base + 1.05, front + .01], .010, M.iron, o);
	}
	// the number, painted by hand
	const sign = painting(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#e9e2cc'; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.fillStyle = '#8e2419'; c.font = `700 ${n > 9 ? 128 : 160}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 142); });
	room.add(new THREE.CircleGeometry(.17, 32), plain(0xffffff, .8, 0, { map: sign }), -.18, base + 1.75, front + .004, o);
	// table and chair, a pot, a shelf: what you see through the window
	box(1.0, .05, .6, M.wood, .95, base + .74, -.35); for (const [a, b] of [[.52, -.1], [1.38, -.1], [.52, -.6], [1.38, -.6]]) box(.05, .74, .05, M.wood, a, base + .37, b);
	box(1.5, .04, .25, M.wood, .9, base + 1.6, -D / 2 + .38); for (let k = 0; k < 5; k++) room.add(new THREE.LatheGeometry([[0, 0], [.07, 0], [.10, .08], [.06, .15], [.075, .19]].map(p => new THREE.Vector2(...p)), 20), k % 2 ? M.iron : M.floor, .35 + k * .27, base + 1.62, -D / 2 + .38, o);
	// bulb on a bracket, over the door
	const bulb = new THREE.Vector3(dx, base + door[2] + .22, front + .42);
	room.pipe([[dx, bulb.y + .16, front], [dx, bulb.y + .22, front + .22], [dx, bulb.y + .17, bulb.z]], .012, M.iron, { ...o, tension: .5 });
	room.add(new THREE.ConeGeometry(.17, .10, 28, 1, true), M.enamel, dx, bulb.y + .11, bulb.z, o); M.enamel.side = THREE.DoubleSide;
	g.position.set(x, y, z); g.rotation.y = turn;
	room.root.add(g); g.updateMatrixWorld(true);
	const world = p => p.clone().applyMatrix4(g.matrixWorld), out = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
	return { group: g, n, leaf, turn, local: world, bulb: world(bulb), window: world(new THREE.Vector3(wx, wy, front)), door: world(new THREE.Vector3(dx, base + 1.1, front)), inside: world(new THREE.Vector3(.75, base + 1.35, -.2)), out };
}

/** A glass bulb you can look at. */
function bulbMesh(room, at, on) {
	return room.add(new THREE.SphereGeometry(.045, 16, 12), on ? glow(60, 34, 13) : plain(0x8a8f8a, .1), at.x, at.y, at.z, { solid: false });
}

/** A tree painted from four sides from the scanned model, on one card that turns to the camera, so that hundreds of them cost almost nothing. */
export async function treeCards(renderer, name = 'tree_small_02') {
	const model = await loadModel(name), box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
	const stage = new THREE.Scene(), turned = new THREE.Group(); model.position.sub(new THREE.Vector3(mid.x, 0, mid.z)); turned.add(model); stage.add(turned);
	model.traverse(m => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ map: m.material.map, alphaTest: .4, side: THREE.DoubleSide }); });
	const w = Math.hypot(size.x, size.z), rt = new THREE.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.NoColorSpace });
	const cam = new THREE.OrthographicCamera(-w / 2 * 1.03, w / 2 * 1.03, size.y / 2 * 1.03, -size.y / 2, .1, 100); cam.position.set(0, mid.y, w + 5); cam.updateMatrixWorld();
	renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
	const clears = renderer.autoClear; renderer.autoClear = true;      // the same wood whichever set was loaded before (only the last view stays, which gives the open hill of every part)
	for (let k = 0; k < 4; k++) { turned.rotation.y = k * 1.9; turned.updateMatrixWorld(true); rt.viewport.set(k % 2 * 1024, (k >> 1) * 1024, 1024, 1024); renderer.setRenderTarget(rt); renderer.render(stage, cam); }
	renderer.autoClear = clears; rt.viewport.set(0, 0, 2048, 2048); renderer.setRenderTarget(null);
	const g = new THREE.PlaneGeometry(w / size.y, 1).translate(0, .5, 0), n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
	const material = new THREE.MeshStandardMaterial({ map: rt.texture, color: 0x4d564b, alphaTest: .35, side: THREE.DoubleSide, roughness: 1 });
	material.onBeforeCompile = s => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRise;').replace('#include <begin_vertex>', `vec3 transformed = position; vRise = position.y;
			#ifdef USE_INSTANCING
				vec3 root_ = ( modelMatrix * instanceMatrix * vec4( 0., 0., 0., 1. ) ).xyz; float pick = fract( sin( dot( instanceMatrix[ 3 ].xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), side_ = fract( pick * 7.7 ) < .5 ? -1. : 1.;
				vec2 to_ = normalize( cameraPosition.xz - root_.xz ); float big = length( instanceMatrix[ 1 ].xyz );
				transformed = inverse( mat3( instanceMatrix ) ) * ( vec3( to_.y, 0., - to_.x ) * position.x * side_ * big + vec3( 0., position.y * big, 0. ) );
				vMapUv = ( uv + vec2( mod( floor( pick * 4. ), 2. ), floor( pick * 2. ) ) ) * .5;
			#endif`);
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRise;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix( .10, 1., smoothstep( .15, .75, vRise ) );');
	};
	return { geometry: g, material, height: size.y };
}

/** Where the water meets the land: x of the left bank at z. */
const bank = z => -9.5 - .42 * Math.max(0, z - 2) + 21 * smooth(4, -112, z) + 1.6 * Math.sin(z * .09) + 90 * smooth(-122, -190, z) + 1.1 * (noise2(z * .25, 3) - .5);

/** Height of the land around the lake. */
function land(x, z) {
	const d = (bank(z) - x) * .92, up = Math.max(0, d);
	const rough = .5 * (fbm2(x * .35, z * .35, 4) - .5) * smooth(-1, 3, d);
	const hill = 27 * smooth(24, 150, d) * (.35 + 1.15 * fbm2(x * .011 + 4, z * .011, 5)) + 5 * smooth(18, 40, d) * fbm2(x * .06, z * .06, 3);
	const abut = 11.7 * smooth(-24, -33, x) * smooth(24, 38, z);                // the hillside that the dam leans on
	return abut + (d < 0 ? d * .28 : .9 * smooth(0, 5, up) + .035 * up + rough + hill) * (1 - smooth(-24, -33, x) * smooth(24, 38, z) * .8);
}

/**
 * The lake: ten new houses along the bank, hills behind them, the dam, and one drowned street below.
 * Everything that changes from night to night can be changed on the finished world:
 *   night(n)          n lights under the water, 10 - n bulbs on the shore (or night(off, lit) with lists of house numbers)
 *   sky(name)         a name from SKIES in shore.js
 */
export async function lakeside(film, renderer, { off = 1, lit = 1, ruined = false, sky: first = 'night', street: deep = true, level = 0 } = {}) {
	const air = new Room(), under = new Room(), M = await materials(false, ruined), glowsAir = [], lamps = [];
	const shore = await surface('river_small_rocks', { color: 0x8f8a7c }), soil = await surface('mud_cracked_dry_riverbed_002', { color: 0x7c705c });
	// ground
	const xs = [], zs = [];
	for (let i = 0; i <= 300; i++) { const t = i / 300 * 2 - 1; xs.push(-14 + 190 * Math.sign(t) * Math.abs(t) ** 2.1); }
	for (let i = 0; i <= 430; i++) zs.push(mix(60, -330, (i / 430) ** 1.25));
	const pos = [], uv = [], index = [], nx = xs.length;
	for (const z of zs) for (const x of xs) { pos.push(x, land(x, z), z); uv.push(x / 2.6, z / 2.6); }
	for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; index.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); }
	const ground = new THREE.BufferGeometry();
	ground.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ground.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ground.setIndex(index); ground.computeVertexNormals();
	const earth = shore.clone(); earth.userData = {};
	earth.onBeforeCompile = s => {
		s.uniforms.soilMap = { value: soil.map };
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform sampler2D soilMap;')
			.replace('#include <map_fragment>', `#include <map_fragment>
				vec3 dry = texture2D( soilMap, vMapUv * .8 ).rgb * vec3( .42, .37, .30 );
				diffuseColor.rgb = mix( diffuseColor.rgb, dry, smoothstep( .5, 1.1, vAt.y ) * .8 );
				diffuseColor.rgb = mix( diffuseColor.rgb, ${ruined || SKIES[first].day ? 'vec3( .060, .070, .030 ) * ( .6 + 1.4 * dry.g / .2 * .5 )' : 'vec3( .010, .013, .008 )'}, smoothstep( 1.9, 6., vAt.y ) );
				float damp = 1. - smoothstep( .02, .30, vAt.y ); diffuseColor.rgb *= 1. - .6 * damp;`)
			.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, .62, 1. - smoothstep( .02, .22, vAt.y ) );');
	};
	const land_ = new THREE.Mesh(ground, earth); land_.receiveShadow = true; air.root.add(land_);
	// ten houses
	const houses = [];
	for (let i = 0; i < 10; i++) {
		const z = -19 - i * 9.6, slopeX = (bank(z + 3) - bank(z - 3)) / 6, turn = Math.PI / 2 + Math.atan(slopeX) * .9 - .42, x = bank(z) - 6.6 - .8 * noise2(i * 3.3, 1);
		const h = house(air, M, i + 1, { x, y: land(x + 1, z) + .10, z, turn, ruin: ruined && i < 9, open: ruined && i === 9 });
		h.on = bulbMesh(air, h.bulb, true); h.dead = bulbMesh(air, h.bulb, false);
		h.light = new THREE.PointLight(new THREE.Color(1, .66, .32), 13, 26, 2); h.light.position.copy(h.bulb); air.root.add(h.light);
		h.level = 1;
		houses.push(h);
	}
	// trees
	const card = await treeCards(renderer), r = rng(21), many = [];
	if (SKIES[first].day) card.material.color.setHex(0x7d8a68);
	for (let i = 0; i < 1150; i++) {
		const z = 20 - 300 * r() ** 1.1, d = 13 + 130 * r() ** 1.7, x = bank(z) - d, s = (4.5 + 5 * r()) * (d < 20 ? .8 : 1.1);
		if (x < -190) continue;
		many.push(new THREE.Matrix4().compose(new THREE.Vector3(x, land(x, z) - .3, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6), new THREE.Vector3(s, s, s)));
	}
	const wood = new THREE.InstancedMesh(card.geometry, card.material, many.length); many.forEach((m, i) => wood.setMatrixAt(i, m)); wood.castShadow = true; wood.frustumCulled = false; air.root.add(wood);
	const dome = skyDome(); air.root.add(dome.mesh, dome.sun, dome.sun.target, dome.fill);
	const stand = (x, z) => new THREE.Vector3(x, land(x, z), z);
	const street = deep ? await drowned(under, { lit: 0, x: 5.5, z: -40, far: true }) : { lamps: [], glows: [], setLit() {}, setTime() {} };
	const world = { kind: 'lake', air: air.root, under: under.root, room: air, water: film.waterMesh(), ceiling: film.ceilingMesh(), houses, street, lamps: [...lamps, ...street.lamps], dome,
		glows: { air: glowsAir, water: street.glows }, airLight: new THREE.Vector3(.016, .024, .032), waterLight: new THREE.Vector3(.0035, .0105, .0095), stand, land, bank,
		/** A point in front of house n: x along the wall (to the right when you face the house from outside is -x), z out from the wall, on the ground. */
		front(n, x, z, up = 0) { const p = houses[n - 1].local(new THREE.Vector3(x, 0, z)); p.y = land(p.x, p.z) + up; return p; },
		night(offs, lits = offs) {
			const has = (v, n) => Array.isArray(v) ? v.includes(n) : n <= v;
			for (const h of houses) h.level = has(offs, h.n) ? 0 : 1;
			street.setLit(lits); world.refresh();
		},
		/** Call after changing houses[i].level (0..1), the strength of a bulb. */
		refresh() {
			glowsAir.length = 0;
			for (const h of houses) {
				const v = h.level * world.bulbs; h.on.visible = h.level > .02; h.dead.visible = !h.on.visible; h.light.visible = v > .01; h.light.intensity = 13 * v;
				h.on.material.color.setRGB(60 * h.level, 34 * h.level ** 1.3, 13 * h.level ** 1.8);
				if (h.light.visible && glowsAir.length < 12 - (world.extraGlows?.length ?? 0)) glowsAir.push({ at: h.bulb, color: new THREE.Vector3(1, .66, .32).multiplyScalar(58 * v) });
			}
			glowsAir.push(...world.extraGlows ?? []);
			world.glows.water = street.glows;
		},
		bulbs: 1,
		sky(name) { dome.set(name, world); world.refresh(); },
		setTime(t) { dome.setTime(t); street.setTime(t); for (const f of world.moving) f(t); }, moving: [] };
	await dressShore(world, M, { ruined }); await dam(world, { level });
	// Baba's boat, hidden until it is placed: world.boat.place(x, z, turn, t) floats it (the bow is its +x end); the rower sits at world.boat.seat, facing the stern
	const boat = world.boat = rowingBoat(await surface('weathered_planks', { metres: 1.4, color: 0x8a7a66 }), 0, 0, 0); boat.visible = false; air.root.add(boat);
	boat.place = (x, z, turn = 0, t = 0) => { boat.visible = true; boat.position.set(x, .10 + .018 * Math.sin(t * 1.1), z); boat.rotation.set(.020 * Math.sin(t * .9 + 1), turn, .012 * Math.sin(t * .7)); boat.updateMatrixWorld(true); };
	boat.spot = (x, y, z) => boat.localToWorld(new THREE.Vector3(x, y, z));
	world.reset = () => { boat.visible = false; world.rain.amount = 0; dome.flash = 0; if (world.dam) world.dam.wheel.rotation.z = 0; };
	world.rain = rainfall(); air.root.add(world.rain.mesh);
	world.sky(first); world.night(off, lit);
	return world;
}

/**
 * The village street: the same ten houses, five on each side, with a well and a bicycle.
 * Drowned in green water, or `dry` as it stood in 1998 (or as Meera sees it at the end). `level`: height of the water over a dry street.
 * setLit(n | [house numbers]) lights the houses; doors stand open where `doors` says so (the lit ones by default).
 */
export async function drowned(room, { lit = 3, x: X = 0, z: Z = 0, boat = false, haze = 1, dry = false, lift = 0, warmth = 1, far = false } = {}) {
	const M = await materials(!dry), glows = [], lamps = [], houses = [], r = rng(8), moving = [], drown_ = m => dry ? m : drown(m);
	const mud = drown_(await surface('mud_cracked_dry_riverbed_002', { color: dry ? 0x8a7a62 : 0x5e5a4a, bump: 1.6 })), stone = drown_(await surface('river_small_rocks', { metres: 2.2 }));
	const bed = (x, z) => BED + .16 * (fbm2(x * .5 + 9, z * .5, 4) - .5) * (dry ? .5 : 1) + 1.6 * smooth(9, 26, Math.abs(x)) * fbm2(x * .12, z * .12 + 5, 3);
	const g = new THREE.PlaneGeometry(90, 110, 220, 260).rotateX(-Math.PI / 2), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setY(i, bed(p.getX(i), p.getZ(i)));
	g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3, p.getZ(i) / 3);
	const holder = new THREE.Group(); holder.position.set(X, lift, Z); room.root.add(holder);
	const inner = new Room();
	const floor = new THREE.Mesh(g, mud); floor.receiveShadow = true; inner.root.add(floor);
	const at = v => v.clone().add(holder.position);
	// Odd numbers on the left, even on the right; the first two are nearest.
	for (let i = 0; i < 10; i++) {
		const side = i % 2 ? 1 : -1, z = 11 - Math.floor(i / 2) * 7.6 + side * .8, x = side * (4.9 + .5 * r()), h = house(inner, M, i + 1, { x, y: BED - .02, z, turn: -side * Math.PI / 2 + (r() - .5) * .10 });
		houses.push(h); h.level = 0; h.door_ = 0;
		const warm = new THREE.Color(1, .50, .13);
		const inside = h.lamp = new THREE.PointLight(warm, 34, 12, 2); inside.position.copy(h.inside); inner.root.add(inside);
		inside.castShadow = i > 1 && i < 5; inside.shadow.mapSize.set(1024, 1024); inside.shadow.camera.near = .08; inside.shadow.camera.far = 14; inside.shadow.bias = -.002; inside.shadow.normalBias = .02;
		lamps.push({ light: inside, home: h.inside.clone(), size: .07 });
		h.flame = inner.add(new THREE.SphereGeometry(.055, 16, 12).scale(1, 1.6, 1), glow(90, 40, 9), h.inside.x, h.inside.y, h.inside.z, { solid: false }); h.flame.castShadow = false;
	}
	holder.add(inner.root); holder.updateMatrixWorld(true);
	/** Houses that are lit; `level` 0..1 and `door` 0..1 can also be set on each house, then call refresh(). */
	const refresh = () => {
		glows.length = 0; for (const h of houses) if (h.sun) h.sun.visible = false;
		const on = houses.filter(h => h.level > .01), few = on.length <= 5;
		for (const h of houses) { h.lamp.visible = h.flame.visible = h.level > .01; h.lamp.intensity = 34 * h.level * warmth; h.flame.material.color.setRGB(90 * h.level, 40 * h.level, 9 * h.level); h.leaf.rotation.y = 1.9 * h.door_; }
		// From high above the lake each house is one light; close by, the light comes out of the window and the door.
		for (const h of on) {
			if (far) { h.sun ??= inner.add(new THREE.SphereGeometry(.16, 16, 12), glow(90, 40, 9), h.bulb.x, h.bulb.y + .15, h.bulb.z, { solid: false }); h.sun.visible = true; h.sun.material.color.setRGB(420 * h.level, 200 * h.level, 50 * h.level); glows.push({ at: at(h.bulb).add(new THREE.Vector3(0, .4, 0)), color: new THREE.Vector3(1, .54, .15).multiplyScalar(46 * h.level) }); continue; }
			glows.push({ at: at(h.window).addScaledVector(h.out, -.55), color: new THREE.Vector3(1, .52, .14).multiplyScalar(2.4 * haze * h.level), dir: h.out.clone().add(new THREE.Vector3(0, .10, 0)).normalize(), cone: .30 });
			if (few && h.door_ > .1) glows.push({ at: at(h.door).addScaledVector(h.out, -.55), color: new THREE.Vector3(1, .52, .14).multiplyScalar(2.0 * haze * h.level * h.door_), dir: h.out.clone(), cone: .35 });
		}
		if (torch) glows.push(torch.glow);
	};
	const setLit = (v, doors = v) => { const has = (q, n) => Array.isArray(q) ? q.includes(n) : n <= q; for (const h of houses) { h.level = has(v, h.n) ? 1 : 0; h.door_ = has(doors, h.n) ? 1 : 0; } refresh(); };
	let torch = null;
	// the well
	const wz = 1.9, wx = .75;
	inner.add(new THREE.LatheGeometry([[.62, 0], [.95, 0], [.95, .72], [.90, .80], [.66, .80], [.62, .72], [.62, 0]].map(q => new THREE.Vector2(...q)), 40), Object.assign(stone.clone(), { side: THREE.DoubleSide, onBeforeCompile: stone.onBeforeCompile, customProgramCacheKey: stone.customProgramCacheKey, userData: stone.userData }), wx, BED, wz);
	inner.add(new THREE.CircleGeometry(.62, 32).rotateX(-Math.PI / 2), M.dark, wx, BED + .45, wz);
	for (const s of [-1, 1]) inner.box(.12, 2.1, .12, M.wood, wx + s * .85, BED + 1.05, wz);
	inner.rod([wx - 1.0, BED + 2.0, wz], [wx + 1.0, BED + 2.0, wz], .05, M.wood); inner.rod([wx, BED + 2.0, wz], [wx + .02, BED + 1.0, wz], .010, M.cloth);
	inner.add(new THREE.CylinderGeometry(.15, .15, .10, 24).rotateZ(Math.PI / 2), M.wood, wx, BED + 2.0, wz);
	(await inner.prop('wooden_bucket_01', wx + .02, BED + .80, wz, { size: .30 })).traverse(o => { if (o.isMesh) o.material = drown_(o.material); });
	const wall = houses[2]; bicycle(inner, M, wall.window.x + .42, BED + .03, wall.window.z - .1, Math.PI / 2 + .05, -.22);
	// clay pots by the doors, stones, and weed that has grown in twenty-six years
	for (const h of houses) for (let k = 0; k < 2; k++) if (r() > .35) (await inner.prop('planter_pot_clay', h.door.x + h.out.x * (.7 + .3 * r()) + h.out.z * (1.1 + k * .5), BED + .02, h.door.z + h.out.z * .7 - h.out.x * (1.1 + k * .5), { size: .28 + .2 * r(), turn: r() * 6 })).traverse(o => { if (o.isMesh) o.material = drown_(o.material); });
	const weed = meshesOf(await loadModel('weed_plant_02')), blades = weed.map(m => {
		const mat = m.material.clone(); mat.color.setRGB(.30, .42, .22); mat.alphaTest = .45; mat.transparent = false; mat.side = THREE.DoubleSide;
		const i = new THREE.InstancedMesh(m.geometry, mat, 60); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; inner.root.add(i); return i;
	});
	if (!dry) for (let i = 0; i < 190; i++) {
		const near = r() < .7, z = -30 + 50 * r(), side = r() < .5 ? -1 : 1, x = near ? side * (2.55 + .5 * r()) : side * (7 + 9 * r()), b = blades[i % blades.length], s = 1.0 + 1.8 * r();
		if (Math.abs(x) < 3.3 && houses.some(h => Math.abs(h.door.z - z) < 1.0)) continue;
		if (b.count < 60) b.setMatrixAt(b.count++, new THREE.Matrix4().compose(new THREE.Vector3(x, bed(x, z) - .02, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6), new THREE.Vector3(s, s * (1 + r()), s)));
	}
	// specks drifting in the water
	const count = dry ? 1 : 5200, specks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x9aa68c, roughness: 1 }), count), home = [];
	for (let i = 0; i < count; i++) home.push([(r() - .5) * 11, BED + .1 + 11.5 * r() ** 1.3, 20 - 34 * r(), .0025 + .006 * r() ** 4, r() * 6.3]);
	specks.frustumCulled = false; specks.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inner.root.add(specks);
	const m4 = new THREE.Matrix4();
	moving.push(t => { home.forEach(([x, y, z, s, a], i) => { m4.makeScale(s, s, s); m4.setPosition(x + .10 * Math.sin(t * .31 + a), y + .06 * Math.sin(t * .23 + a * 2), z + .10 * Math.cos(t * .27 + a)); specks.setMatrixAt(i, m4); }); specks.instanceMatrix.needsUpdate = true; });
	const fill = new THREE.HemisphereLight(dry ? 0x3c5468 : 0x2a7478, dry ? 0x14110d : 0x081211, dry ? .5 : .75); inner.root.add(fill);
	const moon = new THREE.DirectionalLight(dry ? new THREE.Color(.55, .74, 1) : new THREE.Color(.25, .80, .85), .30); moon.position.set(4, 20, 3); inner.root.add(moon, moon.target);
	if (boat) {
		const wood = await surface('weathered_planks', { metres: 1.4, color: 0x8a7a66 });
		inner.root.add(rowingBoat(wood, boat.x, boat.z, boat.turn ?? .5));
		const from = new THREE.Vector3(boat.x + .55, -.10, boat.z + .15), to = new THREE.Vector3(...boat.at);
		torch = new THREE.SpotLight(new THREE.Color(1, .96, .84), 900, 40, .20, .5, 2); torch.position.copy(from); torch.target.position.copy(to); inner.root.add(torch, torch.target);
		torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.camera.near = .3; torch.shadow.camera.far = 25; torch.shadow.bias = -.002;
		torch.glow = { at: at(from), color: new THREE.Vector3(1, .96, .84).multiplyScalar(60 * haze), dir: to.clone().sub(from).normalize(), cone: Math.cos(.17) };
	}
	setLit(lit);
	return { houses, lamps, glows, torch, holder, room: inner, fill, moon, bed, setLit, refresh, setTime(t) { for (const f of moving) f(t); } };
}

/** An old black roadster, leaning on a wall. */
function bicycle(room, M, x, y, z, turn, lean) {
	const g = new THREE.Group(), o = { parent: g, solid: false }, m = M.iron, R = .34;
	for (const c of [-.54, .56]) {
		room.add(new THREE.TorusGeometry(R, .018, 10, 60), m, c, R, 0, o); room.add(new THREE.TorusGeometry(R - .025, .008, 8, 60), m, c, R, 0, o);
		for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; room.rod([c, R, (k % 2 ? 1 : -1) * .025], [c + (R - .02) * Math.cos(a), R + (R - .02) * Math.sin(a), 0], .0014, m, o); }
		room.add(new THREE.TorusGeometry(R + .035, .014, 8, 30, 2.5), m, c, R, 0, o).rotation.z = .5;
		room.rod([c, R, -.05], [c, R, .05], .02, m, o);
	}
	const T = (a, b, r = .014) => room.rod(a, b, r, m, o);
	const bb = [-.08, .30, 0], seat = [-.22, .84, 0], head = [.36, .86, 0], low = [.40, .70, 0];
	T(bb, seat); T(bb, low, .016); T([-.21, .80, 0], [.355, .83, 0]); T([.35, .93, 0], [.41, .66, 0], .018);
	for (const s of [-.04, .04]) { T([-.54, R, s], [bb[0], bb[1], s * .6], .008); T([-.54, R, s], [seat[0], .80, s * .5], .008); T([.56, R, s], [.41, .67, s * .7], .010); T([-.54, R, s], [-.60, .72, s * 2], .006); T([-.26, .72, s * 2], [-.82, .72, s * 2], .008); }
	T([seat[0], .82, 0], [-.235, .92, 0], .011); room.box(.26, .06, .17, M.wood, -.25, .95, 0, { ...o, r: .03 });
	T([.35, .93, 0], [.33, 1.02, 0], .012);
	room.pipe([[.16, 1.02, -.27], [.30, 1.05, -.24], [.36, 1.03, -.08], [.36, 1.03, .08], [.30, 1.05, .24], [.16, 1.02, .27]], .011, m, { ...o, tension: .5 });
	room.add(new THREE.TorusGeometry(.10, .008, 8, 40), m, bb[0], bb[1], .06, o); T([bb[0], bb[1], .07], [bb[0] + .12, bb[1] - .11, .07], .009); T([bb[0], bb[1], -.07], [bb[0] - .12, bb[1] + .11, -.07], .009);
	room.box(.09, .025, .08, m, bb[0] + .12, bb[1] - .11, .12, o); room.box(.09, .025, .08, m, bb[0] - .12, bb[1] + .11, -.12, o);
	const tilt = new THREE.Group(); tilt.add(g); g.rotation.x = lean; tilt.position.set(x, y, z); tilt.rotation.y = turn; room.root.add(tilt);
	return tilt;
}

/** A plank rowing boat, floating at y = 0. */
export function rowingBoat(wood, x, z, turn) {
	const L = 3.6, B = .68, H = .62, rows = 14, cols = 40, pos = [], uv = [], index = [];
	const hull = (u, v) => { const taper = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)), a = v * Math.PI / 2, w = Math.sin(Math.abs(a)) ** .75 * Math.sign(a); return [u * L / 2 * (1 - .06 * (1 - Math.abs(v))), -.24 + H * (1 - Math.cos(a) ** .7) + .16 * u * u, B * taper * w]; };
	for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows * 2; j++) { pos.push(...hull(i / cols * 2 - 1, j / rows - 1)); uv.push(i / cols * 2.6, j / rows * .7); }
	const k = rows * 2 + 1; for (let i = 0; i < cols; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; index.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals();
	const m = wood.clone(); m.side = THREE.DoubleSide; m.userData = {};
	const boat = new THREE.Group(), body = new THREE.Mesh(g, m); body.castShadow = body.receiveShadow = true; boat.add(body);
	const part = (w, h, d, a, b, c, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(a, b, c); o.rotation.y = ry; o.castShadow = true; boat.add(o); return o; };
	part(L * .9, .10, .05, 0, -.27, 0); part(.24, .03, 1.2, .1, .20, 0); part(.24, .03, .9, -.95, .22, 0); part(.24, .03, .9, 1.05, .22, 0);
	{	// the floorboards, above the water outside
		const y = -.055, at = [], ix = [], uvs = [], n = 28; for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1) * .93, a = Math.acos((1 - Math.max(0, (y + .24 - .16 * u * u) / H)) ** (1 / .7)), w = B * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * Math.sin(a) ** .75 + .01; for (const s of [-1, 1]) { at.push(u * L / 2, y, s * w); uvs.push(u * 1.3, s * w * .7); } if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
		const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); f.setIndex(ix); f.computeVertexNormals(); const o = new THREE.Mesh(f, m); o.receiveShadow = true; boat.add(o);
	}
	// Two oars that turn in their locks. row(phase, k): one stroke is 2 pi; k is how wide it is, 0 rests them. grip(1 | -1) is where a hand holds one, in the world.
	boat.oars = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(-.22, .30, s * .62); p.rotation.order = 'YXZ'; boat.add(p); const add = (g, z) => { const o = new THREE.Mesh(g, m); o.position.z = s * z; o.castShadow = true; p.add(o); };
		add(new THREE.CylinderGeometry(.021, .021, 2.06, 10).rotateX(Math.PI / 2), .51); add(new THREE.BoxGeometry(.15, .018, .60), 1.75); return p; });
	boat.row = (phase, k = 1) => boat.oars.forEach((p, i) => { const s = i ? 1 : -1; p.rotation.y = s * (.10 + .42 * k * Math.cos(phase)); p.rotation.x = s * (.20 + .09 * k * Math.sin(phase)); });
	boat.grip = s => boat.oars[s > 0 ? 1 : 0].localToWorld(new THREE.Vector3(0, 0, -s * .43)); boat.row(1.2, .3);
	boat.position.set(x, 0, z); boat.rotation.y = turn;
	return boat;
}
