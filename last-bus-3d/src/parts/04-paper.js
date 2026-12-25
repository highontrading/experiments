import * as THREE from 'three';
import { plain } from '../room.js';
import { silver, WRITING, NAMES, notebook, page } from '../props.js';
import { canvas, finishTexture, noise2, rng } from '../util.js';

/** The notebook of Part 4: Baba's list pressed into the page under the torn one, and Meera's pencil over it. */
const W = 1024, H = 1416, K = 2, PW = .17, PH = .235;

/** Names where WRITING.rubbed and WRITING.torn have them, so that all parts show the same hand. */
function names(c, dx = 0) {
	c.font = '700 86px Caveat';
	NAMES.forEach((n, i) => { const r = rng(i + 60), put = (text, x) => { c.save(); c.translate(x + dx + 3 * r(), 300 + i * 108 + dx + 3 * r()); c.rotate((r() - .5) * .012); c.fillText(text, 0, 0); c.restore(); }; put(`${i + 1}`, 190); put(n, 330); });
}

/** The way of the pencil: a zigzag down the page. Each entry is one stroke, [x0, y0, x1, y1] in page units. */
export const STROKES = (() => { const r = rng(17), out = []; let x = 120, y = 222, right = true; while (y < 1330) { const x1 = right ? 760 + 70 * r() : 100 + 55 * r(), y1 = y + 20 + 6 * r() + (right ? -26 : 26); out.push([x, y, x1, y1]); x = x1; y = y1; right = !right; } return out; })();
/** Where the point is after n strokes (n may be 7.4). */
export function tip(n) { const i = Math.min(STROKES.length - 1, Math.floor(Math.max(0, n))), k = Math.min(1, Math.max(0, n) - i), [a, b, c, d] = STROKES[i], e = .5 - .5 * Math.cos(k * Math.PI); return [a + (c - a) * e, b + (d - b) * e]; }

const layer = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); return g; };

/** Normals of the pen marks: grooves a hair deep. */
function grooves() {
	const w = W * K, h = H * K, src = canvas(w, h, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.filter = 'blur(2.2px)'; c.scale(K, K); c.fillStyle = '#000'; names(c); }).getContext('2d').getImageData(0, 0, w, h).data;
	const paper = new Float32Array(256 * 256), r = rng(5); for (let i = 0; i < paper.length; i++) paper[i] = r();
	const at = (x, y) => src[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4] / 255 + .035 * paper[(y >> 1 & 255) * 256 + (x >> 1 & 255)];
	const c = canvas(w, h, g => { const im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = (at(x - 1, y) - at(x + 1, y)) * 3.2, sy = (at(x, y + 1) - at(x, y - 1)) * 3.2, l = 1 / Math.hypot(sx, sy, 1), i = (y * w + x) * 4; d[i] = 127.5 + 127.5 * sx * l; d[i + 1] = 127.5 + 127.5 * sy * l; d[i + 2] = 127.5 + 127.5 * l; d[i + 3] = 255; } g.putImageData(im, 0, 0); });
	return finishTexture(new THREE.CanvasTexture(c), { repeat: false, anisotropy: 16 });
}

