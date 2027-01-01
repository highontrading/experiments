// A small boat in a storm at night. Something huge passes underneath, and then a whale leaps over it.
import * as THREE from 'three';
import { V, rng, keys, rain, drift, shake, smooth, clamp, mix, U, NOISE } from 'vibe3d';
import { makeWhale, makeBoat, hullAt, BL, L } from './whale-model.js';

/* The lantern boat. A fishing boat climbs a storm wave; lightning shows what is under it; then it leaps. */

const CUT1 = 58 / 24, CUT2 = 101 / 24, END = 9;                 // the overhead shot; the leap
const MOON = V(.0, .275, -1).normalize(), WIND = V(2.5, 0, 9);

/* ---------- the sea: summed Gerstner waves, the same sum here and on the graphics side ---------- */
const WAVES = [[74, 4.9, 4, .8], [46, 1.75, 27, .7], [30, 1.15, -34, .7], [18.5, .66, 14, .7], [12.3, .40, -52, .6], [8.1, .26, 43, .6], [5.4, .165, -17, .55], [3.7, .1, 66, .5]].map(([len, a, deg, q], i) => {
	const k = 2 * Math.PI / len, r = deg * Math.PI / 180; return { k, a, q, x: Math.sin(r), z: Math.cos(r), w: Math.sqrt(9.81 * k), p: [0, 1.3, 4.1, 2.2, 5.6, .7, 3.3, 1.9][i] }; });
const ring = [new THREE.Vector4(), new THREE.Vector4()], RW = 4.2;      // round waves thrown up by the whale: x, z, radius, height
const extra = (x, z) => { let h = 0; for (const r of ring) if (r.w) { const d = (Math.hypot(x - r.x, z - r.y) - r.z) / RW; h += r.w * Math.exp(-d * d); } return h; };
export const swell = { value: 1 };                                      // size of the two longest waves, set per shot
function lift(px, pz, t, out) { let x = 0, y = 0, z = 0; for (const w0 of WAVES) { const w = w0.k < .15 ? { ...w0, a: w0.a * swell.value } : w0, f = w.k * (w.x * px + w.z * pz) - w.w * t + w.p, c = Math.cos(f); y += w.a * Math.sin(f); x += w.q * w.a * w.x * c; z += w.q * w.a * w.z * c; } out.set(px + x, y, pz + z); return out; }
const tmp = V();
/** Height of the sea over a place in the world. */
export function sea(x, z, t, ex = true) { let a = x, b = z; for (let i = 0; i < 5; i++) { lift(a, b, t, tmp); a += x - tmp.x; b += z - tmp.z; } return lift(a, b, t, tmp).y + (ex ? extra(x, z) : 0); }
const G = n => n.toFixed(5);
const SEA = `
uniform float wt, swell; uniform vec4 ring[2];
vec3 wave(vec2 p){ vec3 o = vec3(0.); float f, c; ${WAVES.map(w => `f = ${G(w.k)} * dot(vec2(${G(w.x)}, ${G(w.z)}), p) - ${G(w.w)} * wt + ${G(w.p)}; c = cos(f) * ${G(w.q * w.a)}; o += vec3(${G(w.x)} * c, ${G(w.a)} * sin(f), ${G(w.z)} * c)${w.k < .15 ? ' * swell' : ''};`).join('\n')} return o; }
float extra(vec2 p){ float h = 0.; for (int i = 0; i < 2; i++) { float d = (length(p - ring[i].xy) - ring[i].z) / ${G(RW)}; h += ring[i].w * exp(-d * d); } return h; }
`;
const SLOPES = `{ float f, s, c; ${WAVES.map(w => `f = ${G(w.k)} * dot(vec2(${G(w.x)}, ${G(w.z)}), p0) - ${G(w.w)} * wt + ${G(w.p)}; s = sin(f) * ${G(w.q * w.a * w.k)}${w.k < .15 ? ' * swell' : ''}; c = cos(f) * ${G(w.a * w.k)}${w.k < .15 ? ' * swell' : ''}; dx -= vec3(${G(w.x * w.x)}, 0., ${G(w.x * w.z)}) * s; dz -= vec3(${G(w.x * w.z)}, 0., ${G(w.z * w.z)}) * s; dx.y += ${G(w.x)} * c; dz.y += ${G(w.z)} * c;`).join('\n')} }`;

/* ---------- lightning ---------- */
const FLASH = [[.33, .8], [CUT1 + .5, 1.15], [CUT1 + .98, .5], [CUT2 + 2.0, .55], [CUT2 + 3.98, .35]];
const flash = t => FLASH.reduce((s, [a, p]) => { const u = t - a; if (u < 0 || u > 1.2) return s; return s + p * Math.min(1, u / .03) * (Math.exp(-u * 5) * (.55 + .45 * Math.cos(u * 62) ** 2) + .5 * Math.exp(-(((u - .24) / .07) ** 2))); }, 0);

