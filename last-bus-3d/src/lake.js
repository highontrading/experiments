import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { FilmCamera } from './film.js';
import { PASS, halton } from './util.js';

const SHUTTER = .5, GLOWS = 12;

/** Light lost per metre of lake water and of night air. */
export const WATER = new THREE.Vector3(.125, .062, .072), AIR = new THREE.Vector3(.0042, .0046, .0052);

/** Slope of the lake surface: a calm night with small, slow ripples. */
export const RIPPLES = /* glsl */`
	float wh( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
	vec3 wn( vec2 p ) {                                    // value noise and its gradient
		vec2 i = floor( p ), f = fract( p ), u = f * f * ( 3. - 2. * f ), d = 6. * f * ( 1. - f );
		float a = wh( i ), b = wh( i + vec2( 1, 0 ) ), c = wh( i + vec2( 0, 1 ) ), e = wh( i + 1. );
		return vec3( mix( mix( a, b, u.x ), mix( c, e, u.x ), u.y ), d * ( u.yx * ( a - b - c + e ) + vec2( b, c ) - a ) );
	}
	vec2 slope( vec2 p, float t ) {
		vec2 s = vec2( 0. );
		float calm = .35 + 1.3 * smoothstep( .35, .75, wn( p * .035 + t * .01 ).x );        // cat's paws of wind
		s += .050 * wn( p * vec2( .55, .9 ) + vec2( .12, .35 ) * t ).yz;
		s += .034 * wn( p * vec2( 1.7, 2.6 ) + vec2( -.3, .62 ) * t + 7. ).yz * calm;
		s += .020 * wn( p * vec2( 5.1, 6.9 ) + vec2( .7, 1.1 ) * t + 3. ).yz * calm;
		return s;
	}`;

/** Light scattered towards the eye along a straight path through water or air. */
const SCATTER = /* glsl */`
	uniform vec4 glowAt[ ${GLOWS} ];          // place, and cosine of the cone (-1 shines everywhere)
	uniform vec3 glowColor[ ${GLOWS} ], glowDir[ ${GLOWS} ];
	uniform vec3 sigma, ambient;
	uniform float seed, time, murk;
	float ch( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * .1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
	float cn( vec3 p ) {
		vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f );
		vec2 e = vec2( 0, 1 ); float z = i.z * 57.3, w = z + 57.3;
		return mix( mix( mix( ch( i.xy + z ), ch( i.xy + e.yx + z ), f.x ), mix( ch( i.xy + e + z ), ch( i.xy + 1. + z ), f.x ), f.y ),
			mix( mix( ch( i.xy + w ), ch( i.xy + e.yx + w ), f.x ), mix( ch( i.xy + e + w ), ch( i.xy + 1. + w ), f.x ), f.y ), f.z );
	}
	vec3 scatter( vec3 from, vec3 ray, float far, float jitter ) {
		vec3 sum = vec3( 0. );
		for ( int g = 0; g < ${GLOWS}; g ++ ) {
			if ( glowColor[ g ].g <= 0. ) continue;
			vec3 to = glowAt[ g ].xyz - from;
			float mid = dot( to, ray ), gap = max( length( to - ray * mid ), .05 );
			float a = atan( - mid / gap ), b = atan( ( far - mid ) / gap );
			// A clear lamp in clear air changes so little along the ray that one jittered step is enough; beams and cloudy water need more.
			int steps = glowAt[ g ].w > -.99 ? 4 : murk > 0. ? 3 : 1;
			for ( int s = 0; s < steps; s ++ ) {
				float along = gap * tan( mix( a, b, ( float( s ) + fract( jitter + float( g ) * .37 ) ) / float( steps ) ) ), t = mid + along;
				vec3 p = from + ray * t, away = p - glowAt[ g ].xyz;
				float r = length( away ), c = dot( away / r, glowDir[ g ] );
				float cone = glowAt[ g ].w < -.99 ? 1. : smoothstep( glowAt[ g ].w - .03, min( glowAt[ g ].w + .10, 1. ), c );
				float cloud = murk > 0. ? mix( 1., .35 + 1.3 * cn( p * .9 + vec3( .05, .02, .04 ) * time ), murk ) : 1.;
				sum += glowColor[ g ] * cone * cloud * exp( - sigma * ( r + t ) ) * ( b - a ) / gap / float( steps );
			}
		}
		return sum * sigma * .0796 * .8;
	}`;

