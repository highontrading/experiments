// Two wind-up tin robots fight in a world of wooden blocks: a run, a leap, a frozen kick, and real physics for the crash.
import * as THREE from 'three';
import RAPIER from 'rapier';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, keys, spring, mat, mesh, many, picture, studio, puffs, wetFloor, sunLight, drift, shake, smooth, clamp, mix, easeIn, easeOut, U, NOISE } from 'vibe3d';

/* Two wind-up tin robots duel on a toy-shop floor at dusk: charge, flying kick, a dead stop, then the shock wave.
   `t` is film time; `s` is story time, 0 at the kick. The story runs slow, stops and hurries while the film clock goes on. */

const HIT = 66 / 24, FREEZE = 70 / 24, CUT1 = 36 / 24, CUT2 = 130 / 24, END = 214 / 24;      // film seconds
const G = 20, FEET = 1.3;                                                                    // gravity; a robot's middle stands this high
const TOWER = 9, P = V(-.05, 1.85, 0);                                                       // the tower the loser flies through; the point of contact

/* ---------- the clock ---------- */
const RATE = [[0, 1], [2.1, 1], [2.38, .34], [HIT - .001, .34], [HIT, 0], [FREEZE, 0], [FREEZE + .001, .13], [3.2, .16], [3.46, 1], [3.66, 1], [3.8, .3], [4.2, .34], [4.55, 1], [99, 1]];
const CLOCK = (() => {
	const step = 1 / 1920, out = new Float64Array(Math.ceil(END / step) + 200); let i = 0;
	for (let n = 1; n < out.length; n++) { const t = (n - .5) * step; while (RATE[i + 1][0] <= t) i++; const [a, b] = [RATE[i], RATE[i + 1]]; out[n] = out[n - 1] + mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])) * step; }
	const zero = out[Math.round(HIT / step)] - .010;                                           // the sparks are already out when everything stops
	return t => { const x = clamp(t / step, 0, out.length - 2), k = Math.floor(x); return mix(out[k], out[k + 1], x - k) - zero; };
})();

