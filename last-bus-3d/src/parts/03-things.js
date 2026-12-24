import * as THREE from 'three';
import { newspaper } from '../props.js';
import { glow, plain } from '../room.js';
import { drown } from '../village.js';
import { mix, noise2, rng, smooth } from '../util.js';

/** Things only Part 3 needs: a lake as still as glass under many stars, Joshi's room in house one, cloth and hair that drift, a wet ring under the telephone, a rope. */
const V = (...a) => new THREE.Vector3(...a);

// ------------------------------------------------------------------ the lake
/**
 * The night lake for one shot. n: lights under the water. stars: how many times brighter than on other nights (1 is as always); calm: 1 the usual ripples, 0 a mirror; mirror: 0..1 how much of the sky the water
 * gives back where you look steeply down. All of it goes back to normal when another shot calls this again.
 */
export function night(w, n, { stars = 1, calm = 1, mirror = 0, milky = 0, moon = 1, lit = n } = {}) {
	glass(w); w.sky('night'); w.night(n, lit);
	const sky = w.dome.mesh.material.uniforms, sea = w.water.material.uniforms;
	sky.k.value.set(sky.k.value.x * moon, sky.k.value.y * moon, sky.k.value.z * stars); if (stars > 1) { sky.cloudEdge.value.set(1.5, 2); sky.zenith.value.multiplyScalar(.30); sky.horizon.value.multiplyScalar(.45); }
	sky.milky.value = milky; sea.calm.value = calm; sea.lift.value = mirror; sea.rings.value.forEach(r => r.set(0, 0, -99));
	return { sky, sea };
}

/** Teach the water and the sky of this world their new words. With calm 1, lift 0 and milky 0 they look exactly as before. */
function glass(w) {
	if (w.water.material.uniforms.calm) return;
	const sea = w.water.material, u = { ...sea.uniforms, calm: { value: 1 }, lift: { value: 0 }, rings: { value: Array.from({ length: 10 }, () => V(0, 0, -99)) } };
	const put = (s, a, b) => { if (!s.includes(a)) throw new Error('the water has changed: ' + a); return s.replace(a, b); };
	let f = sea.fragmentShader;
	f = put(f, 'uniform float time, seed;', `uniform float time, seed, calm, lift; uniform vec3 rings[ 10 ];
		vec2 wake( vec2 p ) {                                   // rings that run out from where an oar went in
			vec2 s = vec2( 0. );
			for ( int i = 0; i < 10; i ++ ) { float age = time - rings[ i ].z; if ( age < 0. || age > 9. ) continue;
				vec2 d = p - rings[ i ].xy; float r = length( d ) + .001, front = .15 + .62 * age, x = r - front;
				s += d / r * .085 * sin( x * 13. ) * exp( - x * x * 5. / ( .3 + age * .5 ) ) * exp( - age * .85 ) * smoothstep( 0., .2, age ); }
			return s; }`);
	f = put(f, 'float spread = .010', 'float spread = calm * .010 + ( 1. - calm ) * .0012 + calm * 0.');
	f = put(f, 'smoothstep( 15., 120., dist );', 'smoothstep( 15., 120., dist ) * calm;');
	f = put(f, 'vec2 k = slope( vWorld.xz, time )', 'vec2 k = slope( vWorld.xz, time ) * mix( .030, 1., calm )');
	f = put(f, 'vec3 n = normalize( vec3( - k.x, 1., - k.y ) );', 'k += wake( vWorld.xz ); vec3 n = normalize( vec3( - k.x, 1., - k.y ) );');
	f = put(f, 'pow( 1. - c, 5. );', 'pow( 1. - c, 5. ); f = mix( f, max( f, .80 ), lift );');
	w.water.material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: sea.vertexShader, fragmentShader: f });
	const m = w.dome.mesh.material, s = m.uniforms; s.milky = { value: 0 };
	let g = put(m.fragmentShader, 'uniform float time, flash, day;', 'uniform float time, flash, day, milky;');
	g = put(g, 'c += silver * k.y', `if ( milky > 0. ) {                                     // more stars of every size, and the pale river between them
			vec3 pole = normalize( vec3( .62, .34, .30 ) ); float off = dot( v, pole ) + .10 * ( fbm( v.xz * 3. + 5. ) - .5 ), band = exp( - off * off * 60. ), dust = smoothstep( .30, .75, fbm( v.xz * 5. / ( y + .5 ) + 2. ) );
			float more = 0.; for ( int j = 0; j < 2; j ++ ) { vec3 g2 = v * ( j == 0 ? 74. : 118. ) + 9.3 * float( j ), id2 = floor( g2 ), o2 = fract( g2 ) - .5; float r2 = h( id2.xy * 1.31 + id2.z * 5.3 + 3. ), big = pow( fract( r2 * 917. ), 7. );
				if ( r2 > .82 - .10 * band ) more += smoothstep( .075 + .10 * big, 0., length( o2 ) ) * ( .50 + 3.4 * big ); }
			c += milky * smoothstep( .015, .10, y ) * ( vec3( .82, .90, 1. ) * more * 1.9 + vec3( .020, .024, .036 ) * band * ( .10 + .7 * dust ) ); }
		c += silver * k.y`);
	w.dome.mesh.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: s, vertexShader: m.vertexShader, fragmentShader: g });
}

