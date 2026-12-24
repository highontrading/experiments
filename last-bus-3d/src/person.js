import * as THREE from 'three';
import { canvas, fbm2, finishTexture, loadImage, loadTexture, noise2, rng, PASS } from './util.js';

const TEX = 'assets/body/textures/';

/** Skin that belongs to nobody in the scan library: two scans mixed in the same layout, then toned. */
async function skinTexture({ mix: [a, b, k], tone, lift = 1 }) {
	const [A, B] = await Promise.all([a, b].map(n => loadImage(`${TEX}skin_${n}.jpg`)));
	return finishTexture(new THREE.CanvasTexture(canvas(2048, 2048, (g, w, h) => {
		g.filter = 'saturate(.58)';
		g.drawImage(A, 0, 0, w, h);
		g.globalAlpha = k; g.drawImage(B, 0, 0, w, h); g.globalAlpha = 1; g.filter = 'none';
		g.globalCompositeOperation = 'multiply'; g.fillStyle = tone; g.fillRect(0, 0, w, h);
		g.globalCompositeOperation = 'source-over';
		if (lift !== 1) { g.filter = `brightness(${lift})`; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; }
	})), { srgb: true, repeat: false, anisotropy: 8 });
}

const NOISE = /* glsl */`
	float h31( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
	float n3( vec3 p ) {
		vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f );
		return mix( mix( mix( h31( i ), h31( i + vec3( 1, 0, 0 ) ), f.x ), mix( h31( i + vec3( 0, 1, 0 ) ), h31( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
			mix( mix( h31( i + vec3( 0, 0, 1 ) ), h31( i + vec3( 1, 0, 1 ) ), f.x ), mix( h31( i + vec3( 0, 1, 1 ) ), h31( i + 1. ), f.x ), f.y ), f.z );
	}
	// Tilt a normal by a height field, using screen derivatives.
	vec3 tilt( vec3 p, vec3 n, float height ) {
		vec3 sx = dFdx( p ), sy = dFdy( p ), r1 = cross( sy, n ), r2 = cross( n, sx );
		float det = dot( sx, r1 );
		vec3 grad = sign( det ) * ( dFdx( height ) * r1 + dFdy( height ) * r2 );
		return normalize( abs( det ) * n - grad );
	}`;

/** Hook extra GLSL into a standard material. Every hook sees vRest, the point on the unposed body. */
function patch(material, { colour = '', rough = '', normal = '', direct = '', scalp = false, key }) {
	material.onBeforeCompile = s => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest; varying vec3 vRest;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRest; ${scalp ? 'varying float vScalp;' : ''}\n${NOISE}`)
			.replace('#include <map_fragment>', `#include <map_fragment>\n${colour}`)
			.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
			.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`);
		if (scalp) s.vertexShader = s.vertexShader.replace('attribute vec3 rest;', 'attribute vec3 rest; attribute float scalp; varying float vScalp;').replace('vRest = rest;', 'vRest = rest; vScalp = scalp;');
		if (direct) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
			void RE_Direct_Soft( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
				RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
				float ndl = dot( geometryNormal, directLight.direction );
				${direct}
			}
			#undef RE_Direct
			#define RE_Direct RE_Direct_Soft`);
	};
	material.customProgramCacheKey = () => key;
	return material;
}

