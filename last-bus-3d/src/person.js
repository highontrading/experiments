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
function skinMaterial(map, { oil = 1, age = 0, scalp = [.05, .035, .028], part = 9, parting = 1, scar = false, blouse = -9, bindi = false }, { eyes, scale }) {
	const f = v => v.toFixed(4);
	const m = new THREE.MeshPhysicalMaterial({ map, roughness: .52, specularIntensity: .75, sheen: .12, sheenRoughness: .5, sheenColor: new THREE.Color(.5, .28, .18) });
	return patch(m, {
		key: `skin${[oil, age, part, scar, blouse, scalp, bindi, eyes]}`, scalp: true,
		colour: `float blotch = n3( vRest * 34. ) * .6 + n3( vRest * 90. ) * .4;
			diffuseColor.rgb *= mix( vec3( .90, .84, .80 ), vec3( 1.08, 1.05, 1.03 ), blotch );
			vec3 face = ( vRest - vec3( ${eyes.map(f)} ) ) / ${f(scale)};
			// Roots show through as a dark scalp, except along the parting.
			float roots = vScalp * mix( .25, 1., smoothstep( ${f(.0008 * parting)}, ${f(.0026 * parting)}, abs( face.x - ${f(part)} + .0010 * sin( face.z * 90. ) ) ) );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${scalp.join()} ), roots * .88 );
			${scar ? `float cut = abs( face.x - .0415 + .35 * ( face.y - .023 ) ) + .0006 * n3( vRest * 500. );
			float scar = smoothstep( .0016, .0007, cut ) * smoothstep( .008, .012, face.y ) * smoothstep( .038, .032, face.y ) * step( 0., face.z + .06 );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .42, .24, .17 ), scar * .75 );` : ''}
			${bindi ? 'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .30, .012, .014 ), smoothstep( .0042, .0036, length( face.xy - vec2( 0., .0215 ) ) ) * step( 0., face.z ) );' : ''}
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
function clothMaterial(map, { colour = '', key, tint = 0xffffff, normalMap = null, roughness = .92, pieces = false, rough = '', uv = false, weave = 1 }) {
	const m = new THREE.MeshStandardMaterial({ map, color: tint, roughness, normalMap, side: THREE.DoubleSide });
	if (normalMap) m.normalScale.set(1.1, 1.1);
	if (uv) m.defines = { USE_UV: '' };
	return patch(m, {
		key: 'cloth' + key, scalp: pieces, rough,
		colour: `${colour}
			float wear = n3( vRest * 9. ) * .5 + n3( vRest * 31. ) * .3 + n3( vRest * 120. ) * .2;
			diffuseColor.rgb *= .74 + .52 * wear;`,
		normal: `vec2 thread = vec2( vRest.x + vRest.z, vRest.y ) * 5200.;
			normal = tilt( - vViewPosition, normal, ( sin( thread.x ) * sin( thread.y ) ) * ${(.000035 * weave).toFixed(7)} + n3( vRest * 48. ) * .0016 + n3( vRest * 130. ) * .0005 );`,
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
export const LOOKS = {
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

// The Village Under the Lake
const VILLAGERS = {
	baba: { skin: { mix: ['old_asian_male', 'old_african_male', .42], tone: '#cfae90' }, oil: .4, age: .9, grey: .78, uniform: 'kurta' },
	rane: { skin: { mix: ['middleage_caucasian_male', 'middleage_african_male', .42], tone: '#d8bb9c' }, oil: .8, age: .45, hair: [[.030, .028, .026], [.16, .155, .15]], scalp: [.07, .055, .045], brows: [[.02, .018, .016], [.09, .085, .08]], moustache: [[.03, .028, .026], [.20, .19, .18]], stubble: [[.05, .045, .04], [.12, .11, .10]], part: .030, uniform: 'raincoat' },
	joshi: { skin: { mix: ['old_african_male', 'old_asian_male', .5], tone: '#d0b092' }, oil: .5, age: 1, grey: .9, uniform: 'postman', capColour: [.20, .145, .075] },
	aaji: { skin: { mix: ['old_asian_female', 'old_african_female', .45], tone: '#d3b294' }, oil: .35, age: 1, hair: [[.50, .49, .47], [.80, .78, .75]], scalp: [.40, .33, .28], brows: [[.30, .28, .26], [.5, .48, .46]], part: 0, parting: 1.2, shares: { hair: 4, braid: 3 }, uniform: 'blouse', blouseColour: [.16, .035, .045], saree: { cloth: [.46, .43, .37], border: [.23, .035, .045], fold: 0 } },
	aai: { skin: { mix: ['young_asian_female', 'young_african_female', .40], tone: '#dcc1a6' }, oil: .4, age: .15, hair: [[.005, .004, .0035], [.013, .009, .007]], brows: [[.008, .006, .005], [.016, .011, .009]], part: 0, parting: .55, iris: .6, shares: { hair: 6, braid: 3 }, uniform: 'blouse', blouseColour: [.24, .13, .03], saree: { cloth: [.018, .115, .060], border: [.40, .22, .045], fold: 1 }, bindi: true },
	chotu: { skin: { mix: ['young_african_male', 'young_asian_male', .5], tone: '#dfc0a2' }, oil: .5, age: 0, hair: [[.005, .004, .0035], [.016, .012, .009]], brows: [[.008, .006, .005], [.016, .011, .009]], part: .022, parting: .25, scalp: [.02, .014, .012], shares: { hair: 3 }, uniform: 'halfshirt' },
	meeru: { skin: { mix: ['young_asian_female', 'young_african_female', .45], tone: '#dcc1a6' }, oil: .4, age: 0, hair: [[.005, .004, .0035], [.013, .009, .007]], brows: [[.008, .006, .005], [.016, .011, .009]], part: 0, parting: .55, iris: .6, shares: { hair: 4, braid: 3 }, uniform: 'frock' },
	constable: { skin: { mix: ['middleage_african_male', 'middleage_caucasian_male', .45], tone: '#d2b192' }, oil: .9, age: .35, hair: [[.006, .005, .0045], [.014, .011, .009]], brows: [[.008, .006, .005], [.018, .014, .011]], moustache: [[.008, .006, .005], [.018, .014, .011]], stubble: [[.018, .015, .013], [.03, .025, .02]], uniform: 'khaki', capColour: [.27, .19, .098] },
};
for (const [name, look] of Object.entries(VILLAGERS)) {
	if (look.grey) { const g = look.grey; Object.assign(look, { hair: [[.20 * g, .195 * g, .185 * g], [.66 * g, .64 * g, .60 * g]], scalp: [.19, .15, .12], brows: [[.07, .065, .06], [.28, .27, .255]], moustache: [[.24 * g, .23 * g, .215 * g], [.70 * g, .675 * g, .64 * g]], stubble: [[.25, .24, .225], [.45, .435, .41]] }); }
	LOOKS[name] = look;
}
const DARK = { hair: LOOKS.kishan.hair, brows: LOOKS.kishan.brows, moustache: LOOKS.kishan.moustache, stubble: LOOKS.kishan.stubble, scalp: undefined, age: .1 };
LOOKS.youngbaba = { ...LOOKS.baba, ...DARK }; LOOKS.youngrane = { ...LOOKS.rane, ...DARK, uniform: 'suit' };
// Neighbours: the same bodies in other clothes, for doorways and for the row of lamps
LOOKS.aaji2 = { ...LOOKS.aaji, hair: [[.10, .095, .09], [.45, .44, .42]], blouseColour: [.03, .05, .10], saree: { cloth: [.10, .13, .24], border: [.42, .36, .24], fold: 0 } };
LOOKS.aai2 = { ...LOOKS.aai, blouseColour: [.05, .05, .05], saree: { cloth: [.30, .075, .035], border: [.05, .06, .05], fold: 1 } };
LOOKS.aai3 = { ...LOOKS.aai, blouseColour: [.10, .03, .08], saree: { cloth: [.20, .12, .22], border: [.36, .28, .10], fold: 1 } };
LOOKS.baba2 = { ...LOOKS.baba, uniform: 'kurtaBlue' }; LOOKS.baba3 = { ...LOOKS.youngbaba, uniform: 'kurtaBrown' };

export const HAIRS = new Set(['stubble', 'lashes', 'hair', 'loose', 'braid', 'brows', 'moustache']);

const scan = (n, normal = true) => Promise.all([loadTexture(TEX + n + '.jpg', { srgb: true, repeat: false }), normal ? loadTexture(TEX + n.replace(/_(dye|solid)$/, '') + '_normal.jpg', { repeat: false }) : null]);
const kurta = (key, cloth, legs) => async () => {
	const [map, normalMap] = await scan('outfit_male_casualsuit03_solid');
	return clothMaterial(map, { key, normalMap, pieces: true, colour: `float l = clamp( dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ) * 3., .55, 1.15 );
		diffuseColor.rgb = mix( vec3( ${cloth.join()} ), vec3( ${legs.join()} ), step( .5, vScalp ) ) * l;` });
};
const UNIFORMS = {
	kurta: kurta('kurta', [.33, .295, .235], [.27, .25, .215]), kurtaBlue: kurta('kurtaBlue', [.13, .17, .22], [.36, .34, .30]), kurtaBrown: kurta('kurtaBrown', [.20, .13, .075], [.30, .28, .24]),
	// A long rubberised raincoat over a shirt and tie, wet
	raincoat: async () => {
		const [map, normalMap] = await scan('outfit_toigo_male_double-breasted_suit');
		const m = clothMaterial(map, { key: 'raincoat', normalMap, pieces: true, weave: 0., colour: `vec3 c = diffuseColor.rgb; float l = .82 + .36 * n3( vRest * vec3( 9., 5., 9. ) ), p = floor( vScalp + .5 );
			float coat = max( step( .5, p ) * step( p, 11.5 ), step( p, .5 ) * step( .50, vRest.y ) );                  // the trousers push through the skirt of the coat, so up there they are coat too
			vec3 shirt = p > 13.5 && p < 14.5 ? vec3( .42, .43, .42 ) : ( p > 14.5 ? vec3( .40 ) : vec3( .10, .022, .020 ) );
			diffuseColor.rgb = mix( p < .5 ? vec3( .030, .031, .034 ) * l : shirt, vec3( .082, .080, .050 ) * l, coat );`,
			rough: 'if ( ( vScalp > .5 || vRest.y > .50 ) && vScalp < 11.5 ) roughnessFactor = .34 + .16 * n3( vRest * 26. );' });
		m.normalScale.set(.22, .22); return m;
	},
	suit: async () => {
		const [map, normalMap] = await scan('outfit_toigo_male_double-breasted_suit');
		return clothMaterial(map, { key: 'suit', normalMap, pieces: true, colour: `float l = clamp( dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ) * 9., .5, 1.3 ), p = floor( vScalp + .5 ); diffuseColor.rgb = p > 11.5 ? vec3( .40 ) : vec3( .05, .045, .04 ) * l;` });
	},
	postman: async () => {
		const [map, normalMap] = await scan('outfit_male_casualsuit05_solid');
		return clothMaterial(map, { key: 'postman', normalMap, pieces: true, colour: `float l = clamp( dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ) * 6., .55, 1.3 ), p = floor( vScalp + .5 );
			diffuseColor.rgb = ( p == 1. ? vec3( .225, .160, .082 ) : p == 3. ? vec3( .19, .135, .072 ) : vec3( .36, .33, .28 ) ) * l;` });
	},
	blouse: async look => {
		const [map, normalMap] = await scan('outfit_female_casualsuit01_solid');
		return clothMaterial(map, { key: 'blouse' + look.blouseColour, normalMap, pieces: true, colour: `diffuseColor.rgb = mix( vec3( ${look.blouseColour.join()} ), vec3( ${look.saree.cloth.map(v => (v * .7).toFixed(4)).join()} ), step( .5, vScalp ) );` });
	},
	halfshirt: async () => {
		const [map, normalMap] = await scan('outfit_female_casualsuit01_solid');
		return clothMaterial(map, { key: 'halfshirt', normalMap, pieces: true, colour: `float check = max( smoothstep( .86, .95, sin( vRest.y * 330. ) ), smoothstep( .86, .95, sin( vRest.x * 330. ) ) );
			diffuseColor.rgb = vScalp < .5 ? mix( vec3( .50, .44, .33 ), vec3( .20, .07, .05 ), check * .8 ) : vec3( .045, .052, .085 );` });
	},
	frock: async () => {
		const [map] = await scan('outfit_wdg_mycenaean_tunic_solid', false);
		return clothMaterial(map, { key: 'frock', colour: `vec3 cell = vRest * 62.; cell.x = abs( vRest.x ) > .135 ? vRest.z * 62. : atan( vRest.x, vRest.z ) * 7.; vec2 q = fract( cell.xy ) - .5; float id = h31( vec3( floor( cell.xy ), 1. ) );
			float petal = .20 + .08 * sin( atan( q.y, q.x ) * 5. ); float bloom = smoothstep( petal, petal - .06, length( q ) ) * step( .45, id );
			diffuseColor.rgb = mix( vec3( .58, .42, .16 ), vec3( .52, .06, .05 ), bloom );` });
	},
	// Baba's old field jacket over a maroon kurta. The scan's own colours say which part is which.
	watchcoat: async () => {
		const [map, normalMap] = await Promise.all([loadTexture(TEX + 'outfit_male_casualsuit05.jpg', { srgb: true, repeat: false }), loadTexture(TEX + 'outfit_male_casualsuit05_normal.jpg', { repeat: false })]);
		// The shirt is every place with a red stripe close by on both sides; that is worked out once here and kept in the alpha of the picture.
		const w = 2048, x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.canvas.width = x.canvas.height = w; x.drawImage(map.image, 0, 0, w, w);
		const d = x.getImageData(0, 0, w, w), lin = Float32Array.from({ length: 256 }, (_, i) => (i / 255) <= .04045 ? i / 255 / 12.92 : ((i / 255 + .055) / 1.055) ** 2.4), red = new Float32Array(w * w), out = new Uint8Array(w * w * 4), step = .0022 * w;
		for (let i = 0; i < w * w; i++) red[i] = lin[d.data[i * 4]] - lin[d.data[i * 4 + 1]];
		for (let y = 0, i = 0; y < w; y++) for (let k = 0; k < w; k++, i++) {
			let a = 0, b = 0; for (let j = 0; j < 7; j++) { const o = Math.round(step * j); a = Math.max(a, red[y * w + Math.max(0, k - o)]); b = Math.max(b, red[y * w + Math.min(w - 1, k + o)]); }
			const t = (map.flipY ? w - 1 - y : y) * w + k; out.set(d.data.subarray(i * 4, i * 4 + 3), t * 4); out[t * 4 + 3] = Math.min(255, Math.min(a, b) / .04 * 255);
		}
		const own = new THREE.DataTexture(out, w, w); own.colorSpace = THREE.SRGBColorSpace; own.generateMipmaps = true; own.minFilter = THREE.LinearMipmapLinearFilter; own.magFilter = THREE.LinearFilter; own.anisotropy = 4; own.needsUpdate = true;
		return clothMaterial(own, { key: 'watchcoat', normalMap, colour: `
			vec3 c = diffuseColor.rgb;
			float l = dot( c, vec3( .3, .6, .1 ) );
			float legs = smoothstep( .002, .02, c.b - c.r ) * step( vRest.y, .95 );
			float near_ = texture2D( map, vMapUv ).a * .04;
			float shirt = smoothstep( .004, .016, near_ ), stripe = smoothstep( .004, .02, c.r - c.g );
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