/** A beam that shines down into the water from (x, z) towards a point of the drowned street. The street is drawn on its own, so its light has to live down there too. */
export function beamDown(w, { power = 900, cone = .30, haze = 40 } = {}) {
	const c = new THREE.Color(1, .96, .84), l = new THREE.SpotLight(c, power, 40, cone, .5, 2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .3; l.shadow.camera.far = 25; l.shadow.bias = -.002;
	w.under.add(l, l.target); w.props.push(l, l.target);
	const tint = V(.55, 1, .88), g = { at: V(), color: tint.clone().multiplyScalar(haze), dir: V(0, -1, 0), cone: Math.cos(cone * .85) }; w.glows.water.push(g);
	return { light: l, set(from, to, k = 1) { l.position.copy(from); l.target.position.copy(to); l.target.updateMatrixWorld(); l.intensity = power * k; g.at.copy(from); g.dir.copy(to).sub(from).normalize(); g.color.copy(tint).multiplyScalar(haze * k); } };
}

/** The rope from the iron post to the bow. pull(a, b, slack) lays it for this moment. */
export function rope(w) {
	const m = plain(0x8a7450, .95), mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; w.stage.add(mesh); w.props.push(mesh);
	m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat strand = sin( vUv.x * 900. + vUv.y * 18.85 ); diffuseColor.rgb *= .55 + .45 * smoothstep( -.7, .6, strand );'); }; m.defines = { ...m.defines, USE_UV: '' };
	return (a, b, slack, tail) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(a.clone().lerp(b, u).add(V(0, -slack * 4 * u * (1 - u), 0))); } if (tail) pts.push(b.clone().lerp(tail, .25).add(V(0, .01, 0)), tail); mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .014, 10); };
}

// ------------------------------------------------------------------ the telephone
/** A ring of water where the telephone has stood, drops around it, and one drop that falls from the receiver. set(t): seconds. */
export function wetRing(w, at) {
	const g = new THREE.Group(), r = rng(17), water = new THREE.MeshPhysicalMaterial({ color: 0x120c07, roughness: .10, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), bead = new THREE.MeshPhysicalMaterial({ color: 0x1a120b, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .75 });
	const n = 140, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), q = 4, R = (Math.abs(c) ** q + Math.abs(s) ** q) ** (-1 / q), wob = .012 * (noise2(c * 2.2 + 5, s * 2.2) - .5) + .005 * (noise2(c * 9, s * 9 + 3) - .5); for (const [k, y] of [[.092 + wob * .4, .0002], [.122 + wob, .0024], [.150 + wob * 2.2, .0002]]) pos.push(c * R * k, y, s * R * k * .96); if (i < n) for (const k of [0, 1]) { const b = i * 3 + k; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); } }
	const ring = new THREE.BufferGeometry(); ring.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ring.setIndex(idx); ring.computeVertexNormals(); const film = new THREE.Mesh(ring, water); film.material.side = THREE.DoubleSide; film.receiveShadow = true; g.add(film);
	for (let i = 0; i < 34; i++) { const a = r() * 6.3, d = .125 + .10 * r() ** 1.6, s = .0016 + .0050 * r() ** 3, m = new THREE.Mesh(new THREE.SphereGeometry(s, 18, 12).scale(1 + .4 * r(), .42, 1), bead); m.position.set(d * Math.cos(a) * 1.05, .0008, d * Math.sin(a)); m.castShadow = false; g.add(m); }
	const drop = new THREE.Mesh(new THREE.SphereGeometry(.0042, 20, 16), bead); g.add(drop); g.position.copy(at); w.root.add(g); w.props.push(g);
	return { group: g, /** hangs, lets go at `go`, lands. from: the point it hangs from, in the room */ set(t, go, from) { const p = from.clone().sub(at), f = Math.max(0, t - go), y = p.y - 4.9 * f * f; drop.visible = y > .002; drop.position.set(p.x, Math.max(y, .002), p.z); const k = f > 0 ? 1 : .35 + .65 * smooth(go - 1.8, go, t); drop.scale.set(k, f > 0 ? 1.15 : k * 1.45, k); } };
}