/* ---------- surfaces ---------- */
const EDGE = '\nvarying vec3 kitN; varying float kitId;\n', KEEP = 'kitN = objectNormal; kitId = 0.;\n#ifdef USE_INSTANCING\n kitId = float(gl_InstanceID); kitP = position + kitId * 1.37;\n#endif\n';
/** `mat`, with a metalness the paint hook can change (`metal_`), so bare tin can show through chipped paint. */
function wear({ paint = '', head = '', vertex = '', ...o }) {
	const m = mat({ ...o, head: EDGE + head, vertex: KEEP + vertex, paint: 'float metal_ = metalness; vec3 an = abs(normalize(kitN));' + paint }), base = m.onBeforeCompile;
	m.onBeforeCompile = (s, r) => { base(s, r); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal_;'); };
	return m;
}
/** Painted tin: worn to bare metal at the edges, scratched, grimy. round: the shape is turned about y. */
const tin = (color, { round = false, chips = 1, ...o } = {}) => wear({
	color, rough: .3, vary: .1, roughVary: .18, bump: .12, scale: 2.4, clearcoat: .7, clearcoatRoughness: .16, ...o,
	paint: `
		float m_ = ${round ? 'max(an.y, length(an.xz))' : 'max(an.x, max(an.y, an.z))'}; ${round ? 'm_ = 1. - .35 * smoothstep(.12, .5, an.y) * smoothstep(.99, .8, an.y);' : ''}
		float edge = smoothstep(.015, .3, 1. - m_), n1 = kf(kitP * 7.3 + 3.), n2 = kn(kitP * 31.);
		float chip = smoothstep(.66, .69, n1 + edge * .26 * ${chips.toFixed(2)} + (n2 - .5) * .12 - ${(.06 - .035 * chips).toFixed(3)});
		vec3 sp = vec3(kitP.x * 3. + kitP.y * 2., (kitP.y - kitP.x * .6 + kitP.z * .5) * 46., kitP.z * 3.); float sc = smoothstep(.83, .88, kn(sp)) * smoothstep(.45, .62, kn(kitP * 3.1 + 9.));
		float bare = max(chip, sc * .85), rim = smoothstep(.59, .68, n1 + edge * .26 + (n2 - .5) * .12) * (1. - chip);
		diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.55, .42, .34), rim * .55);
		diffuseColor.rgb *= mix(.78, 1.06, smoothstep(.25, .6, kf(kitP * 1.7 + 20.)));
		diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.42, .4, .38), vec3(.3, .17, .1), smoothstep(.5, .75, n2)), bare); metal_ = mix(metal_, .85, bare); rough_ = mix(rough_, .42, bare); height = mix(height, -1.2, chip);` + (o.paint ?? '') });

/* ---------- a robot: looks along +x, middle at the origin, feet at -1.3 ---------- */
function robot(scene, look) {
	const { paint, accent, boxy, eye } = look, M = { paint: tin(paint, { round: !boxy }), box: tin(paint), accent: tin(accent), accentR: tin(accent, { round: true }), chrome: wear({ color: 0xc9c5bd, rough: .24, metal: 1, vary: .12, roughVary: .25, bump: .08, scale: 5 }), dark: wear({ color: 0x1b1a1c, rough: .55, metal: .3, vary: .2, bump: .2 }), brass: wear({ color: 0xd49a3a, rough: .27, metal: 1, vary: .2, roughVary: .25, bump: .12, scale: 4 }) };
	const power = { value: 1 }, glow = (c, k) => mat({ color: 0x050505, rough: .1, bump: 0, vary: 0, uniforms: { power, tint: { value: new THREE.Color(c).multiplyScalar(k) } }, head: 'uniform float power; uniform vec3 tint;', paint: 'float rr = length(kitP.yz) * 7.5; glow = tint * power * (.35 + .9 * smoothstep(1., .1, rr));' });
	const g = new THREE.Group(), body = new THREE.Group(); g.add(body); scene.add(g);
	const box = (x, y, z, r, m, at, parent = body, o = {}) => mesh(new RoundedBoxGeometry(x, y, z, 4, r), m, { at, parent, ...o });
	const cyl = (r0, r1, h, m, at, parent = body, turn = [0, 0, 0], seg = 28) => mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m, { at, parent, turn });
	const lathe = (pts, m, at, parent = body, o = {}) => mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(pts.length * 5), 40), m, { at, parent, ...o });
	const X = [0, 0, -Math.PI / 2], Z = [Math.PI / 2, 0, 0];
	const bellows = (r, len, m, parent, n = 5) => { const p = [[r * .6, 0]]; for (let i = 0; i < n; i++) p.push([r * .8, -len * (i + .1) / n], [r, -len * (i + .5) / n], [r * .8, -len * (i + .9) / n]); p.push([r * .6, -len]); return lathe(p.reverse(), m, [0, 0, 0], parent); };

	/* body */
	const front = boxy ? .37 : .46;
	if (boxy) { box(.72, 1.0, 1.06, .09, M.box, [0, .12, 0]); box(.76, .09, 1.1, .035, M.accent, [0, -.3, 0]); box(.6, .1, .8, .04, M.accent, [0, .64, 0]); }
	else { lathe([[.02, -.52], [.4, -.5], [.47, -.38], [.51, 0], [.5, .3], [.42, .5], [.24, .58], [.02, .6]], M.paint, [0, .08, 0], body, { size: [.96, 1, 1.12] }); for (const y of [-.27, .42]) mesh(new THREE.TorusGeometry(y > 0 ? .455 : .495, .032, 10, 48).rotateX(Math.PI / 2), M.accentR, { at: [0, y, 0], size: [.97, 1, 1.12], parent: body }); }
	cyl(.3, .34, .2, M.dark, [0, -.46, 0]); box(.5, .14, .78, .05, M.chrome, [0, -.5, 0]);
	// chest: a dial, a row of buttons, a speaker grille
	const chest = new THREE.Group(); chest.position.set(front - .005, .16, 0); body.add(chest);
	const dial = picture(256, 256, (c, w) => { c.fillStyle = '#efe3c4'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = '#2a2320'; for (let i = 0; i <= 20; i++) { const a = -2.4 + i * .24; c.lineWidth = i % 5 ? 4 : 9; c.beginPath(); c.moveTo(Math.sin(a) * 104, -Math.cos(a) * 104); c.lineTo(Math.sin(a) * (i % 5 ? 88 : 74), -Math.cos(a) * (i % 5 ? 88 : 74)); c.stroke(); } c.strokeStyle = '#c8321e'; c.lineWidth = 18; c.beginPath(); c.arc(0, 0, 96, .0, .85); c.stroke(); });
	box(.03, .6, .74, .012, M.dark, [0, .0, 0], chest); box(.035, .56, .7, .014, boxy ? M.accent : M.box, [.008, .0, 0], chest);
	mesh(new THREE.CircleGeometry(.15, 36).rotateY(Math.PI / 2), wear({ color: 0xffffff, map: dial, rough: .35, vary: .15, clearcoat: 1, clearcoatRoughness: .05, bump: 0 }), { at: [.035, .08, .15], parent: chest });
	mesh(new THREE.TorusGeometry(.155, .022, 10, 36).rotateY(Math.PI / 2), M.chrome, { at: [.034, .08, .15], parent: chest });
	const needle = new THREE.Group(); needle.position.set(.045, .08, .15); chest.add(needle); box(.012, .13, .018, .004, tin(0xb02015), [0, .05, 0], needle); cyl(.02, .02, .02, M.chrome, [0, 0, 0], needle, X, 12);
	for (let i = 0; i < 5; i++) box(.03, .022, .24, .008, M.chrome, [.036, .17 - i * .048, -.17], chest);
	[0xc42a1c, 0xe8d9b0, 0x2b6f9e, 0xe08a1c].forEach((c, i) => { cyl(.05, .05, .02, M.chrome, [.032, -.18, -.24 + i * .16], chest, X, 20); mesh(new THREE.SphereGeometry(.038, 16, 10), tin(c, { round: true, chips: .3 }), { at: [.045, -.18, -.24 + i * .16], size: [.7, 1, 1], parent: chest }); });
	const rivets = []; if (boxy) for (const z of [-1, 1]) for (const x of [-1, 1]) for (let i = 0; i < 6; i++) rivets.push({ at: [x * .26, -.17 + i * .14, z * .532], size: [1, 1, .55] }); if (boxy) for (const z of [-1, 1]) for (let i = 0; i < 6; i++) rivets.push({ at: [.362, -.17 + i * .14, z * .44], size: [.55, 1, 1] }, { at: [-.362, -.17 + i * .14, z * .44], size: [.55, 1, 1] });
	if (!boxy) for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; rivets.push({ at: [Math.cos(a) * .485, -.36, Math.sin(a) * .565] }); }
	many(new THREE.SphereGeometry(.022, 10, 8), M.chrome, rivets, body);

	/* head */
	cyl(.17, .15, .16, M.chrome, [0, .68, 0]); const head = new THREE.Group(); head.position.set(0, .74, 0); body.add(head); let face = .28;
	if (boxy) { box(.56, .5, .74, .075, M.box, [0, .27, 0], head); box(.4, .05, .56, .02, M.accent, [0, .535, 0], head); const sp = Array.from({ length: 70 }, (_, i) => V(Math.cos(i * .7) * .035, .55 + i * .0032, Math.sin(i * .7) * .035)); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 160, .009, 6), M.chrome, { parent: head }); mesh(new THREE.SphereGeometry(.07, 20, 14), tin(0xc42a1c, { round: true, chips: .5 }), { at: [0, .82, 0], parent: head }); }
	else { face = .3; lathe([[.02, 0], [.3, .01], [.335, .06], [.335, .3], [.29, .46], [.17, .57], [.02, .61]], M.paint, [0, 0, 0], head, { size: [.96, 1, 1.12] }); mesh(new THREE.TorusGeometry(.335, .024, 10, 44).rotateX(Math.PI / 2), M.accentR, { at: [0, .06, 0], size: [.97, 1, 1.13], parent: head }); box(.5, .16, .05, .02, M.accent, [-.03, .58, 0], head); }
	for (const z of [-1, 1]) { cyl(.11, .11, .06, M.accentR, [0, .27, z * (boxy ? .39 : .39)], head, Z, 24); cyl(.06, .045, .1, M.chrome, [0, .27, z * (boxy ? .45 : .46)], head, Z, 16);
		cyl(.145, .135, .1, M.chrome, [face, .3, z * .165], head, X, 32); mesh(new THREE.SphereGeometry(.112, 24, 16), glow(eye, 7), { at: [face + .035, .3, z * .165], size: [.45, 1, 1], parent: head, shadow: false }); }
	const brows = [-1, 1].map(z => { const b = new THREE.Group(); b.position.set(face + .045, .415, z * .165); head.add(b); box(.13, .075, .29, .025, M.box, [0, 0, 0], b); return b; });
	box(.04, .12, .36, .015, M.dark, [face - .0, .09, 0], head); for (let i = 0; i < 7; i++) box(.05, .1, .018, .006, M.chrome, [face + .005, .09, -.144 + i * .048], head);

	/* arms and legs: each joint is a group whose limb hangs down -y */
	const joint = (parent, at) => { const j = new THREE.Group(); j.position.set(...at); parent.add(j); return j; };
	const arm = z => { const sh = joint(body, [0, .42, z * (boxy ? .64 : .66)]); mesh(new THREE.SphereGeometry(.185, 24, 18), M.accentR, { parent: sh, size: [1, 1, .85] }); bellows(.125, .4, M.dark, sh); const el = joint(sh, [0, -.42, 0]); mesh(new THREE.SphereGeometry(.115, 18, 14), M.chrome, { parent: el });
		lathe([[.02, -.44], [.2, -.43], [.215, -.38], [.15, -.12], [.11, -.03], [.02, -.02]], M.paint, [0, 0, 0], el); mesh(new THREE.TorusGeometry(.205, .026, 10, 30).rotateX(Math.PI / 2), M.accentR, { at: [0, -.4, 0], parent: el });
		cyl(.13, .13, .08, M.chrome, [0, -.47, 0], el); for (const k of [-1, 1]) mesh(new THREE.TorusGeometry(.15, .058, 12, 22, 2.3), M.chrome, { at: [0, -.64, k * .02], turn: [0, Math.PI / 2, k > 0 ? 1.45 - Math.PI * 0 : 1.45 + 1.0], parent: el, size: [1, 1, 1.5] }).visible = false;
		// a clenched tin mitt: palm, three fingers, thumb
		box(.26, .26, .3, .08, M.accent, [0, -.63, 0], el); for (let i = -1; i <= 1; i++) box(.12, .2, .088, .036, M.accent, [.13, -.67, i * .094], el); box(.17, .085, .1, .036, M.accent, [.12, -.53, -z * .1], el); return [sh, el]; };
	const leg = z => { const hip = joint(body, [0, -.42, z * .27]); mesh(new THREE.SphereGeometry(.155, 20, 14), M.chrome, { parent: hip }); bellows(.135, .28, M.dark, hip, 4); const knee = joint(hip, [0, -.3, 0]); mesh(new THREE.SphereGeometry(.13, 20, 14), M.accentR, { parent: knee });
		box(.27, .3, .3, .06, M.box, [0, -.17, 0], knee); const ankle = joint(knee, [0, -.34, 0]); box(.68, .22, .42, .085, M.accent, [.11, -.1, 0], ankle); box(.72, .07, .45, .025, M.dark, [.11, -.205, 0], ankle); box(.2, .13, .435, .05, M.chrome, [.36, -.11, 0], ankle); return [hip, knee, ankle]; };
	const [shL, elL] = arm(-1), [shR, elR] = arm(1), [hipL, kneeL, anL] = leg(-1), [hipR, kneeR, anR] = leg(1);

	/* the key */
	const key = new THREE.Group(); key.position.set(boxy ? -.36 : -.47, .16, 0); body.add(key); cyl(.13, .13, .05, M.chrome, [-.0, 0, 0], key, X); cyl(.05, .05, .42, M.brass, [-.2, 0, 0], key, X, 18); cyl(.085, .085, .12, M.brass, [-.38, 0, 0], key, X, 20);
	for (const k of [-1, 1]) mesh(new THREE.TorusGeometry(.2, .068, 14, 36).rotateY(Math.PI / 2), M.brass, { at: [-.42, 0, k * .27], size: [.75, .82, 1.1], parent: key });

	return { g, body, head, key, needle, power, brows,
		/** p: at (Vector3 of the middle), yaw, tilt (forward), roll, and joint angles; forward is positive. ground: put the lower foot on the floor. */
		pose(p) {
			const { yaw = 0, tilt = 0, roll = 0, hips = [0, 0], knees = [0, 0], ankles, sh = [0, 0], out = [.12, .12], el = [.3, .3], look = [0, 0, 0], brow = .3, key: k = 0 } = p;
			g.quaternion.setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, 0, -tilt, 'ZXY')));
			hipL.rotation.z = hips[0]; hipR.rotation.z = hips[1]; kneeL.rotation.z = -knees[0]; kneeR.rotation.z = -knees[1];
			const an = ankles ?? [0, 1].map(i => tilt - hips[i] + knees[i]); anL.rotation.z = an[0]; anR.rotation.z = an[1];
			shL.rotation.set(out[0], 0, sh[0], 'XYZ'); shR.rotation.set(-out[1], 0, sh[1], 'XYZ'); elL.rotation.z = el[0]; elR.rotation.z = el[1];
			head.rotation.set(look[2] ?? 0, look[0], -look[1]); key.rotation.x = k; brows[0].rotation.x = brow; brows[1].rotation.x = -brow;
			let y = p.at.y; if (p.ground) { let low = 9; for (const i of [0, 1]) { const a = hips[i] - tilt, b = a - knees[i], c = b + an[i], yh = -.42 * Math.cos(tilt) - .3 * Math.cos(a) - .34 * Math.cos(b); for (const x of [-.25, .47]) low = Math.min(low, yh - .24 * Math.cos(c) + x * Math.sin(c)); } y = -low + (p.hop ?? 0); }
			g.position.set(p.at.x, y, p.at.z); return y;
		} };
}

/** The stamping run of a wind-up toy. ph = steps taken. */
function run(ph, k = 1) {
	const a = ph * Math.PI, sw = Math.sin(a), lift = i => Math.max(0, Math.cos(a) * (i ? 1 : -1));
	return { hips: [-sw * .72 * k + lift(0) * .35, sw * .72 * k + lift(1) * .35], knees: [.15 + lift(0) * 1.15 * k, .15 + lift(1) * 1.15 * k], sh: [sw * .95 * k, -sw * .95 * k], el: [1.25, 1.25], tilt: .24 * k, roll: Math.cos(a) * .07 * k, hop: Math.abs(Math.cos(a)) ** 1.5 * .13 * k };
}

