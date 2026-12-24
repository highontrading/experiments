import * as THREE from 'three';
import { painting, plain, surface, glow } from './room.js';
import { halton, loadModel, meshesOf, noise2, rng, smooth } from './util.js';

/** Times of day. Directions point towards the sun or the moon. */
export const SKIES = {
	night: { to: [.012, .235, -.96], light: [.55, .74, 1], power: .34, disc: 5, halo: 1, horizon: [.034, .050, .066], zenith: [.009, .015, .026], cloud: [.42, .78], silver: [.62, .78, 1], stars: .30, fill: [0x3c5468, 0x0c0d0c, .42], air: [.016, .024, .032], mist: 1, exposure: 2.2, bulbs: 1, water: [.0035, .0105, .0095] },
	dawn: { day: true, to: [.80, .115, -.42], light: [1, .60, .38], power: 5.0, disc: 30, halo: 2.2, horizon: [.60, .37, .30], zenith: [.15, .20, .33], cloud: [.40, .85], silver: [1, .55, .34], stars: 0, fill: [0x7f8fb8, 0x4a3a30, .75], air: [.42, .32, .29], mist: 2.4, exposure: 1.45, bulbs: .12, water: [.010, .030, .028] },
	grey: { day: true, to: [.35, .80, -.40], light: [.86, .93, 1], power: .75, disc: 0, halo: .1, horizon: [.40, .44, .46], zenith: [.24, .27, .30], cloud: [.10, .70], silver: [.5, .55, .6], stars: 0, fill: [0xa8b8c4, 0x5a5348, 1.25], air: [.30, .33, .35], mist: 2.4, exposure: .92, bulbs: .3, water: [.010, .034, .032] },
	day: { day: true, to: [.80, .56, .22], light: [1, .94, .82], power: 5.2, disc: 60, halo: 1, horizon: [.60, .66, .70], zenith: [.16, .30, .58], cloud: [.55, .90], silver: [1, 1, 1], stars: 0, fill: [0xa8b8cc, 0x8a7250, 1.0], air: [.46, .48, .50], mist: 1, exposure: 1.15, bulbs: .1, water: [.02, .06, .055] },
	evening: { day: true, to: [.55, .13, -.82], light: [1, .52, .22], power: 4.6, disc: 40, halo: 2.4, horizon: [.78, .38, .15], zenith: [.14, .17, .30], cloud: [.42, .80], silver: [1, .50, .20], stars: 0, fill: [0x8a86a8, 0x4a3524, .75], air: [.50, .29, .15], mist: 1.8, exposure: 1.25, bulbs: .3, water: [.012, .028, .024] },
	dusk: { to: [-.3, .5, -.8], light: [.55, .66, 1], power: .35, disc: 0, halo: .4, horizon: [.20, .17, .22], zenith: [.035, .055, .115], cloud: [.42, .80], silver: [.35, .30, .40], stars: .05, fill: [0x55688c, 0x1a1814, .85], air: [.085, .090, .125], mist: 1.5, exposure: 1.5, bulbs: 1, water: [.005, .015, .014] },
	storm: { to: [.30, .75, -.55], light: [.55, .72, 1], power: .12, disc: 0, halo: 0, horizon: [.026, .033, .040], zenith: [.008, .011, .015], cloud: [.15, .75], silver: [.3, .4, .5], stars: 0, fill: [0x40586a, 0x0e0f0e, .38], air: [.022, .030, .037], mist: 2.6, exposure: 2.4, bulbs: 1, water: [.0035, .0105, .0095], rain: 1 },
	gathering: { day: true, to: [.5, .5, -.5], light: [.8, .88, 1], power: .45, disc: 0, halo: 0, horizon: [.20, .22, .23], zenith: [.055, .062, .070], cloud: [.05, .62], silver: [.2, .22, .25], stars: 0, fill: [0x8393a0, 0x3e3a33, .85], air: [.14, .16, .17], mist: 2, exposure: 1.15, bulbs: .5, water: [.006, .02, .019] },
};