const shade = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false,
	vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader }));

/**
 * The film camera for scenes on, over and under the lake (the surface is y = 0).
 * world: { lamps, air, under, water, glows: { air: [..], water: [..] }, setTime(t, shot, pass, passes) }
 * `air` and `under` are the groups above and below the surface. A glow is { at, color, dir?, cone? }.
 */
export class LakeCamera extends FilmCamera {
	constructor(renderer, scene, width, height) {
		super(renderer, scene, width, height);
		const w2 = width >> 1, h2 = height >> 1;
		const deep = new THREE.WebGLRenderTarget(w2, h2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
		deep.depthTexture = new THREE.DepthTexture(w2, h2, THREE.FloatType);
		deep.depthTexture.minFilter = deep.depthTexture.magFilter = THREE.NearestFilter;
		this.deep = deep;
		this.deepLit = deep.clone(); this.deepLit.depthTexture = null; this.deepLit.depthBuffer = false;
		this.haze = {
			colour: { value: null }, depth: { value: null }, unproject: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() },
			glowAt: { value: Array.from({ length: GLOWS }, () => new THREE.Vector4()) }, glowColor: { value: Array.from({ length: GLOWS }, () => new THREE.Vector3()) },
			glowDir: { value: Array.from({ length: GLOWS }, () => new THREE.Vector3()) }, sigma: { value: AIR }, ambient: { value: new THREE.Vector3() },
			seed: { value: 0 }, time: { value: 0 }, murk: { value: 0 }, squash: { value: 1 }, entry: { value: 0 },
		};
		this.hazeQuad = shade(this.haze, /* glsl */`
			varying vec2 vUv;
			uniform sampler2D colour; uniform highp sampler2D depth;
			uniform mat4 unproject; uniform vec3 eye; uniform float squash, entry;
			${SCATTER}
			void main() {
				float z = textureLod( depth, vUv, 0. ).r;
				vec4 h = unproject * vec4( vUv * 2. - 1., z * 2. - 1., 1. );
				vec3 at = h.xyz / h.w, from = eye, base = min( texture2D( colour, vUv ).rgb, vec3( 400. ) );
				if ( entry > .5 ) {                            // seen through the surface: start where the ray goes in, and undo the squashed depth
					vec3 r = at - eye;
					if ( r.y >= 0. ) { gl_FragColor = vec4( 0., 0., 0., 1. ); return; }
					from = eye - r * eye.y / r.y; at.y /= squash; from.y = 0.;
				}
				vec3 ray = at - from; float far = max( length( ray ), 1e-3 ); ray /= far;
				bool open = z > .999999;
				if ( entry < .5 && sigma.x < .05 ) far = min( far, 900. );
				float jitter = fract( ch( gl_FragCoord.xy + fract( seed * 7.13 ) * 91. ) + seed );
				vec3 pass_ = exp( - sigma * far );
				float down = entry > .5 ? max( - from.y - ray.y * min( far, 8. ), 0. ) * .5 : max( - from.y - ray.y * min( far, 8. ) * .5, 0. );
				vec3 sky = ambient * ( sigma.x > .05 ? exp( - sigma * .8 * down ) : vec3( 1. ) );
				gl_FragColor = vec4( ( open && sigma.x < .05 ? base : base * pass_ + sky * ( 1. - pass_ ) ) + scatter( from, ray, far, jitter ), 1. );
			}`);
		this.surface = { mirror: { value: this.mirrorLit.texture }, deep: { value: this.deepLit.texture }, mirrorMatrix: { value: new THREE.Matrix4() },
			view: { value: new THREE.Matrix4() }, time: { value: 0 }, seed: { value: 0 } };
		this.black = new THREE.Vector3();
	}

