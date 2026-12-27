import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, rng, mat, mesh, many, clamp, mix, U } from '../../src/kit.js';
import { sculpt, worn, block, box, fbm, noise } from './sculpt.js';

/* A temple the forest has taken back. Every block, root, vine and leaf is placed by rule from one seed. */

export const SUN = V(-.46, .78, -.52).normalize();
export const ground = (x, z) => (fbm(x * .35 + 3, 1, z * .35) - .5) * .5 * clamp((Math.abs(x) - 2.5) / 4, .12, 1) + clamp((Math.abs(x) - 6) / 10) * 1.2;

/** Leaves: they turn towards the sun and let it through, but still stand in real shadow. */
export const leafMat = ({ sway = .05, single, ...o } = {}) => {
	const m = mat({ color: 0xffffff, rough: .5, side: THREE.DoubleSide, bump: 0, vary: .25, scale: 2, ...o, uniforms: { uSunV: { value: V() }, uJolt: { value: 0 }, ...o.uniforms },
		vertex: `vec3 iw = (modelMatrix * ${single ? 'vec4(position, 1.)' : 'instanceMatrix * vec4(position, 1.)'}).xyz; float tip = length(position); transformed += vec3(sin(uTime * 1.7 + iw.x * .9 + iw.z), sin(uTime * 2.3 + iw.z * 1.3) * .6, cos(uTime * 1.4 + iw.x * 1.1)) * tip * ${sway.toFixed(3)} + vec3(sin(uTime * 61. + iw.x * 7.), cos(uTime * 53. + iw.z * 9.), sin(uTime * 47. + iw.y * 8.)) * tip * uJolt;`,
		head: 'uniform float uJolt;' + (o.head ?? '') });
	const src = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { src(s, r); s.uniforms.uSunW = { value: SUN }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uSunW;\nvoid main() {').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(normal * .55 + (viewMatrix * vec4(uSunW, 0.)).xyz * .8);'); };
	const key = m.customProgramCacheKey; m.customProgramCacheKey = () => 'leaf' + key(); return m;
};
/** One leaf, folded along its rib, growing along +y from the origin. */
export function leafGeo(w = .32, bend = .35, rows = 3) {
	const p = [], id = []; for (let i = 0; i <= rows; i++) { const v = i / rows, half = w * Math.sin(Math.PI * Math.min(1, v * .92 + .06)) ** .8 * (1 - .35 * v), y = Math.sin(v * bend * 2) / (bend * 2), z = -(1 - Math.cos(v * bend * 2)) / (bend * 2); p.push(-half, y, z + half * .35, 0, y, z, half, y, z + half * .35); if (i) { const a = (i - 1) * 3, b = i * 3; id.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** A fern: arching fronds with paired leaflets that shorten towards the tip. */
export function fernGeo(seed = 1, fronds = 9, len = 1) {
	const R = rng(seed), p = [], id = [], tri = (a, b, c) => { const k = p.length / 3; p.push(...a.toArray(), ...b.toArray(), ...c.toArray()); id.push(k, k + 1, k + 2); };
	for (let f = 0; f < fronds; f++) { const a = f / fronds * 6.283 + R() * .5, L = len * (.7 + .5 * R()), out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x), rise = .9 + .5 * R(), at = u => out.clone().multiplyScalar(L * u * .85).add(V(0, L * (rise * u - 1.05 * u * u), 0));
		for (let i = 1; i < 15; i++) { const u = i / 15, c = at(u), n = at(u + .05), l = L * .3 * Math.sin(Math.PI * (u * .85 + .13)) ** .8; for (const s of [-1, 1]) tri(c, n, c.clone().addScaledVector(side, s * l).addScaledVector(out, l * .4).add(V(0, -l * .22, 0))); } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
export const tube = (points, r0, r1 = r0, seg = 24, sides = 6) => { const c = new THREE.CatmullRomCurve3(points, false, 'centripetal'), g = new THREE.TubeGeometry(c, seg, 1, sides), p = g.attributes.position, m = g.attributes.normal; for (let i = 0; i <= seg; i++) { const r = mix(r0, r1, i / seg); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.setXYZ(k, p.getX(k) + m.getX(k) * (r - 1), p.getY(k) + m.getY(k) * (r - 1), p.getZ(k) + m.getZ(k) * (r - 1)); } } return g; };

export function jungle(scene, stoneMat) {
	const R = rng(21), rr = (a, b) => a + (b - a) * R(), leaves = [], jolt = [];
	const wall = stoneMat({ scale: 1.1 });
	const drums = [5, 6].map(s => { const f = (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), q = [r - .72 - .06 * Math.exp(-(((Math.abs(y) - .36) / .08) ** 2)) + .035 * Math.max(0, Math.cos(a * 14)) * (Math.abs(y) < .26 ? 1 : 0), Math.abs(y) - .5]; return Math.min(Math.max(...q), 0) + Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0)) - .02; }; return sculpt(worn(f, [.75, .5, .75], s, { chips: 4, rough: .06, depth: .92 }), [.75, .5, .75], 16); });
	const bricks = [[1, .5, .7], [.8, .5, .7], [.6, .5, .75]].map((h, i) => block(h, 11 + i, { n: 8, r: .09, chips: 4, rough: .08 }));
	const D = [[], []], B = [[], [], []], tint = () => new THREE.Color().setHSL(.1 + R() * .04, .1, .42 + R() * .16);
	const put = (x, y, z, turn = 0, size = 1, tilt = 0) => B[Math.floor(R() * 3)].push({ at: [x, y, z], turn: [tilt * rr(-1, 1), turn + rr(-.03, .03), tilt * rr(-1, 1)], size, color: tint() });

	// Pillars along the hall, the nearest ones broken.
	const pillars = [[-4.9, -3.2, 9], [4.9, -3.4, 5], [-5.3, 2.4, 4], [5.3, 2.0, 8], [-4.7, 8.6, 2], [4.4, 9.2, 3], [-5.4, -8.2, 10], [5.4, -8.2, 11]];
	for (const [x, z, n] of pillars) { put(x, .2, z, 0, [1.1, .7, 1.4]); for (let i = 0; i < n; i++) D[i % 2].push({ at: [x + rr(-.05, .05), 1.02 + i * 1.0, z + rr(-.05, .05)], turn: [rr(-.02, .02), R() * 6, rr(-.02, .02) + (i === n - 1 ? .12 : 0)], size: [1, 1.02, 1], color: tint() }); if (n > 7) put(x, 1.7 + n, z, 0, [1.25, .8, 1.5]); }
	D[0].push({ at: [3.7, .72, 6.4], turn: [1.5, .5, .2], color: tint() }, { at: [-3.9, .7, 5.4], turn: [1.45, -1.1, 0], color: tint() });

	// The great gate behind: two piers and a broken arch, bright forest beyond.
	const GZ = -9.5; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) if (R() > (i - 5) * .05 + (k > 1 ? (i - 4) * .12 : 0)) put(s * (3.75 + k * 1.75 + (i % 2) * .5), .5 + i * 1.0, GZ + rr(-.08, .08), 0, [.92, 1, 1.25], .015);
	for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, r = 3.75; if (i === 9 || i === 10) continue; B[2].push({ at: [Math.cos(a) * r, 8.9 + Math.sin(a) * r, GZ], turn: [0, 0, a + rr(-.03, .03)], size: [1.05, .86, 1.3], color: tint() }); if (R() < .7) B[0].push({ at: [Math.cos(a) * (r + 1.1), 8.9 + Math.sin(a) * (r + 1.1), GZ + .1], turn: [0, 0, a + 1.57 + rr(-.05, .05)], size: [.62, .95, 1], color: tint() }); }
	for (let i = 0; i < 4; i++) B[i % 3].push({ at: [0, .1 + i * .28, GZ + 1.8 - i * .6], size: [5, .4, 1.2], color: tint() });
	// Side walls, eaten away with height.
	for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 9; k++) if (R() > i * .12 - .05) put(s * (7.6 + rr(-.08, .08)), .5 + i, -8 + k * 1.95 + (i % 2) * .9, Math.PI / 2, 1, .02);
	for (let i = 0; i < 46; i++) { const s = R() < .5 ? -1 : 1, x = s * rr(3.6, 7), z = rr(-7, 13), k = rr(.25, .7); put(x, ground(x, z) + k * .25, z, R() * 6, k, .5); }
	bricks.forEach((g, i) => many(g, wall, B[i], scene)); drums.forEach((g, i) => many(g, wall, D[i], scene));

	// Floor: paving that has sunk and lifted, earth and moss between.
	const slabs = []; for (let i = -4; i < 4; i++) for (let j = -7; j < 14; j++) if (R() > .13 + Math.abs(i + .5) * .06) slabs.push({ at: [(i + .5) * 1.42 + rr(-.05, .05), -.06 + rr(-.05, .03), j * 1.42 + rr(-.05, .05)], turn: [rr(-.045, .045), rr(-.05, .05) + Math.PI / 2 * Math.floor(R() * 4), rr(-.045, .045)], size: [1, .8 + R() * .3, 1], color: tint() });
	many(block([.67, .12, .67], 31, { n: 9, r: .05, chips: 5, rough: .05, depth: .96 }), stoneMat({ scale: 1.3, moss: -.55 }), slabs, scene);
	const g = new THREE.PlaneGeometry(70, 70, 130, 130).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 10; p.setXYZ(i, x, ground(x, z) + .02 * noise(x * 4, 2, z * 4), z); } g.computeVertexNormals();
	const earth = mat({ color: 0xffffff, rough: .95, bump: 1.6, scale: 1.4, paint: 'float mo = smoothstep(.38, .6, kf(kitW * .8 + 4.) + (height - .5) * .5), li = kn(vec3(kitW.xz * 9., 2.)); diffuseColor.rgb *= mix(mix(vec3(.09, .06, .035), vec3(.2, .13, .06), li), mix(vec3(.05, .085, .015), vec3(.13, .19, .035), height), mo); height += li * .6;' });
	mesh(g, earth, { parent: scene }).castShadow = false;

	// Grass, ferns, broad plants.
	const blade = mergeGeometries(Array.from({ length: 7 }, (_, i) => leafGeo(.035, .3 + R() * .5, 3).scale(1, .6 + R() * .7, 1).rotateX(.15 + R() * .4).rotateY(i * .9 + R())));
	const grass = []; for (let i = 0; i < 1500; i++) { const edge = R() < .6, x = edge ? (R() < .5 ? -1 : 1) * rr(3.8, 8) : rr(-5, 5), z = rr(-8, 15); if (Math.abs(x) < 3.4 && z > -2 && z < 5) continue; grass.push({ at: [x, ground(x, z) - .02, z], turn: [0, R() * 6, 0], size: rr(.25, .6), color: new THREE.Color().setHSL(.25 + R() * .06, .55, .05 + R() * .06) }); }
	const green = leafMat({ sway: .06 }); jolt.push(green); many(blade, green, grass, scene).castShadow = false;
	const ferns = [], bush = []; for (let i = 0; i < 74; i++) { const s = R() < .5 ? -1 : 1, z = rr(-8, 13), x = s * rr(3.7, 7); ferns.push({ at: [x, ground(x, z), z], turn: [rr(-.2, .2), R() * 6, rr(-.2, .2)], size: rr(.7, 1.5), color: new THREE.Color().setHSL(.24 + R() * .05, .62, .15 + R() * .1) }); }
	for (const [x, z, k] of [[-.75, 13.0, .95], [2.15, 13.3, 1.1], [-1.9, 9.8, .8], [-2.3, 10.2, .7], [2.5, 9.6, .8], [-3.4, 11.4, 1.4], [3.6, 11.0, 1.5]]) ferns.push({ at: [x, 0, z], turn: [0, x, 0], size: k, color: new THREE.Color().setHSL(.25, .6, .16) });
	many(fernGeo(3), green, ferns, scene); const big = leafGeo(.3, .7, 5);
	for (const [x, z, k] of [[-1.25, 12.9, 1.25], [2.5, 13.2, 1.5], [-2.6, 11.2, 1.7]]) for (let j = 0; j < 8; j++) bush.push({ at: [x, 0, z], turn: [rr(.3, .8), j * .8 + R(), 0], size: k * rr(.8, 1.2), color: new THREE.Color().setHSL(.27, .6, .12) });
	for (let i = 0; i < 50; i++) { const s = R() < .5 ? -1 : 1, z = rr(-15, 9), x = s * rr(5.6, 9), k = rr(1, 2.2), h = new THREE.Color().setHSL(.26 + R() * .05, .6, .13 + R() * .08); for (let j = 0; j < 7; j++) bush.push({ at: [x, ground(x, z), z], turn: [rr(.35, 1), j * .9 + R(), 0], size: k * rr(.8, 1.2), color: h }); }

	// The strangler tree that sits on the wall: its roots feel their way down over the stones.
	const bark = mat({ color: 0xffffff, rough: .9, bump: 1.4, scale: 1.1, stretch: [1, .3, 1], paint: 'float mo = smoothstep(.5, .75, kBig + .25 * clamp((vec4(vNormal, 0.) * viewMatrix).y, 0., 1.)); diffuseColor.rgb *= mix(mix(vec3(.13, .1, .07), vec3(.3, .25, .18), height), vec3(.1, .15, .03), mo * .8); rough_ = .9;' });
	const roots = [tube([V(7.6, 6.5, -5.2), V(7.4, 10, -5.4), V(6.8, 14, -5.8), V(6.2, 20, -6)], 1.25, .7, 20, 12), tube([V(7.2, 11, -5.4), V(6.4, 15, -4.6), V(6.6, 21, -4)], .5, .3, 14, 8)];
	for (let i = 0; i < 17; i++) { let z = -5.2 + rr(-1, 1), y = 8.2, x = 6.95; const pts = [V(7.4, 9.4, -5.3)], drift = (i - 8) * .16; while (y > .15) { pts.push(V(x + rr(-.08, .1), y, z)); y -= rr(.7, 1.2); z += drift * rr(.3, 1.4) + rr(-.25, .25); x = 6.9 - (8 - y) * .03; } for (let k = 1; k < 5; k++) pts.push(V(x - k * rr(.4, .7), ground(x - k * .6, z) + .05, z += rr(-.3, .3) + drift)); roots.push(tube(pts, rr(.13, .3), .04, 42, 7)); }
	// Forest behind.
	for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, x = s * (i < 6 ? rr(2.6, 6) : rr(6, 17)), z = i < 6 ? rr(-32, -24) : rr(-30, -13), r = rr(.3, .8), k = rr(-1.5, 1.5); roots.push(tube([V(x, -.5, z), V(x + k * .2, 5, z), V(x + k, 13, z + .5), V(x + k * 1.6, 24, z)], r * 1.5, r * .6, 16, 9)); }
	mesh(mergeGeometries(roots), bark, { parent: scene });

	// Canopy: clumps of leaves with gaps, thinned where the light must reach the floor.
	const canopy = []; let tries = 0; while (canopy.length < 11500 && tries++ < 3000) { const x = rr(-15, 15), z = rr(-34, 6), y = rr(12.5, 18) + clamp(-z / 40) * 2, s = V(x, y, z).addScaledVector(SUN, -(y - 3) / SUN.y); if (fbm(x * .2, 5, z * .2) < .45) continue; const hole = Math.hypot(s.x * .8, (s.z - 1.5) * .55); if (hole < 3 && R() < .82) continue;
		const h = new THREE.Color().setHSL(.23 + R() * .06, .65, .12 + R() * .1); for (let j = 0; j < 38; j++) canopy.push({ at: [x + rr(-1.3, 1.3), y + rr(-.5, .5), z + rr(-1.3, 1.3)], turn: [rr(1.1, 2.2), R() * 6.3, rr(-.5, .5)], size: rr(.32, .74), color: h }); }
	const back = []; for (let i = 0; i < 2600; i++) { const s = R() < .5 ? -1 : 1, z = rr(-32, -12), x = s * rr(1.2 + (z + 32) * .12, 15), y = 11 * R() ** 1.4; back.push({ at: [x, y, z], turn: [rr(.6, 2.2), R() * 6.3, rr(-.5, .5)], size: rr(.5, 1.3), color: new THREE.Color().setHSL(.22 + R() * .07, .6, .14 + R() * .12) }); }

	// Hanging vines, and ivy that climbs each pillar in its own spiral.
	const cords = [], ivy = [], hang = (a, b, sag, n = 1) => { const m = a.clone().lerp(b, .5).add(V(rr(-.3, .3), -sag, 0)), pts = [a, a.clone().lerp(m, .55).add(V(0, -sag * .2, 0)), m, b.clone().lerp(m, .55).add(V(0, -sag * .2, 0)), b]; cords.push(tube(pts, rr(.03, .06), .03, 26, 5)); const c = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < c.getLength() * 5 * n; i++) { const q = c.getPoint(R()); ivy.push({ at: q.toArray(), turn: [rr(2, 3.6), R() * 6.3, 0], size: rr(.18, .4), color: new THREE.Color().setHSL(.24 + R() * .06, .6, .14 + R() * .12) }); } };
	for (let i = 0; i < 34; i++) { const s = R() < .5 ? -1 : 1, x = s * rr(2.6, 7.5), z = rr(-9, 8), top = 15, low = rr(5.5, 10.5); hang(V(x, top, z), V(x + rr(-.5, .5), low, z + rr(-.4, .4)), 0, .8); }
	hang(V(-4.9, 9.3, -3.2), V(-3.4, 12, -9), 2.2); hang(V(-5.4, 11.2, -8), V(2, 12.4, -9.2), 1.1); hang(V(5.3, 8.6, 2), V(6.8, 9.4, -5), 1.6); hang(V(-2.5, 11.9, -9), V(3.3, 10.6, -9), 2.0); hang(V(-5, 9.6, -3.2), V(-7, 7, 5), 2);
	for (const [x, z, n] of pillars) for (let v = 0; v < 3; v++) { let a = R() * 6.3, y = 0; const pts = [], w = rr(-.5, .5), H = (n + .8) * rr(.6, 1); while (y < H) { pts.push(V(x + Math.cos(a) * .82, y, z + Math.sin(a) * .82)); for (let q = 0; q < 4; q++) { const b = a + rr(-.45, .45); ivy.push({ at: [x + Math.cos(b) * .84, y + rr(-.2, .3), z + Math.sin(b) * .84], turn: [2.4 + rr(-.4, .4), Math.PI / 2 - b, rr(-.6, .6)], size: rr(.2, .42), color: new THREE.Color().setHSL(.25 + R() * .06, .6, .11 + R() * .11) }); } y += .3; a += w * .4 + rr(-.22, .22); } if (pts.length > 3) cords.push(tube(pts, .05, .02, pts.length * 2, 5)); }
	for (let i = 0; i < 900; i++) { const s = R() < .5 ? -1 : 1, a = R() * Math.PI, on = R() < .5; const x = on ? Math.cos(a) * 4.9 : s * rr(3.2, 7), y = on ? 8.9 + Math.sin(a) * 4.9 : 9 - 6 * R() ** 2; ivy.push({ at: [x, y + rr(-.4, .2), GZ + .95], turn: [2.7 + rr(-.5, .4), rr(-.6, .6), rr(-.5, .5)], size: rr(.25, .5), color: new THREE.Color().setHSL(.25 + R() * .06, .6, .11 + R() * .1) }); }
	mesh(mergeGeometries(cords), bark, { parent: scene });
	const slack = leafMat({ sway: .09 }), leaf = leafGeo(.34, .35, 3); jolt.push(slack); many(leaf, slack, canopy, scene).castShadow = false; many(leaf, slack, back, scene); many(leaf, slack, ivy, scene); many(big, slack, bush, scene);
	return { bark, leaf: slack, green, setJolt: v => jolt.forEach(m => m.userData.u.uJolt.value = v) };
}