/** The page that is rubbed: .rub(n) shows it after n strokes. */
function rubbedPage() {
	const base = layer(), lead = layer(), cut = layer(), show = layer(), mask = layer(); WRITING.rubbed(base, W, H, 0);
	mask.fillStyle = '#000'; mask.filter = 'blur(.7px)'; names(mask); mask.filter = 'none';
	const grain = canvas(512, 512, (g, w, h) => { const im = g.createImageData(w, h), r = rng(8); for (let i = 0; i < w * h; i++) im.data[i * 4 + 3] = 150 * r() ** 2.2; g.putImageData(im, 0, 0); });
	const tex = finishTexture(new THREE.CanvasTexture(show.canvas), { srgb: true, repeat: false, anisotropy: 16 }), m = page(() => {}); let done = 0, last = -1;
	m.material = plain(0xffffff, .9, 0, { map: tex, normalMap: grooves(), normalScale: new THREE.Vector2(1, 1) });
	const line = (i, from, to) => {                                   // the side of the lead leaves a broad soft mark made of finer ones
		const [a, b, c, d] = STROKES[i], r = rng(i * 7 + 2); lead.lineCap = 'round';
		for (let j = 0; j < 9; j++) { const o = (j - 4) * 6.4 + 3 * r(), al = .25 + .20 * r(), wd = 7 + 8 * r(), e0 = 26 * r(), e1 = 26 * r(), P = k => [a + (c - a) * k + (k < .5 ? e0 : e1) * Math.sign(c - a) * (k < .5 ? 1 : -1), b + (d - b) * k + o]; lead.strokeStyle = `rgba(30,30,35,${al})`; lead.lineWidth = wd; lead.beginPath(); lead.moveTo(...P(from)); lead.lineTo(...P(to)); lead.stroke(); }
	};
	const ease = k => .5 - .5 * Math.cos(k * Math.PI);
	m.rub = n => {
		n = Math.min(STROKES.length, Math.max(0, n)); if (Math.abs(n - last) < 1e-4) return; last = n;
		if (Math.floor(n) < done) { lead.clearRect(0, 0, W, H); done = 0; } while (done < Math.floor(n)) line(done++, 0, 1);
		const flat = (g, f) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(g); g.restore(); }, part = n - done;
		cut.clearRect(0, 0, W, H); flat(cut, g => g.drawImage(lead.canvas, 0, 0));
		if (part > .01) { const [a, b, c, d] = STROKES[done], k = ease(part), r = rng(done * 7 + 2); cut.lineCap = 'round'; for (let j = 0; j < 9; j++) { const o = (j - 4) * 6.4 + 3 * r(), al = .25 + .20 * r(), wd = 7 + 8 * r(), e0 = 26 * r(); r(); cut.strokeStyle = `rgba(30,30,35,${al})`; cut.lineWidth = wd; cut.beginPath(); cut.moveTo(a + e0 * Math.sign(c - a), b + o); cut.lineTo(a + (c - a) * k, b + (d - b) * k + o); cut.stroke(); } }
		flat(cut, g => { g.globalCompositeOperation = 'destination-out'; g.drawImage(mask.canvas, 0, 0); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W * K, H * K); });
		flat(show, g => { g.drawImage(base.canvas, 0, 0); g.drawImage(cut.canvas, 0, 0); }); tex.needsUpdate = true;
	};
	m.rub(0); return m;
}

/** What is left of the page that was torn out: a ragged strip standing in the fold. */
function stub() {
	const n = 150, r = rng(23), pos = [], uv = [], idx = [];
	for (let i = 0; i <= n; i++) {
		const v = i / n, z = (v - .5) * PH * .985, w = .010 + .009 * noise2(v * 7, 3) + .005 * noise2(v * 31, 8) + .0025 * r();
		for (let j = 0; j <= 4; j++) { const k = j / 4, a = 1.15 - .55 * k + .25 * noise2(v * 5, 1); pos.push(w * k * Math.cos(a), w * k * Math.sin(a), z); uv.push(k * .1, 1 - v); }
		if (i < n) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	const m = new THREE.Mesh(g, plain(0xe6dcbc, .95, 0, { side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}

let book;
/** One book for the whole part, lying at (x, z) on the desk for a reader who sits behind it. */
export function list(w, n = 0, x = .05, z = .02) {
	if (!book) { const under = rubbedPage(); book = notebook(WRITING.zeros, under); book.under = under; const s = stub(); s.position.set(.0015, .0175, 0); book.add(s); book.rotation.y = Math.PI; }
	book.position.set(x, w.desk, z); w.root.add(book); w.props.push(book); book.under.rub(n);
	/** A point of the page in the room, from page units. */
	book.spot = (px, py, up = 0) => [x + PW / 2 - .0865 - px / W * PW, w.desk + .0195 + up, z + PH / 2 - py / H * PH];
	return book;
}
/** Middle of row n of the list, in page units. */
export const rowY = n => 300 + (n - 1) * 108 - 24;

/** A chain hanging between two points: links turned by a quarter each time. */
export function chain(a, b, sag = .12, size = .021) {
	const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), at = k => A.clone().lerp(B, k).add(new THREE.Vector3(0, -4 * sag * k * (1 - k), 0)), n = Math.round((A.distanceTo(B) + sag * sag * 2) / (size * 1.45)), link = new THREE.TorusGeometry(size * .55, size * .17, 8, 18).scale(1.6, 1, 1), m = plain(0x4a4644, .45, .8);
	for (let i = 0; i < n; i++) { const k = (i + .5) / n, o = new THREE.Mesh(link, m), d = at(k + .01).sub(at(k - .01)).normalize(); o.position.copy(at(k)); o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), i % 2 ? Math.PI / 2 : 0)); o.castShadow = o.receiveShadow = true; g.add(o); }
	return g;
}

