/* Real places. A photographed 360 degree picture is the set, and everything in the scene is lit by that same picture:
   light comes from where it came from on the day, objects throw true shadows on the photographed ground and mirror the photographed room. */
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { halton, V, NOISE, U } from './kit.js';

const PER = 3;                                                                  // sky lamps in every pass: 12 passes = 36 directions
const C = THREE.ShaderChunk, swap = (k, a, b) => { if (!C[k].includes(a)) throw Error('three changed: ' + k + ' ' + a); C[k] = C[k].replaceAll(a, b); };
// The sky lamps give soft light only, never a highlight: the highlights come from the picture itself.
C.common += '\nfloat kitSpec = 1.;\n';
swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight ); kitSpec = UNROLLED_LOOP_INDEX < ${PER} ? 0. : 1.;`);
swap('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += kitSpec * irradiance *');
swap('lights_physical_pars_fragment', 'clearcoatSpecularDirect += ccIrradiance *', 'clearcoatSpecularDirect += kitSpec * ccIrradiance *');
swap('lights_fragment_maps', 'irradiance += getIBLIrradiance( geometryNormal );', 'irradiance += .25 * getIBLIrradiance( geometryNormal );');

const load = (L, url) => new Promise((ok, no) => new L().load(url, ok, undefined, no));
const cache = {};
export const model = name => cache[name] ??= load(GLTFLoader, `./assets/models/${name}/${name}.gltf`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.shadowSide = THREE.DoubleSide; for (const k of ['map', 'normalMap', 'roughnessMap']) if (o.material[k]) o.material[k].anisotropy = 8; } }); return g.scene; });

/** SKY LIGHT DIRECTION follows Film.render's pass number, so call update(t, s) from the scene's update. */
export async function place(film, scene, name, { height = 1.6, radius = 40, gain, sun, turn = 0, shadow = 4, map = 1024, center = V(), far = shadow * 8, soft = 1, bgGain = 1, catcher = true, skyGain = 1 } = {}) {
	const dir = `./assets/places/${name}/`, j = await (await fetch(dir + 'light.json')).json(), raw = new Uint32Array(await (await fetch(dir + 'bg.bin')).arrayBuffer());
	const env = await load(HDRLoader, dir + 'env.hdr'); env.mapping = THREE.EquirectangularReflectionMapping; env.wrapS = THREE.RepeatWrapping;
	const bg = new THREE.DataTexture(raw, j.bg.w, j.bg.h, THREE.RGBFormat, THREE.UnsignedInt5999Type); Object.assign(bg, { internalFormat: 'RGB9_E5', minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, flipY: false, needsUpdate: true });
	const k = gain ?? .25 / j.median, group = new THREE.Group(); scene.add(group);
	const uniforms = { bg: { value: bg }, env: { value: env }, crop: { value: new THREE.Vector4(j.bg.u0, j.bg.u1, j.bg.v0, j.bg.v1) }, H: { value: height }, R: { value: radius }, gain: { value: k * bgGain }, tint: { value: new THREE.Color(1, 1, 1) } };
	const PICTURE = `uniform sampler2D bg, env; uniform vec4 crop; uniform float H, R, gain; uniform vec3 tint;
		vec3 look(vec3 n){ float u = atan(n.x, -n.z) / 6.2831853 + .5, y = acos(clamp(n.y, -1., 1.)) / 3.14159265; vec2 q = vec2((u - crop.x) / (crop.y - crop.x), (y - crop.z) / (crop.w - crop.z));
			vec3 a = textureLod(bg, clamp(q, .0005, .9995), 0.).rgb; vec2 e = min(q, 1. - q); float in_ = smoothstep(0., .004, min(e.x, e.y)); if (in_ < 1.) a = mix(textureLod(env, vec2(u, 1. - y), 0.).rgb, a, in_); return a * gain * tint; }
		/* where the line of sight meets the photographed ground, or else the far shell */
		vec3 seen(vec3 E, vec3 d){ vec3 c = vec3(0., H, 0.); if (d.y < 0. && E.y > 0.) { vec3 P = E - d * (E.y / d.y); if (length(P.xz) < R) return look(normalize(P - c)); }
			vec3 o = E - c; float r = sqrt(R * R + H * H), b = dot(o, d), s = b * b - dot(o, o) + r * r; return look(normalize(o + d * (-b + sqrt(max(s, 0.))))); }`;
	const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...uniforms, soft: U.soft, uRand: U.rand },
		vertexShader: 'varying vec3 w; void main(){ vec4 p = vec4(position + cameraPosition, 1.); w = p.xyz; gl_Position = (projectionMatrix * viewMatrix * p).xyww; }', fragmentShader: PICTURE + `varying vec3 w; uniform float soft; uniform vec4 uRand; float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
			void main(){ vec3 d = normalize(w - cameraPosition); if (soft <= 0.) { gl_FragColor = vec4(seen(cameraPosition, d), 1.); return; }
			vec3 x = normalize(vec3(-d.z, 0., d.x)), y = cross(x, d), c = vec3(0.); float h0 = hs(gl_FragCoord.xy), h1 = hs(gl_FragCoord.yx + 71.);      // fills the gaps between the lens positions, so blur is smooth
			for (int i = 0; i < 4; i++) { float a = 6.2832 * fract(h0 + uRand.x + float(i) * .25), r = soft * sqrt((float(i) + fract(h1 + uRand.y)) * .25); c += min(seen(cameraPosition, normalize(d + (x * cos(a) + y * sin(a)) * r)), 4.); } gl_FragColor = vec4(c * .25, 1.); }` }));
	dome.renderOrder = 1;      /* after the solid things, so only what you can see of it is worked out */ dome.frustumCulled = false; group.add(dome);
	scene.environment = new THREE.PMREMGenerator(film.renderer).fromEquirectangular(env).texture; scene.environmentIntensity = k * skyGain;

	const cam = (l, bias = 1) => { const s = l.shadow; l.castShadow = true; s.mapSize.setScalar(map); Object.assign(s.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .1, far }); s.bias = -shadow / 900 / far * bias; s.normalBias = shadow / 700 * bias; s.radius = 3 * soft; group.add(l, l.target); return l; };
	const lamps = Array.from({ length: PER }, () => cam(new THREE.DirectionalLight(0xffffff, 1), 1.5));
	const S = sun === null ? null : sun ?? (j.sun.E[0] + j.sun.E[1] > .01 ? { dir: j.sun.dir, E: j.sun.E } : null); let sunLamp;
	if (S) { sunLamp = cam(new THREE.DirectionalLight(new THREE.Color(...S.E), sun ? 1 : k)); sunLamp.shadow.mapSize.setScalar(2048); sunLamp.shadow.radius = 1.5; }
	const ground = new THREE.Color(...j.ground).multiplyScalar(k * skyGain); if (S) ground.add(new THREE.Color(...S.E).multiplyScalar((sun ? 1 : k) * Math.max(0, V(...S.dir).normalize().y)));
	const out = { group, dome, uniforms, PICTURE, light: j, gain: k, sun: sunLamp, lamps, center: center.clone(), strength: 1, far,
		/** How much of the ground around center gets shadows (metres each way). */
		reach(r) { if (this.now === r) return; this.now = r; this.far = r * 8; for (const l of [...lamps, sunLamp].filter(Boolean)) { Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: r * 8 }).updateProjectionMatrix(); l.shadow.bias = -1 / 7200 * (l === sunLamp ? 1 : 1.5); l.shadow.normalBias = r / 700 * (l === sunLamp ? 1 : 1.5); } },
		update(t, s = 0) {
			total.value.setRGB(...j.ground).multiplyScalar(k * skyGain * out.strength); if (S) total.value.add(new THREE.Color(...S.E).multiplyScalar((sun ? 1 : k) * Math.max(0, V(...S.dir).normalize().y)));
			lamps.forEach((l, i) => { const e = j.sky[(s * PER + i) % j.sky.length]; l.color.setRGB(e[3], e[4], e[5]); l.intensity = k * skyGain * out.strength / PER; l.target.position.copy(out.center); l.position.set(e[0], e[1], e[2]).multiplyScalar(out.far * .5).add(out.center); });
			if (sunLamp) { const d = V(...S.dir).normalize(), w = S.size ?? .02; d.x += (halton(s + 1, 2) - .5) * w * 2; d.y += (halton(s + 1, 3) - .5) * w * 2; d.z += (halton(s + 1, 5) - .5) * w * 2; sunLamp.target.position.copy(out.center); sunLamp.position.copy(d.normalize().multiplyScalar(out.far * .5)).add(out.center); }
		} };
	const total = { value: ground.clone() };
	if (catcher) {      // the photographed ground, darkened exactly by the light the objects take away
		const m = new THREE.ShadowMaterial({ transparent: true, depthWrite: false }); Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendEquation: THREE.AddEquation });
		m.onBeforeCompile = s => { s.uniforms.total = total; s.fragmentShader = 'uniform vec3 total;\n' + s.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `
			vec3 lost = vec3(0.), up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
			#if NUM_DIR_LIGHT_SHADOWS > 0
			#pragma unroll_loop_start
			for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
				lost += directionalLights[ i ].color * max(dot(directionalLights[ i ].direction, up), 0.) * (1. - getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, 1., directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] ));
			}
			#pragma unroll_loop_end
			#endif
			gl_FragColor = vec4(max(1. - lost / total, 0.), 1.);`).replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', ''); };
		out.floor = new THREE.Mesh(new THREE.CircleGeometry(Math.min(radius, 60), 48).rotateX(-Math.PI / 2), m); out.floor.receiveShadow = true; out.floor.renderOrder = -10; group.add(out.floor);
	}
	return out;
}

/** The scene seen in a level mirror at height y. tex.value is the picture, view.value turns a world point into its place on it. Call draw(renderer, lens) from before(). */
export function mirror(scene, { y = 0, size = [540, 960], hide = [], clear = 0 } = {}) {
	const rt = new THREE.WebGLRenderTarget(...size, { type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(), view = { value: new THREE.Matrix4() }, flip = new THREE.Matrix4().makeScale(1, -1, 1), up = new THREE.Matrix4().makeTranslation(0, 2 * y, 0).multiply(flip), plane = new THREE.Plane(V(0, 1, 0), -y + .002);
	return { tex: { value: rt.texture }, view, hide, level: { value: y }, rise(v) { this.level.value = v; up.makeTranslation(0, 2 * v, 0).multiply(flip); plane.constant = -v + .002; }, draw(r, lens) {
		cam.projectionMatrix.copy(lens.projectionMatrix); cam.projectionMatrixInverse.copy(lens.projectionMatrixInverse); lens.updateMatrixWorld(); cam.matrixAutoUpdate = cam.matrixWorldAutoUpdate = false;
		cam.matrixWorld.copy(up).multiply(lens.matrixWorld).multiply(flip); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); view.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
		const was = hide.map(o => o.visible); hide.forEach(o => o.visible = false); r.clippingPlanes = [plane]; r.setRenderTarget(rt); r.setClearColor(0, clear); r.clear(); r.render(scene, cam); r.clippingPlanes = []; hide.forEach((o, i) => o.visible = was[i]);
	} };
}

let font;
/** Solid lettering, standing on y = 0, centred. Returns a group with one mesh per letter, each with its own middle, so letters can fall and bounce alone. */
export async function letters(text, material, { size = 1, depth = .3, bevel = .03, gap = .04, side } = {}) {
	font ??= new Font(await load(TTFLoader, './assets/fonts/Anton.ttf')); const g = new THREE.Group(); let x = 0;
	for (const c of text) {
		if (c === ' ') { x += size * .3; continue; }
		const q = new TextGeometry(c, { font, size, depth: depth * size, curveSegments: 16, bevelEnabled: true, bevelThickness: bevel * size, bevelSize: bevel * size * .7, bevelOffset: -bevel * size * .5, bevelSegments: 5 }); q.computeBoundingBox(); const b = q.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y;
		q.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2); const m = new THREE.Mesh(q, side ? [material, side] : material); m.castShadow = m.receiveShadow = true; m.position.set(x + w / 2, h / 2, 0); Object.assign(m.userData, { w, h, d: b.max.z - b.min.z, home: m.position.clone() }); g.add(m); x += w + gap * size;
	}
	const W = x - gap * size; for (const m of g.children) { m.position.x -= W / 2; m.userData.home.copy(m.position); } g.userData.width = W; return g;
}
