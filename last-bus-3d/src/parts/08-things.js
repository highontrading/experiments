import * as THREE from 'three';
import { Room, glow, painting, plain } from '../room.js';
import { PASS, clamp, fbm2, halton, loadModel, mix, noise2, rng, shadowed, smooth } from '../util.js';
import { page, steel, WRITING } from '../props.js';
import { BED } from '../village.js';

/** Things and places that only Part 8 needs. */
const V = (...a) => new THREE.Vector3(...a);

/** A small light with a colour that is not a torch and not a lamp: L.set(point, strength). It leaves with the shot. haze: how much the air around it glows. */
export function soft(world, { color = [1, .62, .28], power = 2, shadow = true, haze = 0, far = 14, size = .05 } = {}) {
	const light = new THREE.PointLight(new THREE.Color(...color), power, 0, 2), stage = world.stage ?? world.root;
	light.castShadow = shadow; light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = .04; light.shadow.camera.far = far; light.shadow.bias = -.002; light.shadow.normalBias = .01; stage.add(light); world.props.push(light);
	const g = { at: V(), color: V(...color).multiplyScalar(haze) }; if (haze) world.glows.air.push(g);
	return { light, glow: g, set(at, k = 1) { const n = PASS.n * 5 + 1; light.position.copy(Array.isArray(at) ? V(...at) : at); g.at.copy(light.position).applyMatrix4(stage.matrixWorld); light.position.add(V(halton(n, 2) - .5, halton(n, 3) - .5, halton(n, 5) - .5).multiplyScalar(size * 2)); light.intensity = power * k; light.visible = k > .001; g.color.set(...color).multiplyScalar(haze * k); } };
}

/** The storm lantern that young Baba carried, hanging from its handle: the origin is where the hand holds it. */
export async function stormLantern() {
	const g = new THREE.Group(), model = (await loadModel('Lantern_01')).clone(true), box = new THREE.Box3().setFromObject(model), size = box.getSize(V()), k = .36 / size.y, mid = box.getCenter(V());
	model.position.set(-mid.x * k, -box.max.y * k, -mid.z * k); model.scale.setScalar(k); g.add(shadowed(model));
	model.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material.transparent || /glass/i.test(o.material.name)) o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .75, .26), transparent: true, opacity: .22, depthWrite: false }); else { o.material = o.material.clone(); o.material.color.multiplyScalar(.10); o.material.metalness = 0; o.material.metalnessMap = null; o.material.roughness = .8; o.material.roughnessMap = null; } } });
	g.flameAt = V(0, -.205, 0); g.flame = new THREE.Mesh(new THREE.SphereGeometry(.014, 16, 12).scale(1, 1.9, .8), glow(150, 78, 24)); g.flame.position.copy(g.flameAt); g.add(g.flame); return g;
}