/** The same chain laid once round a post. */
export function chainRing([x, y, z], r, size = .021) {
	const g = new THREE.Group(), n = Math.round(2 * Math.PI * r / (size * 1.45)), link = new THREE.TorusGeometry(size * .55, size * .17, 8, 18).scale(1.6, 1, 1), m = plain(0x4a4644, .45, .8);
	for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, o = new THREE.Mesh(link, m); o.position.set(x + r * Math.cos(a), y - .02 * Math.cos(a) ** 2, z + r * Math.sin(a)); o.rotation.set(i % 2 ? Math.PI / 2 : 0, -a - Math.PI / 2, 0, 'YXZ'); o.castShadow = o.receiveShadow = true; g.add(o); }
	return g;
}

/** A small steel key with a paper tag, its bow at the origin and its teeth along +x. */
export function key() {
	const g = new THREE.Group(), add = (geo, m, x, y, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
	add(new THREE.TorusGeometry(.011, .0028, 10, 26), silver, 0, 0); add(new THREE.CylinderGeometry(.0026, .0026, .046, 12).rotateZ(Math.PI / 2), silver, .034, 0); for (const [x, h] of [[.047, .010], [.054, .013]]) add(new THREE.BoxGeometry(.0042, h, .002), silver, x, -h / 2);
	return g;
}

/** Chalk on the dam wall: a line where the water stood, and the day. */
export function chalk(text) {
	const c = canvas(1024, 256, (g, w, h) => { const r = rng(text.charCodeAt(0) + text.charCodeAt(1)); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(244,240,228,.95)'; g.font = '700 170px Caveat'; g.fillText(text, 40, 168); g.strokeStyle = 'rgba(244,240,228,.92)'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, 214); g.quadraticCurveTo(500, 200, 990, 216); g.stroke(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(0,0,0,${.25 + .6 * r()})`; g.fillRect(r() * w, r() * h, 1 + 5 * r(), 1 + 4 * r()); } });
	const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .45).translate(0, .45 / 2 - .075, 0), new THREE.MeshStandardMaterial({ map: finishTexture(new THREE.CanvasTexture(c), { srgb: true, repeat: false }), transparent: true, depthWrite: false, roughness: 1 })); return m;
}

/** The storm that stands behind the hills: a tower of cloud on a far card. It writes no depth, so the mist between does not hide it, but the hills do. */
export function stormCloud() {
	const u = { time: { value: 0 }, flash: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 620), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
		vertexShader: 'varying vec2 q; void main() { q = position.xy / 310.; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
		fragmentShader: `varying vec2 q; uniform float time, flash;
			float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
			float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1. ), f.x ), f.y ); }
			float puff( vec2 p ) { float s = 0., a = .5; for ( int i = 0; i < 7; i ++ ) { s += a * n( p ); p = mat2( 1.62, 1.18, -1.18, 1.62 ) * p + 7.3; a *= .5; } return s; }
			float body( vec2 p ) { vec2 w = vec2( puff( p * 1.3 + 2. ), puff( p * 1.3 + 9. ) ) - .5; return puff( p * 1.6 + w * 1.5 ); }
			void main() {
				vec2 p = q * 1.5 + vec2( time * .006, - time * .010 ); float a = body( p ), b = body( p + vec2( - .03, .07 ) );
				float top = .52 + .20 * sin( q.x * 2.1 + 1.9 ) + .08 * sin( q.x * 5.3 ), cover = smoothstep( 0., .16, top - q.y + ( a - .5 ) * 1.5 );
				float rim = smoothstep( .45, .0, top - q.y + ( a - .5 ) * 1.5 ), lit = clamp( ( a - b ) * 3.2 + .10 + .30 * rim, 0., 1. ) * smoothstep( - .9, .5, q.y );
				vec3 c = mix( vec3( .012, .015, .020 ), vec3( .17, .185, .205 ), lit );
				c += vec3( .75, .85, 1. ) * flash * ( .05 + 1.6 * a * a ) * exp( - 2.2 * length( q - vec2( - .22, - .10 ) ) );
				c = mix( vec3( .050, .058, .064 ), c, .12 + .88 * smoothstep( - .42, .22, q.y + .25 * ( a - .5 ) ) );      // the same mist as before the hills, so that the ridge melts into the storm
				gl_FragColor = vec4( c, cover * .98 );
			}` }));
	m.position.set(-40, 200, -700); m.frustumCulled = false; m.set = (t, f) => { u.time.value = t; u.flash.value = f; }; return m;
}

