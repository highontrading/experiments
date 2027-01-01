// A tiny paper bazaar on a round stage goes from morning to lantern night and starts again. A perfect loop.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, keys, mat, mesh, picture, studio, puffs, smooth, clamp, mix, spring, U } from 'vibe3d';

/*
 * A street in your hand. A square slab carries a tiny Indian bazaar and turns once while a whole day goes by; sun and moon ride round it on a brass ring.
 * The film is a loop of T seconds: every movement below repeats after T, so the last frame runs into the first.
 * Units: a person is about 1 high, the slab is 14 wide and its top is y = 0. Shops ring a block in the middle, a road rings the shops, stalls stand along the edge.
 */
const T = 8, TAU = Math.PI * 2, HALF = 7, BLOCK = 3.5, GROUND = 2, STOREY = 1.55, RING = 11.7;
const turnAt = t => TAU * (t - 5) / T;                                   // the slab's turn; the sweet shop side faces the camera at t = 5
const wave = (t, k, phase = 0) => Math.sin(TAU * k * t / T + phase);     // k whole swings in one film
const LAMPS = 18;

/* ---------- shared shader: lamps of the street, sunlight through thin things ---------- */
const HEAD = `
varying vec3 sP, lP; varying vec3 iP; uniform vec2 uRot; uniform vec3 lp[${LAMPS}], lc[${LAMPS}], sunDir, sunCol; uniform float uOn;
vec3 toSlab(vec3 w){ return vec3(w.x * uRot.x - w.z * uRot.y, w.y, w.x * uRot.y + w.z * uRot.x); }
vec3 spill(vec3 p, vec3 n, float wrap){ vec3 s = vec3(0.); for (int i = 0; i < ${LAMPS}; i++) { vec3 l = lp[i] - p; float d2 = dot(l, l); if (d2 < 36.) s += lc[i] * max(wrap + (1. - wrap) * dot(n, l) / sqrt(d2 + .01), 0.) / (.3 + d2) * smoothstep(36., 9., d2); } return s; }
float lampOn(vec3 id){ float h = kh(floor(id * 9.) + 3.) * .85; return smoothstep(h, h + .07, uOn); }
`;
const VERTEX = `lP = position; iP = vec3(0.); sP = position;
	#ifdef USE_INSTANCING
	sP = (instanceMatrix * vec4(position, 1.)).xyz; iP = instanceMatrix[3].xyz;
	#endif
	kitP = sP;`;

/* ---------- lathe and flat shapes ---------- */
const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
const flat = pts => new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))));
const tube = (pts, r, n = 16, sides = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, sides);
function arch(w, h, into) { const p = into ?? new THREE.Shape(), r = w / 2; p.moveTo(-r, 0); p.lineTo(-r, h - r); p.quadraticCurveTo(-r, h - r * .25, 0, h); p.quadraticCurveTo(r, h - r * .25, r, h - r); p.lineTo(r, 0); p.closePath(); return p; }
function roundSquare(h, r) { const s = new THREE.Shape(); s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.absarc(h - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(h, h - r); s.absarc(h - r, h - r, r, 0, Math.PI / 2); s.lineTo(-h + r, h); s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-h, -h + r); s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; }
/** A cloth awning, 1 wide: slopes out along +z and ends in a scalloped edge. */
function awningShape() {
	const n = 48, pos = [], idx = [], rows = [[0, 0], [-.13, .42], [-.32, .86], [-.4, .875]];
	rows.forEach(([y, z], r) => { for (let i = 0; i <= n; i++) { const x = i / n - .5, s = Math.abs(Math.sin((i / n) * Math.PI * 8)); pos.push(x, r === 3 ? y - .1 * s : y, z); } });
	for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const frameShape = (w, h, b, depth) => { const s = arch(w, h); s.holes.push(arch(w - 2 * b, h - 2 * b, new THREE.Path())); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 8 }); };
const G = {
	box: new RoundedBoxGeometry(1, 1, 1, 2, .035), bar: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 18), stick: new THREE.CylinderGeometry(.5, .5, 1, 7), cone: new THREE.ConeGeometry(.5, 1, 16), sph: new THREE.SphereGeometry(.5, 16, 12), dot: new THREE.SphereGeometry(.5, 8, 6),
	dome: new THREE.SphereGeometry(.5, 18, 9, 0, TAU, 0, Math.PI / 2), ring: new THREE.TorusGeometry(.5, .07, 7, 20), bangle: new THREE.TorusGeometry(.5, .1, 6, 14), cap: new THREE.CapsuleGeometry(.5, 1, 4, 10), quad: new THREE.PlaneGeometry(1, 1), cloth: new THREE.PlaneGeometry(1, 1, 10, 10).translate(0, -.5, 0), awning: awningShape(),
	flag: flat([[-.5, 0], [.5, 0], [0, -1]]), kite: flat([[0, .5], [.46, .08], [0, -.5], [-.46, .08]]), leaf: flat([[0, 0], [.3, .35], [.22, .7], [0, 1], [-.22, .7], [-.3, .35]]), disc: new THREE.CircleGeometry(.5, 24),
	frame: frameShape(.62, 1, .07, .06), pane: new THREE.ShapeGeometry(arch(.5, .9)), petal: new THREE.ConeGeometry(.5, 1, 6),
	pot: lathe([[0, 0], [.28, .02], [.46, .2], [.5, .42], [.4, .66], [.22, .76], [.24, .84], [.33, .9], [.31, .92], [.2, .86], [0, .84]]), sack: lathe([[0, 0], [.42, 0], [.5, .15], [.48, .5], [.42, .72], [.5, .8], [.47, .84], [.38, .76], [0, .74]], 14), bowl: lathe([[0, 0], [.2, 0], [.46, .22], [.5, .34], [.44, .3], [0, .14]]),
	skirt: lathe([[0, 0], [.235, 0], [.225, .05], [.17, .3], [.115, .56], [0, .58]], 14), kurta: lathe([[0, .2], [.165, .18], [.15, .36], [.125, .58], [.13, .68], [.07, .75], [0, .76]], 14), tank: lathe([[0, 0], [.46, 0], [.48, .08], [.45, .1], [.48, .2], [.48, .28], [.45, .3], [.48, .4], [.48, .5], [.45, .52], [.48, .62], [.46, .72], [.2, .86], [.2, .95], [0, .96]], 20),
	lantern: lathe([[.18, 0], [.3, .06], [.44, .35], [.46, .62], [.3, .92], [0, 1]], 14), chhatri: lathe([[.62, 0], [.62, .04], [.5, .07], [.5, .12], [.53, .26], [.44, .45], [.24, .6], [.07, .7], [.05, .78], [.07, .82], [.02, .95], [0, 1]], 20),
};

/** Collects many small parts and draws each kind in one go. at() gives a local frame to build in. */
class Kit {
	constructor(M, parent) { this.M = M; this.parent = parent; this.parts = new Map(); }
	at(pos = [0, 0, 0], ry = 0, s = 1) { return new Frame(this, new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s))); }
	done() { const c = new THREE.Color(); for (const [key, list] of this.parts) { const [g, m] = key.split('|'), o = new THREE.InstancedMesh(G[g], this.M[m], list.length); list.forEach((p, i) => { o.setMatrixAt(i, p[0]); o.setColorAt(i, c.set(p[1])); }); o.castShadow = !this.M[m].userData.lamp; o.receiveShadow = true; o.frustumCulled = false; this.parent.add(o); } return this; }
}
const E = new THREE.Euler(), Q = new THREE.Quaternion();
class Frame {
	constructor(kit, m) { this.kit = kit; this.m = m; }
	sub(pos, ry = 0, s = 1, rx = 0, rz = 0) { return new Frame(this.kit, this.m.clone().multiply(new THREE.Matrix4().compose(V(...pos), Q.setFromEuler(E.set(rx, ry, rz)).clone(), V(s, s, s)))); }
	put(geo, material, pos, size = 1, color = 0xffffff, turn = [0, 0, 0]) {
		const k = geo + '|' + material; if (!this.kit.parts.has(k)) this.kit.parts.set(k, []);
		this.kit.parts.get(k).push([this.m.clone().multiply(new THREE.Matrix4().compose(V(...pos), Q.setFromEuler(E.set(...turn)), Array.isArray(size) ? V(...size) : V(size, size, size))), color]); return this;
	}
	/** A straight rod between two points. */
	rod(material, a, b, r, color, geo = 'stick') { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), m = new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(r * 2, L, r * 2)); const k = geo + '|' + material; if (!this.kit.parts.has(k)) this.kit.parts.set(k, []); this.kit.parts.get(k).push([this.m.clone().multiply(m), color ?? 0xffffff]); return this; }
	point(p) { return V(...p).applyMatrix4(this.m); }
}

const CLOTH = [0xe23b5a, 0xf28a1c, 0xf5c531, 0x2ba67b, 0x2a7fc9, 0x8a4fc4, 0xf27db0, 0x18a7b5, 0xf3ead6, 0xc42f2f];
const SKIN = [0x8a5534, 0x74452a, 0x9c6540, 0x633a24], HAIR = 0x17100d;

