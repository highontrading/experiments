import * as THREE from 'three';
import { Room, glow, painting, plain, surface } from './room.js';
import { canvas, finishTexture, loadModel, meshesOf, noise2, rng, smooth } from './util.js';

/** Things people hold and things we look at closely. Every maker returns a THREE.Group, about its own natural handle. */
const G = () => { const room = new Room(), g = room.root; return [room, { parent: g, solid: false }, g]; };
const lathe = (pts, n = 36) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
const steel = plain(0xb9b7b0, .26, .95), brass = plain(0xb98a3c, .30, .95), black = plain(0x0c0c0c, .5), silver = plain(0xd6d4cc, .22, .95), iron = plain(0x2c2a28, .6, .5), rust = plain(0x3a2620, .88, .35);

let hands;
/** Handwriting, loaded once. 'Caveat' is quick (Baba), 'Kalam' is careful (the mother, officials). */
export const fonts = () => hands ??= Promise.all([['Caveat', 'caveat-latin-700-normal'], ['Kalam', 'kalam-latin-400-normal']].map(async ([n, f]) => { const x = new FontFace(n, `url(assets/fonts/${f}.woff2)`); document.fonts.add(await x.load()); }));

/** An old steel torch. The hand closes round its middle; it shines along +x (the way the fingers do not go, so mind the rotation). */
export function torch() {
	const [r, o, g] = G(), t = new THREE.Group(); g.add(t); const p = { parent: t, solid: false };
	r.add(lathe([[0, -.09], [.0165, -.09], [.0175, -.085], [.0175, .055], [.026, .085], [.028, .115], [.026, .118], [.024, .112], [0, .098]]).rotateZ(-Math.PI / 2), steel, 0, 0, 0, p);
	for (let k = 0; k < 9; k++) r.add(new THREE.TorusGeometry(.0177, .0008, 6, 30).rotateY(Math.PI / 2), black, -.07 + k * .012, 0, 0, p);
	const lens = r.add(new THREE.CircleGeometry(.0235, 32).rotateY(Math.PI / 2), glow(120, 112, 92), .1155, 0, 0, p); lens.castShadow = false;
	g.traverse(m => { m.castShadow = false; }); g.lens = lens;
	return g;
}

/** A lit torch in someone's hand. `aim(t)` gives the point it is aimed at. Adds light, and a visible beam where the set has haze. */
export function torchLight(world, { power = 26, cone = .30, color = [1, .95, .82], beam = 4 } = {}) {
	const light = new THREE.SpotLight(new THREE.Color(...color), power, 40, cone, .55, 2), fill = new THREE.PointLight(new THREE.Color(...color), power * .012, 6, 2);
	light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = .12; light.shadow.camera.far = 30; light.shadow.bias = -.0015; light.shadow.normalBias = .01;
	const at = world.stage ?? world.root; at.add(light, light.target, fill); world.props.push(light, light.target, fill);
	const glow_ = { at: new THREE.Vector3(), color: new THREE.Vector3(...color).multiplyScalar(beam), dir: new THREE.Vector3(0, 0, 1), cone: Math.cos(cone * .8) };
	if (world.glows) { world.glows.air = [glow_, ...world.glows.air.filter(x => !x.torch)]; glow_.torch = true; if (world.single) world.glows.water = [glow_]; }
	return { light, on: 1, glow: glow_,
		/** Shine from a torch() that somebody holds towards a point of the set. */
		follow(torch, to, k = 1) { torch.updateWorldMatrix(true, true); torch.lens.visible = k > .02; this.set(at.worldToLocal(torch.lens.localToWorld(new THREE.Vector3(.02, 0, 0))), to.isVector3 ? to : new THREE.Vector3(...to), k); },
		set(from, to, k = 1) {
		light.position.copy(from); light.target.position.copy(to); light.target.updateMatrixWorld(); fill.position.copy(from); light.intensity = power * k; fill.intensity = power * .012 * k;
		const p = (world.stage ?? world.root).matrixWorld; glow_.at.copy(from).applyMatrix4(p); glow_.dir.copy(to).applyMatrix4(p).sub(glow_.at).normalize(); glow_.color.set(...color).multiplyScalar(beam * k); light.visible = k > .001;
	} };
}

