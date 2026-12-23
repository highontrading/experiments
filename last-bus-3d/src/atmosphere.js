import * as THREE from 'three';
import { rng } from './util.js';

/** Fog extinction per metre: visibility of roughly 90 m. */
export const FOG = 0.034;
const AMBIENT = new THREE.Vector3(0.0105, 0.0165, 0.0225);   // clouded night sky

// Headlight beams lose energy in the fog before they reach a surface.
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace(
	'light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );',
	`light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay ) * exp( - ${FOG} * lightDistance );`);

/** Tileable 3D noise for drifting fog banks. */
function noiseVolume(n = 32) {
	const rand = rng(7), out = new Uint8Array(n ** 3);
	const layers = [4, 8, 16].map(p => ({ p, v: Float32Array.from({ length: p ** 3 }, rand) }));
	const at = ({ p, v }, x, y, z) => {
		const f = [x, y, z].map(c => c / n * p), i = f.map(Math.floor), u = f.map((c, k) => { const t = c - i[k]; return t * t * (3 - 2 * t); });
		let s = 0;
		for (let c = 0; c < 8; c++) {
			const d = [c & 1, c >> 1 & 1, c >> 2];
			const w = d.reduce((a, b, k) => a * (b ? u[k] : 1 - u[k]), 1);
			s += w * v[((i[0] + d[0]) % p) + ((i[1] + d[1]) % p) * p + ((i[2] + d[2]) % p) * p * p];
		}
		return s;
	};
	for (let z = 0, o = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, o++) {
		out[o] = 255 * (at(layers[0], x, y, z) * .55 + at(layers[1], x, y, z) * .29 + at(layers[2], x, y, z) * .16);
	}
	const t = new THREE.Data3DTexture(out, n, n, n);
	t.format = THREE.RedFormat;
	t.minFilter = t.magFilter = THREE.LinearFilter;
	t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
	t.unpackAlignment = 1;
	t.needsUpdate = true;
	return t;
}

/** Uniforms describing both headlights, shared by the fog and the rain. */
export function lampUniforms() {
	return {
		lampPos: { value: [new THREE.Vector3(), new THREE.Vector3()] },
		lampMatrix: { value: [new THREE.Matrix4(), new THREE.Matrix4()] },
		lampColor: { value: new THREE.Vector3() },
		lampShadow0: { value: null }, lampShadow1: { value: null },
		lampBeam: { value: null },
	};
}

export function updateLamps(u, lamps) {
	lamps.forEach((l, i) => {
		u.lampPos.value[i].setFromMatrixPosition(l.matrixWorld);
		u.lampMatrix.value[i].copy(l.shadow.matrix);
		u[`lampShadow${i}`].value = l.shadow.map.depthTexture;
	});
	const { color, intensity } = lamps[0];
	u.lampColor.value.set(color.r, color.g, color.b).multiplyScalar(intensity);
	u.lampBeam.value = lamps[0].map;
}

export const LAMP_GLSL = /* glsl */`
	uniform vec3 lampPos[ 2 ];
	uniform mat4 lampMatrix[ 2 ];
	uniform vec3 lampColor;
	uniform highp sampler2D lampShadow0;
	uniform highp sampler2D lampShadow1;
	uniform sampler2D lampBeam;

	// Beam pattern times shadow at a point, without distance falloff.
	vec3 lampAt( int i, vec3 p ) {
		vec4 c = lampMatrix[ i ] * vec4( p, 1. );
		if ( c.w <= 0. ) return vec3( 0. );
		c.xyz /= c.w;
		if ( any( greaterThan( abs( c.xy - .5 ), vec2( .5 ) ) ) ) return vec3( 0. );
		float d = i == 0 ? textureLod( lampShadow0, c.xy, 0. ).r : textureLod( lampShadow1, c.xy, 0. ).r;
		if ( c.z - 2e-5 > d ) return vec3( 0. );
		return textureLod( lampBeam, c.xy, 0. ).rgb;
	}
	float hg( float mu, float g ) {
		return ( 1. - g * g ) / ( 12.566 * pow( 1. + g * g - 2. * g * mu, 1.5 ) );
	}
`;

