import * as THREE from 'three';
import { plain } from '../room.js';
import { marble, padlock, pencil, torch, torchLight } from '../props.js';
import { between, combed, own, row, squat, stroll } from '../moves.js';
import { SKIES, lightning } from '../shore.js';
import { loadTexture, mix, smooth } from '../util.js';
import { STROKES, chain, chainRing, chalk, key, list, mouth, rowY, stormCloud, tip } from './04-paper.js';

// Part 4, The List. One shot for every line of plan/04.json.

// Two skies of this part. A weak sun behind thin cloud, low over the lake, so that Meera and Rane throw shadows towards the camera; and the storm that waits behind the hills.
SKIES.pale = { ...SKIES.grey, to: [.30, .52, -.80], light: [.95, .97, 1], power: 3.9, disc: .5, fill: [0xb4c2cc, 0x6a6458, 1.12], mist: 1.1, exposure: 1.6 };
SKIES.wall = { ...SKIES.gathering, horizon: [.34, .37, .38], zenith: [.040, .046, .055], cloud: [.12, .55], fill: [0x8393a0, 0x3e3a33, 1.35], air: [.050, .058, .064], mist: .95, exposure: 2.0 };

const night = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), pale = o => ({ set: 'lake', opt: { sky: 'pale' }, ...o });
const watch = ({ enter, ...o }) => ({ set: 'watch', fov: 40, ...o, enter: async (w, a) => { const m = w.lamps[1]; m.home.set(.475, 1.75, -.96); m.size = [.5, .3, .02]; await w.night(4); await enter?.(w, a); } });
const V = (...a) => new THREE.Vector3(...a), add = (w, ...things) => { for (const o of things) { (w.stage ?? w.root).add(o); w.props.push(o); } return things[0]; };
const part = (a, name) => a.group.getObjectByName(name);
/** Rane as he usually is: glasses on, colour in his face. pale 0..1 */
const rane = (a, { glasses = true, pale: k = 0 } = {}) => { part(a.rane, 'glasses').visible = part(a.rane, 'lens').visible = glasses; a.rane.materials.skin.color.setRGB(mix(1, .98, k), mix(1, 1.22, k), mix(1, 1.45, k)); };

/** Where the two stand on the dam road, and which way they face. */
const M = { at: [7.78, 12, 43.45], turn: 1.75 }, R = { at: [8.62, 12, 42.95], turn: -.75 };
const mAt = own(M.at, M.turn), rAt = own(R.at, R.turn), mWay = own([0, 0, 0], M.turn), rWay = own([0, 0, 0], R.turn), arr = v => v.toArray();
/** Meera in the big chair, as in Part 1. */
const SEAT = { at: [.30, 0, -.62], hips: [.30, .50, -.60], feet: [[.40, 0, -.22], [.20, 0, -.22]] }, NEAR = { ...SEAT, hips: [.28, .50, -.56] };
/** One finger points and the others close: poses of its three bones, and where its tip is in the hand's own frame. */
const pointing = x => Object.fromEntries([1, 2, 3].map((b, i) => [`finger2-${b}.R`, [x, [-.30, -.42, -.55][i], .9]])), TIP = [.087, .036, .014];
/** Daylight thrown back by the wet road, for faces that have the sun behind them. */
const bounce = (w, at, power = .5) => { const l = new THREE.PointLight(new THREE.Color(.86, .93, 1), power, 5, 2); l.position.set(...at); return add(w, l); };
/** A finer shadow map for a lamp that lights torn paper from close by. */
const fine = (light, size) => { const s = light.shadow; if (s.mapSize.x !== size) { s.mapSize.set(size, size); s.map?.dispose(); s.map = null; } };
/** Eyebrows without shine: a lamp close to the face turned them pale. */
const dark = p => { const b = p.materials.brows; b.defines.PHYSICAL = ''; b.specularIntensity = 0; b.needsUpdate = true; };
/** A point over the notebook: x to the reader's left, y up from the desk, z away from them, from the middle of the right page. */
const BOOK = [.24, -.115], over = (x, y, z) => [BOOK[0] - .0865 + x, .77 + y, BOOK[1] + z], open = (w, n = 0, depth = .5) => { const b = list(w, n, ...BOOK); fine(w.lamps[0].light, 2048); b.under.material.normalScale.setScalar(depth); return b; };
/** Shot 21 cuts from her name to her face. */
const CUT = 1.42;
let L, T, B, X, go;

