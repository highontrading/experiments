import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { halton } from './util.js';
import { Fog, Rain, lampUniforms, updateLamps } from './atmosphere.js';

const SHUTTER = 0.5;    // 180 degree shutter

const target = (w, h, depth, type = THREE.HalfFloatType) => {
	const rt = new THREE.WebGLRenderTarget(w, h, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
	if (depth) {
		rt.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
		rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter;
	}
	return rt;
};
const quad = (fragmentShader, uniforms, extra = {}) => new FullScreenQuad(new THREE.ShaderMaterial({
	uniforms, depthTest: false, depthWrite: false, ...extra,
	vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }',
	fragmentShader: 'varying vec2 vUv;\n' + fragmentShader,
}));

/**
 * An offline film camera on top of WebGLRenderer. Each finished frame is the average of many
 * passes that differ in time, lens position, sub-pixel offset and lamp position, which gives
 * true motion blur, depth of field, soft shadows and glossy reflections.
 */
export class FilmCamera {
	constructor(renderer, scene, width, height) {
		Object.assign(this, { renderer, scene, width, height });
		const w2 = width >> 1, h2 = height >> 1;
		this.main = target(width, height, true);
		this.fogMain = target(w2, h2);
		this.fogSoft = target(w2, h2);
		this.mirror = target(w2, h2, true);
		this.fogMirror = target(w2 >> 1, h2 >> 1);
		this.mirrorLit = target(w2, h2);
		this.sum = target(width, height, false, THREE.FloatType);
		this.bloom = [];
		for (let i = 1; i <= 6; i++) this.bloom.push([target(width >> i, height >> i), target(width >> i, height >> i)]);

		this.lamp = lampUniforms();
		this.fog = new Fog(this.lamp);
		this.fogQuad = new FullScreenQuad(this.fog.material);
		this.rain = new Rain(this.lamp);
		this.rainScene = new THREE.Scene();
		this.rainScene.add(this.rain.mesh);

		this.join = quad(/* glsl */`
			uniform sampler2D colour, fog; uniform vec2 shift;
			void main() {
				vec4 f = texture2D( fog, vUv + shift );
				gl_FragColor = vec4( min( texture2D( colour, vUv ).rgb, vec3( 400. ) ) * f.a + f.rgb, 1. );
			}`, { colour: { value: null }, fog: { value: null }, shift: { value: new THREE.Vector2() } });
		// Averages each 4x4 block of the fog's ordered offsets.
		this.soften = quad(/* glsl */`
			uniform sampler2D colour; uniform float side;
			void main() {
				vec2 px = side / vec2( textureSize( colour, 0 ) );
				gl_FragColor = .25 * ( texture2D( colour, vUv + px * vec2( -1.5, -1.5 ) ) + texture2D( colour, vUv + px * vec2( .5, -1.5 ) )
					+ texture2D( colour, vUv + px * vec2( -1.5, .5 ) ) + texture2D( colour, vUv + px * .5 ) );
			}`, { colour: { value: null }, side: { value: 1 } });
		this.add = quad(/* glsl */`
			uniform sampler2D colour; uniform float weight;
			void main() { gl_FragColor = vec4( texture2D( colour, vUv ).rgb * weight, 1. ); }`,
		{ colour: { value: null }, weight: { value: 1 } },
		{ blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
		this.lit = target(width, height);
		this.blur = quad(/* glsl */`
			uniform sampler2D colour; uniform vec2 step_;
			void main() {
				vec3 c = texture2D( colour, vUv ).rgb * .2042;
				c += ( texture2D( colour, vUv + step_ * 1.4118 ).rgb + texture2D( colour, vUv - step_ * 1.4118 ).rgb ) * .3012;
				c += ( texture2D( colour, vUv + step_ * 3.2941 ).rgb + texture2D( colour, vUv - step_ * 3.2941 ).rgb ) * .0967;
				gl_FragColor = vec4( c, 1. );
			}`, { colour: { value: null }, step_: { value: new THREE.Vector2() } });
		this.develop = quad(DEVELOP, {
			colour: { value: null }, exposure: { value: 1 }, frame: { value: 0 }, fade: { value: 1 },
			resolution: { value: new THREE.Vector2(width, height) },
			...Object.fromEntries(this.bloom.map((b, i) => [`bloom${i}`, { value: b[0].texture }])),
		});

		this.camera = new THREE.PerspectiveCamera(30, width / height, 0.12, 140);
		this.mirrorCamera = new THREE.PerspectiveCamera(30, width / height, 0.12, 140);
		this.mirrorCamera.matrixAutoUpdate = true;
		this.reflection = { map: { value: this.mirrorLit.texture }, depth: { value: this.mirror.depthTexture },
			matrix: { value: new THREE.Matrix4() }, unproject: { value: new THREE.Matrix4() }, seed: { value: 0 }, time: { value: 0 } };
		this.pinhole = this.camera.clone();
		this.blind = new THREE.PerspectiveCamera(1, 1, 0.001, 0.002);
		this.blindTarget = target(1, 1);
		this.clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.01)];
	}