/** Sky, sun or moon, and light from the whole sky. The shadow of the sun follows whatever the camera looks at. */
export function skyDome() {
	const V = a => new THREE.Vector3(...a), u = { to: { value: V([0, 1, 0]) }, time: { value: 0 }, horizon: { value: V([0, 0, 0]) }, zenith: { value: V([0, 0, 0]) }, silver: { value: V([1, 1, 1]) }, cloudEdge: { value: new THREE.Vector2() }, k: { value: V([0, 0, 0]) }, flash: { value: 0 }, day: { value: 0 } };
	const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
		vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
		fragmentShader: `varying vec3 d; uniform vec3 to, horizon, zenith, silver, k; uniform vec2 cloudEdge; uniform float time, flash, day;
			float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
			float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1. ), f.x ), f.y ); }
			float fbm( vec2 p ) { float s = 0., a = .5; for ( int i = 0; i < 6; i ++ ) { s += a * n( p ); p = p * 2.03 + 11.; a *= .5; } return s; }
			void main() {
				vec3 v = normalize( d ); float y = max( v.y, 0. );
				vec3 c = mix( horizon, zenith, smoothstep( 0., .55, y ) );
				vec2 p = v.xz / ( y + .16 ) * 1.3; float shape = fbm( p + vec2( time * .004, 0. ) + fbm( p * 1.7 ) * .7 ), cloud = smoothstep( cloudEdge.x, cloudEdge.y, shape );
				float m = max( dot( v, to ), 0. );
				float star = 0.; vec3 g = v * 190., id = floor( g ); vec3 o = fract( g ) - .5; float r = h( id.xy + id.z * 7.7 );
				if ( r > .985 ) star = smoothstep( .16, .0, length( o ) ) * ( r - .985 ) * 66.;
				c += vec3( .8, .9, 1. ) * star * k.z * ( 1. - cloud ) * smoothstep( .05, .3, y );
				c += silver * k.y * ( .035 * pow( m, 8. ) + .16 * pow( m, 60. ) + .5 * pow( m, 600. ) ) * ( .35 + 1.1 * cloud );
				c += silver * smoothstep( .99988, .99994, m ) * k.x * ( 1. - .55 * cloud );
				vec3 body = day > .5 ? mix( horizon * 1.05 + silver * .10, zenith * .9 + .06, smoothstep( .1, .8, shape ) ) : c * .8 + vec3( .010, .014, .019 );
				c = mix( c, body, cloud * .7 );
				c += vec3( .55, .68, 1. ) * flash * ( .15 + 1.2 * shape * shape );
				gl_FragColor = vec4( c, 1. );
			}` }));
	const sun = new THREE.DirectionalLight(0xffffff, 1), fill = new THREE.HemisphereLight(0xffffff, 0x000000, 1), centre = new THREE.Vector3(0, 0, -55);
	sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
	const dome = { mesh, sun, fill, half: 78, now: SKIES.night, name: 'night', pass: 0,
		set(name, world) {
			const s = SKIES[name]; dome.now = s; dome.name = name;
			u.to.value.set(...s.to).normalize(); u.horizon.value.set(...s.horizon); u.zenith.value.set(...s.zenith); u.silver.value.set(...s.silver); u.cloudEdge.value.set(...s.cloud); u.k.value.set(s.disc, s.halo, s.stars); u.day.value = s.day ? 1 : 0;
			sun.color.setRGB(...s.light); sun.intensity = s.power; fill.color.setHex(s.fill[0]); fill.groundColor.setHex(s.fill[1]); fill.intensity = s.fill[2];
			world.airLight.set(...s.air); world.mist = s.mist; world.exposure = s.exposure; world.bulbs = s.bulbs; world.waterLight.set(...s.water); world.wet = s.rain ?? 0;
			dome.base = [...s.air];
			dome.focus(centre, dome.half);
		},
		/** Give the shadow map to the part of the world that is in the picture. */
		focus(at, half) {
			centre.copy(at); dome.half = half;
			Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 420 }); sun.shadow.camera.updateProjectionMatrix();
			sun.shadow.normalBias = half * .0009; dome.setTime(u.time.value);
		},
		/** A flash of lightning: 0..1. */
		flash: 0,
		setTime(t) {
			u.time.value = t; u.flash.value = dome.flash; dome.pass++;
			// the sun is a disc, so every pass looks at it from another point
			const s = dome.now, k = dome.pass % 32 + 1, w = (s.day ? .012 : .010) * (s.disc ? 1 : 5), dir = u.to.value.clone().add(new THREE.Vector3(halton(k, 2) - .5, halton(k, 3) - .5, halton(k, 5) - .5).multiplyScalar(w * 2)).normalize();
			sun.position.copy(dir).multiplyScalar(200).add(centre); sun.target.position.copy(centre); sun.target.updateMatrixWorld();
			sun.intensity = s.power + 3.2 * dome.flash; fill.intensity = s.fill[2] + 1.3 * dome.flash;
		} };
	return dome;
}

