// Seven controls, each a real Indian object: a fan regulator, a spinning top, matches, a coin bank, a jelly. Bright and fast.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, mat, mesh, many, picture, studio, sunLight, drift, shake, smooth, clamp, mix, spring, easeIn, easeOut } from 'vibe3d';

/* Five interface controls as real things on one panel, each worked once by a big 3D cursor: volume, loading, menu, pay, done. */

const BLUE = 0x2456e6, PINK = 0xe858b2, CREAM = 0xebdfc4, YELLOW = 0xf7bb22, INK = 0x10121c;
const DEEP = -.13;                                                              // how far the five trays sit below the face of the panel
// When things happen, in seconds. The film runs on a beat of half a second.
const STEPS = [.25, .5, .75, 1, 1.25], GRAB = 1.72, FREE = 2.0, PULL = 3.25, OPEN = 3.55, FLAMES = [3.5, 3.75, 4.0], FLICK = 4.5, COIN = 5.0, HIT = 6.0, POP = 6.17;
const DIAL = V(-1.5, DEEP, -2.8), TOP = V(1.5, DEEP, -2.95), BOX = V(-1.32, DEEP, .08), PIG = V(-1.55, DEEP, 2.95), JELLY = V(1.5, DEEP, 2.95);
const trays = [
	{ name: 'VOLUME', x: -1.5, z: -3.05, w: 2.75, d: 3.5, color: YELLOW, ink: '#6b4300' },
	{ name: 'LOADING', x: 1.5, z: -3.05, w: 2.75, d: 3.5, color: BLUE, ink: '#dfe8ff' },
	{ name: 'MENU', x: 0, z: .15, w: 5.75, d: 2.4, color: PINK, ink: '#5c0f43' },
	{ name: 'PAY', x: -1.5, z: 3.2, w: 2.75, d: 3.2, color: BLUE, ink: '#dfe8ff' },
	{ name: 'DONE', x: 1.5, z: 3.2, w: 2.75, d: 3.2, color: YELLOW, ink: '#6b4300' },
];
const PANEL = { w: 6.4, d: 10.2, h: .62 };

const roundRect = (Shape, x, y, w, h, r) => { const s = new Shape(), a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2; s.moveTo(a + r, c); s.lineTo(b - r, c); s.absarc(b - r, c + r, r, -Math.PI / 2, 0); s.lineTo(b, d - r); s.absarc(b - r, d - r, r, 0, Math.PI / 2); s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI); s.lineTo(a, c + r); s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5); return s; };
/** A shape drawn on the table (x, -z) and pulled up to height h, top at y = 0. */
const plate = (shape, h, bevel) => new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, bevel - h, 0);
/** A turned shape from [radius, height] points, in either order. */
const lathe = (pts, seg = 72, fine = 0) => { if (pts.reduce((s, p, i) => i ? s + (p[0] + pts[i - 1][0]) * (p[1] - pts[i - 1][1]) : 0, 0) < 0) pts = pts.slice().reverse(); return new THREE.LatheGeometry(fine ? new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(fine).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)) : pts.map(p => new THREE.Vector2(...p)), seg); };
const bounce = (u, h = .4, T = .42) => u < 0 ? 0 : u < T ? 4 * h * (u / T) * (1 - u / T) : u < T * 1.55 ? h * .8 * ((u - T) / (.55 * T)) * (1 - (u - T) / (.55 * T)) : 0;
const inout = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };

export default async film => {
	const scene = new THREE.Scene(), world = new THREE.Group(); scene.add(world);
	studio(film, scene, [
		{ at: [-7, 9, 3], size: [7, 7], color: 0xfff4e4, power: 5 }, { at: [8, 6, -6], size: [3, 9], color: 0xdfe6ff, power: 5 }, { at: [1, 8, -9], size: [12, 2], color: 0xffffff, power: 7 },
		{ at: [9, 3, 6], size: [6, 4], color: 0xff9fd6, power: 1.4 }, { at: [0, -8, 0], size: [20, 20], color: 0xffc9a0, power: .8 }], 0x3a4670); scene.environmentIntensity = .6;

	/* ---- the table and the panel ---- */
	mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), mat({ color: 0x2f62ee, rough: .62, vary: .03, bump: .1, scale: 7, roughVary: .05 }), { at: [0, -PANEL.h - .1, 0], parent: scene });
	const face = roundRect(THREE.Shape, 0, 0, PANEL.w, PANEL.d, .62); for (const t of trays) face.holes.push(roundRect(THREE.Path, t.x, -t.z, t.w, t.d, .36));
	const plastic = mat({ color: CREAM, rough: .42, vary: .03, bump: .1, scale: 9, roughVary: .1, clearcoat: .25, clearcoatRoughness: .35, paint: `
		vec3 g = floor(kitW * 13.), q = fract(kitW * 13.) - .5; float h1 = kh(g + 3.), sp = step(.80, h1) * smoothstep(.34, .26, length(q + (vec3(kh(g + 1.), 0., kh(g + 2.)) - vec3(.5, 0., .5)) * .5) + kh(g + 5.) * .16);
		vec3 sc = h1 > .95 ? vec3(.05, .13, .7) : h1 > .90 ? vec3(.8, .16, .45) : h1 > .85 ? vec3(.9, .55, .08) : vec3(.45, .38, .3); diffuseColor.rgb = mix(diffuseColor.rgb, sc, sp * .75);` });
	mesh(plate(face, .34, .055), plastic, { parent: world });
	mesh(plate(roundRect(THREE.Shape, 0, 0, PANEL.w - .1, PANEL.d - .1, .58), .1, .03), mat({ color: INK, rough: .5 }), { at: [0, -.33, 0], parent: world });
	mesh(plate(roundRect(THREE.Shape, 0, 0, PANEL.w, PANEL.d, .62), .26, .06), mat({ color: PINK, rough: .38, vary: .04, clearcoat: .4 }), { at: [0, -.38, 0], parent: world });
	for (const x of [-2.4, 2.4]) for (const z of [-4.2, 4.2]) mesh(new THREE.CylinderGeometry(.3, .34, .12, 32), mat({ color: INK, rough: .8 }), { at: [x, -.68, z], parent: world });
	for (const t of trays) {
		mesh(plate(roundRect(THREE.Shape, t.x, -t.z, t.w + .08, t.d + .08, .4), .1, .01), mat({ color: t.color, rough: .5, vary: .05, bump: .22, scale: 8, roughVary: .12 }), { at: [0, DEEP, 0], parent: world });
		const tex = picture(1024, 160, (c, w, h) => { c.fillStyle = t.ink; c.font = '800 118px Inter'; c.letterSpacing = '10px'; c.textBaseline = 'middle'; c.fillText(t.name, 10, h / 2 + 6); });
		mesh(new THREE.PlaneGeometry(1.6, .25).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }), { at: [t.x - t.w / 2 + 1.03, DEEP + .004, t.z + t.d / 2 - .25], parent: world }).castShadow = false;
	}
	const steel = mat({ color: 0xd8d8dc, metal: 1, rough: .25, bump: .2, scale: 12 });
	for (const x of [-1, 1]) for (const z of [-1, 1]) { const g = new THREE.Group(); g.position.set(x * 2.93, .0, z * 4.83); g.rotation.y = x * 1.1 + z * .5; world.add(g); mesh(lathe([[0, .035], [.06, .032], [.085, .012], [.09, -.01]], 28), steel, { parent: g }); mesh(new THREE.BoxGeometry(.13, .012, .022), mat({ color: 0x15161c }), { at: [0, .033, 0], parent: g, shadow: false }); }
	// the cable: coils like an old telephone, out of the back of the panel
	const cord = new THREE.CatmullRomCurve3([V(.9, -.42, -5.0), V(.95, -.5, -5.7), V(.4, -.55, -6.7), V(-1.2, -.55, -7.6), V(-2.2, -.55, -9.4), V(-1, -.55, -12)]), coil = [];
	for (let i = 0; i <= 700; i++) { const u = i / 700, p = cord.getPoint(u), g = cord.getTangent(u), s = V(0, 1, 0).cross(g).normalize(), k = .13 * smooth(.07, .13, u), a = u * 330; coil.push(p.add(s.multiplyScalar(Math.cos(a) * k)).add(V(0, Math.sin(a) * k, 0))); }
	mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 1800, .042, 7), mat({ color: PINK, rough: .35, vary: .02, bump: 0 }), { parent: scene }); mesh(new THREE.CylinderGeometry(.12, .15, .35, 24).rotateX(Math.PI / 2), mat({ color: INK, rough: .6 }), { at: [.9, -.42, -5.2], parent: scene });

	/* ---- 1. volume: a chunky fan regulator ---- */
	const stepAngle = i => (-125 + 50 * i) * Math.PI / 180, level = t => STEPS.reduce((s, a) => s + spring(t - a + .09, 5.5, 17), 0), theta = t => stepAngle(0) + level(t) * 50 * Math.PI / 180;
	const numbers = [0, 1, 2, 3, 4, 5].map(i => { const u = { on: { value: 0 } }, a = stepAngle(i), g = new THREE.Group(); g.position.set(DIAL.x + Math.sin(a) * 1.16, DEEP, DIAL.z - Math.cos(a) * 1.16); world.add(g);
		const tex = picture(128, 128, (c, w, h) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2f7a'; c.font = '900 88px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i, 64, 70); });
		const glow = 'glow = vec3(1.5, .1, .7) * on * smoothstep(.05, .6, diffuseColor.r); diffuseColor.rgb *= 1. - .75 * on;', head = 'uniform float on;';
		mesh(lathe([[0, .06], [.13, .06], [.16, .045], [.17, 0]], 32), mat({ color: 0xfff6e2, rough: .3, uniforms: u, head, paint: glow, vary: .02, bump: 0 }), { parent: g }); mesh(new THREE.CircleGeometry(.125, 28).rotateX(-Math.PI / 2), mat({ map: tex, rough: .3, uniforms: u, head, paint: glow, vary: 0, bump: 0 }), { at: [0, .063, 0], parent: g, shadow: false }); return u; });
	const dial = new THREE.Group(); dial.position.copy(DIAL); world.add(dial);
	mesh(lathe([[.98, 0], [.98, .05], [.94, .09], [.7, .1]], 80), steel, { at: DIAL.toArray(), parent: world });
	{ const s = new THREE.Shape(), n = 30; for (let i = 0; i <= n * 10; i++) { const a = i / (n * 10) * Math.PI * 2, r = .83 + .028 * Math.cos(a * n); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const blue = mat({ color: BLUE, rough: .3, vary: .05, bump: .06, clearcoat: .7, clearcoatRoughness: .15 });
		mesh(plate(s, .4, .06), blue, { at: [0, .46, 0], parent: dial }); mesh(lathe([[0, .52], [.4, .51], [.62, .485], [.69, .45]], 64), mat({ color: 0x3d6ff5, rough: .22, vary: .03, bump: .04, clearcoat: .8, clearcoatRoughness: .1 }), { parent: dial });
		const grip = roundRect(THREE.Shape, 0, 0, .4, 1.66, .2); mesh(plate(grip, .46, .09), mat({ color: CREAM, rough: .32, vary: .03, bump: .06, clearcoat: .6, clearcoatRoughness: .2 }), { at: [0, .9, 0], parent: dial }); mesh(plate(roundRect(THREE.Shape, 0, .5, .1, .44, .05), .04, .015), mat({ color: 0xe8359e, rough: .3, vary: 0 }), { at: [0, .92, 0], parent: dial }); }
	const bars = Array.from({ length: 7 }, (_, i) => { const c = new THREE.Color(0xf052b4).lerp(new THREE.Color(BLUE), i / 6), x = DIAL.x + (i - 3) * .335; mesh(new THREE.TorusGeometry(.145, .03, 10, 32).rotateX(Math.PI / 2), mat({ color: 0xfff1cf, rough: .4 }), { at: [x, DEEP, -4.5], parent: world }); return mesh(new THREE.CapsuleGeometry(.12, .9, 8, 24).translate(0, -.57, 0), mat({ color: c, rough: .25, vary: .03, bump: .03, clearcoat: .6, clearcoatRoughness: .12 }), { at: [x, 0, -4.5], parent: world }); });
	const peaks = [.42, .62, .85, 1.0, .8, .95, .6];

	/* ---- 2. loading: a brass spinning top and its string ---- */
	const spinRate = 8.55 * 2 * Math.PI, spinAt = t => { const u = t - GRAB - .06; return u < 0 ? 0 : u < .3 ? spinRate * u * u / .6 : spinRate * (u - .15); };
	const topLean = new THREE.Group(), topSpin = new THREE.Group(); topLean.position.copy(TOP); topLean.add(topSpin); world.add(topLean);
	const brass = mat({ color: 0xe0a437, metal: 1, rough: .2, vary: .1, roughVary: .18, bump: .06, scale: 5, paint: 'float gr = abs(fract(kitP.y * 9.) - .5); rough_ += .25 * smoothstep(.44, .5, gr); diffuseColor.rgb *= 1. - .55 * smoothstep(.43, .5, gr); height += sin(kitP.y * 420.) * .25;' });
	mesh(lathe([[0, 0], [.03, .015], [.045, .07], [.05, .17]], 24), steel, { parent: topSpin });
	mesh(lathe([[.05, .15], [.11, .2], [.32, .4], [.55, .62], [.74, .82], [.82, .98], [.81, 1.06], [.78, 1.1]], 96, 50), brass, { parent: topSpin });
	mesh(lathe([[.785, 1.085], [.76, 1.15], [.62, 1.24], [.44, 1.3], [.27, 1.33], [.16, 1.36]], 96, 40), mat({ color: 0xffffff, rough: .18, vary: .02, bump: .02, clearcoat: 1, clearcoatRoughness: .05, paint: `float ra = length(kitP.xz), sa = fract((atan(kitP.z, kitP.x) / 6.28318 + ra * .75) * 3.); float e = fwidth(ra * 2.) + .012; vec3 k = mix(vec3(.93, .1, .42), vec3(.98, .9, .72), smoothstep(-e, e, abs(sa - .5) - .25)); diffuseColor.rgb = mix(k, vec3(.95, .55, .06), smoothstep(.72, .73, ra));` }), { parent: topSpin });
	mesh(lathe([[.17, 1.34], [.12, 1.42], [.115, 1.55], [.19, 1.62], [.21, 1.7], [.15, 1.77], [0, 1.79]], 48, 40), brass, { parent: topSpin });
	const yarn = mat({ color: 0xe9318f, rough: .75, bump: 1, scale: 14, vary: .1, paint: '' }), wound = []; for (let i = 0; i <= 260; i++) { const u = i / 260, y = mix(.76, .3, u), a = -u * 6.5 * 6.283; const r = mix(.68, .215, u) + .035; wound.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
	const windings = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wound), 520, .034, 8), yarn, { parent: topSpin }), windCount = windings.geometry.index.count;
	const ringPaint = (n, on, off) => `float an = fract(atan(kitP.x, kitP.z * -1.) / 6.28318 + 1.), sg = an * ${n}.; float cell = floor(sg) / ${n}., gap = smoothstep(.36, .42, abs(fract(sg) - .5)); float li = smoothstep(cell - .02, cell + .02, prog) * step(.001, prog) * (1. - gap); diffuseColor.rgb = mix(${off}, vec3(.03, .04, .1), gap) * (1. - .7 * li); glow = ${on} * li * (1. + boost);`;
	const loadU = { prog: { value: 0 }, boost: { value: 0 } }, doneU = { prog: { value: 0 }, boost: { value: 0 } };
	mesh(lathe([[1.02, 0], [1.03, .05], [1.07, .07], [1.17, .07], [1.21, .05], [1.22, 0]], 120), mat({ color: 0xffffff, rough: .3, vary: 0, bump: 0, uniforms: loadU, head: 'uniform float prog, boost;', paint: ringPaint(24, 'vec3(1.7, .66, .03)', 'vec3(.07, .16, .55)') }), { at: TOP.toArray(), parent: world });
	mesh(lathe([[0, .035], [.12, .02], [.3, .045], [.36, .04], [.38, 0]], 48), steel, { at: TOP.toArray(), parent: world });
	// The string is worked out in advance: straight while it unwinds, then a loose chain that follows the bead.
	const bead = mesh(new THREE.SphereGeometry(.17, 32, 24), mat({ color: YELLOW, rough: .2, vary: .03, bump: .03, clearcoat: 1, clearcoatRoughness: .08 }), { parent: world });
	const B0 = V(2.42, .16, -1.72), beadAt = t => { if (t < GRAB) return B0.clone(); const a = clamp((t - GRAB) / (FREE - GRAB)), p = B0.clone().lerp(V(2.3, 1.5, 1.15), easeIn(a, 1.8)); if (t > FREE) { const u = t - FREE; p.add(V(5.4 * u + 9 * u * u, 2.6 * u - 8.5 * u * u, 6.5 * u - 9 * u * u)); if (u > .36) { p.set(2.3 + 5.4 * .36 + 9 * .13 + 1.6 * (1 - Math.exp(-(u - .36) * 5)), 0, 2.3); } p.y = Math.max(-PANEL.h + .08, p.y); if (u > .36) p.y = -PANEL.h + .08; } return p; };
	const N = 28, FPS = 120, tie = V(TOP.x + .5, .32, TOP.z + .3), sim = []; {
		const now = Array.from({ length: N }, (_, i) => beadAt(FREE).lerp(tie, i / (N - 1))), before = Array.from({ length: N }, (_, i) => beadAt(FREE - 1 / 480).lerp(tie, i / (N - 1))), seg = now[0].distanceTo(now[1]);
		for (let k = 0; k < 8 * 480; k++) { const t = FREE + k / 480; if (k % 4 === 0) sim.push(Float32Array.from(now.flatMap(p => [p.x, p.y, p.z]))); if (t > 5) break;
			for (let i = 1; i < N; i++) { const v = now[i].clone().sub(before[i]).multiplyScalar(.9965); before[i].copy(now[i]); now[i].add(v); now[i].y -= 14 / 480 / 480; }
			now[0].copy(beadAt(t + 1 / 480)); for (let r = 0; r < 14; r++) for (let i = 1; i < N; i++) { const d = now[i].clone().sub(now[i - 1]), l = d.length(), c = d.multiplyScalar((l - seg) / l); if (i === 1) now[i].sub(c); else { now[i].addScaledVector(c, -.5); now[i - 1].addScaledVector(c, .5); } }
			for (const p of now) { const g = Math.abs(p.x) < 3.25 ? .05 : -PANEL.h; if (p.y < g && p.y > g - .4) p.y = g; } } }
	const line = mesh(new THREE.BufferGeometry(), yarn, { parent: world }); line.frustumCulled = false;
	const setString = t => { const p = []; if (t < FREE) { const b = beadAt(t), sag = .06 * smooth(GRAB + .05, GRAB, t); for (let i = 0; i < N; i++) { const u = i / (N - 1), q = b.clone().lerp(tie, u); q.y -= Math.sin(u * 3.14) * sag; p.push(q); } } else { const f = Math.min(sim.length - 1.001, (t - FREE) * FPS), a = sim[Math.floor(f)], b = sim[Math.floor(f) + 1], k = f % 1; for (let i = 0; i < N; i++) p.push(V(mix(a[i * 3], b[i * 3], k), mix(a[i * 3 + 1], b[i * 3 + 1], k), mix(a[i * 3 + 2], b[i * 3 + 2], k))); } line.geometry.dispose(); line.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 90, .034, 8); bead.position.copy(p[0]); };

	/* ---- 3. menu: a matchbox; its three matches are the three lines ---- */
	const L = 2.5, D = 1.62, H = .62, box = new THREE.Group(), tray = new THREE.Group(); box.position.copy(BOX); world.add(box); box.add(tray);
	const card = mat({ color: 0x2150dd, rough: .7, vary: .06, bump: .35, scale: 10 }), kraft = mat({ color: 0xe9c48c, rough: .85, vary: .1, bump: .4, scale: 10 });
	{ const s = roundRect(THREE.Shape, 0, 0, D, H, .035); s.holes.push(roundRect(THREE.Path, 0, 0, D - .07, H - .07, .02)); mesh(new THREE.ExtrudeGeometry(s, { depth: L - .02, bevelSize: .008, bevelThickness: .01, bevelSegments: 2 }).translate(0, 0, -L / 2 + .01).rotateY(Math.PI / 2), card, { at: [0, H / 2 + .012, 0], parent: box }); }
	const cover = picture(1280, 830, (c, w, h) => { c.fillStyle = '#f5e9cc'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.roundRect(34, 34, w - 68, h - 68, 40); c.clip(); c.fillStyle = '#2150dd'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * .56);
		for (let i = 0; i < 28; i++) { c.fillStyle = i % 2 ? '#f9cf45' : '#ef6cbf'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 900, i * Math.PI / 14, (i + 1) * Math.PI / 14); c.fill(); } c.fillStyle = '#2150dd'; c.beginPath(); c.arc(0, 0, 292, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = '#f5e9cc'; c.stroke();
		const drop = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -250 * k); c.bezierCurveTo(40 * k, -130 * k, 165 * k, -60 * k, 165 * k, 70 * k); c.bezierCurveTo(165 * k, 175 * k, 90 * k, 225 * k, 0, 225 * k); c.bezierCurveTo(-90 * k, 225 * k, -165 * k, 175 * k, -165 * k, 70 * k); c.bezierCurveTo(-165 * k, -20 * k, -60 * k, -90 * k, 0, -250 * k); c.fill(); }; drop(1, '#ff7a2e'); c.save(); c.translate(0, 50); drop(.72, '#ffd24a'); c.restore();
		c.fillStyle = '#15182a'; for (const x of [-48, 48]) { c.beginPath(); c.ellipse(x, 62, 15, 21, 0, 0, 7); c.fill(); } c.lineWidth = 13; c.lineCap = 'round'; c.strokeStyle = '#15182a'; c.beginPath(); c.arc(0, 92, 36, .35, Math.PI - .35); c.stroke(); c.restore();
		c.fillStyle = '#f5e9cc'; for (const x of [150, w - 150]) for (let i = 0; i < 8; i++) { c.save(); c.translate(x, 150); c.rotate(i * Math.PI / 4); c.beginPath(); c.ellipse(0, -44, 15, 34, 0, 0, 7); c.fill(); c.restore(); } });
	const worn = 'float wr = smoothstep(.78, .86, kf(kitP * 9.1 + 4.) + .22 * smoothstep(.6, .8, abs(kitP.z)) + .2 * smoothstep(1.05, 1.24, abs(kitP.x))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85, .78, .62), wr * .5);';
	mesh(new THREE.PlaneGeometry(L - .02, D - .05).rotateX(-Math.PI / 2), mat({ map: cover, rough: .5, vary: .06, bump: .25, scale: 10, paint: worn, clearcoat: .25, clearcoatRoughness: .4 }), { at: [0, H + .024, 0], parent: box }).castShadow = false;
	const striker = mat({ color: 0x4a2722, rough: .95, bump: 1.6, scale: 16, vary: .5, paint: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .45, .36), smoothstep(.62, .8, kn(vec3(kitP.x * 2.2, kitP.y * 60., 1.))) * .7);' }); mesh(new THREE.PlaneGeometry(L - .16, H - .16), striker, { at: [0, H / 2 + .01, D / 2 + .0095], parent: box });
	const trayU = { warm: { value: 0 } }, inside = mat({ color: 0x3b1763, rough: .8, bump: .3, scale: 10, uniforms: trayU, head: 'uniform float warm;', paint: 'glow = vec3(1.1, .26, .03) * warm * (.06 + smoothstep(-.7, 1.1, kitP.x));' });
	const TL = L - .06, TD = D - .11, TH = .46; mesh(new RoundedBoxGeometry(TL, .04, TD, 2, .01), inside, { at: [0, .075, 0], parent: tray });
	for (const s of [-1, 1]) { mesh(new RoundedBoxGeometry(TL, TH, .04, 2, .012), kraft, { at: [0, .06 + TH / 2, s * (TD / 2 - .02)], parent: tray }); mesh(new RoundedBoxGeometry(.04, TH, TD, 2, .012), s > 0 ? card : kraft, { at: [s * (TL / 2 - .02), .06 + TH / 2, 0], parent: tray }); }
	{ const c = new THREE.CatmullRomCurve3([V(0, .0, 0), V(.13, .04, 0), V(.27, 0, 0), V(.13, -.05, 0), V(0, -.03, 0)]).getPoints(30), s = new THREE.Shape(); const up = c.map(p => [p.x, p.y]); s.moveTo(...up[0]); up.forEach(p => s.lineTo(...p)); up.slice().reverse().forEach(([x, y]) => s.lineTo(x * .9 + .008, y * .72 - .003)); mesh(new THREE.ExtrudeGeometry(s, { depth: .34, bevelSize: .004, bevelThickness: .004 }).translate(0, 0, -.17), mat({ color: 0xffd23e, rough: .5, side: THREE.DoubleSide }), { at: [TL / 2, .33, 0], parent: tray }); }
	const wood = mat({ color: 0xf0cf96, rough: .75, bump: .5, scale: 5, stretch: [.4, 5, 5], vary: .22 }), flameU = [], flames = [];
	const matches = [-.44, 0, .44].map((z, i) => { const g = new THREE.Group(); g.position.z = z; tray.add(g); const u = { on: { value: 0 } }; flameU.push(u);
		mesh(new RoundedBoxGeometry(1.42, .1, .1, 2, .012), wood, { at: [.2, 0, 0], parent: g }); mesh(new THREE.SphereGeometry(.115, 24, 18), mat({ color: 0xd81e58, rough: .6, bump: .8, scale: 14, uniforms: u, head: 'uniform float on;', paint: 'glow = vec3(2.2, .5, .06) * on; diffuseColor.rgb *= 1. - .6 * on;' }), { at: [.9, .01, 0], size: [1.35, 1, 1], parent: g });
		const f = mesh(lathe([[0, 0], [.07, .03], [.115, .13], [.1, .24], [.05, .38], [.015, .5], [0, .54]], 28, 30), mat({ color: 0x000000, vary: 0, bump: 0, rough: 1, vertex: `float hy = position.y; transformed.x += sin(uTime * 19. + hy * 9. + ${i}.) * .07 * hy; transformed.z += sin(uTime * 15. + hy * 8. + ${i * 2}.) * .07 * hy;`, paint: 'float fy = kitP.y / .54, fr = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.); glow = mix(vec3(3.4, 1.9, .4), vec3(2.7, .42, .02), smoothstep(.25, .95, fy + .5 * (1. - fr))); glow = mix(vec3(.5, .8, 3.), glow, smoothstep(.0, .2, fy));' }), { at: [.93, .06, 0], parent: g, shadow: false }); flames.push(f); return g; });
	const fire = new THREE.PointLight(0xffa040, 0, 5, 1.8); fire.position.set(.85, 1.0, 0); tray.add(fire);

	/* ---- 4. pay: a clay piggy bank swallows a coin ---- */
	const YAW = -.52, pig = new THREE.Group(); pig.position.copy(PIG); pig.rotation.y = YAW; world.add(pig); const RX = .98, RY = .76, RZ = .8, CY = .98;
	const CLAY = 'diffuseColor.rgb *= .92 + .16 * kn(vec3(kitP.y * 26., 0., kitP.x * .7)); height += .35 * kn(vec3(1., kitP.y * 30., 2.));';
	const clay = (o = {}) => mat({ color: 0xcf5f2c, rough: .72, vary: .16, bump: .5, scale: 5, roughVary: .15, ...o, paint: CLAY + (o.paint ?? '') });
	mesh(new THREE.SphereGeometry(1, 72, 52).scale(RX, RY, RZ), clay({ head: 'float petal(vec2 p, float n, float s){ float a = atan(p.y, p.x), r = length(p); return smoothstep(.012, -.012, r - s * (.55 + .45 * abs(cos(a * n * .5)))); }\nfloat dots(float a, float n, float d, float r){ return smoothstep(r + .008, r - .008, length(vec2((fract(a * n) - .5) * 5.2 / n, d))); }', paint: `
		vec3 CR = vec3(.96, .86, .66), PK = vec3(.93, .16, .5), BL = vec3(.04, .13, .7); vec3 p = kitP; vec2 f = p.xy - vec2(-.16, .02); if (abs(p.z) > .3) { float r = length(f); diffuseColor.rgb = mix(diffuseColor.rgb, CR, petal(f, 8., .34)); diffuseColor.rgb = mix(diffuseColor.rgb, PK, petal(f, 8., .23)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.97, .62, .06), smoothstep(.085, .07, r)); float da = atan(f.y, f.x) / 6.28318 + .5; diffuseColor.rgb = mix(diffuseColor.rgb, CR, smoothstep(.034, .022, length(vec2((fract(da * 18.) - .5) * .15, r - .43)))); }
		float an = atan(p.z, p.y) / 6.28318 + .5; float nk = p.x - .46; diffuseColor.rgb = mix(diffuseColor.rgb, BL, smoothstep(.055, .045, abs(nk))); diffuseColor.rgb = mix(diffuseColor.rgb, CR, dots(an, 26., nk, .026)); diffuseColor.rgb = mix(diffuseColor.rgb, CR, smoothstep(.016, .008, abs(abs(nk) - .075)));
		if (p.y > .3) { float sl = length(vec2(max(abs(p.x + .04) - .42, 0.), p.z)); diffuseColor.rgb = mix(diffuseColor.rgb, CR, smoothstep(.115, .1, sl)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .004, .002), smoothstep(.062, .05, sl)); height -= smoothstep(.07, .05, sl) * 4.; }
		vec3 ck = p - vec3(.74, .0, sign(p.z) * .50); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .2, .38), .8 * smoothstep(.15, .07, length(ck)));` }), { at: [0, CY, 0], parent: pig });
	mesh(lathe([[0, .2], [.2, .2], [.265, .17], [.28, .1], [.27, -.1]], 48).rotateZ(-Math.PI / 2), clay({ color: 0xdf7038 }), { at: [.95, CY - .02, 0], parent: pig }); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.052, 16, 12), mat({ color: 0x2a0d06, rough: .9 }), { at: [1.15, CY, s * .095], size: [.3, 1.3, 1], parent: pig, shadow: false });
	const ears = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(.52, CY + .56, s * .38); g.rotation.set(s * .5, 0, -.35); pig.add(g); mesh(lathe([[.2, 0], [.19, .12], [.13, .26], [.045, .38], [0, .4]], 32, 24), clay(), { size: [.42, 1, 1.0], parent: g }); mesh(lathe([[.13, .02], [.12, .12], [.07, .25], [0, .31]], 24, 20), mat({ color: 0xee6a96, rough: .7 }), { at: [.045, .02, 0], size: [.38, 1, 1], parent: g }); return g; });
	for (const x of [-.48, .46]) for (const s of [-1, 1]) mesh(lathe([[0, 0], [.15, 0], [.17, .03], [.19, .2], [.24, .48]], 32), clay(), { at: [x, 0, s * .38], parent: pig });
	{ const c = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * 9.5; c.push(V(-.93 - u * .3, CY + .12 + Math.sin(a) * .1 * u ** .4, Math.cos(a) * .1 * u ** .4)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 90, .042, 10), clay(), { parent: pig }); }
	const eyes = [-1, 1].map(s => { const g = new THREE.Group(), d = V(.76, .38, s * .47); d.multiplyScalar(1 / Math.hypot(d.x / RX, d.y / RY, d.z / RZ)); g.position.copy(d).add(V(0, CY, 0)); g.lookAt(g.position.clone().add(V(d.x / RX ** 2, d.y / RY ** 2 * .6, d.z / RZ ** 2))); pig.add(g); const o = new THREE.Group(); g.add(o); mesh(new THREE.SphereGeometry(.105, 28, 20), mat({ color: 0x08070a, rough: .08, bump: 0, vary: 0, clearcoat: 1 }), { size: [.92, 1.15, .6], parent: o }); mesh(new THREE.SphereGeometry(.032, 12, 10), mat({ color: 0xffffff, bump: 0, vary: 0, paint: 'glow = vec3(1.4);' }), { at: [-.03, .05, .056], parent: o, shadow: false }); const c = mesh(new THREE.TorusGeometry(.095, .026, 10, 24, Math.PI), mat({ color: 0x120a08, rough: .4, bump: 0 }), { at: [0, -.04, .02], parent: g }); return { o, c }; });
	const coinArt = picture(512, 512, (c, w) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, w); c.filter = 'blur(5px)'; c.translate(256, 256); c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 226, 0, 7); c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.save(); c.rotate(i * Math.PI / 20); c.beginPath(); c.arc(0, -196, 7, 0, 7); c.fill(); c.restore(); } c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 66 : 148, a = i * Math.PI / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 22; c.stroke(); c.fill(); }, { data: true });
	const coin = new THREE.Group(), coinTilt = new THREE.Group(); world.add(coin); coin.add(coinTilt); const gold = mat({ color: 0xffbf3a, metal: 1, rough: .22, bump: .05, vary: .05 }), relief = mat({ color: 0xffbf3a, metal: 1, rough: .25, bump: 1.5, scale: 1, vary: 0, uniforms: { art: { value: coinArt } }, head: 'uniform sampler2D art;', paint: 'float ar = texture2D(art, kitP.xz / .8 + .5).r; height = ar; rough_ = mix(.36, .14, ar); diffuseColor.rgb *= mix(.72, 1.1, ar);' });
	mesh(lathe([[0, -.04], [.385, -.04], [.42, -.028], [.42, .028], [.385, .04], [0, .04]], 64), gold, { parent: coinTilt }); for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(.385, 48).rotateX(-s * Math.PI / 2), relief, { at: [0, s * .0415, 0], parent: coinTilt, shadow: false });
	const COIN0 = V(-.56, DEEP + .05, 4.22), SLOT = V(-.04, 0, 0).applyAxisAngle(V(0, 1, 0), YAW).add(PIG).setY(DEEP + CY + RY);
	const setCoin = t => { const u = (t - FLICK) / (COIN - FLICK), v = clamp(u), p = COIN0.clone().lerp(SLOT.clone().add(V(0, .4, 0)), v); p.y += 4 * 1.75 * v * (1 - v); if (u > 1) p.y -= (t - COIN) * 11; coin.position.copy(p); coin.rotation.y = mix(0, YAW, smooth(0, .8, v)); coinTilt.rotation.x = v * Math.PI * 4.5; coin.visible = t < COIN + .14; };

	/* ---- 5. done: a big jelly button ---- */
	const JR = 1.0, JH = .86, RINGS = 40, TURNS = 88, jelly = new THREE.Group(); jelly.position.copy(JELLY); world.add(jelly);
	mesh(lathe([[1.1, 0], [1.11, .07], [1.15, .1], [1.25, .1], [1.29, .07], [1.3, 0]], 120), mat({ color: 0xffffff, rough: .3, vary: 0, bump: 0, uniforms: doneU, head: 'uniform float prog, boost;', paint: ringPaint(28, 'vec3(1.7, .1, .75)', 'vec3(.93, .87, .74)') }), { at: JELLY.toArray(), parent: world });
	mesh(new THREE.CylinderGeometry(1.0, 1.0, .03, 64), mat({ color: 0xffe9f6, rough: .4 }), { at: [0, .015, 0], parent: jelly });
	const jelGeo = new THREE.BufferGeometry(), jp = new Float32Array((RINGS + 1) * (TURNS + 1) * 3), jn = new Float32Array(jp.length), idx = []; for (let i = 0; i < RINGS; i++) for (let j = 0; j < TURNS; j++) { const a = i * (TURNS + 1) + j, b = a + TURNS + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
	jelGeo.setIndex(idx); jelGeo.setAttribute('position', new THREE.BufferAttribute(jp, 3)); jelGeo.setAttribute('normal', new THREE.BufferAttribute(jn, 3));
	const jelU = { pulse: { value: 0 } }, jell = mat({ color: 0xffc9ea, rough: .06, vary: 0, bump: .02, roughVary: .03, transmission: 1, thickness: 1.1, ior: 1.36, attenuationColor: new THREE.Color(0xf0309c), attenuationDistance: 1.3, clearcoat: 1, clearcoatRoughness: .03, uniforms: jelU, head: 'uniform float pulse;', paint: 'glow = vec3(1., .12, .5) * (.05 + pulse) * (.4 + .6 * smoothstep(.9, 0., kitP.y));' });
	const jel = mesh(jelGeo, jell, { parent: jelly }); jelGeo.boundingSphere = new THREE.Sphere(V(0, .5, 0), 1.7); film.renderer.transmissionResolutionScale = .5;
	const press = t => t < HIT ? 1 : t < POP ? mix(1, .4, easeOut((t - HIT) / .06)) + .015 * Math.sin(t * 190) : 1 - .6 * Math.exp(-4.4 * (t - POP)) * Math.cos(2 * Math.PI * 3.3 * (t - POP)), dentAt = t => t < HIT ? 0 : t < POP ? .16 * easeOut((t - HIT) / .05) : .16 * Math.exp(-14 * (t - POP));
	const setJelly = t => { const k = press(t) + .012 * Math.sin(t * 5), wide = k ** -.42, u = t - POP, ripple = u > 0 ? .055 * Math.exp(-3.6 * u) : 0, pts = []; const dent = dentAt(t);
		for (let i = 0; i <= RINGS; i++) { const a = i / RINGS * Math.PI / 2, s = Math.sin(a) ** .72, c = Math.cos(a) ** .68; let r = JR * s * wide, y = JH * c * k; y -= dent * Math.exp(-((r / .3) ** 2)) - dent * .3 * Math.exp(-(((r - .55) / .22) ** 2)); y += ripple * Math.cos(s * 9 - u * 30) * (1 - s ** 4); r += ripple * .8 * Math.sin(c * 6 - u * 30) * c; pts.push([Math.max(0, r), Math.max(.03, y)]); }
		for (let i = 0; i <= RINGS; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(RINGS, i + 1)]; let nx = a[1] - b[1], ny = b[0] - a[0]; if (i === 0) { nx = 0; ny = 1; } const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
			for (let j = 0; j <= TURNS; j++) { const q = j / TURNS * Math.PI * 2, o = (i * (TURNS + 1) + j) * 3, C = Math.cos(q), S = Math.sin(q); jp[o] = pts[i][0] * C; jp[o + 1] = pts[i][1]; jp[o + 2] = pts[i][0] * S; jn[o] = nx * C; jn[o + 1] = ny; jn[o + 2] = nx * S; } }
		jelGeo.attributes.position.needsUpdate = jelGeo.attributes.normal.needsUpdate = true; return pts[0][1]; };
	const tickU = { on: { value: 0 } }, tick = new THREE.Group(); jelly.add(tick);
	{ const s = new THREE.Shape(), w = .1, P = [[-.42, .02], [-.13, -.27], [.45, .33]], o = (a, b, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d * w * k, (b[0] - a[0]) / d * w * k]; }, n1 = o(P[0], P[1], 1), n2 = o(P[1], P[2], 1), a1 = Math.atan2(n1[1], n1[0]), a2 = Math.atan2(n2[1], n2[0]);
		const cr = (a, b, d1, d2) => { const t = ((b[0] - a[0]) * d2[1] - (b[1] - a[1]) * d2[0]) / (d1[0] * d2[1] - d1[1] * d2[0]); return [a[0] + d1[0] * t, a[1] + d1[1] * t]; }; const inner = cr([P[0][0] + n1[0], P[0][1] + n1[1]], [P[1][0] + n2[0], P[1][1] + n2[1]], [P[1][0] - P[0][0], P[1][1] - P[0][1]], [P[2][0] - P[1][0], P[2][1] - P[1][1]]);
		s.moveTo(...inner); s.lineTo(P[2][0] + n2[0], P[2][1] + n2[1]); s.absarc(...P[2], w, a2, a2 - Math.PI, true); s.lineTo(P[1][0] - n2[0], P[1][1] - n2[1]); s.absarc(...P[1], w, a2 - Math.PI, a1 - Math.PI, true); s.lineTo(P[0][0] - n1[0], P[0][1] - n1[1]); s.absarc(...P[0], w, a1 - Math.PI, a1 - 2 * Math.PI, true);
		mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 12 }), mat({ color: 0xffffff, rough: .4, vary: 0, bump: 0, uniforms: tickU, head: 'uniform float on;', paint: 'glow = vec3(1., .96, .9) * (.12 + on);' }), { parent: tick }); tick.scale.setScalar(1.12); }

	/* ---- the party: beads thrown out by the jelly, worked out in advance ---- */
	const R = rng(21), COUNT = 110, beads = Array.from({ length: COUNT }, () => { const a = R() * 6.283, v = 1.2 + 3.6 * R(), r = .055 + .075 * R() ** 2; return { r, wait: .16 * R() ** 1.5, p: V(JELLY.x + Math.cos(a) * (.5 + .5 * R()), .1 + .5 * R(), JELLY.z + Math.sin(a) * (.5 + .5 * R())), v: V(Math.cos(a) * v - .9, 3 + 8 * R(), Math.sin(a) * v - 1.9), path: [] }; });
	const posts = [[DIAL.x, DIAL.z, .95, .9], [TOP.x, TOP.z, .8, 1.6], [PIG.x, PIG.z, 1.0, 1.65], [JELLY.x, JELLY.z, 1.12, .75]], ground = (x, z) => trays.some(t => Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2) ? DEEP : Math.abs(x) < PANEL.w / 2 && Math.abs(z) < PANEL.d / 2 ? 0 : -PANEL.h - .1;
	for (const b of beads) for (let k = 0; k < 2.6 * 240; k++) { if (k % 2 === 0) b.path.push(b.p.x, b.p.y, b.p.z); b.v.y -= 13 / 240; b.p.addScaledVector(b.v, 1 / 240); const g = ground(b.p.x, b.p.z) + b.r; if (b.p.y < g) { if (g - b.p.y > .1) { b.p.x -= b.v.x / 120; b.p.z -= b.v.z / 120; b.v.x *= -.4; b.v.z *= -.4; } b.p.y = Math.max(b.p.y, ground(b.p.x, b.p.z) + b.r); b.v.y = Math.abs(b.v.y) * .46; if (b.v.y < .25) b.v.y = 0; b.v.x *= .8; b.v.z *= .8; }
		for (const [x, z, r, h] of posts) { const dx = b.p.x - x, dz = b.p.z - z, d = Math.hypot(dx, dz), m = r + b.r; if (b.p.y < h && d < m && k > 60) { b.p.x = x + dx / d * m; b.p.z = z + dz / d * m; const n = (b.v.x * dx + b.v.z * dz) / d; if (n < 0) { b.v.x -= 1.5 * n * dx / d; b.v.z -= 1.5 * n * dz / d; } } }
		if (b.p.y < .7 && Math.abs(b.p.x - .0) < 2.6 && Math.abs(b.p.z - BOX.z) < .85) { b.p.z = BOX.z + Math.sign(b.p.z - BOX.z) * .86; b.v.z *= -.4; } }
	const party = many(new THREE.SphereGeometry(1, 20, 14), mat({ color: 0xffffff, rough: .16, vary: 0, bump: 0, clearcoat: 1, clearcoatRoughness: .05 }), beads.map((b, i) => ({ size: b.r, color: [0xf25cb8, 0x2456e6, 0xffcb35, 0xfff3dc, 0xf25cb8][i % 5] })), world), dm = new THREE.Matrix4();
	const setParty = t => { party.visible = t > POP; beads.forEach((b, n) => { const age = t - POP - b.wait, f = clamp(age * 120, 0, b.path.length / 3 - 1.001), i = Math.floor(f), k = f - i, grow = smooth(0, .06, age), s = b.r * Math.max(.001, grow), a = b.path; dm.makeScale(s, s, s).setPosition(mix(a[i * 3], a[i * 3 + 3], k), mix(a[i * 3 + 1], a[i * 3 + 4], k), mix(a[i * 3 + 2], a[i * 3 + 5], k)); party.setMatrixAt(n, dm); }); party.instanceMatrix.needsUpdate = true; };

	/* ---- the cursor ---- */
	const cursor = new THREE.Group(), arrow = new THREE.Group(); cursor.add(arrow); scene.add(cursor); arrow.scale.setScalar(1.08); {
		const P = [[0, 0], [0, -1.16], [.27, -.92], [.44, -1.32], [.64, -1.235], [.475, -.845], [.83, -.82]], s = new THREE.Shape(P.map(p => new THREE.Vector2(...p)));
		const ex = (d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: b, bevelThickness: Math.min(b, .06), bevelSegments: 6 }).translate(0, 0, -d / 2);
		mesh(ex(.1, .085), mat({ color: 0xfffaf0, rough: .25, vary: .02, bump: .02, clearcoat: .8, clearcoatRoughness: .1 }), { parent: arrow }); mesh(ex(.23, .015), mat({ color: INK, rough: .38, vary: .02, bump: .02, clearcoat: .35, clearcoatRoughness: .3 }), { parent: arrow }); arrow.position.set(.09, -.1, 0); }
	const tail = t => { const a = theta(t) + Math.PI; return V(DIAL.x + Math.sin(a) * .72, DEEP + .98, DIAL.z - Math.cos(a) * .72); };
	const slide = t => { const u = (t - PULL) / (OPEN - PULL); return 2.02 * (u < 0 ? 0 : u < 1 ? inout(u) : 1 + .018 * Math.sin((t - OPEN) * 40) * Math.exp(-(t - OPEN) * 14)); };
	const tab = t => V(BOX.x + TL / 2 + .2 + slide(t), .32, BOX.z + .05);
	const top0 = t => { const k = press(t); return JELLY.y + JH * k - dentAt(t); };
	// Each move: from, to, start, end, how high it arcs.
	const fly = (t, a, b, t0, t1, up) => { const u = clamp((t - t0) / (t1 - t0)), e = inout(u) * .75 + u * .25, p = a.clone().lerp(b, e); p.y += up * 4 * u * (1 - u); return p; };
	const REST = V(2.2, .95, 4.55), WAIT = V(1.35, 2.3, 2.9), LAND = 7.15;
	const tip = t => {
		if (t < 1.33) return tail(t); if (t < GRAB) return fly(t, tail(1.33), B0.clone().add(V(0, .17, 0)), 1.33, GRAB, .75);
		if (t < FREE + .03) return beadAt(t).add(V(0, .17, 0)); const let0 = beadAt(FREE + .03).add(V(0, .17, 0));
		if (t < 2.5) return let0.lerp(V(2.75, 1.7, .7), easeOut((t - FREE - .03) / .4)); if (t < PULL - .06) return fly(t, V(2.75, 1.7, .7), tab(0), 2.5, PULL - .06, .1); if (t < OPEN + .06) return tab(t);
		if (t < FLICK - .02) return fly(t, tab(OPEN + .06), COIN0.clone().add(V(.12, .0, .22)), OPEN + .06, FLICK - .02, 1.0 * (1)); const c = COIN0.clone().add(V(.12, 0, .22));
		if (t < 5.02) return c.lerp(V(-.15, 1.25, 4.1), easeOut((t - FLICK + .02) / .45)); if (t < 5.62) return fly(t, V(-.15, 1.25, 4.1), WAIT, 5.02, 5.62, .3);
		if (t < HIT) { const u = (t - 5.62) / (HIT - 5.62), a = WAIT.clone().add(V(0, .45 * Math.sin(clamp(u / .72) * Math.PI / 2), 0)); return a.lerp(V(JELLY.x, top0(HIT - .001), JELLY.z), easeIn(clamp((u - .6) / .4), 2)); }
		if (t < POP) return V(JELLY.x, top0(t), JELLY.z); if (t < LAND) { const u = (t - POP) / (LAND - POP), p = V(JELLY.x, top0(POP), JELLY.z).lerp(REST, u); p.y += 4 * 2.5 * u * (1 - u); return p; }
		return REST.clone().add(V(0, .16 * Math.exp(-(t - LAND) * 5) * -Math.sin((t - LAND) * 16) + .05 * Math.sin((t - LAND) * 3), 0)); };
	const lean = t => { const dive = smooth(5.2, 5.62, t) * (1 - smooth(POP + .1, LAND - .1, t)), click = [GRAB, PULL - .04, FLICK].reduce((s, a) => s + Math.exp(-(((t - a) / .07) ** 2)), 0); return { e: mix(1.58, .3, dive) - .22 * click, roll: mix(0, 2.62, dive) + (t > POP ? -2 * Math.PI * easeOut((t - POP) / (LAND - POP), 1.6) : 0) }; };

	/* ---- light ---- */
	const key = sunLight(scene, V(-.62, 1, .12), 0xfff1dc, 2.9, { radius: 7.2, map: 3072, far: 40 }); key.size = 1.5;
	const pinkFill = new THREE.DirectionalLight(0xff8fd0, .35); pinkFill.position.set(8, 4, 5); scene.add(pinkFill);

	/* ---- camera: one move that swings from control to control and then pulls back ---- */
	const spots = [
		{ at: V(-1.42, .2, -2.95), dist: 12.4, az: -.2, el: .98 }, { at: V(1.45, .45, -2.9), dist: 11.9, az: .2, el: .82, from: 1.28, to: 1.84 }, { at: V(.5, .15, .25), dist: 14.6, az: -.1, el: .9, from: 2.78, to: 3.36 },
		{ at: V(-1.3, .85, 3.2), dist: 12.2, az: .16, el: .72, from: 4.12, to: 4.62 }, { at: V(1.42, .95, 3.05), dist: 12.8, az: -.14, el: .74, from: 5.2, to: 5.72 }, { at: V(0, .1, .3), dist: 24.4, az: .0, el: 1.0, from: POP + .02, to: 7.35 }];
	const view = t => { const c = { at: spots[0].at.clone(), dist: spots[0].dist, az: spots[0].az, el: spots[0].el }; for (const s of spots.slice(1)) { const u = clamp((t - s.from) / (s.to - s.from)), k = s === spots[5] ? easeOut(u, 2.6) : inout(u) * .8 + smooth(0, 1, u) * .2; c.at.lerp(s.at, k); for (const q of ['dist', 'az', 'el']) c[q] = mix(c[q], s[q], k); } return c; };

	// Glossy things take their highlights from the soft boxes alone: the wandering lamps would leave a string of hard dots.
	scene.traverse(o => { const m = o.material; if (!m?.isMeshPhysicalMaterial || m.userData.soft || !(m.clearcoat > 0 || m.roughness < .3)) return; m.userData.soft = true; const make = m.onBeforeCompile, name = m.customProgramCacheKey;
		m.onBeforeCompile = (s, g) => { make(s, g); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular *= .0;\n #ifdef USE_CLEARCOAT\n clearcoatSpecularDirect *= 0.;\n #endif'); }; m.customProgramCacheKey = () => name() + '|soft'; });

	return {
		sound: [
			{ t: 0.25, s: 'latch', gain: 0.7, pitch: 0.9, pan: -0.2 },
			{ t: 0.5, s: 'latch', gain: 0.7, pitch: 0.97, pan: -0.2 },
			{ t: 0.75, s: 'latch', gain: 0.7, pitch: 1.04, pan: -0.2 },
			{ t: 1.0, s: 'latch', gain: 0.7, pitch: 1.11, pan: -0.2 },
			{ t: 1.25, s: 'latch', gain: 0.7, pitch: 1.18, pan: -0.2 },
			{ t: 1.95, s: 'zip', gain: 0.35, pan: 0.2 },
			{ t: 2.05, s: 'purr', gain: 0.3, dur: 1.4, pan: 0.2 },
			{ t: 3.42, s: 'slide', gain: 0.6 },
			{ t: 3.5, s: 'spark', gain: 0.35, pitch: 1.0, pan: 0.2 },
			{ t: 3.75, s: 'spark', gain: 0.35, pitch: 1.12, pan: 0.2 },
			{ t: 4.0, s: 'spark', gain: 0.35, pitch: 1.24, pan: 0.2 },
			{ t: 4.5, s: 'latch', gain: 0.6, pitch: 1.5 },
			{ t: 5.03, s: 'clink', gain: 0.5, pitch: 0.8, pan: -0.15 },
			{ t: 5.1, s: 'knock', gain: 0.5, pitch: 1.3, pan: -0.15 },
			{ t: 5.16, s: 'clink', gain: 0.2, pitch: 0.9, pan: -0.15 },
			{ t: 6.03, s: 'soft', gain: 0.7, pan: 0.1 },
			{ t: 6.05, s: 'boing', gain: 0.5, pan: 0.1 },
			{ t: 6.3, s: 'success', gain: 0.5 },
		], room: 'small',
		music: { style: 'bounce', gain: .42, bpm: 120 },
		duration: 8.5, scene, clear: 0x2f62ee, glow: 1.15, sky: { color: 0xdfe6ff, intensity: .62, radius: 8, map: 1536 }, lamps: [key],
		update(t) {
			const wave = p => t - POP - .05 - Math.hypot(p.x - JELLY.x, p.z - JELLY.z) * .045;          // the pop travels through the panel
			world.position.y = -.07 * Math.exp(-Math.max(0, t - HIT) * 9) * Math.cos(Math.max(0, t - HIT) * 30) * (t > HIT ? 1 : 0);
			dial.rotation.y = -theta(t); dial.position.y = DEEP + bounce(wave(DIAL), .16, .3); const lv = level(t); numbers.forEach((u, i) => { const a = i ? STEPS[i - 1] : -1; u.on.value = (t > a - .03 ? 1 : 0) * (.42 + .9 * Math.exp(-Math.max(0, t - a) * 5) + .8 * Math.exp(-Math.max(0, wave(DIAL)) * 4) * (wave(DIAL) > 0 ? 1 : 0)); });
			bars.forEach((b, i) => { const beat = .5 + .5 * Math.sin(t * 12.566 + i * 1.9), amp = lv / 5; b.position.y = DEEP + .1 + peaks[i] * 1.0 * clamp(amp, 0, 1.2) * (.78 + .3 * beat) + .3 * bounce(wave(DIAL) - i * .02, .6, .34); });
			const sp = spinAt(t); topSpin.rotation.y = -sp; const run = smooth(GRAB + .1, FREE + .15, t), w = wave(TOP), pr = t * 5.2, tilt = mix(.13, .055 + .16 * Math.exp(-Math.max(0, t - FREE) * 2.2) + (w > 0 ? .13 * Math.exp(-w * 2) : 0), run);
			topLean.rotation.set(tilt * Math.cos(pr * run + .6), 0, tilt * Math.sin(pr * run + .6)); topLean.position.set(TOP.x + .05 * run * Math.sin(pr * .5), TOP.y + .02 + bounce(w, .5, .42), TOP.z + .05 * run * Math.cos(pr * .5));
			const left = clamp(1 - (t - GRAB) / (FREE - GRAB) * 1.02); windings.visible = left > .01; windings.geometry.setDrawRange(0, Math.floor(windCount / 48 * left) * 48); setString(t);
			loadU.prog.value = t < FREE ? 0 : clamp(.04 + .98 * inout((t - FREE) / .95) * .6 + .4 * clamp((t - FREE) / .95), 0, 1.03); loadU.boost.value = .9 * Math.exp(-Math.abs(t - 3.0) * 6) + (w > 0 ? Math.exp(-w * 4) : 0) - .25;
			tray.position.x = slide(t); const out = smooth(PULL + .1, OPEN, t), wb = wave(V(BOX.x + 1.5, 0, BOX.z)); box.position.y = DEEP + bounce(wb, .22, .34); matches.forEach((m, i) => { const u = t - FLAMES[i] + .1; m.position.y = .16 + .27 * spring(u, 2.6, 9) * out + bounce(wb - .03 * i, .25, .34); m.rotation.z = .05 * out + .12 * Math.exp(-Math.max(0, u) * 7) * Math.sin(Math.max(0, u) * 24); const on = t < FLAMES[i] ? 0 : 1; flameU[i].on.value = on * (.8 + 1.5 * Math.exp(-(t - FLAMES[i]) * 7)); const k = on * spring(t - FLAMES[i], 3.2, 8) * (1 + .09 * Math.sin(t * 31 + i * 2) + (wb > 0 ? .7 * Math.exp(-wb * 3) : 0)); flames[i].visible = k > .01; flames[i].scale.set(.6 + .4 * k, Math.max(.01, k), .6 + .4 * k); });
			const lit = FLAMES.reduce((s, a) => s + (t < a ? 0 : (1 + .9 * Math.exp(-(t - a) * 7)) / 3), 0); trayU.warm.value = lit * (.62 + .05 * Math.sin(t * 23)); fire.intensity = lit * 5 * (1 + .07 * Math.sin(t * 27));
			setCoin(t); const e = t - COIN, wp = wave(PIG), gulp = e > 0 ? Math.exp(-6 * e) * Math.cos(e * 26) : 0, jump = bounce(e - .2, .34, .32) + bounce(wp, .55, .42), sq = 1 - .2 * gulp - (wp > .42 ? .12 * Math.exp(-(wp - .42) * 8) * Math.cos((wp - .42) * 26) : 0) + .03 * Math.sin(t * 6); pig.position.y = DEEP + jump; pig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); pig.rotation.z = .16 * Math.sin(clamp((e - .2) / .32) * Math.PI) + .1 * Math.sin(clamp(wp / .42) * Math.PI);
			const lookUp = smooth(FLICK, FLICK + .15, t) * (1 - smooth(COIN, COIN + .1, t)); pig.rotation.x = 0; pig.rotation.z += .09 * lookUp; ears.forEach((g, i) => { g.rotation.z = -.35 - .5 * gulp - .35 * Math.sin(clamp(wp / .5) * Math.PI) + .06 * Math.sin(t * 7 + i); }); const happy = t > COIN + .02; eyes.forEach(({ o, c }) => { o.visible = !happy; c.visible = happy; const bl = Math.exp(-(((t - 4.3) / .05) ** 2)); o.scale.set(1 + .18 * lookUp, (1 + .22 * lookUp) * (1 - .9 * bl), 1); });
			const jy = setJelly(t), k = press(t), u = t - POP; tick.position.set(0, .02 + .44 * k, .04); tick.rotation.x = -1.25; const yes = t < POP ? 0 : 1; tickU.on.value = yes * (1.9 + .3 * Math.exp(-u * 3)); jelU.pulse.value = yes * (.06 + .34 * Math.exp(-u * 4)); doneU.prog.value = t < POP ? 0 : clamp(u / .4) * 1.05; doneU.boost.value = yes * 1.0 * Math.exp(-u * 3) - .3; tick.scale.setScalar(1.12 * (yes ? 1 + .3 * Math.exp(-u * 5) * Math.cos(u * 22) : Math.min(1, .6 + .4 * k)));
			setParty(t); const l = lean(t); cursor.position.copy(tip(t)); cursor.rotation.set(-l.e, 0, l.roll);
		},
		camera(t) { const c = view(t), az = c.az + .05 * Math.sin(t * .9) + (t > 7.2 ? .012 * (t - 7.2) : 0), ce = Math.cos(c.el), s = shake(t, HIT, .13, 12, 8).add(shake(t, OPEN, .025)).add(shake(t, COIN, .035)).add(drift(t, .02, 1.6)); const eye = V(Math.sin(az) * ce, Math.sin(c.el), Math.cos(az) * ce).multiplyScalar(c.dist * (1 - .012 * t * 0)).add(c.at).add(s); return { eye, target: c.at.clone().addScaledVector(s, .6), fov: 30, roll: -.035 * Math.sin(t * .9), aperture: .13, focus: c.dist - .35 }; },
		grade: t => ({ exposure: .74, bloom: .26, vignette: .34, saturation: 1.14, contrast: 1.1, grain: .018, lift: [.004, .004, .012] }),
	};
};