	/** Run light through the medium: colour + depth of `from` seen by `camera`, into `to`. */
	fill(from, camera, to, glows, { sigma, ambient, murk = 0, entry = false, squash = 1, seed, time }) {
		const u = this.haze;
		u.colour.value = from.texture; u.depth.value = from.depthTexture;
		u.unproject.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert();
		u.eye.value.setFromMatrixPosition(camera.matrixWorld);
		u.sigma.value = sigma; u.ambient.value = ambient; u.murk.value = murk; u.entry.value = entry ? 1 : 0; u.squash.value = squash;
		u.seed.value = seed * .618034 % 1; u.time.value = time;
		for (let i = 0; i < GLOWS; i++) {
			const g = glows[i];
			if (!g) { u.glowColor.value[i].set(0, 0, 0); continue; }
			u.glowAt.value[i].set(g.at.x, g.at.y, g.at.z, g.cone ?? -1); u.glowColor.value[i].copy(g.color); u.glowDir.value[i].copy(g.dir ?? this.black);
		}
		this.pass(this.hazeQuad, to);
	}

	expose(world, shot, time, frame, samples, fps) {
		const { renderer, scene, camera } = this;
		renderer.autoClear = false;
		renderer.setRenderTarget(this.sum); renderer.setClearColor(0x000000, 0); renderer.clear();
		const air = AIR.clone().multiplyScalar(world.mist ?? 1), water = WATER.clone().multiplyScalar(world.thick ?? 1);     // mist and cloudy water
		for (let s = 0; s < samples; s++) {
			const n = s + 1 + (frame % 32) * 7, t = time + (s + halton(n, 7)) * SHUTTER / fps / samples;
			const r = shot.aperture * Math.sqrt(halton(n, 2)), a = 2 * Math.PI * halton(n, 3);
			PASS.n = s;
			world.setTime(t, shot, s, samples);
			world.lamps.forEach(({ light, home, size }, i) => {
				const k = s + 1 + i * 17, y = 1 - 2 * halton(k, 5), turn = 2 * Math.PI * halton(k, 11), q = Math.sqrt(1 - y * y) * size;
				if (size.length) light.position.set(home.x + size[0] * (2 * halton(k, 2) - 1), home.y + size[1] * y, home.z + size[2] * (2 * halton(k, 11) - 1));
				else light.position.set(home.x + q * Math.cos(turn), home.y + y * size, home.z + q * Math.sin(turn));
			});
			this.aim(shot.camera(t), shot.fov, r * Math.cos(a), r * Math.sin(a), halton(n, 5) - .5, halton(n, 7) - .5);
			for (const c of [camera, this.mirrorCamera]) { c.near = shot.near ?? .15; c.far = 1200; }
			const seed = s + frame * 3.1;
			this.surface.time.value = t; this.surface.seed.value = seed;
			renderer.shadowMap.needsUpdate = true;
			const draw = (from, to) => { renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, from); };
			if (world.nowater) {                                       // a room or a road: only the air between the lens and the walls
				world.under.visible = world.ceiling.visible = world.water.visible = false; world.air.visible = true;
				draw(camera, this.main);
				this.fill(this.main, camera, this.lit, world.glows.air, { sigma: air, ambient: world.airLight, murk: world.dust ?? 0, seed, time: t });
			} else if (camera.position.y > 0) {
				if (s % 2 === 0) {                                      // the ripples blur these two, so every second exposure can share them
					world.under.visible = world.ceiling.visible = false; world.air.visible = true; world.water.visible = false;
					renderer.clippingPlanes = this.clip;
					draw(this.mirrorCamera, this.mirror);
					renderer.clippingPlanes = [];
					this.fill(this.mirror, this.mirrorCamera, this.mirrorLit, world.glows.air, { sigma: air, ambient: world.airLight, seed, time: t });
					world.under.visible = true; world.air.visible = !!world.single;
					world.under.scale.y = .75; world.under.updateMatrixWorld(true);        // depth looks shallower from above
					renderer.shadowMap.needsUpdate = true;
					draw(camera, this.deep);
					this.fill(this.deep, camera, this.deepLit, world.glows.water, { sigma: water, ambient: world.waterLight, murk: 1, entry: true, squash: .75, seed, time: t });
					this.surface.mirrorMatrix.value.copy(this.reflection.matrix.value);
					this.surface.view.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
				}
				world.under.visible = false; world.air.visible = world.water.visible = true; world.under.scale.y = 1;
				renderer.shadowMap.needsUpdate = s % 2 === 1;
				draw(camera, this.main);
				this.fill(this.main, camera, this.lit, world.glows.air, { sigma: air, ambient: world.airLight, seed: seed + .5, time: t });
			} else {
				world.under.visible = world.ceiling.visible = true; world.air.visible = !!world.single; world.water.visible = false;
				draw(camera, this.main);
				this.fill(this.main, camera, this.lit, world.glows.water, { sigma: water, ambient: world.waterLight, murk: world.murk ?? 1, seed, time: t });
			}
			this.add.material.uniforms.colour.value = this.lit.texture;
			this.add.material.uniforms.weight.value = 1 / samples;
			this.pass(this.add, this.sum);
		}
		this.finish(shot, time, frame, world.fade?.(time) ?? 1);
	}

	/** The surface seen from above: a mirror that lets light through where you look steeply down. */
	waterMesh(size = 900) {
		return new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
			uniforms: this.surface,
			vertexShader: 'varying vec3 vWorld; void main() { vWorld = ( modelMatrix * vec4( position, 1. ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vWorld, 1. ); }',
			fragmentShader: /* glsl */`
				varying vec3 vWorld;
				uniform sampler2D mirror, deep; uniform mat4 mirrorMatrix, view; uniform float time, seed;
				${RIPPLES}
				void main() {
					vec3 look = vWorld - cameraPosition; float dist = length( look ); look /= dist;
					// Ripples too small to see far away become roughness: each pass tilts the surface a little differently.
					float spread = .010 + .022 * smoothstep( 15., 120., dist );
					vec2 g = vec2( wh( gl_FragCoord.xy + seed * 17.3 ), wh( gl_FragCoord.yx + seed * 31.7 + 5. ) ) - .5;
					vec2 k = slope( vWorld.xz, time ) * mix( 1., .35, smoothstep( 20., 160., dist ) ) + g * spread * 2.;
					vec3 n = normalize( vec3( - k.x, 1., - k.y ) );
					vec3 up = reflect( look, n ); up.y = abs( up.y );
					vec4 q = mirrorMatrix * vec4( vWorld + up * ( 6. + dist * .35 ), 1. );
					vec3 above = texture2D( mirror, clamp( q.xy / q.w * .5 + .5, .001, .999 ) ).rgb;
					float c = clamp( dot( - look, n ), 0., 1. ), f = .02 + .98 * pow( 1. - c, 5. );
					vec4 d = view * vec4( vWorld + vec3( k.x, 0., k.y ) * min( 2.4, dist * .2 ), 1. );
					vec3 below = texture2D( deep, clamp( d.xy / d.w * .5 + .5, .001, .999 ) ).rgb;
					gl_FragColor = vec4( mix( below * .97, above, f ), 1. );
				}` }));
	}

	/** The surface seen from below: the night sky squeezed into a bright round window, dark water mirrored around it. */
	ceilingMesh(sky = [.10, .20, .21], size = 400) {
		return new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
			uniforms: { ...this.surface, sky: { value: new THREE.Vector3(...sky) } },
			vertexShader: 'varying vec3 vWorld; void main() { vWorld = ( modelMatrix * vec4( position, 1. ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vWorld, 1. ); }',
			fragmentShader: /* glsl */`
				varying vec3 vWorld; uniform vec3 sky; uniform float time;
				${RIPPLES}
				void main() {
					vec3 look = normalize( vWorld - cameraPosition );
					vec2 k = slope( vWorld.xz * 1.4, time * 1.4 ) * 2.6;
					float c = dot( look, normalize( vec3( k.x, 1., k.y ) ) );
					float inside = smoothstep( .655, .72, c );
					gl_FragColor = vec4( sky * ( .10 + inside * ( .7 + 1.6 * pow( max( c - .66, 0. ) / .34, 2. ) ) ), 1. );
				}` }));
	}
}