	pass(q, to) { this.renderer.setRenderTarget(to); q.render(this.renderer); }

	/** Point the camera, with the lens sample (ox, oy) in metres and sub-pixel shift (px, py). */
	aim({ eye, target: at, focus }, fov, ox, oy, px, py) {
		const c = this.camera;
		c.fov = fov;
		c.position.copy(eye);
		c.lookAt(at);
		c.updateProjectionMatrix();
		c.updateMatrixWorld(true);
		// Reflected view, taken from the centre of the lens.
		const m = this.mirrorCamera;
		m.fov = fov * 1.06;              // slightly wider so distorted lookups stay inside
		m.position.set(eye.x, -eye.y, eye.z);
		m.up.set(0, 1, 0);
		m.lookAt(at.x, -at.y, at.z);
		m.updateProjectionMatrix();
		m.updateMatrixWorld(true);
		this.reflection.matrix.value.copy(m.projectionMatrix).multiply(m.matrixWorldInverse);
		this.reflection.unproject.value.copy(this.reflection.matrix.value).invert();

		this.pinhole.copy(c);            // rain is drawn from the lens centre and blurred by its own focus
		const e = c.matrixWorld.elements, P = c.projectionMatrix.elements;
		c.position.x += e[0] * ox + e[4] * oy;
		c.position.y += e[1] * ox + e[5] * oy;
		c.position.z += e[2] * ox + e[6] * oy;
		P[8] = -P[0] * ox / focus + px * 2 / this.width;
		P[9] = -P[5] * oy / focus + py * 2 / this.height;
		c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
		c.updateMatrixWorld(true);
	}

	/**
	 * Render one finished frame to the canvas.
	 * world.setTime(t, shot, lampJitter) moves everything; shot supplies the camera.
	 */
	expose(world, shot, time, frame, samples, fps) {
		const { renderer, scene, camera } = this;
		renderer.autoClear = false;
		renderer.setRenderTarget(this.sum);
		renderer.setClearColor(0x000000, 0);
		renderer.clear();
		for (let s = 0; s < samples; s++) {
			const n = s + 1 + (frame % 32) * 7;
			const slice = SHUTTER / fps / samples;
			const t0 = time + s * slice, t = t0 + slice * halton(n, 7);
			const r = shot.aperture * Math.sqrt(halton(n, 2)), a = 2 * Math.PI * halton(n, 3);
			const turn = 2 * Math.PI * halton(n, 11), rad = 0.07 * Math.sqrt(halton(n, 13));
			this.fog.uniforms.clearing.value = shot.clearing;
			this.fog.uniforms.night.value = shot.night;
			// Lamps take turns to move and redraw their shadows, which halves the shadow work.
			const jitter = world.lamps.map((l, i) => {
				l.shadow.needsUpdate = s === 0 || (s + i) % 2 === 0;
				return l.shadow.needsUpdate ? new THREE.Vector3(rad * Math.cos(turn + i), rad * Math.sin(turn + i), 0) : null;
			});
			world.setTime(t, shot, jitter);
			this.aim(shot.camera(t), shot.fov, r * Math.cos(a), r * Math.sin(a), halton(n, 5) - 0.5, halton(n, 7) - 0.5);
			this.reflection.seed.value = n * 0.618;
			this.reflection.time.value = t;

			// A render that sees nothing still refreshes the shadow maps, with every caster present.
			renderer.shadowMap.needsUpdate = true;
			renderer.setRenderTarget(this.blindTarget);
			renderer.render(scene, this.blind);

			renderer.clippingPlanes = this.clip;
			world.beforeMirror();
			renderer.setRenderTarget(this.mirror);
			renderer.clear();
			renderer.render(scene, this.mirrorCamera);
			renderer.clippingPlanes = [];
			world.afterMirror();
			updateLamps(this.lamp, world.lamps);
			this.fog.set(this.mirrorCamera, this.mirrorCamera.position, this.mirror.depthTexture, t, s, frame, true);
			this.pass(this.fogQuad, this.fogMirror);
			this.join.material.uniforms.colour.value = this.mirror.texture;
			this.join.material.uniforms.fog.value = this.fogMirror.texture;
			this.join.material.uniforms.shift.value.set(0, 0);
			this.pass(this.join, this.mirrorLit);

			renderer.setRenderTarget(this.main);
			renderer.clear();
			renderer.render(scene, camera);
			this.fog.set(camera, camera.position, this.main.depthTexture, t, s + 0.5, frame, false);
			this.pass(this.fogQuad, this.fogMain);
			this.soften.material.uniforms.colour.value = this.fogMain.texture;
			this.soften.material.uniforms.side.value = s % 2 ? 1 : -1;
			this.pass(this.soften, this.fogSoft);

			const u = this.join.material.uniforms;
			u.colour.value = this.main.texture;
			u.fog.value = this.fogSoft.texture;
			this.pass(this.join, this.lit);
			// Each drop is drawn along its whole path for the exposure.
			this.rain.set(this.pinhole, this.main.depthTexture, time, time + SHUTTER / fps, this.width, this.height, shot.aperture, shot.camera(t).focus);
			renderer.setRenderTarget(this.lit);
			renderer.render(this.rainScene, this.pinhole);
			this.add.material.uniforms.colour.value = this.lit.texture;
			this.add.material.uniforms.weight.value = 1 / samples;
			this.pass(this.add, this.sum);
		}
		this.finish(shot, time, frame, world.fade(time));
	}