// ------------------------------------------------------------------ house one, under the water
export const FLOOR = .38, SEAT = V(1.40, 0, .92), FACING = -2.10;
/** A point in house one: x along the front wall (the door is at -.95, the window at 1.07), y above the floor, z towards the street (the front wall is z 1.8 to 2). */
export const inOne = (w, x, y, z) => w.street.houses[0].local(V(x, FLOOR + y, z));
export const one = (w, x, y, z) => inOne(w, x, y, z).toArray();

/** The street for one shot. lit: houses with a lamp; door: how far the door of house one stands open; torch: strength of the beam from the boat; lamp: strength of the lamp in house one for the camera inside (1 is what it is from outside). */
export function street(w, { lit = 3, door = 0, torch = 0, lamp = 1, near = false, others = 1, glow = near ? .12 : 1, spill = 0, thick = 1 } = {}) {
	w.hidden?.forEach(o => { o.visible = true; }); w.hidden = null;
	w.thick = thick; const s = w.street, h = s.houses[0]; s.setLit(lit, 0); h.door_ = door; s.refresh();
	if (!h.kept) {
		h.kept = true; s.boat = s.room.root.children.find(o => o.oars); s.beam = s.torch.glow.color.clone();
		// the table goes to where he sits; the lamp stands on it
		h.group.children.filter(o => !o.isMesh && Math.abs(o.position.z - 2.02) < .03 && o.position.x > .4).forEach(o => { o.rotation.y = o.position.x > 1 ? -.42 : .14; });
		h.table = h.group.children.filter(o => o.isMesh && Math.abs(o.position.x - .95) < .5 && Math.abs(o.position.z + .35) < .3 && o.position.y < 1.2 && o.position.y > .5 && o.geometry.boundingBox !== 0); h.table.forEach(o => { o.home = o.position.clone(); });
	}
	const beam = s.torch; beam.visible = torch > 0; beam.intensity = 900 * torch; beam.castShadow = torch > 0 && !near; beam.glow.color.copy(s.beam).multiplyScalar(torch);
	s.houses.forEach((o, i) => { o.lamp.castShadow = near ? i === 0 : i > 1 && i < 5; o.lamp.shadow.mapSize.set(1024, 1024); o.lamp.shadow.camera.near = .05; o.lamp.shadow.camera.far = 14; o.lamp.shadow.bias = -.002; o.lamp.shadow.normalBias = .02; });
	s.houses.forEach(o => { if (o !== h) o.lamp.intensity *= others; }); h.lamp.intensity *= lamp; hazy(s, glow);
	if (spill) for (const o of s.houses) if (o.level > .01) { const l = new THREE.PointLight(new THREE.Color(1, .55, .16), spill, 9, 2); l.position.copy(o.window).addScaledVector(o.out, .75); l.position.y -= .2; w.under.add(l); w.props.push(l); }
	return s;
}

/** How much the water in front of the lit windows glows. Again after every refresh(). */
export const hazy = (s, k) => { for (const g of s.glows) if (g !== s.torch.glow) g.color.multiplyScalar(k); };

