import * as THREE from 'three';
import { loadSurface, fbm2, noise2, smooth, mix, wet } from './util.js';
import { roadCentre } from './story.js';

const HALF = 3.15;       // half width of the tar

/** Height of the verge at an offset u from the road centre. +u is the valley side. */
export function vergeHeight(u, z) {
	const edge = 0.32 * (fbm2(z * 0.9, u > 0 ? 3 : 8, 3) - 0.5);
	const d = Math.abs(u) - HALF - edge;
	let y = -0.05 + 0.10 * smooth(-0.25, 0.35, d) + 0.10 * (fbm2(u * 1.7 + 40, z * 1.7, 4) - 0.5) * smooth(0, 0.6, d);
	if (u > 0) {
		const lip = 5.35 + 0.8 * (noise2(z * 0.35, 21) - 0.5);
		const over = Math.max(0, u - lip);
		y -= 0.9 * over * over + 0.25 * over;
	} else {
		y -= 0.16 * smooth(0.5, 0.9, d) * (1 - smooth(1.2, 1.7, d));        // drain at the foot of the hill
		const up = Math.max(0, d - 1.5);
		y += up * 1.55 + 0.9 * smooth(0, 2, up) * (fbm2(z * 0.45, u * 0.5, 4) - 0.35) + 0.05 * up * up;
	}
	return y;
}

function pixels(tex, size) {
	const c = document.createElement('canvas');
	c.width = c.height = size;
	const g = c.getContext('2d');
	g.drawImage(tex.image, 0, 0, size, size);
	const d = g.getImageData(0, 0, size, size).data;
	return (u, v) => {
		const x = ((Math.floor(u * size) % size) + size) % size, y = ((Math.floor(-v * size) % size) + size) % size;
		return d[(y * size + x) * 4] / 255;
	};
}