/** The inside of a mouth. The teeth go back a little, so that they no longer come through the lips, and stand in the dark, and the lining of the cheeks is dark, so that no light shows in the corners (rim: how far out on the lips the dark begins; the throat and the nose stay as they are). */
export function mouth(actor, { back = .003, narrow = .93, teeth = .5, rim = .15 } = {}) {
	const find = n => actor.group.children.find(m => m.name === n), mesh = find('teeth'), skin = find('skin'), g = mesh.geometry, p = g.attributes.position; if (skin.userData.mouth) return;
	g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3());
	for (let i = 0; i < p.count; i++) p.setXYZ(i, c.x + (p.getX(i) - c.x) * narrow, p.getY(i), p.getZ(i) - back);
	p.needsUpdate = true; mesh.material.color.multiplyScalar(teeth); mesh.material.roughness = .6; find('tongue').material.color.multiplyScalar(teeth);
	// everything on the skin that looks towards the middle of the mouth is its lining: that goes dark, softly from the lips inwards
	const q = skin.geometry.attributes.position, n = skin.geometry.attributes.normal, d = new THREE.Vector3(), shade = new Float32Array(q.count * 3).fill(1);
	for (let i = 0; i < q.count; i++) { d.set(c.x - q.getX(i), c.y - q.getY(i), c.z - q.getZ(i)); const l = d.length(); if (l > .075) continue; const k = THREE.MathUtils.clamp((d.dot(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))) / l + rim) / .4, 0, 1) * THREE.MathUtils.clamp(((d.y > 0 ? .030 : .047) - Math.abs(d.y)) / .008, 0, 1); shade.set([1 - .97 * k, 1 - .985 * k, 1 - .985 * k], i * 3); }
	skin.geometry.setAttribute('color', new THREE.BufferAttribute(shade, 3)); skin.userData.mouth = true;
	const m = skin.material, own = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.vertexColors = true; m.needsUpdate = true;
	m.onBeforeCompile = (s, r) => { own?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= vColor.g;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'mouth' + (key?.() ?? '');
}