export default async film => {
	const scene = new THREE.Scene(), gl = film.renderer; scene.fog = new THREE.FogExp2(0x16242f, .0052);
	const uFlash = { value: 0 }, wt = { value: 0 }, lamp = { value: V() }, uRing = { value: ring }, texel = (frag, w, h, uniforms = {}, wrap = THREE.RepeatWrapping) => {
		const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy: 8 });
		const m = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: NOISE + 'varying vec2 v;\n' + frag });
		gl.setRenderTarget(rt); gl.render(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), new THREE.Camera()); gl.setRenderTarget(null); return rt.texture; };

	/* ---- a tile of small waves (slope x, slope z, height) with lace of foam in alpha ---- */
	const R = rng(4), small = []; while (small.length < 56) { const n = 2 + 46 * R() ** 1.7, a = (R() + R() + R() - 1.5) * 2.1, x = Math.round(n * Math.sin(a)), z = Math.round(n * Math.cos(a)), m = Math.hypot(x, z); if (m > 1) small.push(new THREE.Vector4(x, z, .55 * m ** -1.12, R() * 6.283)); }
	const tile = texel(`uniform vec4 s[56];
		vec2 h2(vec2 p, float n){ p = mod(p, n); return vec2(kh(vec3(p, 1.)), kh(vec3(p, 2.))); }
		float lace(vec2 u, float n){ vec2 p = u * n, i = floor(p), f = p - i; float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + h2(i + g, n) - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return smoothstep(.34, .0, b - a); }
		void main(){ vec3 o = vec3(0.); vec2 warp = vec2(0.); for (int i = 0; i < 56; i++) { float f = 6.28318 * dot(s[i].xy, v) + s[i].w, e = exp(sin(f) - 1.); o += vec3(s[i].xy * cos(f) * e * .16, e) * s[i].z; if (i < 20) warp += s[i].yx * cos(f) * s[i].z * .0045; }
			float l = lace(v + warp, 9.) * .5 + lace(v + warp * 1.6 + .37, 21.) * .33 + lace(v + warp * 2. + .11, 47.) * .22; gl_FragColor = vec4(o, l); }`, 1024, 1024, { s: { value: small } });
	const cloudTile = texel('float n3(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 q = vec4(mod(i, n), mod(i + 1., n)); return mix(mix(kh(vec3(q.xy, n)), kh(vec3(q.zy, n)), f.x), mix(kh(vec3(q.xw, n)), kh(vec3(q.zw, n)), f.x), f.y); } float fb(vec2 u){ float a = 0., w = .5, n = 5.; for (int i = 0; i < 6; i++) { a += w * n3(u * n, n); w *= .55; n *= 2.; } return a / 1.05; } void main(){ gl_FragColor = vec4(fb(v), fb(v + vec2(.02, .03)), fb(v + .5), 1.); }', 512, 512);

	/* ---- the sky, painted once: storm cloud torn open round the moon; alpha = how much a flash lights it ---- */
	const skyTex = texel(`uniform vec3 moon; float dens(vec3 d){ vec2 q = d.xz / (d.y + .2) * 1.5; vec3 p = vec3(q, 2.); float w = kf(p * .8); return kf(p * 1.25 + w * 1.7) * .7 + kf(p * 3.4 + w * 2.5) * .3; }
		void main(){ float ph = (v.x - .5) * 6.28318, th = (v.y - .5) * 3.14159; vec3 d = vec3(cos(ph) * cos(th), sin(th), sin(ph) * cos(th)); float low = d.y; d.y = abs(d.y); d = normalize(d);
			float ang = acos(clamp(dot(d, moon), -1., 1.)), open = exp(-pow(ang / .3, 2.)); float n = dens(d), n2 = dens(normalize(d + (moon - d) * .07)); float a = smoothstep(.36, .62, n + .13 - open * .22);
			vec3 clear_ = mix(vec3(.022, .05, .075), vec3(.008, .018, .036), smoothstep(0., .8, d.y)); float glow = exp(-ang * 5.5), lit = clamp((n - n2) * 5. + .45, 0., 1.6);
			vec3 c = clear_ + vec3(.62, .82, 1.) * (.26 * glow + .4 * exp(-ang * 17.)); vec3 cloud = vec3(.012, .02, .03) + vec3(.030, .046, .062) * lit + vec3(.68, .86, 1.) * lit * (.6 * exp(-ang * 7.5) + .035 * exp(-ang * 2.2));
			c = mix(c, cloud, a * .94); c = mix(c, vec3(.022, .042, .056) + vec3(.2, .28, .33) * exp(-abs(ang - .27) * 6.) * .4, exp(-d.y * 11.) * .8); if (low < 0.) c *= .45;
			gl_FragColor = vec4(c, .15 + .85 * a * (.4 + lit)); }`, 2048, 1024, { moon: { value: MOON } }, THREE.ClampToEdgeWrapping);
	{ const e = new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false }); void e; skyTex.mapping = THREE.EquirectangularReflectionMapping; const env = new THREE.PMREMGenerator(gl).fromEquirectangular(skyTex).texture; skyTex.mapping = THREE.UVMapping; scene.environment = env; scene.environmentIntensity = 1.6; }
	const common = { skyTex: { value: skyTex }, tile: { value: tile }, cloudTile: { value: cloudTile }, moon: { value: MOON }, uFlash, wt, swell, uTime: U.time, uRand: U.rand, lamp, ring: uRing, boltDir: { value: V(-.45, .35, -1).normalize() } };
	const AIR = `uniform sampler2D skyTex, tile, cloudTile; uniform vec3 moon, lamp, boltDir; uniform float uFlash, uTime; uniform vec4 uRand;
		vec3 skyAt(vec3 d, float lod){ vec2 u = vec2(atan(d.z, d.x) / 6.28318 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159 + .5); vec4 s = textureLod(skyTex, u, lod); float b = max(dot(d, boltDir), 0.); return s.rgb + vec3(.62, .74, 1.) * s.a * uFlash * (.07 + .42 * pow(b, 3.) + 1.1 * pow(b, 24.)); }\n`;
	const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: common,
		vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
		fragmentShader: AIR + NOISE + `varying vec3 d; void main(){ vec3 n = normalize(d), c = skyAt(n, 0.); float ang = acos(clamp(dot(n, moon), -1., 1.)), r = .078, m = smoothstep(r, r - .0016, ang);
			if (m > 0.) { vec3 rt = normalize(cross(vec3(0., 1., 0.), moon)), up = cross(moon, rt); vec2 q = vec2(dot(n, rt), dot(n, up)) / r; float z = sqrt(max(0., 1. - dot(q, q))); vec3 s = vec3(q, z); float maria = smoothstep(.42, .62, kf(s * 1.6 + 5.)), cr = kf(s * 7. + 2.);
				vec3 disc = vec3(1.02, 1., .93) * (.72 + .28 * z) * mix(1., .52, maria) * (.8 + .4 * cr); float veil = smoothstep(.45, .75, texture2D(cloudTile, q * .16 + vec2(.13 + uTime * .004, .4)).r + q.y * -.12) * .55; c = mix(c, disc * (1. - veil) + c * veil, m); }
			gl_FragColor = vec4(c, 1.); }` })); dome.frustumCulled = false; dome.renderOrder = 3; scene.add(dome);

	/* ---- the cast ---- */
	const uUnder = { value: 0 }, uWet = { value: 1 }, whale = makeWhale({ uniforms: { uWet, uUnder, uSea: { value: 0 }, uFlash } }), boat = makeBoat(); scene.add(whale.group, boat.group);
	const moonLight = new THREE.DirectionalLight(0xa8cdf0, 5.5), bolt = new THREE.DirectionalLight(0xc4d8ff, 0), fill = new THREE.DirectionalLight(0x9fb6c6, .8); bolt.castShadow = false; scene.add(moonLight, moonLight.target, bolt, bolt.target, fill, fill.target);
	const hemi = new THREE.HemisphereLight(0x5c86a0, 0x12323a, .5); scene.add(hemi);

	/* ---- the surface ---- */
	const under = new THREE.WebGLRenderTarget(film.width >> 1, film.height >> 1, { type: THREE.HalfFloatType });
	const N = 460, grid = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), spread = u => Math.sign(u) * (46 * Math.abs(u) + 1000 * Math.abs(u) ** 5);
	{ const p = grid.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, spread(p.getX(i)), 0, spread(p.getZ(i))); }
	const toBoat = { value: new THREE.Matrix4() }, home = { value: new THREE.Vector2() }, spots = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)) }, cap = { value: Array.from({ length: 3 }, () => new THREE.Vector4(0, -999, 0, 1)) }, capB = { value: Array.from({ length: 3 }, () => V(0, -998, 0)) };
	const water = new THREE.Mesh(grid, new THREE.ShaderMaterial({ uniforms: { ...common, under: { value: under.texture }, showUnder: { value: 0 }, toBoat, home, spots, cap, capB, res: { value: new THREE.Vector2(film.width, film.height) }, calm: { value: 1 } },
		vertexShader: SEA + `uniform vec2 home; varying vec3 w; varying vec2 p0; void main(){ p0 = position.xz + home; vec3 o = wave(p0); w = vec3(p0.x, 0., p0.y) + o; w.y += extra(w.xz); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
		fragmentShader: SEA + AIR + `uniform mat4 toBoat; uniform sampler2D under; uniform float showUnder; uniform vec4 spots[6], cap[3]; uniform vec3 capB[3]; uniform vec2 res; varying vec3 w; varying vec2 p0;
			float block(vec3 o, vec3 d){ float s = 0.; for (int i = 0; i < 3; i++) { vec3 a = cap[i].xyz, u = capB[i] - a, r = o - a; float b = dot(u, d), c = dot(u, u), e = dot(u, r), f = dot(d, r), den = max(c - b * b, 1e-3); float k = clamp((e - b * f) / den, 0., 1.), tt = max(0., b * k - f); s = max(s, smoothstep(1.25, .7, length(o + d * tt - a - u * k) / cap[i].w)); } return s; }
			void main(){
				vec3 lb = (toBoat * vec4(w, 1.)).xyz; float bu = clamp(.5 - lb.z / ${G(BL)}, 0., 1.), hw = mix(.72, 1., smoothstep(0., .4, bu)) * pow(max(0., 1. - pow(max(0., bu - .45) / .55, 2.3)), .8);
				if (abs(lb.z) < ${G(BL / 2)} && abs(lb.x) < hw * .9 && lb.y > -.36 && lb.y < 1.6) discard;
				vec3 dx = vec3(1., 0., 0.), dz = vec3(0., 0., 1.); ${SLOPES}
				float J = dx.x * dz.z - dx.z * dz.x; vec3 n = normalize(cross(dz, dx)); float dist = length(cameraPosition - w); vec3 e = (cameraPosition - w) / dist;
				float ex = extra(w.xz), eps = .15; n = normalize(n - vec3(extra(w.xz + vec2(eps, 0.)) - ex, 0., extra(w.xz + vec2(0., eps)) - ex) / eps * n.y);
				vec4 a = texture2D(tile, p0 / 17. + wt * vec2(.012, .03)), b = texture2D(tile, p0.yx / 5.3 + wt * vec2(.05, -.03)), c = texture2D(tile, p0 / 1.7 + wt * vec2(-.05, .11)), far = texture2D(tile, p0 / 61. + wt * vec2(.004, .012));
				vec2 sl = a.xy * .5 + b.yx * .42 + c.xy * .3 + far.xy * .35; vec3 nn = normalize(n - vec3(sl.x, 0., sl.y) * .95);
				float h = w.y, crest = smoothstep(1.6, 1.6 + 6. * max(swell, .62), h), fold = smoothstep(.52, -.05, J);
				// foam: breaking crests, lace left behind on the slopes, wind streaks, and the places the story churns up
				float lace = a.w * .5 + b.w * .35 + c.w * .3, cover = (showUnder > 1. ? -.10 : 0.) + fold * .95 + .34 * smoothstep(.75, .3, J) * crest + (.06 + .1 * swell) * smoothstep(.45, .75, far.w + far.z * .0) + .13 * smoothstep(-1., 5., h);
				for (int i = 0; i < 6; i++) { float d = length(w.xz - spots[i].xy) / spots[i].z; cover += spots[i].w * smoothstep(1., .25, d + (b.w - .4) * .35); }
				vec2 hull = vec2(abs(lb.x) - hw, abs(lb.z) - ${G(BL / 2)}); float hd = max(hull.x, hull.y); cover += .6 * smoothstep(.75, .0, hd + (b.w - .5) * .5) * step(-2., lb.y);
				cover += (texture2D(cloudTile, p0 / 23.).r - .5) * .75; float foam = smoothstep(1.02 - cover, 1.38 - cover, lace + .42); foam *= .55 + .45 * smoothstep(.1, .6, c.w + fold);
				nn = normalize(mix(nn, n + vec3(c.x, 0., c.y) * .5, foam * .6));
				vec3 r = reflect(-e, nn); r.y = abs(r.y) + .015; r = normalize(r); float far_ = smoothstep(10., 260., dist), f = .02 + .98 * pow(1. - max(dot(e, nn), 0.), 5.); f = mix(f, f * .62, far_);
				float shade = 1. - block(w, r) * .94; vec3 refl = skyAt(r, mix(2.2, 4.6, far_)) * shade;
				// moon and lantern on the ripples
				float mr = max(dot(r, moon), 0.); refl += vec3(1., .97, .88) * shade * (9. * pow(mr, mix(900., 160., far_)) + .5 * pow(mr, 60.));
				vec3 tl = lamp - w; float ld = length(tl); tl /= ld; float lr = max(dot(reflect(-e, nn), tl), 0.); vec3 warm = vec3(1., .47, .13);
				refl += warm * (140. * pow(lr, 420.) + 9. * pow(lr, 40.)) / (1. + ld * ld * .06);
				// light in the water itself: dark deep, green where the top of a wave is thin and the moon stands behind it
				vec3 mh = normalize(vec3(moon.x, 0., moon.z)); float back = pow(max(dot(-e, normalize(moon + vec3(0., .1, 0.))), 0.), 3.), face = clamp(dot(n, -mh) * 1.6 + .25, 0., 1.);
				float thin = pow(crest, 1.6) + .5 * fold; vec3 deep = vec3(.0035, .017, .024) + vec3(.006, .03, .036) * max(n.y, 0.) * .6;
				vec3 inner = vec3(.022, .23, .215) * thin * smoothstep(.0, .5, crest) * (.12 + 1.15 * back * face) * (.72 + .5 * a.z) + vec3(.02, .13, .14) * uFlash * (.25 + 2.2 * thin + .4 * crest);
				inner += warm * vec3(.6, .55, .5) * 1.5 / (1. + ld * ld * .45) * (.3 + .7 * max(dot(nn, tl), 0.));
				vec3 col = deep + inner;
				if (showUnder > 0.) { vec4 z = texture2D(under, gl_FragCoord.xy / res + nn.xz * vec2(.020, -.012)); col = (deep + vec3(.012, .17, .19) * uFlash * step(1.5, showUnder)) * (1. - z.a * .93) + z.rgb * min(showUnder, 1.) + inner * (1. - z.a * .6); }
				vec3 foamLight = vec3(.055, .085, .105) + vec3(.40, .52, .60) * pow(max(dot(nn, normalize(moon + vec3(0., .35, 0.))), 0.), 1.3) * .75 + vec3(.6, .72, 1.) * uFlash * .55 + warm * 5. / (1. + ld * ld * .32) * (.25 + .75 * max(dot(nn, tl), 0.)) + vec3(.1, .3, .3) * back * crest;
				col = mix(col * (1. - f) + refl * f, foamLight * (.65 + .5 * lace), clamp(foam, 0., 1.) * .93);
				float air = 1. - exp(-pow(dist * .0058, 1.35)); col = mix(col, skyAt(normalize(vec3(-e.x, .035, -e.z)), 4.5), air); gl_FragColor = vec4(col, 1.); }` })); water.frustumCulled = false; water.renderOrder = 1; scene.add(water);
	const WU = water.material.uniforms;

	/* ---------- thrown water: every drop is thrown once, ahead of time, and then only falls ---------- */
	function thrown(list, { mist = false, g = 7.6, drag = mist ? 1.3 : .22, power = 1 } = {}) {
		const n = list.length, q = new THREE.InstancedBufferGeometry(); q.index = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
		const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4); list.forEach((o, i) => { A.set([o.p.x, o.p.y, o.p.z, o.t], i * 4); B.set([o.v.x, o.v.y, o.v.z, o.life], i * 4); C.set([o.size, o.alpha ?? 1, (i * .618034) % 1, o.grow ?? 1], i * 4); });
		q.setAttribute('pa', new THREE.InstancedBufferAttribute(A, 4)); q.setAttribute('pb', new THREE.InstancedBufferAttribute(B, 4)); q.setAttribute('pc', new THREE.InstancedBufferAttribute(C, 4)); q.instanceCount = n;
		const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...common, wind: { value: WIND.clone().multiplyScalar(mist ? .5 : .2) }, g: { value: mist ? g * .33 : g }, drag: { value: drag }, power: { value: power } },
			vertexShader: `attribute vec4 pa, pb, pc; uniform float uTime, g, drag; uniform vec3 wind; varying vec2 q; varying vec4 k; varying vec3 w;
				void main(){ float a = uTime - pa.w; q = position.xy; if (a < 0. || a > pb.w) { gl_Position = vec4(2., 2., 2., 1.); return; }
					float s = (1. - exp(-drag * a)) / drag; w = pa.xyz + (pb.xyz - wind) * s + wind * a; w.y -= .5 * g * a * a; vec3 vel = (pb.xyz - wind) * exp(-drag * a) + wind; vel.y -= g * a; float u = a / pb.w;
					vec4 e = viewMatrix * vec4(w, 1.); k = vec4(pc.y, u, pc.z, 0.);
					${mist ? 'float z = pc.x * (.45 + pc.w * sqrt(u)); float r = pc.z * 6.28 + (pc.z - .5) * a * .7; e.xy += mat2(cos(r), sin(r), -sin(r), cos(r)) * position.xy * z; q = position.xy; k.w = r; k.x *= smoothstep(0., .06, u) * pow(1. - u, 1.4) * smoothstep(1., 5., -e.z);'
					: 'vec2 d = (viewMatrix * vec4(vel, 0.)).xy; float sp = length(d); d = sp > .01 ? d / sp : vec2(0., 1.); float z = pc.x * (1. - .5 * u); z = max(z, -e.z * .00045); e.xy += d * position.y * (z + sp * .011) + vec2(-d.y, d.x) * position.x * z; k.x *= min(1., pc.x / z) * smoothstep(1., .75, u) * smoothstep(.5, 1.6, -e.z);'}
					gl_Position = projectionMatrix * e; }`,
			fragmentShader: AIR + `varying vec2 q; varying vec4 k; varying vec3 w; uniform float power; void main(){ float r = length(q); if (r > 1.) discard; vec3 e = normalize(w - cameraPosition); float b = max(dot(e, moon), 0.), ld = length(lamp - w); float a, lit = 1.;
				${mist ? `vec2 u = q * .17 + vec2(k.z * 7.3, k.z * 3.1); vec3 n = texture2D(cloudTile, u + vec2(0., k.y * .04)).rgb; float d = n.r + (n.b - .5) * .5; a = smoothstep(.95, .15, r + (d - .5) * 1.9); a *= a; mat2 R = mat2(cos(k.w), sin(k.w), -sin(k.w), cos(k.w)); vec2 up = R * q; lit = max(.62, .8 + .34 * up.y + (n.r - n.g) * 3.);` : 'a = smoothstep(1., .35, r);'}
				vec3 c = vec3(.085, .125, .15) + vec3(.62, .78, .88) * (.30 * pow(b, 3.) + .5 * pow(b, 26.)) + vec3(.62, .75, 1.) * uFlash * .8 + vec3(1., .5, .16) * ${mist ? '.9' : '2.2'} / (1. + ld * ld * .5);
				gl_FragColor = vec4(c * power * lit${mist ? '' : ' * (.45 + 1.1 * k.z * k.z)'}, clamp(a * k.x, 0., 1.)); }` });
		const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.renderOrder = mist ? 5 : 6; scene.add(o); return o;
	}

	/* ---------- what happens ---------- */
	const shotOf = t => t < CUT1 - 1e-4 ? 0 : t < CUT2 - 1e-4 ? 1 : 2;
	const START = [[-.55, .86], [7.0, .8], [277.95, .5]];                                 // sea clock at the start of each shot, and its speed
	const SWELL = [1, .45, .6], clock = (t, s) => START[s][0] + (t - [0, CUT1, CUT2][s]) * START[s][1];
	const boatPath = [t => V(0, 0, 2 - 2.6 * t), t => V(-.6, 0, -1.2 * (t - CUT1)), t => V(-3.9 + .45 * (t - CUT2), 0, 9 + .3 * (t - CUT2))], boatYaw = [t => .16 - .05 * t, () => .22, t => -1.02 + .05 * (t - CUT2)];
	const T = t => t - CUT2, HIT = 3.72;
	// the leap: height of the middle, lean from upright, roll round its own axis, bend
	const leap = { x: keys([[-.6, -5.2], [0, -4.6], [2.1, -1.4], [3.7, 1.4], [5, 1.9]]), y: u => u < HIT ? 10.6 - .5 * 7.8 * (u - 2.12) ** 2 : Math.max(-9, 10.6 -   .5 * 7.8 * (HIT - 2.12) ** 2 - 7.5 * (u - HIT) * Math.exp(-(u - HIT) * .5)), lean: keys([[-.5, .10], [.6, .17], [1.6, .36], [2.4, .64], [3.2, 1.12], [3.75, 1.44], [5, 1.5]]), roll: keys([[-.5, .3], [.8, .75], [2.1, 1.5], [3.2, 2.0], [4, 2.1]]), arch: keys([[-.5, .05], [.8, .2], [2.0, .42], [2.9, .3], [3.7, .1]]), tail: keys([[-.5, -.3], [.5, -.25], [1.5, -.45], [2.6, -.35], [3.7, -.15]]) };
	const LEAPZ = -9, basis = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
	function poseWhale(t, s, skinIt = true) {
		const w = whale.group; w.visible = s > 0; if (!s) return;
		if (s === 1) { const u = (t - CUT1) / (CUT2 - CUT1), b = boatPath[1](t); w.position.set(b.x + 1.2 - 1.4 * u, mix(-11, -7, u), b.z + mix(5.5, -3.5, u)); w.quaternion.setFromEuler(new THREE.Euler(-Math.PI + .1, 0, Math.PI + .22 - .1 * u, 'XYZ')); w.rotation.set(-.10, Math.PI + .14 - .1 * u, .1 - .25 * u, 'YXZ'); const f = Math.sin(t * 2.1); whale.set({ arch: .1, tail: .22 * Math.sin(t * 2.6), fins: [[.05 + .12 * f, .42, 0], [.05 + .12 * f, .42, 0]], curl: [.12 * f, .12 * f], fluke: .3 * Math.cos(t * 2.6), bend: skinIt }); }
		else { const u = T(t), a = leap.lean(u), f = V(Math.sin(a), Math.cos(a), .06 - Math.sin(a) * .36).normalize(); w.position.set(leap.x(u), leap.y(u), LEAPZ + .5 * u);
			const back = V(Math.cos(a), -Math.sin(a), 0).projectOnPlane(f).normalize(), side = V().crossVectors(back, f); basis.makeBasis(side, back, f); w.quaternion.setFromRotationMatrix(basis); w.quaternion.multiply(q2.setFromAxisAngle(V(0, 0, 1), leap.roll(u)));
			const k = u - .15; whale.set({ arch: leap.arch(u), tail: leap.tail(u), fins: [[mix(-.9, .55, smooth(0, 1.9, u)) + .10 * Math.sin(u * 2.2), .15, .25], [mix(-.8, .75, smooth(.2, 2.2, u)) - .3 * smooth(2.4, 3.6, u), .2, -.2]], curl: [.35 * Math.cos(k * 1.7), .3 * Math.cos(k * 1.5 + .4)], fluke: .25 * Math.sin(u * 2), flukeCurl: -.25, bend: skinIt }); }
		w.updateMatrixWorld(true);
	}
	function rings(t, s) { ring[0].w = ring[1].w = 0; if (s !== 2) return; const u = T(t), a = u + .25, b = u - HIT; ring[0].set(-4.6, LEAPZ, 1 + 6.2 * a, 2.4 * smooth(0, .3, a) * Math.exp(-a * .75)); if (b > 0) ring[1].set(2, LEAPZ + 1.5, 3 + 7 * b, 4.2 * smooth(0, .22, b) * Math.exp(-b * .8)); }
	const e1 = V(), e2 = V(), e3 = V();
	function poseBoat(t, s) {
		swell.value = SWELL[s]; const w = clock(t, s), p = boatPath[s](t), y = boatYaw[s](t), f = V(-Math.sin(y), 0, -Math.cos(y)), r = V(-f.z, 0, f.x), at = (a, b) => sea(p.x + f.x * a + r.x * b, p.z + f.z * a + r.z * b, w);
		const bow = at(2.5, 0), aft = at(-2.5, 0), st = at(0, .95), po = at(0, -.95), mid = at(0, 0), g = boat.group; e1.copy(f).multiplyScalar(5).setY(bow - aft).normalize(); e2.copy(r).multiplyScalar(1.9).setY((st - po) * .85).normalize(); e3.crossVectors(e2, e1).normalize(); e2.crossVectors(e1, e3).normalize();
		basis.makeBasis(e2, e3, e1.clone().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.set(p.x, (bow + aft + mid * 2) / 4 + .12, p.z);
		const sw = .22 * Math.sin(t * 3.1) + .08 * Math.sin(t * 5.3); boat.lamp.rotation.set(-Math.asin(clamp(e1.y, -1, 1)) * .8 + sw * .6, 0, -Math.asin(clamp(e2.y, -1, 1)) * .8 + sw); boat.headM.rotation.set(s === 2 ? -.5 * smooth(0, 1, T(t)) : -.1, s === 2 ? .8 : .1 * Math.sin(t * 2), 0); boat.man.rotation.z = -Math.asin(clamp(e2.y, -1, 1)) * .5;
		boat.light.intensity = 62 * (1 + .1 * Math.sin(t * 31) * Math.sin(t * 17)) ; g.updateMatrixWorld(true); toBoat.value.copy(g.matrixWorld).invert(); lamp.value.setFromMatrixPosition(boat.light.matrixWorld);
	}

	/* ---- throw the water of the leap ---- */
	const drops = [], mists = [], D = rng(77), J = n => (D() - .5) * 2 * n, h0 = V(), h1 = V(), dt = 1 / 48;
	const seaAt = (x, z, t) => { rings(t, 2); swell.value = SWELL[2]; return sea(x, z, clock(t, 2)); };
	for (let u = -.12; u < 4.9; u += 1 / 60) {
		const t = CUT2 + u, pts = []; const many = u < .9 ? 210 : u < HIT ? 95 : 0;
		for (let i = 0; i < many; i++) pts.push(i % 7 === 0 ? [1, D() < .5 ? 0 : 1, .15 + .85 * D(), D()] : i % 11 === 0 && u > 1 ? [2, D() < .5 ? 0 : 1, D()] : [0, .01 + .93 * D(), D() * 6.283]);
		const at = (p, o) => p[0] === 1 ? whale.finPoint(p[1], p[2], p[3], o) : p[0] === 2 ? whale.flukePoint(p[1], p[2], o) : whale.point(p[1], p[2], o);
		poseWhale(t, 2, false); const A = pts.map(p => at(p, V())); poseWhale(t + dt, 2, false); const B = pts.map(p => at(p, V())); const c = whale.group.position;
		pts.forEach((p, i) => { const y0 = seaAt(A[i].x, A[i].z, t), high = A[i].y - y0; if (high < -.4) return; const v = B[i].clone().sub(A[i]).divideScalar(dt); const near = high < 2.2 && u < 1.3, out = V(A[i].x - c.x, 0, A[i].z - c.z).normalize(), wet = Math.exp(-Math.max(0, u - .2) * .55);
			if (D() > (near ? 1 : wet * (p[0] ? 1 : .8))) return; const k = near ? 1 : .35;
			drops.push({ p: A[i].clone(), v: v.multiplyScalar(near ? .5 + .5 * D() : .82 + .2 * D()).addScaledVector(out, k * (1 + 3.5 * D())).add(V(J(.7), J(.8) + (near ? 3 * D() : 0), J(.7))), t: t + D() / 60, life: 1.5 + D(), size: .015 + .048 * D() ** 3, alpha: .75 });
			if (i % (near ? 5 : 9) === 0) mists.push({ p: A[i].clone(), v: v.clone().multiplyScalar(.8).add(V(J(.6), J(.6), J(.6))), t, life: .9 + 1.1 * D(), size: near ? .7 + .8 * D() : .35 + .45 * D(), grow: 1.5, alpha: near ? .3 : .22 * wet + .04 }); });
		// the hole it comes out of, and later stands in, keeps boiling
		if (u < 3) for (let i = 0; i < (u < .5 ? 60 : 22); i++) { const f = whale.group, s = D(); whale.point(.3 + .68 * s, D() * 6.28, h0); const y = seaAt(h0.x, h0.z, t); if (Math.abs(h0.y - y) > 1.6) continue; const o = V(J(1), 0, J(1)).normalize(), pw = u < .5 ? 1.7 : .8; h1.set(h0.x + o.x * .8, y, h0.z + o.z * .8);
			drops.push({ p: h1.clone(), v: V(o.x * 3 * D(), (2 + 5.5 * D()) * pw, o.z * 3 * D()), t, life: 1.6, size: .016 + .045 * D() ** 2, alpha: .7 }); if (i % 3 === 0) mists.push({ p: h1.clone(), v: V(o.x * 2.6, (1.4 + 3.4 * D()) * pw, o.z * 2.6), t, life: 1.2 + D(), size: .9 + 1.1 * D(), grow: 1.6, alpha: .5 }); }
	}
	// the burst as it breaks through, and the fall
	const burst = (t, x, z, len, dirx, jets, each, pw) => { for (let j = 0; j < jets; j++) {
		// water leaves in jets: each one a direction and a speed, its drops strung out along it
		const f = (D() - .5) * (.55 + .45 * D()), a = D() * 6.283, open = .10 + .75 * D() ** 1.6, o = V(Math.cos(a), 0, Math.sin(a)), px = x + dirx * f * len + o.x * 1.7, pz = z + o.z * 1.7 + (dirx < 1 ? f * len * -.3 : 0), y = seaAt(px, pz, t), sp = pw * (.45 + .6 * D()) * (1 - .55 * Math.abs(f)), way = V(o.x * open, 1, o.z * open).normalize(), t0 = t + .14 * Math.abs(f) + .12 * D(), fat = .5 + D();
		for (let i = 0; i < each; i++) { const k = .22 + .8 * D() ** .7, jit = sp * .05 * (1.3 - k) + .25, v = way.clone().multiplyScalar(sp * k).add(V(J(jit), J(jit), J(jit)));
			if (i % 7) drops.push({ p: V(px + J(.3), y - .2, pz + J(.3)), v, t: t0 + .1 * D(), life: 1.7 + 1.5 * D(), size: (.018 + .085 * D() ** 4) * fat, alpha: .62 }); else mists.push({ p: V(px, y, pz), v: v.multiplyScalar(1.12), t: t0 + .06 * D(), life: 1 + 1.7 * D(), size: (.3 + .55 * D()) * fat, grow: 2.1, alpha: .26 }); } } };
	burst(CUT2 - .32, -4.6, LEAPZ, 4, 1, 80, 90, 14); burst(CUT2 + HIT - .12, 2, LEAPZ + 1, 21, .9, 300, 150, 23);
	const leapDrops = thrown(drops), leapMist = thrown(mists, { mist: true });

	/* ---- spume torn off the crests by the wind, for the two shots near the water ---- */
	const spume = [], haze = []; const lp = V();
	for (const [s, t0, t1, x0, x1, z0, z1, n] of [[0, -.8, CUT1, -26, 26, -60, 6, 90000], [2, CUT2 - .8, END, -40, 40, -70, 26, 90000]]) for (let i = 0; i < n; i++) {
		const t = mix(t0, t1, D()), a = mix(x0, x1, D()), b = mix(z0, z1, D()), w = clock(t, s); swell.value = SWELL[s]; lift(a, b, w, lp); if (lp.y < 3.1) continue; const front = lift(a, b + .5, w, V()).y, back = lift(a, b - .5, w, V()).y; if (front > lp.y || lp.y - front < .07 || Math.abs(lp.y - back) > .22) continue;
		const v = WIND.clone().multiplyScalar(.45 + .6 * D()).add(V(J(1), .6 + 2.2 * D(), J(1))), p = lp.clone(); if (i % 4) spume.push({ p, v, t, life: .5 + .8 * D(), size: .012 + .03 * D() ** 2, alpha: .8 }); else haze.push({ p, v: v.multiplyScalar(.8), t, life: .8 + D(), size: .5 + .7 * D(), grow: 1.8, alpha: .2 });
	}
	// the bow slaps the water in the first shot
	for (let i = 0; i < 5200; i++) { const n = i % 3, t = [.35, 1.18, 1.95][n] + D() * .3, sd = D() < .5 ? -1 : 1; rings(t, 0); poseBoat(t, 0); const p = boat.group.localToWorld(V(sd * (.35 + .3 * D()), -.05, -2.5 + .8 * D())), v = V(sd * (1 + 3 * D()), 1.2 + 3.4 * D() * [.8, 1, 1.35][n], 1.5 * D()).applyQuaternion(boat.group.quaternion); i % 8 ? spume.push({ p, v, t, life: 1.1, size: .006 + .016 * D() ** 2, alpha: .7 }) : haze.push({ p, v: v.multiplyScalar(.7), t, life: 1, size: .14 + .2 * D(), grow: 1.7, alpha: .22 }); }
	const spumeM = thrown(spume), hazeM = thrown(haze, { mist: true });
	console.log('drops', drops.length, 'mists', mists.length, 'spume', spume.length, 'haze', haze.length);
	const wetAir = rain({ count: 5200, box: [22, 16, 22], length: .8, width: .0075, alpha: .20, fall: 17, wind: [2.5, 7], color: 0xa8c8e6 }); scene.add(wetAir);

	/* ---- the bolt you can see ---- */
	const bolts = [[.33, V(-150, 330, -520), V(-95, 0, -520), 5], [CUT2 + 2.0, V(150, 420, -560), V(118, 0, -560), 9]].map(([t0, a, b, seed]) => { const r = rng(seed), p = [], add = (a, b, w, depth) => { let pts = [a, b]; for (let k = 0; k < 6; k++) { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]), m = pts[i].clone().add(pts[i - 1]).multiplyScalar(.5); m.x += (r() - .5) * d * .42; o.push(m, pts[i]); } pts = o; }
			for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], ww = w * (1 - .4 * i / pts.length); p.push(A.x - ww, A.y, A.z, A.x + ww, A.y, A.z, B.x - ww, B.y, B.z, B.x - ww, B.y, B.z, A.x + ww, A.y, A.z, B.x + ww, B.y, B.z); if (depth < 2 && r() < .07) add(B, B.clone().add(V((r() - .5) * 170, -40 - 90 * r(), 0)), w * .4, depth + 1); } }; add(a, b, 1.25, 0);
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 4; m.userData.t0 = t0; scene.add(m); return m; });

	/* ---------- the camera ---------- */
	const eye0 = keys([[0, [3.6, 0, 13.6]], [1.2, [3.1, 0, 12.2]], [CUT1, [2.3, 0, 10.4]]]);
	return {
		sound: [
			{ t: 0.36, s: 'thunder', gain: 0.75, pan: -0.2 },
			{ t: 0.2, s: 'splash', gain: 0.3, pitch: 0.7 },
			{ t: 1.3, s: 'splash', gain: 0.3, pitch: 0.65, pan: 0.3 },
			{ t: CUT1 + .25, s: 'moan', gain: 0.7, dur: 3.4 },
			{ t: CUT1 + .52, s: 'thunder', gain: 0.5, far: 0.5 },
			{ t: CUT2 + .05, s: 'riser', gain: 0.3, dur: 1.2 },
			{ t: CUT2 + .12, s: 'splash', gain: 0.9, pitch: 0.55, dur: 2.2 },
			{ t: CUT2 + .12, s: 'boom', gain: 0.55 },
			{ t: CUT2 + .6, s: 'pour', gain: 0.4, dur: 3 },
			{ t: CUT2 + 2.03, s: 'thunder', gain: 0.5, pan: 0.3 },
			{ t: CUT2 + 3.8, s: 'boom', gain: 1 },
			{ t: CUT2 + 3.8, s: 'splash', gain: 1, pitch: 0.45, dur: 3 },
			{ t: CUT2 + 4.3, s: 'pour', gain: 0.35, dur: 2 },
		], room: 'outside',
		music: { style: 'epic', gain: .42 }, ambience: [{ s: 'wind', gain: .3 }, { s: 'rain', gain: .2 }, { s: 'sea', gain: .3 }],
		duration: END, scene, clear: 0x05090d, glow: 1.0,
		update(t) {
			const s = shotOf(t), f = flash(t); uFlash.value = f; wt.value = clock(t, s); swell.value = SWELL[s]; rings(t, s); poseWhale(t, s); poseBoat(t, s);
			const c = boatPath[s](t); home.value.set(c.x, s === 2 ? 4 : c.z - 4); const u = T(t), w = whale.group;
			moonLight.target.position.copy(c); moonLight.position.copy(c).addScaledVector(MOON, 60); bolt.intensity = 9 * f; bolt.target.position.copy(c); bolt.position.copy(c).add(s === 1 ? V(8, 40, 6) : V(-26, 30, 24)); fill.position.set(c.x - 18, 14, c.z + 40); fill.target.position.copy(c); fill.intensity = s === 2 ? 2.6 : .7;
			const sp = spots.value; for (const o of sp) o.w = 0; for (let i = 0; i < 3; i++) { cap.value[i].set(0, -999, 0, 1); capB.value[i].set(0, -998, 0); }
			cap.value[2].copy(new THREE.Vector4(...boat.group.localToWorld(V(0, .3, 2.6)).toArray(), .8)); capB.value[2].copy(boat.group.localToWorld(V(0, .3, -2.4)));
			if (s === 2) { const a = whale.point(.08, 0), m = whale.point(.5, 0), z = whale.point(.96, 0); cap.value[0].set(a.x, a.y, a.z, 2.0); capB.value[0].copy(m); cap.value[1].set(m.x, m.y, m.z, 1.7); capB.value[1].copy(z);
				sp[0].set(-4.6 + .6 * u, LEAPZ, 5.5 + 3.2 * Math.min(u + .3, 3), .95); sp[1].set(leap.x(u) - 4, LEAPZ + 1, 6, .4 * smooth(1, 2, u)); const b = u - HIT; if (b > -.05) { sp[2].set(-4, LEAPZ + 3, 7 + 7 * b, 1); sp[3].set(8, LEAPZ - 1, 7 + 8 * b, 1); sp[4].set(3, LEAPZ + 2, 7 + 8 * b, 1); } }
			WU.showUnder.value = s === 2 ? .55 * smooth(HIT + .3, HIT - .3, T(t)) : s * 2; for (const b of bolts) { const a = t - b.userData.t0; b.visible = a >= 0 && a < .42; b.material.opacity = 1; b.material.color.setScalar(14 * Math.min(1, f * 1.4) ** 2 + .02); }
			leapDrops.visible = leapMist.visible = s === 2; spumeM.visible = hazeM.visible = s !== 1; wetAir.material.uniforms.alpha.value = [.2, .16, .13][s];
		},
		before(r, lens, t) {
			if (!shotOf(t)) return; const vis = scene.children.filter(o => o.visible && !o.isLight && o !== whale.group), bg = scene.environmentIntensity; for (const o of vis) o.visible = false;
			uUnder.value = 1; uWet.value = 0; r.setRenderTarget(under); r.setClearColor(0, 0); r.clear(); r.render(scene, lens); uUnder.value = 0; uWet.value = 1; for (const o of vis) o.visible = true; scene.environmentIntensity = bg;
		},
		camera(t) {
			const s = shotOf(t), b = boat.group.position, d = drift(t, .06, 1.4);
			if (s === 0) { const c = eye0(t), z = b.z + c.z, y = Math.max(...[0, .2, .4, .6, .8].map(k => sea(mix(c.x, b.x, k), mix(z, b.z, k), wt.value) - k * .8)) + 1.95; return { eye: V(c.x, y, z).add(d), target: V(b.x + .1, b.y + 2.9, b.z - 3), fov: 50, roll: .05 * Math.sin(t * 1.3 + .4), aperture: .015, focus: 11.5 }; }
			if (s === 1) { const u = (t - CUT1) / (CUT2 - CUT1); return { eye: V(b.x + 1.5, b.y + mix(47, 41, u), b.z + 9).add(d), target: V(b.x + .4, b.y, b.z + 1.2), fov: 44, roll: mix(.10, -.02, u) }; }
			const u = T(t), e = V(mix(.4, 1.6, smooth(0, 5, u)), 0, mix(46, 43.5, smooth(0, 3.5, u))); e.y = Math.max(4.5, sea(e.x, e.z, wt.value) + 2); return { eye: e.add(d).add(shake(t, CUT2, .10, 9, 3)).add(shake(t, CUT2 + HIT, .28, 8, 2.6)), target: V(.2 + .5 * smooth(1.5, 3.2, u), mix(10, 11.4, smooth(0, 2, u)) - 2.4 * smooth(2.6, 3.8, u), -8), fov: 47, roll: .02 * Math.sin(t) };
		},
		grade: t => { const f = flash(t), s = shotOf(t); return { exposure: [1.12, 1.3, 1.1][s] * (1 + .15 * f), bloom: .5, vignette: .5, saturation: 1.12, contrast: 1.1, streak: .05, lift: [.0, .008, .016], gain: [.97, 1, 1.03], grain: .035, fade: smooth(END, END - .15, t) }; },
	};
};
