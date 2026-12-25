import * as THREE from 'three';
import { anklet, brassLamp, lampLight, torch, torchLight } from '../props.js';
import { combed, holdTorch, sit, stroll, torchHand } from '../moves.js';
import { mix, noise2, smooth } from '../util.js';
import { lampsOf1998, leak, packet, rake, plop, soft, stormLantern, tornPage, welcome } from './08-things.js';
import { RAISED, carried, hold, longSkirt } from './08-held.js';

// Part 8, Inside the Wall. One shot for every line of plan/08.json.
const V = (...a) => new THREE.Vector3(...a), PI = Math.PI, between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const ten = o => ({ set: 'house', opt: { kind: 'ten', time: 'night' }, ...o }), watch = o => ({ set: 'watch', ...o }), lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), tunnel = o => ({ set: 'tunnel', ...o }), old = o => ({ set: 'village', ...o });
/** A mouth that talks between a and b seconds. */
const talk = (t, a, b) => t < a || t > b ? 0 : .10 + .28 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1));
/** Go through a list of [second, [x, y, z]] softly. */
const path = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; return between(keys[i][1], keys[i + 1][1], smooth(keys[i][0], keys[i + 1][0], t)); };
let L, K, T, B, F, D, R, S, go;
const CUT = 2.35;                                             // shot 16 goes from the hands to the foot at this second

/** House ten: the photograph in two hands. Its picture looks at whoever holds it. */
function photoAt(w, at, eyes) { const p = w.photo; p.position.set(...at); p.lookAt(V(...eyes)); p.back.rotation.set(-PI / 2, PI, 0); p.updateMatrixWorld(true); return p; }
const grips = p => { const h = s => { const d = V(-s * .10, .55, -.75).transformDirection(p.matrixWorld), n = V(-s, 0, .10).transformDirection(p.matrixWorld); return { at: p.localToWorld(V(s * .150, -.055, .004)).toArray(), dir: d.toArray(), palm: n.toArray(), curl: .85 }; }; return { handR: h(1), handL: h(-1) }; };

/** The tunnel, where Baba was found. He sits with his back to the wall and faces +x; Meera kneels before him. */
const Z = -10.6, BABA = { at: [-.50, 0, Z], turn: PI / 2, hips: [-.56, .13, Z], feet: [[.02, 0, Z - .13], [-.02, 0, Z + .13]] }, MEERA = { at: [.14, 0, Z], turn: -PI / 2, hips: [.16, .27, Z], feet: [[.36, .02, Z + .10], [.36, .02, Z - .10]], knees: [-1, -.25, 0] };

/** The street of 1998: a point before the last house. x along its wall, z out from it, up from the ground. */
const last = (w, x, z, up = 0) => { const p = w.street.houses[9].local(V(x, 0, z)).add(w.street.holder.position); p.y = up - w.h; return p; };
const dry = (w, x, y, z) => [x, y - w.h, z];
/** Water over the street while it comes up in shot 13. */
const rise = t => .02 + 1.45 * smooth(-.3, 5.4, t);

