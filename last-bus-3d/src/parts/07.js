import * as THREE from 'three';
import { brassLamp, frame, lampLight } from '../props.js';
import { footprints } from '../inside.js';
import { between, combed, own, sit, stroll } from '../moves.js';
import { painting, plain, surface } from '../room.js';
import { scatter } from '../shore.js';
import { fbm2, loadTexture, mix, noise2, rng, smooth } from '../util.js';
import { band, brakeDust, dust, emptyLoop, hipsOf, kneel, loosen } from './07-things.js';

// Part 7, Ten Locked Doors. One shot for every line of plan/07.json.
const V = (...a) => new THREE.Vector3(...a);
const dawn = o => ({ set: 'lake', opt: { sky: 'dawn' }, ...o }), road = o => ({ set: 'road', opt: { sky: 'dawn' }, ...o });
const ruin = o => ({ set: 'lake', opt: { sky: 'day', ruined: true }, shadow: 16, ...o }), inside = (kind, time, o) => ({ set: 'house', opt: { kind, time }, ...o });
/** A point in front of house n: x to the right, z out from the middle of the house, `up` above the ground. */
const F = (n, x, z, up = 0) => (p, t, w) => w.front(n, x, z, up).toArray();
/** The same, moving from one to the other. */
const FF = (n, a, b, ease = k => k * k * (3 - 2 * k)) => (p, t, w) => { const k = ease(p), A = w.front(n, ...a), B = w.front(n, ...b); return A.lerp(B, k).toArray(); };
const out = (w, n) => w.houses[n - 1].turn;
/** Lights: by day only the bulb of house ten burns. */
const day = w => { w.night(9, 0); };
let L, T, D, go;

/** Once for each copy of the dead village: grass in the steps, a wet step at house ten, cracks in the stove. */
async function dead(w) {
	day(w); w.mist = .30; w.exposure = 1.75; if (w.grown) return; w.grown = true;
	const r = rng(71), grass = []; for (let n = 1; n <= 9; n++) for (let i = 0; i < 17; i++) { const x = -1.85 + 1.8 * r(), row = i % 3, p = w.houses[n - 1].local(V(x, [.18, .02, -.05][row], [2.44, 2.95, 3.42][row] + .05 * r())); grass.push([p.x, p.y, p.z, .55 + .75 * r(), r() * 6.3]); }
	await scatter(w.air, 'grass_medium_01', grass, [.74, .72, .42]);
	const water = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .62).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x14110d, roughness: .13, transparent: true, opacity: .66, depthWrite: false })), h = w.houses[9]; water.position.set(-.95, .193, 2.63); water.receiveShadow = true; h.group.add(water); const low = water.clone(); low.scale.set(1.15, 1, .62); low.position.set(-.95, .036, 3.17); h.group.add(low);
	h.group.add(new THREE.Mesh(new THREE.BoxGeometry(4.3, .05, 3.5), plain(0x3a2c20, .95)).translateY(2.79)); const straw = new THREE.Mesh(new THREE.CircleGeometry(.105, 24).rotateX(-Math.PI / 2), plain(0x2e2417, 1)); straw.position.y = .032; straw.receiveShadow = true; w.stove.add(straw);
	const crack = plain(0x15110d, 1), room = w.room; for (const a of [2.8, 3.9, 5.2, 6.5]) { const pts = [0, 1, 2, 3, 4].map(k => [(.285 + .010) * Math.cos(a + .05 * Math.sin(k * 2.4 + a)), .02 + k * .052, (.285 + .010) * -Math.sin(a + .05 * Math.sin(k * 2.4 + a))]); room.pipe(pts, .0021, crack, { parent: w.stove, tension: 0 }); room.pipe([[.29 * Math.cos(a), .226, -.29 * Math.sin(a)], [.22 * Math.cos(a + .06), .228, -.22 * Math.sin(a + .06)], [.155 * Math.cos(a - .03), .222, -.155 * Math.sin(a - .03)]], .0021, crack, { parent: w.stove, tension: 0 }); }
}
/** The road: the jeep comes from -x and stops. x(t) is its middle. */
const STOP = 1.45, jeepAt = t => .4 - 6.2 * Math.max(0, STOP - t) ** 1.55;
const talk = (t, a, b) => (t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1)));
const shiver = (t, k = 1) => .006 * k * Math.sin(t * 31) + .004 * k * Math.sin(t * 47 + 1);