/** A hand that holds something, turned so that a point of its own frame (x along the fingers, y to the thumb, z out of the palm) is at p. */
const reachTo = (p, grip, dir, palm, more) => { const x = V(...dir).normalize(), z = V(...palm); z.addScaledVector(x, -z.dot(x)).normalize(); const y = x.clone().cross(z); return { at: arr(V(...p).addScaledVector(x, -grip[0]).addScaledVector(y, -grip[1]).addScaledVector(z, -grip[2])), dir, palm, ...more }; };
/** The pencil in her right hand, its point at p. The arm comes in from the side, so that the page stays open to the lens. */
const LEAD = [.055, .036, .052], writing = p => reachTo(p, LEAD, [.80, -.34, .42], [.30, -.90, .25], { curl: .62, elbow: [-1, .1, -.3] });
const pen = a => { const p = pencil(); p.children[0].rotation.set(0, 0, 0); a.meera.hold('R', p, { at: LEAD, along: [-.835, -.117, -.549] }); };

export default [
	// 1 Last night I rowed over the drowned village.
	{ set: 'street', opt: { lit: 3, boat: { x: -1.6, z: 6.6, turn: .9, at: [-2.9, -10.6, 11.0] } }, eye: (p, t) => between([.8, -7.4, 11.6], [1.3, -11.3, 13.0], smooth(.0, 7.2, t)), fov: 60,
		target: (p, t) => between([-1.3, -1.6, 7.2], [-3.1, -10.35, 10.95], smooth(3.2, 7.4, t)), focus: (p, t) => mix(7, 4.6, smooth(3.6, 7.4, t)),
		enter: w => { w.street.setLit([1, 2, 3], []); }, tick: (t, w) => { const h = w.street.houses[0]; h.door_ = smooth(7.3, 9.5, t); w.street.refresh(); },
		cast: { joshi: (t, w) => { const d = w.street.houses[0].door; return { at: [d.x - .42, -12.2 + .38, d.z], turn: Math.PI / 2, look: between([1.2, -11, 12.9], [-1.4, -3, 7.4], smooth(8.2, 9.6, t)), lookAmount: .8 }; } } },
	// 2 I do not remember rowing back.
	night({ eye: [[8.4, 7.9, -23.6], [8.0, 6.9, -24.2]], target: [6.6, 0, -28.4], fov: 46, exposure: 1.05,
		enter: w => { w.night(3); T = torch(); w.boat.add(T); T.position.set(-1.0, .27, .1); w.props.push(T); L = torchLight(w, { power: 14, cone: .5 }); X = w.boat.oars[0].clone(); X.position.set(0, 0, 0); B = new THREE.Group(); B.add(X); add(w, B); },
		tick: (t, w) => { w.boat.oars[0].visible = false; L.follow(T, w.boat.spot(.2, .8, 0)); X.rotation.set(0, 0, 0); B.position.set(8.6 + .10 * t, .04 + .015 * Math.sin(t * 1.4), -27.5 + .06 * t); B.rotation.set(.02 * Math.sin(t), 2.2 + .12 * t, 0); },
		cast: { meera: (t, w) => { w.boat.place(6.3, -28.6, .4 + 1.05 * t, t); const r = row(w, .9, .15); return { ...r, lean: [.42 + .05 * Math.sin(t * 5), 0, 0], look: arr(w.boat.spot(-1.6, -.4, -.9)), face: { fear: .8 }, handR: { at: arr(w.boat.spot(.12, .40, .50)), palm: [0, -1, 0], curl: .8 } }; } } }),
	// 3 In the morning, I told Rane Saheb everything.
	pale({ eye: [[9.80, 13.1, 46.15], [9.70, 13.45, 45.95]], target: (p, t) => between([8.27, 12.42, 43.6], [8.27, 13.0, 43.2], smooth(.4, 3.4, t)), fov: 49, enter: (w, a) => { combed(a.meera); dark(a.meera); w.night(3); rane(a); bounce(w, [9.6, 13.2, 45.6], 3.2); },
		cast: { meera: t => { const k = smooth(3.2, 4.2, t) * (1 - smooth(6.3, 7.4, t)); return { ...M, look: between(arr(rAt(0, 1.5, 0)), [5.5, 12.4, 38], k * .5), face: { fear: .35, sad: .3 }, handR: { at: between(arr(mAt(-.22, .80, .10)), arr(mAt(-.20, 1.10, .42)), k), dir: between([0, -1, .1], arr(mWay(-.15, .25, 1)), k), palm: between(arr(mWay(1, 0, 0)), arr(mWay(.5, 1, 0)), k), curl: mix(.4, .22, k) } }; },
			rane: t => ({ ...R, look: between(arr(mAt(0, 1.42, 0)), [5.5, 12.6, 38], smooth(4.3, 5.2, t) * .4), face: { smile: .15 * (1 - smooth(1, 4, t)) } }) } }),
	// 4 He did not laugh. His face turned grey. Which people, he asked.
	pale({ eye: [[8.52, 13.56, 44.12], [8.50, 13.57, 43.98]], target: [8.58, 13.47, 43.0], fov: 34, aperture: .006,
		enter: (w, a) => { mouth(a.rane, { back: .004, teeth: .35, rim: .40 }); w.night(3); rane(a); bounce(w, [7.7, 13.7, 44.3], 5.0); B = new THREE.Group(); for (const n of ['glasses', 'lens']) { const s = part(a.rane, n), o = new THREE.Mesh(s.geometry, s.material.clone()); B.add(o); } a.rane.hold('R', B); a.rane.update(2.75);
			const at = a.rane.held.at(-1)[0].matrix.clone().invert(), i = a.rane.index.head; B.matrixAutoUpdate = false; B.matrix.copy(at.multiply(new THREE.Matrix4().compose(a.rane.T[i], a.rane.R[i], V(1, 1, 1)))); },
		tick: (t, w, p, a) => { rane(a, { glasses: t < 2.75, pale: smooth(1.4, 3.6, t) }); B.visible = t >= 2.75; },
		cast: { rane: t => { const up = smooth(1.55, 2.65, t), down = smooth(2.85, 3.9, t); const face = arr(rAt(-.105, 1.50, .125)), low = arr(rAt(.03, 1.36, .25)), rest = arr(rAt(-.24, .92, .10)); return { ...R, look: between(arr(mAt(0, 1.42, 0)), arr(mAt(-.1, 1.0, .1)), smooth(2.8, 3.4, t) * (1 - smooth(3.8, 4.2, t))), face: { fear: .55 * smooth(1.4, 3.2, t), sad: .4 * smooth(1.4, 3.2, t), smile: .15 * (1 - smooth(.6, 1.4, t)), open: talk(t, 4.0, 5.6) },
			handR: { at: between(between(rest, face, up), low, down), dir: arr(rWay(mix(.12, .35, up), mix(-.2, .95, up), .35)), palm: arr(rWay(1, 0, mix(0, -.25, up))), curl: .65, elbow: arr(rWay(-.7, -1, .1)) } }; } } }),
	// 5 Nobody by that name lives here.
	pale({ eye: [[-.20, 14.02, 45.6], [-.12, 14.04, 45.2]], target: [-3.2, 8.6, 0], focus: (p, t) => mix(3, 60, smooth(.1, .9, t)), fov: 38, aperture: .006, enter: (w, a) => { w.night(3); rane(a, { glasses: false, pale: 1 }); },
		cast: { rane: t => ({ at: [.22, 12, 42.3], turn: 3.35, look: [-6, 4, -50], face: { open: talk(t, .1, 1.9) } }) } }),
	// 6 Then he asked, very softly, did your father leave a notebook?
	pale({ eye: [[8.28, 13.43, 43.88], [8.26, 13.42, 43.84]], target: (p, t) => between([8.55, 13.40, 43.07], [8.49, 13.37, 43.12], smooth(.6, 3.0, t)), fov: 24, aperture: .005, enter: (w, a) => { mouth(a.rane, { back: .004, teeth: .2, rim: .72 }); w.night(3); bounce(w, [7.7, 13.6, 44.3], 4.6); rane(a, { glasses: false, pale: 1 }); },
		cast: { rane: t => ({ ...R, lean: [.16 * smooth(.6, 3.0, t), 0, 0], look: arr(mAt(0, 1.42, 0)), face: { fear: .15, open: .75 * talk(t, 3.0, 5.0) } }) } }),
	// 7 No, I said. It was inside my shirt.
	pale({ eye: [[8.72, 13.22, 44.02], [8.62, 13.20, 43.94]], target: arr(mAt(.01, 1.14, .10)), fov: 29, aperture: .006, enter: (w, a) => { mouth(a.meera, { back: .006, narrow: .88, teeth: .2 }); w.night(3); bounce(w, [8.9, 13.5, 44.2], 1.0); const book = add(w, new THREE.Group()); for (const [x, y, d, z, c, up] of [[.088, .110, .003, .008, 0x3c1a14, .020], [.083, .108, .013, 0, 0xd8cba4, .020], [.088, .110, .003, -.008, 0x3c1a14, .020], [.044, .020, .001, .0102, 0xcfc29a, .052]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(x, y, d), plain(c, .75)); b.position.set(0, up, z); b.castShadow = b.receiveShadow = true; book.add(b); } a.meera.attach('spine02', book, { at: [.010,.130,.121], rot: [-.20,.10,.04] }); },
		cast: { meera: t => { const k = smooth(.15, 1.1, t), s = .005 * Math.sin(t * 6.5) * k; return { ...M, look: arr(rAt(0, 1.5, 0)), face: { fear: .4 }, handR: { at: between(arr(mAt(-.12, .95, .24)), arr(mAt(-.005, 1.13, .198 + s)), k), dir: arr(mWay(1, .30, -.12)), palm: arr(mWay(-.1, -.05, -1)), curl: mix(.35, .20, k), elbow: arr(mWay(-1, -.6, 0)) }, handL: { at: arr(mAt(.24, .80, .10)), dir: [0, -1, 0], curl: .5 } }; } } }),
	// 8 He locked the boat to its post, and put the key in his pocket.
	pale({ eye: [[23.25, .70, 36.95], [23.15, .78, 37.0]], target: (p, t, w) => between([w.dam.post.x, .70, w.dam.post.z + .24], [w.dam.post.x, 1.02, w.dam.post.z + .42], smooth(1.4, 3.2, t)), fov: 47, aperture: .005,
		enter: (w, a) => { w.night(3); rane(a); const p = w.dam.post; w.boat.place(27.1, 37.70, .05, 0); add(w, chain([p.x + .06, .64, p.z], [25.36, .40, 37.72], .05), chainRing([p.x, .645, p.z], .078)); X = add(w, padlock()); X.position.set(p.x - .085, .625, p.z + .035); X.rotation.y = -1.45; a.rane.hold('R', B = key(), { at: [.022, .032, .052] }); },
		tick: (t, w) => { w.boat.place(27.1, 37.70, .05, t); B.visible = t < 3.55; X.rotation.z = .12 * Math.exp(-t * 2) * Math.sin(t * 16); },
		cast: { rane: (t, w) => { const p = w.dam.post, at = [p.x - .02, .12, p.z + .58], up = smooth(1.5, 2.9, t), to = smooth(2.2, 3.4, t), q = own(at, Math.PI); return { ...squat(at, Math.PI, .74 - .64 * up, 1.69), lean: [mix(.62, .10, up), 0, 0], look: between([p.x, .6, p.z], arr(q(-.1, .9, .4)), up), handR: { at: between([p.x - .085, .60, p.z + .075 - .02 * smooth(.2, .7, t)], arr(q(-.23, .86, .06)), to), dir: between([0, -.10, -1], [0, -1, -.15], to), palm: between([-.2, -1, 0], [-1, 0, 0], to), curl: .7 }, handL: { at: between([p.x + .10, .60, p.z + .14], arr(q(.24, .85, .1)), up), dir: between([-.4, 0, -1], [0, -1, -.1], up), palm: between([-.6, -.6, 0], [1, 0, 0], up), curl: .7 } }; } } }),
	// 9 The lake is falling, he said, one metre every day.
	pale({ eye: [[-19.25, 5.0, 34.0], [-19.25, 3.2, 34.3]], target: [[-19.38, 4.1, 39.6], [-19.38, 1.2, 38.8]], fov: 47,
		enter: w => { w.night(3); ['MON', 'TUE', 'WED', 'THU'].forEach((d, i) => { const y = 3.40 - i, m = add(w, chalk(d)); m.position.set(-19.15, y, 38.3 + (y + 6) / 17.9 * 3.2 - .03); m.rotation.set(-.177, Math.PI, 0, 'YXZ'); }); } }),
	// 10 But a storm is coming on the tenth night.
	{ set: 'lake', opt: { sky: 'wall' }, eye: [[8.5, 13.70, 46.1], [8.4, 13.75, 45.7]], target: [[5.0, 17.0, 0], [4.8, 19.5, 0]], fov: 50, enter: (w, a) => { w.night(3); rane(a); X = add(w, stormCloud()); bounce(w, [8.1, 14.2, 45.2], 1.6); }, tick: (t, w) => { const f = lightning(t, 1.55) + .8 * lightning(t, 4.9); w.dome.flash = .10 * f; X.set(t, .6 * f); },
		cast: { meera: t => ({ at: [7.70, 12, 42.45], turn: 3.25, look: [2, 34, -60], handL: { at: [7.50, 13.04, 41.75], dir: [0, 0, -1], palm: [0, -1, 0], curl: .7 } }), rane: t => ({ at: [8.62, 12, 42.55], turn: 3.0, look: [6, 34, -60] }) } },
	// 11 Go home, Meera.
	pale({ eye: [[7.75, 13.42, 44.25], [7.85, 13.42, 44.2]], target: [10.6, 13.05, 43.75], fov: 40, enter: (w, a) => { w.night(3); rane(a); go = stroll([[7.0, 43.7], [10.9, 43.7]], { speed: 1.15, from: -2.75, ground: () => 12 }); }, cast: { rane: t => { const s = go(t); return { ...s, head: [.10 * smooth(1.1, 1.7, t), -.10 * smooth(1.1, 1.8, t), 0], look: [30, 13.3, 43.7] }; } } }),
	// 12 Why was he waiting for the storm?
	watch({ eye: [[.66, 1.40, -2.30], [.69, 1.40, -2.20]], target: [.745, 1.37, -.9], fov: 40, aperture: .006, exposure: 1.5,
		enter: async (w, a) => { mouth(a.meera, { teeth: .35 }); dark(a.meera); await w.night('dusk'); const m = w.lamps[1]; m.home.set(.22, 1.62, -1.20); m.size = [.10, .12, .02]; m.power = m.light.intensity = .62; const dusk = new THREE.PointLight(new THREE.Color(.55, .66, 1), .75, 5, 2); dusk.position.set(.2, 1.75, -2.4); add(w, dusk); w.chair.visible = w.shawl.visible = false; const glass = await loadTexture('baked/lake-dusk.jpg', { srgb: true, repeat: false }); X = add(w, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), new THREE.MeshBasicMaterial({ map: glass, color: 0x2a2a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); X.position.set(.575, 1.5, -1.36); X.rotation.y = Math.PI; },
		cast: { meera: t => ({ at: [.74, 0, -.84], turn: 2.95, look: between([-1.4, 1.1, -4.5], [-2.6, 1.15, -4.2], smooth(.3, 2.8, t)), face: { sad: .3, fear: .25 }, handL: { at: [.42, 1.075, -1.16], palm: [0, -1, 0], dir: [-.2, 0, -1], curl: .3 } }) } }),
	// 13 That night, a fourth bulb went out.
	night({ eye: [10, 26, -4], target: [-1.2, 0, -46], fov: 50, exposure: 1.35, ease: 'line', enter: w => w.night(3, 3), tick: (t, w) => { const f = (a, b) => (t < a ? 1 : t < a + .06 ? .2 : t < a + .14 ? .8 : 0); w.houses[3].level = f(1.15); w.refresh(); const h = w.street.houses[3]; h.level = t < 1.70 ? 0 : t < 1.78 ? .5 : t < 1.86 ? .1 : smooth(1.86, 2.4, t); w.street.refresh(); } }),
	// 14 I opened Baba's notebook again. A page was torn out.
	watch({ eye: (p, t) => between(over(.10, .31, -.255), over(.083, .215, -.19), smooth(.2, 3.6, t)), target: (p, t) => between(over(.080, .02, .0), over(.077, .02, .010), smooth(.2, 3.6, t)), fov: 40, aperture: .002, enter: w => { open(w, 0, .06); },
		cast: { meera: (t, w, a) => ({ ...NEAR, lean: [.30, 0, 0], look: over(.08, .03, .03), handL: { at: over(.235, .040, -.07), palm: [0, -1, 0], dir: [-.35, -.1, .9], curl: .2 }, pose: { ...a.meera.poses.stand, ...pointing(.30) }, handR: reachTo(between(over(.03, .05, -.10), over(.094, .031, mix(-.045, .035, smooth(2.4, 4.1, t))), smooth(1.5, 2.6, t)), TIP, [.40, -.30, .85], [.1, -1, -.2], { curl: .95, elbow: [-1, -.3, -.4] }) }) } }),
	// 15 But the page under it still held the marks of his pen.
	watch({ eye: (p, t) => between(over(-.012, .135, -.13), over(.012, .125, -.12), p), target: (p, t) => between(over(-.012, .019, .032), over(.012, .019, .034), p), fov: 38, aperture: .0015, near: .03, ease: 'line', enter: w => { open(w, 0, .55); w.lantern(.10); X = new THREE.SpotLight(new THREE.Color(1, .66, .32), .9, 3, .5, .8, 2); add(w, X, X.target); },
		tick: (t, w) => { const k = smooth(.1, 2.0, t); X.position.set(...over(mix(.16, .38, k), mix(.42, .062, k) + .004 * Math.sin(t * 2.1), .09)); X.target.position.set(...over(0, .019, .03)); X.target.updateMatrixWorld(); X.intensity = mix(.45, 1.25, k); } }),
	// 16 I took a pencil, and I rubbed. Slowly, words came up, white on black.
	watch({ eye: (p, t) => between(over(.085, .31, -.11), over(.075, .28, -.09), p), target: (p, t) => between(over(.013, .019, .033), over(.013, .019, .024), smooth(1, 6.5, t)), fov: 40, aperture: .0015, near: .04, enter: (w, a) => { B = open(w, 0, .25); pen(a); }, tick: t => B.under.rub(rubbing(still(t))),
		cast: { meera: t => { const [x, y] = tip(rubbing(t)), k = smooth(.2, 1.05, t), at = B.spot(x, y, .0005 + .05 * (1 - k)); return { ...NEAR, lean: [.36, 0, 0], look: over(0, .03, .03), handR: writing([at[0] - .06 * (1 - k), at[1], at[2] - .04 * (1 - k)]), handL: { at: over(.235, .040, -.07), palm: [0, -1, 0], dir: [-.45, -.1, .9], curl: .2 } }; } } }),
	// 17 Ten houses. Ten names. One, Joshi. Two. Three. Four.
	watch({ eye: (p, t) => between(over(0, .43, -.125), over(.014, .225, -.095), smooth(1.6, 7.4, t)), target: (p, t) => between(over(0, .019, -.018), over(.014, .019, .022), smooth(1.6, 7.4, t)), fov: 36, aperture: .002, enter: w => { open(w, STROKES.length, .25); } }),
	// 18 In the same order the lights were going out. It was a list.
	night({ eye: [[-1.5, 13.6, 27], [-2, 13.4, 25]], target: [-6.6, 3.0, -46], fov: 32, exposure: 2.4, enter: w => w.night(4) }),
	// 19 And I went down it with my finger.
	watch({ eye: (p, t) => over(.004, .20, follow(t) - .115), target: (p, t) => over(.004, .019, follow(t) + .002), fov: 40, aperture: .0015, near: .04, enter: w => { B = open(w, STROKES.length, .25); },
		cast: { meera: (t, w, a) => { return { ...NEAR, pose: { ...a.meera.poses.stand, ...pointing(.55) }, lean: [.36, 0, 0], look: over(0, .03, .03), handR: reachTo(B.spot(finger(t)[0], finger(t)[1], .004), TIP, [.55, -.30, .78], [.1, -1, -.2], { curl: .95, elbow: [-1, -.2, -.4] }) }; } } }),
	// 20 Number six was little Chotu.
	watch({ eye: (p, t) => { const q = B.spot(425, rowY(6)); return [q[0], q[1] + mix(.225, .205, p), q[2] - .075]; }, target: () => B.spot(425, rowY(6)), fov: 40, aperture: .0015, near: .04, enter: w => { B = open(w, STROKES.length, .25); X = add(w, marble(1)); },
		tick: (t, w) => { const k = 1 - (1 - Math.min(1, Math.max(0, (t - .1) / 1.75))) ** 2.2, a = B.spot(1500, rowY(6) - 70), b = B.spot(640, rowY(6) + 2), p = between(a, b, k); X.position.set(p[0], p[1] + .0085, p[2]); X.rotation.set(.4, 0, (a[0] - p[0]) / .0085); w.lantern(1 - .5 * smooth(.9, 1.3, t) * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3))); } }),
	// 21 Number ten was me.
	watch({ eye: (p, t) => { if (t >= CUT) return between([.06, 1.03, .74], [.09, 1.035, .62], (t - CUT) / 1.93); const q = B.spot(400, rowY(10)); return [q[0], q[1] + mix(.195, .172, t / CUT), q[2] - .07]; }, target: (p, t) => (t < CUT ? B.spot(400, rowY(10)) : [.265, 1.055, -.34]), focus: (p, t) => (t < CUT ? undefined : 1.02), fov: (p, t) => (t < CUT ? 40 : 38), aperture: (p, t) => (t < CUT ? .0015 : .005), near: .04, enter: (w, a) => { mouth(a.meera, { teeth: .35 }); B = open(w, STROKES.length, .25); dark(a.meera); },
		tick: (t, w) => { w.lantern(t < CUT ? 1 - .35 * smooth(.6, 1.4, t) : .66 + .16 * Math.sin(t * 13) * Math.sin(t * 5.1)); w.phone.ring(t - 2.28); },
		cast: { meera: t => { const k = smooth(2.32, 2.62, t); return { ...SEAT, hidden: t < CUT, lean: [mix(.30, .22, k), 0, 0], look: between(over(0, .02, .0), [.36, .95, .20], k), face: { fear: .45 + .4 * k, sad: .3, open: 0 }, handL: { at: over(.235, .035, -.08), palm: [0, -1, 0], dir: [-.45, -.1, .9], curl: .2 }, handR: { at: over(-.10, .045, -.09), palm: [0, -1, 0], dir: [.5, -.15, .85], curl: .25 } }; } } }),
];

/** A mouth that talks between a and b seconds. */
function talk(t, a, b) { return t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1)); }
/** Strokes of the pencil after t seconds of shot 16. */
function rubbing(t) { return Math.max(0, t - 1.1) * 2.9; }
/** The start of the picture that t is in (the shot begins .12 of a picture late): the page is painted only once a picture. */
function still(t) { return Math.floor(t * 24 + .25) / 24; }
/** Shot 19: the finger rests a moment at every name. */
function finger(t) { const x = Math.min(4.35, Math.max(0, t - .15) / .56), i = Math.floor(x); const k = smooth(.35, 1, x - i), end = [540, 640, 620, 560, 640, 580]; return [mix(end[i], end[i + 1], k) - 130, rowY(1 + i + k) + 66]; }
function follow(t) { return B.spot(0, rowY(1 + Math.min(4, Math.max(0, t - .1) / .56)))[2] - BOOK[1]; }