/** June 1998 on the dam: a cloth banner for the minister between two bamboo poles, with strings of bulbs. The road is y 12; it hangs over X, Z and faces the way of `turn` (0 is +z). */
export function welcome(world, X, Z, turn = 0) {
	const room = new Room(), g = room.root, o = { solid: false }, bamboo = plain(0x7a6238, .7), W = 4.3, H = 1.25, y = 15.9, x = 0, z = 0;
	const cloth = painting(1720, 500, (c, w, h) => {
		c.fillStyle = '#b3211a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c24a'; c.lineWidth = 16; c.strokeRect(24, 24, w - 48, h - 48); c.fillStyle = '#f4e6b4'; c.textAlign = 'center';
		c.font = '700 118px FreeSans'; c.fillText('WELCOME', w / 2, 158); c.font = '700 104px FreeSans'; c.fillText('HONOURABLE MINISTER', w / 2, 292, w - 160); c.font = '700 74px FreeSans'; c.fillText('NEELKUND DAM  ·  15 JUNE 1998', w / 2, 410, w - 200);
		const r = rng(4); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(40,8,6,${.10 * r()})`; c.fillRect(r() * w, 0, 6 + 40 * r(), h); }
	});
	const sheet = new THREE.PlaneGeometry(W, H, 60, 16), p = sheet.attributes.position, m = room.add(sheet, plain(0xffffff, .8, 0, { map: cloth, side: THREE.DoubleSide }), x, y, z, o); m.position.z = .02; m.frustumCulled = false;
	for (const s of [-1, 1]) room.rod([x + s * (W / 2 + .06), 12, z], [x + s * (W / 2 + .06), 17.05, z], .035, bamboo, o);
	const bulbs = [], tint = [[1, .62, .24], [1, .30, .12], [.45, .9, .35], [1, .70, .30]];
	for (const [a, b, from, n] of [[V(x - W / 2, 16.9, z + .06), V(x + W / 2, 16.9, z + .06), 0, 13], [V(x - W / 2 - 7, 16.2, z + .06), V(x - W / 2, 16.9, z + .06), 2, 12], [V(x + W / 2, 16.9, z + .06), V(x + W / 2 + 7, 16.2, z + .06), 1, 12]]) {
		const at = k => a.clone().lerp(b, k).add(V(0, -.26 * Math.sin(k * Math.PI), 0)); room.pipe(Array.from({ length: 9 }, (_, i) => at(i / 8).toArray()), .005, plain(0x0c0c0c, .7), o);
		for (let i = 0; i < n; i++) { const q = at((i + .5) / n), c = tint[(i + from) % 4], b_ = room.add(new THREE.SphereGeometry(.032, 14, 10), glow(...c.map(v => v * 24)), q.x, q.y - .05, q.z, o); bulbs.push(b_); }
	}
	g.position.set(X, 0, Z); g.rotation.y = turn; world.stage.add(g); world.props.push(g);
	return { group: g, wave(t) { for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = .5 - p.getY(i) / H; p.setZ(i, (.10 * Math.sin(u * 2.1 + t * 2.4) + .04 * Math.sin(u * 5.3 - t * 3.7)) * (.3 + .7 * v) * Math.cos(u / W * 2.6)); } p.needsUpdate = true; sheet.computeVertexNormals(); } };
}

/** A tin bowl under a leak in the roof of the tunnel. A drop falls every `every` seconds; .set(t). The origin is the floor under it. */
export function leak(world, x, z, { every = 1.25, from = 2.25 } = {}) {
	const room = new Room(), g = room.root, o = { solid: false }, water = new THREE.MeshPhysicalMaterial({ color: 0x0b0f10, roughness: .03, clearcoat: 1 }), clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, emissive: 0x9aa4a0, emissiveIntensity: .12 });
	room.add(new THREE.LatheGeometry([[0, 0], [.062, 0], [.092, .052], [.096, .053], [.066, -.003], [0, -.003]].map(q => new THREE.Vector2(...q)), 56), steel, 0, .004, 0, o);
	const pool = new THREE.RingGeometry(0, .084, 72, 26).rotateX(-Math.PI / 2), p = pool.attributes.position, flat = pool.index; void flat; room.add(pool, water, 0, .042, 0, o).castShadow = false;
	const drop = room.add(new THREE.SphereGeometry(.0042, 14, 10), clear, 0, 1, 0, o), beads = Array.from({ length: 6 }, () => room.add(new THREE.SphereGeometry(.0019, 10, 8), clear, 0, -1, 0, o));
	g.position.set(x, .002, z); world.stage.add(g); world.props.push(g);
	return { group: g, set(t) {
		const c = ((t % every) + every) % every, fall = Math.sqrt(2 * from / 9.8), y = from - 4.9 * (c - (every - fall)) ** 2; drop.visible = c > every - fall; drop.position.y = Math.max(.045, y); drop.scale.set(.8, 1.9, .8);
		for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, .0034 * Math.sin((r - c * .26) * 190) * Math.exp(-(((r - c * .26) / .030) ** 2)) * Math.exp(-c * 3) + .0004 * Math.sin(r * 160 - t * 9)); } p.needsUpdate = true; pool.computeVertexNormals();
		beads.forEach((b, i) => { const a = i * 1.05 + Math.floor(t / every), v = .75 + .12 * (i % 3); b.visible = c < .17; b.position.set(.20 * c * Math.cos(a), .046 + v * c - 4.9 * c * c, .20 * c * Math.sin(a)); });
	} };
}

/** The page that was torn out of Baba's notebook, sticking out of a breast pocket: the top edge at y = .083, facing +z, the pocket over its lower half. */
export function tornPage() {
	const g = new THREE.Group(), room = new Room(), m = page(WRITING.torn, { w: .125, h: .172 }), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .010 * Math.abs(p.getX(i)) / .06 + .003 * noise2(p.getX(i) * 30, p.getZ(i) * 22)); m.geometry.computeVertexNormals();
	m.material.side = THREE.DoubleSide; m.material.alphaTest = .5; m.rotation.x = Math.PI / 2; const coat = plain(0x1c2019, .55); room.box(.138, .135, .010, coat, 0, -.080, .014, { solid: false, r: .004 }); room.box(.142, .022, .012, coat, 0, -.020, .016, { solid: false, r: .004 }); g.add(m, room.root); return g;
}

/** The lamps beside the ten doors in 1998, one glow for each lit house. Call it after every change of the levels or of the water. Also puts dark hills round the village. */
export function lampsOf1998(world) {
	const s = world.street;
	if (!world.oil98) {
		world.oil98 = s.houses.map(h => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12).scale(1, 1.5, 1), glow(1, 1, 1)); m.position.copy(h.bulb); s.room.root.add(m); return { m, g: { at: V(), color: V() } }; });
		const n = 240, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, R = 74 + 14 * Math.sin(a * 3 + 1), top = 3 + 15 * fbm2(Math.cos(a) * 2.1 + 5, Math.sin(a) * 2.1 + 5, 5) * (.7 + .3 * Math.sin(a * 2 + .5)) + .9 * fbm2(i * .9, 3, 2); for (const [r, y] of [[R - 34, BED - .4], [R - 10, BED + top * .55], [R, BED + top]]) pos.push(r * Math.cos(a), y, r * Math.sin(a)); if (i < n) for (const k of [0, 1]) { const q = i * 3 + k; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); s.room.root.add(new THREE.Mesh(g, plain(0x232b22, 1, 0, { side: THREE.DoubleSide })));
	}
	world.glows.air = s.houses.map((h, i) => { const { m, g } = world.oil98[i], v = h.level; m.visible = v > .01; m.material.color.setRGB(120 * v, 56 * v, 15 * v); g.at.copy(h.bulb).add(s.holder.position); g.color.set(1, .56, .20).multiplyScalar(9 * v); return g; }).filter(g => g.color.x > .01);
}

/** A ring of waves and a few drops where something small falls into the water at y = 0. .set(seconds since it fell) */
export function plop(world, x, z) {
	const room = new Room(), g = room.root, clear = new THREE.MeshPhysicalMaterial({ color: 0x5c6a6c, roughness: .04, transparent: true, opacity: .55 }), beads = Array.from({ length: 16 }, (_, i) => room.add(new THREE.SphereGeometry(.0011 + .0008 * (i * .37 % 1), 10, 8).scale(1, 1.5, 1), clear, 0, -1, 0, { solid: false }));
	const ring = new THREE.PlaneGeometry(.9, .9, 90, 90).rotateX(-Math.PI / 2), p = ring.attributes.position, m = new THREE.MeshPhysicalMaterial({ color: 0x05080a, roughness: .06, clearcoat: 1, transparent: true, opacity: .8, depthWrite: false }), u = { at: { value: 0 } }; m.onBeforeCompile = s => { s.uniforms.at = u.at; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR; uniform float at;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat far_ = ( length( vR ) - at * .34 ) / .07; diffuseColor.a *= exp( - far_ * far_ ) * exp( - at * 1.6 ) * smoothstep( .44, .34, length( vR ) );'); };
	const sheet = room.add(ring, m, 0, .004, 0, { solid: false }); sheet.castShadow = false; g.position.set(x, 0, z); world.stage.add(g); world.props.push(g);
	return { group: g, set(c) {
		sheet.visible = c > 0; const k = Math.max(0, c); u.at.value = k; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), d = r - k * .34; p.setY(i, .010 * Math.cos(d * 85) * Math.exp(-((d / .055) ** 2)) * Math.exp(-k * 1.3) * smooth(0, .05, k)); } p.needsUpdate = true; ring.computeVertexNormals();
		beads.forEach((b, i) => { const a = i * 2.4, v = .9 + .5 * (i * .37 % 1); b.visible = c > 0 && c < .30; b.position.set((.02 + .32 * k) * Math.cos(a), .004 + v * k - 4.9 * k * k, (.02 + .32 * k) * Math.sin(a)); });
	} };
}

/** The dam from below: moonlight that rakes along the wall, and the dark marks of a hundred leaks. */
export function rake(world) {
	const d = world.dome, to = [.90, .46, .30]; d.now = { ...d.now, to, power: 5, fill: [0, 0, .9] }; d.mesh.material.uniforms.to.value.set(...to).normalize();
	const marks = painting(2048, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rng(14); for (let i = 0; i < 420; i++) { const x = r() * w, y = r() ** 1.5 * h * .8, l = h * (.15 + .8 * r()), b = 2 + 22 * r() ** 3, g = c.createLinearGradient(0, y, 0, y + l), a = .25 + .5 * r(), k = r() < .2 ? '120,122,116' : '8,10,12'; g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(.08, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - b * .3, y); for (let q = 0; q <= 10; q++) c.lineTo(x - b * (.3 + .07 * q) + 5 * noise2(q * .6, i), y + l * q / 10); for (let q = 10; q >= 0; q--) c.lineTo(x + b * (.3 + .07 * q) + 5 * noise2(q * .6, i + 50), y + l * q / 10); c.fill(); } c.fillStyle = 'rgba(6,8,10,.55)'; for (let y = 90; y < h; y += 118) c.fillRect(0, y, w, 1.6); });
	const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 36), new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: .35, color: 0xffffff, depthWrite: false })); m.position.set(0, 18, -6.12); m.rotation.x = -.34; m.receiveShadow = true; world.stage.add(m); world.props.push(m);
	const cool = new THREE.Mesh(new THREE.PlaneGeometry(120, 38), new THREE.MeshStandardMaterial({ color: 0x3a4248, transparent: true, opacity: .55, roughness: .9, depthWrite: false })); cool.position.set(0, 18, -6.15); cool.rotation.x = -.34; cool.receiveShadow = true; world.stage.add(cool); world.props.push(cool);
}

/** An almost empty packet of biscuits: wax paper torn open at one end, two biscuits left and some crumbs. */
export function packet() {
	const room = new Room(), g = room.root, o = { solid: false }, r = rng(6), L = .15, W = .062, H = .021;
	const print = painting(1024, 420, (c, w, h) => { c.fillStyle = '#d9b23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#a4201a'; c.fillRect(0, h * .24, w, h * .52); c.fillStyle = '#f3e6c0'; c.textAlign = 'center'; c.font = '700 116px FreeSans'; c.fillText('GLUCOSE', w * .47, h * .50); c.font = '700 64px FreeSans'; c.fillText('BISCUITS', w * .47, h * .68); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '60,30,10'},${.05 + .10 * r()})`; c.fillRect(r() * w, r() * h, 2 + 60 * r(), 1 + 2 * r()); } });
	const sleeve = new THREE.PlaneGeometry(1, 1, 60, 72), p = sleeve.attributes.position, uv = sleeve.attributes.uv;
	for (let i = 0; i < p.count; i++) {
		const u = p.getX(i) + .5, a = -(p.getY(i) + .5) * 2 * Math.PI, end = smooth(.52, 1, u), rag = 1 + .05 * noise2(a * 3, 4) + .035 * noise2(a * 11, 9), flat = mix(1, .42, end), q = v => Math.sign(v) * Math.abs(v) ** .45, shut = smooth(.07, 0, u), crease = .0016 * (noise2(u * 26, a * 2.2) - .5) * (.6 + 1.8 * end);
		p.setXYZ(i, W / 2 * q(Math.cos(a)) * (1 + .10 * end) + crease, H / 2 + .001 + (H / 2 * flat * (1 - .85 * shut) * q(Math.sin(a)) - H / 2 * (1 - flat)) + crease, (u * (u > .9 ? rag : 1) - .5) * L);
		uv.setXY(i, 1 - u, clamp(.5 - .48 * q(Math.cos(a)), 0, 1));
	}
	sleeve.computeVertexNormals(); const m = room.add(sleeve, plain(0xffffff, .32, 0, { map: print, side: THREE.DoubleSide }), 0, 0, 0, o); m.rotation.y = 0;
	const bake = plain(0xb07a3c, .9); for (const [x, y, z, a] of [[.002, .0045, .088, .10], [.058, .004, .060, .9]]) { const b = room.box(.040, .0065, .056, bake, x, y, z, { ...o, r: .003 }); b.rotation.y = a; for (let k = 0; k < 8; k++) { const d = room.add(new THREE.CylinderGeometry(.0011, .0011, .0004, 8), plain(0x5a3414, 1), 0, 0, 0, o); d.position.copy(b.position).add(V((k % 2 - .5) * .018, .0034, (Math.floor(k / 2) - 1.5) * .012).applyAxisAngle(V(0, 1, 0), a)); } }
	for (let k = 0; k < 26; k++) { const s = .0012 + .0022 * r() ** 2; room.box(s * 1.5, s, s, bake, .02 + .09 * (r() - .4), s / 2, .085 + .07 * (r() - .5), { ...o, r: s * .3 }); }
	return g;
}
