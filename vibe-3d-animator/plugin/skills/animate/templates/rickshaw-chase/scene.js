// An auto rickshaw races through a rainy night street, hits a puddle and flies over the camera.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, rng, keys, mat, mesh, many, picture, studio, rain, puffs, beam, wetFloor, drift, shake, smooth, clamp, mix, easeIn, U } from 'vibe3d';

/* An auto-rickshaw races through a monsoon night. The street begins as flat plastic and a line of light makes it real. */

const SPEED = 15, HUMP = 5.85, W = 4.4;                       // metres a second; the moment the wheels leave the road; half the street
const signs = [['चाय', '#ffb648', '#5a1206'], ['HOTEL ANAND', '#ff4fa3', '#1c0620'], ['मिठाई', '#7dffcf', '#04261d'], ['PHOTO STUDIO', '#58b7ff', '#041430'], ['पान', '#ff5a3c', '#2b0503'], ['TAILOR', '#ffe14d', '#2c2003'], ['CINEMA', '#ff3d6e', '#210310'], ['दवाई', '#66ff7d', '#03240a'], ['RADIO', '#c78bff', '#160428'], ['CHAI', '#ff9238', '#2a0e02']];
const STEP = 7;

// The neon of the street as light, worked out in the shader: every wall sign spills on what is near it and shows in what is shiny.
const NEON = `
uniform vec3 neon[10]; uniform vec3 car;
vec3 signAt(float cell, float side){ return neon[int(mod(abs(cell) * 3. + side * 5., 10.))]; }
vec3 spill(vec3 w, vec3 n){ vec3 s = vec3(0.); float c0 = floor(w.z / ${STEP}.);
	for (int i = -1; i <= 1; i++) for (int k = 0; k < 2; k++) { float side = float(k) * 2. - 1., c = c0 + float(i); vec3 l = vec3(side * ${W - .7}, 3.3, (c + .5) * ${STEP}. + side * 1.2) - w; float d2 = dot(l, l); s += signAt(c, float(k)) * (.25 + .75 * max(dot(n, normalize(l)), 0.)) / (1.2 + d2); }
	vec3 l = car + vec3(0., .75, 1.5) - w; s += vec3(1., .05, .02) * 1.1 * step(.5, abs(w.x - car.x) + step(w.y, car.y + .12) + step(car.z + 1.7, w.z)) * max(.2, l.y + .4) * step(-.3, -l.z) / (.5 + dot(l, l) * 1.6); return s; }
vec3 shine(vec3 w, vec3 r){ float t = (sign(r.x) * ${W} - w.x) / (abs(r.x) < .001 ? .001 : r.x); vec3 p = w + r * t; float side = r.x > 0. ? 1. : -1., c = floor((p.z - side * 1.2) / ${STEP}.), z = p.z - side * 1.2 - (c + .5) * ${STEP}.;
	return signAt(c, side * .5 + .5) * smoothstep(1.7, 1.3, abs(z)) * smoothstep(2.2, 2.6, p.y) * smoothstep(4.2, 3.8, p.y) + vec3(.5, .33, .16) * smoothstep(.1, .5, p.y) * smoothstep(2.1, 1.8, p.y) * smoothstep(2.6, 2.2, abs(z)) * .6; }
`;