/** Two or three quick flashes starting at `at`, as a function of time. */
export const lightning = (t, at, strength = 1) => { const d = t - at; return d < 0 || d > 1 ? 0 : strength * Math.max(0, Math.exp(-d * 16), .7 * Math.exp(-Math.abs(d - .16) * 26), .9 * Math.exp(-Math.max(0, d - .30) * 7) * (d > .28)); };

/** Rain in the air around the camera. world.rain.amount 0..1 */
export function rainfall(count = 8000) {
	const r = rng(77), seeds = Array.from({ length: count }, () => [r(), r(), r(), .7 + .6 * r()]), g = new THREE.BufferGeometry(), pos = new Float32Array(count * 6);
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	const mesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(.05, .062, .072), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
	mesh.frustumCulled = false; mesh.visible = false;
	const W = 13, H = 10;
	return { mesh, amount: 0, light: 1, set(eye, time) {
		mesh.visible = this.amount > .01; if (!mesh.visible) return;
		const t = Math.floor(time * 24) / 24, wrap = (a, w) => ((a % w) + w) % w, n = Math.floor(count * this.amount);
		for (let i = 0; i < count; i++) {
			const [a, b, c, v] = seeds[i], x = eye.x - W / 2 + wrap(a * W - eye.x + t * .9, W), z = eye.z - W / 2 + wrap(c * W - eye.z, W), y = i < n && Math.hypot(x - eye.x, z - eye.z) > 1.3 ? eye.y - H / 2 + wrap(b * H - eye.y - t * 9.5 * v, H) : -999;
			pos.set([x, y, z, x - .035, y + .34 * v, z], i * 6);
		}
		g.attributes.position.needsUpdate = true; mesh.material.color.setRGB(.030, .037, .043).multiplyScalar(this.light);
	} };
}

const once = new Map(), model = async name => { if (!once.has(name)) once.set(name, loadModel(name)); return meshesOf(await once.get(name)); };

/** Scatter a scanned plant. `where` gives [x, y, z, size, turn]. */
export async function scatter(root, name, where, tint = [1, 1, 1]) {
	for (const m of await model(name)) {
		const mat = m.material.clone(); mat.color.setRGB(...tint); mat.alphaTest = Math.max(mat.alphaTest, .4); mat.transparent = false; mat.side = THREE.DoubleSide;
		const i = new THREE.InstancedMesh(m.geometry, mat, where.length); i.frustumCulled = false; i.receiveShadow = true;
		where.forEach(([x, y, z, s, a], k) => i.setMatrixAt(k, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s, s, s)))); root.add(i);
	}
}

export const boardPicture = () => painting(1024, 720, (c, w, h) => {
	c.fillStyle = '#2f5a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9d2b8'; c.lineWidth = 12; c.strokeRect(26, 26, w - 52, h - 52);
	c.fillStyle = '#e6dfc6'; c.textAlign = 'center'; c.font = '700 58px FreeSans'; c.fillText('NEELKUND DAM PROJECT', w / 2, 128); c.fillRect(120, 156, w - 240, 6);
	c.font = '700 92px FreeSans'; c.fillText('NEELKUND VILLAGE', w / 2, 278); c.font = '700 64px FreeSans'; c.fillText('10 HOUSES', w / 2, 380); c.fillText('ALL FAMILIES MOVED', w / 2, 480); c.fillText('JUNE 1998', w / 2, 580); c.font = '400 34px FreeSans'; c.fillText('BY ORDER, IRRIGATION DEPARTMENT', w / 2, 656);
	const r = rng(12); for (let i = 0; i < 900; i++) { const e = r(), x = e < .5 ? r() * w : (r() < .5 ? r() ** 2.4 * 200 : w - r() ** 2.4 * 200), y = e < .5 ? (r() < .5 ? r() ** 2.4 * 170 : h - r() ** 2.4 * 170) : r() * h, q = 2 + 26 * r() ** 4; c.fillStyle = `rgba(${74 + 40 * r()},${50 + 24 * r()},${30 + 14 * r()},${.25 + .5 * r()})`; c.beginPath(); c.ellipse(x, y, q, q * (.6 + r()), r() * 6, 0, 7); c.fill(); if (r() < .12) c.fillRect(x, y, 2 + 3 * r(), 40 + 130 * r()); }
});