/* ---------- blocks ---------- */
const COLORS = [0xc8321f, 0x2367a8, 0xe2a11a, 0x3f8f4a, 0xd98a52, 0xe06a2a, 0xd7b98a, 0x3a9aa0, 0xd06a86];
const KINDS = {
	cube: { size: [.8, .8, .8] }, small: { size: [.5, .5, .5] }, brick: { size: [1.6, .8, .8] }, plank: { size: [2.4, .28, .8] }, slab: { size: [2.6, .24, 1.7] },
	column: { size: [.6, 1.2, .6], round: true }, arch: { size: [1.6, .8, .8], arch: true }, roof: { size: [1.6, .8, .8], roof: true },
};
function layBlocks() {
	const R = rng(21), out = [], col = () => COLORS[Math.floor(R() * COLORS.length)];
	const put = (kind, x, y, z, turn = 0, tag = '') => out.push({ kind, at: [x, y + KINDS[kind].size[1] / 2, z], turn: turn + (R() - .5) * .07, color: kind === 'plank' || kind === 'slab' ? (R() < .65 ? 0xd2ac74 : col()) : col(), tag });
	// floors from below: C columns + slab, B cubes, K bricks, A arches, S small cubes, T top
	const tower = (x, z, plan, tag = '', deep = 2) => { let y = 0; for (const f of plan) {
		if (f === 'C') { for (const a of [-.95, .95]) for (const b of [-.5, .5]) put('column', x + a, y, z + b, 0, tag); y += 1.2; put('slab', x, y, z, 0, tag); y += .24; }
		if (f === 'B') { for (const a of [-.82, 0, .82]) for (let d = 0; d < deep; d++) put('cube', x + a, y, z + (d - (deep - 1) / 2) * .83, 0, tag); y += .8; }
		if (f === 'K') { for (let d = 0; d < deep; d++) for (const a of [-.42, .82]) put(a < 0 ? 'brick' : 'cube', x + (d % 2 ? -a : a), y, z + (d - (deep - 1) / 2) * .83, 0, tag); y += .8; }
		if (f === 'P') { for (let d = 0; d < deep; d++) put('plank', x, y, z + (d - (deep - 1) / 2) * .83, 0, tag); y += .28; }
		if (f === 'A') { for (let d = 0; d < deep; d++) put('arch', x, y, z + (d - (deep - 1) / 2) * .83, 0, tag); y += .8; }
		if (f === 'D') { for (const a of [-.55, .55]) put('cube', x + a, y, z, 0, tag); y += .8; }
		if (f === 'E') { put('cube', x, y, z, .3, tag); y += .8; }
		if (f === 'R') { for (let d = 0; d < deep; d++) put('roof', x, y, z + (d - (deep - 1) / 2) * .83, 0, tag); y += .8; }
		if (f === 'T') { put('column', x, y, z, 0, tag); y += 1.2; put('small', x, y, z, .5, tag); y += .5; }
	} };
	tower(TOWER, 0, 'KCBPKCDAR', 'main');                                                        // the one that comes down
	tower(-4.4, -4.6, 'CKPBAT'); tower(2.6, -4.3, 'BCKPDT'); tower(-1.0, -7.4, 'KCBPBCAR');       // round the ring, near enough for the shock wave
	tower(5.6, -7.8, 'CBPKCBR'); tower(-8.6, -7.2, 'BPCKPBCT'); tower(12.6, -5.8, 'KCBPDE'); tower(-13.4, -4.8, 'CBPKCR'); tower(16.8, -2.6, 'BCKAR'); tower(-18.5, -2.5, 'KCBPBR'); tower(-14.8, -10.4, 'BCKPDT'); tower(-19.8, -8.5, 'CKPBCT');
	for (const [x, z, n] of [[-2.6, -2.2, 3], [1.9, -2.0, 3], [-4.9, 1.7, 2], [3.3, 1.5, 2], [.3, -2.7, 4], [-3.3, -1.0, 2], [4.6, -1.9, 2], [6.0, 1.9, 1], [-5.9, -1.8, 3]]) { let y = 0; for (let i = 0; i < n; i++) { const k = R() < .55 ? 'cube' : R() < .5 ? 'small' : 'brick'; put(k, x + (R() - .5) * .12, y, z, R() * 3); y += KINDS[k].size[1]; } if (R() < .8) put('small', x + .75, 0, z + .5, R() * 3); }
	return out;
}

/* ---------- physics, worked out once: from the kick on, 120 pictures a second ---------- */
async function physics(blocks, teal0) {
	await RAPIER.init(); const HZ = 240, KEEPHZ = 120, LEN = 5.4, w = new RAPIER.World({ x: 0, y: -G, z: 0 }); w.timestep = 1 / HZ; w.numSolverIterations = 8;
	const fixed = w.createRigidBody(RAPIER.RigidBodyDesc.fixed()); w.createCollider(RAPIER.ColliderDesc.cuboid(60, 1, 60).setTranslation(0, -1, 0).setFriction(.75).setRestitution(.12), fixed);
	w.createCollider(RAPIER.ColliderDesc.cuboid(60, 10, .5).setTranslation(0, 10, -15.4), fixed);
	// Nothing may come to rest where the winner stands and falls.
	for (const [x, z, r] of [[-1.9, -.4, .95], [-1.0, .3, .95], [0, .9, .95], [.2, 2.4, .8], [.5, 4.2, .9]]) w.createCollider(RAPIER.ColliderDesc.cylinder(20, r).setTranslation(x, 20, z).setFriction(.1), fixed);
	const bodies = blocks.map(b => {
		const h = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.turn, 0)), k = KINDS[b.kind], [x, y, z] = k.size.map(v => v / 2 - .004);
		const o = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...b.at).setRotation(h).setSleeping(true).setAngularDamping(.25)), add = d => w.createCollider(d.setDensity(1).setFriction(.62).setRestitution(.18), o);
		if (k.round) add(RAPIER.ColliderDesc.cylinder(y, x)); else if (k.roof) add(RAPIER.ColliderDesc.convexHull(new Float32Array([-x, -y, -z, x, -y, -z, -x, -y, z, x, -y, z, 0, y, -z, 0, y, z])));
		else if (k.arch) { add(RAPIER.ColliderDesc.cuboid(.14, y, z).setTranslation(-x + .14, 0, 0)); add(RAPIER.ColliderDesc.cuboid(.14, y, z).setTranslation(x - .14, 0, 0)); add(RAPIER.ColliderDesc.cuboid(x, .12, z).setTranslation(0, y - .12, 0)); }
		else add(RAPIER.ColliderDesc.cuboid(x, y, z)); return o;
	});
	const foe = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(teal0.p.x, teal0.p.y, teal0.p.z).setRotation(teal0.q).setLinvel(16.5, 4.6, -.25).setAngvel({ x: .5, y: .4, z: -3.2 }).setCcdEnabled(true).setAngularDamping(.5));
	const part = d => w.createCollider(d.setDensity(5).setFriction(.5).setRestitution(.2), foe); part(RAPIER.ColliderDesc.roundCuboid(.38, .45, .5, .06).setTranslation(0, .12, 0)); part(RAPIER.ColliderDesc.roundCuboid(.24, .22, .28, .06).setTranslation(0, 1.0, 0)); part(RAPIER.ColliderDesc.cuboid(.3, .3, .42).setTranslation(0, -.85, 0));
	const all = [...bodies, foe], n = Math.round(LEN * KEEPHZ), data = new Float32Array((n + 1) * all.length * 7), hits = [], struck = new Set();
	for (let f = 0; f <= n; f++) {
		all.forEach((b, i) => { const p = b.translation(), q = b.rotation(); data.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (f * all.length + i) * 7); });
		for (let k = 0; k < HZ / KEEPHZ; k++) {
			const s = f / KEEPHZ + k / HZ;
			bodies.forEach((b, i) => { if (struck.has(i) || blocks[i].tag === 'main') return; const p = b.translation(), dx = p.x - P.x, dz = p.z - P.z, dy = p.y - .6, d = Math.hypot(dx, dz); if (d > 7.6 || s < d / 30) return; struck.add(i);
				const r = rng(i + 90), v = 15 / (1 + (d / 3.1) ** 2) * (.75 + .5 * r()), m = b.mass(), l = Math.hypot(dx, dy * .6, dz) || 1; b.applyImpulse({ x: dx / l * v * m, y: (Math.max(0, dy * .6 / l) * v + v * (.38 + .35 * r())) * m, z: dz / l * v * m * (dz > 0 ? .55 : 1) }, true); b.applyTorqueImpulse({ x: (r() - .5) * v * m * .35, y: (r() - .5) * v * m * .25, z: (r() - .5) * v * m * .35 }, true); });
			w.step();
		}
	}
	const N = all.length, qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
	return { end: LEN, at(i, s, p, q) { const x = clamp(s * KEEPHZ, 0, n - .001), f = Math.floor(x), u = x - f, a = (f * N + i) * 7, b = a + N * 7; p.set(mix(data[a], data[b], u), mix(data[a + 1], data[b + 1], u), mix(data[a + 2], data[b + 2], u)); qa.fromArray(data, a + 3); qb.fromArray(data, b + 3); q.copy(qa).slerp(qb, u); }, foe: N - 1 };
}