/** Where Meera and the constable talk, on the road beside the jeep: both are lit from the side. */
const MEET = w => { const z = w.road(3.4), m = w.stand(3.45, z - .40), c = w.stand(3.40, z + .46); return { m, c, mt: Math.atan2(c.x - m.x, c.z - m.z), ct: Math.atan2(m.x - c.x, m.z - c.z) }; };

/** For the close shot they stand a little differently, so that the sun is on one side of his face. */
const FACE = w => { const ct = -.25, c = w.stand(3.4, w.road(3.4) - .4), m = c.clone().add(V(Math.sin(ct), 0, Math.cos(ct)).multiplyScalar(1.0)); m.copy(w.stand(m.x, m.z)); return { m, c, ct, mt: ct + Math.PI }; };

async function ten(w) { w.photo.picture.material.map = await loadTexture('src/parts/07-photo.jpg', { srgb: true, repeat: false }); dull(w.photo); w.photo.picture.material.needsUpdate = true; w.daylight(.001, .34); }

/** Dust that looks as thick as cloth: a fine grain and soft folds on the floor. */
function fluff(w) { w.root.traverse(m => { if (!m.isMesh || m.material.color?.getHex() !== 0x8d857a || m.material.bumpMap) return; m.material.bumpMap = painting(1024, 1024, (c, W) => { const d = c.createImageData(W, W); for (let i = 0; i < W * W; i++) { const x = i % W, y = i / W | 0, v = 120 * fbm2(x / 26, y / 26, 5) + 90 * noise2(x / 2.6, y / 2.6) + 40 * noise2(x / 90, y / 60); d.data.set([v, v, v, 255], i * 4); } c.putImageData(d, 0, 0); }, { srgb: false, repeat: true }); m.material.bumpMap.repeat.set(2.4, 2); m.material.bumpScale = 5; m.material.needsUpdate = true; }); }
/** The headlamps catch a little of the sky, also when somebody stands before them. */
const lenses = w => w.jeep.lights.forEach(l => { l.material.roughness = .35; l.material.emissive.setHex(0x55534a); });
/** No glass in front of the picture: it only showed sparks of the lamp. */
const dull = g => { g.traverse(m => { if (m.material?.isMeshPhysicalMaterial && m.material.opacity < .1) m.visible = false; }); g.picture.material.roughness = .9; return g; };