/** Joshi's things in house one: his chair, a lantern on the table, the newspaper. Call it in enter; everything goes away after the shot. */
export async function atHome(w, { paper = true, lamp = V(.78, 1.60, 1.22) } = {}) {
	const s = w.street, h = s.houses[0], turn = h.turn, put = o => { w.under.add(o); w.props.push(o); return o; };
	const shift = V(-.30, 0, .98); h.table.forEach(o => { o.position.copy(o.home).add(shift); });
	const chair = await s.room.prop('painted_wooden_chair_01', 0, 0, 0, { size: .92 }); put(chair); chair.position.copy(inOne(w, SEAT.x, 0, SEAT.z)); chair.rotation.y = turn + FACING;
	chair.traverse(o => { if (o.isMesh) { o.material = drowned(o.material); } });
	const lantern = await s.room.prop('Lantern_01', 0, 0, 0, { size: .33 }); put(lantern); const at = lamp; lantern.position.copy(inOne(w, at.x, at.y, at.z)); lantern.rotation.y = turn + .6;
	lantern.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material.transparent || /glass/i.test(o.material.name)) o.material = new THREE.MeshPhysicalMaterial({ color: 0xffd9a8, transparent: true, opacity: .14, roughness: .1, depthWrite: false }); } });
	const hook = inOne(w, at.x, at.y + .32, at.z), wire = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .75, 8).translate(0, .375, 0), plain(0x1c1815, .8, .3)); wire.position.copy(hook); put(wire);
	const f = inOne(w, at.x, at.y + .16, at.z); h.flame.position.copy(f); h.flame.scale.setScalar(.26); s.lamps[0].home.copy(f).add(V(0, .05, 0)); s.lamps[0].size = .03;
	const sheet = paper ? put(newspaper()) : null;
	if (sheet) for (const o of [...sheet.children]) {            // print on both sides: the back has to be read from the back
		const front = o.material.clone(), back = o.material.clone(); front.color.setRGB(.78, .80, .70); back.color.setRGB(.70, .72, .63); front.side = THREE.FrontSide; back.side = THREE.BackSide;
		back.map = o.material.map.clone(); back.map.wrapS = THREE.RepeatWrapping; back.map.repeat.x = -1; back.map.offset.x = 1; back.map.needsUpdate = true;
		o.material = front; const b = new THREE.Mesh(o.geometry, back); b.receiveShadow = true; b.frustumCulled = false; o.add(b);
	}
	// The wall is made of boxes with rounded edges, and the grooves between them catch the light as thin bright lines. Fill them flush with the same plaster.
	const plaster = h.group.children[3].material;
	for (const [x, y0, y1] of [[.55, 0, .98], [.55, 1.98, 2.45], [1.60, 0, .98], [1.60, 1.98, 2.45], [-.48, 2.02, 2.45], [-1.42, 2.02, 2.45]])
		w.props.push(s.room.box(.034, y1 - y0, .20, plaster, x, FLOOR + (y0 + y1) / 2, 1.8985, { r: .0004, solid: false, parent: h.group }));
	return { chair, lantern, sheet, flame: f, turn };
}
const wet = new Map(), drowned = m => { if (!wet.has(m)) wet.set(m, drown(m)); return wet.get(m); };

/**
 * The newspaper in the water. The middle fold is x = 0 and the reader is on the +z side; wave: how much it moves; turn: 0..1 takes the right-hand page over to the left; fold: 0..1 shuts it.
 * Returns the edge of the turning page (u = 1, v = height of -.21 .. .21) for the hand that turns it.
 */