export default async film => {
	const scene = new THREE.Scene(), R = rng(11), car = { value: V() };
	scene.fog = new THREE.FogExp2(0x0b1424, .022);
	scene.background = new THREE.Color(0x0b1424);
	studio(film, scene, [{ at: [0, 9, 0], size: [14, 14], color: 0x35507f, power: .7 }, { at: [0, 2, 10], size: [8, 2], color: 0x7090ff, power: .6 }], 0x05070c);
	const uniforms = { neon: { value: signs.map(s => new THREE.Color(s[1]).lerp(new THREE.Color(0xfff0dd), .22).multiplyScalar(4.2)) }, car };
	const LIGHT = 'vec3 wn = normalize((vec4(vNormal, 0.) * viewMatrix).xyz); glow += diffuseColor.rgb * spill(kitW, wn) * (1. - metalness * .7);';
	const SHINE = (k = 1) => `{ vec3 e = normalize(kitW - cameraPosition), rr = reflect(e, wn); float fr = .05 + .95 * pow(1. - max(dot(-e, wn), 0.), 4.); glow += shine(kitW, rr) * fr * ${k.toFixed(2)}; }`;
	const M = ({ paint = '', gloss = 0, head = '', ...o }) => mat({ ...o, head: NEON + head, uniforms: { ...uniforms, ...o.uniforms }, paint: paint + LIGHT + (gloss ? SHINE(gloss) : '') });

	const dome = mesh(new THREE.SphereGeometry(400, 24, 16), mat({ color: 0x000000, side: THREE.BackSide, fog: false, bump: 0, flat: 0xb9d3e8, paint: 'float hz = normalize(kitP).y; glow = mix(vec3(.030, .038, .085), vec3(.006, .012, .035), smoothstep(0., .6, hz)) * (.7 + .8 * kf(normalize(kitP) * 5.));' }), { parent: scene, shadow: false });
	/* ---- the street ---- */
	const LONG = 210, floor = wetFloor(scene, new THREE.PlaneGeometry(2 * W + 2, LONG, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -LONG / 2 + 30), { color: 0x24272c, flat: 0x6f7782, puddles: .62, specularIntensity: .12, scale: .42, blur: .1, bump: 1.2, size: [Math.round(film.width / 2), Math.round(film.height / 2)], uniforms });
	// The floor uses the same neon, on top of its true mirror.
	const src = floor.material.onBeforeCompile; floor.material.onBeforeCompile = (s, r) => { src(s, r); s.fragmentShader = s.fragmentShader.replace('uniform sampler2D mirror;', NEON + 'uniform sampler2D mirror;').replace('vec3 ve = normalize', 'glow = vec3(0.); vec3 ve = normalize').replace('glow = texture2D(mirror', 'glow = diffuseColor.rgb * spill(kitW, vec3(0., 1., 0.)) * 1.2 + texture2D(mirror'); };
	floor.material.customProgramCacheKey = () => 'street';

	const wall = M({ color: 0xffffff, rough: .85, vary: .35, bump: .5, scale: .9, flat: 0xb9a894, uniforms: {}, paint: `
		float hgt = kitW.y, damp = kf(vec3(kitW.z * 1.6, hgt * .22, 1.)); diffuseColor.rgb *= mix(.45, 1., smoothstep(.35, .62, damp)) * mix(.6, 1., smoothstep(0., 1.4, hgt));
		if (abs(vNormal.x) > -1. && hgt > 4.5) { vec2 g = vec2(kitW.z / 1.75, (hgt - 4.5) / 2.9), id = floor(g), f = fract(g); float on = kh(vec3(id, 3. + sign(kitW.x))); float in_ = step(.24, f.x) * step(f.x, .76) * step(.2, f.y) * step(f.y, .72), frame = step(.2, f.x) * step(f.x, .8) * step(.16, f.y) * step(f.y, .76);
			diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .2, .22), frame); float bars = step(.12, abs(fract(f.x * 6.) - .5)); vec3 warm = mix(vec3(1.4, .62, .2), vec3(.35, .8, 1.1), step(.8, kh(vec3(id, 9.))));
			glow += in_ * bars * step(.52, on) * warm * (.55 + .5 * kn(vec3(f * 3., id.x))) * .9; if (in_ > .5) { diffuseColor.rgb = vec3(.02); rough_ = .15; } }` });
	const tones = [0x8c5a3c, 0x3f6e74, 0x9a7a3e, 0x6b4a6a, 0x4f6b4a, 0x9b5148, 0x55617c];
	const boxes = []; for (const side of [-1, 1]) for (let i = -5; i < 27; i++) { const h = 7.5 + R() * 6, w = STEP; boxes.push({ at: [side * (W + 2.2 + R() * .35), h / 2, -(i + .5) * w], size: [4, h, w - .12], color: tones[Math.floor(R() * 7)] }); }
	many(new THREE.BoxGeometry(1, 1, 1), wall, boxes, scene);
	mesh(new THREE.BoxGeometry(18, 13, 1), wall, { at: [0, 6, -LONG + 34], parent: scene });

	// Lit shops at street level.
	const goods = picture(1024, 512, (x, w, h) => { const q = rng(4); x.fillStyle = '#3a1d0a'; x.fillRect(0, 0, w, h); for (let s = 0; s < 5; s++) { x.fillStyle = '#1a0c04'; x.fillRect(0, 92 + s * 96, w, 10); for (let i = 0; i < w;) { const b = 14 + q() * 34, t = 30 + q() * 50; x.fillStyle = `hsl(${q() * 360},${50 + q() * 40}%,${35 + q() * 35}%)`; if (q() < .3) { x.beginPath(); x.arc(i + b / 2, 92 + s * 96 - b / 2, b / 2, 0, 7); x.fill(); } else x.fillRect(i, 92 + s * 96 - t, b, t); i += b + 3; } } const g = x.createRadialGradient(w / 2, 0, 20, w / 2, 0, w * .6); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(20,5,0,.6)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
	const shop = mat({ color: 0xffffff, map: goods, rough: .8, bump: 0, vary: 0, flat: 0xd9b27a, paint: 'glow = diffuseColor.rgb * diffuseColor.rgb * vec3(3.2, 2.2, 1.3);' }), shutter = M({ color: 0x5b6c70, rough: .5, metal: .4, gloss: .5, flat: 0x93a4a8, paint: 'float rib = sin(kitW.y * 62.); height += rib * .5; diffuseColor.rgb *= .8 + .2 * rib;' });
	const awn = picture(256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#e8dcc0' : '#b5302a'; x.fillRect(i * 32, 0, 32, h); } });
	const awnA = M({ color: 0xffffff, map: awn, rough: .6, side: THREE.DoubleSide, gloss: .4, flat: 0xc95a4a }), awnB = M({ color: 0x2f6f8f, rough: .55, side: THREE.DoubleSide, gloss: .4, flat: 0x4d8fb0 });
	const post = M({ color: 0x3a3d40, rough: .4, metal: .7, gloss: .8, flat: 0x6b7075 }), wood = M({ color: 0x7a4a26, rough: .7, stretch: [1, 8, 1], bump: .6, vary: .35, flat: 0xa9774b });
	const crates = [], pots = [], ac = [], pipes = [], tyres = [], bulbs = [];
	for (const side of [-1, 1]) for (let i = -4; i < 26; i++) {
		const z = -(i + .5) * STEP, x = side * (W + .16), open = R() < .72, q = R();
		mesh(new THREE.PlaneGeometry(5.2, 2.5), open ? shop : shutter, { at: [x - side * .02, 1.45, z], turn: [0, -side * Math.PI / 2, 0], parent: scene });
		mesh(new THREE.BoxGeometry(1.5, .04, 5.5), q < .5 ? awnA : awnB, { at: [side * (W - .45), 2.72, z], turn: [0, 0, side * .32], parent: scene });
		// signs hang where spill() puts their light
		const k = ((Math.abs(-i - 1) * 3 + (side > 0 ? 5 : 0)) % 10), [text, ink, back] = signs[k], cz = z + side * 1.2;
		const art = picture(768, 320, (c, w, h) => { c.fillStyle = back; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.lineWidth = 12; c.strokeRect(20, 20, w - 40, h - 40); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 190; do { c.font = `800 ${s}px Inter, "Baloo 2", sans-serif`; s -= 8; } while (c.measureText(text).width > w - 110); c.fillText(text, w / 2, h / 2 + 8); });
		const neon = mat({ color: 0xffffff, map: art, rough: .3, bump: 0, vary: 0, flat: ink, paint: 'glow = pow(diffuseColor.rgb, vec3(1.4)) * 4.5;' });
		mesh(new RoundedBoxGeometry(2.9, 1.25, .12, 2, .04), neon, { at: [side * (W - .1), 3.45, cz], turn: [0, -side * Math.PI / 2, 0], parent: scene });
		if (R() < .6) mesh(new RoundedBoxGeometry(1.15, .55, .1, 2, .04), neon, { at: [side * (W - .75), 4.55, cz + 1.9], parent: scene });
		for (let n = 0; n < 3; n++) if (R() < .75) { const s = .35 + R() * .3; crates.push({ at: [side * (W - .35 - R() * .4), s / 2, z + (R() - .5) * 5], turn: [0, R() * 3, 0], size: s }); }
		if (R() < .5) tyres.push({ at: [side * (W - .4), .3, z + 2.8], turn: [0, R(), .3] }); if (R() < .7) ac.push({ at: [side * (W + .1), 5.2 + R() * 3, z + (R() - .5) * 4], size: [.7, .6, .9] });
		pipes.push({ at: [side * (W + .12), 4.5, z + 3.3], size: [.05, 9, .05] });
		for (let b = 0; b < 9; b++) bulbs.push({ at: [side * (W - 1.18), 2.42 - .1 * Math.sin(b / 8 * Math.PI), z - 2.4 + b * .6], size: .035, color: [0xffb45a, 0xff5a4a, 0x5affa0, 0x5ab4ff][b % 4] });
	}
	many(new RoundedBoxGeometry(1, 1, 1, 2, .04), wood, crates, scene); many(new THREE.TorusGeometry(.24, .1, 10, 24), M({ color: 0x141414, rough: .7, flat: 0x33363a }), tyres, scene);
	many(new RoundedBoxGeometry(1, 1, 1, 2, .05), M({ color: 0xb9b6a8, rough: .5, gloss: .3, flat: 0xcfccc0 }), ac, scene); many(new THREE.CylinderGeometry(1, 1, 1, 8), post, pipes, scene);
	const bulbM = mat({ color: 0xffffff, bump: 0, vary: 0, flat: 0xffe0a0, paint: 'glow = diffuseColor.rgb * 9.;' }), bulbSet = many(new THREE.SphereGeometry(1, 8, 6), bulbM, bulbs, scene); bulbSet.castShadow = false;
	// Cables and strings of lamps across the street.
	const wire = M({ color: 0x0c0d0f, rough: .5, flat: 0x33383d }), lamps = [];
	for (let i = -2; i < 24; i++) for (let j = 0; j < 3; j++) { const z0 = -i * STEP + R() * 5, z1 = z0 + (R() - .5) * 9, y0 = 5 + R() * 2.5, y1 = 5 + R() * 2.5, sag = .5 + R() * .8, c = new THREE.QuadraticBezierCurve3(V(-W, y0, z0), V(0, (y0 + y1) / 2 - sag * 2, (z0 + z1) / 2), V(W, y1, z1)); mesh(new THREE.TubeGeometry(c, 14, .014, 4), wire, { parent: scene, shadow: false }); if (j === 0 && i % 2 === 0) for (let b = 1; b < 16; b++) lamps.push({ at: c.getPoint(b / 16).add(V(0, -.09, 0)).toArray(), size: .06, color: 0xffb060 }); }
	many(new THREE.SphereGeometry(1, 8, 6), bulbM, lamps, scene).castShadow = false;
	// The speed breaker that throws the rickshaw into the air.
	const humpZ = -SPEED * HUMP - 1.1; mesh(new THREE.CylinderGeometry(1.5, 1.5, 2 * W, 40, 1).rotateZ(Math.PI / 2), M({ color: 0xffffff, rough: .4, gloss: .6, flat: 0xd8b83a, paint: 'diffuseColor.rgb = mix(vec3(.75, .5, .03), vec3(.02), step(.5, fract(kitW.x * 1.1)));' }), { at: [0, -1.36, humpZ], parent: scene });

	/* ---- the rickshaw: front towards -z, metres ---- */
	const R3 = new THREE.Group(), body = new THREE.Group(); scene.add(R3); R3.add(body);
	const green = M({ color: 0x0e8a4a, rough: .25, vary: .1, bump: .08, clearcoat: 1, clearcoatRoughness: .08, gloss: 1.5, flat: 0x2f9a5f, paint: 'float mud = smoothstep(.75, .3, kitP.y + (height - .5) * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .06, .04), mud * .55); rough_ = mix(rough_, .7, mud * .6);' });
	const yellow = M({ color: 0xf2a60a, rough: .42, vary: .12, bump: .35, scale: 8, gloss: .9, side: THREE.DoubleSide, flat: 0xf2c14a }), black = M({ color: 0x101114, rough: .5, bump: .2, gloss: .5, flat: 0x3b3e44 }), chrome = M({ color: 0xd8dde2, rough: .14, metal: 1, vary: .05, bump: 0, gloss: 2, flat: 0xc4cad0 }), seat = M({ color: 0x7a1420, rough: .45, gloss: .5, bump: .3, scale: 6, side: THREE.DoubleSide, flat: 0xa83a48 });
	const profile = (pts, width, material, { bevel = .04, x = 0, holes = [] } = {}) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); holes.forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))))); const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 16 }); g.translate(0, 0, -width / 2 + bevel).rotateY(-Math.PI / 2); return mesh(g, material, { at: [x, 0, 0], parent: body }); };
	const curve = (...p) => new THREE.CatmullRomCurve3(p.map(([z, y]) => V(z, y, 0)), false, 'centripetal').getPoints(26).map(v => [v.x, v.y]);
	profile([...curve([.42, .36], [.46, .8], [.5, 1.0]), ...curve([1.3, 1.02], [1.4, .8], [1.36, .42], [1.28, .34])], 1.36, green);                                    // passenger tub
	profile([[-.95, .3], [-.95, .38], [.5, .38], [.5, .3]], 1.26, black, { bevel: .02 });
	profile([...curve([-1.02, .34], [-1.28, .5], [-1.36, .78], [-1.2, 1.04], [-1.02, 1.1]), [-.9, 1.1], [-.88, .34]], .92, green, { bevel: .09 });                            // nose
	for (const s of [-1, 1]) profile([...curve([-1.0, .34], [-1.06, .7], [-1.0, 1.08]), [-.9, 1.1], [-.82, .34]], .2, green, { x: s * .53, bevel: .05 });
	const top = [...curve([-.98, 1.08], [-.86, 1.52], [-.72, 1.76], [-.45, 1.85], [.3, 1.87], [.95, 1.83], [1.25, 1.66], [1.34, 1.3], [1.32, .98])], inner = top.map(([z, y], i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(top.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [z + (b[1] - a[1]) / d * .035, y - (b[0] - a[0]) / d * .035]; });
	const front = top.findIndex(p => p[1] > 1.7); profile([...top.slice(front), ...inner.slice(front).reverse()], 1.34, yellow, { bevel: .015 });
	const back = top.filter(p => p[0] > .62); for (const s of [-1, 1]) profile([...back, [.62, .98]], .05, yellow, { x: s * .655, bevel: .012, holes: [[[.78, 1.28], [.78, 1.56], [1.08, 1.56], [1.12, 1.28]]] });
	for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3(top.slice(0, front + 4).map(([z, y]) => V(s * .6, y, z))); mesh(new THREE.TubeGeometry(c, 16, .022, 8), chrome, { parent: body }); mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(s * .62, 1.0, .5), V(s * .62, 1.82, .42)), 2, .02, 8), chrome, { parent: body }); mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(s * .62, 1.05, .5), V(s * .62, 1.12, -.0)), 2, .014, 6), chrome, { parent: body }); }
	const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fc4d8, transparent: true, opacity: .16, roughness: .03, metalness: .2, envMapIntensity: 3, side: THREE.DoubleSide }); mesh(new THREE.PlaneGeometry(1.16, .72), glass, { at: [0, 1.4, -.9], turn: [-.24, 0, 0], parent: body, shadow: false });
	mesh(new THREE.BoxGeometry(1.2, .03, .03), chrome, { at: [0, 1.09, -.99], parent: body });
	mesh(new RoundedBoxGeometry(1.2, .14, .5, 4, .05), seat, { at: [0, .82, .78], parent: body }); mesh(new RoundedBoxGeometry(1.2, .55, .12, 4, .05), seat, { at: [0, 1.12, 1.16], turn: [.12, 0, 0], parent: body }); mesh(new RoundedBoxGeometry(.7, .12, .32, 4, .05), seat, { at: [0, .78, -.16], parent: body });
	// lights, bumper, number plate, painted back
	const lampM = mat({ color: 0xffffff, bump: 0, vary: 0, flat: 0xfff0c0, paint: 'glow = vec3(12., 9.6, 6.);' }), tail = mat({ color: 0xff2010, bump: 0, vary: 0, flat: 0xe0402c, paint: 'glow = vec3(9., .35, .12);' }), amber = mat({ color: 0xffa020, bump: 0, vary: 0, flat: 0xffb040, paint: 'glow = vec3(6., 2.2, .2);' });
	mesh(new THREE.SphereGeometry(.13, 24, 16), chrome, { at: [0, .9, -1.4], size: [1, 1, .7], parent: body }); mesh(new THREE.CircleGeometry(.105, 28), lampM, { at: [0, .9, -1.497], turn: [0, Math.PI, 0], parent: body, shadow: false });
	for (const s of [-1, 1]) { mesh(new RoundedBoxGeometry(.12, .2, .05, 3, .02), tail, { at: [s * .55, .74, 1.45], parent: body, shadow: false }); mesh(new RoundedBoxGeometry(.12, .08, .05, 3, .02), amber, { at: [s * .55, .59, 1.44], parent: body, shadow: false }); mesh(new THREE.SphereGeometry(.05, 12, 8), amber, { at: [s * .5, .8, -1.16], parent: body, shadow: false });
		mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(s * .6, 1.2, -.96), V(s * .78, 1.24, -1.02), V(s * .82, 1.3, -1.0)), 8, .01, 6), chrome, { parent: body }); mesh(new RoundedBoxGeometry(.16, .11, .03, 3, .02), black, { at: [s * .84, 1.36, -1.0], turn: [0, s * .25, 0], parent: body }); }
	mesh(new THREE.CapsuleGeometry(.03, 1.3, 4, 10).rotateZ(Math.PI / 2), chrome, { at: [0, .4, 1.5], parent: body });
	const backArt = picture(1024, 512, (c, w, h) => { c.fillStyle = '#0b5a32'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23e'; c.lineWidth = 10; c.strokeRect(24, 24, w - 48, h - 48); c.fillStyle = '#ffd23e'; c.textAlign = 'center'; c.font = '900 128px Inter'; c.fillText('HORN OK', w / 2, 190); c.fillStyle = '#ff6fb1'; c.fillText('VIBES', w / 2, 330); c.fillStyle = '#f7f4e6'; c.fillRect(312, 372, 400, 96); c.fillStyle = '#111'; c.font = '800 72px Inter'; c.fillText('VIBE 3D', w / 2, 446); for (const x of [120, 904]) for (let i = 0; i < 8; i++) { c.save(); c.translate(x, 250); c.rotate(i * Math.PI / 4); c.fillStyle = i % 2 ? '#ff6fb1' : '#ff8a2a'; c.beginPath(); c.ellipse(0, -44, 18, 38, 0, 0, 7); c.fill(); c.restore(); } });
	mesh(new THREE.PlaneGeometry(.92, .5), M({ color: 0xffffff, map: backArt, rough: .3, bump: .05, gloss: 1, flat: 0xffd23e }), { at: [0, .73, 1.452], turn: [-.02, 0, 0], parent: body });
	for (const s of [-1, 1]) mesh(new RoundedBoxGeometry(.03, .5, .44, 3, .014), green, { at: [s * .62, .62, -.66], parent: body });
	const window3 = mesh(new RoundedBoxGeometry(.8, .3, .02, 3, .01), black, { at: [0, 1.45, 1.335], turn: [-.16, 0, 0], parent: body });
	// fringe that swings under the roof
	const fringe = Array.from({ length: 15 }, (_, i) => mesh(new THREE.ConeGeometry(.03, .1, 8).rotateX(Math.PI), i % 2 ? seat : yellow, { at: [-.56 + i * .08, 1.68, -.7], parent: body }));
	// wheels
	const wheel = (x, z, r = .27) => { const g = new THREE.Group(), spin = new THREE.Group(); g.position.set(x, r, z); g.add(spin); R3.add(g); mesh(new THREE.TorusGeometry(r - .07, .07, 14, 36).rotateY(Math.PI / 2), black, { parent: spin }); mesh(new THREE.CylinderGeometry(r - .1, r - .1, .09, 28).rotateZ(Math.PI / 2), M({ color: 0xc9c4b4, rough: .3, metal: .6, gloss: 1, flat: 0xc9c4b4 }), { parent: spin }); mesh(new THREE.SphereGeometry(.05, 12, 8), chrome, { at: [Math.sign(x || 1) * .05, 0, 0], parent: spin }); for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(.022, .022, .1, 8).rotateZ(Math.PI / 2), black, { at: [0, Math.cos(i * 1.257) * .1, Math.sin(i * 1.257) * .1], parent: spin }); return { g, spin }; };
	const wheels = [wheel(0, -1.12), wheel(-.6, .95), wheel(.6, .95)];
	mesh(new THREE.TorusGeometry(.32, .035, 8, 24, Math.PI).rotateY(Math.PI / 2), green, { at: [0, .3, -1.12], size: [3.6, 1, 1], parent: R3 });
	// driver
	const man = new THREE.Group(); body.add(man); const skin = M({ color: 0x7a4a2e, rough: .55, bump: .1, flat: 0x9a6442, gloss: .15 }), khaki = M({ color: 0xa9824a, rough: .85, bump: .4, scale: 9, flat: 0xc2a06a }), hair = M({ color: 0x0d0a08, rough: .5, flat: 0x2b2420, bump: .5, scale: 14 }), scarf = M({ color: 0xd0342c, rough: .8, bump: .4, scale: 12, flat: 0xe05a50 });
	mesh(new THREE.CapsuleGeometry(.17, .32, 6, 18), khaki, { at: [0, 1.1, -.2], turn: [-.1, 0, 0], size: [1.2, 1, .8], parent: man }); const head = new THREE.Group(); head.position.set(0, 1.5, -.27); man.add(head); mesh(new THREE.SphereGeometry(.115, 24, 18), skin, { size: [.9, 1.12, 1], parent: head }); mesh(new THREE.SphereGeometry(.122, 24, 18, 0, 6.3, 0, 1.75), hair, { at: [0, .025, .018], size: [.95, 1.08, 1], turn: [.35, 0, 0], parent: head });
	mesh(new THREE.TorusGeometry(.085, .035, 10, 20).rotateX(Math.PI / 2), scarf, { at: [0, 1.38, -.25], parent: man });
	const limb = (p0, p1, r0, r1, m) => { const d = V(...p1).sub(V(...p0)), g = mesh(new THREE.CapsuleGeometry(1, 1, 6, 14), m, { parent: man }); g.geometry = new THREE.CylinderGeometry(r1, r0, d.length(), 14); g.position.copy(V(...p0).add(V(...p1)).multiplyScalar(.5)); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); mesh(new THREE.SphereGeometry(r1, 14, 10), m, { at: p1, parent: man }); mesh(new THREE.SphereGeometry(r0, 14, 10), m, { at: p0, parent: man }); };
	const trouser = M({ color: 0x3a3630, rough: .9, bump: .3, scale: 8, flat: 0x6a6358 });
	for (const s of [-1, 1]) {
		mesh(new THREE.SphereGeometry(.014, 8, 8), hair, { at: [s * .04, .02, -.108], parent: head }); mesh(new THREE.SphereGeometry(.026, 10, 8), skin, { at: [s * .105, 0, 0], size: [.5, 1.2, 1], parent: head });
		limb([s * .19, 1.3, -.22], [s * .29, 1.06, -.42], .062, .05, khaki); limb([s * .29, 1.06, -.42], [s * .27, 1.03, -.7], .042, .03, skin); mesh(new THREE.SphereGeometry(.043, 12, 10), skin, { at: [s * .27, 1.035, -.735], size: [1.3, .9, 1], parent: man });
		limb([s * .1, .88, -.14], [s * .17, .86, -.56], .085, .068, trouser); limb([s * .17, .86, -.56], [s * .16, .45, -.64], .062, .045, trouser); mesh(new RoundedBoxGeometry(.09, .07, .22, 3, .03), black, { at: [s * .16, .42, -.7], parent: man });
	}
	mesh(new THREE.ConeGeometry(.02, .045, 8).rotateX(-Math.PI / 2), skin, { at: [0, -.01, -.122], parent: head }); mesh(new THREE.CapsuleGeometry(.016, .06, 4, 8).rotateZ(Math.PI / 2), hair, { at: [0, -.042, -.113], parent: head });
	// what a proud owner adds: a marigold garland, a painted stripe, a plate, a horn, streamers on the mirrors
	const marigold = [], leaf = []; for (let i = 0; i <= 30; i++) { const u = i / 30 * 2 - 1; marigold.push({ at: [u * .54, 1.2 - .08 * (1 - u * u), -1.08 - .25 * (1 - u * u)], turn: [i, i * 2, 0], size: .034 + .008 * (i % 3), color: i % 5 === 2 ? 0xffd21f : 0xff7a10 }); if (i % 5 === 0) leaf.push({ at: [u * .54, 1.13 - .08 * (1 - u * u), -1.12 - .26 * (1 - u * u)], turn: [0, 0, u * .4], size: [.02, .07, .012], color: 0x3c9a35 }); }
	const petal = M({ color: 0xffffff, rough: .75, bump: 1.2, scale: 26, vary: .3, flat: 0xffa030 }), garland = new THREE.Group(); body.add(garland); many(new THREE.IcosahedronGeometry(1, 2), petal, marigold, garland); many(new THREE.SphereGeometry(1, 8, 6), petal, leaf, garland);
	for (const s of [-1, 1]) { mesh(new RoundedBoxGeometry(.012, .055, .84, 2, .005), yellow, { at: [s * .688, .86, .92], parent: body }); mesh(new RoundedBoxGeometry(.012, .055, .4, 2, .005), yellow, { at: [s * .64, .76, -.66], parent: body }); mesh(new RoundedBoxGeometry(.012, .02, .4, 2, .005), chrome, { at: [s * .64, .885, -.66], parent: body }); }
	const plate = picture(512, 160, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '900 104px Inter'; c.fillText('VIBE 3D', w / 2, 117); });
	mesh(new RoundedBoxGeometry(.42, .13, .015, 2, .006), M({ color: 0xffffff, map: plate, rough: .4, bump: 0, vary: .05, flat: 0xffd21f }), { at: [0, .55, -1.455], turn: [.2, Math.PI, 0], parent: body });
	mesh(new THREE.TorusGeometry(.118, .018, 10, 32), chrome, { at: [0, .9, -1.49], parent: body }); mesh(new THREE.BoxGeometry(.5, .012, .012), black, { at: [-.18, 1.17, -.985], turn: [-.24, 0, .5], parent: body });
	const tassels = [-1, 1].map(s => mesh(new THREE.ConeGeometry(.035, .22, 10).rotateX(Math.PI).translate(0, -.11, 0), s > 0 ? scarf : yellow, { at: [s * .84, 1.3, -1.0], parent: body }));
	const bar = mesh(new THREE.CapsuleGeometry(.018, .66, 4, 8).rotateZ(Math.PI / 2), black, { at: [0, 1.02, -.74], parent: body });

	const spot = new THREE.SpotLight(0xffe2b0, 60, 34, .5, .7, 1.6); spot.castShadow = false; scene.add(spot, spot.target);
	const fill = new THREE.PointLight(0x9fc0ff, 9, 9, 1.6); scene.add(fill); const warm = new THREE.PointLight(0xffb070, 5, 7, 1.6); scene.add(warm);
	const cabin = new THREE.PointLight(0xffa860, 1.6, 3, 1.8); cabin.position.set(0, 1.62, .2); body.add(cabin);
	const ray = beam(9, .09, 1.7, 0xffdca0, .42); body.add(ray); ray.position.set(0, .93, -1.42); ray.rotation.set(-.05, Math.PI, 0);
	const drops = rain({ count: 5200, box: [12, 9, 20], length: .5, width: .0065, alpha: .3, wind: [1.2, 2] }); scene.add(drops);

	/* ---- movement: everything follows from t ---- */
	const air = t => { const u = t - HUMP; return u < 0 || u > .62 ? 0 : 6.2 * u - 10 * u * u; };                       // height of the jump
	const LAND = HUMP + .62;
	const pose = t => { const z = -SPEED * t, sway = Math.sin(t * 1.9) * .55 * smooth(0, 1, t) * smooth(6.2, 5.2, t), y = air(t), u = t - HUMP, l = t - LAND;
		return { z, x: sway, y, yaw: -Math.cos(t * 1.9) * .075 * smooth(6.2, 5.2, t), roll: -Math.sin(t * 1.9 + .5) * .06 * smooth(6.2, 5.2, t), pitch: (u > -.08 && l < 0 ? .16 * Math.sin(clamp((u + .08) / .7) * Math.PI * 1.25) : 0) + (l > 0 ? -.09 * Math.exp(-l * 6) * Math.cos(l * 20) : 0), dip: (l > 0 ? -.13 * Math.exp(-l * 6) * Math.cos(l * 17) : 0) + .007 * Math.sin(t * 31) + .003 * Math.sin(t * 47) }; };
	// Spray behind the wheels, and two big splashes: the puddle at 3.9 s and the landing.
	const PUDDLE = 4.15, q = rng(3), parts = Array.from({ length: 900 }, () => [q(), q(), q(), q(), q()]);
	const spray = puffs(900, (i, t) => { const [a, b, c, d, e] = parts[i];
		if (i < 380) { const life = .32 + .3 * a, n = Math.floor(t / life + b), born = (n - b) * life, age = t - born; if (born < 0) return null; const p = pose(born); if (p.y > .02) return null; const s = i % 3 - 1, x0 = p.x + (s === 0 ? 0 : s * .6), z0 = p.z + (s === 0 ? -1 : 1.05); return { at: V(x0 + (c - .5) * .5 + s * age * 1.3, .06 + (1.5 + 2 * d) * age - 4.9 * age * age + .05, z0 - SPEED * age * (.3 + .25 * e)), size: .05 + age * (.5 + .4 * d), alpha: .085 * (1 - age / life) }; }
		const hit = i < 640 ? PUDDLE : LAND, age = t - hit - .02 * a; if (age < 0 || age > 1) return null; const p = pose(hit), ang = b * 6.283, v = 1.5 + 4.5 * c, up = 2 + 4.2 * d; const big = i % 4 === 0;
		return { at: V(p.x + Math.cos(ang) * (.4 + v * age * .8) + Math.sign(Math.cos(ang)) * .4, Math.max(.02, up * age - 4.9 * age * age), p.z + .4 + Math.sin(ang) * v * age * .5 - SPEED * .55 * age * (1 - .3 * age)), size: big ? .15 + age * 1.1 : .022 + .02 * e, alpha: big ? .3 * (1 - age) ** 1.5 : .85 * (1 - age) }; }, { color: 0xb9cbe6, softness: .9, near: 1.4 });
	const mist = puffs(46, (i, t) => { const a = parts[i]; return { at: V((a[0] - .5) * 8 + Math.sin(t * .4 + i) * .4, .4 + a[1] * 2.6, -SPEED * t - 26 + ((a[2] * 40 + SPEED * t * 1) % 40)), size: 1.8 + a[3] * 2, alpha: .05 }; }, { color: 0x6f86b8, near: 6 });
	scene.add(spray, mist);

	const CUT1 = 3.3, CUT2 = 5.4;
	const camA = keys([[0, [2.7, 1.5, 6.2]], [1.4, [2.1, 1.15, 5.4]], [2.4, [-.4, .7, 4.9]], [3.4, [-1.9, .6, 4.1]]]), camB = keys([[3.2, [-3.0, .8, -3.0]], [4.3, [-2.6, .5, -4.0]], [5.5, [-1.5, .36, -5.0]]]);
	const keysC = keys([[5.4, 9.5], [5.9, 6.4], [6.4, 5.2], [6.9, 5.6], [7.4, 4.7], [8.05, 2.0]]);
	return {
		sound: [
			{ t: 0, s: 'engine', gain: 0.3, dur: 5.6 },
			{ t: 1.9, s: 'riser', gain: 0.35, dur: 1.4 },
			{ t: 1.62, s: 'power', gain: 0.35 },
			{ t: 3.4, s: 'horn', gain: 0.4, pan: -0.4 },
			{ t: 4.18, s: 'splash', gain: 0.9, pan: 0.2 },
			{ t: 5.55, s: 'whoosh', gain: 0.45, dur: 0.9 },
			{ t: 6.47, s: 'heavy', gain: 0.9 },
			{ t: 6.5, s: 'splash', gain: 0.6 },
			{ t: 5.7, s: 'engine', gain: 0.5, dur: 2.2, pitch: 1.25 },
			{ t: 7.95, s: 'swish', gain: 0.4 },
		], room: 'outside',
		music: { style: 'dhol', gain: .5 }, ambience: { s: 'rain', gain: .2 },
		duration: 8, shutter: .36, scene, clear: 0x0b1424, glow: 1.1,
		sky: { color: 0x7f9fe0, intensity: .55, radius: 7, map: 1024, center: t => V(0, 0, -SPEED * t) },
		update(t) {
			U.sweep.value = t > 1.75 ? -9 : mix(-.02, 1.05, smooth(.42, 1.6, t));
			dome.position.z = -SPEED * t; const p = pose(t); R3.position.set(p.x, p.y, p.z); R3.rotation.set(p.pitch, p.yaw, 0); body.position.y = p.dip; body.rotation.z = p.roll; car.value.set(p.x, p.y, p.z);
			wheels.forEach(({ g, spin }, i) => { spin.rotation.x = -SPEED * t / .27; g.rotation.y = i ? 0 : p.yaw * 2.4; g.position.y = .27 - (p.y > .05 ? .05 : 0); });
			fringe.forEach((f, i) => { f.rotation.x = -.35 + .3 * Math.sin(t * 17 + i * .7); f.rotation.z = .2 * Math.sin(t * 13 + i); }); garland.rotation.x = .02 * Math.sin(t * 15); tassels.forEach((f, i) => f.rotation.set(-.9 + .25 * Math.sin(t * 19 + i), 0, .2 * Math.sin(t * 14 + i * 2))); head.rotation.set(.04 * Math.sin(t * 9), -p.yaw * 3 - .1, -p.roll * 1.2); bar.rotation.y = p.yaw * 1.5;
			const eye = body.localToWorld(V(0, .93, -1.4)); spot.position.copy(eye); spot.target.position.copy(body.localToWorld(V(0, .1, -9))); spot.target.updateMatrixWorld();
			fill.position.set(p.x - 2.6, 1.9 + p.y, p.z - 3.6); warm.position.set(p.x + 1.8, .5, p.z - 3.2); spray.set(t); mist.set(t);
		},
		before(renderer, lens) { spray.visible = mist.visible = drops.visible = false; floor.draw(renderer, lens); spray.visible = mist.visible = drops.visible = true; },
		camera(t) {
			const p = pose(t), bump = shake(t, LAND, .09).add(shake(t, PUDDLE, .025)).add(drift(t, .022, 3));
			if (t < CUT1 - 1e-4) { const c = camA(t); return { eye: V(c.x + p.x * .4, c.y, p.z + c.z).add(bump), target: V(p.x * .8, 1.25, p.z - 1), fov: 56, roll: p.yaw * .5, aperture: .012, focus: Math.hypot(c.x, c.z) - 1 }; }
			if (t < CUT2 - 1e-4) { const c = camB(t); return { eye: V(c.x + p.x * .7, c.y, p.z + c.z).add(bump), target: V(p.x, 1.22, p.z - .35), fov: 52, roll: -.07, aperture: .014, focus: Math.hypot(c.x, c.z) - .5 }; }
			// low in front of the speed breaker: the rickshaw flies towards the lens and lands
			const u = t - CUT2, far = keysC(t), z = p.z - far; return { eye: V(1.2 - u * .3, .42 + .25 * smooth(7, 8, t), z).add(bump), target: V(p.x * .7, 1.05 + p.y * .5 - .1 * smooth(7, 8, t), p.z - .3), fov: 50, roll: .06 * smooth(8, 7, t), aperture: .014, focus: Math.max(1, far - 1.2) };
		},
		grade: t => ({ exposure: (1.15 + 5 * smooth(7.8, 8, t) ** 2) * (1 + 2.2 * Math.exp(-Math.max(0, t - 1.7) * 9) * smooth(1.55, 1.7, t) * .25), bloom: .55, vignette: .55, saturation: 1.12, contrast: 1.12, streak: t > 1.75 ? .14 : 0, lift: [.0, .006, .018], grain: .035, fade: 1 }),
		overlay(c, t, w, h) { if (t > .42 && t < 1.75) { const x = U.sweep.value * w, g = c.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(.5, 'rgba(255,244,220,.95)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55; c.fillStyle = g; c.fillRect(x - 60, 0, 120, h); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(x - 2, 0, 4, h); c.globalCompositeOperation = 'source-over'; } },
	};
};