export default [
	// 1 The ten houses were empty all along.
	ten({ eye: [[.34, 1.17, -.26], [.10, 1.30, .72]], target: [[.42, 1.23, -1.0], [.38, 1.10, -1.1]], fov: 40, aperture: .006, ease: 'out', enter: w => { photoAt(w, [.42, 1.12, -.93], [.42, 1.45, -1.12]); L = soft(w, { power: .8, color: [1, .60, .26] }); L.set([.86, 1.0, -.45]); },
		cast: { meera: (t, w) => ({ at: [.42, 0, -1.24], turn: 0, look: w.photo.localToWorld(V(-.03, .05, 0)).toArray(), head: [.05, 0, .03], face: { sad: .45, fear: .15 }, ...grips(w.photo) }) } }),
	// 2 A photograph of me, in the arms of a woman I had never seen.
	ten({ eye: (p, t, w) => w.photo.localToWorld(V(...between([.050, .055, .30], [-.024, .104, .19], smooth(1.5, 4.6, t)))).toArray(), target: (p, t, w) => w.photo.localToWorld(V(...between([.040, .058, 0], [-.028, .104, 0], smooth(1.5, 4.6, t)))).toArray(), fov: 25, aperture: .0025, near: .03,
		enter: w => { w.flame(0); w.lamp.visible = false; photoAt(w, [.50, 1.12, -.40], [.50, 1.45, -.05]); L = soft(w, { power: .42, color: [1, .74, .48] }); }, tick: (t, w) => L.set([.92 + .01 * Math.sin(t * 2.3), 1.44, -.16], .92 + .16 * noise2(t * 6.3, 4)),
		cast: { meera: (t, w) => ({ at: [.50, 0, -.02], turn: PI, look: w.photo.position.toArray(), ...grips(w.photo) }) } }),
	// 3 The constable went for help. I stayed.
	{ set: 'road', opt: { sky: 'evening' }, eye: (p, t, w) => [mix(-3.3, -2.9, p), w.stand(-3.3, w.road(-3.3)).y + 1.50, w.road(-3.3) + 1.7], target: (p, t, w) => [6, w.stand(6, w.road(6)).y + 1.0, w.road(6) + .55], fov: 46, exposure: 1.9, enter: (w, a) => { combed(a.meera); const h = new THREE.HemisphereLight(0xffc896, 0x7a5a40, 1.5); w.root.add(h); w.props.push(h); },
		cast: { meera: (t, w) => ({ at: w.stand(.4, w.road(.4) + 1.45).toArray(), turn: PI / 2 + .1, look: [w.jeep.position.x, 1.3, w.jeep.position.z] }),
			constable: (t, w) => { const x = 3.6 + 2.6 * t + 1.1 * t * t, j = w.jeep; j.place(x); j.position.y += .012 * noise2(t * 9, 2); j.rotation.z = .02 * (noise2(t * 5, 7) - .5); j.spin(x / .36); j.updateMatrixWorld(true); const q = (a, b, c) => j.localToWorld(V(a, b, c)).toArray(); return { at: q(-.28, .7, .34), turn: j.rotation.y + PI / 2, hips: q(-.30, .98, .34), feet: [q(.16, .70, .24), q(.16, .70, .44)], look: q(9, 1.4, .34), handL: { at: q(.16, 1.26, .20), palm: [0, -1, 0], curl: 1 }, handR: { at: q(.16, 1.26, .48), palm: [0, -1, 0], curl: 1 } }; } } },
	// 4 By the ninth night, nine lights were burning.
	lake({ eye: [[3.4, 25, 0], [3.5, 23.6, -2.6]], target: [[4.6, -8.4, -52], [4.7, -8.6, -51.4]], fov: 50, ease: 'line', exposure: 1.5, enter: w => { w.sky('night'); w.night(9); } }),
	// 5 The phone rang. But she did not ask her question.
	watch({ eye: [[-.50, 1.24, .74], [-.40, 1.26, .56]], target: (p, t) => between([.32, .98, -.16], [.25, 1.08, -.36], smooth(1.6, 3.2, t)), focus: (p, t, w, a) => a.meera.at('head'), fov: 47, aperture: .005,
		enter: async (w, a) => { combed(a.meera); await w.night(9); w.view.set(.28, .20, .40); w.log.visible = false; w.tea.visible = false; R = w.phone.hand.clone(true); a.meera.hold('R', R, { at: [.012, 0, .056] }); R.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0))); },
		tick: (t, w) => { w.phone.ring(t < 1.55 ? t - .28 : -1); w.phone.hand.visible = t < 1.62; R.visible = t >= 1.62; },
		cast: { meera: t => ({ ...sit([.30, 0, -.62], 0), lean: [mix(.30, .06, smooth(1.6, 2.5, t)), 0, 0], look: between([.36, .93, .13], [-.55, 1.02, 1.5], smooth(1.9, 2.6, t)), face: { fear: .25 + .15 * smooth(2.4, 3.4, t) },
			handR: lift(t), handL: { at: [.52, .80, -.14], palm: [0, -1, 0], dir: [-.3, -.1, 1], curl: .2 } }) } }),
	// 6 Your Baba is inside the wall. Take a light.
	watch({ eye: [[.80, 1.10, .13], [.76, 1.10, .06]], target: (p, t, w, a) => a.meera.at('eye.L').lerp(a.meera.at('eye.R'), .46).add(V(0, .015, 0)).toArray(), focus: (p, t, w, a) => a.meera.at('eye.L'), fov: [10.6, 9.8], aperture: .004,
		enter: async (w, a) => { await w.night(9); w.root.traverse(o => { if (o.isLight && o.intensity === 1.1) o.intensity = .35; }); w.phone.hand.visible = false; R = w.phone.hand.clone(true); R.visible = true; a.meera.hold('R', R, { at: [.012, 0, .056] }); R.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0))); },
		cast: { meera: t => ({ ...sit([.30, 0, -.62], 0), lean: [.06, 0, 0], look: between([.62, .96, 1.3], [.86, 1.14, 1.2], smooth(.55, .95, t)), face: { fear: mix(.05, .62, smooth(.6, 1.35, t)) }, handR: lift(9) }) } }),
	// 7 A dam is not solid. There is a tunnel in it.
	{ set: 'foot', eye: [[2.2, .75, 13.5], [1.5, .80, 9.6]], target: (p, t) => between([.8, 15, -9], [.0, 2.6, 0], smooth(.7, 4.8, t)), focus: (p, t) => mix(18, 9.5, smooth(1, 5, t)), fov: 54, exposure: .62, enter: (w, a) => { T = holdTorch(a.meera, torch()); rake(w); L = torchLight(w, { power: 130, cone: .20, beam: 9 }); go = stroll([[-3.0, 7.2], [-1.5, 4.2], [-.15, 1.5]], { speed: 1.05, from: .3 }); },
		tick: (t, w) => L.follow(T, aimFoot(t)), cast: { meera: t => { const g = go(t); return { ...g, ...torchHand(g.at, g.turn, aimFoot(t)), look: aimFoot(t).toArray() }; } } },
	// 8 I found the iron door, and broke the lock.
	tunnel({ eye: [[.20, 1.34, -5.4], [.10, 1.38, -4.5]], target: [0, 1.34, 0], focus: 4.6, fov: 38, shake: .25, exposure: (p, t) => mix(1.5, 1, smooth(1.9, 2.6, t)), enter: (w, a) => { T = holdTorch(a.meera, torch()); L = torchLight(w, { power: 60, cone: .42, beam: 10 }); },
		tick: (t, w) => { const at = s => t > s ? Math.exp(-(t - s) * 9) : 0; w.door(.014 * (at(1.0) + at(1.75)) * Math.sin(t * 60) ** 2 + smooth(1.95, 2.75, t)); w.outside(.7); const k = smooth(1.8, 2.6, t); L.follow(T, [mix(.02, .10, k) + .12 * Math.sin(t * 2.1) * (1 - k), mix(1.52, 1.36, k) + .03 * Math.sin(t * 3.3), -5]); },
		cast: { meera: t => { const z = mix(.62, -.35, smooth(2.1, 3.4, t)), at = [.10, 0, z]; return { at, turn: PI, walk: .62 - z, stride: smooth(2.0, 2.3, t), ...torchHand(at, PI, [.1, 1.3, -5], 1.54, mix(.62, .20, smooth(1.75, 2.4, t))), look: [.1, 1.35, -6], face: { fear: .4 } }; } } }),
	// 9 And there he was. Thin, and cold, and alive.
	tunnel({ eye: (p, t) => EYE9(t), target: (p, t) => LOOK9(t), fov: (p, t) => mix(44, 34, smooth(1.4, 8, t)), aperture: .005, shake: .45, exposure: (p, t) => mix(3.0, 2.0, smooth(.3, 1.3, t)) / 2.4,
		enter: (w, a) => { shirt(a.baba); biscuits(w); L = torchLight(w, { power: 40, cone: .36, beam: 2.4 }); D = leak(w, -.50, -9.52, { every: 1 }); }, tick: (t, w) => { D.set(t + .60); const to = V(...LOOK9(t - .10)), e = EYE9(t); to.x += .05 * Math.sin(t * 2.1); to.y += .03 * Math.sin(t * 2.9); L.set(V(e[0] - .20, e[1] - .10, e[2] + .12), to, mix(1, .30, smooth(.25, 1.3, t)) * mix(1, .55, smooth(6, 7, t))); },
		cast: { baba: t => { const k = smooth(.85, 1.9, t); return { ...BABA, lean: [mix(.34, .12, k), 0, 0], head: [mix(.45, .0, k), 0, 0], look: between([.6, .1, Z], [.32, 1.0, -9.0], k), face: { sad: .35, blink: .45 * (1 - smooth(1.9, 2.9, t)), open: .10 * k }, ...lap() }; } } }),
	// 10 Baba held my face, and he told me everything.
	tunnel({ eye: [[-.24, .98, -8.86], [-.22, .95, -9.02]], target: [[-.17, .74, Z], [-.16, .76, Z]], focus: (p, t, w, a) => a.meera.at('eye.L'), fov: 36, aperture: .005, enter: (w, a) => { combed(a.meera); pair(w, [-.12, .62, Z + .62], .62); shirt(a.baba, true); },
		cast: { baba: (t, w, a) => ({ ...BABA, hips: [-.42, .13, Z], lean: [.20, 0, 0], look: [.05, .92, Z], face: { sad: .5, open: .7 * talk(t, 2.2, 4.3) }, ...cheeks(t, a) }), meera: t => ({ ...MEERA, lean: [.24, 0, 0], look: [-.36, .76, Z], face: { sad: .55 } }) } }),
	// 11 So Rane closed the gates one night early.
	lake({ eye: [[13.75, 12.62, 42.25], [13.55, 12.66, 42.22]], target: [[11.6, 13.62, 43.05], [11.6, 13.58, 43.02]], focus: (p, t, w, a) => a.rane.at('head'), fov: 50, aperture: .005, exposure: 1.15, enter: w => { w.sky('storm'); w.night(10, 0); w.rain.amount = .6; w.rain.light = 1.3; B = welcome(w, 7.0, 45.1, PI / 2); L = soft(w, { power: 5, haze: 0, shadow: false }); L.set([13.0, 14.0, 41.75]); K = soft(w, { power: 10, shadow: false, haze: 5, color: [1, .55, .25] }); K.set([7.8, 16.9, 44.6]); },
		tick: (t, w) => { B.wave(t); w.dam.wheel.rotation.z = -turnOf(t)[1]; },
		cast: { rane: { rig: 'rane', as: 'youngrane', do: t => { const [q] = turnOf(t), h = (s, a) => ({ at: [12 + .475 * Math.cos(a), 13.25 + .475 * Math.sin(a), 42.60], dir: [s * .12, .12, -1], palm: [-Math.cos(a), -Math.sin(a), -.25], curl: 1.05 }); return { at: [12, 12, 43.03], turn: PI, lean: [.20, .22 * q, 0], look: between([12, 13.2, 42.5], [10.6, 13.0, 36], smooth(2.6, 3.8, t)), handR: h(1, q), handL: h(-1, PI + q), face: { smile: .25 * smooth(4, 5.5, t) } }; } } } }),
	// 12 The village was still asleep.
	old({ eye: (p, t, w) => dry(w, mix(1.6, 1.2, p), mix(8.6, 8.0, p), 21), target: (p, t, w) => dry(w, 0, .6, -2), fov: 46, exposure: 1.4, enter: w => { w.dome.set('night', w); w.level(0); w.street.setLit(10); w.rain.amount = 0; w.mist = 1.5; lampsOf1998(w); }, tick: (t, w) => lampsOf1998(w) }),
	// 13 I saw their lamps go out, one by one.
	old({ eye: (p, t, w) => dry(w, mix(-1.5, -1.0, p), mix(7.4, 6.2, p), mix(17.5, 15.5, p)), target: (p, t, w) => dry(w, .2, .6, -4), fov: 46, exposure: (p, t) => mix(1.2, 1.7, p), enter: w => { w.dome.set('night', w); w.rain.amount = .35; w.rain.light = .8; w.mist = 2.2; },
		tick: (t, w) => { w.street.houses.forEach((h, i) => { const s = t - (.55 + i * .40 + .10 * Math.sin(i * 5)); h.level = i === 9 || s < 0 ? 1 : s < .08 ? .35 : s < .18 ? .8 : 0; }); w.level(rise(t)); lampsOf1998(w); } }),
	// 14 I could only reach the last house.
	old({ eye: (p, t, w) => { const g = RUN(t); return dry(w, g[0], 1.50 + .05 * Math.sin(t * 13), g[1]); }, target: (p, t, w) => { const g = RUN(t); return dry(w, mix(1.2, 2.9, p) + .06 * Math.sin(t * 6.5), 1.12, g[1] - 5); }, focus: 5, fov: 54, exposure: 1.5, shake: .7,
		enter: async (w, a) => { storm(w, .55, 1); w.street.setLit([10]); lampsOf1998(w); K = await stormLantern(); K.flame.material.color.multiplyScalar(.2); w.stage.add(K); w.props.push(K); L = lampLight(w, { power: 5, haze: 1.1 }); },
		tick: (t, w) => { const [x, y, z] = HELD(t, w); K.position.set(x, y, z); K.rotation.set(.12 * Math.sin(t * 6.5 + .5), 0, .07 * Math.sin(t * 6.5)); L.follow(K, t); },
		cast: { baba: { rig: 'baba', as: 'youngbaba', do: (t, w) => { const g = RUN(t), h = HELD(t, w); return { at: dry(w, g[0] - .02, 0, g[1] + .24), turn: PI - .18, walk: t * 3, stride: 1, run: true, look: dry(w, 2.5, 1.2, g[1] - 6), handR: { at: h, dir: [.1, .25, -1], palm: [-1, 0, 0], curl: 1.1 } }; } } } }),
	// 15 A woman stood in water up to her neck, holding a child above her head.
	old({ eye: (p, t, w) => last(w, -.30, 5.85, 1.82).toArray(), target: (p, t, w) => last(w, .03, 3.2, 1.58).toArray(), focus: (p, t, w, a) => a.aai.at('head'), fov: 40, exposure: 1.7, shake: .25, enter: (w, a) => { storm(w, 1.27, .7); w.street.setLit([10]); w.street.houses[9].level = .5; w.level(1.27); lampsOf1998(w); jewels(a.meeru); S = longSkirt(a.meeru); w.stage.add(S.group); w.props.push(S.group); L = soft(w, { power: 5.0, haze: 0 }); K = soft(w, { power: .8, shadow: false, color: [1, .70, .42] }); },
		tick: (t, w) => { S.set(); K.set(last(w, -.4, 5.4, 1.5)); L.set(last(w, -.75, 5.3, 1.95).add(V(.03 * Math.sin(t * 2.2), .02 * Math.sin(t * 3.1), 0)), .92 + .16 * noise2(t * 6, 3)); },
		cast: { aai: (t, w) => lifting(t, w), meeru: (t, w) => lifted(t, w) } }),
	// 16 She gave her to me. Bring her home when it is dry.
	old({ eye: (p, t, w, a) => (t < CUT ? last(w, mix(2.60, 2.48, t / CUT), mix(3.70, 3.72, t / CUT), 1.74) : loose(a, w).add(last(w, .30, .95, 0)).sub(last(w, 0, 0, 0)).setY(.38)).toArray(), target: (p, t, w, a) => (t < CUT ? last(w, 0, mix(3.79, 3.81, smooth(.2, 1.9, t)), 1.62) : loose(a, w).setY(loose(a, w).y - .02 - .20 * smooth(3.05, 3.6, t))).toArray(), focus: (p, t, w, a) => t < CUT ? last(w, .08, 3.80, 1.8) : loose(a, w), fov: (p, t) => t < CUT ? mix(35.5, 34, smooth(.2, 2.2, t)) : 17, aperture: .004, exposure: 1.7, shake: .2,
		enter: (w, a) => { storm(w, 1.27, .5); w.street.setLit([]); w.level(1.27); lampsOf1998(w); jewels(a.meeru, true); S = longSkirt(a.meeru); w.stage.add(S.group); w.props.push(S.group); F = anklet(.028, false); w.stage.add(F); w.props.push(F); L = soft(w, { power: 3.2 }); K = soft(w, { power: 1.5, shadow: false, color: [1, .70, .42] }); D = plop(w, 0, 0); },
		tick: (t, w, p, a) => { S.set(t < CUT); K.set(last(w, 1.7, 2.7, 1.75), t < CUT ? 1 : 0); L.set(last(w, 1.15, 4.9, 2.15), .92 + .16 * noise2(t * 6, 3)); slip(t, w, a); },
		cast: { aai: (t, w) => ({ ...giving(t, w), hidden: t >= CUT }), meeru: (t, w) => t < CUT ? given(t, w) : child(t, w), baba: { rig: 'baba', as: 'youngbaba', do: (t, w) => ({ ...taking(t, w), hidden: t >= CUT }) } } }),
	// 17 That child was you, Meera.
	tunnel({ eye: [[-.58, .96, -9.98], [-.53, .95, -10.06]], target: [.04, .87, Z + .04], focus: (p, t, w, a) => a.meera.at('eye.L'), fov: 32, aperture: .005, enter: (w, a) => { combed(a.meera); pair(w, [-.42, .74, Z + .52], .55); },
		cast: { meera: t => ({ ...MEERA, lean: [.14, 0, 0], look: between([-.46, .78, Z], [-.62, .52, Z + .5], smooth(1.3, 2.2, t)), head: [.03 * smooth(1.2, 2.2, t), 0, .03], face: { fear: .5 * smooth(.35, .9, t) * (1 - .6 * smooth(1.4, 2.2, t)), sad: mix(.35, .95, smooth(.8, 2.0, t)), open: .16 * smooth(.6, 1.2, t) } }) } }),
	// 18 The woman on the phone is your mother.
	watch({ eye: [[.86, 1.34, 1.55], [.62, 1.12, .86]], target: [[.44, .92, -.1], [.36, .85, .1]], focus: (p, t) => mix(1.5, .82, p), fov: 42, exposure: 2.0, enter: async w => { await w.night(9); w.lantern(0); w.shawl.visible = true; w.log.visible = false; w.view.set(.97, .23, .30); L = soft(w, { color: [.52, .72, 1], power: 1.5 }); L.set([-.55, 1.9, -.9]); } }),
	// 19 And I never had the courage to answer.
	tunnel({ eye: [[.20, .88, -9.92], [.16, .87, -9.98]], target: [-.42, .78, Z], focus: (p, t, w, a) => a.baba.at('eye.L'), fov: 31, aperture: .005, enter: (w, a) => { shirt(a.baba); pair(w); },
		cast: { baba: t => ({ ...BABA, lean: [.14, 0, 0], look: between([.1, .84, Z], [.42, .28, -9.75], smooth(.1, 1.0, t)), head: [.10 * smooth(.4, 1.4, t), 0, -.04], face: { sad: .9, open: .7 * talk(t, .2, 2.7), blink: .35 * smooth(1.9, 2.5, t) }, ...lap() }) } }),
	// 20 Behind us, the iron door closed.
	tunnel({ eye: [[.10, 1.12, -13.0], [.06, 1.14, -12.3]], target: [0, 1.15, 0], focus: (p, t) => mix(3, 11, smooth(0, .7, t)), fov: 30, enter: (w, a) => { shirt(a.baba); L = soft(w, { power: .5, color: [1, .93, .78], shadow: false }); L.set([.05, .30, -10.2]); },
		tick: (t, w) => { const k = 1 - smooth(.45, 2.12, t) ** 1.3; w.door(k); w.outside(k > .002 ? 7 : 0); L.set([.05, .30, -10.2], 1 - .75 * smooth(2.1, 2.5, t)); },
		cast: { baba: t => ({ ...BABA, turn: PI / 2 - .5, look: [0, 1.3, 0], ...lap() }), meera: t => ({ ...MEERA, turn: -.35 * smooth(.2, .9, t) - (PI / 2) * (1 - smooth(.2, .9, t)), look: between([-.5, .8, Z], [0, 1.3, 0], smooth(.1, .8, t)) }), rane: t => ({ at: [.04, 0, .62], turn: PI, look: [0, 1.4, -9], handR: { at: [-.42, 1.05, .25], palm: [0, 0, -1], dir: [0, 1, -.2], curl: .5 } }) } }),
	// 21 You should have kept counting, old man.
	tunnel({ eye: [[.012, 1.74, -.80], [.006, 1.70, -.64]], target: (p, t) => between([-.035, 1.47, .20], [-.012, 1.53, .25], smooth(1.4, 3.2, t)), focus: (p, t, w, a) => a.rane.at('eye.L').add(V(0, 0, -.05)), fov: 33, aperture: .0035, near: .05, enter: (w, a) => { L = torchLight(w, { power: 6, cone: .115, beam: .5 }); F = tornPage(); a.rane.attach('spine01', F, { at: [.083, .092, .158], rot: [-.12, .10, -.10] }); },
		tick: (t, w) => { w.outside(.55); w.door(0); L.set(V(.05, 1.52, -1.0), V(mix(-.075, -.005, smooth(1.3, 2.7, t)), mix(1.395, 1.57, smooth(1.3, 3.0, t)), mix(.19, .28, smooth(1.3, 3, t))), mix(.34, .95, smooth(1.4, 3.0, t)) + .08 * noise2(t * 3, 1)); },
		cast: { rane: t => ({ at: [.0025, 0, .36], turn: PI, look: [.02, 1.62, -1.2], head: [.03, 0, .03 * Math.sin(t * .6)], face: { open: talk(t, 3.1, 5.45), smile: .30 * smooth(5.2, 6.2, t) } }) } }),
];