/** Full-screen pass: single scattering of the headlights plus the ambient night glow. */
export class Fog {
	constructor(lampU) {
		this.uniforms = {
			...lampU,
			depth: { value: null }, unproject: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() },
			noise: { value: noiseVolume() }, time: { value: 0 }, seed: { value: 0 }, frame: { value: 0 }, mirror: { value: 0 },
			ambient: { value: AMBIENT }, night: { value: 1 }, clearing: { value: 0 },
		};
		this.material = new THREE.ShaderMaterial({
			uniforms: this.uniforms, depthTest: false, depthWrite: false,
			vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }',
			fragmentShader: /* glsl */`
				precision highp sampler3D;
				varying vec2 vUv;
				uniform highp sampler2D depth;
				uniform mat4 unproject;
				uniform vec3 eye, ambient;
				uniform sampler3D noise;
				uniform float time, seed, frame, mirror, night, clearing;
				${LAMP_GLSL}
				const float SIGMA = ${FOG};
				float hash( vec2 p ) {
					vec3 q = fract( vec3( p.xyx ) * .1031 );
					q += dot( q, q.yzx + 33.33 );
					return fract( ( q.x + q.y ) * q.z );
				}
				float density( vec3 p ) {
					vec3 q = p * vec3( .10, .17, .10 ) + vec3( .035, -.012, .02 ) * time;
					float n = texture( noise, q ).r * .65 + texture( noise, q * 2.7 + .4 ).r * .35;
					return ( .15 + 2.6 * smoothstep( .28, .78, n ) ) * ( 1. + 1.1 * exp( -1.5 * max( p.y, 0. ) ) );
				}
				void main() {
					float z = textureLod( depth, vUv, 0. ).r;
					vec4 h = unproject * vec4( vUv * 2. - 1., z * 2. - 1., 1. );
					vec3 ray = h.xyz / h.w - eye;
					float far = length( ray );
					ray /= far;
					far = min( far, 95. );
					// The mirrored camera sits under the road: its fog starts at the road surface.
					float near = mirror > .5 ? clamp( - eye.y / max( ray.y, 1e-4 ), 0., far ) : .05;
					// Ordered 4x4 offsets, which the join pass averages away, stepped evenly over the passes of a frame.
					ivec2 cell = ivec2( gl_FragCoord.xy ) & 3;
					float order = float( ( ( ( cell.x ^ cell.y ) & 1 ) << 3 ) | ( ( cell.y & 1 ) << 2 ) | ( ( ( cell.x ^ cell.y ) & 2 ) ) | ( ( cell.y & 2 ) >> 1 ) );
					float jitter = fract( ( order + hash( gl_FragCoord.xy + frame * 61.7 ) ) / 16. + seed );

					vec3 glow = vec3( 0. );
					for ( int l = 0; l < 2; l ++ ) {
						// Equi-angular sampling puts the samples where the beam is brightest.
						float mid = dot( lampPos[ l ] - eye, ray );
						float gap = max( length( eye + ray * mid - lampPos[ l ] ), .03 );
						float a = atan( ( near - mid ) / gap ), b = atan( ( far - mid ) / gap );
						for ( int s = 0; s < STEPS; s ++ ) {
							float xi = ( float( s ) + fract( jitter + float( l ) * .5 ) ) / float( STEPS );
							float along = gap * tan( mix( a, b, xi ) );
							float t = mid + along;
							vec3 p = eye + ray * t;
							vec3 lit = lampAt( l, p );
							if ( lit.r <= 0. ) continue;
							float r = sqrt( gap * gap + along * along );
							float mu = dot( ( p - lampPos[ l ] ) / r, - ray );
							float phase = .80 * hg( mu, .80 ) + .20 * .0796;
							glow += lit * density( p ) * smoothstep( 0., 1., t / clearing ) * phase * exp( - SIGMA * ( r + t - near ) ) * ( b - a ) / gap;
						}
					}
					glow *= lampColor * SIGMA * ALBEDO / float( STEPS );

					float bank = 0.;
					for ( int s = 0; s < 4; s ++ ) {
						float t = near - log( 1. - .92 * ( float( s ) + jitter ) / 4. ) / SIGMA;
						bank += t < far ? density( eye + ray * t ) : 0.;
					}
					float sky = .75 + .55 * smoothstep( -.05, .5, ray.y );
					vec3 haze = ambient * night * sky * bank * .25 * .75;
					gl_FragColor = vec4( glow + haze, exp( - SIGMA * ( far - near ) ) * step( z, .999999 ) );
				}`,
			defines: { STEPS: 7, ALBEDO: '.30' },
		});
	}

	set(camera, eye, depth, time, seed, frame, mirror) {
		const u = this.uniforms;
		u.unproject.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert();
		u.eye.value.copy(eye);
		u.depth.value = depth;
		u.time.value = time;
		u.seed.value = (seed * 0.618034) % 1;
		u.frame.value = frame;
		u.mirror.value = mirror ? 1 : 0;
	}
}