/** What stands along the shore: the board, Aaji's stove and pots, washing on a line, grass, a path. */
export async function dressShore(world, M, { ruined }) {
	const room = world.room, o = { solid: false }, r = rng(31), day = world.dome;
	const put = (p, make) => { const g = new THREE.Group(); g.position.copy(p); room.root.add(g); make(g, { ...o, parent: g }); return g; };
	// the board stands a few steps before house one
	const b = world.stand(world.bank(-9.5) - 4.6, -9.5), post = plain(0x3a2f28, .8, .4);
	world.board = put(b, (g, q) => {
		for (const s of [-1, 1]) room.rod([s * .62, -.4, -.044], [s * .62, 1.95, -.044], .032, post, q);
		const face = plain(0xffffff, .75, .1, { map: boardPicture() }); room.box(1.62, 1.16, .02, post, 0, 1.52, 0, { ...q, r: .004 });
		room.add(new THREE.PlaneGeometry(1.6, 1.13), face, 0, 1.52, .0125, q);
	}); world.board.rotation.y = 1.05;
	// Aaji's stove: a horseshoe of clay in front of house two, a kettle, glasses
	const clay = await surface('clay_floor_001', { metres: 1, color: ruined ? 0x6f655a : 0xa8764e }), steel = plain(0xb9b7b0, .28, .95), soot = plain(0x0b0a09, .9);
	const at = world.front(2, 1.9, 4.6);
	world.stove = put(at, (g, q) => {
		const ring = new THREE.Shape(); ring.absarc(0, 0, .27, 2.2, 2.2 + 5.2); ring.absarc(0, 0, .16, 2.2 + 5.2, 2.2, true);
		const body = new THREE.ExtrudeGeometry(ring, { depth: .20, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4, curveSegments: 40 }).rotateX(-Math.PI / 2); room.add(body, clay, 0, .0, 0, q);
		room.add(new THREE.CircleGeometry(.17, 24).rotateX(-Math.PI / 2), soot, 0, .02, 0, q);
		if (!ruined) {
			room.add(new THREE.LatheGeometry([[0, 0], [.10, 0], [.13, .04], [.13, .10], [.10, .15], [.05, .17], [0, .17]].map(p => new THREE.Vector2(...p)), 32), steel, 0, .235, 0, q);
			room.pipe([[.12, .32, 0], [.19, .36, 0], [.21, .40, 0]], .014, steel, q); room.pipe([[-.07, .40, 0], [-.05, .50, 0], [.05, .50, 0], [.07, .40, 0]], .007, steel, q);
			for (let k = 0; k < 4; k++) { const e = room.rod([-.05 + k * .03, .05, .10 + .02 * k], [-.02 + k * .02, .04, .46 - .03 * k], .014, M.wood, q); e.material = k % 2 ? M.wood : soot; }
			g.ember = room.add(new THREE.IcosahedronGeometry(.055, 1), glow(9, 1.9, .25), 0, .05, .04, q); g.ember.castShadow = false;
			for (const [x, z] of [[.46, .05], [.55, .13], [.44, .19]]) room.add(new THREE.LatheGeometry([[0, .004], [.029, .004], [.037, .085], [.039, .085], [.031, 0], [0, 0]].map(p => new THREE.Vector2(...p)), 28), steel, x, .0, z, q);
		} else {
			const twig = plain(0x5a4a36, .95), rr = rng(5);
			for (let k = 0; k < 110; k++) { const a = rr() * 6.3, R = .075 + .035 * rr(), y = .04 + .07 * rr(), s = .5 + .5 * rr(); room.rod([R * Math.cos(a), y, R * Math.sin(a)], [R * Math.cos(a + s), y + .02 * (rr() - .5), R * Math.sin(a + s)], .0025, twig, q); }
			for (const [x, z] of [[.01, .012], [-.022, -.006]]) room.add(new THREE.SphereGeometry(.013, 16, 12).scale(1, 1, 1.3), plain(0xb9c8c0, .5), x, .055, z, q);
		}
	}); world.stove.rotation.y = world.houses[1].turn - .5;
	if (!ruined) {
		room.prop && (await room.prop('folding_wooden_stool', ...world.front(2, 2.75, 4.5).toArray(), { size: .30, turn: .4 }));
		for (const [n, x, z, s] of [[2, 2.3, 2.35, .42], [2, 1.8, 2.3, .34], [4, 2.1, 2.4, .40], [6, -2.2, 2.4, .36], [8, 2.0, 2.4, .40]]) await room.prop('planter_pot_clay', ...world.front(n, x, z).toArray(), { size: s, turn: x * 9 });
		// washing between houses three and four
		const A = world.front(3, -2.7, 2.7), B = world.front(4, 2.7, 2.7); for (const p of [A, B]) room.rod([p.x, p.y - .2, p.z], [p.x, p.y + 1.9, p.z], .03, M.wood, o);
		const line = []; for (let k = 0; k <= 12; k++) { const t = k / 12; line.push([A.x + (B.x - A.x) * t, A.y + 1.85 + (B.y - A.y) * t - .16 * Math.sin(t * Math.PI), A.z + (B.z - A.z) * t]); } room.pipe(line, .004, M.iron, o);
		const cloths = [[.16, .34, 0x7a2a22, 1.0], [.38, .52, 0xb8b09a, .8], [.57, .80, 0x2e4d63, 1.25]];
		for (const [t0, t1, c, h] of cloths) {
			const g = new THREE.PlaneGeometry(1, 1, 40, 24), p = g.attributes.position, m = plain(c, .95, 0, { side: THREE.DoubleSide }), away = new THREE.Vector3(B.z - A.z, 0, A.x - B.x).normalize();
			const sheet = room.add(g, m, 0, 0, 0, o), hang = t => { for (let i = 0; i < p.count; i++) { const u = i % 41 / 40, v = Math.floor(i / 41) / 24, q = t0 + (t1 - t0) * u, sag = .16 * Math.sin(q * Math.PI), wave = v * (.05 * Math.sin(u * 14 + v * 2) + .07 * Math.sin(t * 1.3 + u * 4 + t0 * 20)); p.setXYZ(i, A.x + (B.x - A.x) * q + away.x * wave, A.y + (B.y - A.y) * q + 1.85 - sag - v * h, A.z + (B.z - A.z) * q + away.z * wave); } p.needsUpdate = true; g.computeVertexNormals(); };
			hang(0); sheet.frustumCulled = false; world.moving.push(hang);
		}
	}
	// a broom of twigs that Aaji can hold
	world.broom = put(world.front(10, 1.6, 2.25), (g, q) => { const straw = plain(0x9a7c48, .95), rr = rng(9); room.rod([0, 0, 0], [0, .42, 0], .017, M.cloth, q); for (let k = 0; k < 90; k++) { const a = rr() * 6.3, R = .012 * Math.sqrt(rr()), S = .07 * Math.sqrt(rr()); room.rod([R * Math.cos(a), .05, R * Math.sin(a)], [S * Math.cos(a) * 1.3, -.42 - .06 * rr(), S * Math.sin(a) * .5], .0016, straw, q); } });
	world.broom.position.y += .48; if (ruined) world.broom.visible = false;
	// grass: short and trodden by the path, tall where nobody has lived
	const spots = (count, keep, s0, s1) => { const out = []; for (let i = 0; i < count * 6 && out.length < count; i++) { const z = 6 - 122 * r(), x = world.bank(z) - 2.2 - 17 * r(), p = world.stand(x, z), d = world.bank(z) - x; if (!keep(d, r())) continue; out.push([x, p.y - .02, z, s0 + (s1 - s0) * r(), r() * 6.3]); } return out; };
	await scatter(room.root, 'grass_medium_01', spots(ruined ? 520 : 260, (d, k) => ruined ? d > 2.6 && (d > 5 || k < .3) : d > 7.2 || k < .10, .6, ruined ? 1.9 : 1.2), ruined ? [.72, .66, .42] : [.55, .60, .38]);
	await scatter(room.root, 'weed_plant_02', spots(ruined ? 160 : 50, d => d > 5.5, .8, ruined ? 2.2 : 1.3), [.7, .75, .5]);
	const stones = []; for (let i = 0; i < 300; i++) { const z = 4 - 118 * r(), x = world.bank(z) - 1.0 - 3.4 * r() ** .8, p = world.stand(x, z), s = .03 + .10 * r() ** 4; stones.push([x, p.y + s * .2, z, s, r() * 6]); }
	const rock = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), (await surface('river_small_rocks', { color: 0xa09a90 })).clone(), stones.length); { const p = rock.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = .75 + .5 * noise2(p.getX(i) * 1.7 + 4, p.getZ(i) * 1.7 + p.getY(i)); p.setXYZ(i, p.getX(i) * k * 1.3, p.getY(i) * k * .7, p.getZ(i) * k); } rock.geometry.computeVertexNormals(); }
	stones.forEach(([x, y, z, s, a], i) => rock.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s, s, s)))); rock.castShadow = rock.receiveShadow = true; rock.frustumCulled = false; room.root.add(rock);
	if (ruined) {                                               // a tree has grown up through house four
		const t = world.houses[3].local(new THREE.Vector3(.5, .2, -.3)); const tree = await room.prop('tree_small_02', t.x, t.y - .3, t.z, { size: 8.2, turn: 1.2 }); tree.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
	}
}