/** A glass of milk tea, as at a roadside stall. Held round its middle. */
export function teaGlass() {
	const [r, o, g] = G(), tea = plain(0x9a5a2a, .35), glass = new THREE.MeshPhysicalMaterial({ color: 0xe8f0ee, transparent: true, opacity: .20, roughness: .05, specularIntensity: 1, depthWrite: false, side: THREE.DoubleSide });
	r.add(lathe([[0, -.040], [.0245, -.040], [.0318, .022], [0, .022]]), tea, 0, 0, 0, o); r.add(new THREE.TorusGeometry(.0305, .0016, 8, 40).rotateX(Math.PI / 2), plain(0xc9955e, .5), 0, .022, 0, o);
	const shape = [[0, -.047], [.0265, -.047], [.0355, .044], [.0365, .044]], out = lathe(shape), p = out.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = y < .016 ? 1 + .028 * Math.cos(a * 12) : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } out.computeVertexNormals();
	r.add(out, glass, 0, 0, 0, o).castShadow = false; r.add(new THREE.TorusGeometry(.036, .0013, 8, 40).rotateX(Math.PI / 2), plain(0xdfe8e6, .08), 0, .044, 0, o); return g;
}

/** Steam or smoke above a point: call .setTime(t). */
export function steam({ width = .10, height = .24, strength = .5, color = [.9, .9, .88] } = {}) {
	const u = { time: { value: 0 }, k: { value: strength }, tint: { value: new THREE.Vector3(...color) } };
	const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height).translate(0, height / 2, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
		vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 c = modelViewMatrix * vec4( 0., position.y, 0., 1. ); c.x += position.x; gl_Position = projectionMatrix * c; }',
		fragmentShader: `varying vec2 vUv; uniform float time, k; uniform vec3 tint;
			float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
			float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1. ), f.x ), f.y ); }
			void main() { float y = vUv.y, x = ( vUv.x - .5 ) * 2. + ( n( vec2( y * 2.5 - time * .7, 3. ) ) - .5 ) * 1.3 * y;
				float w = .22 + .6 * y, body = smoothstep( w, 0., abs( x ) ), curl = n( vec2( x * 2.6 + 4., y * 4. - time * 1.1 ) ) * n( vec2( x * 5. - 2., y * 7. - time * 1.6 ) );
				gl_FragColor = vec4( tint * k * .6, body * curl * 2.2 * k * smoothstep( 0., .10, y ) * smoothstep( 1., .35, y ) ); }` }));
	m.castShadow = false; m.setTime = (t, s = strength) => { u.time.value = t; u.k.value = s; }; return m;
}

/** A small brass oil lamp with a flame. The foot stands at y = 0; hold it with { at: [0, -.05, .02] }. */
export function brassLamp() {
	const [r, o, g] = G();
	r.add(lathe([[0, 0], [.040, 0], [.042, .006], [.030, .012], [.008, .020], [.007, .050], [.012, .056], [.036, .064], [.045, .078], [.043, .079], [.033, .070], [0, .066]]), brass, 0, 0, 0, o);
	const f = r.add(new THREE.SphereGeometry(.0085, 16, 12).scale(1, 2.4, 1), glow(150, 78, 24), .030, .096, 0, o); f.castShadow = false; g.traverse(m => { m.castShadow = false; });
	g.flame = f; g.flameAt = new THREE.Vector3(.030, .10, 0); return g;
}

