/* What the ten reels share: the voice's clock, water, splashes, letters that fall, the wire view. */
import * as THREE from 'three';
import { V, rng, clamp, mix, smooth, puffs, NOISE, U } from './kit.js';
import { letters } from './place.js';

/** The voice of a reel on the film's clock. at('word', 2) = when the 2nd "word" starts; end('word') = when it ends. */
export async function voice(name) {
	const [w, all] = await Promise.all([`./reels/vo/${name}.json`, './reels/reels.json'].map(u => fetch(u).then(r => r.json()))), r = all[name], bare = s => s.toLowerCase().replace(/[^a-z0-9']/g, ''); let off = r.lead; const seen = {};
	const words = w.map(([s, a, b]) => { seen[s] = (seen[s] ?? 0) + 1; for (const [g, n, d] of r.gaps) if (g === s && n === seen[s]) off += d; return [bare(s), a + off, b + off]; });
	const find = (s, n) => { const l = words.filter(x => x[0] === bare(s)); if (!l[n - 1]) throw Error(`${name}: no "${s}" ${n}`); return l[n - 1]; };
	return { words, at: (s, n = 1) => find(s, n)[1], end: (s, n = 1) => find(s, n)[2], duration: Math.round((words.at(-1)[2] + r.tail) * 24) / 24 };
}

/** Height after a fall from h, hitting the ground at t0 and bouncing: k = how much speed each bounce keeps. */
export function drop(t, t0, h, k = .38, g = 18) {
	const T = Math.sqrt(2 * h / g); if (t < t0) return Math.max(0, h - g * Math.max(0, t - t0 + T) ** 2 / 2); let v = g * T * k, u = t - t0; while (v > .12) { const L = 2 * v / g; if (u < L) return v * u - g * u * u / 2; u -= L; v *= k; } return 0;
}

/** "VIBE3D" as solid letters which land one after the other from t0. call set(t). */
export async function sign(parent, material, { text = 'VIBE3D', size = 1, at = [0, 0, 0], turn = 0, t0 = 0, step = .09, fall = 4, keep = .32, seed = 3, ...o } = {}) {
	const g = await letters(text, material, { size, ...o }), r = rng(seed); g.position.set(...at); g.rotation.y = turn; parent.add(g); const tilt = g.children.map(() => [r() - .5, r() - .5, r() - .5]);
	g.hits = g.children.map((_, i) => t0 + i * step);
	g.set = t => g.children.forEach((m, i) => { const h = m.userData.home, u = t - g.hits[i], y = drop(t, g.hits[i], fall, keep), T = Math.sqrt(2 * fall / 18); m.visible = u > -T; const q = Math.exp(-Math.max(u, 0) * 5) * (u < 0 ? 1 : Math.cos(u * 16)); m.position.set(h.x, h.y + y, h.z); m.rotation.set(tilt[i][0] * .5 * q * Math.min(1, y + .25), tilt[i][1] * .8 * q * Math.min(1, y + .1), tilt[i][2] * .35 * q * Math.min(1, y + .25)); });
	return g;
}

/**
 * Water at y = 0 over the photographed water (or floor). The photo is what you see in it, bent by the waves; objects in the scene are mirrored in it.
 * waves: GLSL that adds to `h` from `p` (vec2, metres) and `t`; tint/deep colour the body; room: also mirror the photographed room (for water that is not in the photo).
 */
export function water(P, M, { radius = 14, waves = '', uniforms = {}, tint = [1, 1, 1], body = [0, 0, 0], thick = 0, calm = .012, room = false, bend = 1.6, glint = null, cut = 'false', seg = 260, foam = '0.', choppy = 1, far = 0 } = {}) {
	const m = new THREE.ShaderMaterial({ uniforms: { ...P.uniforms, mir: M.tex, view: M.view, lev: M.level, uTime: U.time, tint_: { value: V(...tint) }, body: { value: V(...body) }, thick: thick.value !== undefined ? thick : { value: thick }, glintDir: { value: V(...(glint?.dir ?? [0, 1, 0])).normalize() }, glintCol: { value: V(...(glint?.E ?? [0, 0, 0])) }, ...uniforms },
		vertexShader: `${NOISE} uniform float uTime, lev, thick; ${Object.entries(uniforms).map(([k, v]) => `uniform ${v.type ?? 'float'} ${k};`).join('')} varying vec3 w; float H_(vec2 p, float t){ float h = 0.; ${waves} return h; }
			void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; w.y += H_(w.xz, uTime); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
		fragmentShader: NOISE + P.PICTURE + `uniform sampler2D mir; uniform mat4 view; uniform float uTime, thick, lev; uniform vec3 tint_, body, glintDir, glintCol; ${Object.entries(uniforms).map(([k, v]) => `uniform ${v.type ?? 'float'} ${k};`).join('')} varying vec3 w;
			float H_(vec2 p, float t){ float h = 0.; ${waves} return h; }
			float small(vec2 p, float t){ return (kf(vec3(p * 1.3, t * .35)) * 1.4 + kf(vec3(p * 3.7 + 4., t * .6)) * .5 + kn(vec3(p * 11., t * 1.1)) * .1) * ${calm.toFixed(4)} * ${choppy.toFixed(2)}; }
			float A(vec2 p){ return H_(p, uTime) + small(p, uTime); }
			void main(){ if (${cut}) discard; vec3 E = cameraPosition, d = normalize(w - E); float z = distance(w, E), e = clamp(z * .004, .006, .08); vec2 p = w.xz; float a0 = A(p); vec2 g = vec2(A(p + vec2(e, 0.)) - a0, A(p + vec2(0., e)) - a0) / e / (1. + z * ${far.toFixed(3)}); vec3 n = normalize(vec3(-g.x, 1., -g.y));
				if (dot(n, -d) < .02) n = normalize(n - d * (.02 - dot(n, -d)));
				float f = .02 + .98 * pow(1. - clamp(dot(n, -d), 0., 1.), 5.); vec3 r = reflect(d, n); r.y = abs(r.y);
				vec2 off = g * ${bend.toFixed(2)}; vec3 under = seen(E, normalize(vec3(p.x - off.x, 0., p.y - off.y) - E)) * tint_; float len = thick / max(-refract(d, n, .75).y, .2); under = mix(under * exp(-len * (vec3(1.) - body) * 1.2), body * gain * .25, 1. - exp(-len * .55));
				vec4 q = view * vec4(p.x + n.x * .55 * min(z, 6.) * .3, lev, p.y + n.z * .55 * min(z, 6.) * .3, 1.); vec4 o = texture2D(mir, clamp(q.xy / q.w * .5 + .5, .001, .999));
				vec3 c; ${room ? 'c = mix(under, o.rgb, clamp(f * 1.15 + .05, 0., 1.));' : 'vec3 dr = d; dr.y = abs(dr.y); vec3 ch = (look(r) - look(dr)) * f; c = max(under + ch, under * .35); float ff = clamp(f * 1.6 + .12, 0., 1.); c = c * (1. - o.a * ff) + o.rgb * ff;'}
				vec3 hv = normalize(glintDir - d); c += glintCol * pow(max(dot(n, hv), 0.), 900.) * 9.;
				float fo = clamp(${foam}, 0., 1.); c = mix(c, vec3(.72, .78, .78) * gain * 2.2 * (.32 + .72 * smoothstep(.25, .75, kf(vec3(p * 7., w.y * 9. - uTime * 1.4)))) * (.75 + .25 * n.y), fo * .92);
				gl_FragColor = vec4(c, 1.); }` });
	const o = new THREE.Mesh(new THREE.CircleGeometry(radius, 8), m); o.geometry = new THREE.PlaneGeometry(radius * 2, radius * 2, seg, seg).rotateX(-Math.PI / 2); o.renderOrder = -5; o.frustumCulled = false; M.hide.push(o); P.group.add(o); return o;
}

const bead = new THREE.SphereGeometry(1, 9, 7);
/** Thrown water: beads on real arcs. each: { at, t0, power, count, spread, up }. */
export function splash(parent, list, { color = 0xdff3f2, size = .03, g = 9.8, seed = 9, drag = .5, look } = {}) {
	const r = rng(seed), d = []; for (const s of list) for (let i = 0; i < (s.count ?? 400); i++) { const a = r() * 6.283, q = r(), rim = (s.rim ?? .6) * (.75 + .4 * r()), out = (s.out ?? 2) * (.35 + r() * .9), up = (s.up ?? 6) * (.25 + Math.pow(r(), 1.4) * .95); d.push({ t0: s.t0 + r() * (s.spread ?? .16), p: V(s.at[0] + Math.cos(a) * rim, .02, s.at[2] + Math.sin(a) * rim), v: V(Math.cos(a) * out, up, Math.sin(a) * out), s: size * (.3 + Math.pow(q, 7) * 1.9) * (s.big ?? 1) }); }
	const m = look ?? new THREE.MeshPhysicalMaterial({ color, roughness: .02, transparent: true, opacity: .34, premultipliedAlpha: false, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.6 }), o = new THREE.InstancedMesh(bead, m, d.length), D = new THREE.Object3D(), up = V(0, 1, 0), v = V(); o.frustumCulled = false; o.castShadow = false; parent.add(o);
	o.set = t => { d.forEach((x, i) => { const u = t - x.t0; if (u < 0) { D.scale.setScalar(0); D.position.set(0, -50, 0); } else { const k = (1 - Math.exp(-drag * u)) / drag; D.position.set(x.p.x + x.v.x * k, x.p.y + (x.v.y + g / drag) * k - g / drag * u, x.p.z + x.v.z * k); if (D.position.y < -.05) { D.scale.setScalar(0); D.position.y = -50; } else { v.set(x.v.x, x.v.y - g * u, x.v.z); const sp = v.length(); D.quaternion.setFromUnitVectors(up, v.divideScalar(sp || 1)); D.scale.set(x.s, x.s * (1 + Math.min(sp * .16, 1.4)), x.s); } } D.updateMatrix(); o.setMatrixAt(i, D.matrix); }); o.instanceMatrix.needsUpdate = true; };
	return o;
}
/** White water: the soft part of a splash. */
export function spray(parent, list, { color = 0xeaf6f6, n = 90, seed = 4 } = {}) {
	const r = rng(seed), d = list.flatMap(s => Array.from({ length: s.puffs ?? n }, () => { const a = r() * 6.283; return { s, a, q: r(), w: r(), z: r(), t0: s.t0 + r() * .14 }; }));
	const o = puffs(d.length, (i, t) => { const x = d[i], u = t - x.t0; if (u < 0 || u > 1.7) return null; const s = x.s, k = 1 - Math.exp(-2.2 * u), up = (s.up ?? 6) * .62 * (.2 + x.q); return { at: V(s.at[0] + Math.cos(x.a) * ((s.rim ?? .6) + (s.out ?? 2) * .5 * k * x.w), Math.max(.02, up * k / 1.4 - 3.1 * u * u * (.6 + x.z * .5)), s.at[2] + Math.sin(x.a) * ((s.rim ?? .6) + (s.out ?? 2) * .5 * k * x.w)), size: (s.big ?? 1) * (.1 + .34 * k * (.4 + x.z)), alpha: (s.soft ?? .3) * smooth(0, .08, u) * (1 - smooth(.35, 1.3, u)) }; }, { color, softness: 1.7, detail: 4.5 }); parent.add(o); return o;
}

/** The same object as a wire drawing above the height y (world); the finished surface stays below. set(y, on). */
export function wire(root, color = 0xffffff) {
	const lines = new THREE.Group(), cut = new THREE.Plane(V(0, 1, 0), 0), keep = new THREE.Plane(V(0, -1, 0), 0), lm = new THREE.LineBasicMaterial({ color, transparent: true, opacity: .55, clippingPlanes: [cut] }); root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), own = [];
	root.traverse(o => { if (!o.isMesh) return; const l = new THREE.LineSegments(new THREE.WireframeGeometry(o.geometry), lm); l.matrixAutoUpdate = false; l.matrix.multiplyMatrices(inv, o.matrixWorld); lines.add(l); o.material = o.material.clone(); own.push(o.material); }); root.add(lines);
	return { lines, set(y, on = true) { lines.visible = on; cut.constant = -y; keep.constant = y; for (const m of own) m.clippingPlanes = on ? [keep] : null; } };
}
export const orange = (o = {}) => new THREE.MeshPhysicalMaterial({ color: 0xff5210, roughness: .32, clearcoat: 1, clearcoatRoughness: .08, ...o });

/** A polished floor: the scene's objects appear in the photographed floor, blurred. Mirror with clear 0 and the dome hidden. */
export function gloss(P, M, { power = .35, blur = .02, radius = 30, y = 0 } = {}) {
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { mir: M.tex, view: M.view, r: U.rand, power: { value: power }, blur: { value: blur }, y: { value: y } },
		vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
		fragmentShader: NOISE + `uniform sampler2D mir; uniform mat4 view; uniform vec4 r; uniform float power, blur, y; varying vec3 w; void main(){ vec3 d = normalize(cameraPosition - w); vec4 q = view * vec4(w.x, y, w.z, 1.); vec2 uv = q.xy / q.w * .5 + .5; float k = blur * (.6 + .8 * kn(w * 6.)); uv += (r.xy - .5) * vec2(.8, 2.2) * k + (vec2(kn(w * 14.), kn(w * 14. + 9.)) - .5) * k * .4;
			vec4 o = texture2D(mir, uv); float f = .04 + .96 * pow(1. - clamp(d.y, 0., 1.), 5.); gl_FragColor = vec4(o.rgb / max(o.a, .001), o.a * clamp(f * 2.2 + .12, 0., 1.) * power * step(uv.x, 1.) * step(0., uv.x)); }` });
	const o = new THREE.Mesh(new THREE.CircleGeometry(radius, 48).rotateX(-Math.PI / 2), m); o.position.y = y + .001; o.renderOrder = -4; M.hide.push(o); P.group.add(o); return o;
}

/** Cut a mesh into level slabs with solid cut faces. heights: rising list in the mesh's own space. Returns [{ skin, cap, y0, y1 }] geometries. */
export function slabs(geo, heights) {
	const g = geo.index ? geo.toNonIndexed() : geo, names = ['position', 'normal', 'uv'].filter(n => g.attributes[n]), A = names.map(n => g.attributes[n]), total = g.attributes.position.count, out = [];
	const vert = i => A.map(a => Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k))), lerp = (a, b, t) => a.map((x, n) => x.map((v, k) => v + (b[n][k] - v) * t)), key = p => p.map(v => Math.round(v * 2e4)).join();
	const clip = (poly, y, sign, cuts) => { const r = [], on = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[0][1] - y) * sign, db = (b[0][1] - y) * sign; if (da >= 0) r.push(a); if (da >= 0 !== db >= 0) { const c = lerp(a, b, da / (da - db)); r.push(c); on.push(c[0]); } } if (cuts && on.length === 2) cuts.push(on); return r; };
	const tris = []; for (let i = 0; i < total; i += 3) tris.push([vert(i), vert(i + 1), vert(i + 2)]);
	const cap = (cuts, y, up) => {      // join the loose cuts into rings, then fill them
		const next = new Map(); for (const [a, b] of cuts) { const ka = key([a[0], a[2]]), kb = key([b[0], b[2]]); if (ka === kb) continue; for (const [k, o, p] of [[ka, kb, a], [kb, ka, b]]) { if (!next.has(k)) next.set(k, { p, to: [] }); next.get(k).to.push(o); } }
		const rings = [], used = new Set(); for (const k0 of next.keys()) { if (used.has(k0)) continue; const ring = []; let k = k0; while (k && !used.has(k)) { used.add(k); ring.push(next.get(k).p); k = next.get(k).to.find(o => !used.has(o)); } if (ring.length > 8) rings.push(ring); }
		if (!rings.length) return null; const pts = rings.map(r => r.map(p => new THREE.Vector2(p[0], p[2]))), area = pts.map(p => Math.abs(THREE.ShapeUtils.area(p))), big = area.indexOf(Math.max(...area)), P = [], N = [];
		pts.forEach((p, i) => { if (area[i] < area[big] * .02) return; for (const f of THREE.ShapeUtils.triangulateShape(THREE.ShapeUtils.isClockWise(p) ? p.slice().reverse() : p, [])) { const q = THREE.ShapeUtils.isClockWise(p) ? p.slice().reverse() : p; for (const j of f) { P.push(q[j].x, y, q[j].y); N.push(0, up, 0); } } });
		const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); c.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return c; };
	for (let s = 0; s < heights.length - 1; s++) { const [y0, y1] = [heights[s], heights[s + 1]], low = [], high = [], D = names.map(() => []);
		for (const t of tris) { const a = Math.min(t[0][0][1], t[1][0][1], t[2][0][1]), b = Math.max(t[0][0][1], t[1][0][1], t[2][0][1]); if (b < y0 || a > y1) continue; let p = t; if (a < y0) p = clip(p, y0, 1, low); if (b > y1) p = clip(p, y1, -1, high); for (let i = 1; i < p.length - 1; i++) for (const v of [p[0], p[i], p[i + 1]]) v.forEach((x, n) => D[n].push(...x)); }
		const skin = new THREE.BufferGeometry(); names.forEach((n, i) => skin.setAttribute(n, new THREE.Float32BufferAttribute(D[i], A[i].itemSize))); out.push({ skin, low: s ? cap(low, y0, -1) : null, high: s < heights.length - 2 ? cap(high, y1, 1) : null, y0, y1 }); }
	return out;
}
/** A scanned material with the extras of a physical one. */
export const phys = (src, o = {}) => { const m = new THREE.MeshPhysicalMaterial(); (src.isMeshPhysicalMaterial ? m.copy(src) : THREE.MeshStandardMaterial.prototype.copy.call(m, src)); m.defines = { STANDARD: '', PHYSICAL: '' }; Object.assign(m, { shadowSide: THREE.DoubleSide, ...o }); return m; };

/** Draws a crowded instanced mesh's depth first, so that hidden surfaces are never shaded. */
export function early(m) {
	const s = m.material, d = new THREE.MeshBasicMaterial({ colorWrite: false, side: s.side, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, ...(s.alphaTest ? { map: s.map, alphaTest: s.alphaTest } : {}) });
	const o = new THREE.InstancedMesh(m.geometry, d, m.count); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; o.renderOrder = m.renderOrder - 9; m.parent.add(o); return o;
}