/** Everything a character is dressed in and made of. */
export async function dress(look, info) {
	const png = (f, o = {}) => loadTexture(TEX + f, { srgb: true, repeat: false, anisotropy: 8, ...o });
	const cards = (map, color, roughness = .55) => new THREE.MeshStandardMaterial({ map, color, roughness, alphaTest: .32, side: THREE.DoubleSide });
	const [skin, eye, lash, uniform, shoe, teeth, tongue] = await Promise.all([
		skinTexture(look.skin), png('eyes_blackbrown.png'), png('eyelashes_eyelashes02.png'), UNIFORMS[look.uniform](look), png('outfit_shoes06.jpg'), png('teeth_teeth_base.png'), png('tongue_tongue01.jpg')]);
	const materials = {
		skin: skinMaterial(skin, look, info),
		eyes: new THREE.MeshPhysicalMaterial({ map: eye, roughness: .22, clearcoat: 1, clearcoatRoughness: .03, color: look.iris ? 0xd8cec4 : 0xb8aca4, alphaTest: .2 }),
		lashes: Object.assign(cards(lash, 0x0c0908), look.moustache ? { alphaTest: .75 } : {}),
		teeth: new THREE.MeshPhysicalMaterial({ map: teeth, color: 0xd8c8b0, roughness: .35 }), tongue: new THREE.MeshStandardMaterial({ map: tongue, color: 0x7a4a44, roughness: .45 }),
		strap: new THREE.MeshStandardMaterial({ color: 0x2a1509, roughness: .45, side: THREE.DoubleSide }),
		plaits: new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: .38 }),
		ribbons: new THREE.MeshStandardMaterial({ color: 0x7a0f12, roughness: .5, side: THREE.DoubleSide }),
		uniform, shoes: new THREE.MeshStandardMaterial({ map: shoe, color: 0x4a3a30, roughness: .5 }),
		gold: new THREE.MeshStandardMaterial({ color: 0xe0a848, roughness: .25, metalness: .6 }),
		shawl: clothMaterial(null, { key: 'shawl', roughness: 1, colour: `float yarn = n3( vRest * vec3( 900., 260., 900. ) );
			diffuseColor.rgb = vec3( .150, .022, .026 ) * ( .55 + .9 * yarn );` }),
		cap: clothMaterial(null, { key: 'cap' + look.capColour, uv: !!look.capColour, colour: `diffuseColor.rgb = vec3( ${(look.capColour ?? [.66, .62, .54]).join()} ); ${look.uniform === 'khaki' && look.capColour ? 'if ( vUv.y > 1.5 || vUv.y < .30 ) diffuseColor.rgb = vec3( .02, .014, .010 );' : ''}` }),
		glasses: new THREE.MeshStandardMaterial({ color: 0x6d6a62, roughness: .28, metalness: .9 }),
		lens: new THREE.MeshPhysicalMaterial({ color: 0x0a0c0c, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .16, depthWrite: false }),
	};
	if (look.saree) {                                             // cotton with a woven border; the free end has the widest one
		const f = c => c.map(v => v.toFixed(4)).join(), { cloth, border, fold } = look.saree, make = free => clothMaterial(null, { key: 'saree' + free + cloth + border, uv: true, roughness: .8, weave: 1.4, colour: `
			float e = ${free ? 'min( vUv.x, 1. - vUv.x ) * .26' : 'vUv.y * .95'}, edge = smoothstep( .036, .033, e ) * ( 1. - .7 * smoothstep( .0025, .0015, abs( e - .026 ) ) );
			${free ? 'float tail = smoothstep( .885, .89, vUv.y ); edge = max( edge, tail * ( .55 + .45 * step( .3, fract( vUv.y * 90. ) ) ) );' : ''}
			float buti = ${fold ? 'smoothstep( .012, .006, length( ( fract( vec2( vRest.x + vRest.z * .7, vRest.y ) * 11. + vec2( .5 * mod( floor( vRest.y * 11. ), 2. ), 0. ) ) - .5 ) / vec2( 11., 11. ) ) - .003 )' : '0.'};
			diffuseColor.rgb = mix( vec3( ${f(cloth)} ), vec3( ${f(border)} ), max( edge, buti * .7 ) );` });
		materials.saree = make(0); materials.pallu = make(1);
	}
	if (look.hair) materials.braid = materials.loose = strandMaterial(...look.hair);
	if (look.iris) materials.eyes.onBeforeCompile = s => {      // darker irises than the scan has
		s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
			diffuseColor.rgb *= mix( ${look.iris.toFixed(2)}, 1., smoothstep( .05, .15, dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ) ) );`);
	};
	for (const k of ['moustache', 'stubble', 'hair', 'brows']) if (look[k]) materials[k] = strandMaterial(...look[k]);
	if (look.hair) materials.plaits.color.setRGB(...look.hair[0].map(v => v * .8 + .003));
	if (materials.brows) materials.brows.specularIntensity = .12;
	return materials;
}

/** Load a character built and posed by people.py. */
export async function loadPerson(name, file = name) {
	const look = LOOKS[name];
	const [info, data] = await Promise.all([fetch(`baked/people/${file}.json`).then(r => r.json()), fetch(`baked/people/${file}.bin`).then(r => r.arrayBuffer())]);
	const materials = await dress(look, info), group = new THREE.Group();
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