/** A strip of verge that follows the road, denser close to the camera. */
function vergeStrip(u0, u1, uSteps, zs, bump, scale, depth) {
	const nu = uSteps + 1, pos = [], uv = [], index = [];
	zs.forEach((z, j) => {
		for (let i = 0; i < nu; i++) {
			const u = mix(u0, u1, (i / uSteps) ** 1.35);
			pos.push(roadCentre(z) + u, vergeHeight(u, z) + depth * (bump(u / scale, -z / scale) - 0.5), z);
			uv.push(u / scale, -z / scale);
			if (i < uSteps && j < zs.length - 1) {
				const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1;
				if (u1 > u0) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c);
			}
		}
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

function graded(from, to, near, step) {
	const out = [];
	for (let z = from; z <= to;) { out.push(z); z += step * Math.max(1, Math.abs(z - near) / 3.5); }
	return out;
}

/** Rain-covered tar: scanned asphalt, standing water, ripples and a glossy mirror of the world above. */
function roadMaterial(asphalt, reflection) {
	const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
	m.onBeforeCompile = shader => {
		Object.assign(shader.uniforms, {
			aDiff: { value: asphalt.diff }, aNor: { value: asphalt.nor }, aRough: { value: asphalt.rough }, aDisp: { value: asphalt.disp },
			rMap: reflection.map, rDepth: reflection.depth, rMatrix: reflection.matrix, rUnproject: reflection.unproject,
			rSeed: reflection.seed, rTime: reflection.time,
		});
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nattribute vec2 road; varying vec2 vRoad; varying vec3 vWorld;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoad = road; vWorld = ( modelMatrix * vec4( position, 1. ) ).xyz;');
		shader.fragmentShader = shader.fragmentShader
			.replace('#include <common>', /* glsl */`#include <common>
				uniform sampler2D aDiff, aNor, aRough, aDisp, rMap;
				uniform highp sampler2D rDepth;
				uniform mat4 rMatrix, rUnproject;
				uniform float rSeed, rTime;
				varying vec2 vRoad;
				varying vec3 vWorld;
				vec3 rh3( vec2 p ) {
					vec3 q = fract( vec3( p.xyx ) * vec3( .1031, .1030, .0973 ) );
					q += dot( q, q.yxz + 33.33 );
					return fract( ( q.xxy + q.yzz ) * q.zyx );
				}
				float vn( vec2 p ) {
					vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f );
					return mix( mix( rh3( i ).x, rh3( i + vec2( 1, 0 ) ).x, f.x ), mix( rh3( i + vec2( 0, 1 ) ).x, rh3( i + 1. ).x, f.x ), f.y );
				}
				// Rings spreading from raindrops: slope of the water surface.
				vec2 rings( vec2 p, float cell, float seed ) {
					vec2 slope = vec2( 0. ), g = p / cell, base = floor( g );
					for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) {
						vec2 id = base + vec2( x, y );
						float clock = rTime * 1.9 + rh3( id + seed ).z * 7., turn = floor( clock ), age = clock - turn;
						vec3 h = rh3( id + seed + turn * 13.7 );
						vec2 to = ( g - id - h.xy ) * cell;
						float d = length( to ) + 1e-4, front = age * cell * 1.05;
						float wave = ( d - front ) / .011;
						slope += to / d * sin( wave * 3.1416 ) * exp( - wave * wave * .32 ) * ( 1. - age ) * ( 1. - age );
					}
					return slope;
				}`)
			.replace('#include <map_fragment>', /* glsl */`
				vec2 ruv = vec2( vRoad.x, - vRoad.y ) / 3.2;
				vec2 ruv2 = ruv * .37 + vec2( .31, .17 );
				float patchy = smoothstep( .35, .65, vn( vRoad * .55 + 3. ) );
				vec3 tar = mix( texture2D( aDiff, ruv ).rgb, texture2D( aDiff, ruv2 * 2.1 ).rgb, patchy );
				vec3 bump = mix( texture2D( aNor, ruv ).xyz, texture2D( aNor, ruv2 * 2.1 ).xyz, patchy ) * 2. - 1.;
				float high = mix( texture2D( aDisp, ruv ).r, texture2D( aDisp, ruv2 * 2.1 ).r, patchy );
				// Water gathers in the wheel ruts, the potholes and along the edge.
				float rut = exp( - pow( ( abs( abs( vRoad.x ) - 1.35 ) - .92 ) / .30, 2. ) );
				float pool = vn( vRoad * vec2( .75, .34 ) ) * .42 + vn( vRoad * vec2( 1.9, 1.3 ) + 7. ) * .30 + vn( vRoad * 5. ) * .17 + vn( vRoad * 13. ) * .08;
				float edge = smoothstep( 2.5, 3.2, abs( vRoad.x ) );
				float water = smoothstep( .46, .64, pool + .17 * rut + .16 * edge - ( high - .5 ) * .55 );
				// Worn paint.
				float wear = smoothstep( .32, .60, vn( vRoad * vec2( 9., 5. ) ) * .5 + vn( vRoad * 1.7 + 5. ) * .5 + ( high - .5 ) * .7 );
				float dash = step( abs( vRoad.x + .03 ), .055 ) * step( fract( ( vRoad.y + 1.6 ) / 6. ), .5 );
				float side = step( abs( abs( vRoad.x ) - 2.86 ), .05 );
				float paint = ( dash * .8 + side * .7 ) * wear;
				vec3 wetTar = pow( tar, vec3( 1.25 ) ) * .42;
				float mud = smoothstep( 2.55, 3.3, abs( vRoad.x ) + .7 * ( vn( vRoad * 2.3 ) - .5 ) );
				wetTar = mix( wetTar, vec3( .060, .043, .029 ), mud * .8 );
				diffuseColor.rgb = mix( wetTar, vec3( .42, .40, .35 ), paint );
				diffuseColor.rgb *= mix( 1., .55, water );`)
			.replace('#include <roughnessmap_fragment>', /* glsl */`
				float roughnessFactor = mix( mix( .34, .60, texture2D( aRough, ruv ).r ), .045, water );
				roughnessFactor = max( roughnessFactor, .045 );`)
			.replace('#include <normal_fragment_maps>', /* glsl */`
				float far = length( vWorld - cameraPosition );
				vec2 slope = bump.xy * 1.5 * ( 1. - water );
				vec2 ring = ( rings( vWorld.xz, .19, 1. ) + rings( vWorld.xz + .07, .31, 9. ) ) * exp( - far * .10 );
				slope += vec2( ring.x, - ring.y ) * mix( .05, .22, water );
				vec3 wn = normalize( vec3( slope.x, 1., - slope.y ) );
				normal = normalize( ( viewMatrix * vec4( wn, 0. ) ).xyz );`)
			.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
				// Grains of tar hide each other from a grazing lamp; still water does not.
				reflectedLight.directSpecular *= mix( .30, 1., water );`)
			.replace('#include <opaque_fragment>', /* glsl */`
				{
					vec3 V = normalize( vWorld - cameraPosition );
					vec3 mirrored = vec3( 0. );
					float alpha = max( roughnessFactor * roughnessFactor, .004 );
					for ( int s = 0; s < 3; s ++ ) {
						// One random microfacet per tap; the film camera averages them into a gloss.
						vec3 h = rh3( gl_FragCoord.xy + rSeed * 97.3 + float( s ) * 31.7 );
						float tan2 = min( alpha * alpha * h.x / max( 1. - h.x, 1e-3 ), .5 );
						float a = 6.2832 * h.y;
						vec3 facet = normalize( wn + sqrt( tan2 ) * vec3( cos( a ), 0., sin( a ) ) );
						vec3 R = reflect( V, facet );
						R.y = max( R.y, .012 );
						// How far away is what this ray hits? Read the mirrored depth along the ray itself.
						vec4 c0 = rMatrix * vec4( vWorld + R * ( 1. + 13. * h.z * h.z ), 1. );
						float d0 = textureLod( rDepth, clamp( c0.xy / c0.w * .5 + .5, .002, .998 ), 0. ).r;
						vec4 hit = rUnproject * vec4( c0.xy / c0.w, d0 * 2. - 1., 1. );
						float reach = clamp( length( hit.xyz / hit.w - vWorld ), .15, 60. );
						vec4 c = rMatrix * vec4( vWorld + R * reach, 1. );
						vec2 q = c.xy / c.w * .5 + .5;
						q = 1. - abs( 1. - abs( q ) );
						float fresnel = .022 + .978 * pow( 1. - saturate( dot( - V, facet ) ), 5. );
						mirrored += min( textureLod( rMap, q, 0. ).rgb, vec3( 6. ) ) * fresnel;
					}
					outgoingLight += mirrored / 3. * mix( .62, 1., water );
				}
				#include <opaque_fragment>`);
	};
	return m;
}

export async function buildGround(reflection) {
	const [asphalt, mud, rock] = await Promise.all(['asphalt_02', 'brown_mud_rocks_01', 'lichen_rock'].map(loadSurface));
	asphalt.diff.anisotropy = asphalt.nor.anisotropy = 8;
	const group = new THREE.Group();

	const zs = graded(-78, 40, 0, 0.5), pos = [], road = [], index = [], nor = [];
	zs.forEach((z, j) => {
		for (let i = 0; i <= 8; i++) {
			const u = (i / 8 - 0.5) * 2 * (HALF + 0.5);
			pos.push(roadCentre(z) + u, 0, z); road.push(u, z); nor.push(0, 1, 0);
			if (i < 8 && j < zs.length - 1) { const a = j * 9 + i; index.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
		}
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setAttribute('road', new THREE.Float32BufferAttribute(road, 2));
	g.setIndex(index);
	const tar = new THREE.Mesh(g, roadMaterial(asphalt, reflection));
	tar.receiveShadow = true;
	group.add(tar);

	const soil = wet(new THREE.MeshStandardMaterial({ map: mud.diff, normalMap: mud.nor, roughnessMap: mud.rough, color: 0xffffff, roughness: 1 }), { dark: 0.42, gloss: 1 });
	const stone = wet(new THREE.MeshStandardMaterial({ map: rock.diff, normalMap: rock.nor, roughnessMap: rock.rough, color: 0xffffff, roughness: 1 }), { dark: 0.6, gloss: 0.6 });
	const valley = new THREE.Mesh(vergeStrip(2.75, 15, 90, graded(-78, 40, 0.5, 0.05), pixels(mud.disp, 1024), 1.9, 0.045), soil);
	const ditch = new THREE.Mesh(vergeStrip(-2.75, -5.4, 26, graded(-78, 40, 0, 0.12), pixels(mud.disp, 1024), 1.9, 0.045), soil);
	const hill = new THREE.Mesh(vergeStrip(-4.6, -15, 60, graded(-78, 40, 0, 0.16), pixels(rock.disp, 1024), 3.4, 0.35), stone);
	for (const m of [valley, ditch, hill]) { m.receiveShadow = true; group.add(m); }
	return group;
}