export default async film => {
	const scene = new THREE.Scene(), R = rng(29), pick = a => a[Math.floor(R() * a.length)], slab = new THREE.Group(); scene.add(slab);
	studio(film, scene, [{ at: [0, 12, 2], size: [14, 14], color: 0xdfeaff, power: 1.6 }, { at: [-10, 4, 8], size: [5, 9], color: 0xfff0d8, power: 2.4 }, { at: [10, 3, 2], size: [4, 9], color: 0xffd9c0, power: 1.4 }], 0x55606a);

	/* ---------- materials ---------- */
	const lp = Array.from({ length: LAMPS }, () => V(0, -99, 0)), lc = Array.from({ length: LAMPS }, () => V());
	const uniforms = { uRot: { value: new THREE.Vector2(1, 0) }, lp: { value: lp }, lc: { value: lc }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: V() }, uOn: { value: 0 } };
	const made = ({ paint = '', thin = 0, vertex = '', head = '', lamp, ...o } = {}) => { const m = mat({ scale: 1.6, bump: .25, ...o, vertex: VERTEX + vertex, head: HEAD + head, uniforms: { ...uniforms, ...o.uniforms }, paint: `${paint}
		vec3 wn = normalize((vec4(vNormal, 0.) * viewMatrix).xyz) * (gl_FrontFacing ? 1. : -1.); glow += diffuseColor.rgb * spill(toSlab(kitW), toSlab(wn), ${(.12 + thin * .5).toFixed(2)}) * (1. - metalness * .55);
		${thin ? `glow += diffuseColor.rgb * sunCol * max(dot(-wn, sunDir), 0.) * ${thin.toFixed(2)};` : ''}` }); m.userData.lamp = lamp; return m; };
	const two = THREE.DoubleSide, GRIME = 'diffuseColor.rgb *= mix(.62, 1., smoothstep(-.02, .32, sP.y + (kBig - .5) * .3));';
	const M = {
		plaster: made({ rough: .88, vary: .1, bump: .7, scale: 1.3, paint: `
			float drip = kf(vec3(sP.x * 3.1, sP.y * .5, sP.z * 3.1) + 4.), chip = smoothstep(.645, .67, kf(sP * 1.15 + 20.) + (height - .5) * .16);
			vec2 bq = vec2((abs(vNormal.x) + sP.x + sP.z) * 4.2, sP.y * 9.); bq.x += .5 * step(.5, fract(bq.y * .5)); vec2 bf = fract(bq); float mortar = max(step(bf.x, .07), step(bf.y, .13));
			vec3 base = diffuseColor.rgb; base *= mix(.68, 1.05, smoothstep(.34, .6, drip)); base = mix(base, base * vec3(.62, .6, .6), smoothstep(.45, 0., sP.y));
			diffuseColor.rgb = mix(base, mix(vec3(.5, .2, .12) * (.7 + .6 * kh(vec3(floor(bq), 1.))), vec3(.5, .45, .38), mortar), chip); height += chip * (-.6 - mortar * .5);` }),
		paint: made({ rough: .5, vary: .1, bump: .2, scale: 3, clearcoat: .25, clearcoatRoughness: .4, paint: 'float worn = smoothstep(.66, .7, kf(sP * 6. + 9.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .45 + vec3(.1, .07, .05), worn * .8);' }),
		gloss: made({ rough: .24, vary: .05, bump: .05, clearcoat: 1, clearcoatRoughness: .1 }),
		wood: made({ color: 0xffffff, rough: .7, vary: .3, bump: .6, scale: 4, stretch: [1, .25, 1], paint: 'diffuseColor.rgb *= .8 + .35 * kf(vec3(sP.x * 14., sP.y * 2., sP.z * 14.));' }),
		brass: made({ color: 0xffffff, rough: .24, metal: 1, vary: .12, roughVary: .2, bump: .15, scale: 5, envMapIntensity: 1.3 }),
		steel: made({ rough: .32, metal: .85, vary: .1, bump: .1 }),
		dark: made({ rough: .6, vary: .2, bump: .2, scale: 5 }),
		clay: made({ rough: .85, vary: .2, bump: .4, scale: 5 }),
		matte: made({ rough: .92, vary: .1, bump: .3, scale: 6 }),
		skin: made({ rough: .6, vary: .04, bump: .05 }),
		food: made({ rough: .42, vary: .14, bump: .6, scale: 14, clearcoat: .4, clearcoatRoughness: .3 }),
		powder: made({ rough: 1, vary: .12, bump: .9, scale: 16 }),
		cloth: made({ rough: .85, vary: .06, bump: .35, scale: 12, side: two, thin: .45, vertex: 'float sw = (1. - (position.y + 1.)); sw = -position.y; transformed.z += (sin(position.x * 7. + iP.x * 3. + uTime * 4.712) * .09 + sin(position.y * 5. + iP.z * 5. - uTime * 3.927) * .07) * sw; transformed.x += sin(uTime * 2.356 + iP.x * 4.) * .04 * sw;', paint: 'float hem = step(.93, abs(lP.x) * 2.) + step(lP.y, -.88) * step(-.96, lP.y); vec2 dq = fract(lP.xy * vec2(7., 9.)) - .5; float dots = step(length(dq), .16) * step(.5, kh(vec3(floor(iP * 11.) + 2.))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .85, .6), clamp(hem * .75 + dots * .7, 0., 1.));' }),
		drape: made({ rough: .8, vary: .06, bump: .2, scale: 9, side: two, thin: .35 }),
		awning: made({ rough: .8, vary: .12, bump: .3, scale: 6, side: two, thin: .5, vertex: 'transformed.y += sin(position.x * 9. + iP.x + iP.z + uTime * 3.142) * .012 * smoothstep(.3, .9, position.z);', paint: 'float st = step(.5, fract(lP.x * 4. + .25)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .85, .72), st); diffuseColor.rgb *= .75 + .35 * kf(sP * 2.3);' }),
		flag: made({ rough: .8, vary: .05, bump: .1, side: two, thin: .6, vertex: 'transformed.z += sin(uTime * 6.283 + iP.x * 5. + iP.z * 4.) * .35 * -position.y; transformed.x += sin(uTime * 4.712 + iP.z * 7.) * .12 * -position.y;' }),
		kite: made({ rough: .7, vary: .03, bump: .05, side: two, thin: .8, paint: 'float hv = kh(floor(iP * 13.) + 5.); vec3 k2 = hv < .33 ? vec3(.95, .75, .1) : hv < .66 ? vec3(.92, .9, .82) : vec3(.08, .3, .6); diffuseColor.rgb = mix(diffuseColor.rgb, k2, step(0., lP.x * lP.y + (hv - .5) * .02) * step(.5, fract(hv * 7.)) + step(length(lP.xy - vec2(0., .06)), .13)); diffuseColor.rgb *= 1. - .6 * step(abs(lP.x), .012);' }),
		leaf: made({ color: 0xffffff, rough: .5, vary: .25, bump: .1, side: two, thin: .75, vertex: 'transformed.z += position.y * position.y * -.25 + sin(uTime * 3.142 + iP.x * 3. + iP.z * 4.) * .08 * position.y;' }),
		bark: made({ color: 0x7d6350, rough: .95, vary: .35, bump: 1.4, scale: 3, stretch: [1.6, .35, 1.6] }),
		black: made({ color: 0x15161a, rough: .55, vary: .2, bump: .1 }),
		rubber: made({ color: 0x1b1b1d, rough: .8, vary: .2, bump: .3, scale: 8 }),
		inside: made({ rough: .9, vary: .2, bump: .1, paint: 'glow += diffuseColor.rgb * vec3(1., .62, .28) * (.12 + 1.1 * lampOn(iP)) * (1.1 - .5 * abs(lP.y));' }),
		pane: made({ color: 0x1b2a33, rough: .12, vary: .1, bump: 0, paint: 'float on = lampOn(iP) * step(.22, kh(floor(iP * 7.) + 1.)); vec3 tint = kh(floor(iP * 5.) + 8.) > .9 ? vec3(.35, .85, 1.) : vec3(1., .5, .14); float cur = .55 + .45 * step(.09, abs(lP.x)) * (.7 + .5 * sin(lP.x * 60.)); float bars = step(.1, abs(fract(lP.x * 8.) - .5)) * step(.05, abs(lP.y - .55)); glow += tint * on * cur * bars * 1.7;' }),
		bulb: made({ bump: 0, vary: 0, lamp: true, paint: 'glow += diffuseColor.rgb * (.06 + lampOn(iP) * 7.);' }),
		flame: made({ bump: 0, vary: 0, lamp: true, paint: 'glow += diffuseColor.rgb * (5. + 1.5 * sin(uTime * 25.133 + lP.y * 9.));' }),
		paper: made({ rough: .8, bump: .1, vary: .05, side: two, paint: 'float rib = .8 + .2 * cos(lP.y * 46.); diffuseColor.rgb *= rib; glow += diffuseColor.rgb * lampOn(iP) * 2.4 * rib * (1.2 - abs(lP.y - .4));' }),
		glass: made({ color: 0xffffff, rough: .06, vary: 0, bump: 0, transparent: true, opacity: .28, envMapIntensity: 1.6 }),
		tea: made({ color: 0xb9713a, rough: .15, vary: 0, bump: 0, clearcoat: 1 }),
		water: made({ color: 0xbfe6f2, rough: .08, vary: 0, bump: 0, transparent: true, opacity: .6 }),
		kerb: made({ rough: .7, vary: .25, bump: .4, scale: 4, paint: GRIME }),
		stone: made({ rough: .9, vary: .3, bump: 1.1, scale: 2.2 }),
	};
	const town = new Kit(M, slab), root = town.at();
	const lights = [];                                                       // { at (on the slab), color, on: second it comes on, off }
	const addLight = (p, color, power, on = 3.75 + R() * .7, idle = .12) => lights.push({ at: p, color: new THREE.Color(color).multiplyScalar(power), on, off: 7.05 + R() * .5, idle });

	/* ---------- the slab ---------- */
	const topArt = picture(2048, 2048, (c, w) => {
		const q = rng(8), k = w / 14, S = (h, r) => { c.beginPath(); c.roundRect(w / 2 - h * k, w / 2 - h * k, 2 * h * k, 2 * h * k, r * k); };
		c.fillStyle = '#b08a62'; c.fillRect(0, 0, w, w);
		for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const s = w / 48, o = (y % 2) * s / 2, v = q(); c.fillStyle = `hsl(${22 + v * 14},${28 + q() * 16}%,${46 + v * 18}%)`; c.fillRect(x * s + o + 2, y * s + 2, s - 4, s - 4); }
		S(5.8, 1.7); c.fillStyle = '#53504e'; c.fill(); c.save(); c.clip();
		for (let i = 0; i < 9000; i++) { const v = 55 + q() * 70; c.fillStyle = `rgba(${v},${v * .97},${v * .92},.5)`; c.fillRect(q() * w, q() * w, 1 + q() * 4, 1 + q() * 4); }
		for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(30,28,28,${.12 + q() * .2})`; c.beginPath(); c.ellipse(q() * w, q() * w, 20 + q() * 90, 14 + q() * 50, q() * 3, 0, 7); c.fill(); }
		c.strokeStyle = 'rgba(170,140,105,.5)'; c.lineWidth = 26; S(5.72, 1.6); c.stroke(); S(4.15, .4); c.stroke();
		c.strokeStyle = '#e9e2cc'; c.lineWidth = 7; c.setLineDash([46, 40]); S(4.93, .95); c.stroke(); c.setLineDash([]);
		c.strokeStyle = 'rgba(20,20,20,.5)'; c.lineWidth = 2.5; for (let i = 0; i < 40; i++) { let x = q() * w, y = q() * w; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 7; j++) c.lineTo(x += (q() - .5) * 70, y += (q() - .5) * 70); c.stroke(); }
		c.restore(); S(4.06, .2); c.fillStyle = '#a99c8b'; c.fill();
		// floor patterns drawn with coloured powder, one by the tree and one by the tea stall
		for (const [x, z, r, a] of [[4.93, 0, .55, 0], [-4.93, 0, .55, .3], [0, -4.93, .55, .1], [-6.0, 3.4, .5, 0]]) { const X = w / 2 + x * k, Y = w / 2 + z * k; for (let ring = 4; ring > 0; ring--) for (let i = 0; i < 12; i++) { c.save(); c.translate(X, Y); c.rotate(a + i * Math.PI / 6 + ring * .26); c.fillStyle = ['#fff6e0', '#e8326b', '#f7b21c', '#2a9d74', '#7a3fb8'][(ring + i % 2) % 5]; c.beginPath(); c.ellipse(0, -r * k * ring / 4.6, r * k * .11, r * k * .17, 0, 0, 7); c.fill(); c.restore(); } }
	});
	const topGeo = new THREE.ShapeGeometry(roundSquare(HALF, .7), 10); { const p = topGeo.attributes.position, uv = topGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 14 + .5, p.getY(i) / 14 + .5); topGeo.rotateX(-Math.PI / 2); }
	mesh(topGeo, made({ map: topArt, rough: .85, vary: .18, bump: .7, scale: 2.2, paint: 'float wet = smoothstep(.66, .69, kf(vec3(sP.xz * .9, 4.)) + (kBig - .5) * .1) * step(max(abs(sP.x), abs(sP.z)), 5.75) * step(4.1, max(abs(sP.x), abs(sP.z))); diffuseColor.rgb *= mix(1., .4, wet); rough_ = mix(rough_, .06, wet); height *= 1. - wet;' }), { at: [0, .004, 0], parent: slab });
	const side = new THREE.ExtrudeGeometry(roundSquare(HALF, .7), { depth: 1.5, bevelEnabled: false, curveSegments: 10 }).rotateX(Math.PI / 2);
	mesh(side, made({ rough: .95, vary: .2, bump: 1.6, scale: 1.8, paint: `
		float y = -sP.y + (kf(vec3(sP.x * .8, 0., sP.z * .8)) - .5) * .28, crumb = kf(sP * 6.); vec3 soil = mix(vec3(.23, .12, .07), vec3(.42, .24, .13), crumb);
		vec3 rubble = mix(vec3(.45, .38, .3), vec3(.62, .55, .45), step(.5, kn(sP * 7.))); vec3 clayc = mix(vec3(.62, .3, .15), vec3(.75, .42, .22), crumb);
		diffuseColor.rgb = y < .1 ? vec3(.24, .23, .23) * (.7 + .6 * crumb) : y < .3 ? rubble : y < .8 ? soil : y < 1.02 ? clayc : soil * .7; height += (y < .3 ? kn(sP * 7.) : crumb) * .8;` }), { parent: slab });
	{	// the lump of earth and rock underneath
		const rings = 22, n = 132, pos = [], idx = [], q = rng(3), h3 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
		for (let j = 0; j <= rings; j++) for (let i = 0; i <= n; i++) { const u = j / rings, a = (i % n) / n * TAU, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.abs(c) ** 7 + Math.abs(s) ** 7, 1 / 7), square = mix(sq, 1, smooth(0, .6, u)) * 6.95, r = square * (1 - u ** 1.55) * (1 - .1 * u), lump = 1 + (.17 * Math.sin(a * 5 + u * 7) + .1 * Math.sin(a * 11 - u * 13) + .12 * (h3(Math.floor(a * 9), Math.floor(u * 9)) - .5)) * smooth(0, .15, u) * (1 - u * .4); pos.push(c * r * lump, -1.45 - 5 * u ** .82 - .3 * Math.sin(a * 3 + 1) * u, s * r * lump); }
		for (let j = 0; j < rings; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
		let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
		mesh(g, made({ rough: .95, vary: .3, bump: 2, scale: .9, side: two, paint: 'float c2 = kf(sP * 2.6); diffuseColor.rgb = mix(vec3(.25, .13, .08), vec3(.5, .33, .22), smoothstep(.3, .7, c2)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.38, .34, .33), smoothstep(-2.4, -5., sP.y + (c2 - .5) * 2.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .25, .07), smoothstep(.56, .64, kf(sP * 1.4 + 9.)) * smoothstep(-4., -1.8, sP.y));' }), { parent: slab });
		for (let i = 0; i < 46; i++) { const a = q() * TAU, r = 3 + q() * 3.3, x = Math.cos(a) * r, z = Math.sin(a) * r, L = .8 + q() * 2.2, y = -1.5 - 3 * (1 - r / 7); mesh(tube([[x, y + .4, z], [x * 1.05 + (q() - .5) * .3, y - L * .4, z * 1.05], [x * 1.02 + (q() - .5) * .6, y - L, z * 1.02 + (q() - .5) * .5]], .025 + q() * .03, 8, 4), M.bark, { parent: slab }); }
		// stones, bricks and pipes that stick out of the cut
		for (let i = 0; i < 260; i++) { const s = Math.floor(q() * 4), u = (q() - .5) * 12.8, f = root.sub([0, 0, 0], s * Math.PI / 2), d = .08 + q() * .2; f.put('sph', 'stone', [u, -.18 - q() ** .8 * 1.2, HALF - .02], [d * 1.4, d, d * .7], pick([0x8d8073, 0x6f675f, 0xa8927a, 0x9b5b3e, 0xb9a98f]), [0, 0, q()]); }
		for (let s = 0; s < 4; s++) { const f = root.sub([0, 0, 0], s * Math.PI / 2); for (let i = 0; i < 24; i++) if (q() < .75) f.put('box', 'clay', [-3 + s + i * .27 % 3.2, -.36 - Math.floor(i / 12) * .13, HALF - .03], [.25, .11, .16], pick([0xa84f32, 0x94402a, 0xb9623e])); f.put('cyl', 'steel', [3.4 - s * 1.7, -.72, HALF + .02], [.3, .5, .3], 0x8a8f90, [Math.PI / 2, 0, 0]).put('ring', 'steel', [3.4 - s * 1.7, -.72, HALF + .26], [.34, .34, .5], 0x9aa0a2).put('disc', 'black', [3.4 - s * 1.7, -.72, HALF + .275], .25); f.put('pot', 'clay', [-5 + s * .8, -1.05, HALF - .1], [.5, .5, .35], 0xb5673f, [0, 0, .5]); }
	}
	for (let s = 0; s < 4; s++) { const f = root.sub([0, 0, 0], s * Math.PI / 2); for (let i = -13; i < 13; i++) f.put('box', 'kerb', [(i + .5) * .32, .05, 5.88], [.3, .12, .14], i & 1 ? 0xf2c11d : 0x1f1e1e); for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI / 2; f.put('box', 'kerb', [4.13 + Math.sin(a) * 1.75, .05, 4.13 + Math.cos(a) * 1.75], [.3, .12, .14], i & 1 ? 0x1f1e1e : 0xf2c11d, [0, a, 0]); } for (let i = 0; i < 27; i++) f.put('box', 'kerb', [-4.05 + (i + .5) * .3, .06, 4.03], [.28, .14, .12], 0xb9ad9c); }

	/* ---------- people: small painted figures that look along +z ---------- */
	function person(f, { kind = pick(['sari', 'sari', 'kurta', 'shirt']), top = pick(CLOTH), low = pick(CLOTH), skin = pick(SKIN), arms = [.3, .3], head = pick([0xe23b5a, 0xf28a1c, 0xf5c531]), pack } = {}) {
		if (kind === 'sari') { f.put('skirt', 'drape', [0, 0, 0], 1, low).put('sph', 'drape', [0, .62, 0], [.27, .3, .21], top).put('dome', 'drape', [0, .83, -.02], [.3, .34, .32], low, [-.5, 0, 0]).put('cloth', 'drape', [.02, .82, -.13], [.24, .55, 1], low, [.12, 0, 0]).put('sph', 'skin', [0, .87, .02], [.21, .23, .21], skin).put('dot', 'matte', [0, .91, .125], .022, 0xd0203a); }
		else { for (const s of [-1, 1]) f.put('cap', 'matte', [s * .06, .16, 0], [.095, .15, .1], kind === 'kurta' ? 0xe9e2d2 : 0x3d4657).put('sph', 'dark', [s * .06, .025, .03], [.09, .05, .15], 0x3a2417); f.put('kurta', 'drape', kind === 'kurta' ? [0, 0, 0] : [0, .22, 0], kind === 'kurta' ? 1 : [1, .71, 1], top).put('sph', 'skin', [0, .87, 0], [.21, .23, .21], skin); if (kind === 'kurta') f.put('ring', 'drape', [0, .95, 0], [.22, .22, .7], head, [Math.PI / 2 - .15, .1, 0]).put('sph', 'drape', [0, .97, -.01], [.22, .16, .22], head); else f.put('dome', 'matte', [0, .875, -.015], [.235, .29, .235], HAIR, [-.35, 0, 0]); f.put('cap', 'matte', [0, .835, .1], [.02, .035, .02], HAIR, [0, 0, Math.PI / 2]); }
		[-1, 1].forEach((s, i) => { const a = arms[i], c = Math.cos(a), n = Math.sin(a); f.rod(kind === 'sari' ? 'drape' : 'drape', [s * .13, .68, 0], [s * .18, .68 - .17 * c, .17 * n], .035, top).rod('skin', [s * .18, .68 - .17 * c, .17 * n], [s * .17, .68 - .17 * c - .15 * Math.cos(a * 1.6), .17 * n + .15 * Math.sin(a * 1.6)], .026, skin); });
		for (const s of [-1, 1]) f.put('dot', 'black', [s * .04, .885, .1], .022);
		if (pack === 'pots') f.put('pot', 'brass', [0, .99, 0], .24, 0xe0a646).put('pot', 'brass', [0, 1.19, 0], .17, 0xe0a646); if (pack === 'basket') { f.put('bowl', 'wood', [0, .98, 0], [.42, .4, .42], 0xb98a4e); for (let i = 0; i < 12; i++) f.put('sph', 'food', [Math.cos(i * 2.4) * .12, 1.1 + (i % 3) * .03, Math.sin(i * 2.4) * .12], .09, pick([0xf28a1c, 0xe2452c, 0x6cae3a])); }
		return f;
	}

	/* ---------- the block of shops ---------- */
	root.put('bar', 'stone', [0, .08, 0], [7.36, .16, 7.36], 0xc4b49c);
	root.put('bar', 'inside', [0, 1, 0], [4.8, 2, 4.8], 0xd9a15c);
	for (const x of [-1, 1]) for (const z of [-1, 1]) root.put('bar', 'plaster', [x * 2.97, 1, z * 2.97], [1.06, 2, 1.06], pick([0xd98b6a, 0x7fb9b0, 0xe0b562]));
	root.put('box', 'plaster', [0, 1.9, 0], [7.14, .24, 7.14], 0xe6d3b0);

	// pictures for the boards: each shop shows what it sells
	const icons = {
		sweets(c) { for (const [x, y] of [[-70, 40], [0, 40], [70, 40], [-35, -18], [35, -18], [0, -74]]) { c.fillStyle = '#f59a1b'; c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill(); c.fillStyle = '#ffce5a'; c.beginPath(); c.arc(x - 10, y - 12, 11, 0, 7); c.fill(); } },
		bangles(c) { ['#ff4f87', '#ffd23e', '#38d3a4', '#ffd23e', '#8d6bff'].forEach((s, i) => { c.strokeStyle = s; c.lineWidth = 17; c.beginPath(); c.ellipse(-84 + i * 42, 0, 44, 74, 0, 0, 7); c.stroke(); }); },
		tailor(c) { c.strokeStyle = '#f7f1df'; c.lineWidth = 16; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-90, s * 50); c.lineTo(110, -s * 40); c.stroke(); c.beginPath(); c.arc(-112, s * 56, 27, 0, 7); c.stroke(); } },
		kites(c) { [[-74, '#ff4f87', '#ffd23e'], [66, '#ffd23e', '#2f8bff']].forEach(([x, a, b]) => { c.fillStyle = a; c.beginPath(); c.moveTo(x, -92); c.lineTo(x + 70, -10); c.lineTo(x, 84); c.lineTo(x - 70, -10); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(x, -92); c.lineTo(x + 70, -10); c.lineTo(x, 84); c.fill(); }); },
		saree(c) { ['#ff4f87', '#ffb52e', '#25b08a', '#6a5cff'].forEach((s, i) => { c.fillStyle = s; c.beginPath(); c.moveTo(-120 + i * 60, -84); c.quadraticCurveTo(-60 + i * 60, 0, -112 + i * 60, 88); c.lineTo(-62 + i * 60, 88); c.quadraticCurveTo(-10 + i * 60, 0, -66 + i * 60, -84); c.fill(); }); },
		spices(c) { ['#f2b01e', '#d8341f', '#5d8f2e'].forEach((s, i) => { const x = -96 + i * 96; c.fillStyle = s; c.beginPath(); c.moveTo(x - 46, 24); c.lineTo(x, -70); c.lineTo(x + 46, 24); c.fill(); c.fillStyle = '#efe0bd'; c.fillRect(x - 48, 22, 96, 54); }); },
		brass(c) { c.fillStyle = '#ffcf5a'; c.beginPath(); c.ellipse(0, 24, 84, 60, 0, 0, 7); c.fill(); c.fillRect(-34, -62, 68, 40); c.beginPath(); c.ellipse(0, -64, 58, 14, 0, 0, 7); c.fill(); },
		lantern(c) { ['#ff5a4a', '#ffd23e', '#38c4e0'].forEach((s, i) => { const x = -94 + i * 94; c.fillStyle = s; c.beginPath(); c.ellipse(x, 0, 38, 56, 0, 0, 7); c.fill(); c.strokeStyle = s; c.lineWidth = 6; c.beginPath(); c.moveTo(x, -94); c.lineTo(x, 92); c.stroke(); }); },
		flowers(c) { ['#ff9a1f', '#ffcf2e', '#ff5d8f'].forEach((s, i) => { for (let k = 0; k < 10; k++) { c.save(); c.translate(-94 + i * 94, 0); c.rotate(k * Math.PI / 5); c.fillStyle = s; c.beginPath(); c.ellipse(0, -34, 13, 24, 0, 0, 7); c.fill(); c.restore(); } }); },
		drums(c) { for (const [x, r] of [[-60, 58], [66, 46]]) { c.fillStyle = '#d8653a'; c.fillRect(x - r, -30, r * 2, 100); c.fillStyle = '#f7efdc'; c.beginPath(); c.ellipse(x, -30, r, r * .42, 0, 0, 7); c.fill(); c.fillStyle = '#26201d'; c.beginPath(); c.ellipse(x, -30, r * .4, r * .17, 0, 0, 7); c.fill(); } },
		fruit(c) { [['#ffb52e', -80], ['#ff5140', 0], ['#7ac943', 80]].forEach(([s, x]) => { c.fillStyle = s; c.beginPath(); c.arc(x, 14, 46, 0, 7); c.fill(); c.fillStyle = '#3f8f3a'; c.beginPath(); c.ellipse(x + 16, -42, 22, 9, -.5, 0, 7); c.fill(); }); },
		radio(c) { c.fillStyle = '#f7d9a0'; c.beginPath(); c.roundRect(-120, -62, 240, 134, 22); c.fill(); c.fillStyle = '#8a3d22'; c.beginPath(); c.arc(-56, 6, 44, 0, 7); c.fill(); c.fillRect(14, -36, 84, 30); c.beginPath(); c.arc(34, 36, 15, 0, 7); c.arc(80, 36, 15, 0, 7); c.fill(); c.strokeStyle = '#f7d9a0'; c.lineWidth = 7; c.beginPath(); c.moveTo(80, -62); c.lineTo(118, -108); c.stroke(); },
	};
	const boards = { sweets: ['#b3123f', '#ffd23e'], bangles: ['#4a1a78', '#ff9ac4'], tailor: ['#0f5c8c', '#ffd23e'], kites: ['#0d7f73', '#ffe9a8'], saree: ['#f3e3c0', '#c2185b'], spices: ['#1f6b45', '#ffd23e'], brass: ['#7a1f16', '#ffcf5a'], lantern: ['#1b2f7a', '#ffb0d0'], flowers: ['#0b6e5f', '#ffe9a8'], drums: ['#f4b81f', '#a81d3a'], fruit: ['#1c4f9c', '#ffe9a8'], radio: ['#a3262a', '#ffe0a0'] };
	const boardMat = kind => { const [back, rim] = boards[kind]; return made({ rough: .45, vary: .1, bump: .1, map: picture(768, 256, (c, w, h) => { c.fillStyle = back; c.fillRect(0, 0, w, h); c.strokeStyle = rim; c.lineWidth = 11; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 3; c.strokeRect(32, 32, w - 64, h - 64); for (const x of [104, w - 104]) for (let i = 0; i < 10; i++) { c.save(); c.translate(x, h / 2); c.rotate(i * Math.PI / 5); c.fillStyle = i % 2 ? rim : '#f7f1df'; c.beginPath(); c.ellipse(0, -36, 9, 26, 0, 0, 7); c.fill(); c.restore(); } c.translate(w / 2, h / 2); icons[kind](c); }), paint: 'glow += diffuseColor.rgb * uOn * .75;' }); };

	const goods = {
		sweets(f, w) { f.put('box', 'glass', [0, .52, -.2], [w * .92, .3, .42]).put('box', 'wood', [0, .3, -.2], [w * .94, .28, .44], 0xa3303a); const mound = (x, y, z, c, n = 4) => { f.put('cyl', 'brass', [x, y, z], [.34, .02, .34], 0xe8c06a); for (let l = 0; l < n; l++) for (let i = 0, m = Math.max(1, (n - l) * 3 - 3); i < m; i++) { const a = i / m * TAU + l, r = (n - 1 - l) * .042; f.put('dot', 'food', [x + Math.cos(a) * r, y + .045 + l * .058, z + Math.sin(a) * r], .078, c); } }; [-.52, -.17, .18, .53].forEach((x, i) => mound(x, .69, -.2, [0xf59a1b, 0xf3e2bd, 0xf26d1d, 0x9ec45a][i], 4)); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) mound(-.5 + i * .33, .62 + k * .33, -.85, pick([0xf59a1b, 0xf6e8cc, 0xe25e86, 0xffd23e, 0xb86a2e]), 3); for (let k = 0; k < 3; k++) f.put('bar', 'wood', [0, .6 + k * .33, -.85], [w, .025, .28], 0x7a4a26); for (let i = 0; i < 7; i++) f.put('bangle', 'food', [w / 2 - .22, .72 + i * .028, .12], [.2, .2, .2], 0xf28318, [Math.PI / 2, 0, i]); },
		bangles(f, w) { for (let k = 0; k < 4; k++) { f.rod('wood', [-w / 2, .5 + k * .3, -.75 + k * .02], [w / 2, .5 + k * .3, -.75 + k * .02], .025, 0x8a5a30); for (let i = 0; i < 26; i++) f.put('bangle', 'gloss', [-w / 2 + .06 + i * (w - .1) / 26, .47 + k * .3, -.73], .2, pick(CLOTH), [0, Math.PI / 2, 0]); } f.put('box', 'wood', [0, .33, -.2], [w * .9, .34, .4], 0xb8437a); for (let j = 0; j < 7; j++) for (let i = 0, c = pick(CLOTH); i < 6; i++) f.put('bangle', i % 3 ? 'gloss' : 'brass', [-.57 + j * .19, .52 + i * .033, -.18], .16, i % 3 ? c : 0xf0c050, [Math.PI / 2, 0, 0]); },
		tailor(f, w) { for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) f.put('cyl', 'drape', [-w / 2 + .1 + i * .12, .55 + k * .36, -.8], [.1, .32, .1], pick(CLOTH), [0, 0, (R() - .5) * .1]); f.put('box', 'wood', [-.25, .5, -.15], [.8, .05, .36], 0x8a5a30); for (const x of [-.6, .1]) f.rod('black', [x, .16, -.15], [x, .5, -.15], .025); f.put('box', 'black', [-.25, .6, -.15], [.32, .1, .12]).put('box', 'black', [-.4, .7, -.15], [.07, .2, .1]).put('box', 'black', [-.27, .79, -.15], [.32, .07, .09]).put('cyl', 'brass', [-.07, .73, -.15], [.18, .03, .18], 0xe6b04a, [0, 0, Math.PI / 2]).put('quad', 'drape', [-.15, .54, .02], [.5, .22, 1], 0x2a7fc9, [-1.2, 0, .1]); [.42, .64].forEach((x, i) => { f.put('kurta', 'drape', [x, .55, -.05 + i * .02], [1.1, 1, .5], i ? 0xf28a1c : 0x18a7b5).rod('drape', [x - .12, 1.2, 0], [x - .24, .98, 0], .04, i ? 0xf28a1c : 0x18a7b5).rod('drape', [x + .12, 1.2, 0], [x + .22, .98, 0], .04, i ? 0xf28a1c : 0x18a7b5); }); person(f.sub([-.25, .1, -.5], 0, .95), { kind: 'shirt', top: 0xf3ead6, arms: [1.1, 1.1] }); },
		kites(f, w) { for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) f.put('kite', 'kite', [-w / 2 + .17 + i * .29, .55 + k * .42, -.86 + (i % 2) * .05], [.34, .4, 1], pick(CLOTH), [0, 0, (R() - .5) * .3]); for (let i = 0; i < 4; i++) f.put('kite', 'kite', [-w / 2 + .25 + i * .34, 1.32, .06 + (i % 2) * .08], [.32, .38, 1], pick(CLOTH), [.2, .3 - i * .2, .2]); f.put('box', 'wood', [0, .32, -.25], [w * .9, .32, .36], 0x1f8d80); for (let i = 0; i < 6; i++) f.put('cyl', 'gloss', [-.55 + i * .22, .56, -.25], [.13, .15, .13], pick(CLOTH), [0, 0, i % 2 ? Math.PI / 2 : 0]); },
		saree(f, w) { for (let i = 0; i < 9; i++) f.put('cloth', 'drape', [-w / 2 + .1 + i * .165, 1.62, -.62 + (i % 2) * .12], [.17, 1.2, 1], CLOTH[i % CLOTH.length], [0, .5 * (i % 2 ? 1 : -1), 0]); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) f.put('box', 'drape', [-.54 + i * .36, .2 + k * .055, -.15], [.32, .05, .3], pick(CLOTH)); for (const s of [-1, 1]) f.put('cloth', 'cloth', [s * (w / 2 - .08), 1.5, .1], [.3, 1.05, 1], s < 0 ? 0xe23b5a : 0x2ba67b); },
		spices(f, w) { const c = [0xf2b01e, 0xd8341f, 0x8a4a22, 0x5d8f2e, 0xe8d9b0, 0xb5361c, 0xf07f16]; for (let r = 0; r < 2; r++) for (let i = 0; i < 4 - r % 2; i++) { const x = -.55 + i * .37 + r * .18, z = .02 - r * .42, k = c[(i + r * 4) % 7]; f.put('sack', 'matte', [x, .16 + r * .2, z], [.36, .38, .36], 0xc9ad7c).put('cone', 'powder', [x, .55 + r * .2, z], [.32, .24, .32], k); } for (let k = 0; k < 3; k++) { f.put('bar', 'wood', [0, .78 + k * .3, -.86], [w, .025, .24], 0x7a4a26); for (let i = 0; i < 9; i++) f.put('cyl', 'food', [-w / 2 + .1 + i * .165, .87 + k * .3, -.86], [.12, .16, .12], pick(c)); } },
		brass(f, w) { for (let k = 0; k < 3; k++) { f.put('bar', 'wood', [0, .5 + k * .37, -.82], [w, .025, .34], 0x6b3c20); for (let i = 0; i < 6; i++) f.put('pot', k === 1 && i % 2 ? 'steel' : 'brass', [-w / 2 + .14 + i * .24, .51 + k * .37, -.82], [.22, .3, .22], pick([0xf0b545, 0xe09a3a, 0xd97b45])); } for (let i = 0; i < 4; i++) for (let k = 0; k < 4 - i % 2; k++) f.put('pot', 'brass', [-.52 + i * .35, .16 + k * .2, -.12 + (i % 2) * .1], [.34 - k * .05, .24, .34 - k * .05], pick([0xf0b545, 0xe5a33c, 0xd97b45])); for (let i = 0; i < 5; i++) f.put('disc', 'brass', [-.56 + i * .28, 1.42, -.05], .22, 0xf0b545); },
		lantern(f, w) { for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = -w / 2 + .17 + i * .29, y = .62 + ((i + r) % 3) * .3, z = -.72 + r * .36; f.put('lantern', 'paper', [x, y, z], [.24, .26, .24], pick([0xff5a4a, 0xffc531, 0x38c4e0, 0xff7fb4, 0x7de07a, 0xff9340])).rod('black', [x, y + .26, z], [x, 1.76, z], .006); } },
		flowers(f, w) { for (let i = 0; i < 9; i++) for (let k = 0; k < 13; k++) f.put('dot', 'powder', [-w / 2 + .1 + i * .165, 1.68 - k * .078, -.1 - (i % 2) * .16], .085, [0xf99a14, 0xffcb1f, 0xf7f0e0, 0xf06a14][(i + (k > 11 ? 1 : 0)) % 4]); for (let i = 0; i < 4; i++) { f.put('bowl', 'wood', [-.52 + i * .35, .17, .0], [.36, .4, .36], 0xa87842); for (let k = 0; k < 26; k++) { const a = k * 2.4, r = Math.sqrt(k) * .028; f.put('dot', 'powder', [-.52 + i * .35 + Math.cos(a) * r, .34 - r * .4, Math.sin(a) * r], .07, [0xf99a14, 0xe8336d, 0xffcb1f, 0xf7f0e0][i]); } } },
		drums(f, w) { const drum = (x, y, z, s, c, l = 0) => { f.put('cyl', 'gloss', [x, y, z], [s, s * 1.1, s], c, [0, 0, l]); f.put('cyl', 'matte', [x - Math.sin(l) * s * .56, y + Math.cos(l) * s * .56, z], [s * 1.03, .02, s * 1.03], 0xf4ead4, [0, 0, l]).put('cyl', 'black', [x - Math.sin(l) * s * .58, y + Math.cos(l) * s * .58, z], [s * .4, .012, s * .4], 0xffffff, [0, 0, l]); }; for (let i = 0; i < 5; i++) drum(-.56 + i * .28, .28, -.02 - (i % 2) * .2, .25, pick(CLOTH)); for (let k = 0; k < 2; k++) { f.put('bar', 'wood', [0, .72 + k * .42, -.82], [w, .03, .34], 0x6b3c20); for (let i = 0; i < 5; i++) drum(-.56 + i * .28, .88 + k * .42, -.82, .23, pick(CLOTH)); } for (let i = 0; i < 3; i++) f.put('cyl', 'gloss', [-.4 + i * .4, 1.36, 0], [.2, .4, .2], pick(CLOTH), [0, 0, Math.PI / 2]); },
		fruit(f, w) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const c = [0xf28a1c, 0xd8331f, 0x7fb53a, 0xf5c531, 0x7a2f8a, 0xe8d25a][(i + r * 2) % 6], y = .28 + r * .22, z = .05 - r * .3; f.put('box', 'wood', [-.55 + i * .37, y, z], [.34, .16, .28], 0xb08048); for (let k = 0; k < 11; k++) f.put('dot', 'food', [-.55 + i * .37 + ((k % 4) - 1.5) * .08, y + .1 + (k > 7 ? .06 : 0), z + (Math.floor(k / 4) - 1) * .085], .098, c); } for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) f.put('cap', 'food', [-.5 + i * .34 + Math.cos(k) * .05, 1.42 - k * .035, .05 + Math.sin(k) * .05], [.04, .05, .04], 0xf0cf2c, [.5, k, .4]); },
		radio(f, w) { for (let k = 0; k < 3; k++) { f.put('bar', 'wood', [0, .48 + k * .38, -.8], [w, .03, .36], 0x6b3c20); for (let i = 0; i < 4; i++) { const x = -.53 + i * .355, y = .63 + k * .38; f.put('box', 'gloss', [x, y, -.78], [.3, .24, .22], pick([0xb5532c, 0xe8d3a4, 0x2f7f86, 0x8a2f2a])).put('disc', 'black', [x - .06, y, -.665], .14).put('box', 'bulb', [x + .08, y + .05, -.668], [.09, .05, .01], 0xffc060).put('dot', 'brass', [x + .08, y - .05, -.665], .045, 0xf0c050).rod('steel', [x + .1, y + .12, -.78], [x + .18, y + .28, -.78], .006); } } f.put('box', 'wood', [0, .34, -.18], [w * .9, .34, .38], 0x8a5a30).put('box', 'gloss', [-.35, .66, -.18], [.46, .32, .3], 0xc9642f).put('box', 'pane', [-.38, .67, -.022], [.3, .22, .01]).put('box', 'gloss', [.3, .6, -.18], [.4, .2, .24], 0xf0dcb0); },
	};
	const awnColor = { sweets: 0xe2314f, bangles: 0x7a3fb8, tailor: 0x1f7fc4, kites: 0x12938a, saree: 0xe0417c, spices: 0xe88a12, brass: 0xb32a20, lantern: 0x274bb0, flowers: 0x16a07a, drums: 0xf0a010, fruit: 0x2d8a3c, radio: 0xc83a28 };
	const sides = [['bangles', 'sweets', 'tailor'], ['kites', 'spices', 'fruit'], ['radio', 'saree', 'brass'], ['drums', 'lantern', 'flowers']];     // front, right, back, left
	sides.forEach((row, s) => row.forEach((kind, i) => {
		const w = 1.46, f = root.sub([0, 0, 0], s * Math.PI / 2).sub([(i - 1) * 1.62, 0, BLOCK]);
		for (const e of [-1, 1]) f.put('box', 'paint', [e * .8, .98, -.5], [.13, 1.7, 1.06], new THREE.Color(awnColor[kind]).lerp(new THREE.Color(0xffe6c0), .35));
		f.put('box', 'stone', [0, .13, .1], [w + .1, .1, .36], 0xd8c8ae); goods[kind](f, w);
		f.put('awning', 'awning', [0, 1.78, .03], [1.6, 1, 1], awnColor[kind]); for (const e of [-1, 1]) f.rod('steel', [e * .76, 1.4, .86], [e * .76, 1.5, .02], .012, 0x8a7a60);
		mesh(new RoundedBoxGeometry(1.5, .5, .06, 2, .02), boardMat(kind), { parent: slab }).applyMatrix4(f.m.clone().multiply(new THREE.Matrix4().makeRotationX(.1).setPosition(0, 2.12, .13)));
		for (let k = 0; k < 9; k++) f.put('dot', 'bulb', [-.72 + k * .18, 2.41, .17], .05, 0xffb84d);
		for (let k = 0; k < 6; k++) f.put('dot', 'bulb', [-.6 + k * .24, 1.29, .84], .045, [0xffb84d, 0xff6a5a, 0x6affb0, 0x6ab8ff][k % 4]);
		addLight(f.point([0, 1.35, .3]), kind === 'lantern' ? 0xff8a70 : kind === 'radio' ? 0xffd9a0 : 0xffa648, 2.1);
		if (kind !== 'tailor' && kind !== 'saree') person(f.sub([.28 - (i % 2) * .5, .16, -.5], .2), { arms: [.7, .5] });
		if (kind === 'saree' || kind === 'sweets' || i % 2) person(f.sub([(R() - .5) * .8, .15, .42], Math.PI + (R() - .5)), { arms: [.3, 1.2] });
	}));

	// upper floors: x0, x1, z0, z1, storeys, colour, shutters, first bare storey on [front, right, back, left]
	const houses = [
		[-3.5, -1.15, 0, 3.5, 2, 0x2fa6a0, 0xf4dfb0, [0, 9, 1, 0]], [-1.15, 1.1, 0, 3.5, 3, 0xee7f8f, 0x2f8f8a, [0, 1, 2, 2]], [1.1, 3.5, 0, 3.5, 1, 0xf3b63a, 0x2f6fb5, [0, 0, 9, 9]],
		[-3.5, -1.0, -3.5, 0, 1, 0x3f7fd0, 0xf6efe0, [9, 9, 0, 0]], [-1.0, 1.2, -3.5, 0, 2, 0xf0e2c4, 0x2a8a62, [9, 9, 0, 1]], [1.2, 3.5, -3.5, 0, 3, 0xe06a42, 0xf5d27a, [1, 0, 0, 2]]];
	houses.forEach(([x0, x1, z0, z1, n, wall, trim, bare], h) => {
		const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, H = n * STOREY, y0 = GROUND, f = root.sub([cx, y0, cz]), pale = new THREE.Color(wall).lerp(new THREE.Color(0xfff2d8), .55);
		f.put('bar', 'plaster', [0, H / 2, 0], [w - .03, H, d - .03], wall); f.put('bar', 'clay', [0, H + .01, 0], [w - .1, .04, d - .1], 0xb9785a);
		for (let k = 1; k <= n; k++) f.put('box', 'plaster', [0, k * STOREY - .03, 0], [w + .1, .1, d + .1], pale);
		for (const [px, pz, sx, sz] of [[0, d / 2 - .05, w, .1], [0, -d / 2 + .05, w, .1], [w / 2 - .05, 0, .1, d], [-w / 2 + .05, 0, .1, d]]) { f.put('box', 'plaster', [px, H + .17, pz], [sx, .34, sz], wall).put('box', 'plaster', [px, H + .35, pz], [sx + .04, .05, sz + .04], pale); const m = Math.round(Math.max(sx, sz) / .5); for (let i = 0; i <= m; i++) { const u = (i / m - .5) * (Math.max(sx, sz) - .1); f.put('box', 'plaster', [sx > sz ? px + u : px, H + .4, sx > sz ? pz : pz + u], [.12, .12, .12], pale); } }
		for (let s = 0; s < 4; s++) for (let k = bare[s]; k < n; k++) {
			const W = s % 2 ? d : w, D = s % 2 ? w : d, g = f.sub([0, 0, 0], s * Math.PI / 2).sub([0, k * STOREY, D / 2 - .015]), bays = Math.max(2, Math.floor(W / .85)), inner = (s === 0 && z1 === 0) || (s === 2 && z0 === 0) || (s === 1 && x1 < 3) || (s === 3 && x0 > -3);
			const balcony = inner ? -1 : (h + s + k) % 2 ? Math.floor(bays / 2) : -1;
			for (let i = 0; i < bays; i++) {
				const x = (i + .5 - bays / 2) * (W / bays); if (inner && i % 2) continue; const wide = i === balcony, y = wide ? .08 : .36, sc = wide ? 1.25 : 1;
				g.put('pane', 'pane', [x, y + .05, .012], [sc, sc, 1]).put('frame', 'paint', [x, y, .0], [sc, sc, 1], trim);
				for (const e of [-1, 1]) g.put('box', 'paint', [x + e * .4 * sc, y + .38 * sc, .06], [.24 * sc, .7 * sc, .03], trim, [0, e * (-.35 - R() * .5), 0]); for (const e of [-1, 1]) for (let q = 0; q < 5; q++) g.put('bar', 'dark', [x + e * .4 * sc, y + (.12 + q * .13) * sc, .08], [.17 * sc, .015, .035], new THREE.Color(trim).multiplyScalar(.5), [0, e * -.5, 0]);
				g.put('box', 'plaster', [x, y + 1.03 * sc, .12], [.8 * sc, .045, .26], pale, [.22, 0, 0]); if (!wide) g.put('box', 'plaster', [x, y - .03, .06], [.72, .05, .14], pale);
				if (!wide && R() < .45) { g.put('box', 'clay', [x, y + .06, .12], [.42, .1, .1], 0xb5673f); for (let q = 0; q < 9; q++) g.put('leaf', 'leaf', [x + (R() - .5) * .36, y + .1, .12], [.1, .22, .1], pick([0x4e9a3a, 0x3c7f33, 0x78b03f]), [R() - .3, R() * 6, R() - .5]); for (let q = 0; q < 4; q++) g.put('dot', 'powder', [x + (R() - .5) * .36, y + .22 + R() * .08, .16], .05, pick([0xe8336d, 0xffcb1f, 0xf7f0e0])); }
				if (wide) { const bw = .98; g.put('box', 'plaster', [x, .03, .24], [bw, .07, .5], pale); for (const e of [-.3, .3]) g.put('box', 'plaster', [x + e, -.1, .13], [.07, .2, .22], pale); for (let q = 0; q < 9; q++) g.put('stick', 'paint', [x - bw / 2 + .04 + q * (bw - .08) / 8, .24, .46], [.03, .38, .03], trim); for (const e of [-1, 1]) for (let q = 0; q < 4; q++) g.put('stick', 'paint', [x + e * (bw / 2 - .03), .24, .08 + q * .11], [.03, .38, .03], trim); g.put('box', 'paint', [x, .44, .46], [bw + .03, .045, .06], trim); for (const e of [-1, 1]) g.put('box', 'paint', [x + e * (bw / 2 - .03), .44, .25], [.05, .045, .44], trim); g.put('cloth', R() < .5 ? 'cloth' : 'drape', [x + (R() - .5) * .3, .46, .5], [.42, .4, .5], pick(CLOTH)); if (R() < .6) person(g.sub([x, .06, .24], (R() - .5) * .8, .9), { kind: 'sari', arms: [.9, .9] }); }
			}
			if (!inner) { g.rod('steel', [W / 2 - .1, 0, .05], [W / 2 - .1, STOREY, .05], .025, 0x9a9184); if (R() < .5) { g.put('box', 'steel', [-W / 2 + .3, 1.2, .14], [.34, .26, .24], 0xd8d4c4).put('disc', 'black', [-W / 2 + .3, 1.2, .262], .2); } for (let q = 0; q < W / .16; q++) g.put('petal', 'plaster', [-W / 2 + .08 + q * .16, STOREY - .13, .04], [.1, .1, .06], pale, [Math.PI, 0, 0]); }
		}
	});
	const roofY = n => GROUND + n * STOREY + .03, roof = houses.map(([x0, x1, z0, z1, n]) => root.sub([(x0 + x1) / 2, roofY(n), (z0 + z1) / 2]));
	const waterTank = (f, x, z, c = 0x24262b) => { f.put('box', 'stone', [x, .12, z], [.8, .24, .8], 0xb5a896).put('tank', 'gloss', [x, .24, z], [.8, .85, .8], c).rod('steel', [x + .36, .3, z], [x + .36, -.6, z + .1], .02, 0xaaaaaa); };
	const line = (f, a, b, n = 6) => { f.rod('wood', [a[0], 0, a[1]], [a[0], 1, a[1]], .025, 0x8a6a44).rod('wood', [b[0], 0, b[1]], [b[0], 1, b[1]], .025, 0x8a6a44).rod('black', [a[0], .97, a[1]], [b[0], .97, b[1]], .008); const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const u = (i + .5) / n; f.put('cloth', 'cloth', [mix(a[0], b[0], u), .97, mix(a[1], b[1], u)], [L / n * .84, .45 + R() * .3, .8], pick(CLOTH), [0, ang, 0]); } };
	const bush = (f, x, z, s = 1, c = 0xb5673f) => { f.put('pot', 'clay', [x, 0, z], [.26 * s, .26 * s, .26 * s], c); for (let q = 0; q < 16; q++) f.put('leaf', 'leaf', [x, .2 * s, z], [.16 * s, .34 * s, .16 * s], pick([0x4e9a3a, 0x3c7f33, 0x78b03f]), [R() * .9, R() * 6.3, R() * .6]); };
	line(roof[0], [-.95, -1.4], [.95, -1.4]); line(roof[0], [-.95, -.6], [.95, -.2], 5); waterTank(roof[0], -.6, 1); bush(roof[0], .9, 1.45); bush(roof[0], .55, 1.5, .8); 
	line(roof[2], [-.9, -1.3], [.95, 1.3], 7); bush(roof[2], .95, -1.4, 1.1); bush(roof[2], -.9, 1.45); roof[2].put('box', 'wood', [.55, .2, -.7], [.5, .05, 1], 0xc8a468);
	line(roof[3], [-.95, -1.35], [.95, -1.35], 6); line(roof[3], [-1, .3], [.9, .9], 6); waterTank(roof[3], .6, -.4, 0x2a6fc0); bush(roof[3], -.95, -.5);
	waterTank(roof[4], .55, -.9, 0x24262b); line(roof[4], [-.8, .9], [.8, 1.2], 5); bush(roof[4], -.7, -1.4);
	{ const f = roof[5]; f.put('bar', 'plaster', [-.5, .55, .8], [1.1, 1.1, 1.3], 0x55a98a).put('box', 'plaster', [-.5, 1.12, .8], [1.3, .08, 1.5], 0xf2e2c0).put('pane', 'pane', [-.5, .02, 1.46], [1, 1, 1]).put('frame', 'paint', [-.5, 0, 1.45], [1, 1, 1], 0xc83a28); waterTank(f, -.5, .8 - .0, 0x24262b); line(f, [-.95, -1.4], [.95, -1.1], 5); f.put('bowl', 'steel', [.65, .7, .9], [.7, .5, .7], 0xd8dce0, [1, .6, 0]).rod('steel', [.65, 0, .9], [.65, .7, .9], .03); bush(f, .9, -1.45); }
	{	// the domed pavilion on the tallest house
		const f = roof[1].sub([0, 0, .55]); f.put('box', 'plaster', [0, .1, 0], [1.6, .2, 1.6], 0xf7e3c0); for (const x of [-1, 1]) for (const z of [-1, 1]) { f.put('cyl', 'plaster', [x * .6, .72, z * .6], [.14, 1.1, .14], 0xf7e3c0).put('sph', 'plaster', [x * .6, .3, z * .6], .22, 0xf7e3c0); } for (let s = 0; s < 4; s++) f.sub([0, 0, 0], s * Math.PI / 2).put('box', 'plaster', [0, 1.24, .6], [1.3, .16, .12], 0xf7e3c0).put('box', 'plaster', [0, 1.36, .78], [1.75, .05, .34], 0xe8a83c, [.3, 0, 0]); f.put('chhatri', 'paint', [0, 1.38, 0], [1.35, 1.35, 1.35], 0xf2a81c).put('sph', 'brass', [0, 2.74, 0], .13, 0xf5c04a); f.put('lantern', 'paper', [0, .85, 0], [.32, .34, .32], 0xffb04a); addLight(f.point([0, .95, 0]), 0xffa040, 1.6, 4.3); line(roof[1], [-.85, -1.5], [.85, -1.5], 5); }
	person(roof[4].sub([.1, 0, 1.4], 2.6), { kind: 'shirt', top: 0xe23b5a, arms: [1.9, 1.7] }); person(roof[2].sub([.3, 0, 1.2], .7), { kind: 'shirt', top: 0x2a7fc9, arms: [2, 1.6] }); person(roof[0].sub([.3, 0, .3], -.9), { kind: 'sari', arms: [1.6, 1.6] });
	// corner walls: doors, posters, meters
	const poster = made({ rough: .8, bump: .2, vary: .15, paint: 'float a = kh(floor(iP * 9.) + 2.), r = length(lP.xy - vec2(0., .1)); vec3 k = .5 + .45 * cos(vec3(0., 2., 4.) + a * 20.); diffuseColor.rgb = r < .22 ? vec3(.95, .85, .6) : (r < .3 ? 1. - k : k); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9), step(.42, max(abs(lP.x), abs(lP.y)))); diffuseColor.rgb *= .75;' }); M.poster = poster;
	for (let s = 0; s < 4; s++) for (const e of [-1, 1]) { const f = root.sub([0, 0, 0], s * Math.PI / 2).sub([e * 2.97, 0, BLOCK + .005]); if (e > 0) f.put('pane', 'dark', [0, .16, .01], [1.1, 1.35, 1], pick([0x7a3a22, 0x1f6f78, 0x3c5a9a])).put('frame', 'paint', [0, .14, .01], [1.12, 1.36, 1], 0xf2d28a); else for (let i = 0; i < 5; i++) f.put('quad', 'poster', [-.28 + (i % 3) * .28, .75 + Math.floor(i / 3) * .42, .012 + i * .002], [.26, .36, 1], 0xffffff, [0, 0, (R() - .5) * .2]); f.put('box', 'steel', [e * .3, 1.55, .05], [.2, .26, .1], 0x7d8a8c); }

	/* ---------- the edge of the street ---------- */
	const edge = (s, u, v = 6.42, ry = 0) => root.sub([0, 0, 0], s * Math.PI / 2).sub([u, .01, v], ry);
	const wheelAt = (f, p, r, c = 0x7a5a3a, spokes = 8) => { f.put('ring', 'rubber', p, [r * 2, r * 2, r * 1.2], 0xffffff, [0, Math.PI / 2, 0]).put('cyl', 'steel', p, [.07, .09, .07], c, [0, 0, Math.PI / 2]); for (let i = 0; i < spokes; i++) f.put('stick', 'steel', p, [.012, r * 1.9, .012], 0xc9c4b4, [i / spokes * Math.PI, 0, 0]); };
	function cart(f, kind) {
		f.put('box', 'wood', [0, .5, 0], [1.3, .07, .72], 0x2a8f86).put('box', 'paint', [0, .44, .35], [1.3, .1, .03], 0xf2b01e).put('box', 'paint', [0, .44, -.35], [1.3, .1, .03], 0xf2b01e); for (const x of [-.42, .42]) { for (const z of [-.3, .3]) f.sub([x, .2, z], Math.PI / 2).kit && wheelAt(f.sub([x, .2, z], Math.PI / 2), [0, 0, 0], .19); } for (const x of [-.6, .6]) for (const z of [-.32, .32]) f.rod('wood', [x, .5, z], [x, 1.32, z], .02, 0xc8a468);
		f.put('awning', 'awning', [0, 1.5, 0], [1.5, .8, .62], kind === 'fruit' ? 0xe2314f : 0x16a07a).put('awning', 'awning', [0, 1.5, 0], [1.5, .8, .62], kind === 'fruit' ? 0xe2314f : 0x16a07a, [0, Math.PI, 0]); f.put('dot', 'bulb', [0, 1.12, 0], .09, 0xffc870);
		if (kind === 'fruit') for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const c = [0xf28a1c, 0xd8331f, 0x7fb53a, 0xf5c531, 0x8a2f6a][i]; for (let k = 0; k < 10; k++) { const a = k * 2.4, r = Math.sqrt(k) * .035; f.put('dot', 'food', [-.5 + i * .25 + Math.cos(a) * r, .66 - r * .7, -.22 + j * .22 + Math.sin(a) * r], .1, c); } }
		else for (let i = 0; i < 6; i++) for (let k = 0; k < 40; k++) { const a = k * 2.4, r = Math.sqrt(k) * .022; f.put('dot', 'powder', [-.5 + i * .2 + Math.cos(a) * r * .8, .7 - r * .9, (i % 2 ? .12 : -.12) + Math.sin(a) * r * 1.4], .062, [0xf99a14, 0xe8336d, 0xffcb1f, 0xf7f0e0, 0xf06a14, 0xc2185b][i]); }
	}
	cart(edge(0, 1.9), 'fruit'); person(edge(0, 1.1, 6.35, Math.PI)); cart(edge(1, -1.4), 'flower'); person(edge(1, -.5, 6.4, Math.PI)); cart(edge(3, 1.6), 'fruit'); person(edge(3, .8, 6.3, 2.6)); cart(edge(2, 2.3), 'flower'); person(edge(2, 1.5, 6.4, 3));
	// lamp posts and what hangs between them and the houses
	const strings = [], span = (a, b, sag, n) => { const m = a.clone().add(b).multiplyScalar(.5); m.y -= sag * 2; const c = new THREE.QuadraticBezierCurve3(a, m, b); mesh(new THREE.TubeGeometry(c, 20, .012, 4), M.black, { parent: slab }); return Array.from({ length: n }, (_, i) => c.getPoint((i + .5) / n)); };
	for (let s = 0; s < 4; s++) for (const u of [-3.1, 3.6]) {
		const f = edge(s, u, 6.0); f.put('cyl', 'steel', [0, .1, 0], [.2, .2, .2], 0x2f6f62).rod('steel', [0, 0, 0], [0, 2.6, 0], .035, 0x2f6f62).rod('steel', [0, 2.55, 0], [0, 2.75, -.4], .022, 0x2f6f62).put('dome', 'steel', [0, 2.68, -.44], [.26, .16, .26], 0x2f6f62).put('dot', 'bulb', [0, 2.66, -.44], .15, 0xffc060);
		if ((u > 0) === (s % 2 === 0)) addLight(f.point([0, 2.4, -.5]), 0xffb055, 2.6, 3.8 + s * .12); const a = f.point([0, 2.6, 0]), wall = root.sub([0, 0, 0], s * Math.PI / 2);
		for (const [x, y, kind] of [[u * .4, 3.35, 'bulb'], [u * .85, 3.45, u > 0 ? 'flag' : 'bulb'], [u * .1, 3.5, 'flag']]) { const pts = span(a, wall.point([x, y, BLOCK + .06]), .3, kind === 'flag' ? 13 : 15); pts.forEach((p, i) => kind === 'flag' ? root.put('flag', 'flag', [p.x, p.y - .01, p.z], [.19, .24, .24], CLOTH[(i + s) % 8], [0, s * Math.PI / 2 + Math.PI / 2, 0]) : root.put('dot', 'bulb', [p.x, p.y - .04, p.z], .068, [0xffb84d, 0xffb84d, 0xff6a5a, 0xffb84d, 0x6ad8ff][i % 5])); }
		if (u > 0) { const b = edge(s, -3.1, 6.0).point([0, 2.6, 0]); span(a, b, .35, 22).forEach((p, i) => root.put('dot', 'bulb', [p.x, p.y - .04, p.z], .065, i % 2 ? 0xffb84d : 0xffd890)); }
	}
	// the tea stall, corner (-, +)
	const chai = root.sub([-5.95, .01, 5.85], -Math.PI / 4 + Math.PI);
	{ const f = chai; for (const x of [-.75, .75]) for (const z of [-.45, .45]) f.rod('wood', [x, 0, z], [x, 1.65, z], .035, 0x8a5a30); f.put('box', 'steel', [0, 1.72, 0], [1.9, .04, 1.35], 0x6fa3b0, [.1, 0, 0]); for (let i = 0; i < 13; i++) f.put('stick', 'steel', [-.9 + i * .15, 1.745, 0], [.05, 1.34, .05], 0x86b6c0, [Math.PI / 2 + .1, 0, 0]); f.put('box', 'paint', [0, .38, 0], [1.5, .72, .7], 0x1f7fc4).put('box', 'wood', [0, .76, 0], [1.6, .05, .8], 0xb98a4e); for (let i = 0; i < 5; i++) f.put('disc', 'paint', [-.56 + i * .28, .38, .357], .2, i % 2 ? 0xf2b01e : 0xf7f1df).put('disc', 'paint', [-.56 + i * .28, .38, -.357], .2, i % 2 ? 0xf2b01e : 0xf7f1df, [0, Math.PI, 0]);
		f.put('cyl', 'dark', [-.45, .84, 0], [.34, .12, .34], 0x3a3a3c).put('cone', 'flame', [-.45, .93, 0], [.2, .12, .2], 0xff7a1a).put('pot', 'steel', [-.45, .95, 0], [.38, .36, .38], 0xd8dce0).rod('steel', [-.3, 1.1, 0], [-.12, 1.24, 0], .025, 0xd8dce0).put('ring', 'steel', [-.45, 1.27, 0], [.24, .24, .3], 0x3a3a3c); for (let i = 0; i < 9; i++) f.put('cyl', 'tea', [.0 + (i % 5) * .11, .83, .2 - Math.floor(i / 5) * .13], [.06, .09, .06]).put('cyl', 'glass', [.0 + (i % 5) * .11, .845, .2 - Math.floor(i / 5) * .13], [.075, .13, .075]); for (let i = 0; i < 4; i++) f.put('cyl', 'food', [.05 + i * .19, .87, -.22], [.14, .2, .14], [0xd9a15c, 0xb86a2e, 0xf0d9a0, 0x8a4a22][i]).put('cyl', 'gloss', [.05 + i * .19, .99, -.22], [.15, .04, .15], 0xe2314f);
		person(f.sub([.0, 0, -.62], 0), { kind: 'kurta', top: 0xf3ead6, head: 0xe23b5a, arms: [1.2, 1] }); f.put('dot', 'bulb', [0, 1.5, 0], .1, 0xffc060); for (let i = 0; i < 11; i++) f.put('dot', 'bulb', [-.85 + i * .17, 1.62, .66], .05, 0xffb84d); addLight(f.point([0, 1.35, .3]), 0xffa040, 2.4, 3.7, .2);
		f.put('box', 'wood', [-1.35, .28, .9], [.9, .05, .24], 0x9a6a3a).put('box', 'wood', [-1.35, .13, .9], [.75, .26, .05], 0x7a4a26); }
	person(edge(0, -4.45, 6.3, 2.2), { kind: 'shirt', top: 0xf5c531, arms: [1.4, .3] }); person(edge(0, -3.8, 6.45, -1.8), { kind: 'kurta', arms: [1.3, .3] });
	// hand pump, water pots and a resting cow, corner (-, -)
	{ const f = root.sub([-5.9, .01, -5.9], Math.PI * .25 + Math.PI); f.put('cyl', 'stone', [0, .05, 0], [1.5, .1, 1.5], 0xb5a896).put('cyl', 'paint', [0, .45, 0], [.16, .8, .16], 0x2f8f5a).put('cyl', 'paint', [0, .88, 0], [.24, .12, .24], 0x2f8f5a).rod('paint', [0, .7, .05], [0, .62, .34], .04, 0x2f8f5a).rod('steel', [0, .9, 0], [0, 1.05, -.6], .025, 0xb0b4b4); for (let i = 0; i < 6; i++) f.put('pot', i % 2 ? 'brass' : 'clay', [-.6 + i * .26, .08, .62 + (i % 2) * .16], [.3, .34, .3], i % 2 ? 0xe8aa44 : 0xc06a3e); f.put('pot', 'brass', [0, .1, .36], .28, 0xe8aa44); person(f.sub([.02, .08, -.72]), { kind: 'sari', arms: [1.5, 1.5] }); }
	const cow = f => { const c = 0xd9b48a, b = 0x7a4526; f.put('sph', 'matte', [0, .3, 0], [.5, .48, .95], c).put('sph', 'matte', [.06, .42, .2], [.4, .32, .3], b).put('sph', 'matte', [0, .5, .22], [.26, .26, .3], c).put('sph', 'matte', [0, .5, .52], [.22, .34, .3], c, [.5, 0, 0]).put('sph', 'matte', [0, .62, .66], [.22, .22, .3], c, [.5, 0, 0]).put('sph', 'matte', [0, .53, .78], [.15, .13, .13], 0xd8a48c); for (const s of [-1, 1]) f.put('cone', 'gloss', [s * .1, .78, .58], [.05, .2, .05], 0xe2314f, [-.3, 0, -s * .35]).put('sph', 'matte', [s * .17, .66, .6], [.16, .05, .08], b, [0, 0, s * .3]).put('dot', 'black', [s * .09, .66, .74], .035).put('cap', 'matte', [s * .24, .08, .3], [.1, .13, .1], c, [Math.PI / 2, 0, s * .2]).put('cap', 'matte', [s * .24, .08, -.28], [.1, .13, .1], c, [Math.PI / 2, 0, -s * .3]); for (let i = 0; i < 14; i++) f.put('dot', 'powder', [Math.cos(i / 14 * TAU) * .15, .52 + Math.sin(i / 14 * TAU) * .1, .5 + Math.sin(i / 14 * TAU) * .1], .07, i % 2 ? 0xf99a14 : 0xffcb1f); };
	cow(edge(3, -3.9, 6.4, 1.2)); cow(edge(0, 4.4, 6.35, -1.9));
	// flower beds of pots at (+, +), parked bicycles, crates, sacks
	for (let i = 0; i < 9; i++) bush(edge(0, 5.2 + (i % 3) * .5, 5.75 + Math.floor(i / 3) * .42), 0, 0, 1 + R() * .5, pick([0xb5673f, 0x2a7fc9, 0xe2314f]));
	const cycle = (f, c) => { for (const z of [-.36, .36]) wheelAt(f, [0, .24, z], .23, 0xaaaaaa, 7); f.rod('paint', [0, .24, -.36], [0, .52, -.12], .018, c).rod('paint', [0, .52, -.12], [0, .54, .26], .018, c).rod('paint', [0, .24, -.02], [0, .52, .24], .018, c).rod('paint', [0, .24, -.02], [0, .58, -.16], .018, c).rod('paint', [0, .24, -.36], [0, .24, -.02], .016, c).rod('steel', [0, .24, .36], [0, .66, .24], .018, 0xc9c4b4).rod('steel', [-.16, .67, .2], [.16, .67, .2], .015, 0xc9c4b4).put('sph', 'black', [0, .61, -.17], [.12, .06, .2]); };
	[[1, 1.2], [1, 1.7], [1, 2.2], [2, -.6], [2, -1.1], [3, -1.2], [3, -1.7], [0, -.9]].forEach(([s, u], i) => cycle(edge(s, u, 6.35, .25 + (i % 3) * .1), CLOTH[i]));
	for (let i = 0; i < 26; i++) { const s = i % 4, f = edge(s, (R() - .5) * 9.4, 6.72, R() * 3); if (R() < .5) f.put('box', 'wood', [0, .13, 0], .26 + R() * .08, 0xb98a4e); else f.put('sack', 'matte', [0, 0, 0], .3, 0xc9ad7c); }
	for (const [s, u] of [[2, -2.2], [1, 3], [3, 2.8], [0, .3]]) person(edge(s, u, 6.2, Math.PI + R()), { pack: R() < .5 ? 'basket' : undefined });
	{	// balloon seller
		const f = edge(1, .5, 6.2, -1); person(f, { kind: 'kurta', arms: [1.4, .2] }); f.rod('wood', [-.17, .4, .22], [-.17, 1.7, .22], .015, 0xc8a468); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 + .27 * Math.sqrt(i / 16); f.put('sph', 'gloss', [-.17 + Math.cos(a) * r, 1.85 + (1 - r) * .4 + (i % 3) * .08, .22 + Math.sin(a) * r], [.22, .27, .22], CLOTH[i % 8]); } }

	/* ---------- the banyan, corner (+, -) ---------- */
	{ const f = root.sub([5.75, 0, -5.75]), q = rng(17), B = [], P = p => f.point(p).toArray();
		f.put('cyl', 'plaster', [0, .16, 0], [2, .34, 2], 0xf0e2c4).put('cyl', 'plaster', [0, .35, 0], [2.1, .06, 2.1], 0xd8543a); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(tube([P([Math.cos(a) * .55, .3, Math.sin(a) * .55]), P([Math.cos(a) * .27, .75, Math.sin(a) * .27]), P([Math.cos(a + .4) * .16, 1.5, Math.sin(a + .4) * .16]), P([Math.cos(a + .8) * .12, 2.3, Math.sin(a + .8) * .12])], .15, 14, 8), M.bark, { parent: slab }); }
		const blobs = [[0, 4.1, 0, 1.35], [1, 3.6, .5, .95], [-1.15, 3.6, .4, 1], [.4, 3.5, -1.05, .95], [-.5, 3.55, 1.2, .95], [-.7, 3.7, -.9, .85], [.9, 3.9, -.5, .8], [.1, 4.75, .1, .9]];
		for (const [x, y, z, r] of blobs) { mesh(tube([P([0, 1.9, 0]), P([x * .4, 2.6, z * .4]), P([x * .8, y - r * .4, z * .8]), P([x, y, z])], .075, 10, 6), M.bark, { parent: slab });
			for (let i = 0; i < 620 * r; i++) { const u = q() * 2 - 1, a = q() * TAU, s = Math.sqrt(1 - u * u), k = r * (.72 + .34 * q()) * (u < -.3 ? .85 : 1); f.put('leaf', 'leaf', [x + Math.cos(a) * s * k, y + u * k * .72, z + Math.sin(a) * s * k], [.24, .22 + q() * .12, .24], new THREE.Color(q() < .1 ? 0xa9b83f : [0x3d7a2e, 0x2b5f2a, 0x5a9038, 0x477f30][Math.floor(q() * 4)]).multiplyScalar(.45 + .55 * smooth(-.7, .6, u) * (.6 + .4 * smooth(.75, 1.02, k / r))), [q() * 2.2 - .6, a, q() * 2 - 1]); } }
		for (let i = 0; i < 24; i++) { const a = q() * TAU, r = .7 + q() * 1, x = Math.cos(a) * r, z = Math.sin(a) * r, end = r < .95 ? .34 : 1.1 + q() * 1.1; mesh(tube([P([x, 3.2, z]), P([x + (q() - .5) * .1, 2.2, z]), P([x + (q() - .5) * .14, end, z + (q() - .5) * .1])], .012 + q() * .018, 8, 4), M.bark, { parent: slab }); }
		for (let i = 0; i < 3; i++) for (let k = 0; k < 26; k++) f.put('dot', 'bulb', [Math.cos(k / 26 * TAU) * (.42 - i * .07), .85 + i * .34 + k * .012, Math.sin(k / 26 * TAU) * (.42 - i * .07)], .045, 0xffb84d); addLight(f.point([-.6, 1.6, .6]), 0xffb050, 2.0, 4.0); person(f.sub([-.72, .2, .1], -1.4, .9), { kind: 'kurta', arms: [.8, .8] }); }
	town.done();

	/* ---------- traffic ---------- */
	/** Place on the ring road: half size h, corner radius c, u = 0..1 once round from the middle of the front towards -x. */
	const lane = (h, c, u) => { const v = ((u % 1) + 1) % 1 * 4, k = Math.floor(v), q = 2 * (h - c) + Math.PI * c / 2; let s = (v - k) * q, x, z, dx, dz; if (s < h - c) [x, z, dx, dz] = [-s, h, -1, 0]; else if (s < h - c + Math.PI * c / 2) { const a = (s - h + c) / c; [x, z, dx, dz] = [-(h - c) - c * Math.sin(a), h - c + c * Math.cos(a), -Math.cos(a), -Math.sin(a)]; } else { s -= h - c + Math.PI * c / 2; [x, z, dx, dz] = [-h, h - c - s, 0, -1]; } for (let i = 0; i < k; i++) { [x, z] = [-z, x]; [dx, dz] = [-dz, dx]; } return { x, z, dir: Math.atan2(dx, dz) }; };
	const vehicle = build => { const g = new THREE.Group(), k = new Kit(M, g); slab.add(g); build(k.at(), g); k.done(); return g; };
	const spinner = (g, p, build) => { const s = new THREE.Group(); s.position.set(...p); g.add(s); const k = new Kit(M, s); build(k.at()); k.done(); return s; };
	const rick = { wheels: [], legs: [] }; let crank;
	rick.g = vehicle((f, g) => {
		const red = 0xd8262f, blue = 0x1f6fc4, gold = 0xf5b71c;
		for (const [x, z] of [[-.36, -.42], [.36, -.42], [0, .72]]) rick.wheels.push(spinner(g, [x, .27, z], k => wheelAt(k, [0, 0, 0], .26, 0xe0a030, 9)));
		for (const x of [-.36, .36]) f.put('ring', 'gloss', [x, .29, -.42], [.62, .62, 1.1], red, [0, Math.PI / 2, 0]);
		f.rod('gloss', [0, .27, .72], [0, .84, .52], .026, red).rod('gloss', [0, .3, .2], [0, .74, .5], .024, red).rod('gloss', [0, .3, .2], [0, .78, .08], .024, red).rod('gloss', [0, .7, .12], [0, .74, .5], .024, red).rod('gloss', [0, .3, .2], [0, .27, -.42], .026, red).rod('steel', [-.36, .27, -.42], [.36, .27, -.42], .022, 0xb0b4b4).rod('steel', [-.24, .9, .42], [.24, .9, .42], .018, 0xd8dce0).rod('steel', [0, .84, .52], [0, .9, .42], .018, 0xd8dce0); for (const s of [-1, 1]) { f.rod('steel', [s * .24, .9, .42], [s * .25, .88, .3], .02, 0x222222); for (let i = 0; i < 6; i++) f.put('dot', 'gloss', [s * .26, .84 - i * .03, .3], .025, CLOTH[i]); } f.put('sph', 'black', [0, .82, .08], [.16, .07, .24]).put('sph', 'steel', [0, .72, .68], [.13, .13, .1], 0xd8dce0).put('disc', 'bulb', [0, .72, .735], .1, 0xffe0a0);
		f.put('box', 'gloss', [0, .48, -.45], [.62, .16, .52], blue).put('box', 'gloss', [0, .4, -.16], [.6, .05, .24], gold).put('box', 'gloss', [0, .66, -.68], [.62, .42, .07], blue, [-.15, 0, 0]).put('box', 'gloss', [0, .6, -.42], [.56, .1, .4], red).put('box', 'gloss', [0, .74, -.63], [.54, .3, .06], red, [-.15, 0, 0]); for (let i = 0; i < 7; i++) f.put('disc', 'gloss', [-.24 + i * .08, .66, -.722], .066, i % 2 ? gold : 0xf27db0, [-.15, Math.PI, 0]).put('disc', 'gloss', [-.24 + i * .08, .5, -.712], .05, i % 2 ? 0xf7f1df : gold, [0, Math.PI, 0]); for (const s of [-1, 1]) { f.put('box', 'gloss', [s * .33, .62, -.42], [.05, .1, .44], gold); for (let i = 0; i < 4; i++) f.put('disc', 'gloss', [s * .315, .48, -.6 + i * .11], .08, i % 2 ? gold : 0xf27db0, [0, s * Math.PI / 2, 0]); }
		// folding hood: hoops and a skin of cloth between them
		const n = 7, pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = -.45 + i / n * 1.75; for (let k = 0; k <= 12; k++) { const e = k / 12 * Math.PI, r = .62 + (i % 1) + .015 * Math.cos(i * Math.PI); pos.push(-Math.cos(e) * .37, .72 + Math.sin(e) ** .6 * r * Math.cos(a - .1) * .98, -.52 + Math.sin(e) ** .6 * r * Math.sin(a - .1)); } } for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { const a = i * 13 + k; idx.push(a, a + 1, a + 13, a + 1, a + 14, a + 13); } const hood = new THREE.BufferGeometry(); hood.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hood.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); hood.setIndex(idx); hood.computeVertexNormals(); mesh(hood, made({ color: 0xf0a51a, rough: .5, side: two, thin: .5, bump: .2, scale: 8, paint: 'float r = step(.62, fract(atan(lP.z + .52, lP.y - .72) * 4.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.75, .06, .1), r);' }), { parent: g }); 
		for (let i = 0; i < 10; i++) f.put('dot', 'powder', [-.33 + i * .073, 1.13 + Math.sin(i / 9 * Math.PI) * .06, -.0], .06, i % 2 ? 0xf99a14 : 0xffcb1f);
		person(f.sub([0, .42, -.36], 0, .82), { kind: 'sari', top: 0xf5c531, low: 0xe0327a, arms: [.7, .7] });
		const d = f.sub([0, .56, .1], 0, .92, .22); d.put('kurta', 'drape', [0, .08, 0], [1, .85, 1], 0xf3ead6).put('sph', 'skin', [0, .87, .02], [.21, .23, .21], SKIN[1]).put('ring', 'drape', [0, .95, .02], [.22, .22, .7], 0xe2314f, [Math.PI / 2 - .15, 0, 0]).put('sph', 'drape', [0, .97, .01], [.22, .16, .22], 0xe2314f).put('cap', 'matte', [0, .835, .12], [.024, .04, .024], HAIR, [0, 0, Math.PI / 2]); for (const s of [-1, 1]) { d.put('dot', 'black', [s * .04, .885, .12], .022).rod('drape', [s * .12, .66, .02], [s * .2, .5, .16], .036, 0xf3ead6).rod('skin', [s * .2, .5, .16], [s * .25, .4, .3], .026, SKIN[1]); }
	});
	crank = [-1, 1].map(s => ({ s, thigh: null, shin: null, foot: null })); { const legKit = (c, m, r) => { const o = mesh(new THREE.CapsuleGeometry(r, 1, 4, 8), M[m], { parent: rick.g }); o.material = made({ color: c, rough: .8 }); return o; }; for (const c of crank) { c.thigh = legKit(0xe9e2d2, 'matte', .05); c.shin = legKit(SKIN[1], 'skin', .034); c.foot = legKit(0x3a2417, 'dark', .04); } }
	const limb = (o, a, b) => { const d = b.clone().sub(a), L = d.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.scale.set(1, L, 1); };
	const rickLight = lights.length; lights.push({ at: V(), color: new THREE.Color(0xffd090).multiplyScalar(1.5), on: 3.9, off: 7.3, idle: 0 });

	const truck = { wheels: [] };
	truck.g = vehicle((f, g) => {
		const o = 0xf07a14, b = 0x1a86c8, y = 0xffd23e;
		for (const x of [-.34, .34]) for (const z of [.72, -.4, -.76]) truck.wheels.push(spinner(g, [x, .19, z], k => { k.put('cyl', 'rubber', [0, 0, 0], [.38, .16, .38], 0xffffff, [0, 0, Math.PI / 2]).put('cyl', 'paint', [0, 0, 0], [.2, .17, .2], y, [0, 0, Math.PI / 2]); for (let i = 0; i < 5; i++) k.put('cyl', 'black', [0, Math.cos(i * 1.257) * .065, Math.sin(i * 1.257) * .065], [.03, .18, .03], 0xffffff, [0, 0, Math.PI / 2]); }));
		f.put('box', 'dark', [0, .3, 0], [.5, .1, 2.1], 0x2b2b2e).put('box', 'gloss', [0, .56, .78], [.8, .42, .56], o).put('box', 'gloss', [0, .88, .72], [.76, .32, .46], o).put('box', 'glass', [0, .88, .955], [.66, .24, .02]).put('box', 'pane', [0, .88, .948], [.66, .24, .01]).put('box', 'pane', [.383, .89, .74], [.01, .2, .26]).put('box', 'pane', [-.383, .89, .74], [.01, .2, .26]).put('box', 'gloss', [0, 1.09, .74], [.86, .1, .54], y).put('box', 'steel', [0, .5, 1.07], [.5, .2, .03], 0xc9ccd0).put('box', 'gloss', [0, .33, 1.08], [.86, .1, .08], y);
		for (let i = 0; i < 9; i++) f.put('disc', 'gloss', [-.36 + i * .09, 1.1, 1.013], .075, i % 2 ? 0xe2314f : 0x1f9a5a).put('box', 'black', [-.36 + i * .09, .33, 1.122], [.045, .09, .005]); for (const s of [-1, 1]) { f.put('disc', 'bulb', [s * .3, .5, 1.075], .12, 0xffe0a0).put('box', 'gloss', [s * .47, .95, .92], [.05, .17, .1], 0x222222); for (let i = 0; i < 4; i++) f.put('disc', 'gloss', [s * .402, .56, .6 + i * .12], .09, i % 2 ? y : 0xf7f1df, [0, s * Math.PI / 2, 0]); f.put('box', 'bulb', [s * .28, .36, -1.06], [.12, .07, .02], 0xff3020); }
		f.put('cap', 'gloss', [0, .72, -.35], [.68, .56, .68], b, [Math.PI / 2, 0, 0]); for (const z of [-.72, -.35, .02]) f.put('cyl', 'gloss', [0, .72, z], [.7, .06, .7], 0xf7f1df, [Math.PI / 2, 0, 0]); f.put('cyl', 'steel', [0, 1.08, -.35], [.24, .1, .24], 0xc9ccd0).put('box', 'dark', [0, .4, -.35], [.5, .16, 1.2], 0x3a3a3e).rod('steel', [0, .5, -.95], [0, .4, -1.12], .05, 0xb0b4b4).put('box', 'steel', [.36, .5, -.35], [.03, .03, 1.2], 0xc9ccd0).put('box', 'steel', [-.36, .5, -.35], [.03, .03, 1.2], 0xc9ccd0);
		for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) f.put('petal', 'gloss', [s * .345, .72 + Math.cos(i / 8 * TAU) * .07, -.54 + k * .38 + Math.sin(i / 8 * TAU) * .07], [.05, .1, .02], i % 2 ? y : 0xf27db0, [i / 8 * TAU, 0, 0]);
	});
	const truckLight = lights.length; lights.push({ at: V(), color: new THREE.Color(0xffd9a0).multiplyScalar(1.4), on: 3.95, off: 7.3, idle: 0 });
	// walkers: four kinds, repeated round the ring, so each only has to reach the place of the next of its kind
	const walkers = []; { const kinds = [{ kind: 'sari', top: 0xf5c531, low: 0xc2185b, pack: 'pots' }, { kind: 'kurta', top: 0xf3ead6, head: 0xf28a1c }, { kind: 'sari', top: 0xe23b5a, low: 0x1f9a7a, pack: 'basket' }, { kind: 'shirt', top: 0x2a7fc9 }]; for (let i = 0; i < 16; i++) walkers.push({ i, inner: i % 4 < 2, g: vehicle(f => person(f, { ...kinds[i % 4], skin: SKIN[i % 4], arms: i % 4 === 2 || i % 4 === 0 ? [.2, 2.6] : [.5, -.4] })) }); }

	/* ---------- in the air ---------- */
	// pigeons
	const wing = flat([[0, -.1], [.18, -.16], [.42, -.08], [.36, .04], [.14, .1], [0, .08]]).rotateX(-Math.PI / 2), wingL = wing.clone().scale(-1, 1, 1), bird = made({ color: 0xffffff, rough: .7, side: two, thin: .3 }), FLOCK = 34, birds = [new THREE.InstancedMesh(new THREE.CapsuleGeometry(.055, .17, 4, 8).rotateX(Math.PI / 2), bird, FLOCK), new THREE.InstancedMesh(wing, bird, FLOCK), new THREE.InstancedMesh(wingL, bird, FLOCK)], bq = rng(41), flock = Array.from({ length: FLOCK }, (_, i) => ({ a: bq() * 1.5, r: 5.6 + bq() * 1.5, y: 8.6 + bq() * 1.5, p: bq() * 6, c: pick([0xf4f1ea, 0xf4f1ea, 0xa9b2bd, 0xc9b8a8]) }));
	birds.forEach(b => { b.frustumCulled = false; b.castShadow = true; scene.add(b); flock.forEach((f, i) => b.setColorAt(i, new THREE.Color(f.c))); });
	// kites on strings from the roofs
	const kites = [[roof[4].point([.1, .7, 1.4]), [-4.6, 12.4, 1], 0xe2314f], [roof[2].point([.3, .7, 1.2]), [6, 11.4, 3.4], 0xf5c531], [roof[0].point([.3, .7, .3]), [-3.5, 14.2, 4], 0x18a7b5], [roof[5].point([.6, .6, -.6]), [4.2, 15, -3.6], 0xf27db0]].map(([hand, home, c], i) => { const g = new THREE.Group(), k = new Kit(M, g), f = k.at(); f.put('kite', 'kite', [0, 0, i * .1 + .02], [1.7, 1.8, 1], c); for (let q = 0; q < 6; q++) f.put('flag', 'flag', [Math.sin(q) * .05, -.95 - q * .22, 0], [.24, .2, .3], CLOTH[(q + i) % 8]); k.done(); slab.add(g); return { g, hand, home: V(...home), i, string: mesh(G.stick, M.dark, { parent: slab, shadow: false }) }; });
	// paper sky lanterns that go up from the roofs at night
	const SKY = 26, sq = rng(6), skyL = new THREE.InstancedMesh(G.lantern, made({ color: 0xffffff, bump: 0, vary: .1, lamp: true, side: two, paint: 'diffuseColor.rgb *= vec3(.8, .42, .2); glow += vec3(1., .33, .06) * (.7 + 2.1 * smoothstep(.55, 0., lP.y));' }), SKY), skyList = Array.from({ length: SKY }, (_, i) => ({ t0: 4.5 + sq() * 1.15, x: (sq() - .5) * 6, z: (sq() - .5) * 6, vx: (sq() - .5) * 3.4, vz: (sq() - .5) * 2.4, v: 3.6 + sq() * 1.8, s: .38 + sq() * .2, p: sq() * 6 })); skyL.frustumCulled = false; scene.add(skyL); skyList.forEach((_, i) => skyL.setColorAt(i, new THREE.Color(1, 1, 1)));
	// cotton clouds
	const cloudM = made({ color: 0xffffff, rough: 1, vary: .04, bump: 1.6, scale: 1.1, thin: .35, flat: 0xffffff, vertex: 'transformed += normal * (kf(sP * 1.3) - .5) * .55;' }), clouds = [[-8.6, -5.4, 6, 1.15], [8.8, -6.6, 3, 1.35], [-10.5, 6.4, -9, 1.3], [10.4, 9.6, -10, 1.15], [-3.4, -11.2, 1, 1.3], [5.6, -12.6, -2, 1.05], [-6.5, 14.6, -9, 1]].map(([x, y, z, s], i) => { const g = new THREE.Group(), q = rng(70 + i), list = Array.from({ length: 13 }, (_, k) => { const u = k / 12 - .5; return [u * 4.2 + (q() - .5) * .5, (q() - .35) * .9 * (1 - Math.abs(u) * 1.4), (q() - .5) * 1.3, (1.15 - Math.abs(u) * 1.1) * (.8 + q() * .5)]; }), o = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), cloudM, list.length); list.forEach(([a, b, c, r], k) => o.setMatrixAt(k, new THREE.Matrix4().makeScale(r, r * .86, r).setPosition(a, b, c))); o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; g.add(o); g.scale.setScalar(s); scene.add(g); return { g, home: V(x, y, z), i }; });
	const steam = puffs(26, (i, t) => { const life = 1.6, k = 5, age = ((t / T * k + i / 26 * k) % k + k) % k / k * T / 1; const a = (age % life) / life, p = chaiW; return { at: V(p.x + Math.sin(a * 5 + i) * .1 * a, p.y + a * 1.1, p.z + Math.cos(a * 4 + i * 2) * .08 * a), size: .07 + a * .24, alpha: .3 * (1 - a) * smooth(0, .12, a) }; }, { color: 0xffe2c0 }); scene.add(steam); let chaiW = V();

	/* ---------- sun, moon and their ring ---------- */
	const armil = new THREE.Group(); scene.add(armil); armil.rotation.set(-.12, -.42, 0, 'YXZ');
	const gold = made({ color: 0xf0b955, rough: .22, metal: 1, vary: .1, bump: .05, envMapIntensity: 1.4 });
	mesh(new THREE.TorusGeometry(RING, .085, 12, 220), gold, { parent: armil }); mesh(new THREE.TorusGeometry(RING - .3, .028, 8, 220), gold, { parent: armil }); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, r = RING - .15; mesh(i % 4 ? new THREE.CylinderGeometry(.018, .018, .3, 6) : new THREE.SphereGeometry(.13, 14, 10), gold, { at: [Math.cos(a) * (i % 4 ? r : RING), Math.sin(a) * (i % 4 ? r : RING), 0], turn: [0, 0, a - Math.PI / 2], parent: armil }); }
	const sunBall = mesh(new THREE.SphereGeometry(.92, 40, 28), mat({ color: 0xffa21e, bump: 0, vary: 0, uniforms: { heat: { value: new THREE.Color() } }, head: 'uniform vec3 heat;', paint: 'glow = heat * (1. + .25 * kf(kitP * 4.));' }), { parent: armil, shadow: false }), moonBall = mesh(new THREE.SphereGeometry(.78, 40, 28), mat({ color: 0xf1efe6, rough: .8, bump: .8, scale: 2.4, vary: .1, uniforms: { heat: { value: new THREE.Color() } }, head: 'uniform vec3 heat;', paint: 'float cr = smoothstep(.55, .62, kf(kitP * 2.2 + 3.)); diffuseColor.rgb *= 1. - cr * .35; glow = heat * (1. - cr * .4);' }), { parent: armil, shadow: false });
	for (const [b, r] of [[sunBall, 1.08], [moonBall, .92]]) mesh(new THREE.TorusGeometry(r, .05, 8, 48), gold, { parent: b }); { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(new THREE.ConeGeometry(.12, i % 2 ? .5 : .34, 8), gold, { at: [Math.cos(a) * 1.34, Math.sin(a) * 1.34, 0], turn: [0, 0, a - Math.PI / 2], parent: sunBall }); } }
	const halo = (r, power) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color() }, r: { value: r } }, vertexShader: 'varying vec2 q; uniform float r; void main(){ q = position.xy; vec4 v = modelViewMatrix * vec4(0., 0., 0., 1.); v.xy += q * r; gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 q; uniform vec3 col; void main(){ float d = length(q); gl_FragColor = vec4(col * (pow(max(1. - d, 0.), 2.6)), 1.); }' }), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); return o; };
	const sunHalo = halo(9), moonHalo = halo(5);

	const sun = new THREE.DirectionalLight(0xffffff, 1), home = V(0, 40, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(3072); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun, sun.target); sun.target.position.set(0, 1, 0);
	const fill = new THREE.HemisphereLight(0xffffff, 0x806050, .5); scene.add(fill);

	/* ---------- the colours of the day: [second, sky top, sky low, light, power, soft light, soft power, under light, environment] ---------- */
	const DAY = [
		[0.0, 0x6c8fd8, 0xffc39a, 0xffb27a, 3.0, 0xc9b8e8, .8, .55, .5], [0.9, 0x55a4ea, 0xffe3b8, 0xffdcae, 3.6, 0xc4dcff, .95, .6, .65], [2.0, 0x3fa2ec, 0xcdeef5, 0xfff3dc, 3.9, 0xcfe4ff, 1.05, .65, .75], [2.9, 0x4c9be0, 0xffe2a0, 0xffd998, 3.9, 0xc9d8ff, .9, .6, .65],
		[3.45, 0xe0785a, 0xffc04e, 0xff9a40, 4.2, 0xd0a8d8, .7, .5, .5], [3.85, 0x7a3f8c, 0xff7d50, 0xff6a30, 1.5, 0xa088d8, .55, .4, .35], [4.4, 0x231d5c, 0x9a4a8c, 0x7f9cff, .35, 0x6a72d0, .4, .3, .2], [5.0, 0x101a58, 0x34449a, 0x8fb0ff, 1.5, 0x5a74d8, .5, .34, .22], [6.6, 0x111c5e, 0x3a4ca4, 0x8fb0ff, 1.5, 0x5a74d8, .5, .34, .22],
		[7.3, 0x2f3f8e, 0xc77a9c, 0x9fb0ff, .3, 0x8a80d0, .5, .35, .25], [7.65, 0x5470bc, 0xffa08a, 0xff9a6a, 1.3, 0xb09cdc, .65, .45, .38], [8.0, 0x6c8fd8, 0xffc39a, 0xffb27a, 3.0, 0xc9b8e8, .8, .55, .5]].map(k => k.map((v, i) => [1, 2, 3, 5].includes(i) ? new THREE.Color(v) : v));
	const day = (t, i, out) => { let k = 0; while (k < DAY.length - 2 && DAY[k + 1][0] <= t) k++; const u = smooth(0, 1, clamp((t - DAY[k][0]) / (DAY[k + 1][0] - DAY[k][0]))), a = DAY[k][i], b = DAY[k + 1][i]; return out ? out.lerpColors(a, b, u) : mix(a, b, u); };
	const back = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, stars: { value: 0 }, uTime: U.time, size: { value: new THREE.Vector2(film.width, film.height) } };
	const dome = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: back, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: `uniform vec3 top, low; uniform float stars, uTime; uniform vec2 size; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
		void main(){ vec2 v = gl_FragCoord.xy / size; vec3 c = mix(low, top, smoothstep(.12, .95, v.y)); float d = length((v - vec2(.5, .46)) * vec2(1., 1.5)); c += low * .28 * smoothstep(.6, 0., d);
			if (stars > 0.) { vec2 g = v * vec2(46., 82.), id = floor(g), f = fract(g) - .5; float k = h(id); vec2 o = (vec2(h(id + 7.), h(id + 13.)) - .5) * .7; float r = mix(.035, .1, pow(h(id + 3.), 5.)); c += vec3(.8, .88, 1.) * stars * step(.72, k) * smoothstep(r, r * .3, length(f - o)) * (.6 + .4 * sin(uTime * 6.283 * floor(1. + k * 3.) * .25 + k * 40.)) * smoothstep(.2, .6, v.y + .2) * 1.3; }
			gl_FragColor = vec4(c * .8, 1.); }` })); dome.frustumCulled = false; dome.renderOrder = -20; scene.add(dome);

	/* ---------- camera: far, close to the lamps at night, far again ---------- */
	const cam = keys([[0, [64, 26, 1.7]], [1.2, [60, 30, 1.7]], [2.4, [55, 29, 2.1]], [3.5, [43, 20, 3.2]], [4.6, [33, 14, 3.9]], [5.6, [32, 14, 4.1]], [6.7, [48, 21, 3.4]], [7.5, [62, 25.5, 2]], [8, [64, 26, 1.7]]]);
	const lampLevel = (l, t) => { const a = t - l.on, on = a <= 0 ? 0 : a < .1 ? .6 : a < .16 ? .15 : 1; return Math.max(l.idle, on * smooth(l.off + .12, l.off, t)); };
	const D = new THREE.Object3D(), tmp = V(), col = new THREE.Color(), sunP = V(), moonP = V();

	return {
		sound: [
			{ t: 0.55, s: 'bell', gain: 0.14, pitch: 1.9, pan: -0.2 },
			{ t: 0.75, s: 'bell', gain: 0.12, pitch: 1.9, pan: -0.2 },
			{ t: 2.9, s: 'flap', gain: 0.3, pan: 0.3 },
			{ t: 3.02, s: 'flap', gain: 0.3, pan: 0.35 },
			{ t: 3.14, s: 'flap', gain: 0.25, pan: 0.4 },
			{ t: 4.05, s: 'switch', gain: 0.2, pitch: 1.0, pan: -0.5 },
			{ t: 4.18, s: 'switch', gain: 0.2, pitch: 1.05, pan: -0.36 },
			{ t: 4.31, s: 'switch', gain: 0.2, pitch: 1.1, pan: -0.22 },
			{ t: 4.44, s: 'switch', gain: 0.2, pitch: 1.15, pan: -0.08 },
			{ t: 4.57, s: 'switch', gain: 0.2, pitch: 1.2, pan: 0.06 },
			{ t: 4.7, s: 'switch', gain: 0.2, pitch: 1.25, pan: 0.2 },
			{ t: 4.83, s: 'switch', gain: 0.2, pitch: 1.3, pan: 0.34 },
			{ t: 4.96, s: 'switch', gain: 0.2, pitch: 1.35, pan: 0.48 },
			{ t: 5.05, s: 'chime', gain: 0.4 },
			{ t: 5.3, s: 'air', gain: 0.35, dur: 2 },
			{ t: 5.5, s: 'sparkle', gain: 0.25 },
		], room: 'small',
		music: { style: 'warm', gain: .5, bpm: 90 }, ambience: [{ s: 'birds', gain: .25, from: 0, to: 3.5 }, { s: 'night', gain: .2, from: 4, to: 8 }, { s: 'city', gain: .12 }],
		loop: true, duration: T, scene, glow: 1.15, clear: 0, lamps: [{ light: sun, home, size: .55 }],
		sky: { color: 0xffffff, intensity: 1, radius: 12, map: 2048, center: V(0, 1, 0) },
		update(t) {
			const a = turnAt(t); slab.rotation.y = a; uniforms.uRot.value.set(Math.cos(a), Math.sin(a)); slab.updateMatrixWorld();
			// sun and moon
			const phi = Math.PI - (TAU * t / T + .13); sunBall.position.set(Math.cos(phi) * RING, Math.sin(phi) * RING, 0); moonBall.position.set(-Math.cos(phi) * RING, -Math.sin(phi) * RING, 0); sunBall.rotation.z = wave(t, 1) * .8; armil.updateMatrixWorld(); sunBall.getWorldPosition(sunP); moonBall.getWorldPosition(moonP);
			const isDay = sunP.y > -.6, from = isDay ? sunP : moonP; tmp.copy(from); tmp.y = Math.max(tmp.y, isDay ? 2.1 : 4.5); if (isDay) tmp.z += 4.2 * smooth(3, 10, tmp.y); else tmp.z += 6; home.copy(tmp.normalize()).multiplyScalar(40); const edgeOfDay = smooth(.0, .35, Math.abs(sunP.y + .6));
			day(t, 3, sun.color); sun.intensity = day(t, 4) * edgeOfDay; uniforms.sunDir.value.copy(tmp); uniforms.sunCol.value.set(sun.color.r, sun.color.g, sun.color.b).multiplyScalar(sun.intensity * .3);
			day(t, 5, fill.color); fill.groundColor.copy(day(t, 2, col)).multiplyScalar(.7); fill.intensity = day(t, 7); if (film.sky) { film.sky.color.copy(fill.color); film.sky.intensity = day(t, 6); } scene.environmentIntensity = day(t, 8);
			day(t, 1, back.top.value); day(t, 2, back.low.value); back.stars.value = smooth(4.1, 5, t) * smooth(7.4, 6.7, t);
			const warm = smooth(2.8, 3.7, t) + smooth(1, 0, t) + smooth(7.4, 8, t), up = smooth(-3.5, 0, sunP.y); sunBall.material.userData.u.heat.value.setRGB(7, mix(4.6, 2.2, clamp(warm)), mix(2, .35, clamp(warm))).multiplyScalar(.12 + .7 * up); moonBall.material.userData.u.heat.value.setRGB(1.5, 1.6, 1.9).multiplyScalar(smooth(-3, 1, moonP.y) * .42);
			sunHalo.position.copy(sunP); sunHalo.material.uniforms.col.value.setRGB(1, mix(.7, .42, clamp(warm)), mix(.4, .14, clamp(warm))).multiplyScalar(up * .85); moonHalo.position.copy(moonP); moonHalo.material.uniforms.col.value.setRGB(.35, .45, .8).multiplyScalar(smooth(-3, 1, moonP.y) * .5);
			// lamps
			uniforms.uOn.value = smooth(3.55, 4.75, t) * smooth(7.7, 6.95, t);
			// traffic
			const r = lane(5.32, 1.45, (t - 5) / T + .012), bob = Math.abs(wave(t, 14)) * .012; rick.g.position.set(r.x, .012 + bob, r.z); rick.g.rotation.set(0, r.dir, wave(t, 7) * .02); const len = 4 * (2 * (5.32 - 1.45) + Math.PI * 1.45 / 2), rolls = Math.round(len / (TAU * .27)); rick.wheels.forEach(w => w.rotation.x = TAU * rolls * t / T);
			crank.forEach(c => { const p = TAU * 12 * t / T + (c.s > 0 ? Math.PI : 0), foot = V(c.s * .1, .3 + Math.cos(p) * .12, .22 + Math.sin(p) * .12), hip = V(c.s * .07, .8, .13), mid = foot.clone().add(hip).multiplyScalar(.5), h = Math.sqrt(Math.max(.002, .32 ** 2 - (foot.distanceTo(hip) / 2) ** 2)), knee = mid.add(V(c.s * .04, h * .3, h)); limb(c.thigh, hip, knee); limb(c.shin, knee, foot); limb(c.foot, foot.clone().add(V(0, -.02, -.04)), foot.clone().add(V(0, -.02, .08))); c.foot.scale.y = .1; c.thigh.scale.y *= .86; c.shin.scale.y *= .9; });
			lights[rickLight].at.set(r.x + Math.sin(r.dir) * 1.3, .75, r.z + Math.cos(r.dir) * 1.3);
			const q = lane(4.55, .85, -t / T - .325), qd = q.dir + Math.PI; truck.g.position.set(q.x, .012 + Math.abs(wave(t, 18)) * .01, q.z); truck.g.rotation.set(wave(t, 9) * .008, qd, wave(t, 8) * .012); truck.wheels.forEach(w => w.rotation.x = TAU * 24 * t / T); lights[truckLight].at.set(q.x + Math.sin(qd) * 1.7, .7, q.z + Math.cos(qd) * 1.7);
			walkers.forEach(({ i, inner, g }) => { const d = inner ? 1 : -1, u = i / 16 + d * t / T / 4 + (inner ? 0 : .03), p = lane(inner ? 3.84 : 6.02, inner ? .2 : 1.5, u); g.position.set(p.x, (inner ? .06 : .1) + Math.abs(wave(t, 9, i)) * .035, p.z); g.rotation.set(0, p.dir + (d < 0 ? Math.PI : 0) + wave(t, 9, i) * .1, wave(t, 9, i) * .085); });
			lights.forEach((l, i) => { if (i >= LAMPS) return; lp[i].copy(l.at); const k = lampLevel(l, t) * (1 + .05 * wave(t, 21, i)); lc[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(k); });
			// birds, kites, sky lanterns, clouds, steam
			flock.forEach((f, i) => { const an = -TAU * 2 * t / T + f.a, rr = f.r + wave(t, 2, f.p) * .7, x = Math.cos(an) * rr, z = Math.sin(an) * rr, y = f.y + wave(t, 3, f.p) * .5, flap = wave(t, 28 + i % 5, f.p); D.position.set(x, y, z); D.rotation.set(0, -an + Math.PI, .35, 'YXZ'); D.scale.setScalar(1.15); D.updateMatrix(); birds[0].setMatrixAt(i, D.matrix); for (const s of [1, 2]) { D.rotation.set(0, -an + Math.PI, .35 + (s === 1 ? 1 : -1) * (.15 + flap * .75), 'YXZ'); D.updateMatrix(); birds[s].setMatrixAt(i, D.matrix); } }); birds.forEach(b => b.instanceMatrix.needsUpdate = true);
			kites.forEach(k => { const p = k.home.clone().add(V(wave(t, 1, k.i) * .9 + wave(t, 3, k.i * 2) * .3, wave(t, 2, k.i * 1.7) * .6, wave(t, 1, k.i * 2.3) * .7)); k.g.position.copy(p); k.g.rotation.set(-.35, -a + .3 * wave(t, 1, k.i) + (k.i % 2 ? -.35 : .35), wave(t, 3, k.i) * .28 + (k.i % 2 ? -.2 : .2), 'YXZ'); const d = p.clone().sub(k.hand), L = d.length(); k.string.position.copy(p).add(k.hand).multiplyScalar(.5); k.string.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); k.string.scale.set(.022, L, .022); });
			skyList.forEach((s, i) => { const age = t - s.t0, life = 2.2; if (age < 0 || age > life) { D.scale.setScalar(0); D.position.set(0, -50, 0); } else { const b = turnAt(s.t0), x = s.x * Math.cos(b) + s.z * Math.sin(b), z = -s.x * Math.sin(b) + s.z * Math.cos(b); D.position.set(x + s.vx * age + Math.sin(age * 2 + s.p) * .3, 5.6 + s.v * age * (1 + .1 * age), z + s.vz * age); D.rotation.set(Math.sin(age * 3 + s.p) * .12, 0, Math.cos(age * 2.6 + s.p) * .12); D.scale.setScalar(s.s * 1.7 * smooth(0, .3, age) * smooth(life, life - .7, age)); skyL.setColorAt(i, col.setScalar(1)); } D.updateMatrix(); skyL.setMatrixAt(i, D.matrix); }); skyL.instanceMatrix.needsUpdate = true;
			clouds.forEach(({ g, home: h, i }) => { g.position.set(h.x + wave(t, 1, i) * .5, h.y + wave(t, 1, i * 2 + 1) * .3, h.z); g.rotation.y = i * .7 + wave(t, 1, i) * .06; });
			chaiW = slab.localToWorld(chai.point([-.45, 1.3, 0])); steam.set(t);
		},
		camera(t) {
			const [dist, el, ty] = cam(t).toArray(), e = el * Math.PI / 180, close = smooth(60, 30, dist), target = V(wave(t, 1, .4) * .12, ty, close * 3.2), az = wave(t, 1, 0) * .05;
			return { eye: target.clone().add(V(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).multiplyScalar(dist)), target, fov: 30, aperture: mix(.4, .17, close), focus: dist - mix(4.4, 2, close) };
		},
		grade: t => { const n = smooth(3.9, 4.9, t) * smooth(7.5, 6.8, t); return { exposure: mix(.86, 1.0, n) + .3 * smooth(2.7, 3.4, t) * smooth(4.7, 3.9, t), bloom: mix(.3, .55, n), vignette: mix(.22, .5, n), saturation: 1.12, contrast: 1.07, grain: .02, lift: [.0, .004, .012], warmth: .01 }; },
		/** Tilt-shift: what lies above and below the sharp band goes soft, more towards the edges. */
		overlay(c, t, w, h) {
			const src = film.renderer.domElement, k = film.width / 1080, close = smooth(60, 30, cam(t).x), mid = mix(.52, .6, close), layer = this.layer ??= Object.assign(document.createElement('canvas'), { width: film.width, height: film.height }), x = layer.getContext('2d');
			for (const [blur, a, b] of [[2, mix(.18, .24, close), .12], [5, mix(.28, .33, close), .14]]) { x.globalCompositeOperation = 'source-over'; x.filter = `blur(${blur * k}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, film.height), s = (p, v) => g.addColorStop(clamp(p), `rgba(0,0,0,${v})`); s(mid - a - b, 1); s(mid - a, 0); s(mid + a * .8, 0); s(mid + a * .8 + b, 1); x.fillStyle = g; x.fillRect(0, 0, film.width, film.height); c.drawImage(layer, 0, 0, w, h); }
		},
	};
};
