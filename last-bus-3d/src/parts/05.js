import * as THREE from 'three';
import { WRITING, anklet, marble, notebook } from '../props.js';
import { between, combed, listen, own, sit, squat } from '../moves.js';
import { mix, smooth } from '../util.js';
import { D, LIES, T, blanket, breath, brokenLock, dust, fold, glint, ground, hanging, reachFor, roomThings, stone, tears } from './05-pieces.js';

// Part 5, One Anklet. One shot for every line of plan/05.json.
const lake = o => ({ set: 'lake', opt: { sky: 'night' }, ...o }), shore = o => ({ set: 'lake', opt: { sky: 'evening' }, ...o }), watch = o => ({ set: 'watch', fov: 40, ...o }), room = o => ({ set: 'bedroom', near: .03, ...o });
const V = (...a) => new THREE.Vector3(...a);
/** Meera's lips meet only when the mouth is drawn a little closed. */
const SHUT = -.12;
let page5, F, M, S, B, H, K, Y, line;
/** Eyebrows stay dark in the light of a near window: the shared hair material ignores its low shine unless PHYSICAL is defined. */
const darkBrows = a => a.group.traverse(m => { for (const x of [m.material ?? []].flat()) if (x.defines && 'USE_UV' in x.defines && x.specularIntensity === .12) { x.defines.PHYSICAL = ''; x.specularIntensity = 0; x.needsUpdate = true; } });

// ---- Baba's room: Meera squats in front of the trunk, which stands in the light of the window
const pulled = (w, lid = 0) => { roomThings(w).stool.visible = false; w.trunk.slide(1); w.trunk.lid(lid); w.dust = .25; };
const kneel = (w, z = .62, lean = .55) => { const at = T(w, 0, 0, z); at[1] = 0; return { ...squat(at, w.trunk.group.rotation.y + Math.PI, 1, 1.54), lean: [lean, 0, 0] }; };
const inT = (x, y, z) => (p, t, w) => T(w, x, y, z);
const moveT = (a, b, e = k => k * k * (3 - 2 * k)) => (p, t, w) => T(w, ...between(a, b, e(p)));

// ---- the shore: Chotu and his marbles in front of house six. The sun stands low over the lake, towards (.56, -.83)
const C = w => { const p = w.front(6, -.4, 5.0); return [p.x, ground(w, p.x, p.z), p.z]; };
/** A point near Chotu: x and z in the world's directions, up from the ground there. */
const near = (w, x, up, z) => { const c = C(w); return [c[0] + x, ground(w, c[0] + x, c[2] + z) + up, c[2] + z]; };
const at = (x, up, z) => (p, t, w) => near(w, x, up, z);
const go = (a, b, e = k => k * k * (3 - 2 * k)) => (p, t, w) => near(w, ...between(a, b, e(p)));
const BOY = Math.atan2(-.45, -.89);
const alone = a => { a.chotu?.shadow(false); };

// ---- the watch room: Meera in the chair behind the desk
const SEAT = sit([.30, 0, -.52], 0), EAR = { elbow: [-.55, -1, .35], ...listen([.30, 0, -.52], 0, 1.54, -.355).handR };
const ON = { at: [.364, .993, .122], dir: [.12, 0, .99], palm: [0, -1, 0], elbow: [-.7, -.6, -.2], curl: .80 };
const receiver = (w, a) => { w.chair.position.z = -.52; w.shawl.position.z = -.73; K = new THREE.Group(); a.meera.hold('R', K, { at: [.012, 0, .056] }); K.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0))); };
const lifted = w => { const h = w.phone.hand; K.add(h); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); };