/** Light for a lamp somebody carries: call .follow(lampGroup, t, strength). */
export function lampLight(world, { power = 1.5, color = [1, .58, .24], shadow = true, haze = 2 } = {}) {
	const light = new THREE.PointLight(new THREE.Color(...color), power, 0, 2), stage = world.stage ?? world.root; light.castShadow = shadow; light.shadow.mapSize.set(512, 512); light.shadow.camera.near = .05; light.shadow.camera.far = 12; light.shadow.bias = -.002; light.shadow.normalBias = .01;
	stage.add(light); world.props.push(light);
	const g = { at: new THREE.Vector3(), color: new THREE.Vector3(...color).multiplyScalar(haze) }; if (world.glows && haze) world.glows.air.push(g);
	return { light, glow: g, follow(lamp, t, k = 1) { lamp.updateWorldMatrix(true, true); const at = lamp.localToWorld(lamp.flameAt.clone()); g.at.copy(at); light.position.copy(stage.worldToLocal(at)); const f = .90 + .16 * noise2(t * 6.3, light.id) + .05 * noise2(t * 19, light.id + 5); light.intensity = power * f * k; light.visible = k > .01; g.color.set(...color).multiplyScalar(haze * f * k); lamp.flame.visible = k > .01; lamp.flame.scale.y = .85 + .3 * noise2(t * 6.3, light.id); } };
}

/** One page of paper, .17 x .235 m, lying flat, its top towards -z. draw(c, w, h) paints it (1024 x 1416). */
export function page(draw, { w = .17, h = .235, rough = .9 } = {}) {
	const c = canvas(1024, 1416, () => {}), ctx = c.getContext('2d'), tex = finishTexture(new THREE.CanvasTexture(c), { srgb: true, repeat: false, anisotropy: 16 });
	const g = new THREE.PlaneGeometry(w, h, 24, 30).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .0016 * noise2(p.getX(i) * 40, p.getZ(i) * 34)); g.computeVertexNormals();
	const m = new THREE.Mesh(g, plain(0xffffff, rough, 0, { map: tex })); m.receiveShadow = true; m.castShadow = false;
	m.paint = (...a) => { ctx.clearRect(0, 0, 1024, 1416); draw(ctx, 1024, 1416, ...a); tex.needsUpdate = true; }; m.paint();
	return m;
}

