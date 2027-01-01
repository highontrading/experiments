// A quiet corner that loops for ever: coffee steams, a record turns, leaves move in the sun and the cat breathes.
// The rule for a loop: everything repeats a whole number of times in T. Use cycle(t, T, n) and steam({ loop: T }).
import { THREE, V, mesh, mix, E, cycle, look, lights, backdrop, box, turned, tube, blob, picture, mat, many, rng, steam, motes, solid, clamp } from 'vibe3d';

const T = 8, COLOR = { wall: 0xd99a72, table: 0xa26a3c, cup: 0xf4eadb, coffee: 0x3b1d0e, deck: 0x2f5d57, cat: 0xe08a3c, leaf: 0x4f7f45, pot: 0xc65f3d };

export default async film => {
	const scene = new THREE.Scene(), r = rng(3), at = (g, x, y, z, turn = 0) => { g.position.set(x, y, z); g.rotation.y = turn; scene.add(g); return g; };
	const light = lights(film, scene, 'golden', { radius: 2.8, center: [0, .6, 0], fill: 1.3, turn: .38, key: 1.15 });
	mesh(new THREE.PlaneGeometry(40, 24), look.matte(COLOR.wall, { bump: .5, scale: 1.2, vary: .05 }), { at: [0, 6, -1.7], parent: scene });
	mesh(box(3.4, .22, 7, .06), look.wood(COLOR.table, { clearcoat: .25, clearcoatRoughness: .3 }), { at: [0, -.11, 0], turn: [0, Math.PI / 2, 0], parent: scene });

	// coffee
	const cup = at(new THREE.Group(), -.5, 0, .78, -.5), glaze = look.ceramic(COLOR.cup);
	mesh(turned([[0, .02], [.3, .02], [.52, .09], [.54, .1], [.52, .115], [.3, .05], [0, .05]]), glaze, { parent: cup });
	mesh(turned([[0, .06], [.2, .06], [.22, .09], [.34, .3], [.385, .56], [.385, .56], [.365, .57], [.345, .56], [.345, .56], [.31, .32], [.2, .13], [0, .11]]), glaze, { parent: cup });
	mesh(tube([[.36, .46, 0], [.5, .5, 0], [.58, .4, 0], [.53, .27, 0], [.33, .24, 0]], .035), glaze, { parent: cup });
	const swirl = picture(512, 512, (x, w) => { x.fillStyle = '#4a2410'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); for (const [c, s] of [['#8a5228', 1], ['#e9cfa6', .9], ['#8a5228', .66], ['#ecd6b2', .54], ['#8a5228', .34], ['#f0dcbb', .22]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, 190 * s); x.bezierCurveTo(-260 * s, 20 * s, -130 * s, -210 * s, 0, -90 * s); x.bezierCurveTo(130 * s, -210 * s, 260 * s, 20 * s, 0, 190 * s); x.fill(); } });
	mesh(new THREE.CircleGeometry(.342, 64), look.gloss(0xffffff, { map: swirl, rough: .3 }), { at: [0, .5, 0], turn: [-Math.PI / 2, 0, .4], parent: cup });
	mesh(tube([[-.1, .12, .46], [.15, .12, .47], [.42, .14, .36]], .014), look.metal(0xd8c8a8), { parent: cup });
	const hot = steam([-.5, .55, .78], { loop: T, life: 2.7, height: 1.15, width: .12, alpha: .085 }); scene.add(hot);

	// record player
	const deck = at(new THREE.Group(), -.72, 0, -.55, .32); mesh(box(1.5, .24, 1.15, .07), look.gloss(COLOR.deck, { rough: .4 }), { at: [0, .15, 0], parent: deck }); for (const x of [-.6, .6]) for (const z of [-.42, .42]) mesh(new THREE.CylinderGeometry(.06, .05, .05, 24), look.rubber(), { at: [x, .02, z], parent: deck });
	const disc = new THREE.Group(); disc.position.set(-.18, .29, 0); deck.add(disc); mesh(new THREE.CylinderGeometry(.5, .5, .03, 96), look.metal(0xb9b2a6), { at: [0, 0, 0], parent: disc });
	mesh(new THREE.CylinderGeometry(.48, .48, .016, 128), mat({ color: 0x0c0c0e, rough: .3, vary: 0, bump: .3, clearcoat: .6, paint: 'float g_ = sin(length(kitP.xz) * 420.); height = g_ * .5; rough_ += .1 * sin(atan(kitP.z, kitP.x) * 2.);' }), { at: [0, .025, 0], parent: disc });
	const label = picture(256, 256, (x, w) => { x.fillStyle = '#e9a23b'; x.fillRect(0, 0, w, w); x.fillStyle = '#c8452c'; x.fillRect(0, 0, w, w / 2); x.fillStyle = '#fff1d6'; x.beginPath(); x.arc(w * .68, w * .5, 26, 0, 7); x.fill(); }); mesh(new THREE.CircleGeometry(.16, 48), look.paper(0xffffff, { map: label }), { at: [0, .035, 0], turn: [-Math.PI / 2, 0, 0], parent: disc }); mesh(new THREE.CylinderGeometry(.012, .012, .05, 12), look.chrome(), { at: [0, .05, 0], parent: disc });
	const arm = new THREE.Group(); arm.position.set(.56, .3, -.34); deck.add(arm); mesh(new THREE.CylinderGeometry(.075, .085, .1, 32), look.metal(0xd6c7a4), { at: [0, .03, 0], parent: arm }); mesh(tube([[0, .1, -.1], [0, .11, .1], [-.03, .1, .45], [-.13, .07, .6]], .016), look.metal(0xe2d6bb), { parent: arm }); mesh(box(.07, .05, .12, .015), look.plastic(0x1d1d1f), { at: [-.15, .05, .63], turn: [0, -.5, 0], parent: arm }); mesh(new THREE.CylinderGeometry(.05, .05, .06, 32), look.gold(), { at: [.56, .29, .36], parent: deck });

	// plant: every leaf hangs from its own stem and sways a little
	const plant = at(new THREE.Group(), 1.05, 0, -.9), clay = look.clay(COLOR.pot); mesh(turned([[0, 0], [.24, 0], [.24, 0], [.34, .46], [.34, .46], [.38, .46], [.38, .46], [.38, .56], [.38, .56], [.32, .56], [.32, .56], [.31, .47], [0, .47]]), clay, { parent: plant });
	const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.bezierCurveTo(.26, .1, .24, .48, 0, .72); shape.bezierCurveTo(-.24, .48, -.26, .1, 0, 0); const blade = new THREE.ShapeGeometry(shape, 16); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.35 * p.getY(i) ** 2 + Math.abs(p.getX(i)) * .35); blade.computeVertexNormals(); }
	const leaves = Array.from({ length: 15 }, (_, i) => { const g = new THREE.Group(), a = i * 2.4, tall = .45 + r() * .75, lean = .25 + .5 * r(), tip = V(0, tall, lean * .8); mesh(tube([[0, 0, 0], [0, tall * .6, lean * .25], tip.toArray()], .012, { steps: 20, sides: 8 }), look.leaf(COLOR.leaf), { parent: g }); mesh(blade, look.leaf(COLOR.leaf), { at: tip.toArray(), turn: [.7 + lean, 0, (r() - .5) * .5], size: .75 + r() * .35, parent: g }); g.position.y = .48; g.rotation.y = a; plant.add(g); return { g, a, p: r(), n: 1 + i % 2 }; });

	// cat, asleep
	const cat = at(new THREE.Group(), .76, 0, .3, .3), fur = look.clay(COLOR.cat, { bump: .5, scale: 14, sheen: 1, paint: 'float s_ = smoothstep(.1, .5, sin(kitP.x * 19. + kn(kitP * 5.) * 3.)) * smoothstep(-.05, .2, kitP.y); diffuseColor.rgb *= 1. - .42 * s_;' }), plain = look.clay(COLOR.cat, { bump: .5, scale: 14, sheen: 1 }), cream = look.clay(0xf6dfc0, { bump: .5, scale: 14 }), body = new THREE.Group(), head = new THREE.Group(); cat.add(body, head);
	mesh(new THREE.SphereGeometry(1, 64, 48), fur, { at: [0, .24, 0], size: [.56, .27, .4], parent: body }); mesh(new THREE.SphereGeometry(1, 48, 32), plain, { at: [.36, .2, .1], size: [.25, .22, .29], parent: body });
	head.position.set(-.45, .2, .24); head.rotation.set(0, -.05, .08); mesh(new THREE.SphereGeometry(1, 48, 32), plain, { size: [.225, .185, .2], parent: head }); mesh(new THREE.SphereGeometry(1, 32, 24), cream, { at: [-.02, -.05, .15], size: [.11, .07, .075], parent: head }); mesh(new THREE.SphereGeometry(1, 16, 12), look.gloss(0xb8564f), { at: [-.02, -.015, .222], size: [.02, .014, .012], parent: head });
	for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.085, .15, 24), plain, { at: [s * .12, .18, 0], turn: [0, 0, -s * .3], size: [1, 1, .6], parent: head }); mesh(new THREE.ConeGeometry(.05, .09, 24), look.skin(0xe99a86), { at: [s * .12, .175, .035], turn: [.1, 0, -s * .3], size: [1, 1, .4], parent: head }); mesh(tube([[s * .09 - .05, .02, .185], [s * .09, -.005, .2], [s * .09 + .05, .02, .185]], .0085, { steps: 16, sides: 8 }), look.matte(0x3a1c10), { parent: head }); }
	mesh(new THREE.SphereGeometry(1, 32, 24), cream, { at: [-.28, .06, .36], size: [.17, .06, .075], turn: [0, .2, 0], parent: body });
	const tail = Array.from({ length: 40 }, (_, i) => mesh(new THREE.SphereGeometry(.078 - i * .0007, 20, 14), i > 31 ? cream : plain, { parent: cat }));

	// window bars between the sun and the corner: their shadow falls over the wall
	const sun = light.lamps[0].home.clone().sub(V(0, .6, 0)).normalize(), frame = new THREE.Group(); frame.position.copy(sun).multiplyScalar(5).add(V(0, .9, 0)); frame.lookAt(0, .9, 0); frame.scale.setScalar(1.3); scene.add(frame); for (const x of [-1.15, 0, 1.15]) mesh(box(.14, 4.4, .1, .02), look.matte(0xffffff), { at: [x, 0, 0], parent: frame }); for (const y of [-1.5, 0, 1.5]) mesh(box(2.5, .14, .1, .02), look.matte(0xffffff), { at: [0, y, 0], parent: frame }); for (const s of [-1, 1]) { mesh(box(6, 9, .1), look.matte(0xffffff), { at: [s * 4.15, 0, 0], parent: frame }); mesh(box(3, 5, .1), look.matte(0xffffff), { at: [0, s * 4, 0], parent: frame }); }
	const air = motes({ amount: 70, area: [3.6, 2.2, 2], center: [0, 1.3, .2], size: .007, loop: T, alpha: .8 }); scene.add(air);

	const wide = film.shape === 'wide', look_ = V(.04, wide ? .6 : .72, 0);
	return {
		duration: T, scene, ...light, loop: true, room: 'small',
		camera: t => ({ eye: V(.25 + .35 * cycle(t, T), 2.05 + .1 * cycle(t, T, 1, .25), 6.4 + .1 * cycle(t, T, 1, .25)), target: look_, lens: wide ? 30 : 27, aperture: .05, focus: [0, .4, .7] }),
		update(t) {
			hot.set(t); air.set(t); disc.rotation.y = -2 * Math.PI * 4 * t / T; arm.rotation.y = -.02 * cycle(t, T, 4);
			leaves.forEach(({ g, a, p, n }) => { g.rotation.set(.035 * cycle(t, T, n, p), a, .05 * cycle(t, T, n, p + .3)); });
			const breath = cycle(t, T, 2); body.scale.set(1 + .008 * breath, 1 + .035 * breath, 1 + .015 * breath); head.position.y = .2 + .006 * breath; head.children.forEach((e, i) => { if (i === 5) e.rotation.z = .3 + .25 * Math.max(0, cycle(t, T, 8)) * (Math.abs(t - T * .55) < .5 ? 1 : 0); });
			tail.forEach((m, i) => { const u = i / 39, lift = Math.max(0, u - .55) * .28 * (1 + cycle(t, T, 1)); m.position.set(.5 - u * .8 + .1 * Math.sin(u * 3), .075 + lift, .32 + .22 * Math.sin(u * 3.1) + .05 * u * cycle(t, T, 1, .2)); });
		},
		grade: () => ({ exposure: 1.18, bloom: .3, vignette: .35, warmth: .015 }),
		sound: [{ t: 4.4, s: 'purr', gain: .12, dur: 1.4, pan: .3 }],
		ambience: { s: 'cafe', gain: .35 }, music: { style: 'night', gain: .4, bpm: 60 * 16 / T },
	};
};