export default [
	// 1 The lights are going out in order. Number six is a little boy.
	lake({ eye: [[7.5, 15.5, 35], [3.6, 11.8, 20]], target: [[-3.0, 1.6, -40], [-3.2, -2.2, -44]], fov: 54, ease: 'line', enter: w => w.night(4),
		tick: (t, w) => { const h = w.houses[5]; h.level = t < 3.5 ? 1 : 1 - .85 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + .6)) * smooth(3.5, 3.8, t); w.refresh(); } }),
	// 2 And number ten is my name.
	watch({ eye: [[-.030, .975, -.235], [-.022, .945, -.215]], target: [[-.026, .788, -.058], [-.020, .788, -.078]], fov: 33, aperture: .004, near: .03,
		enter: w => { w.night(4); w.chair.visible = w.shawl.visible = false; if (!page5) { page5 = notebook(WRITING.zeros, WRITING.rubbed); page5.right.paint(1); } page5.position.set(.05, w.desk, .02); page5.rotation.y = Math.PI; w.root.add(page5); w.props.push(page5); } }),
	// 3 I went to Baba's room.
	room({ eye: [[.98, 1.52, 1.50], [.80, 1.40, 1.16]], target: [[-.14, .66, -.8], [-.14, .70, -1.0]], fov: 58, ease: 'line', enter: w => { roomThings(w).stool.visible = true; w.dust = .25; },
		tick: (t, w) => { const c = roomThings(w).coat, a = .10 * smooth(.7, 1.0, t) * Math.exp(-Math.max(0, t - 1) * .5) * Math.sin((t - .7) * 4.2); c.rotation.z = a; c.position.set(-.35 + .48 * Math.sin(a), 1.80 - .48 * Math.cos(a), -1.6); } }),
	// 4 Under his bed was a tin trunk.
	room({ eye: [[.90, .085, -1.36], [.86, .08, -1.30]], target: [[-.22, .15, .0], [-.28, .18, .04]], fov: 50, exposure: 1.3, aperture: .004, enter: w => { roomThings(w).stool.visible = false; w.dust = .5; dust(w); const l = new THREE.PointLight(0xaebccc, .30, 0, 2); l.position.set(.62, .17, -.78); w.root.add(l); w.props.push(l); },
		tick: (t, w) => w.trunk.slide(pull(t)),
		cast: { meera: (t, w) => { w.trunk.slide(pull(t)); const k = pull(t), g = [-.84 - .30 * k, 0, -.12 + .34 * k], take = smooth(.4, 1.3, t), hand = z => ({ at: between([-.42, .34, z], T(w, -.318, .262, z), take), dir: [1, -.25, .05], palm: [.1, -1, 0], curl: .8 }); return { ...squat(g, 1.45, 1, 1.54), lean: [1.5, 0, 0], look: T(w, .1, .16, -.1), face: { open: SHUT }, handR: hand(.12), handL: hand(-.12) }; } } }),
	// 5 He always said, old papers.
	room({ eye: moveT([.50, .66, -.30], [.44, .70, -.24]), target: moveT([.02, .80, .34], [.065, .82, .375]), fov: 29, aperture: .006, enter: (w, a) => { pulled(w); darkBrows(a.meera); combed(a.meera); },
		cast: { meera: (t, w) => ({ ...kneel(w, .62, .45), look: between(T(w, 0, .32, -.25), [1.3, 1.25, 1.5], smooth(1.0, 1.6, t)), face: { fear: .15, sad: .2, open: SHUT - .08 * smooth(1.0, 1.6, t) }, handR: { at: T(w, .12, .32, .16), dir: D(w, -.3, 0, -1), palm: [0, -1, 0], curl: .15 }, handL: { at: T(w, -.16, .32, .16), dir: D(w, .2, 0, -1), palm: [0, -1, 0], curl: .15 } }) } }),
	// 6 I broke the lock.
	room({ eye: inT(-.33, .31, .44), target: inT(.01, .205, .23), fov: 36, exposure: 1.45, aperture: .005, shake: .5, enter: (w, a) => { pulled(w); a.meera.hold('R', stone(), { at: [.030, 0, .038] }); B = brokenLock(w); },
		tick: (t, w) => { w.trunk.lock.visible = t < .74; B.drop(t - .74); w.trunk.lid(.03 * smooth(.74, .80, t) - .03 * smooth(.80, .95, t)); },
		cast: { meera: (t, w) => { const down = t < .50 ? smooth(.05, .50, t) * -.14 : mix(-.14, 0, smooth(.50, .74, t) ** 2) - .05 * smooth(.78, 1.1, t); return { ...kneel(w, .80, .85), look: T(w, 0, .2, .22), handR: { at: T(w, .035, .262 - down, .235 + .3 * -down), dir: D(w, -.45, -.12, -.9), palm: [0, -1, 0], curl: .85 }, handL: { at: T(w, -.24, .315, .12), dir: D(w, .4, 0, -1), palm: [0, -1, 0], curl: .15 } }; } } }),
	// 7 Inside, there were no papers.
	room({ eye: inT(.02, .165, -.09), target: moveT([0, .81, .30], [0, .75, .30]), fov: 38, exposure: [1.6, 1.35], aperture: .003, enter: (w, a) => { pulled(w); w.trunk.lock.visible = false; blanket(w, false); combed(a.meera); }, tick: (t, w) => w.trunk.lid(smooth(-.30, .95, t)),
		cast: { meera: (t, w) => { const k = smooth(-.30, .95, t), a = 1.75 * k, f = [.25 + .40 * Math.sin(a) + .03, -.20 + .40 * Math.cos(a)], go = smooth(.40, 1.15, t), hand = s => ({ at: T(w, ...between([s * .17, f[0], Math.max(.02, f[1])], [s * .20, .285, .17], go)), dir: D(w, ...between([0, .35, -1], [-s * .3, -.1, -1], go)), palm: D(w, ...between([0, -.7, -.5], [0, -1, 0], go)), curl: .3 }); return { ...kneel(w, .60, .6), look: T(w, .02, .15, -.02), face: { sad: .35, open: SHUT }, handR: hand(1), handL: hand(-1) }; } } }),
	// 8 One small blanket, stiff with old mud.
	room({ eye: moveT([.03, .78, .22], [.02, .59, .17]), target: moveT([.01, .10, .01], [.010, .11, .03]), fov: 40, aperture: .004, ease: 'line', enter: w => { pulled(w, 1); w.trunk.lock.visible = false; blanket(w); F = fold(w); },
		tick: (t, w) => F.set(opened(t)),
		cast: { meera: (t, w) => { F.set(opened(t)); const e = F.edge, stroke = [.12 - .07 * smooth(.3, 3.4, t), .162, .10 - .04 * smooth(.3, 3.4, t)], k = smooth(3.6, 4.4, t); return { ...kneel(w, .62, .62), look: T(w, 0, .1, 0), handR: { at: T(w, ...between(stroke, [e.x + .040, e.y + .030, e.z + .050], k)), dir: D(w, ...between([-.45, -.22, -1], [-.80, -.45, -.55], k)), palm: D(w, ...between([0, -1, .1], [-.35, -1, .1], k)), curl: mix(.18, .55, k), elbow: D(w, 1, .2, .6) } }; } } }),
	// 9 One silver anklet.
	room({ eye: (p, t, w) => { const a = 1.30 - .80 * p, r = mix(.165, .150, p); return T(w, LIES[0] + r * Math.cos(a), mix(.345, .275, p), LIES[1] + r * Math.sin(a)); }, target: inT(LIES[0], .108, LIES[1]), fov: 34, aperture: .0022, enter: w => { pulled(w, 1); w.trunk.lock.visible = false; blanket(w); glint(w); F = fold(w); F.set(1); },
		tick: (t, w) => w.trunk.anklet.shake(t, Math.exp(-Math.max(0, t - .3) * 1.1) * smooth(.1, .3, t)) }),
	// 10 It would fit a child of four.
	room({ eye: moveT([.03, .84, -.06], [.02, .81, -.04]), target: moveT([-.021, .450, .212], [-.023, .450, .212]), fov: 31, aperture: .007, enter: (w, a) => { glint(w, 1.6); pulled(w, 1); w.trunk.lock.visible = false; blanket(w, false); H = anklet(.030); a.meera.hold('R', H, { at: [.050, .008, .0300], rot: [Math.PI / 2, 0, 0] }); }, tick: t => H.shake(t, .25),
		cast: { meera: (t, w) => ({ ...kneel(w, .72, .40), look: T(w, .02, .44, .2), handR: { at: T(w, .035, .43 + .004 * Math.sin(t * 1.7), .18), dir: D(w, -.80, .02, -.70), palm: [0, 1, 0], curl: .02, elbow: D(w, 1, -.6, .4) } }) } }),
	// 11 Only one.
	room({ eye: inT(.200, .370, .235), target: inT(.006, .100, .046), fov: 40, aperture: .002, enter: w => { pulled(w, 1); w.trunk.lock.visible = false; blanket(w); glint(w); F = fold(w); F.set(1); } }),
	// 12 On the shore, Chotu was waiting for me with his marbles.
	shore({ eye: (p, t, w) => near(w, ...between([-.80, .12, -.50], [-1.22, .55, -.62], smooth(1.9, 4.2, t))), target: (p, t, w) => near(w, ...between([-.05, .03, -.30], [-.02, .62, -.14], smooth(1.9, 4.2, t))), focus: (p, t, w) => mix(.62, 1.24, smooth(2.2, 3.8, t)), fov: 42, aperture: .005, exposure: [1.4, 1.6], enter: (w, a) => { alone(a); marbles(w); },
		tick: (t, w) => { const k = smooth(1.2, 1.9, t), m = line[3]; m.position.x = m.home[0] + .10 * (1 - k) * .45; m.position.z = m.home[1] + .10 * (1 - k) * .89; m.rotation.x = 9 * k; },
		cast: { chotu: (t, w) => { const c = C(w), o = own(c, BOY), up = smooth(3.4, 4.4, t), rise = smooth(2.2, 3.6, t); return { ...squat(c, BOY, 1, 1.2), lean: [mix(.95, .50, rise), 0, 0], look: between(near(w, -.2, .02, -.40), near(w, -1.15, 1.10, -1.1), up), face: { smile: .15 + .80 * smooth(5.0, 6.4, t), open: .10 * smooth(5.6, 6.6, t) }, handR: { at: between(o(-.05, .10, .42).toArray(), o(-.12, .41, .33).toArray(), rise), dir: o(-.05, -.5, 1).sub(V(...c)).toArray(), palm: [0, -1, 0], curl: .45 }, handL: { at: o(.12, .41, .33).toArray(), dir: o(0, -.35, 1).sub(V(...c)).toArray(), palm: [0, -1, 0], curl: .3 } }; } } }),
	// 13 You found it! That is Meeru's!
	shore({ eye: go([-1.15, .98, -.95], [-1.08, 1.02, -.92]), target: go([0, .78, 0], [0, 1.00, 0], k => smooth(0, .3, k)), fov: 40, aperture: .006, shake: .4, exposure: 1.6, enter: (w, a) => { alone(a); marbles(w); },
		cast: { chotu: (t, w) => { const c = C(w), k = 1 - smooth(.0, .42, t), hop = t > .38 && t < .72 ? .55 * (t - .38) * (.72 - t) * 4 : 0, y = c[1] + hop, o = own([c[0], y, c[2]], BOY - .25), d = (x, up, z) => own([0, 0, 0], BOY - .25)(x, up, z).toArray(); return { ...squat([c[0], y, c[2]], BOY - .25, k, 1.2), look: near(w, -1.3, 1.10, -1.4), face: { smile: .95, open: talk(t, .1, 2.3) }, handR: { at: between(o(-.12, .41, .33).toArray(), o(-.022, .84, .19).toArray(), smooth(.1, .75, t)), dir: d(.30, mix(-.35, .75, smooth(.1, .75, t)), .55), palm: d(mix(0, 1, smooth(.1, .6, t)), mix(-1, .1, smooth(.1, .6, t)), 0), curl: mix(.3, .55, smooth(.1, .7, t)) }, handL: { at: between(o(.12, .41, .33).toArray(), o(.026, .83, .19).toArray(), smooth(.1, .75, t)), dir: d(-.30, mix(-.35, .75, smooth(.1, .75, t)), .55), palm: d(mix(0, -1, smooth(.1, .6, t)), mix(-1, .1, smooth(.1, .6, t)), 0), curl: mix(.3, .55, smooth(.1, .7, t)) } }; } } }),
	// 14 Who is Meeru, I asked. She had two.
	shore({ eye: go([.62, 1.20, -1.30], [.56, 1.20, -1.29]), target: go([-.95, 1.205, -1.03], [-.95, 1.205, -1.03]), focus: (p, t) => mix(mix(.56, 1.06, smooth(.1, .6, t)), .53, smooth(3.3, 4.0, t)), fov: 36, aperture: .009, enter: w => { S = hanging(w); },
		tick: (t, w, p, a) => { S.at(a.meera.at('finger2-3.R').add(V(.012, -.012, 0)), t, 1.75); if (window.TELL) console.warn('anklet', S.group.position.distanceTo(V(...near(w, .59, 1.20, -1.295)))); },
		cast: { meera: (t, w) => ({ at: near(w, -.55, 0, -1.00), turn: 1.72, look: near(w, .8, 1.02, -1.15), face: { sad: .15, open: SHUT }, handR: { at: near(w, -.02, 1.275, -1.16), dir: [.95, -.1, -.1], palm: [0, -1, 0], curl: .75, elbow: [-.3, -1, .4] } }) } }),
	// 15 She ran everywhere, chan, chan, chan.
	shore({ eye: (p, t, w) => run(w, t, 0), target: (p, t, w) => run(w, t, 5), fov: 62, aperture: .004, shake: 1.4 }),
	// 16 He looked at the lake. She is the only one who is late.
	shore({ eye: go([-.98, 1.03, -.30], [-.88, 1.04, -.28]), target: go([0, 1.02, -.07], [0, 1.02, -.03]), focus: (p, t, w) => near(w, -.02, 1.03, -.06), fov: 33, aperture: .008, exposure: 1.8, enter: (w, a) => alone(a),
		cast: { chotu: (t, w) => { const k = smooth(.4, 1.5, t); return { at: C(w), turn: mix(-2.55, -3.35, smooth(.3, 1.6, t)), look: between(near(w, -.75, 1.35, -1.1), near(w, 2.4, .5, -9), k), face: { smile: .85 * (1 - smooth(1.0, 2.2, t)), sad: .5 * smooth(1.6, 3.0, t), open: talk(t, 1.7, 3.8) * .6 } }; } } }),
	// 17 Late for what?
	shore({ eye: go([.42, 1.20, -1.45], [.38, 1.20, -1.42]), target: go([-.55, 1.36, -1.02], [-.55, 1.36, -1.02]), fov: 31, aperture: .006,
		cast: { meera: (t, w) => ({ at: near(w, -.55, 0, -1.02), turn: 1.55, look: near(w, .45, 1.08, -.98), face: { fear: .15, sad: .25, open: SHUT + .08 * smooth(.2, .5, t) } }) } }),
	// 18 Nobody can really go home until everybody is home.
	shore({ eye: go([-3.4, 1.95, 5.2], [-3.1, 1.85, 4.7]), target: go([.52, .85, -.6], [.50, .85, -.6]), fov: 42, aperture: .004, ease: 'line', enter: (w, a) => { alone(a); marbles(w); },
		cast: { chotu: (t, w) => ({ at: near(w, .55, 0, .10), turn: mix(2.0, -2.0, smooth(.0, .9, t)), look: near(w, -.45, 1.45, -.45), face: { open: talk(t, .1, 5.0) } }), meera: (t, w) => ({ at: near(w, -.45, 0, -.45), turn: 1.15, look: near(w, .55, 1.0, .10) }) } }),
	// 19 That night the fifth bulb went out.
	lake({ eye: [6.4, 14.6, 31], target: [-3.4, 1.8, -42], fov: 48, enter: w => w.night(4),
		tick: (t, w) => { const h = w.houses[4], s = w.street.houses[4]; h.level = t < 1.30 ? 1 : t < 1.36 ? .2 : t < 1.44 ? .8 : 0; s.level = t < 1.75 ? 0 : t < 1.83 ? .5 : t < 1.91 ? .1 : smooth(1.91, 2.6, t); w.refresh(); w.street.refresh(); } }),
	// 20 The phone rang, and I was ready.
	watch({ eye: (p, t) => between([.84, 1.10, .74], [.80, 1.24, .42], smooth(2.3, 4.4, t)), target: (p, t) => between([.36, .99, .0], [.27, 1.17, -.46], smooth(2.3, 4.2, t)), focus: (p, t) => mix(.86, 1.05, smooth(2.6, 4.0, t)), fov: 38, aperture: .006, enter: (w, a) => { w.night(5); receiver(w, a); },
		tick: (t, w) => { if (t < 2.5) { w.phone.rest(); w.phone.ring(t - .55); } else lifted(w); },
		cast: { meera: t => ({ ...SEAT, lean: [mix(.50, 0, smooth(2.5, 3.8, t)), 0, 0], look: between([.36, .95, .16], [.7, 1.05, 1.6], smooth(3.0, 4.4, t)), still: t > 4.6, face: { fear: .20, open: SHUT }, handR: reachFor(ON, EAR, smooth(2.5, 3.9, t)), handL: { at: [.52, .80, -.14], palm: [0, -1, 0], dir: [-.2, -.1, 1], curl: .15 } }) } }),
	// 21 Hello? Is that the dam?
	watch({ eye: [[-.24, 1.12, .16], [-.20, 1.12, .11]], target: [.265, 1.095, -.40], fov: 23, aperture: .004, enter: (w, a) => { w.night(5); receiver(w, a); darkBrows(a.meera); }, tick: (t, w) => lifted(w),
		cast: { meera: t => ({ ...SEAT, handR: EAR, still: true, look: [.4, 1.1, 1.6], face: { open: SHUT, sad: .2 + .3 * smooth(2, 4.5, t) } }) } }),
	// 22 I stayed silent.
	watch({ eye: [[.40, 1.17, .16], [.395, 1.17, .13]], target: [.310, 1.166, -.42], fov: 12.5, aperture: .003, enter: (w, a) => { w.night(5); receiver(w, a); darkBrows(a.meera); Y = tears(a.meera); }, tick: (t, w) => { lifted(w); Y(smooth(0, .8, t), smooth(.7, 2.1, t)); },
		cast: { meera: t => ({ ...SEAT, handR: EAR, look: [.75, 1.12, 1.0], face: { sad: .30 + .25 * smooth(0, 1.6, t), open: SHUT } }) } }),
	// 23 She began to cry.
	{ set: 'street', exposure: 1.7, eye: [[-1.7, -10.6, -7.0], [-.7, -10.6, -13.2]], target: (p, t, w) => { const h = w.street.houses[9].window; return [h.x - .9 * (1 - p), h.y - .1, h.z]; }, fov: 46, ease: 'line', enter: w => w.street.setLit(5) },
	// 24 Oh. I can hear her breathing.
	watch({ eye: [.02, 1.18, .10], target: [.31, 1.16, -.50], fov: 30, aperture: .005, enter: (w, a) => { w.night(5); receiver(w, a); darkBrows(a.meera); M = breath(w); combed(a.meera); a.meera.group.traverse(m => { if (/teeth|tongue/.test(m.name)) m.visible = false; }); },
		tick: (t, w, p, a) => { lifted(w); const h = a.meera.at('head'), lips = h.clone().add(V(-.02, -.01, .115)); M.set(t - .15, lips, V(-.35, .05, .9).normalize()); w.lantern(t < 2.6 ? 1 : t < 3.6 ? .25 + .6 * Math.abs(Math.sin(t * 12) * Math.sin(t * 4.7)) * (1 - smooth(2.6, 3.6, t)) : .25 * (1 - smooth(3.6, 3.95, t))); },
		cast: { meera: t => ({ ...SEAT, handR: EAR, look: between([.1, 1.1, 1.6], [-.05, 1.2, 1.4], smooth(1.6, 2.4, t)), face: { sad: .5, fear: .12 + .16 * smooth(1.6, 2.4, t), open: mix(SHUT, .04, smooth(0, .3, t)) } }) } }),
];