export function drape(paper, t, { wave = 1, turn = 0, fold = 0, open = .42 } = {}) {
	const [L, R, T] = paper.children, W = .30, H = .42;
	const point = (j, u, y) => {
		const lag = .55 * u * Math.sin(Math.PI * Math.min(1, turn * 1.02)), k = j === 2 ? smooth(0, 1, turn * (1 + .55) - lag) : j;
		let a = j === 0 ? Math.PI - open : j === 1 ? open : open + (Math.PI - 2 * open) * k;
		a = mix(a, Math.PI / 2 + (j === 0 ? .05 : -.05), fold);
		const flow = wave * (1 - .6 * fold) * u, x = u * W, w = flow * (.020 * Math.sin(t * .95 + y * 8 + u * 3.2 + j * 2) + .012 * Math.sin(t * 1.7 + y * 15 - u * 5 + j)), lift = j === 2 ? .003 : 0;
		return [x * Math.cos(a) + w * Math.sin(a) * .4, y + .010 * flow * Math.sin(t * .7 + u * 5), x * Math.sin(a) * .92 + w + lift];
	};
	[L, R, T].forEach((m, j) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const c = i % 25 / 24, r = Math.floor(i / 25) / 24, u = j === 0 ? 1 - c : c; p.setXYZ(i, ...point(j, u, H * (.5 - r))); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
	return (j, u, y) => V(...point(j, u, y));
}

// ------------------------------------------------------------------ cloth and hair in still water
const drift = { time: { value: 0 }, k: { value: 0 } };
/** Hair that starts under the cap (loose_ < 0) is left out, because it is longer than the cap is high; only what grows below the edge shows and floats, a little at the edge and freely two centimetres lower. */
function underCap(actor) {
	const g = actor.group.getObjectByName('hair').geometry, cap = actor.group.getObjectByName('cap'); if (g.attributes.loose_) return;
	const p = g.attributes.position, uv = g.attributes.uv; let points = 1; while (points < p.count && uv.getY(points) >= uv.getY(points - 1)) points++;      // one hair runs from uv.y 0 to 1
	const loose = new Float32Array(p.count).fill(1), c = cap?.geometry.attributes.position, edge = new Array(24).fill(9);
	if (c) {
		cap.geometry.computeBoundingBox(); const m = cap.geometry.boundingBox.getCenter(V(0, 0, 0)), turn = (x, z) => (Math.atan2(x - m.x, z - m.z) / Math.PI * 12 + 24) % 24;
		for (let i = 0; i < c.count; i++) { const k = turn(c.getX(i), c.getZ(i)); for (const j of [Math.floor(k), Math.ceil(k) % 24]) edge[j] = Math.min(edge[j], c.getY(i)); }
		for (let i = 0; i < p.count; i += points) { const k = turn(p.getX(i), p.getZ(i)), j = Math.floor(k), y = mix(edge[j], edge[(j + 1) % 24], k - j); const low = y - p.getY(i); loose.fill(low < -.003 ? -1 : smooth(0, .02, low), i, i + points); }
	}
	g.setAttribute('loose_', new THREE.BufferAttribute(loose, 1));
}
/** The coat, trousers, moustache and hair of somebody who sits at the bottom of a lake. Call it in enter, and `flow(t, k)` in tick. */
export function submerge(actor) {
	const wrap = (m, key, code) => { if (!m || m.wet) return; m.wet = true; const old = m.onBeforeCompile, name = m.customProgramCacheKey?.bind(m);
		m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.drift = drift.time; s.uniforms.driftK = drift.k; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float drift, driftK;${key === 'hair' ? ' attribute float loose_;' : ''}`).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + code); }; m.customProgramCacheKey = () => 'wet' + key + (name?.() ?? ''); m.needsUpdate = true; };
	const M = actor.materials;
	wrap(M.uniform, 'cloth', `{ float isCoat = step( .5, scalp ) * step( scalp, 1.5 ), low = smoothstep( 1.02, .70, rest.y ) * isCoat, arm = smoothstep( .30, .50, abs( rest.x ) ) * isCoat;
		transformed += normal * driftK * ( low * ( .030 + .030 * sin( drift * .8 + rest.x * 9. + rest.y * 5. ) ) + arm * .008 * ( 1. + sin( drift * 1.1 + rest.x * 22. ) ) );
		transformed += driftK * low * vec3( .022 * sin( drift * .62 + rest.y * 6. ), .012 * sin( drift * .5 + rest.x * 7. ), .024 * sin( drift * .71 + 1. + rest.y * 5. ) ); }`);
	// Neighbouring hairs move together, up and away from the head, and swing back again.
	const strand = (long, sway, free = '1.') => `{ float s_ = uv.y * uv.y * driftK * ${free}; vec3 q_ = position * 38.;
		vec3 lean_ = vec3( sin( q_.y + q_.z * .7 + drift * .83 ), .5 * sin( q_.x * .8 + drift * .6 ), sin( q_.x + q_.y * .6 + drift * .71 + 2. ) );
		transformed += s_ * ( ${long.toFixed(4)} * normalize( normal * .5 + vec3( 0., 1., -.35 ) ) * ( .7 + .3 * sin( q_.x * .6 + q_.z * .9 ) ) + ${sway.toFixed(4)} * lean_ ); }`;
	underCap(actor);
	wrap(M.hair, 'hair', strand(.034, .013, 'max( loose_, 0. )') + ' if ( loose_ < 0. ) transformed = vec3( 0., 1.55, .04 );'); wrap(M.moustache, 'lip', strand(.004, .003)); wrap(M.brows, 'brow', strand(.003, .001));
}
export const flow = (t, k = 1) => { drift.time.value = t; drift.k.value = k; };
export { V, glow, mix, smooth };