	/** Bloom, grade and grain. */
	finish(shot, time, frame, fade) {
		let from = this.sum.texture;
		for (const [a, b] of this.bloom) {
			this.blur.material.uniforms.colour.value = from;
			this.blur.material.uniforms.step_.value.set(1 / a.width, 0);
			this.pass(this.blur, b);
			this.blur.material.uniforms.colour.value = b.texture;
			this.blur.material.uniforms.step_.value.set(0, 1 / a.height);
			this.pass(this.blur, a);
			from = a.texture;
		}
		const d = this.develop.material.uniforms;
		d.colour.value = this.sum.texture;
		d.exposure.value = shot.exposure(time);
		d.frame.value = frame;
		d.fade.value = fade;
		this.pass(this.develop, null);
	}
}

const DEVELOP = /* glsl */`
	uniform sampler2D colour, bloom0, bloom1, bloom2, bloom3, bloom4, bloom5;
	uniform vec2 resolution;
	uniform float exposure, frame, fade;

	// AgX, after Troy Sobotka and the Filament / three.js port.
	vec3 agx( vec3 c ) {
		const mat3 to2020 = mat3( .6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956 );
		const mat3 from2020 = mat3( 1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187 );
		const mat3 inset = mat3( .856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859 );
		const mat3 outset = mat3( 1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405 );
		c = inset * ( to2020 * c );
		c = clamp( ( log2( max( c, 1e-10 ) ) + 12.47393 ) / 16.5, 0., 1. );
		vec3 x2 = c * c, x4 = x2 * x2;
		c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
		// A denser print: more contrast and a little more colour than plain AgX.
		c = pow( max( c, 0. ), vec3( 1.22 ) );
		c = mix( vec3( dot( c, vec3( .2126, .7152, .0722 ) ) ), c, 1.18 );
		c = pow( max( outset * c, 0. ), vec3( 2.2 ) );
		return clamp( from2020 * c, 0., 1. );
	}
	float hash( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
	float grainAt( vec2 p, float s ) {
		vec2 i = floor( p ), f = fract( p );
		return mix( mix( hash( vec3( i, s ) ), hash( vec3( i + vec2( 1, 0 ), s ) ), f.x ),
			mix( hash( vec3( i + vec2( 0, 1 ), s ) ), hash( vec3( i + 1., s ) ), f.x ), f.y ) - .5;
	}
	void main() {
		vec2 c = vUv - .5;
		float r2 = dot( c * vec2( .75, 1. ), c * vec2( .75, 1. ) );
		vec2 fringe = c * r2 * .0016;
		vec3 x = vec3( texture2D( colour, vUv + fringe ).r, texture2D( colour, vUv ).g, texture2D( colour, vUv - fringe ).b );
		vec3 halo = texture2D( bloom0, vUv ).rgb * .10 + texture2D( bloom1, vUv ).rgb * .16 + texture2D( bloom2, vUv ).rgb * .20
			+ texture2D( bloom3, vUv ).rgb * .22 + texture2D( bloom4, vUv ).rgb * .18 + texture2D( bloom5, vUv ).rgb * .14;
		x = mix( x, halo * vec3( 1.06, 1., .93 ), .10 );
		x *= exposure * ( 1. - .95 * r2 );
		x = agx( x );
		x = mix( 12.92 * x, 1.055 * pow( max( x, 1e-6 ), vec3( 1. / 2.4 ) ) - .055, step( .0031308, x ) );
		float luma = dot( x, vec3( .3, .6, .1 ) );
		float g = grainAt( gl_FragCoord.xy * .72 * 1920. / resolution.y, mod( frame, 251. ) ) + .5 * grainAt( gl_FragCoord.xy * .36 * 1920. / resolution.y, mod( frame, 251. ) + 300. );
		x += g * mix( .030, .052, smoothstep( 0., .25, luma ) * ( 1. - smoothstep( .6, 1., luma ) ) );
		gl_FragColor = vec4( x * fade, 1. );
	}`;