export default [
	// 1 I tied a little boy's hand to mine, and he still vanished at midnight.
	inside('six', 'grey', { eye: [[.60, .97, .88], [.67, .96, .94]], target: [[1.03, 1.01, .22], [1.055, 1.01, .25]], focus: (p, t) => mix(.50, .86, smooth(3.0, 4.2, t)), fov: 42, aperture: .0042,
		enter: (w, a) => { w.bulb(0); loosen(a.meera); a.meera.hold('R', band(), { at: [-.098, 0, -.004] }); L = emptyLoop(.092); w.root.add(L); w.props.push(L); },
		tick: (t, w, p, a) => { const h = a.meera.at('wrist.R'); L.position.copy(h).add(V(0, -.026, .0)); L.rotation.y = .05; L.set(t); },
		cast: { meera: t => { const at = [1.36, 0, .02], turn = -.62, q = own(at, turn); return { ...sit(at, turn, .50), lean: [.16, 0, 0], look: between(q(-.10, .94, .42).toArray(), q(-.06, .98, .5).toArray(), p01(t, 5.6)), face: { sad: .50, fear: .15, open: -.19 }, handR: { at: q(-.20, 1.07, .53).toArray(), dir: q(.22, -.45, .8).sub(V(...at)).toArray(), palm: [0, -1, 0], curl: .45, elbow: q(-.7, -1, .1).sub(V(...at)).toArray() } }; } } }),
	// 2 His wet footprints came from the lake to his bed.
	dawn({ eye: FF(6, [-1.40, 4.0, .78], [-1.28, 4.2, .82]), target: FF(6, [-.92, 6.0, .0], [-.92, 6.4, .10]), focus: 1.9, fov: 50, shadow: 14, exposure: 1.45,
		enter: w => { w.night(6, 6); const pts = Array.from({ length: 15 }, (_, i) => { const k = i / 14, q = w.front(6, -1.15 + .20 * k + .10 * Math.sin(k * 5), mix(7.6, 4.3, k)); return [q.x, q.z]; }); T = footprints(w.room, pts, { up: w.land, y: .012, size: .225 }); w.props.push(T);
			for (const s of T.steps) { const { x, z } = s.position, e = .06, n = V(w.land(x - e, z) - w.land(x + e, z), 2 * e, w.land(x, z - e) - w.land(x, z + e)).normalize(); s.material.roughness = .20; s.material.color.setHex(0x0a0806); s.material.opacity = .9; s.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n)); } },
		tick: (t, w) => T.steps.forEach((s, i) => { const k = 1 - smooth(1.0 + (14 - i) * .17, 2.0 + (14 - i) * .17, t); s.material.opacity = .92 * k; s.visible = k > .01; }) }),
	// 3 At sunrise I ran up to the main road, and
	road({ eye: [[13.5, 1.35, .9], [13.3, 1.35, .9]], target: [[1.6, 1.0, 1.2], [3.2, 1.0, .8]], fov: 17, shake: .5, shadow: 9, enter: w => { w.jeep.visible = false; go = stroll([[-4.6, 3.4], [-1.6, 2.4], [1.4, 1.5], [6.6, 1.0]], { run: true, speed: 3.1, from: -.9, ground: w.stand }); },
		cast: { meera: t => { const g = go(t), q = own(g.at, g.turn), k = smooth(.5, 1.0, t), s = Math.sin(t * 11); return { ...g, look: [13, 1.4, .9], face: { fear: .5, open: .35 }, ...(k > .02 ? { handR: { at: q(-.38 - .16 * s, 1.72 - .06 * s * s, .10).toArray(), dir: [0, 1, 0], palm: [1, 0, 0], curl: .1, k }, handL: { at: q(.38 + .16 * s, 1.74 - .06 * s * s, .10).toArray(), dir: [0, 1, 0], palm: [1, 0, 0], curl: .1, k } } : {}) }; } } }),
	// 4 stopped a police jeep. A constable got down. I was shaking.
	road({ eye: (p, t, w) => [6.6, .55 + w.stand(6.6, 1.9).y, w.road(6) + 1.05 - .2 * p], target: (p, t, w) => [1.6, 1.10, w.road(1.6) + .22], fov: 50, shake: .3, shadow: 9, enter: (w, a) => { combed(a.meera); lenses(w); D = brakeDust(jeepAt, w.road, (x, z) => w.stand(x, z).y, STOP); w.root.add(D); w.props.push(D); },
		tick: (t, w) => { const x = jeepAt(t); w.jeep.place(x); w.jeep.rotation.z = -.030 * Math.exp(-Math.max(0, t - STOP) * 3) * smooth(.2, 1.3, t) * Math.cos(Math.max(0, t - STOP) * 9); w.jeep.spin(x / .36); w.jeep.updateMatrixWorld(true); D.set(t); },
		cast: { constable: (t, w, a) => leave(t, w, a), meera: (t, w) => { const at = w.stand(4.35, w.road(4.3) + .10).toArray(), turn = -1.62, q = own(at, turn), k = 1 - smooth(1.1, 1.9, t), s = Math.sin(t * 11), j = shiver(t); return { at, turn, look: [.6, 1.4, 1.0], lean: [.05 + j, 0, j], handR: { at: between(q(-.17 + j, .98, .24).toArray(), q(-.40 - .15 * s, 1.70, .12).toArray(), k), dir: between(q(.6, .5, .6).sub(V(...at)).toArray(), [0, 1, 0], k), palm: between([.2, 0, 1], [-1, 0, 0], k), curl: mix(.8, .1, k) }, handL: { at: between(q(.17 + j, .98, .24).toArray(), q(.40 + .15 * s, 1.72, .12).toArray(), k), dir: between(q(-.6, .5, .6).sub(V(...at)).toArray(), [0, 1, 0], k), palm: between([.2, 0, -1], [-1, 0, 0], k), curl: mix(.8, .1, k) } }; } } }),
	// 5 I told him six families were missing from the ten houses by the lake.
	road({ eye: (p, t, w) => between([6.45, 1.50, w.road(3.4) + .62], [6.15, 1.50, w.road(3.4) + .50], p), target: (p, t, w) => [3.4, 1.30, w.road(3.4) + .03], fov: 40, shadow: 7, enter: w => (lenses(w), w.jeep.place(.4)),
		cast: { meera: (t, w) => { const { m, c, mt } = MEET(w), q = own(m, mt), j = shiver(t, .6), k = smooth(1.2, 1.7, t) * (1 - smooth(3.3, 3.9, t)); return { at: m, turn: mt, look: c.clone().add(V(0, 1.62, 0)).toArray(), lean: [.04, 0, j], face: { fear: .5, sad: .3, open: talk(t, .1, 4.3) }, handR: { at: between(q(-.20 + j, .98, .26).toArray(), q(-.40, 1.20, .30).toArray(), k), dir: between(q(.5, .3, .8).sub(m).toArray(), q(-.8, .1, .5).sub(m).toArray(), k), palm: q(1, .2, 0).sub(m).toArray(), curl: .35 } }; },
			constable: (t, w) => { const { m, c, ct } = MEET(w), q = own(c, ct), d = v => q(...v).sub(c).toArray(); return { at: c, turn: ct, look: m.clone().add(V(0, 1.42, 0)).toArray(), head: [.05 * smooth(1.5, 2.1, t) * (1 - smooth(2.1, 2.7, t)), 0, .05], handR: { at: q(-.21, .99, .10).toArray(), dir: d([.75, -.35, .35]), palm: d([.4, 0, -.9]), curl: .7, elbow: d([-1, -.1, -.5]) }, handL: { at: q(.21, .99, .10).toArray(), dir: d([-.75, -.35, .35]), palm: d([-.4, 0, -.9]), curl: .7, elbow: d([1, -.1, -.5]) } }; } } }),
	// 6 He looked at me strangely. Then he came with me.
	road({ eye: (p, t, w) => { const { m, mt } = FACE(w); return own(m, mt)(.205, 1.50, -.56 + .08 * p).toArray(); }, target: (p, t, w) => FACE(w).c.clone().add(V(0, 1.585, 0)).toArray(), fov: 27, aperture: .006, shadow: 5, exposure: 1.25, enter: w => { w.jeep.visible = false; const { m, c, mt } = FACE(w); const l = new THREE.PointLight(new THREE.Color(1, .80, .62), .75, 4, 2); l.position.copy(own(m, mt)(.30, 1.15, .45)); w.root.add(l); w.props.push(l); },
		cast: { meera: (t, w) => { const { m, c, mt } = FACE(w); return { at: m, turn: mt, look: c.clone().add(V(0, 1.62, 0)).toArray() }; },
			constable: (t, w) => { const { m, c, ct } = FACE(w), q = own(c, ct), k = smooth(2.4, 3.1, t); return { at: c.toArray(), turn: ct - .5 * smooth(3.0, 4.2, t), look: between(m.clone().add(V(0, 1.50, 0)).toArray(), q(-3, 1.3, 1.5).toArray(), k), head: [-.10 + .06 * smooth(.2, 1.2, t), 0, .10 * smooth(.3, 1.3, t) * (1 - k)], face: { fear: .25 * smooth(.4, 1.2, t) * (1 - k) } }; } } }),
	// 7 And in the daylight, I saw it.
	ruin({ eye: (p, t, w) => { const k = smooth(.0, 2.7, t), z = mix(-6.4, -12.4, k); return [w.bank(z) - mix(3.0, 1.9, k), w.stand(w.bank(z) - 3, z).y + mix(1.62, 1.70, k), z]; }, target: (p, t, w) => { const k = smooth(.6, 2.6, t), z = mix(-14, -44, k); return [w.bank(z) - mix(3.2, 6.4, k), mix(2.1, 2.3, k), z]; }, focus: (p, t) => mix(2.2, 14, smooth(1.1, 2.0, t)), fov: 48, shake: .5, enter: async (w, a) => { combed(a.meera); await dead(w); go = stroll([[w.bank(-6) - 3.4, -7.6], [w.bank(-11) - 3.3, -11.6]], { speed: 1.9, from: -1, ground: w.stand }); },
		cast: { meera: t => ({ ...go(t), look: [-10, 2.2, -40], face: { fear: .4, open: .12 } }) } }),
	// 8 Ten houses. Ten rusted locks. Grass growing through the steps.
	ruin({ eye: (p, t, w) => { const k = smooth(.2, 5.3, t); return w.front(2, mix(-3.4, .55, k), mix(5.6, 4.35, k), mix(1.75, 1.25, k)).toArray(); }, target: (p, t, w) => { const a = w.front(3, .5, 2, 1.7), b = w.houses[1].local(V(-.55, 1.30, 2)), c = w.houses[1].local(V(-1.0, .15, 2.9)); return a.lerp(b, smooth(.3, 2.3, t)).lerp(c, smooth(2.9, 4.3, t)).toArray(); }, fov: 40, enter: dead }),
	// 9 A tree growing through a roof.
	ruin({ eye: FF(4, [2.3, 6.3, .60], [2.1, 6.0, .65]), target: (p, t, w) => w.houses[3].local(V(.35, mix(1.3, 4.4, smooth(0, 2.0, t)), 0)).toArray(), focus: 8, fov: 48, enter: dead }),
	// 10 Madam, he said, nobody lives here. These were built for the village people, twenty-six years ago.
	ruin({ eye: (p, t, w) => w.front(3, mix(-1.5, -1.2, p), 6.9).setY(w.stand(...[w.front(3, .4, 5.7)].flatMap(q => [q.x, q.z])).y + 1.60).toArray(), target: (p, t, w) => w.front(4, -5.2, 4.75, 1.66).toArray(), focus: 2.1, fov: 40, aperture: .005, enter: dead,
		cast: { constable: (t, w) => { const at = w.front(3, .22, 5.55), turn = out(w, 3) + 1.9, q = own(at, turn), k = smooth(3.6, 4.4, t) * (1 - smooth(5.9, 6.7, t)), far = w.front(9, 0, 4, 1.6), me = w.front(3, -1.9, 5.2, 1.42); return { at, turn: turn + .25 * k, look: far.lerp(me, smooth(.0, .5, t) * (1 - smooth(1.5, 2.3, t)) + k).toArray(), face: { open: talk(t, .1, .75) + talk(t, 1.9, 2.95) + talk(t, 3.35, 6.6) }, handL: { at: between(q(.24, .80, .06).toArray(), q(.36, 1.18, .42).toArray(), smooth(1.7, 2.3, t) * (1 - smooth(3.2, 4.0, t))), dir: q(0, -.1, 1).sub(at).toArray(), palm: q(-1, .3, 0).sub(at).toArray(), curl: .35 } }; } } }),
	// 11 But not one family ever came.
	ruin({ eye: (p, t, w) => [w.bank(-4) + mix(5.5, 4.6, p), mix(9.6, 9.0, p), mix(-3, -5, p)], target: [-6.4, .2, -34], fov: 46, shadow: 40, enter: dead,
		cast: { meera: (t, w) => ({ at: w.front(2, 2.6, 5.6), turn: Math.PI - .2, look: w.front(8, 0, 2, 1.5).toArray() }), constable: (t, w) => ({ at: w.front(2, 1.2, 6.5), turn: 2.8, look: w.front(6, 0, 2, 1.5).toArray() }) } }),
	// 12 No. I ran to Aaji's stove, where I drank tea every morning.
	ruin({ eye: (p, t, w, a) => { const g = go(t), d = V(Math.sin(g.turn), 0, Math.cos(g.turn)), k = smooth(2.6, 4.0, t); return V(...g.at).addScaledVector(d, -2.0).add(V(.25, 1.62, 0)).lerp(w.front(2, -.55, 6.35, 1.20), k).toArray(); }, target: (p, t, w) => { const g = go(t), k = smooth(2.5, 3.6, t); return V(...g.at).add(V(0, 1.25, 0)).lerp(w.stove.position.clone().add(V(0, .45, 0)), .47 * k).toArray(); }, fov: 46, shake: 1.5, enter: async (w, who) => { combed(who.meera); await dead(w); const s = w.front(2, 2.0, 5.25), a = w.front(1, 2.6, 4.4); go = stroll([a, s].map(q => [q.x, q.z]), { run: true, speed: 3.6, from: .95, ground: w.stand }); },
		cast: { meera: (t, w, a) => { const g = go(t), s = w.stove.position, k = smooth(3.45, 4.25, t); if (k > 0) { const turn = mixAngle(g.turn, Math.atan2(s.x - g.at[0], s.z - g.at[2]), k); return { ...kneel(g.at, turn, k, hipsOf(a.meera)), look: s.clone().add(V(0, .15, 0)).toArray(), face: { fear: .5 } }; } return { ...g, look: t < 1.0 ? w.front(3, 0, 2, 1.4).toArray() : s.clone().add(V(0, .6, 0)).toArray(), head: [0, .28 * Math.sin(t * 9) * smooth(.05, .25, t) * (1 - smooth(.8, 1.1, t)), 0], face: { fear: .5 } }; } } }),
	// 13 It was cold. There was a bird's nest in it.
	ruin({ eye: (p, t, w) => w.stove.localToWorld(between2([-.34, .92, -.56], [-.20, .70, -.36], smooth(0, 3.2, t))).toArray(), target: (p, t, w) => w.stove.localToWorld(V(.02, .08, .03)).toArray(), fov: 36, aperture: .004, shadow: 4, exposure: 3.3, enter: async w => { await dead(w); const s = w.stove.position, c = new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 16), plain(0x000000)); c.castShadow = true; c.position.copy(s).add(V(.80, .56, .22).normalize().multiplyScalar(4.5)); w.air.add(c); w.props.push(c); const l = new THREE.PointLight(new THREE.Color(1, .93, .82), .55, 4, 2); l.position.copy(s).add(V(.5, .9, .7)); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .1; l.shadow.bias = -.002; w.air.add(l); w.props.push(l); },
		cast: { meera: (t, w, a) => { const s = w.stove.position, at = w.front(2, 2.0, 5.25), turn = Math.atan2(s.x - at.x, s.z - at.z), q = own(at, turn), hand = w.stove.localToWorld(V(.20, .262, .14)), up = hand.clone().add(V(.10, .16, .06)); return { ...kneel(at, turn, 1, hipsOf(a.meera), { lean: .55 }), look: s.toArray(), handR: { at: up.lerp(hand, smooth(.0, .7, t)).toArray(), dir: q(.25, -.25, .8).sub(at).toArray(), palm: [0, -1, 0], curl: .22 } }; } } }),
	// 14 I broke the window of number six. Dust, thick as cloth.
	inside('dust', 'day', { eye: [[-.70, 1.30, -1.30], [-.58, 1.26, -1.12]], target: [[.90, 1.22, 1.6], [.70, .98, 1.5]], fov: 50, enter: w => { w.shaft.at.set(1.45, 2.75, 3.0); w.shaft.color.set(1, .92, .78).multiplyScalar(95); w.shaft.cone = .955; w.root.traverse(m => { if (m.isSpotLight && m.shadow.camera.far === 8) { m.shadow.bias = -.004; m.shadow.normalBias = .03; } }); w.break(1); const r = rng(4); D = dust(Array.from({ length: 22 }, () => ({ at: [.6 + .9 * r(), 1.0 + .9 * r(), 1.62], v: [(r() - .6) * 1.1, -.25 - .5 * r(), -.7 - 1.6 * r()], born: .86 + .25 * r(), size: .25 + .2 * r(), grow: .8 + .9 * r(), life: 3.2 + 2 * r(), k: .05 + .07 * r() })), { color: [1, .88, .70], light: .5 }); w.root.add(D); w.props.push(D); const l = new THREE.PointLight(new THREE.Color(1, .90, .76), .22, 1.6, 2); l.position.set(.72, 1.30, 1.45); w.root.add(l); w.props.push(l); T = l; },
		tick: (t, w) => { T.visible = t > .86; w.break(t < .30 ? 0 : t < .86 ? .035 + .02 * Math.exp(-(t - .30) * 9) * Math.cos((t - .3) * 60) : .035 + .965 * (1 - Math.exp(-(t - .86) * 7)) - .05 * Math.exp(-(t - .86) * 2) * Math.sin((t - .86) * 9)); D.set(t); },
		cast: { meera: t => { const q = own([1.10, 0, 2.28], Math.PI); return { at: [1.10, 0, 2.28], turn: Math.PI, hidden: t < .86, look: [-.2, .2, .3], lean: [.22, 0, 0], face: { fear: .3 }, handR: { at: [1.30, 1.42, 1.93], dir: [0, .9, -.3], palm: [0, 0, -1], curl: 1.0 }, handL: { at: [.86, 1.36, 1.93], dir: [0, .9, -.3], palm: [0, 0, -1], curl: 1.0 } }; } } }),
	// 15 And in the dust, in a straight line, seven clean marbles.
	inside('dust', 'day', { eye: [[-.86, .40, .80], [-.585, .125, .545]], target: [[-.06, .0, .42], [-.10, .008, .425]], focus: (p, t) => mix(.86, .42, smooth(.5, 4.6, t)), fov: 34, aperture: .003, near: .04, exposure: .50, enter: w => { w.shaft.at.set(1.45, 2.75, 3.0); w.break(1); w.marbles.forEach(m => { m.position.y = .0140; }); fluff(w); } }),
	// 16 Then who had I been talking to?
	ruin({ eye: FF(6, [2.05, 5.10, 1.54], [2.0, 5.0, 1.52]), target: F(6, 1.24, 4.16, 1.27), fov: 40, exposure: .8, shadow: 5, enter: async (w, a) => { combed(a.meera); await dead(w); },
		cast: { meera: (t, w) => { const at = w.front(6, 1.25, 4.1), turn = out(w, 6) + .15, q = own(at, turn), d = v => q(...v).sub(at).toArray(), k = smooth(1.0, 1.7, t); return { at, turn, look: between(q(0, 1.12, .34).toArray(), q(.9, 1.42, 2).toArray(), k), face: { fear: .55, sad: .3, open: -.42 }, handR: { at: q(-.12, 1.13, .29).toArray(), dir: d([.35, .55, .5]), palm: d([.1, .5, -.8]), curl: .35 }, handL: { at: q(.12, 1.13, .29).toArray(), dir: d([-.35, .55, .5]), palm: d([-.1, .5, -.8]), curl: .35 } }; } } }),
	// 17 Madam, called the constable. This one is open.
	ruin({ eye: FF(7, [2.0, 6.6, 1.75], [2.6, 6.5, 1.75]), target: F(10, -.45, 3.1, 1.6), fov: 12, shake: .12, shadow: 12, enter: dead,
		cast: { constable: (t, w) => { const at = w.front(10, .10, 3.75), turn = out(w, 10) + .55, q = own(at, turn), d = v => q(...v).sub(at).toArray(), k = smooth(.1, .5, t) * (1 - smooth(1.7, 2.2, t)), s = Math.sin(t * 9), me = w.front(7, 2.0, 6.6, 1.5), door = w.houses[9].door, n = smooth(1.9, 2.4, t); return { at, turn, look: me.lerp(door, n).toArray(), face: { open: talk(t, .1, .9) + talk(t, 2.2, 3.1) }, handR: { at: between(between(q(-.24, .80, .06).toArray(), q(-.42 - .12 * s, 1.86, .12).toArray(), k), at.clone().add(V(0, 1.38, 0)).add(door.clone().sub(at).setY(0).normalize().multiplyScalar(.58)).toArray(), n), dir: between(between([0, -1, 0], [0, 1, 0], k), door.clone().sub(at).setY(.2).normalize().toArray(), n), palm: between(d([0, 0, 1]), [0, -1, 0], n), curl: .2 } }; } } }),
	// 18 House number ten.
	ruin({ eye: FF(10, [-.45, 6.1, 1.95], [-.70, 5.2, 1.85], k => k), target: (p, t, w) => w.houses[9].local(V(-.90, .92, 2.2)).toArray(), fov: 58, enter: async w => { await dead(w); const l = brassLamp(); l.position.copy(w.houses[9].local(V(.6, 1.15, -.35))); w.air.add(l); w.props.push(l); L = lampLight(w, { power: 26 }); T = l; }, tick: (t, w) => { L.follow(T, t); L.light.position.copy(w.houses[9].local(V(-.86, 1.62, -.7))); } }),
	// 19 Inside, there was no dust. The floor was swept. A bed was made. A lamp was burning.
	inside('ten', 'day', { eye: [[.95, 1.42, 1.62], [.35, 1.30, 1.05]], target: (p, t) => between([-1.05, .42, -.75], [.72, .84, -.62], smooth(3.6, 5.6, t)), fov: 54, exposure: [1.6, 1.15], enter: ten }),
	// 20 And on the wall hung a photograph.
	inside('ten', 'day', { eye: [[.62, 1.38, -.02], [.42, 1.52, -.72]], target: [[.30, 1.44, -1.7], [.25, 1.55, -1.77]], fov: 40, enter: ten }),
	// 21 A young woman, holding a little girl with two silver anklets.
	inside('ten', 'day', { eye: (p, t) => between([.255, 1.665, -1.42], [.292, 1.505, -1.54], smooth(1.3, 4.2, t)), target: (p, t) => between([.255, 1.655, -1.78], [.303, 1.492, -1.78], smooth(1.3, 4.2, t)), fov: 34, aperture: .0015, near: .03, ease: 'inout', enter: ten }),
	// 22 I turned it over. Three words, in blue ink.
	inside('ten', 'day', { eye: [[.52, 1.50, .02], [.52, 1.47, -.03]], target: [.50, 1.115, -.40], fov: 58, aperture: .0015, near: .05, enter: async w => { await ten(w); w.photo.visible = false; T = await ours(w); L = lampLight(w, { power: .5, shadow: false }); L.light.position.set(-.05, 1.45, -.15); }, tick: (t, w) => { turnFrame(T, t); L.light.intensity = .5; },
		cast: { meera: t => { const s = .006 * Math.sin(t * 27); return { at: [.50, 0, .30], turn: Math.PI, look: [.5, 1.2, -.6], head: [-.3, 0, 0], handL: { at: [.352, 1.125 + s, -.345], dir: [.10, .25, -1], palm: [1, 0, 0], curl: .55 }, handR: { at: [.648, 1.125 - s, -.345], dir: [-.10, .25, -1], palm: [-1, 0, 0], curl: .55 } }; } } }),
	// 23 Meera, four years.
	inside('ten', 'day', { eye: (p, t) => PAGE(0, .012, .33), target: PAGE(0, .012, 0), fov: 44, aperture: .0015, near: .03, enter: async w => { await ten(w); w.photo.visible = false; T = await ours(w); turnFrame(T, 9); L = lampLight(w, { power: .5, shadow: false }); },
		tick: (t, w) => { const k = t < 2.62 ? 1 - .35 * smooth(2.1, 2.5, t) * Math.abs(Math.sin(t * 23)) : 1 - smooth(2.62, 2.86, t); L.light.position.set(.20, 1.34, -.20); L.light.intensity = .30 * k * (.93 + .07 * Math.sin(t * 13) * Math.sin(t * 7.3)); w.flame(k); w.daylight(.001, .02 + .2 * k); w.fill.intensity = .06 + .4 * k; w.room.dim = .05 + .95 * k; } }),
];