export default async film => {
	const scene = new THREE.Scene(), HAZE = 0x4a2f3c; scene.fog = new THREE.FogExp2(HAZE, .017);
	studio(film, scene, [{ at: [-8, 5, -14], size: [9, 13], color: 0xff9a4a, power: 7 }, { at: [6, 5, -14], size: [9, 13], color: 0xff7e4a, power: 5 }, { at: [0, 12, 6], size: [16, 8], color: 0x6f8fd8, power: .9 }, { at: [12, 4, 8], size: [5, 9], color: 0x7aa0ff, power: .8 }, { at: [-13, 3, 6], size: [3, 8], color: 0xffc58a, power: .8 }], 0x140e14);

	/* ---- the room: a wall of tall shop windows with the sun going down behind ---- */
	const WALL = -16, PITCH = 11, HALF = 4.3, SILL = 1.3, TOP = 13.2, SUN = V(-.34, .43, -1), rows = 4, colsN = 4, bar = .13;
	const back = picture(2048, 768, (c, w, h) => { const r = rng(8), g = c.createLinearGradient(0, 0, 0, h); [[0, '#3b4a86'], [.3, '#8a5c8e'], [.55, '#e87f5a'], [.74, '#ffb65a'], [1, '#ffd78a']].forEach(s => g.addColorStop(...s)); c.fillStyle = g; c.fillRect(0, 0, w, h);
		for (let i = 0; i < 26; i++) { const y = 90 + r() * 330, x = r() * w, l = 120 + r() * 380; const e = c.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, `rgba(255,${150 + r() * 70},${110 + r() * 60},.5)`); e.addColorStop(1, 'rgba(255,150,110,0)'); c.save(); c.translate(x, y); c.scale(l, 10 + r() * 22); c.fillStyle = e; c.fillRect(-1, -1, 2, 2); c.restore(); }
		for (const [base, tone, n] of [[560, '#b8604f', 26], [640, '#5e3140', 22]]) for (let i = 0; i < n; i++) { const x = i * w / n + r() * 20, bw = 60 + r() * 60, bh = 60 + r() * 170; c.fillStyle = tone; c.fillRect(x, base - bh, bw, h); if (r() < .4) { c.beginPath(); c.moveTo(x - 6, base - bh); c.lineTo(x + bw / 2, base - bh - 50); c.lineTo(x + bw + 6, base - bh); c.fill(); } if (n === 22) for (let k = 0; k < 9; k++) if (r() < .5) { c.fillStyle = '#ffd27a'; c.fillRect(x + 8 + (k % 3) * 20, base - bh + 16 + Math.floor(k / 3) * 30, 9, 14); } } });
	const outside = new THREE.Mesh(new THREE.PlaneGeometry(120, 45), new THREE.MeshBasicMaterial({ map: back, fog: false })); outside.material.color.setRGB(1.75, 1.5, 1.4); outside.position.set(0, 12, -42); scene.add(outside);
	const wallM = wear({ color: 0x2c4a4c, rough: .8, vary: .3, bump: .4, scale: .8 }), frameM = wear({ color: 0x5a3a26, rough: .55, vary: .3, bump: .4, stretch: [1, 1, 1] }), boxes = [], bars = [];
	for (let i = -3; i <= 3; i++) { const x = i * PITCH; boxes.push({ at: [x + PITCH / 2, 8, WALL], size: [PITCH - HALF * 2, 18, .7] }, { at: [x, SILL / 2, WALL], size: [HALF * 2, SILL, .7] }, { at: [x, TOP + 3, WALL], size: [HALF * 2, 6, .7] });
		for (let k = 0; k <= colsN; k++) bars.push({ at: [x - HALF + k * HALF * 2 / colsN, (SILL + TOP) / 2, WALL + .1], size: [k % colsN ? bar : bar * 2.4, TOP - SILL, .3] }); for (let k = 0; k <= rows; k++) bars.push({ at: [x, SILL + k * (TOP - SILL) / rows, WALL + .1], size: [HALF * 2, k % rows ? bar : bar * 2.4, .3] }); bars.push({ at: [x, SILL, WALL + .9], size: [HALF * 2 + .8, .16, 1.5] }); }
	many(new THREE.BoxGeometry(1, 1, 1), wallM, boxes, scene); many(new THREE.BoxGeometry(1, 1, 1), frameM, bars, scene);
	const sun = sunLight(scene, SUN, 0xff9a4e, 7.5, { radius: 14, map: 2048, far: 90 }), contact = new THREE.PointLight(0xffa040, 0, 14, 1.6); contact.position.copy(P).add(V(0, .1, .9)); scene.add(contact);
	const kick = new THREE.DirectionalLight(0xffe6d2, 2.1); kick.castShadow = true; kick.shadow.mapSize.setScalar(1024); Object.assign(kick.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); kick.shadow.bias = -.0006; kick.shadow.normalBias = .02; const kickLamp = { light: kick, home: V(), size: 3.2 }; scene.add(kick, kick.target);
	// Sunbeams: the pattern of the panes carried along the sun's direction, drawn on a few planes that move in every pass.
	const beams = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uRand: U.rand, uTime: U.time, gap: { value: 2.3 }, sun: { value: SUN }, power: { value: .028 } },
		vertexShader: 'uniform vec4 uRand; uniform float gap; varying vec3 w; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); p.z += uRand.x * gap; w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
		fragmentShader: NOISE + `uniform vec3 sun; uniform float power, uTime; varying vec3 w; float band(float x, float h, float s){ return smoothstep(h + s, h - s, abs(x)); }
			void main(){ float d = w.z - (${WALL.toFixed(1)}); if (d < .4 || w.y < 0.) discard; vec2 p = w.xy - sun.xy / sun.z * d * -1. * -1.; float s = .03 + d * .012; p.x = mod(p.x + ${(PITCH / 2).toFixed(2)}, ${PITCH.toFixed(1)}) - ${(PITCH / 2).toFixed(2)};
				float a = band(p.x, ${HALF.toFixed(2)}, s) * band(p.y - ${((SILL + TOP) / 2).toFixed(2)}, ${((TOP - SILL) / 2).toFixed(2)}, s); vec2 c = vec2((p.x + ${HALF}) / ${(HALF * 2 / colsN).toFixed(3)}, (p.y - ${SILL}) / ${((TOP - SILL) / rows).toFixed(3)}); vec2 f = abs(fract(c + .5) - .5) * vec2(${(HALF * 2 / colsN).toFixed(3)}, ${((TOP - SILL) / rows).toFixed(3)});
				a *= smoothstep(.0, .12 + s * 1.2, f.x) * smoothstep(.0, .12 + s * 1.2, f.y); float dust = .45 + 1.1 * kf(w * .55 + vec3(uTime * .12, -uTime * .05, 0.)); gl_FragColor = vec4(vec3(1., .56, .27) * a * dust * power, 1.); }` });
	const planes = many(new THREE.PlaneGeometry(70, 16), beams, Array.from({ length: 11 }, (_, i) => ({ at: [0, 8, WALL + .5 + i * 2.3] })), scene); planes.castShadow = planes.receiveShadow = false; planes.renderOrder = 4;
	// Toys on the sill and strings of lamps: soft shapes against the light.
	const toy = (c, o) => tin(c, { chips: .3, round: true, ...o }), tR = rng(5), sill = SILL + .08;
	for (let i = -3; i <= 3; i++) { const x = i * PITCH, pick = [() => mesh(new THREE.SphereGeometry(.7, 28, 20), toy(COLORS[Math.floor(tR() * 9)]), { at: [0, .7, 0] }), () => { const q = new THREE.Group(); for (let k = 0; k < 5; k++) mesh(new THREE.TorusGeometry(.52 - k * .08, .16, 12, 28).rotateX(Math.PI / 2), toy(COLORS[k]), { at: [0, .16 + k * .28, 0], parent: q }); mesh(new THREE.SphereGeometry(.2, 16, 12), toy(COLORS[0]), { at: [0, 1.62, 0], parent: q }); return q; },
		() => { const q = new THREE.Group(); mesh(new RoundedBoxGeometry(1.5, .35, .5, 3, .12), toy(0xc8321f), { at: [0, .2, 0], parent: q }); const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(.8, 0), new THREE.Vector2(0, 1.7)]); mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), wear({ color: 0xe9dcc0, rough: .8, side: THREE.DoubleSide }), { at: [.05, .5, 0], parent: q }); mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), wear({ color: 0xd98a52, rough: .8, side: THREE.DoubleSide }), { at: [-.05, .5, 0], size: [-.7, .8, 1], parent: q }); return q; },
		() => { const q = new THREE.Group(); mesh(new THREE.LatheGeometry([[0, 0], [.08, .15], [.6, .6], [.66, .75], [.5, .95], [.1, 1.05], [.07, 1.5], [0, 1.52]].map(p => new THREE.Vector2(...p)), 32), toy(0x2367a8), { parent: q, turn: [0, 0, .3] }); return q; }];
		for (let k = 0; k < 4; k++) { const o = pick[(k + i + 8) % 4](); o.position.add(V(x - 3.1 + k * 2.05 + (tR() - .5) * .5, sill, WALL + .95)); scene.add(o); } }
	const bulbs = [], cord = wear({ color: 0x17110f, rough: .7 }); for (let i = -4; i <= 4; i++) for (const [z, y] of [[-9, 9.6], [-13, 10.6]]) { const c = new THREE.QuadraticBezierCurve3(V(i * 8 - 4, y, z), V(i * 8, y - 2.6, z), V(i * 8 + 4, y, z)); mesh(new THREE.TubeGeometry(c, 20, .025, 5), cord, { parent: scene, shadow: false }); for (let k = 0; k < 9; k++) bulbs.push({ at: c.getPoint((k + .5) / 9).add(V(0, -.14, 0)).toArray(), size: .1 }); }
	many(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb45c).multiplyScalar(9), fog: false }), bulbs, scene).castShadow = false;

	/* ---- the floor: old varnished boards that mirror what stands on them ---- */
	const under = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) };       // the dark patch where each robot meets the boards
	const floor = wetFloor(scene, new THREE.PlaneGeometry(90, 40).rotateX(-Math.PI / 2).translate(0, 0, 0), { color: 0x7a4724, rough: .42, puddles: -1, ripples: 0, blur: .055, bump: .55, vary: .1, size: [Math.round(film.width / 2), Math.round(film.height / 2)], uniforms: { under }, paint: `
		float ao_ = 1.; for (int i = 0; i < 2; i++) { vec4 ab = under[i * 2]; vec2 k = under[i * 2 + 1].xy, pa = kitW.xz - ab.xy, ba = ab.zw - ab.xy; float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), .0001), 0., 1.)); ao_ *= 1. - k.y * smoothstep(k.x * 1.5, k.x * .35, d); }
		float bw = 1.15, bx = kitW.x / bw, id = floor(bx), fx = fract(bx), zz = kitW.z + kh(vec3(id, 1., 2.)) * 9., row = floor(zz / 7.), fz = fract(zz / 7.); float tone = kh(vec3(id, row, 5.));
		float grain = kf(vec3(kitW.x * 9. + tone * 40., zz * .7, tone * 9.)), fine = kn(vec3(kitW.x * 70., zz * 2.2, tone * 30.)); diffuseColor.rgb *= mix(.62, 1.25, tone) * mix(.7, 1.22, grain) * mix(.86, 1.08, fine);
		float gap = min(min(fx, 1. - fx) * bw, min(fz, 1. - fz) * 7.), seam = smoothstep(.028, .006, gap); diffuseColor.rgb *= 1. - .85 * seam; height = grain * .5 + fine * .3 - seam * 2.4 + smoothstep(.0, .05, gap) * .2;
		float worn = smoothstep(.45, .72, kf(vec3(kitW.xz * .55, 4.))); rough_ = mix(.3, .62, worn) + (grain - .5) * .2; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + vec3(.03, .022, .016), worn * .7);
		float scr = smoothstep(.86, .9, kn(vec3(kitW.x * 1.3 + kitW.z * .8, (kitW.z - kitW.x * .45) * 34., 1.))) * worn; diffuseColor.rgb += scr * .05; rough_ += scr * .2; diffuseColor.rgb *= ao_;` });
	{ const src = floor.material.onBeforeCompile; floor.material.onBeforeCompile = (s, r) => { src(s, r); s.fragmentShader = 'uniform vec4 under[4];\n' + s.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular *= .22 * ao_; reflectedLight.directSpecular *= ao_;').replace('mix(.1 + .5 * fr, .22 + .78 * fr, wet)', '(.12 + 1.1 * fr) * (1.15 - rough_) * mix(.45, 1., ao_)'); }; floor.material.customProgramCacheKey = () => 'boards'; }

	/* ---- blocks ---- */
	const blocks = layBlocks(), wood = (extra = '') => wear({ color: 0xffffff, rough: .48, vary: .1, bump: .22, scale: 2, clearcoat: .25, clearcoatRoughness: .3, paint: `
		vec3 lp = kitP - kitId * 1.37; float hid = kh(vec3(kitId, 3., 7.)); vec3 raw = vec3(.62, .4, .2) * mix(.75, 1.15, kf(vec3(lp.x * 2., lp.y * 14., lp.z * 14.) + hid * 50.));
		float edge = smoothstep(.01, .3, 1. - max(an.x, max(an.y, an.z))); ${extra}
		float worn = smoothstep(.60, .66, kf(kitP * 5.1) + edge * .24 + (kn(kitP * 26.) - .5) * .12 - .04); diffuseColor.rgb = mix(diffuseColor.rgb * mix(.7, 1.05, kf(kitP * 1.9)), raw, worn); rough_ = mix(rough_, .75, worn); height = mix(height, height - .8, worn) + kn(vec3(lp.x * 3., lp.yz * 40.)) * .3;` });
	const symbol = wood(`vec2 q2 = an.x > .7 ? lp.zy : an.y > .7 ? lp.xz : lp.xy; q2 /= .4; float face_ = an.x > .7 ? 1. : an.y > .7 ? 2. : 3., pick = floor(kh(vec3(kitId, face_, 1.)) * 5.99), r0 = length(q2), an_ = atan(q2.y, q2.x), sd;
		if (pick < 1.) sd = r0 - .48; else if (pick < 2.) sd = abs(r0 - .42) - .12; else if (pick < 3.) { float k = cos(mod(an_ + 1.5708, 1.2566) - .6283); sd = r0 - mix(.62, .3, smoothstep(.809, 1., k)); } else if (pick < 4.) sd = max(-q2.y - .38, abs(q2.x) * .87 + q2.y * .5 - .3); else if (pick < 5.) sd = max(min(abs(q2.x), abs(q2.y)) - .16, max(abs(q2.x), abs(q2.y)) - .52); else sd = max(abs(fract(q2.y * 2.2) - .5) - .22, max(abs(q2.x), abs(q2.y)) - .56);
		float flat_ = step(.9, max(an.x, max(an.y, an.z))), sym = smoothstep(.02, -.02, sd) * flat_, bord = smoothstep(.02, -.02, abs(max(abs(q2.x), abs(q2.y)) - .76) - .035) * flat_; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .74, .52), max(sym, bord)); height += (sym + bord) * .9;`), plain = wood();
	const shapeOf = { column: () => new THREE.LatheGeometry([[0, -.6], [.27, -.6], [.3, -.57], [.3, .57], [.27, .6], [0, .6]].map(p => new THREE.Vector2(...p)), 28) };
	const extrude = (pts, hole) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (hole) hole(s); const g = new THREE.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelOffset: -.03, bevelSegments: 3, curveSegments: 20 }); return g.translate(0, 0, -.37); };
	shapeOf.roof = () => extrude([[-.8, -.4], [.8, -.4], [0, .4]]); shapeOf.arch = () => { const s = new THREE.Shape(); s.moveTo(-.8, -.4); s.lineTo(-.5, -.4); s.absarc(0, -.4, .5, Math.PI, 0, true); s.lineTo(.8, -.4); s.lineTo(.8, .4); s.lineTo(-.8, .4); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelOffset: -.025, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -.37); };
	const sets = Object.keys(KINDS).map(kind => { const index = blocks.flatMap((b, i) => b.kind === kind ? [i] : []); const k = KINDS[kind]; return { index, mesh: many(shapeOf[kind]?.() ?? new RoundedBoxGeometry(...k.size, 4, .05), k.size[0] === k.size[1] && !k.round ? symbol : plain, index.map(i => ({ color: blocks[i].color })), scene) }; });

	/* ---- the two robots ---- */
	const yellow = robot(scene, { paint: 0xffb405, accent: 0xb8301c, boxy: true, eye: 0x9fe8ff }), teal = robot(scene, { paint: 0x18a79f, accent: 0xe2ccA0, boxy: false, eye: 0xff4a1c });
	const RUN = 9.2, legsMix = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
	const mixPose = (a, b, u) => { const o = { ...b }; for (const k of ['tilt', 'roll', 'yaw', 'brow']) o[k] = mix(a[k] ?? 0, b[k] ?? 0, u); for (const k of ['hips', 'knees', 'sh', 'out', 'el', 'look']) o[k] = legsMix(a[k] ?? [0, 0, 0], b[k] ?? [0, 0, 0], u); return o; };
	const KICK = { tilt: -.86, hips: [1.75, .5], knees: [2.0, 0], ankles: [.2, .35], sh: [1.5, -1.1], out: [.5, .9], el: [.9, .5], look: [0, .55], brow: .42 };
	const TUCK = { tilt: .1, hips: [1.5, .9], knees: [1.9, 1.7], ankles: [.1, .1], sh: [-.9, -1.5], out: [.5, .6], el: [1.2, 1.0], look: [0, .1], brow: .42 };
	const yx = keys([[-.58, -5.7], [-.3, -3.35], [0, -1.12], [.12, -1.1], [.45, -1.75], [.72, -2.0]]), yy = keys([[-.58, 1.22], [-.42, 1.95], [-.22, 2.55], [0, 2.38], [.12, 2.4], [.3, 2.75], [.5, 2.2], [.72, 1.02]]);
	const TOPPLE = 7.2, fall = (() => { const out = [0]; let a = .045, v = .32; const h = 1 / 480; for (let i = 1; i < 1500; i++) { v += 13 * Math.sin(a) * h; a += v * h; if (a > Math.PI / 2 - .02) { a = Math.PI / 2 - .02; v *= -.24; if (Math.abs(v) < .12) v = 0; } out.push(a - .045); } return t => t <= 0 ? 0 : out[Math.min(1499, Math.floor(t * 480))]; })();
	const LANDS = (() => { let t = 0; while (fall(t) < 1.48) t += 1 / 480; return TOPPLE + t; })();
	const wind = t => { const w = t * 9; if (t < 6.05) return w; const u = t - 6.05; let k = 6.05 * 9 + 9 * (u - u * u / 2.6) * (u < 1.3) + (u >= 1.3 ? 9 * .65 : 0); return k + spring(t - 8.33, 5, 9) * .55; };
	function setYellow(t, s) {
		if (t < CUT1 - 1e-4) { const z = mix(-11.6, -1.0, easeIn(clamp(t / 1.5), 1.35)), ph = (z + 11.6) / 1.75, r = run(ph, 1), up = smooth(1.12, 1.5, t); yellow.pose({ ...mixPose({ ...r, out: [.25, .25], look: [0, .1], brow: .42 }, TUCK, up), at: V(A.x - .55, mix(0, 3.4, up), z), ground: up <= 0, hop: r.hop, yaw: -Math.PI / 2 - .04, key: t * 14 }); if (up > 0) yellow.g.position.y = 1.35 + 1.9 * up; return; }
		if (s < -.58) { const x = -5.7 + (s + .58) * RUN, r = run(x / 1.75 + .5, 1.05); yellow.pose({ ...r, out: [.25, .25], look: [0, .1], brow: .42, at: V(x, 0, 0), ground: true, hop: r.hop, key: t * 14 }); return; }
		if (t < CUT2 - 1e-4) { const q = s < 0 ? mixPose(mixPose({ ...run(0, 1), look: [0, .1], brow: .42, out: [.25, .25] }, TUCK, smooth(-.58, -.3, s)), KICK, smooth(-.27, -.06, s)) : null;
			if (s < 0) { yellow.pose({ ...q, at: V(yx(s), yy(s), 0), ankles: s > -.4 ? legsMix([.1, .1], KICK.ankles, smooth(-.27, -.06, s)) : undefined, key: t * 14 }); return; }
			// after the kick: a back flip off the other one's chest, down on one fist
			const f = smooth(.06, .7, s), land = smooth(.6, .74, s), CROUCH = { tilt: .5, hips: [1.35, .15], knees: [1.75, 1.25], sh: [.55, -1.2], out: [.1, .7], el: [.1, .4], look: [0, -.4], brow: .42 }, p = mixPose(mixPose(KICK, TUCK, smooth(.05, .3, s)), CROUCH, smooth(.35, .7, s)); p.tilt = mix(KICK.tilt, -Math.PI * 2 + .5, f); if (land >= 1) { p.tilt = .5; p.ankles = undefined; } else p.ankles = [.1, .1];
			yellow.pose({ ...p, at: V(yx(s), yy(s), 0), ground: land >= 1, key: t * 14 }); return; }
		// the winner: fists up, then the spring runs out
		const u = t - CUT2, up = smooth(.0, .42, u) + .12 * Math.sin(clamp((u - .3) / .5) * Math.PI) , low = smooth(6.3, 6.95, t), tick = t > 6.3 && t < TOPPLE ? Math.sin(t * 38) * .02 * Math.exp(-((t * 5) % 1) * 5) : 0, a = fall(t - TOPPLE), sway = t > 6.7 && t < TOPPLE + .3 ? Math.sin((t - 6.7) * 5.4) * .035 * smooth(6.7, 6.95, t) : 0;
		const CROUCH = { tilt: .5, hips: [1.35, .15], knees: [1.75, 1.25], sh: [.55, -1.2], out: [.1, .7], el: [.1, .4], look: [0, -.4], brow: .42 }, WIN = { tilt: -.1, hips: [.1, -.12], knees: [.03, .03], sh: [2.6, 2.75], out: [-.5, -.5], el: [.55, .55], look: [0, -.18], brow: .42 }, DEAD = { tilt: .045, hips: [.05, .0], knees: [.03, .03], sh: [.12, -.02], out: [.1, .08], el: [.2, .12], look: [.08, .16], brow: -.12 };
		const p = mixPose(mixPose(CROUCH, WIN, up), DEAD, Math.min(1, Math.floor(low * 6) / 6 + smooth(.55, 1, (low * 6) % 1) / 6)); p.tilt += tick + sway; const face = -.78, base = V(-1.9, 0, -.4);
		if (a <= 0) { yellow.pose({ ...p, at: base, ground: true, yaw: face, key: wind(t) }); yellow.foot = yellow.g.position.clone(); }
		else { p.tilt = DEAD.tilt; yellow.pose({ ...p, at: base, ground: true, yaw: face, key: wind(t) }); const lift = yellow.g.position.y, pivot = .44, tl = -a, ox = -pivot, oy = lift, x = ox * Math.cos(tl) - oy * Math.sin(tl), y = ox * Math.sin(tl) + oy * Math.cos(tl); yellow.pose({ ...p, look: [.08, .16 * (1 - smooth(.6, 1.45, a)) - .02], tilt: DEAD.tilt + a + .075 * smooth(1.1, 1.5, a), ankles: [0, 1].map(i => DEAD.tilt - p.hips[i] + p.knees[i]), at: V(base.x + (pivot + x) * Math.cos(-face), y - .13 * smooth(1.1, 1.5, a), base.z + (pivot + x) * Math.sin(-face)), yaw: face, key: wind(t) }); }
	}
	const HURT = { tilt: -.3, hips: [.5, -.25], knees: [.5, .35], sh: [1.55, .9], out: [.35, .9], el: [.15, .5], look: [0, -.5, .12], brow: -.35 }, CHARGE = { tilt: .2, hips: [.55, -.6], knees: [.7, .25], sh: [1.35, -1.1], out: [.1, .3], el: [.1, 1.5], look: [0, -.15], brow: .4 };
	const tealX = s => .36 + (s < -.12 ? -(s + .12) * 6 + .42 : -s * 3.5), pq = new THREE.Quaternion(), pp = V();
	teal.pose({ ...HURT, at: V(.42, 1.3, 0), yaw: Math.PI, ankles: [.1, -.1] }); const sim = await physics(blocks, { p: V(.42, 1.36, 0), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -.3)) }), turned = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI);
	const A = V(-10.2, 0, 3.1);
	function setTeal(t, s) {
		if (t < CUT1 - 1e-4) { const go = Math.max(0, t - .62), x = go * go * 3.2, k = smooth(.55, .85, t), dip = smooth(.2, .5, t), r = run(x / 1.5 + .1, k), st = { tilt: .05 + dip * .3, hips: [.35 * dip + .12, -.1 + .1 * dip], knees: [.75 * dip, .4 * dip], sh: [.3 + .5 * dip, -.2 - .7 * dip], el: [.5 + .7 * dip, .5 + .9 * dip], out: [.35, .35], look: [Math.sin(t * 5) * .06, 0], brow: .4 };
			teal.pose({ ...mixPose(st, { ...r, out: [.3, .3], brow: .4 }, k), at: V(A.x + .62, 0, A.z - x), ground: true, hop: r.hop * k, yaw: Math.PI / 2 - .0, key: t * 14 }); return; }
		if (s < 0) { const r = run(tealX(s) / 1.5, 1), q = mixPose({ ...r, out: [.2, .2], brow: .4, look: [0, -.1] }, CHARGE, smooth(-.4, -.16, s)); teal.pose({ ...q, at: V(tealX(s) + .06, 0, 0), ground: true, hop: r.hop * (1 - smooth(-.4, -.16, s)), yaw: Math.PI, key: t * 14 }); return; }
		const jolt = smooth(-.01, .03, s), limp = smooth(1.2, 2.2, s), wob = Math.sin(s * 13) * .25 * Math.exp(-s * .9), fly = { hips: [1.15 + wob, .8 - wob], knees: [.35, .55], sh: [1.7 + wob, 1.35 - wob * .7], out: [.45, .7], el: [.3, .35], look: [wob * .5, .35 + wob * .4], brow: -.35 }, rest = { ...fly, hips: [.7, .35], knees: [.4, .8], sh: [.9, 1.5] };
		const q = mixPose(mixPose(mixPose(CHARGE, HURT, jolt), fly, smooth(.03, .22, s)), rest, limp); teal.pose({ ...q, at: V(), ankles: [.1, -.15 + wob], key: 14 * HIT + s * 5 }); sim.at(sim.foe, s, pp, pq); teal.g.position.copy(pp); teal.g.quaternion.copy(pq).multiply(turned);
	}

	/* ---- sparks, bits, dust ---- */
	const q = rng(77), flat = new THREE.Object3D(), sparkN = 230, sparkSeed = Array.from({ length: sparkN }, () => { const a = q() * 6.283, c = q() * 1.7 - .75, v = (q() ** 1.1) * 34 + 9; const d = V(Math.cos(a) * Math.sqrt(Math.max(0, 1 - c * c * .4)), Math.sin(a), c * .8).normalize(); return { d, v, life: .18 + q() * .55, w: .5 + q(), back: q() }; });
	const sparks = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, .25, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), sparkN); sparks.frustumCulled = false; scene.add(sparks); { const c = new THREE.Color(); for (let i = 0; i < sparkN; i++) sparks.setColorAt(i, c.set(i % 5 ? 0xffa53c : 0xfff0c8).multiplyScalar(i % 5 ? 5 : 9)); }
	const bitsN = 44, bitSeed = Array.from({ length: bitsN }, () => ({ v: V((q() - .25) * 9, q() * 8 + 1, (q() - .35) * 7), w: V(q() * 20 - 10, q() * 20 - 10, q() * 20 - 10), size: .5 + q() })), gearG = (() => { const s = new THREE.Shape(); for (let i = 0; i < 40; i++) { const r = i % 4 < 2 ? .11 : .085, a = i / 40 * 6.283; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.holes.push(new THREE.Path().absarc(0, 0, .035, 0, 6.283, true)); return new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); })();
	const brass = wear({ color: 0xd49a3a, rough: .28, metal: 1, vary: .2, bump: .1 }), steel = wear({ color: 0xbdb9b2, rough: .3, metal: 1, vary: .2, bump: .1 }), chipM = tin(0x18a79f, { chips: 1.2 }), bits = [many(gearG, brass, Array(14).fill({}), scene), many(new THREE.CylinderGeometry(.03, .045, .2, 8), steel, Array(15).fill({}), scene), many(new THREE.BoxGeometry(.13, .012, .1), chipM, Array(15).fill({}), scene)];
	const pan = t => V(cx(t), 0, 0).add(shake(t, FREEZE, .2, 9, 5)).add(shake(t, 3.68, .13, 10, 5)), spent = t => smooth(3.5, 3.3, t);
	function setBits(s, t) {
		const tf = Math.floor(t * 24 + 1e-3) / 24, slip = t >= FREEZE && t < CUT2 - 1e-4 ? pan(t).sub(pan(tf)) : V();   // sparks stay sharp while the camera races along

		const real = s, still = CLOCK(Math.floor(t * 24 + 1e-3) / 24 + .25 / 24), pace = Math.abs(CLOCK(t + .5 / 24) - CLOCK(t)); if (s > 0) s += .026;
		{ const s = still > 0 ? still + .026 : 0; for (let i = 0; i < sparkN; i++) { const { d, v, life, w, back: b } = sparkSeed[i], k = 3.2, e = (1 - Math.exp(-k * s)) / k, sp = v * Math.exp(-k * s); if (s <= 0 || s > life || t >= CUT2 - 1e-4) { flat.scale.setScalar(0); flat.position.set(0, -50, 0); } else { const at = P.clone().addScaledVector(d, v * e); at.y -= 6 * s * s; if (at.y < .03) at.y = .03 + (.03 - at.y) * .3; const vel = d.clone().multiplyScalar(sp); vel.y -= 12 * s; const len = clamp(vel.length() * Math.max(.014, pace), .03, .7), f = 1 - s / life; flat.position.copy(at).add(slip); flat.quaternion.setFromUnitVectors(V(0, 1, 0), vel.normalize()); const z = spent(tf); flat.scale.set((.011 * w * f + .003) * z, len * z, (.011 * w * f + .003) * z); } flat.updateMatrix(); sparks.setMatrixAt(i, flat.matrix); } }
		sparks.instanceMatrix.needsUpdate = true; let n = 0; for (const m of bits) { for (let i = 0; i < m.count; i++, n++) { const b = bitSeed[n], s2 = Math.max(0, s); let y = P.y + b.v.y * s2 - G / 2 * s2 * s2; const T = (b.v.y + Math.sqrt(b.v.y ** 2 + 2 * G * P.y)) / G, down = Math.max(0, s2 - T), hop = .35 * b.v.y; if (down > 0) y = Math.max(.03, hop * down - G / 2 * down * down); const run_ = Math.min(s2, T + .5), turn = Math.min(s2, T + .4);
			flat.position.set(P.x + b.v.x * run_, y, P.z + b.v.z * run_); flat.rotation.set(b.w.x * turn, b.w.y * turn, b.w.z * turn); if (down > .4 && m === bits[0]) flat.rotation.set(Math.PI / 2, 0, b.w.z); flat.scale.setScalar(s > 0 ? b.size * (.7 + .5 * (m === bits[0])) : 0); flat.updateMatrix(); m.setMatrixAt(i, flat.matrix); } m.instanceMatrix.needsUpdate = true; }
		let j = 0; for (const set of sets) { set.index.forEach((i, k) => { sim.at(i, Math.max(0, real), flat.position, flat.quaternion); flat.scale.setScalar(1); flat.updateMatrix(); set.mesh.setMatrixAt(k, flat.matrix); }); set.mesh.instanceMatrix.needsUpdate = true; }
	}
	const ds = Array.from({ length: 420 }, () => [q(), q(), q(), q()]), hitS = .47;
	const dust = puffs(420, (i, t) => { const s = CLOCK(t), [a, b, c, d] = ds[i];
		if (i < 60) { if (t >= CUT2) return null; if (t < CUT1) { const n = i % 12, born = n * .125 + .02, age = t - born; if (age < 0 || age > .6) return null; const z = mix(-11.6, -1.0, easeIn(clamp(born / 1.5), 1.35)); return { at: V(A.x - .55 + (a - .5) * 1.1, .12 + age * .7 * b, z - .2 - age * c), size: .15 + age * 1.1, alpha: .2 * (1 - age / .6) }; }
			const n = i % 10, born = -1.15 + n * .06, age = s - born; if (age < 0 || age > .55) return null; const who = i % 2, x = who ? tealX(born) + .2 : -5.7 + (born + .58) * RUN; if (!who && born > -.55) return null; return { at: V(x + (a - .5) * .6 + (who ? 1 : -1) * age * .8, .12 + age * .8 * b, (c - .5) * .9), size: .14 + age * 1.0, alpha: .2 * (1 - age / .55) }; }
		if (i < 230) { if (s < 0) return null; const ang = (i - 60) / 170 * 6.283 + a * .2, r = 1.0 + 11 * (1 - Math.exp(-s * (2.6 + b))), age = s / 1.5; if (age > 1) return null; return { at: V(P.x + Math.cos(ang) * r, .1 + c * .55 * (1 + s * 1.2), Math.sin(ang) * r), size: .25 + s * 1.3 + d * .3, alpha: .3 * (1 - age) ** 1.6 * smooth(0, .06, s) }; }
		if (i < 370) { if (t >= CUT2) return null; const age = s - hitS - a * .9; if (age < 0 || age > 1.6) return null; return { at: V(TOWER + (b - .5) * 5 + (b - .5) * age * 2, .2 + d * 2.6 * smooth(1.2, 0, age) + age * .5, (c - .5) * 3 + (c - .4) * age * 2), size: .4 + age * 1.3, alpha: .14 * (1 - age / 1.6) * smooth(0, .1, age) }; }
		const age = t - LANDS; if (age < 0 || age > 1.2) return null; const ang = a * 6.283; const z = .1 + age * .42, out = 1.25 + age * 1.9 * (1 - age * .35) + b * .4; if (Math.sin(ang) > .55) return null; return { at: V(-.6 + Math.cos(ang) * out, z * .8 + age * .25 * b, .5 + Math.sin(ang) * out), size: z, alpha: .13 * smooth(0, .08, age) * (1 - age / 1.2) ** 1.5 }; }, { color: 0xe0a77c, softness: .9 });
	const motes = puffs(260, (i, t) => { const [a, b, c, d] = ds[i], at = view(t), w = V(((a * 17 + t * (.12 + .1 * d)) % 17) - 8.5, .2 + ((b * 7 + t * .1 * (d - .3) + 7) % 7), c * 13 - 7.5); return { at: V(w.x + Math.round(at.x / 17) * 17 + (at.x % 17 > 8.5 ? 0 : 0), w.y, w.z), size: .012 + .022 * d, alpha: .5 + .4 * Math.sin(t * 2 + i) }; }, { color: 0xffb878, add: true, softness: .2 });
	scene.add(dust, motes);
	// The front of the shock wave: a thin bright shell of air that tears outward.
	const ringU = { r: { value: 0 }, a: { value: 0 } }, ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: ringU, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: NOISE + 'varying vec2 q; uniform float a; void main(){ float r = length(q), e = smoothstep(.72, .97, r) * smoothstep(1., .975, r); gl_FragColor = vec4(vec3(1., .72, .45) * e * a * (.6 + .8 * kn(vec3(normalize(q) * 5., 2.))), 1.); }' })); ring.renderOrder = 7; scene.add(ring);

	/* ---- cameras ---- */
	const cx0 = keys([[1.5, -4.9], [2.0, -3.2], [2.4, -1.5], [HIT, -.5], [FREEZE, -.5], [3.15, -.2], [3.4, 1.6], [3.62, 5.4], [3.85, 7.7], [4.3, 8.6], [5.5, 9.6]]), cz = keys([[1.5, 8.2], [2.1, 9.2], [HIT, 9.0], [FREEZE, 9.0], [3.2, 10.0], [3.7, 11.6], [4.3, 11.4], [5.5, 10.2]]), cy = keys([[1.5, 1.0], [HIT, .95], [FREEZE, .95], [3.4, 1.3], [4.0, 1.5], [5.5, 1.1]]), ty = keys([[1.5, 1.75], [2.2, 2.5], [HIT, 2.12], [FREEZE, 2.12], [3.3, 2.5], [3.9, 3.3], [4.5, 3.0], [5.5, 2.1]]), side = keys([[1.5, 1.8], [HIT, 1.2], [FREEZE, 1.2], [3.5, -.4], [4.2, -1.4], [5.5, -.6]]);
	const cx = t => { if (t >= HIT) return cx0(t); const s = CLOCK(t), x = s < -.58 ? -5.7 + (s + .58) * RUN : yx(s); return mix(x + .75, -.5, smooth(1.95, 2.72, t)); };
	const view = t => { if (t < CUT1 - 1e-4) return V(A.x, 1.4, -2); if (t < CUT2 - 1e-4) return V(cx(t), ty(t), 0); return V(-1.2, 1.3, 0); };
	return {
		sound: [
			{ t: 0.12, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 0.35, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 0.58, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 0.81, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 1.04, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 1.27, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 1.5, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 1.73, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 1.96, s: 'step', gain: 0.4, pitch: 0.8 },
			{ t: 0.2, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 0.43, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 0.66, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 0.89, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 1.12, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 1.35, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 1.58, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: 1.81, s: 'clink', gain: 0.1, pitch: 0.6 },
			{ t: CUT1 + .5, s: 'whoosh', gain: 0.5, dur: 0.9 },
			{ t: HIT - .02, s: 'clang', gain: 0.95 },
			{ t: HIT - .02, s: 'boom', gain: 0.8 },
			{ t: FREEZE + .15, s: 'whoosh', gain: 0.5, dur: 1, pitch: 0.6 },
			{ t: 3.72, s: 'block', gain: 0.4, pitch: 0.9, pan: 0.2 },
			{ t: 3.84, s: 'block', gain: 0.35, pitch: 1.1, pan: 0.4 },
			{ t: 3.98, s: 'block', gain: 0.4, pitch: 0.8, pan: 0.1 },
			{ t: 4.78, s: 'block', gain: 0.6, pitch: 0.7, pan: 0.2 },
			{ t: 4.86, s: 'block', gain: 0.5, pitch: 1, pan: 0.4 },
			{ t: 4.95, s: 'block', gain: 0.55, pitch: 0.85, pan: 0 },
			{ t: 5.03, s: 'block', gain: 0.45, pitch: 1.2, pan: 0.3 },
			{ t: 5.12, s: 'block', gain: 0.5, pitch: 0.75, pan: 0.5 },
			{ t: 5.22, s: 'block', gain: 0.4, pitch: 1.1, pan: 0.1 },
			{ t: 5.36, s: 'block', gain: 0.35, pitch: 0.9, pan: 0.3 },
			{ t: 5.55, s: 'block', gain: 0.3, pitch: 1.2, pan: 0.4 },
			{ t: 5.8, s: 'block', gain: 0.25, pitch: 1, pan: 0.2 },
			{ t: 6.1, s: 'block', gain: 0.15, pitch: 1.15, pan: 0.3 },
			{ t: CUT2, s: 'tick', gain: 0.35 },
			{ t: 5.73, s: 'tick', gain: 0.34, pitch: 0.98 },
			{ t: 5.87, s: 'tick', gain: 0.33, pitch: 0.96 },
			{ t: 6.03, s: 'tick', gain: 0.31, pitch: 0.94 },
			{ t: 6.21, s: 'tick', gain: 0.3, pitch: 0.92 },
			{ t: 6.42, s: 'tick', gain: 0.29, pitch: 0.9 },
			{ t: 6.65, s: 'tick', gain: 0.28, pitch: 0.88 },
			{ t: 6.91, s: 'tick', gain: 0.27, pitch: 0.86 },
			{ t: 7.19, s: 'tick', gain: 0.25, pitch: 0.84 },
			{ t: 7.49, s: 'tick', gain: 0.24, pitch: 0.82 },
			{ t: 8.0, s: 'thud', gain: 0.8 },
			{ t: 8.0, s: 'metal', gain: 0.35, pitch: 0.7 },
			{ t: 8.36, s: 'latch', gain: 0.3, pitch: 1.4 },
		], room: 'room',
		music: { style: 'pulse', gain: .45, bpm: 130, until: HIT }          /* the music stops dead with the picture */, ambience: { s: 'room', gain: .12 },
		yellow, teal, duration: END, scene, clear: HAZE, glow: 1.25, sky: { color: 0x8a90d8, intensity: .75, radius: 11, map: 1024, center: t => { const v = view(t); return V(v.x, 0, 0); } }, lamps: [sun, kickLamp],
		update(t) {
			const s = CLOCK(t), v = view(t), c = V(v.x, 0, t < CUT1 ? -4 : -1); sun.home.copy(SUN).normalize().multiplyScalar(45).add(c); sun.light.target.position.copy(c); sun.light.target.updateMatrixWorld(); kickLamp.home.set(c.x + 10, 13, c.z + 22); kick.target.position.copy(c); kick.target.updateMatrixWorld();
			setYellow(t, s); setTeal(t, s); [yellow, teal].forEach((b, i) => { b.g.updateMatrixWorld(true); const lies = i ? 0 : smooth(1.2, .6, b.g.localToWorld(V(0, 1.1, 0)).y) * (t > CUT2), f = b.g.localToWorld(V(.1, -1.15, 0)), h = b.g.localToWorld(V(0, 1.1, 0)), m = b.g.position.y; if (h.y > .9) h.lerp(f, smooth(.9, 1.6, h.y)); under.value[i * 2].set(f.x, f.z, h.x, h.z); under.value[i * 2 + 1].set(mix(.62, .72, lies), mix(.72 * smooth(1.1, .1, Math.min(f.y, m - .3)), .93, lies), 0, 0); }); setBits(s, t); dust.set(t); motes.set(t);
			const flick = t > 6.5 ? (t > 7.2 ? 0 : (1 - smooth(6.5, 7.2, t)) * (Math.sin(t * 61) * Math.sin(t * 23) > -.25 ? 1 : .25)) : 1; yellow.power.value = 1.0 * flick; teal.power.value = s < 0 ? 1 : s < .9 ? .35 + .65 * (Math.sin(s * 70) > 0) : .06;
			yellow.needle.rotation.x = t > 6 ? mix(-1.9, 2.1, smooth(6, 7.2, t)) : -1.9 + Math.sin(t * 40) * .12; teal.needle.rotation.x = s < 0 ? -1.6 + Math.sin(t * 37) * .15 : 2.2;
			contact.intensity = s > 0 ? 19 * Math.exp(-s * 9) : 0; ring.visible = s > 0 && s < .5; ring.position.copy(P); ring.scale.setScalar(.35 + 10 * easeOut(clamp(s / .5), 2)); ringU.a.value = .75 * (1 - clamp(s / .5)) ** 2;
		},
		before(renderer, lens, t) { ring.quaternion.copy(lens.quaternion); planes.visible = dust.visible = motes.visible = ring.visible = false; const pw = [yellow.power.value, teal.power.value]; yellow.power.value *= .2; teal.power.value *= .2; floor.draw(renderer, lens); [yellow.power.value, teal.power.value] = pw; planes.visible = dust.visible = motes.visible = true; const s = CLOCK(t); ring.visible = s > 0 && s < .5; },
		camera(t) {
			const s = CLOCK(t);
			if (t < CUT1 - 1e-4) { const u = t / 1.5, stamp = shake(t, Math.floor(t * 6) / 6, .012 + .03 * u, 9, 12); return { eye: V(A.x - .12 + .1 * u, mix(.85, .62, u), A.z + mix(4.6, 3.3, easeIn(u, 1.5))).add(stamp).add(drift(t, .02, 2)), target: V(A.x - .1, mix(1.55, 1.75, u), -4), fov: 46, roll: .025, aperture: .03, focus: mix(8, 5, u) }; }
			if (t < CUT2 - 1e-4) { const x = cx(t), z = cz(t), still = t >= HIT && t < FREEZE, sh = still ? V() : shake(t, FREEZE, .2, 9, 5).add(shake(t, 3.68, .13, 10, 5)).add(drift(t, .02, 2)); return { eye: V(x + side(t), cy(t), z).add(sh), target: V(x, ty(t), 0).add(sh.multiplyScalar(.5)), fov: 41, roll: still ? -.05 : mix(0, -.05, smooth(2.2, HIT, t)) * smooth(3.6, FREEZE, t), aperture: .035, focus: z - .3 }; }
			const u = t - CUT2, sh = shake(t, LANDS, .07, 10, 7).add(drift(t, .018, 1.6)), dn = smooth(TOPPLE + .1, LANDS + .15, t); return { eye: V(.55 + u * .1, mix(.62, 1.05, dn), 6.6 - u * .12).add(sh), target: V(mix(-1.35, -.55, dn), mix(1.65, .95, dn), mix(-.3, .5, dn)), fov: 42, roll: .02, aperture: .03, focus: mix(6.6, 5.4, dn) - u * .25 };
		},
		grade(t) { const s = CLOCK(t), f = t >= HIT ? Math.exp(-(t - HIT) * 9) : 0; return { exposure: .92 - .26 * f, bloom: .42 + .1 * f, streak: .1 + .3 * f, vignette: .5, saturation: 1.1, contrast: 1.15 + .08 * f, lift: [.012, .006, .026], gain: [1.02, 1, .98], grain: .032, fade: smooth(END, END - .22, t) }; },
	};
};