/** How far the trunk has been pulled out from under the bed. */
function pull(t) { return .40 * smooth(1.5, 2.6, t) + .45 * smooth(2.8, 4.4, t); }
/** How far the corner of the blanket is folded back. */
function opened(t) { return smooth(4.5, 5.8, t); }
/** Seven marbles in a line in front of the boy, on the real ground. */
function marbles(w) { line = Array.from({ length: 7 }, (_, i) => { const m = marble(i), s = (i - 3) * .064, x = -.20 + .89 * s, z = -.42 - .45 * s + .006 * Math.sin(i * 4), p = near(w, x, .0112, z); m.scale.setScalar(1.35); m.position.set(...p); m.rotation.set(i, i * 2, 0); m.home = [p[0], p[2]]; w.stage.add(m); w.props.push(m); return m; }); }
/** Where a child who runs along the doors would have her eyes, `ahead` metres further on. */
function run(w, t, ahead) { const s = 5.6 * t + ahead, n = 6.6 + s / 9.75, k = Math.min(9, Math.floor(n)), a = w.front(k, 0, 4.1), b = w.front(k + 1, 0, 4.1), f = n - k, x = mix(a.x, b.x, f), z = mix(a.z, b.z, f); return [x, mix(a.y, b.y, f) + (ahead ? .95 : .72 + .055 * Math.abs(Math.sin(t * 9.4))), z]; }
/** A mouth that talks between a and b seconds. */
function talk(t, a, b) { return t < a || t > b ? 0 : .10 + .30 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1)); }