/** The hand that lifts the receiver: on the cradle, up, at the ear. */
function lift(t) {
	const k = smooth(1.62, 2.12, t), m = smooth(2.0, 2.5, t), r = smooth(.75, 1.25, t), S = [.30, 0, -.62], h = 1.54, up = -.355;
	const rest = [.20, .82, -.02], on = [.363, .993, .124], mid = [.27, 1.10, -.18], ear = [S[0] - .128, .885 * h + up + .006, S[2] + .05];
	const at = t < 1.62 ? between(rest, on, r) : between(between(on, mid, k), between(mid, ear, m), m);
	const dir = between(between([.1, -.15, 1], [0, 1, .15], k), [.12, -.15, -1], m), palm = between(between([0, -1, 0], [1, 0, .5], k), [1, 0, .05], m);
	return { at, dir, palm, curl: mix(.35, .85, r), elbow: [-.55, -1, .35 * m] };
}
/** Where the torch looks on the dam wall while she walks to the door. */
function aimFoot(t) { const k = smooth(1.6, 4.2, t); return V(mix(-1.6, .05, k) + .25 * Math.sin(t * 1.3) * (1 - k), mix(4.6, 1.25, k), mix(-1.5, 0, k)); }
/** The way of the torch and of the eyes in shot 9: floor, feet, face, bowl, biscuits. */
function EYE9(t) { return path([[0, [.40, 1.30, -7.7]], [1.3, [.38, 1.16, -8.70]], [5.0, [.34, 1.0, -9.15]], [6.6, [.22, .80, -8.92]], [9.6, [.12, .62, -9.02]]])(t); }
function LOOK9(t) { return path([[0, [-.24, .02, -9.55]], [1.05, [-.42, .70, Z]], [5.15, [-.44, .72, Z]], [5.85, [-.46, .10, -9.54]], [7.75, [-.45, .06, -9.54]], [8.5, [-.30, .03, -9.70]], [9.6, [-.29, .03, -9.70]]])(t); }
/** The biscuit packet of the set is a plain block; this one can be looked at closely, and lies where the torch finds it first. */
function biscuits(w) { w.packet ??= w.inner.root.children.find(c => Math.abs(c.position.z + 11.3) < .001 && Math.abs(c.position.x + .42) < .001); w.packet.visible = false; const p = packet(); p.position.set(-.27, .004, -9.72); p.rotation.y = .75; w.stage.add(p); w.props.push(p); }
/** Two old hands, resting. */
function lap() { return { handL: { at: [-.20, .33, Z - .10], dir: [.9, -.25, .30], palm: [0, -1, 0], curl: .5 }, handR: { at: [-.18, .36, Z + .08], dir: [.9, -.25, -.30], palm: [0, -1, 0], curl: .5 } }; }
/** Meera and Baba, and the light of the torch that lies between them. */
function pair(w, at = [-.16, .42, Z + .42], power = .62) { const t = torch(); t.position.set(-.05, .022, Z + .42); t.rotation.y = 1.2; w.stage.add(t); w.props.push(t); t.lens.visible = false; biscuits(w); L = soft(w, { color: [1, .90, .72], power }); L.set(at); K = soft(w, { color: [.55, .72, 1], power: 1.5, shadow: false }); K.set([-.2, 1.9, Z - 1.6]); }
/** With both arms raised, the skin of his chest and shoulders comes through the shirt that covers it. closed: leave that skin out. The same body plays all his shots, so the others put it back. */
function shirt(actor, closed = false) {
	const g = actor.group.children.find(c => c.name === 'skin').geometry, u = g.userData; u.all ??= g.index;
	if (closed && !u.closed) {
		const under = new Set(actor.info.bones.flatMap((b, i) => /^(clavicle|shoulder|upperarm|breast|spine)/.test(b) ? [i] : [])), bone = g.attributes.skinIndex, weight = g.attributes.skinWeight, all = u.all.array, keep = [];
		const covered = v => { let k = 0; for (let j = 0; j < 4; j++) if (under.has(bone.getComponent(v, j))) k += weight.getComponent(v, j); return k > .4; };
		for (let i = 0; i < all.length; i += 3) if (![all[i], all[i + 1], all[i + 2]].every(covered)) keep.push(all[i], all[i + 1], all[i + 2]);
		u.closed = new THREE.BufferAttribute(new Uint32Array(keep), 1);
	}
	g.setIndex(closed ? u.closed : u.all);
}
/** His hands around her face: the middle of her cheeks when she kneels before him. */
const CHEEK = [-.005, .868];
function cheeks(t, a) {
	const k = smooth(-.4, .9, t), c = CHEEK, h = s => ({ at: [c[0] + (s > 0 ? .035 : .015), mix(c[1] - .20, c[1] - (s > 0 ? .025 : 0), k), Z + s * mix(.17, .078, k)], dir: [.40, .90, -s * .12], palm: [.12, 0, -s], curl: .24, elbow: [-.2, -1, s * .5] }); return { handL: h(-1), handR: h(1) };
}
/** Turning the big wheel: [angle of the hands, angle of the wheel]. Pull, let go, take it again. */
function turnOf(t) { const c = 1.9, n = Math.floor(t / c), q = t / c - n, pull = smooth(.05, .68, q), back = smooth(.72, 1, q); return [mix(.52 - 1.04 * pull, .52, back), 1.04 * (n + pull) - .52]; }
/** Rain and dark over the street of 1998, with the water at a height. */
function storm(w, h, rain) { w.dome.set('storm', w); w.rain.amount = rain; w.rain.light = 2.0; w.level(h); }
function RUN(t) { const s = 3.0 * t; return [mix(.2, 1.4, smooth(0, 2.6, t)) + .06 * Math.sin(t * 6.5), -3.5 - s]; }
function HELD(t, w) { const g = RUN(t); return dry(w, g[0] + .26 + .05 * Math.sin(t * 6.5), 1.41 + .05 * Math.sin(t * 13 + .25), g[1] - .52); }
/** A child's two anklets, and her hair without the knot behind it: that knot hangs in the air when she is seen from the side. slipped: the left one is the loose one that slip() moves. */
function jewels(a, slipped) { a.group.traverse(o => { if (o.name === 'plaits' || o.name === 'braid') o.visible = false; }); for (const s of slipped ? ['R'] : ['L', 'R']) a.attach('foot.' + s, anklet(.030, false), { at: [0, .03, -.01] }); }
/** Shot 15: the child's waist is in her mother's hands, right above her mother's head. She faces a little to one side, so that her legs hang beside her mother's face. */
function above(t, w) { return hold(last(w, .02, 3.24, 1.705 + .006 * Math.sin(t * 1.9)), w.street.houses[9].turn + .92); }
/** A hand on her side, palm to her body, fingers up along the ribs. s: 1 her left, -1 her right. */
const onWaist = (h, s, elbow) => ({ at: h.on(s * .106, .018).toArray(), dir: h.way(-s * .10, .90, .40), palm: h.way(-s, 0, 0), curl: .42, elbow });
/** Her own small hand on top of the hand that holds her. */
const onHand = (h, s) => ({ at: h.on(s * .142, .055, -.012).toArray(), dir: h.way(-s * .15, -.62, .75), palm: h.way(-s, -.1, 0), curl: .40, elbow: h.way(s * .3, -.5, -1) });
function lifting(t, w) {
	const turn = w.street.houses[9].turn, h = above(t, w), out = s => V(s, -.1, .25).applyAxisAngle(V(0, 1, 0), turn).toArray();
	return { at: last(w, 0, 3.2).toArray(), turn, pose: RAISED, look: last(w, -.30, 5.85, 1.75).toArray(), handL: onWaist(h, 1, out(1)), handR: onWaist(h, -1, out(-1)), face: { smile: .12, sad: .25 } };
}
function lifted(t, w) { const h = above(t, w); return carried(h, { look: last(w, -.30, 5.85, 1.9).toArray(), hands: [onHand(h, 1), onHand(h, -1)], face: { smile: .1 } }); }