/** Skin: pores, oil on the forehead and nose, and red light bleeding past the edge of the shadow. */
function skinMaterial(map, { oil = 1, age = 0, scalp = [.05, .035, .028], part = 9, parting = 1, scar = false, blouse = -9 }, { eyes, scale }) {
	const f = v => v.toFixed(4);
	const m = new THREE.MeshPhysicalMaterial({ map, roughness: .52, specularIntensity: .75, sheen: .12, sheenRoughness: .5, sheenColor: new THREE.Color(.5, .28, .18) });
	return patch(m, {
		key: `skin${[oil, age, part, scar, blouse, scalp]}`, scalp: true,
		colour: `float blotch = n3( vRest * 34. ) * .6 + n3( vRest * 90. ) * .4;
			diffuseColor.rgb *= mix( vec3( .90, .84, .80 ), vec3( 1.08, 1.05, 1.03 ), blotch );
			vec3 face = ( vRest - vec3( ${eyes.map(f)} ) ) / ${f(scale)};
			// Roots show through as a dark scalp, except along the parting.
			float roots = vScalp * mix( .25, 1., smoothstep( ${f(.0008 * parting)}, ${f(.0026 * parting)}, abs( face.x - ${f(part)} + .0010 * sin( face.z * 90. ) ) ) );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${scalp.join()} ), roots * .88 );
			${scar ? `float cut = abs( face.x - .0415 + .35 * ( face.y - .023 ) ) + .0006 * n3( vRest * 500. );
			float scar = smoothstep( .0016, .0007, cut ) * smoothstep( .008, .012, face.y ) * smoothstep( .038, .032, face.y ) * step( 0., face.z + .06 );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .42, .24, .17 ), scar * .75 );` : ''}
			float shirtHere = step( vRest.y, ${f(blouse)} ) * step( .75, vRest.y ) * step( abs( vRest.x ), .11 );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .60, .58, .53 ), shirtHere );`,
		rough: `roughnessFactor += .16 * ( n3( vRest * 420. ) - .5 ) + .10 * ( n3( vRest * 60. ) - .5 ) - ${(.10 * oil).toFixed(3)} * n3( vRest * 22. + 7. );`,
		normal: `float pores = n3( vRest * 1500. ) * .55 + n3( vRest * 800. ) * .45;
			float lines = ${(age * 1).toFixed(2)} * abs( n3( vRest * vec3( 60., 330., 60. ) ) - .5 );
			normal = tilt( - vViewPosition, normal, pores * .00011 - lines * .00022 );`,
		direct: `vec3 wrap = vec3( .20, .07, .035 );
			vec3 bleed = clamp( ( ndl + wrap ) / ( 1. + wrap ), 0., 1. ) - vec3( saturate( ndl ) );
			reflectedLight.directDiffuse += max( bleed, 0. ) * directLight.color * BRDF_Lambert( material.diffuseColor );`,
	});
}

/** Woven cotton. `paint` is GLSL that may recolour by vRest. */
function clothMaterial(map, { colour = '', key, tint = 0xffffff, normalMap = null, roughness = .92 }) {
	const m = new THREE.MeshStandardMaterial({ map, color: tint, roughness, normalMap, side: THREE.DoubleSide });
	if (normalMap) m.normalScale.set(1.1, 1.1);
	return patch(m, {
		key: 'cloth' + key,
		colour: `${colour}
			float wear = n3( vRest * 9. ) * .5 + n3( vRest * 31. ) * .3 + n3( vRest * 120. ) * .2;
			diffuseColor.rgb *= .74 + .52 * wear;`,
		normal: `vec2 thread = vec2( vRest.x + vRest.z, vRest.y ) * 5200.;
			normal = tilt( - vViewPosition, normal, ( sin( thread.x ) * sin( thread.y ) ) * .000035 + n3( vRest * 48. ) * .0016 + n3( vRest * 130. ) * .0005 );`,
		direct: `reflectedLight.directDiffuse += .10 * saturate( ( ndl + .35 ) / 1.35 ) * directLight.color * BRDF_Lambert( material.diffuseColor );`,
	});
}