/** Falling drops and the droplets they kick up, drawn as motion-blurred slivers lit by the headlights. */
export class Rain {
	constructor(lampU, { drops = 26000, splashes = 1500, perSplash = 5 } = {}) {
		const count = drops + splashes * perSplash, rand = rng(99);
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
		g.setIndex([0, 1, 2, 0, 2, 3]);
		const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
		for (let i = 0; i < count; i++) {
			const drop = i < drops, id = drop ? i : drops + Math.floor((i - drops) / perSplash);
			const own = rng(id * 7919 + 5);
			a.set([own(), own(), own(), drop ? 0 : 1], i * 4);
			b.set([rand(), rand(), rand(), rand()], i * 4);
		}
		g.setAttribute('cell', new THREE.InstancedBufferAttribute(a, 4));
		g.setAttribute('vary', new THREE.InstancedBufferAttribute(b, 4));
		g.instanceCount = count;
		this.uniforms = {
			...lampU, depth: { value: null }, t0: { value: 0 }, t1: { value: 0 }, eye: { value: new THREE.Vector3() },
			boxMin: { value: new THREE.Vector3() }, boxSize: { value: new THREE.Vector3(12, 8, 26) },
			pixel: { value: 0.001 }, aperture: { value: 0 }, focus: { value: 1 }, resolution: { value: new THREE.Vector2() }, gain: { value: 6 },
			landing: { value: [] },
		};
		this.material = new THREE.ShaderMaterial({
			uniforms: this.uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
			blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
			vertexShader: /* glsl */`
				attribute vec4 cell, vary;
				uniform float t0, t1, pixel, gain, aperture, focus;
				uniform vec3 eye, boxMin, boxSize;
				varying vec3 vLight;
				varying vec2 vStreak;
				${LAMP_GLSL}
				vec3 dropAt( float t ) {
					vec3 v = vec3( .9 + .5 * vary.x, -7.4 - 1.8 * vary.y, -.6 * vary.z );
					vec3 q = cell.xyz * boxSize + v * t;
					vec3 start = cell.xyz * boxSize + v * t0;
					// Wrap by where the drop started the exposure, so a streak never tears.
					vec3 shift = boxMin + mod( start - boxMin, boxSize ) - start;
					return q + shift;
				}
				float rnd( float n ) {
					vec3 q = fract( vec3( n ) * vec3( .1031, .1030, .0973 ) );
					q += dot( q, q.yzx + 33.33 );
					return fract( ( q.x + q.y ) * q.z );
				}
				vec3 splashAt( float t ) {
					float life = .16, clock = t0 / life + cell.y * 9.;
					float round_ = floor( clock ), age = ( clock - round_ ) * life + ( t - t0 );
					float s = floor( cell.x * 9000. ) + round_ * 37.;
					vec3 at = vec3( rnd( s ), 0., rnd( s + 1.7 ) );
					vec3 p = vec3( boxMin.x + at.x * boxSize.x, .004, boxMin.z + at.z * boxSize.z );
					if ( rnd( s + 5.1 ) < .02 ) {         // some land on top of the milestone
						vec3 m = vec3( ${(4.02).toFixed(2)}, .96, 0. );
						p = m + vec3( ( at.x - .5 ) * .34, - .55 * ( at.x - .5 ) * ( at.x - .5 ) * 1.7, ( at.z - .5 ) * .16 );
					}
					float turn = vary.x * 6.283, up = .4 + 1.0 * vary.y, outw = .22 + .6 * vary.z;
					return p + vec3( cos( turn ) * outw, up, sin( turn ) * outw ) * age - vec3( 0., 4.9 * age * age, 0. );
				}
				void main() {
					bool drop = cell.w < .5;
					vec3 a = drop ? dropAt( t0 ) : splashAt( t0 ), b = drop ? dropAt( t1 ) : splashAt( t1 );
					vec3 mid = ( a + b ) * .5, view = mid - eye;
					float dist = length( view );
					view /= dist;
					vec3 along = b - a;
					float len = max( length( along ), 1e-5 );
					vec3 side = normalize( cross( along / len, view ) );
					float radius = drop ? .0008 + .0006 * vary.w : .0005 + .0006 * vary.w;
					float wide = max( radius, pixel * dist * .75 ) + aperture * abs( dist / focus - 1. ) * .8;
					vec3 light = vec3( .012, .019, .026 ) * .35;
					for ( int i = 0; i < 2; i ++ ) {
						vec3 to = mid - lampPos[ i ];
						float r = length( to );
						// A drop bends most of the beam slightly forwards.
						float mu = dot( to / r, - view );
						light += lampAt( i, mid ) * lampColor / ( r * r ) * exp( - ${FOG} * r ) * ( .9 * hg( mu, .86 ) + .05 );
					}
					vLight = light * gain * ( radius / wide ) * min( 1., 2. * radius / len ) * exp( - ${FOG} * dist )
						* smoothstep( 1.4, 4., dist ) * ( b.y < -.02 ? 0. : 1. );
					vStreak = vec2( position.x, position.y * 2. - 1. );
					// Longer than the drop's path, because both ends fade out.
					vec3 p = mix( a, b, position.y * 1.5 - .25 ) + side * position.x * wide;
					gl_Position = projectionMatrix * viewMatrix * vec4( p, 1. );
				}`,
			fragmentShader: /* glsl */`
				varying vec3 vLight;
				varying vec2 vStreak;
				uniform highp sampler2D depth;
				uniform vec2 resolution;
				void main() {
					if ( textureLod( depth, gl_FragCoord.xy / resolution, 0. ).r < gl_FragCoord.z ) discard;
					vec2 soft = 1. - vStreak * vStreak;
					gl_FragColor = vec4( vLight * soft.x * soft.x * soft.y * 1.25, 0. );
				}`,
		});
		this.mesh = new THREE.Mesh(g, this.material);
		this.mesh.frustumCulled = false;
	}

	set(camera, depth, t0, t1, width, height, aperture, focus) {
		const u = this.uniforms, eye = camera.position;
		u.aperture.value = aperture;
		u.focus.value = focus;
		u.depth.value = depth;
		u.t0.value = t0; u.t1.value = t1;
		u.eye.value.copy(eye);
		u.resolution.value.set(width, height);
		u.pixel.value = 2 * Math.tan(camera.fov * Math.PI / 360) / height;
		const ahead = new THREE.Vector3(0, 0, -1).transformDirection(camera.matrixWorld);
		const c = eye.clone().addScaledVector(ahead, 11);
		u.boxMin.value.set(c.x - 6, -0.3, c.z - 13);
	}
}