/** Shot 16: she goes from one pair of hands to the other and faces us. Her mother (on her left) keeps her by the waist, Baba (on her right) takes her under the arms; for the whole of the shot at least two hands are on her, and soon all four. */
function between2(t, w) { return hold(last(w, 0, mix(3.76, 3.86, smooth(.7, 2.2, t)), 1.665 + .012 * smooth(.6, 1.6, t)), w.street.houses[9].turn + PI / 2); }
function giving(t, w) {
	const turn = w.street.houses[9].turn, h = between2(t, w), down = [0, -1, 0];
	return { at: last(w, .03, 3.42).toArray(), turn, pose: RAISED, look: h.on(0, .10, .30).toArray(), face: { smile: .10, sad: .35 }, lean: [.05, 0, 0],
		handL: { at: h.on(.078, .092, .005).toArray(), dir: h.way(-.85, .40, .12), palm: h.way(-.35, 0, -1), curl: .45, elbow: down }, handR: { at: h.on(.060, -.066, .02).toArray(), dir: h.way(-.9, .35, 0), palm: h.way(0, 0, 1), curl: .35, elbow: down } };
}
function taking(t, w) {
	const turn = w.street.houses[9].turn + PI, h = between2(t, w), k = smooth(.05, .75, t), down = [0, -1, 0], come = (x, z, y) => last(w, x, 4.02, y).lerp(z, k).toArray();
	return { at: last(w, .03, 4.24).toArray(), turn, pose: RAISED, look: h.on(0, .10, .30).toArray(), lean: [.05, 0, 0],
		handR: { at: come(.20, h.on(-.045, .125, -.198), 1.44), dir: h.way(.95, .10, .1), palm: [0, 1, 0], curl: .30, elbow: down }, handL: { at: come(-.10, h.on(-.050, -.070, .07), 1.60), dir: h.way(.9, .35, 0), palm: h.way(0, 0, 1), curl: .35, elbow: down } };
}
function given(t, w) {
	const h = between2(t, w), hand = (s, x, z, y) => ({ at: h.on(s * x, z, y).toArray(), dir: h.way(-s * .35, -.45, .8), palm: h.way(-s * .3, -.8, -.4), curl: .45, elbow: h.way(s * .5, -.6, -.8) });
	return carried(h, { look: last(w, .35, mix(3.45, 3.75, smooth(1.0, 2.0, t)), 1.62).toArray(), hands: [hand(1, .10, .118, .012), hand(-1, .070, .170, .030)], face: { smile: .12 } });
}