const strandMaterial = (root, tip) => {
	const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .55, specularIntensity: .5, side: THREE.DoubleSide });
	m.onBeforeCompile = s => {
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHair;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHair = uv;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vHair;`)
			.replace('#include <map_fragment>', `diffuseColor.rgb = mix( vec3( ${root.join()} ), vec3( ${tip.join()} ), smoothstep( .35, .65, vHair.x ) );`);
	};
	m.defines = { USE_UV: '' };
	m.customProgramCacheKey = () => 'strand' + root + tip;
	return m;
};

/** How each character is dressed and coloured. */
const LOOKS = {
	kishan: {
		skin: { mix: ['young_african_male', 'middleage_caucasian_male', .5], tone: '#dcc0a2' }, oil: 1, age: .25, hair: [[.006, .005, .0045], [.014, .011, .009]], brows: [[.008, .006, .005], [.018, .014, .011]], part: .030, scar: true,
		moustache: [[.010, .008, .007], [.022, .017, .013]], stubble: [[.018, .015, .013], [.03, .025, .02]], uniform: 'khaki',
	},
	tukaram: {
		skin: { mix: ['old_african_male', 'old_caucasian_male', .5], tone: '#d3b496' }, oil: .5, age: 1, hair: [[.30, .29, .27], [.52, .50, .47]], brows: [[.16, .15, .14], [.42, .40, .38]], scalp: [.16, .13, .11],
		moustache: [[.42, .40, .37], [.66, .64, .60]], stubble: [[.45, .43, .40], [.6, .58, .55]], uniform: 'khaki',
	},
	pinu: {
		skin: { mix: ['young_asian_female', 'young_african_female', .42], tone: '#e6c9ad' }, oil: .4, age: 0, hair: [[.006, .0045, .004], [.016, .011, .008]], brows: [[.010, .007, .006], [.018, .013, .010]], part: 0, blouse: 1.056, uniform: 'school',
	},
};

LOOKS.meera = {
	skin: { mix: ['young_asian_female', 'young_african_female', .45], tone: '#d6bda4' }, oil: .35, age: .12, hair: [[.005, .004, .0035], [.013, .009, .007]], brows: [[.008, .006, .005], [.016, .011, .009]],
	part: 0, parting: .55, iris: .6, shares: { hair: 6, braid: 5 }, uniform: 'watchcoat',
};

const HAIRS = new Set(['stubble', 'lashes', 'hair', 'loose', 'braid', 'brows', 'moustache']);

const UNIFORMS = {
	// Baba's old field jacket over a maroon kurta. The scan's own colours say which part is which.
	watchcoat: async () => {
		const [map, normalMap] = await Promise.all([loadTexture(TEX + 'outfit_male_casualsuit05.jpg', { srgb: true, repeat: false }), loadTexture(TEX + 'outfit_male_casualsuit05_normal.jpg', { repeat: false })]);
		return clothMaterial(map, { key: 'watchcoat', normalMap, colour: `
			vec3 c = diffuseColor.rgb;
			float l = dot( c, vec3( .3, .6, .1 ) );
			float legs = smoothstep( .002, .02, c.b - c.r ) * step( vRest.y, .95 );
			// The shirt is every place with a red stripe close by on both sides.
			float a = 0., b = 0.;
			for ( int i = 0; i < 7; i ++ ) {
				vec2 o = vec2( .0022 * float( i ), 0. );
				vec3 l_ = texture2D( map, vMapUv - o ).rgb, r_ = texture2D( map, vMapUv + o ).rgb;
				a = max( a, l_.r - l_.g ); b = max( b, r_.r - r_.g );
			}
			float shirt = smoothstep( .004, .016, min( a, b ) ), stripe = smoothstep( .004, .02, c.r - c.g );
			vec3 jacket = vec3( .135, .115, .074 ) * ( .30 + 17. * l );
			vec3 kurta = mix( vec3( .34, .32, .28 ), vec3( .10, .13, .19 ), stripe ) * ( .8 + 1.2 * l );
			diffuseColor.rgb = mix( mix( jacket, kurta, shirt ), vec3( .040, .036, .036 ) * ( .5 + 2. * l ), legs );` });
	},
	khaki: async () => {
		const [map, normalMap] = await Promise.all([loadTexture(TEX + 'outfit_male_casualsuit01_dye.jpg', { srgb: true, repeat: false }), loadTexture(TEX + 'outfit_male_casualsuit01_normal.jpg', { repeat: false })]);
		return clothMaterial(map, { key: 'khaki', normalMap, colour: `
			float grey = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) );
			float shirt = smoothstep( .985, .995, vRest.y );
			float belt = smoothstep( .938, .942, vRest.y ) * smoothstep( .982, .978, vRest.y );
			diffuseColor.rgb = mix( vec3( .27, .19, .098 ), vec3( .36, .265, .145 ), shirt ) * ( .35 + 1.1 * grey );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .035, .018, .010 ), belt );` });
	},
	school: async () => {
		const [map, normalMap] = await Promise.all([loadTexture(TEX + 'outfit_female_elegantsuit01_dye.jpg', { srgb: true, repeat: false }), loadTexture(TEX + 'outfit_female_elegantsuit01_normal.jpg', { repeat: false })]);
		return clothMaterial(map, { key: 'school', normalMap, colour: `
			// A navy pinafore over a white shirt: V neck, wide straps, sleeves left white.
			float x = abs( vRest.x );
			float vee = .012 + .55 * max( 0., vRest.y - .92 );
			float bib = step( vRest.y, 1.045 + 9. * step( .058, x ) ) * step( x, .088 ) * step( min( vee, .05 ), x ) + step( vRest.y, .92 );
			bib *= 1. - step( .125 + .4 * max( 0., 1. - vRest.y ), x );
			vec3 cotton = vec3( .60, .58, .53 ), navy = vec3( .020, .028, .062 );
			diffuseColor.rgb = mix( cotton, navy, clamp( bib, 0., 1. ) );` });
	},
};

/** Load a character built by people.py. */
export async function loadPerson(name, file = name) {
	const look = LOOKS[name];
	const [info, data] = await Promise.all([fetch(`baked/people/${file}.json`).then(r => r.json()), fetch(`baked/people/${file}.bin`).then(r => r.arrayBuffer())]);
	const png = (f, o = {}) => loadTexture(TEX + f, { srgb: true, repeat: false, anisotropy: 8, ...o });
	const cards = (map, color, roughness = .55) => new THREE.MeshStandardMaterial({ map, color, roughness, alphaTest: .32, side: THREE.DoubleSide });
	const [skin, eye, lash, uniform, shoe] = await Promise.all([
		skinTexture(look.skin), png('eyes_blackbrown.png'), png('eyelashes_eyelashes02.png'), UNIFORMS[look.uniform](), png('outfit_shoes06.jpg')]);
	const materials = {
		skin: skinMaterial(skin, look, info),
		eyes: new THREE.MeshPhysicalMaterial({ map: eye, roughness: .22, clearcoat: 1, clearcoatRoughness: .03, color: look.iris ? 0xd8cec4 : 0xb8aca4, alphaTest: .2 }),
		lashes: Object.assign(cards(lash, 0x0c0908), look.moustache ? { alphaTest: .75 } : {}),
		strap: new THREE.MeshStandardMaterial({ color: 0x2a1509, roughness: .45, side: THREE.DoubleSide }),
		plaits: new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: .38 }),
		ribbons: new THREE.MeshStandardMaterial({ color: 0x7a0f12, roughness: .5, side: THREE.DoubleSide }),
		uniform, shoes: new THREE.MeshStandardMaterial({ map: shoe, color: 0x4a3a30, roughness: .5 }),
		gold: new THREE.MeshStandardMaterial({ color: 0xe0a848, roughness: .25, metalness: .6 }),
		shawl: clothMaterial(null, { key: 'shawl', roughness: 1, colour: `float yarn = n3( vRest * vec3( 900., 260., 900. ) );
			diffuseColor.rgb = vec3( .150, .022, .026 ) * ( .55 + .9 * yarn );` }),
		cap: clothMaterial(null, { key: 'cap', colour: 'diffuseColor.rgb = vec3( .66, .62, .54 );' }),
	};
	if (look.hair) materials.braid = materials.loose = strandMaterial(...look.hair);
	if (look.iris) materials.eyes.onBeforeCompile = s => {      // darker irises than the scan has
		s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
			diffuseColor.rgb *= mix( ${look.iris.toFixed(2)}, 1., smoothstep( .05, .15, dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ) ) );`);
	};
	for (const k of ['moustache', 'stubble', 'hair', 'brows']) if (look[k]) materials[k] = strandMaterial(...look[k]);
	if (materials.brows) materials.brows.specularIntensity = .12;
	const group = new THREE.Group();
	for (const [key, m] of Object.entries(info.meshes)) {
		const g = new THREE.BufferGeometry();
		const at = (offset, n) => new THREE.BufferAttribute(new Float32Array(data, offset, m.count * n), n);
		g.setAttribute('position', at(m.position, 3)); g.setAttribute('normal', at(m.normal, 3));
		g.setAttribute('uv', at(m.uv, 2)); g.setAttribute('rest', at(m.rest, 3));
		g.setIndex(new THREE.BufferAttribute(new Uint32Array(data, m.index, m.indices), 1));
		if (m.scalp !== undefined) g.setAttribute('scalp', at(m.scalp, 1));
		const mesh = new THREE.Mesh(g, materials[key]);
		mesh.name = key;
		mesh.castShadow = !HAIRS.has(key);         // the scalp and the core of a plait throw the shadow; two million hairs do not have to
		mesh.receiveShadow = true;
		const share = look.shares?.[key];                       // strands are stored in random order, so any run of them is a fair sample
		if (share) mesh.onBeforeRender = () => { const run = Math.floor(m.indices / 6 / share) * 6; g.setDrawRange((PASS.n % share) * run, run); };
		group.add(mesh);
	}
	return { group, joints: info.joints, materials };
}