const old = (c, w, h, seed = 1, tone = '#d9cda8') => { c.fillStyle = tone; c.fillRect(0, 0, w, h); const r = rng(seed); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${110 + 50 * r()},${80 + 40 * r()},${40 + 20 * r()},${.03 + .05 * r()})`; const s = 10 + 150 * r() ** 3; c.beginPath(); c.ellipse(r() * w, r() * h, s, s * (.4 + r()), r() * 6, 0, 7); c.fill(); } const e = c.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(70,45,20,.35)'); e.addColorStop(.12, 'rgba(70,45,20,0)'); e.addColorStop(.9, 'rgba(70,45,20,0)'); e.addColorStop(1, 'rgba(70,45,20,.28)'); c.fillStyle = e; c.fillRect(0, 0, w, h); };
const rule = (c, w, h, top = 150, gap = 74) => { c.strokeStyle = 'rgba(70,92,130,.38)'; c.lineWidth = 2; for (let y = top; y < h - 30; y += gap) { c.beginPath(); c.moveTo(30, y); c.lineTo(w - 30, y); c.stroke(); } c.strokeStyle = 'rgba(150,50,40,.35)'; c.beginPath(); c.moveTo(118, 20); c.lineTo(118, h - 20); c.stroke(); };
const wobble = (c, text, x, y, r) => { c.save(); c.translate(x + 3 * r(), y + 3 * r()); c.rotate((r() - .5) * .012); c.fillText(text, 0, 0); c.restore(); };
export const NAMES = ['JOSHI', 'SAVITRI', 'SHINDE', 'PATIL', 'KAMBLE', 'CHOTU', 'MORE', 'JADHAV', 'GAIKWAD', 'MEERA'];

/** What is written on the pages of the story. Use: page(WRITING.zeros), page(WRITING.warning), .. */
export const WRITING = {
	/** Baba's notebook: a line for every night. start: number of the first night on the page */
	zeros: (c, w, h, start = 0) => { old(c, w, h, 2 + start); rule(c, w, h); const r = rng(40 + start), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']; c.fillStyle = '#1d2a55'; c.font = '700 62px Caveat'; c.fillText('Lights in the water', 330, 104); const d0 = new Date(Date.UTC(1998, 5, 15 + start)); for (let i = 0, y = 212; y < h - 40; y += 74, i++) { const d = new Date(d0.getTime() + i * 864e5); c.fillStyle = `rgba(${26 + 14 * r()},${36 + 14 * r()},${82 + 20 * r()},${.78 + .2 * r()})`; c.font = '700 60px Caveat'; wobble(c, `${d.getUTCDate()} ${M[d.getUTCMonth()]} ${d.getUTCFullYear()}`, 150, y, r); wobble(c, '0', 780, y, r); } },
	/** The last page, in red. */
	warning: (c, w, h) => { old(c, w, h, 9); rule(c, w, h); const r = rng(3); c.fillStyle = '#a3130f'; c.textAlign = 'center'; c.font = '700 124px Caveat'; ['If it is ever', 'not zero,', 'keep MEERA', 'away from', 'the lake.'].forEach((s, i) => { wobble(c, s, w / 2 + 20, 380 + i * 172, r); }); c.strokeStyle = '#a3130f'; c.lineWidth = 8; for (const dy of [0, 13]) { c.beginPath(); c.moveTo(392, 752 + dy); c.quadraticCurveTo(570, 738 + dy, 800, 748 + dy); c.stroke(); } c.textAlign = 'left'; },
	/** The empty page with pen marks pressed into it: k = 0..1 is how much of it the pencil has rubbed grey. */
	rubbed: (c, w, h, k = 0) => {
		old(c, w, h, 5); rule(c, w, h); const r = rng(6), text = (style, dx = 0) => { c.fillStyle = style; c.font = '700 86px Caveat'; NAMES.forEach((n, i) => { const q = rng(i + 60); wobble(c, `${i + 1}`, 190 + dx, 300 + i * 108 + dx, q); wobble(c, n, 330 + dx, 300 + i * 108 + dx, q); }); };
		text('rgba(90,70,45,.10)', 2); c.save(); c.beginPath(); const edge = -120 + (h + 240) * k; c.rect(0, 0, w, edge); c.clip();
		c.lineCap = 'round'; for (let y = 90; y < h - 60; y += 7) { const x0 = 90 + 60 * r(), x1 = w - 60 - 70 * r(); c.strokeStyle = `rgba(52,52,56,${.34 + .30 * r()})`; c.lineWidth = 9 + 7 * r(); c.beginPath(); c.moveTo(x0, y + 26 * r()); c.lineTo(x1, y - 44 + 26 * r()); c.stroke(); }
		text('rgba(236,229,206,.95)'); c.restore();
	},
	/** The page that was torn out. */
	torn: (c, w, h) => { old(c, w, h, 7); rule(c, w, h); c.fillStyle = '#1d2a55'; c.font = '700 70px Caveat'; c.fillText('Moved out: 0 families', 170, 170); NAMES.forEach((n, i) => { const q = rng(i + 60); c.font = '700 86px Caveat'; wobble(c, `${i + 1}`, 190, 300 + i * 108, q); wobble(c, n, 330, 300 + i * 108, q); }); c.globalCompositeOperation = 'destination-out'; const r = rng(4); c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= h; y += 22) c.lineTo(18 + 44 * r(), y); c.lineTo(0, h); c.fill(); c.globalCompositeOperation = 'source-over'; },
	/** Rane's report of 1998. ink: 0..1, how much of the signature is written */
	report: (c, w, h, ink = 1) => { old(c, w, h, 11, '#d8d2bd'); c.fillStyle = '#22201c'; c.textAlign = 'center'; c.font = '700 58px FreeSerif'; c.fillText('NEELKUND DAM PROJECT', w / 2, 170); c.font = '400 44px FreeSerif'; c.fillText('Certificate before closing the gates', w / 2, 240); c.textAlign = 'left'; c.font = '400 46px FreeSerif'; ['Village: Neelkund', 'Houses: 10', 'Date: 14 June 1998', 'Persons remaining in the village:'].forEach((s, i) => c.fillText(s, 120, 400 + i * 86)); c.font = '700 120px FreeSerif'; c.fillText('NIL PERSONS', 160, 830); c.strokeStyle = '#22201c'; c.lineWidth = 3; c.strokeRect(120, 720, 780, 150); c.font = '400 40px FreeSerif'; c.fillText('Signed, Engineer in charge', 120, 1180); c.save(); c.beginPath(); c.rect(0, 900, 480 + 460 * ink, 260); c.clip(); c.strokeStyle = '#17265c'; c.fillStyle = '#17265c'; c.font = '700 150px Caveat'; c.fillText('V. Rane', 520, 1100); c.lineWidth = 6; c.beginPath(); c.moveTo(500, 1130); c.quadraticCurveTo(720, 1104, 930, 1124); c.stroke(); c.restore(); },
	/** Meera's own notebook at the end. */
	nine: (c, w, h, last = 9) => { old(c, w, h, 21, '#dfd6b8'); rule(c, w, h); const r = rng(8); c.fillStyle = '#3a1d4a'; c.font = '400 54px Kalam'; c.fillText('Lights in the water', 320, 104); for (let i = 0, y = 212; y < h - 40; y += 74, i++) { c.font = '400 50px Kalam'; wobble(c, `Night ${i + 1}`, 160, y, r); wobble(c, String(y + 74 < h - 40 ? 9 : last), 780, y, r); } },
	/** The back of the photograph. */
	photoBack: (c, w, h) => { old(c, w, h, 14, '#cdbb92'); c.fillStyle = '#24357e'; c.textAlign = 'center'; c.font = '400 128px Kalam'; c.fillText('Meera,', w / 2, h * .44); c.fillText('four years', w / 2, h * .57); c.textAlign = 'left'; },
};

/** An open notebook: two pages in a red cover, lying flat. left and right are page() meshes or WRITING functions. */
export function notebook(left, right) {
	const [r, o, g] = G(), cover = plain(0x3c1a14, .7); r.box(.362, .006, .250, cover, 0, .003, 0, { ...o, r: .002 });
	for (const s of [-1, 1]) r.box(.170, .012, .236, plain(0xc8bb95, .95), s * .0865, .011, 0, { ...o, r: .003 });
	g.left = typeof left === 'function' ? page(left) : left; g.right = typeof right === 'function' ? page(right) : right;
	if (g.left) { g.left.position.set(-.0865, .0185, 0); g.add(g.left); } if (g.right) { g.right.position.set(.0865, .0185, 0); g.add(g.right); }
	return g;
}

/** Pencil or pen, its point at the origin, leaning to the right like a hand holds it. */
export function pencil(color = 0x9c2b1c) { const [r, o, g] = G(), b = new THREE.Group(); g.add(b); const p = { parent: b, solid: false }; r.add(new THREE.CylinderGeometry(.0036, .0036, .15, 6), plain(color, .45), 0, .095, 0, p); r.add(new THREE.ConeGeometry(.0036, .018, 6).rotateX(Math.PI), plain(0xc8a878, .8), 0, .011, 0, p); r.add(new THREE.ConeGeometry(.0011, .005, 6).rotateX(Math.PI), black, 0, .0025, 0, p); b.rotation.set(.45, 0, -.62); return g; }

/** A child's glass marble with a twist of colour inside. Seven of them make a line. */
export function marble(seed = 0) { const c = [[.10, .30, .62], [.62, .14, .08], [.10, .42, .22], [.70, .46, .08], [.42, .12, .40], [.12, .45, .48], [.70, .66, .58]][seed % 7]; const m = new THREE.Mesh(new THREE.SphereGeometry(.0085, 32, 24), new THREE.MeshPhysicalMaterial({ roughness: .04, clearcoat: 1, clearcoatRoughness: .02, color: 0xffffff }));
	m.material.map = painting(128, 64, (g, w, h) => { g.fillStyle = '#8fa8a0'; g.fillRect(0, 0, w, h); g.fillStyle = `rgb(${c.map(v => v * 255 | 0)})`; for (let i = 0; i < 4; i++) { g.beginPath(); for (let y = 0; y <= h; y += 2) g.lineTo(i * 34 + 10 * Math.sin(y * .1 + i) + 6, y); for (let y = h; y >= 0; y -= 2) g.lineTo(i * 34 + 10 * Math.sin(y * .1 + i) + 20, y); g.fill(); } }); m.castShadow = m.receiveShadow = true; return m; }

/** A silver anklet with little bells, lying flat in a loose ring. R .030 fits a child of four, .042 a woman. shake 0..1 */
export function anklet(R = .030, lying = true) {
	const [r, o, g] = G(), n = 46, at = a => { const q = 1 + .10 * Math.sin(2 * a + .6) + .05 * Math.sin(3 * a); return new THREE.Vector3(R * 1.12 * q * Math.cos(a), lying ? .0022 + .0012 * Math.sin(a * 5) : 0, R * .92 * q * Math.sin(a)); };
	for (let i = 0; i < n * 2; i++) { const l = r.add(new THREE.TorusGeometry(.0021, .00062, 8, 16), silver, 0, 0, 0, o), a = i / n / 2 * 6.283, p = at(a), d = at(a + .05).sub(p); l.position.copy(p); l.rotation.set(i % 2 ? 1.35 : .15, -Math.atan2(d.z, d.x), 0); l.scale.set(1.35, 1, 1); }
	g.bells = []; for (let i = 0; i < 13; i++) { const p = at((i + .5) / 13 * 6.283), b = new THREE.Group(), q = { parent: b, solid: false }; r.add(new THREE.SphereGeometry(.0030, 16, 12), silver, 0, -.0028, 0, q); r.add(new THREE.TorusGeometry(.0030, .0004, 6, 20).rotateX(Math.PI / 2), silver, 0, -.0028, 0, q); r.box(.0045, .0005, .0007, black, 0, -.0056, 0, q); b.position.copy(p).add(new THREE.Vector3(p.x, 0, p.z).multiplyScalar(lying ? .12 : 0)); if (lying) { b.position.y = .0031; b.rotation.set(Math.PI / 2 * .8, Math.atan2(p.x, p.z), 0, 'YXZ'); } g.add(b); g.bells.push(b); }
	g.shake = (t, k = 1) => g.bells.forEach((b, i) => { b.rotation.z = .35 * k * Math.sin(t * 34 + i * 1.7); }); return g;
}

/** A steel plate with rice and dal, still warm. */
export function dinner({ food = true } = {}) {
	const [r, o, g] = G(); r.add(lathe([[0, 0], [.135, 0], [.148, .022], [.151, .022], [.138, -.003], [0, -.003]], 64), steel, 0, .003, 0, o);
	if (food) {
		const q = rng(3), rice = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.0011, .0046, 3, 6), plain(0xe9e3d2, .6), 2600), m = new THREE.Matrix4(); for (let i = 0; i < 2600; i++) { const a = q() * 6.3, s = Math.sqrt(q()), x = -.035 + .062 * s * Math.cos(a), z = .012 + .054 * s * Math.sin(a), y = .004 + .034 * (1 - s * s) * (.8 + .3 * noise2(x * 60, z * 60)); m.makeRotationFromEuler(new THREE.Euler(q() * 6, q() * 6, q() * 6)); m.setPosition(x, y, z); rice.setMatrixAt(i, m); } rice.castShadow = rice.receiveShadow = true; g.add(rice);
		r.add(new THREE.SphereGeometry(1, 30, 12, 0, 6.3, 0, 1.55).scale(.060, .031, .052), plain(0xd9d2be, .8), -.035, .003, .012, o);
		r.add(lathe([[0, 0], [.040, 0], [.050, .030], [.052, .030], [.043, -.002], [0, -.002]]), steel, .075, .005, -.045, o); const dal = r.add(new THREE.CircleGeometry(.0475, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9a5a0e, roughness: .22, clearcoat: .6 }), .075, .029, -.045, o); dal.castShadow = false;
		for (let i = 0; i < 26; i++) r.add(new THREE.SphereGeometry(.0024, 8, 6).scale(1, .5, 1), plain([0xc88a28, 0x2f4a18, 0x7a1c10][i % 3], .5), .075 + .040 * (q() - .5) * 2 * .7, .0295, -.045 + .040 * (q() - .5) * 2 * .7, o);
		for (const [x, z, a] of [[.070, .055, .4], [.082, .062, 1.2]]) { const roti = r.add(new THREE.CylinderGeometry(.056, .056, .0022, 48), plain(0xb98d56, .9), x, .006 + z * .02, z, o); roti.rotation.y = a; }
	}
	return g;
}

/** A framed photograph, standing upright, back to +z. .27 x .34 m. picture: a texture */
export function frame(picture, wood) { const [r, o, g] = G(), W = .27, H = .34; for (const [w, h, x, y] of [[W, .028, 0, H / 2 - .014], [W, .028, 0, -H / 2 + .014], [.028, H, -W / 2 + .014, 0], [.028, H, W / 2 - .014, 0]]) r.box(w, h, .022, wood, x, y, 0, { ...o, r: .005 }); const p = r.add(new THREE.PlaneGeometry(W - .05, H - .05), plain(0xffffff, .5, 0, { map: picture }), 0, 0, .002, o); g.picture = p; r.add(new THREE.PlaneGeometry(W - .05, H - .05), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .06, roughness: .06, color: 0xffffff }), 0, 0, .006, o); g.back = page(WRITING.photoBack, { w: W - .03, h: H - .03 }); g.back.rotation.set(-Math.PI / 2, 0, Math.PI, 'XYZ'); g.back.position.z = -.012; g.add(g.back); return g; }

/** A satin ribbon through a list of points, as a flat strip. */
export function ribbon(points, { width = .011, color = 0x8a0f14, up = [0, 1, 0], wet = 0 } = {}) {
	const n = 80, curve = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : new THREE.Vector3(...p))), pos = [], idx = [], U = new THREE.Vector3(...up);
	for (let i = 0; i <= n; i++) { const t = i / n, c = curve.getPoint(t), d = curve.getTangent(t), s = d.clone().cross(U).normalize().applyAxisAngle(d, .5 * Math.sin(t * 9)); for (const k of [-1, 0, 1]) { const p = c.clone().addScaledVector(s, k * width / 2); pos.push(p.x, p.y, p.z); } if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
	const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: wet ? .22 : .42, side: THREE.DoubleSide, sheen: .5, sheenColor: new THREE.Color(.6, .1, .1) })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}

/** A canvas school bag, 1998, hanging from its strap. The nail is at the origin. */
export function schoolBag() { const [r, o, g] = G(), khaki = plain(0x6b5a38, .95), dark = plain(0x3a2c1c, .8); r.box(.32, .26, .09, khaki, 0, -.46, .05, { ...o, r: .03 }); r.box(.33, .17, .02, khaki, 0, -.41, .10, { ...o, r: .008 }); for (const x of [-.09, .09]) { r.box(.026, .15, .006, dark, x, -.43, .113, { ...o, r: .002 }); r.box(.034, .026, .008, brass, x, -.49, .117, { ...o, r: .002 }); }
	r.pipe([[-.15, -.36, .05], [-.05, -.12, .03], [0, 0, .01], [.05, -.12, .03], [.15, -.36, .05]], .010, dark, { ...o, tension: .4 }); const tag = painting(256, 128, (c, w, h) => { c.fillStyle = '#d8ceb0'; c.fillRect(0, 0, w, h); c.fillStyle = '#26356e'; c.font = '700 54px Caveat'; c.textAlign = 'center'; c.fillText('Chotu', w / 2, 52); c.fillText('1998', w / 2, 108); }); r.add(new THREE.PlaneGeometry(.10, .05), plain(0xffffff, .9, 0, { map: tag }), 0, -.545, .0965, o); return g; }

/** An open newspaper held in two hands (the middle at the origin), and a page that can turn: .turn(0..1). */
export function newspaper() {
	const sheet = painting(1024, 1400, (c, w, h) => { old(c, w, h, 31, '#b9b096'); c.fillStyle = '#26231e'; c.textAlign = 'center'; c.font = '700 96px FreeSerif'; c.fillText('LOKVANI', w / 2, 120); c.fillRect(50, 146, w - 100, 5); c.font = '400 30px FreeSerif'; c.fillText('14 June 1998', w / 2, 186); c.font = '700 74px FreeSerif'; c.fillText('Dam gates close today', w / 2, 280); c.textAlign = 'left'; const r = rng(5); for (let k = 0; k < 4; k++) for (let y = 330; y < h - 50; y += 17) { if (k > 1 && y < 700) continue; let x = 56 + k * 234; const e = x + 208 - 60 * (r() < .12); c.fillStyle = 'rgba(38,35,30,.62)'; while (x < e) { const l = 10 + 40 * r(); c.fillRect(x, y, Math.min(l, e - x), 7); x += l + 7; } } c.fillStyle = '#6d6554'; c.fillRect(524, 330, 442, 340); c.fillStyle = '#37322a'; c.fillRect(524, 540, 442, 130); c.fillRect(560, 480, 380, 40); });
	const g = new THREE.Group(), mat = plain(0xffffff, .95, 0, { map: sheet, side: THREE.DoubleSide });
	const leaf = s => { const q = new THREE.PlaneGeometry(.30, .42, 24, 24).translate(s * .15, 0, 0), m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
	const L = leaf(-1), R = leaf(1), T = leaf(1); g.add(L, R, T); const base = [L, R, T].map(m => m.geometry.attributes.position.array.slice());
	/** wave: how much the cloth-like paper moves in the water; k 0..1 turns the page from right to left */
	g.set = (t, k = 0, wave = 1) => [L, R, T].forEach((m, j) => { const p = m.geometry.attributes.position, b = base[j]; for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], u = Math.abs(x) / .30, a = j === 0 ? Math.PI - .45 : j === 1 ? .45 : .45 + (Math.PI - .9) * smooth(0, 1, k * 1.5 - .5 * u), w = .016 * wave * u * Math.sin(t * .9 + y * 9 + u * 3 + j); p.setXYZ(i, Math.abs(x) * Math.cos(a), y + .008 * wave * Math.sin(t * .7 + u * 5), Math.abs(x) * Math.sin(a) * .9 + w + (j === 2 ? .002 : 0)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
	g.set(0); return g;
}

/** The old padlock. */
export function padlock(open = 0) { const [r, o, g] = G(); r.box(.055, .050, .020, brass, 0, -.045, 0, { ...o, r: .006 }); const s = r.add(new THREE.TorusGeometry(.019, .0042, 10, 30, Math.PI), steel, 0, -.020, 0, o); s.rotation.y = open * 1.6; if (open) s.position.set(-.016 * open, -.006, .012 * open); r.add(new THREE.CylinderGeometry(.0045, .0045, .002, 16).rotateX(Math.PI / 2), black, 0, -.048, .0105, o); return g; }
export { steel, brass, silver, iron, rust, black };