/** The end of shot 16, near her foot: she sits high over the water, legs to one side. */
const HIGH = 1.80, SEATED = 3.77;
function child(t, w) {
	const turn = w.street.houses[9].turn + .95, P_ = (x, y, z) => last(w, x, z, y).toArray(), z = SEATED, y = HIGH - .06 + .008 * Math.sin(t * 1.9), hand = (x, dz) => ({ at: P_(x, y + .27, z + dz), palm: [0, -1, 0], curl: .35 });
	return { at: P_(0, y - .517, z), turn, hips: P_(0, y, z), feet: [P_(.40, y - .32, z + .20), P_(.33, y - .33, z + .28)], look: P_(0, y + .30, z + 1), face: { smile: .1 }, lean: [.08, 0, 0], handL: hand(.10, .30), handR: hand(-.10, .28) };
}
/** Where the loose anklet sits on her left foot. */
function loose(a) { return a.meeru.at('foot.L').add(V(0, .032, 0)); }
/** The loose anklet: on her left foot, sliding over the heel, then down into the black water. */
function slip(t, w, a) {
	const foot = a.meeru.at('foot.L'), T0 = 3.15, k = smooth(2.6, T0, t), f = Math.max(0, t - T0), y = foot.y + .03 - .085 * k - 4.9 * f * f, down = Math.sqrt((foot.y - .055) / 4.9);
	F.position.set(foot.x, y, foot.z); F.rotation.set(.3 * k + 5 * f, t, .5 * k + 3 * f); F.shake(t, smooth(2.4, 2.8, t)); F.visible = y > -.05; D.group.position.set(foot.x, 0, foot.z); D.set(t - T0 - down);
}