/** The dam: a wet road along the top (y = 12, z = 41.5 to 46.5), railings, steps to the water, the watch room at the left end. */
export async function dam(world) {
	const room = world.room, o = { solid: false }, Y = 12, z0 = 41.5, z1 = 46.5, x0 = -30, x1 = 78;
	const [wall, road, plaster, sheet, planks] = await Promise.all([surface('concrete_moss', { metres: 4.2, color: 0x9a9c94 }), surface('concrete_floor_worn_001', { metres: 3.2, color: 0x8b8d8a }), surface('blue_plaster_weathered', { metres: 2.2, color: 0xa9b4a4 }), surface('rusty_corrugated_iron', { metres: 1.6, color: 0x8a7a70 }), surface('green_rough_planks', { metres: 1.1, color: 0x9aa890 })]);
	const iron = plain(0x2c3331, .55, .6), rust = plain(0x5a3220, .85, .4);
	// a wet road: water stands in the hollows
	road.onBeforeCompile = s => { s.uniforms.wet = world.roadWet = { value: .75 };
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRoad;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoad = ( modelMatrix * vec4( position, 1. ) ).xyz;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRoad; uniform float wet;
			float rh( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
			float rn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( rh( i ), rh( i + vec2( 1, 0 ) ), f.x ), mix( rh( i + vec2( 0, 1 ) ), rh( i + 1. ), f.x ), f.y ); }`)
			.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
				float pool = wet * smoothstep( .48, .64, rn( vRoad.xz * vec2( .45, .8 ) ) * .65 + rn( vRoad.xz * 2.3 ) * .25 + ( 1. - diffuseColor.g ) * .15 );
				diffuseColor.rgb *= 1. - .45 * wet - .25 * pool; roughnessFactor = mix( roughnessFactor * ( 1. - .45 * wet ), .07, pool );`)
			.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( mix( normal, nonPerturbedNormal, pool * .92 ) );'); };
	const L = x1 - x0, cx = (x0 + x1) / 2;
	room.box(L, .3, z1 - z0, road, cx, Y - .15, (z0 + z1) / 2, { ...o, r: .02 });
	for (const z of [z0 + .18, z1 - .18]) room.box(L, .26, .36, wall, cx, Y + .11, z, { ...o, r: .03 });
	// faces: steep towards the lake, long towards the valley
	const face = (za, ya, zb, yb) => { const g = new THREE.PlaneGeometry(L, Math.hypot(zb - za, yb - ya), 40, 10); const m = room.add(g.toNonIndexed(), wall, 0, 0, 0, o); m.position.set(cx, (ya + yb) / 2, (za + zb) / 2); m.rotation.x = za > zb ? Math.atan2(za - zb, ya - yb) : Math.PI - Math.atan2(zb - za, ya - yb); if (za < zb) m.rotation.z = Math.PI; m.material = wall.clone(); m.material.side = THREE.DoubleSide; return m; };
	const up = face(z0, Y - .1, 38.3, -6); face(z1, Y - .1, 62, -24);
	// years of falling water left a pale band on the lake side
	up.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFace = ( modelMatrix * vec4( position, 1. ) ).xyz;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFace;').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
			float e = .12 * sin( vFace.x * 1.3 ) + .08 * sin( vFace.x * 4.1 ), band = smoothstep( 3.6 + e, 3.4 + e, vFace.y );
			float rings = .86 + .14 * smoothstep( -.2, .5, sin( vFace.y * 19. + e * 6. ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .30, .295, .27 ) * ( .55 + .5 * diffuseColor.g ) * rings, band * .75 );
			float wetLine = smoothstep( .55 + e, .30 + e, vFace.y ); diffuseColor.rgb *= 1. - .65 * wetLine; roughnessFactor = mix( roughnessFactor, .3, wetLine );`); };
	// railings with a gap for the steps, and one that has rusted away
	const rail = (a, b, z) => { for (const h of [.55, 1.02]) room.rod([a, Y + h, z], [b, Y + h, z], .024, iron, o); for (let x = a; x <= b + .01; x += 2) room.rod([x, Y + .2, z], [x, Y + 1.02, z], .028, iron, o); };
	rail(-22, 2, z0 + .18); rail(4, 30, z0 + .18); rail(31.5, 77, z0 + .18); rail(-22, 78, z1 - .18);
	room.rod([30, Y + 1.02, z0 + .18], [30.45, Y + .80, z0 - .18], .024, rust, o); room.rod([31.5, Y + .55, z0 + .18], [31.2, Y + .30, z0 - .22], .024, rust, o);
	// steps along the lake side of the wall, down to a landing by the water
	const n = 60, sx = 4, faceZ = y => 38.3 + (y + 6) / (Y + 5.9) * (z0 - 38.3);
	for (let i = 0; i < n; i++) { const y = Y - (i + 1) * .198, z = faceZ(y); room.box(.36, .20, 1.5, wall, sx + i * .30, y, z - .62, { ...o, r: .012 }); }
	const landing = { x: sx + n * .30 + 1.3, y: .12, z: faceZ(0) - 1.0 }; room.box(3.4, .5, 2.4, wall, landing.x, landing.y - .25, landing.z, { ...o, r: .03 });
	for (let i = 0; i <= n; i += 10) { const y = Y - i * .198, z = faceZ(y) - 1.32; room.rod([sx + i * .3, y - .1, z], [sx + i * .3, y + .9, z], .02, iron, o); } room.rod([sx, Y + .9, faceZ(Y) - 1.32], [sx + n * .3, Y - n * .198 + .9, faceZ(.1) - 1.32], .022, iron, o);
	const post = { x: landing.x + 1.2, y: landing.y, z: landing.z - .9 }; room.rod([post.x, -.5, post.z], [post.x, post.y + .75, post.z], .06, iron, o); room.add(new THREE.SphereGeometry(.075, 16, 12), iron, post.x, post.y + .77, post.z, o);
	// water gauge under the watch-room window
	const marks = painting(256, 2048, (c, w, h) => { c.fillStyle = '#d6d2c2'; c.fillRect(0, 0, w, h); c.fillStyle = '#16181a'; c.font = '700 92px FreeSans'; for (let i = 0; i < 80; i++) c.fillRect(0, i * h / 80, i % 10 ? (i % 5 ? 50 : 80) : 120, 8); for (let i = 0; i < 8; i++) c.fillText(420 - i, 96, i * h / 8 + 96); const r = rng(3); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(60,70,40,${.2 * r()})`; c.fillRect(r() * w, h * (1 - r() ** 2 * .6), 4 + 30 * r(), 60 + 200 * r()); } });
	const gx = -20.5; for (let k = 0; k < 1; k++) { const g = room.box(.34, 8, .05, plain(0xffffff, .7, 0, { map: marks }), gx, 3.4, 38.9, { ...o, r: .004 }); g.rotation.x = .0; } room.rod([gx - .2, -1, 38.95], [gx - .2, 8, 38.95], .03, iron, o); room.rod([gx + .2, -1, 38.95], [gx + .2, 8, 38.95], .03, iron, o);
	// the watch room
	const wx = -25.4, wz = 43.4, W = 4.4, D = 4.4, H = 2.7, bx = (w, h, d, m, a, b, c, e = {}) => room.box(w, h, d, m, wx + a, Y + b, wz + c, { ...o, r: .012, ...e });
	bx(.2, H, D, plaster, -W / 2, H / 2, 0); bx(W, H, .2, plaster, 0, H / 2, D / 2);
	for (const [a, b, c, d] of [[-W / 2, -.4, 0, H], [1.2, W / 2, 0, H], [-.4, 1.2, 0, 1.0], [-.4, 1.2, 2.05, H]]) bx(b - a, d - c, .2, plaster, (a + b) / 2, (c + d) / 2, -D / 2);          // window on the lake
	for (const [a, b, c, d] of [[-D / 2, .3, 0, H], [1.25, D / 2, 0, H], [.3, 1.25, 2.05, H]]) bx(.2, d - c, b - a, plaster, W / 2, (c + d) / 2, (a + b) / 2);                       // door on the road
	for (const x of [-.4, .4, 1.2]) bx(.06, 1.05, .12, planks, x, 1.52, -D / 2); for (const y of [1.0, 1.52, 2.05]) bx(1.6, .05, .12, planks, .4, y, -D / 2);
	const leaf = bx(.05, 2.0, .92, planks, W / 2 + .02, 1.02, .78); leaf.name = 'watch door';
	const roof = bx(W + .9, .05, D + .9, sheet, 0, H + .16, 0); roof.rotation.z = -.05; bx(W + .2, .12, D + .2, wall, 0, H + .03, 0);
	const inside = room.add(new THREE.PlaneGeometry(1.6, 1.05), glow(1.5, .80, .32), wx + .4, Y + 1.52, wz - D / 2 + .3, o); inside.rotation.y = Math.PI; inside.castShadow = false; inside.material.side = THREE.DoubleSide;
	const lamp = new THREE.Vector3(wx + W / 2 + .42, Y + 2.32, wz + .78); room.pipe([[wx + W / 2, lamp.y + .12, lamp.z], [wx + W / 2 + .3, lamp.y + .2, lamp.z], [lamp.x, lamp.y + .1, lamp.z]], .012, iron, { ...o, tension: .5 }); const shade = room.add(new THREE.ConeGeometry(.17, .10, 28, 1, true), plain(0x24443a, .35, .2, { side: THREE.DoubleSide }), lamp.x, lamp.y + .09, lamp.z, o);
	const bulb = room.add(new THREE.SphereGeometry(.045, 16, 12), glow(60, 34, 13), lamp.x, lamp.y, lamp.z, o); bulb.castShadow = false;
	const light = new THREE.PointLight(new THREE.Color(1, .66, .32), 11, 22, 2); light.position.copy(lamp); room.root.add(light);
	const spill = new THREE.PointLight(new THREE.Color(1, .62, .28), 5, 14, 2); spill.position.set(wx + .4, Y + 1.5, wz - D / 2 - .5); room.root.add(spill);
	world.extraGlows = [{ at: lamp, color: new THREE.Vector3(1, .66, .32).multiplyScalar(48) }, { at: spill.position, color: new THREE.Vector3(1, .60, .28).multiplyScalar(20) }];
	// the wheel that opens the gate, on an iron stand
	const wheel = new THREE.Group(), gw = { parent: wheel, solid: false }; room.add(new THREE.TorusGeometry(.46, .026, 12, 64), rust, 0, 0, 0, gw); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; room.rod([0, 0, 0], [.46 * Math.cos(a), .46 * Math.sin(a), 0], .017, rust, gw); } room.add(new THREE.CylinderGeometry(.075, .075, .12, 24).rotateX(Math.PI / 2), rust, 0, 0, 0, gw);
	wheel.position.set(12, Y + 1.25, z0 + 1.05); room.root.add(wheel); room.box(.30, 1.25, .30, iron, 12, Y + .62, z0 + .82, { ...o, r: .03 }); room.box(.42, .36, .34, iron, 12, Y + 1.25, z0 + .80, { ...o, r: .05 }); room.rod([12, Y + 1.25, z0 + .9], [12, Y + 1.25, z0 + 1.05], .035, iron, o);
	// the hatch over the last ladder
	const hatch = new THREE.Group(); hatch.position.set(-6.45, Y + .03, 44.4); room.root.add(hatch); room.box(.95, .05, .95, rust, .475, .02, 0, { parent: hatch, solid: false, r: .01 }); room.rod([.80, .06, -.08], [.80, .06, .08], .012, iron, { parent: hatch, solid: false });
	for (const s of [-1, 1]) { room.box(1.15, .08, .08, iron, -5.975, Y + .02, 44.4 + s * .54, o); room.box(.08, .08, 1.0, iron, -5.975 + s * .54, Y + .02, 44.4, o); }
	room.box(.95, .03, .95, plain(0x010101, 1), -5.975, Y + .004, 44.4, o);
	world.dam = { Y, z0, z1, landing, post, wheel, hatch, door: leaf, lamp: light, bulb, gauge: { x: gx, z: 38.86 }, watch: new THREE.Vector3(wx, Y, wz), gap: 30.75, iron, wall };
}
