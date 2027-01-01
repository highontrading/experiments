import * as THREE from 'three';
import { halton, clamp, U, SCREEN } from './kit.js';

/** Lets the browser breathe between passes, so a slow graphics card is never reset in the middle of a frame. */
const tick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const vec = v => Array.isArray(v) ? new THREE.Vector3(...v) : v;

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flatCam = new THREE.Camera();
const pass = (frag, uniforms, blending = THREE.NoBlending) => new THREE.ShaderMaterial({
	uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), blending, depthTest: false, depthWrite: false, transparent: blending !== THREE.NoBlending,
	vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
	fragmentShader: 'varying vec2 v;\n' + frag,
});

/**
 * Renders a scene the way a film camera would. Every frame is the average of many passes; each pass moves
 * the clock (motion blur), the lens (depth of field), the pixel grid (smooth edges) and the lights (soft shadows).
 *
 * A scene file exports  async film => ({ duration, scene, update(t), camera(t), ... })  See reference/scene.md.
 */
export class Film {
	constructor(width, height, fps = 24) {
		Object.assign(this, { width, height, fps, shutter: .5, shape: width < height * .95 ? 'tall' : width > height * 1.05 ? 'wide' : 'square' }); SCREEN.value.set(width, height);
		const r = this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
		r.setPixelRatio(1); r.setSize(width, height); r.toneMapping = THREE.NoToneMapping; r.autoClear = false;
		r.shadowMap.enabled = true; r.localClippingEnabled = true; r.shadowMap.type = THREE.PCFShadowMap;
		r.debug.checkShaderErrors = true;
		document.body.append(r.domElement);
		const target = (w, h, type = THREE.HalfFloatType, depthBuffer = false) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type, depthBuffer });
		this.main = target(width, height, THREE.HalfFloatType, true);
		this.sum = target(width, height, THREE.FloatType);
		this.mips = [2, 4, 8, 16, 32].map(k => [target(width / k, height / k), target(width / k, height / k)]);
		this.lens = new THREE.PerspectiveCamera(40, width / height, .05, 4000);
		// Very bright pixels are held back before averaging, or one glint would leave a hard dot.
		this.add = pass('uniform sampler2D a; uniform float k; void main(){ gl_FragColor = vec4(min(max(texture2D(a, v).rgb, 0.), 60.) * k, k); }', { a: null, k: 1 }, THREE.CustomBlending);
		Object.assign(this.add, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
		this.blur = pass(`uniform sampler2D a; uniform vec2 d; uniform float cut;
			void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -4; i <= 4; i++) { float k = exp(-float(i * i) / 7.); vec3 s = texture2D(a, v + d * float(i)).rgb;
				if (cut > 0.) { float m = max(s.r, max(s.g, s.b)); s *= smoothstep(cut * .6, cut * 2., m); } c += s * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`, { a: null, d: new THREE.Vector2(), cut: 0 });
		this.post = pass(`uniform sampler2D a, b0, b1, b2, b3, b4; uniform float exposure, bloom, vignette, grain, saturation, contrast, warmth, seed, fade, aspect, streak; uniform vec3 lift, gain;
			vec3 aces(vec3 c){ c = mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081);
				return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * c, 0., 1.); }
			float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
			void main(){
				vec2 q = v - .5; float r2 = dot(q * vec2(aspect, 1.), q * vec2(aspect, 1.));
				vec2 ca = q * r2 * .006;                                  // the slight colour fringe of a real lens
				vec3 c = vec3(texture2D(a, v + ca).r, texture2D(a, v).g, texture2D(a, v - ca).b);
				vec3 g = texture2D(b0, v).rgb * .3 + texture2D(b1, v).rgb * .25 + texture2D(b2, v).rgb * .2 + texture2D(b3, v).rgb * .15 + texture2D(b4, v).rgb * .1;
				if (streak > 0.) for (int i = -6; i <= 6; i++) g += texture2D(b2, v + vec2(float(i) * .035, 0.)).rgb * vec3(.35, .6, 1.) * streak * exp(-abs(float(i)) * .5);
				c = (c + g * bloom) * exposure * mix(1., 1. - smoothstep(.05, .5, r2), vignette);
				c *= vec3(1. + warmth, 1., 1. - warmth) * gain;
				c = aces(c * 1.6);
				c = pow(c, vec3(1. / 2.2)) + lift * (1. - c);
				float y = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(y), c, saturation);
				c = mix(vec3(.42), c, contrast);
				c += (hash(gl_FragCoord.xy + seed * 17.3) - .5) * grain * (1. - .6 * y);
				gl_FragColor = vec4(clamp(c, 0., 1.) * fade, 1.); }`,
			{ a: null, b0: null, b1: null, b2: null, b3: null, b4: null, exposure: 1, bloom: .5, vignette: .35, grain: .03, saturation: 1.05, contrast: 1.05, warmth: 0, seed: 0, fade: 1, aspect: width / height, streak: 0, lift: new THREE.Vector3(), gain: new THREE.Vector3(1, 1, 1) });
	}

	async load(make) {
		const s = this.show = await make(this);
		this.shutter = s.shutter ?? .5;
		if (!(s.duration > 0) || !s.scene?.isScene || typeof s.camera !== 'function') throw Error('scene.js must return { duration, scene, camera(t) }');
		this.frames = Math.round(s.duration * this.fps);
		if (s.sky) this.addSky(s);
	}

	/** Light from the whole sky with real contact shadows: one shadowed light that comes from another direction in every pass. */
	addSky({ scene, sky }) {
		const l = this.sky = new THREE.DirectionalLight(sky.color ?? 0xffffff, sky.intensity ?? 1);
		const r = sky.radius ?? 10; Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 6 });
		l.castShadow = true; l.shadow.mapSize.setScalar(sky.map ?? 1024); l.shadow.bias = -.0006; l.shadow.normalBias = r / 500; l.shadow.radius = 4;
		scene.add(l, l.target);
	}

	/** Fills in what a scene left out: `lens` is the angle across the short side of the picture, so a shot works in every shape. */
	aim(c) {
		const eye = vec(c.eye), target = vec(c.target), aspect = this.width / this.height, f = vec(c.focus);
		const fov = c.fov ?? (aspect >= 1 ? c.lens ?? 30 : 360 / Math.PI * Math.atan(Math.tan((c.lens ?? 30) * Math.PI / 360) / aspect));
		const focus = f?.isVector3 ? f.clone().sub(eye).dot(target.clone().sub(eye).normalize()) : f ?? eye.distanceTo(target);
		return { ...c, eye, target, fov, focus: Math.max(focus, .05) };
	}

	draw(material, to) { quad.material = material; this.renderer.setRenderTarget(to); this.renderer.render(quad, flatCam); }

	/** Average `samples` passes of frame n and return it as a JPEG. */
	async render(n, samples = 12, type = 'image/jpeg') {
		const { renderer: r, lens, show, width, height } = this, time = n / this.fps;
		if (samples > 9 && show.busy?.some(([a, b]) => time >= a && time <= b)) samples = Math.round(samples * 1.6);      // more passes where things move fast
		r.setRenderTarget(this.sum); r.setClearColor(0, 0); r.clear();
		for (let s = 0; s < samples; s++) {
			const k = s + 1, at = time + (samples > 1 ? (s + .5) / samples : 0) * this.shutter / this.fps, t = show.loop ? at % show.duration : at;
			if (s) await tick();
			U.time.value = t; U.pass.value = s; U.rand.value.set(halton(k, 2), halton(k, 3), halton(k, 5), halton(k, 7));
			show.update?.(t, s);
			const c = this.aim(show.camera(t)), a = 2 * Math.PI * halton(k, 3), rad = (c.aperture ?? 0) * Math.sqrt(halton(k, 2));
			lens.fov = c.fov; lens.up.set(0, 1, 0); lens.position.copy(c.eye); lens.lookAt(c.target); lens.rotateZ(c.roll ?? 0); lens.updateMatrixWorld();
			const dist = c.focus; U.soft.value = samples > 1 ? (c.aperture ?? 0) / dist * 1.15 / Math.sqrt(samples) : 0; const dx = rad * Math.cos(a), dy = rad * Math.sin(a);
			lens.translateX(dx); lens.translateY(dy); lens.updateMatrixWorld(); lens.updateProjectionMatrix();
			const h = 2 * dist * Math.tan(lens.fov * Math.PI / 360), w = h * lens.aspect, e = lens.projectionMatrix.elements;
			e[8] += -2 * dx / w + (halton(k, 5) - .5) * 2 / width; e[9] += -2 * dy / h + (halton(k, 7) - .5) * 2 / height;
			lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
			// Lamps: { light, home: Vector3, size } wander over their own surface, so shadows soften with distance.
			for (const { light, home, size } of show.lamps ?? []) light.position.set(home.x + (halton(k, 2) - .5) * 2 * size, home.y + (halton(k, 3) - .5) * 2 * size, home.z + (halton(k, 5) - .5) * 2 * size);
			if (this.sky) {
				const sky = show.sky, z = halton(k, 2), q = 2 * Math.PI * halton(k, 3), y = Math.sqrt(1 - z * .92), d = Math.sqrt(1 - y * y), R = (sky.radius ?? 10) * 3;
				const at = typeof sky.center === 'function' ? sky.center(t) : sky.center ?? new THREE.Vector3();
				this.sky.target.position.copy(at); this.sky.position.set(at.x + d * Math.cos(q) * R, at.y + y * R, at.z + d * Math.sin(q) * R); this.sky.target.updateMatrixWorld();
			}
			r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;      // once a pass, also when a mirror draws the scene first
			show.before?.(r, lens, t, s);                 // mirrors and other extra renders
			r.setRenderTarget(this.main); r.setClearColor(show.clear ?? 0, 1); r.clear(); r.render(show.scene, lens);
			this.add.uniforms.a.value = this.main.texture; this.add.uniforms.k.value = 1 / samples; this.draw(this.add, this.sum);
		}
		let from = this.sum.texture;
		this.mips.forEach(([x, y], i) => {
			const u = this.blur.uniforms, w = x.width, h = x.height;
			u.a.value = from; u.d.value.set(1 / w, 0); u.cut.value = i ? 0 : show.glow ?? 1; this.draw(this.blur, y);
			u.a.value = y.texture; u.d.value.set(0, 1 / h); u.cut.value = 0; this.draw(this.blur, x); from = x.texture;
			this.post.uniforms['b' + i].value = from;
		});
		const p = this.post.uniforms, g = { exposure: 1, bloom: .5, vignette: .35, grain: .03, saturation: 1.05, contrast: 1.05, warmth: 0, fade: 1, streak: 0, lift: [0, 0, 0], gain: [1, 1, 1], ...show.grade?.(time) };
		for (const k in g) if (Array.isArray(g[k])) p[k].value.fromArray(g[k]); else p[k].value = g[k];
		p.a.value = this.sum.texture; p.seed.value = n % 97; p.fade.value = clamp(g.fade);
		this.draw(this.post, null);
		const blob = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('the picture could not be read back')), type, .96));
		if (!show.overlay) return blob(r.domElement);
		const c = this.page ??= Object.assign(document.createElement('canvas'), { width, height }), x = c.getContext('2d');
		x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(r.domElement, 0, 0); const k = Math.min(width, height) / 1080; x.scale(k, k);
		show.overlay(x, time, width / k, height / k);       // lettering in units of 1080 across the short side
		return blob(c);
	}
}