/** 0..1 through a shot of the given length. */
function p01(t, length) { return smooth(0, length, t); }
function between2(a, b, k) { return V(...between(a, b, k)); }
function mixAngle(a, b, k) { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }
/** A photograph of our own, that can be held and turned; its writing stands upright when it is turned over top to bottom. */
async function ours(w) { const g = dull(frame(w.photo.picture.material.map, await surface('wood_table_worn', { metres: 1.1, color: 0x8f7053 }))); g.back.rotation.set(-Math.PI / 2, 0, 0); g.back.receiveShadow = false; w.root.add(g); w.props.push(g); return g; }
/** A point before the back of the frame when it lies turned over: across, up the page, away from it. */
function PAGE(x, y, away) { const g = { position: V(), rotation: new THREE.Euler() }; turnFrame(g, 9); return V(-x, -y, -.012 - away).applyEuler(g.rotation).add(g.position).multiply(V(1, 1, 1)).toArray(); }
/** The frame turns over round the line between her two hands. */
function turnFrame(g, t) { const k = smooth(.55, 1.75, t); g.position.set(.50, 1.125, -.37); g.rotation.set(-.62 - Math.PI * k, 0, 0); }
/** The constable at the wheel, then down on the road and towards us. */
function leave(t, w, a) {
	const j = w.jeep, P = (x, y, z) => j.localToWorld(V(x, y, z)), k = smooth(1.85, 2.75, t), go_ = Math.max(0, t - 2.65), rise = hipsOf(a.constable), out_ = P(-.05, 0, 1.18), ground = w.stand(out_.x, out_.z), walk = Math.min(1.5, go_ * 1.15), at = w.stand(ground.x + walk, ground.z - .05 * walk);
	const seat = P(-.27, .99, .34), base = P(-.27, .10, .34), hips = seat.clone().lerp(V(ground.x, ground.y + rise, ground.z), k); hips.y += .06 * Math.sin(Math.PI * k);
	const foot = (s, d) => { const f = P(.20, .70, .34 + s * .09), g = V(ground.x + .02, ground.y, ground.z - s * .10), q = smooth(d, d + .62, t); const o = f.lerp(g, q); o.y += .16 * Math.sin(Math.PI * q); return o.toArray(); };
	const look = [4.3, 1.45, w.road(4.2) - .6]; if (t > 2.75) return { at, turn: 1.45, walk, stride: smooth(0, .3, go_), look };
	return { at: base.toArray(), turn: 1.5708, hips: hips.toArray(), feet: [foot(-1, 2.05), foot(1, 1.78)], look, lean: [.10 + .25 * Math.sin(Math.PI * k), 0, 0], handR: { at: P(.17, 1.27, .50).lerp(V(ground.x + .06, ground.y + .82, ground.z + .24), k).toArray(), dir: [.5, mix(.5, -1, k), 0], palm: [.4, 0, -1], curl: .9 }, handL: { at: P(.17, 1.27, .18).lerp(P(.30, 1.30, .62), smooth(1.8, 2.2, t)).lerp(V(ground.x + .06, ground.y + .82, ground.z - .24), smooth(2.35, 2.75, t)).toArray(), dir: [.5, .5, 0], palm: [.4, 0, 1], curl: .9 } };
}
