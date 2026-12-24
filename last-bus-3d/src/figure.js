import * as THREE from 'three';
import { loadTexture, loadSurface, canvas, fbm2, finishTexture, mix, smooth, wet } from './util.js';
import { WOMAN } from './story.js';

/** Light that soaks through thin wet cloth from behind, on top of three's own shading. */
export function makeTranslucent(material, amount) {
	material.onBeforeCompile = shader => {
		shader.fragmentShader = shader.fragmentShader
			.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll(
				'shadowCoord.z += shadowBias;',
				// Let light pass the first few centimetres so the cloth does not shadow its own back.
				'shadowCoord.z += shadowBias - 0.0132 / ( shadowCoord.w * shadowCoord.w );'))
			.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
				void RE_Direct_Cloth( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
					RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
					float through = saturate( dot( - geometryNormal, directLight.direction ) );
					reflectedLight.directDiffuse += through * ${amount.toFixed(3)} * directLight.color * material.diffuseColor;
				}
				#undef RE_Direct
				#define RE_Direct RE_Direct_Cloth`);
	};
	material.customProgramCacheKey = () => `cloth${amount}`;
	return material;
}

function sareeTexture(fabric, border, muddy = false) {
	const w = 2048, h = 2048;
	return finishTexture(new THREE.CanvasTexture(canvas(w, h, (g) => {
		g.fillStyle = '#2b4a3a';
		g.fillRect(0, 0, w, h);
		g.globalCompositeOperation = 'multiply';
		g.globalAlpha = 0.5;
		g.filter = 'grayscale(1) brightness(2.2)';
		for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.drawImage(fabric, x * 512, y * 512, 512, 512);
		g.filter = 'none';
		g.globalAlpha = 1;
		g.globalCompositeOperation = 'source-over';
		g.fillStyle = 'rgba(150,126,78,.26)';          // small woven buttis
		for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) {
			g.beginPath();
			g.ellipse((x + (y % 2) / 2 + .5) * w / 30, (y + .5) * h / 30, 5, 8, 0, 0, 7);
			g.fill();
		}
		const band = (x, y, bw, bh, horizontal) => {
			g.fillStyle = '#55201a'; g.fillRect(x, y, bw, bh);
			g.fillStyle = '#7d6334';
			const n = 64;
			for (let i = 0; i < n; i++) {
				if (horizontal) g.fillRect(x + (i + .15) * bw / n, y + bh * .25, bw / n * .7, bh * .5);
				else g.fillRect(x + bw * .25, y + (i + .15) * bh / n, bw * .5, bh / n * .7);
			}
			if (horizontal) { g.fillRect(x, y, bw, bh * .1); g.fillRect(x, y + bh * .9, bw, bh * .1); }
			else { g.fillRect(x, y, bw * .1, bh); g.fillRect(x + bw * .9, y, bw * .1, bh); }
		};
		border(band, w, h);
		// Soaked cloth is blotchy, and the hem has been dragged through mud.
		const d = g.getImageData(0, 0, w, h);
		for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
			const wetness = 0.25 + 1.25 * fbm2(x * 0.004, y * 0.003, 5);
			const m = muddy ? smooth(0.74, 1.04, 1 - y / h + 0.30 * (fbm2(x * 0.009, y * 0.005 + 40, 4) - 0.5)) * 0.85 : 0;
			d.data[o] = mix(d.data[o] * wetness, 40, m);
			d.data[o + 1] = mix(d.data[o + 1] * wetness, 32, m);
			d.data[o + 2] = mix(d.data[o + 2] * wetness, 24, m);
		}
		g.putImageData(d, 0, 0);
	})), { srgb: true, repeat: false, anisotropy: 8 });
}

/** The passenger: baked body and cloth, interpolated between frames for motion blur. */
export async function buildFigure() {
	const info = await (await fetch('baked/figure.json')).json();
	const data = await (await fetch('baked/figure.bin')).arrayBuffer();
	const group = new THREE.Group();
	group.position.copy(WOMAN);
	group.rotation.y = Math.PI;       // she faces the oncoming bus

	const [skin, hair, fabric] = await Promise.all([
		loadTexture('assets/body/textures/skin_young_african_female.jpg', { srgb: true, repeat: false }),
		loadTexture('assets/body/textures/hair_long01.png', { srgb: true, repeat: false }),
		loadSurface('quatrefoil_jacquard_fabric')]);
	const weave = fabric.nor.clone();
	weave.repeat.set(9, 9);

	const S = p => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p });
	const hem = sareeTexture(fabric.diff.image, (band, w, h) => band(0, 0, w, h * .055, true), true);
	const veil = sareeTexture(fabric.diff.image, (band, w, h) => {
		band(0, h * .955, w, h * .045, true); band(0, 0, w * .05, h, false); band(w * .95, 0, w * .05, h, false);
	});
	const materials = {
		skin: wet(S({ map: skin, roughness: 0.62, side: THREE.FrontSide }), { dark: 0.5, gloss: 0.9 }),
		hair: wet(S({ map: hair, color: 0x5a4a40, roughness: 0.75, alphaTest: 0.35 }), { dark: 0.6, gloss: 0.7 }),
		bundle: makeTranslucent(wet(S({ color: 0x5d5346, roughness: 0.95, normalMap: weave }), { dark: 0.62, gloss: 0.75 }), 0.10),
		blanket: makeTranslucent(wet(S({ color: 0x5d5346, roughness: 0.95, normalMap: weave }), { dark: 0.42, gloss: 0.7 }), 0.12),
		skirt: makeTranslucent(wet(S({ map: hem, roughness: 0.95, normalMap: weave }), { dark: 0.52, gloss: 0.66 }), 0.14),
		veil: makeTranslucent(wet(S({ map: veil, roughness: 0.95, normalMap: weave }), { dark: 0.55, gloss: 0.66 }), 0.32),
	};
	for (const m of Object.values(materials)) m.normalScale?.set(0.8, 0.8);
	// The blouse is painted onto the body along a signed outline baked per vertex.
	materials.skin.onBeforeCompile = shader => {
		shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float cover; varying float vCover;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCover = cover; transformed += objectNormal * .004 * step( 0., cover );');
		shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCover;')
			.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, vec3( .0075, .017, .0115 ), step( 0., vCover ) );')
			.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, .72, step( 0., vCover ) );');
	};

	const tracks = {};
	for (const [k, t] of Object.entries(info.tracks)) {
		tracks[k] = { ...t, raw: new Uint16Array(data, t.offset, info.frames * t.verts * 3), pos: new Float32Array(t.verts * 3) };
	}
	const meshes = Object.entries(info.meshes).map(([k, m]) => {
		const g = new THREE.BufferGeometry();
		const vmap = new Uint32Array(data, m.vmap, m.count);
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m.count * 3), 3));
		g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m.count * 3), 3));
		g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(data, m.uv, m.count * 2), 2));
		if (k === 'skin') g.setAttribute('cover', new THREE.BufferAttribute(new Float32Array(data, info.cover, m.count), 1));
		const index = new Uint32Array(data, m.index, m.indices);
		g.setIndex(new THREE.BufferAttribute(index, 1));
		g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.5);
		const mesh = new THREE.Mesh(g, materials[k]);
		mesh.castShadow = mesh.receiveShadow = true;
		group.add(mesh);
		return { g, vmap, index, track: tracks[m.track], shared: new Float32Array(tracks[m.track].verts * 3) };
	});

	function update(t) {
		const f = Math.min(Math.max(t * info.fps, 0), (info.length ?? info.frames) - 1.0001);
		const whole = Math.floor(f), k = f - whole;
		const i = info.pick ? info.pick.indexOf(whole) : whole;       // the speed test ships only a few frames
		for (const tr of Object.values(tracks)) {
			const n = tr.verts * 3, a = i * n, b = a + n;
			for (let j = 0; j < n; j++) {
				const c = j % 3;
				tr.pos[j] = tr.min[c] + (tr.raw[a + j] * (1 - k) + tr.raw[b + j] * k) / 65535 * (tr.max[c] - tr.min[c]);
			}
		}
		for (const { g, vmap, index, track, shared } of meshes) {
			const p = track.pos;
			shared.fill(0);         // smooth normals across UV seams
			for (let j = 0; j < index.length; j += 3) {
				const a = vmap[index[j]] * 3, b = vmap[index[j + 1]] * 3, c = vmap[index[j + 2]] * 3;
				const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
				const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
				const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
				for (const q of [a, b, c]) { shared[q] += nx; shared[q + 1] += ny; shared[q + 2] += nz; }
			}
			const pos = g.attributes.position.array, nor = g.attributes.normal.array;
			for (let j = 0; j < vmap.length; j++) {
				const s = vmap[j] * 3, d = j * 3;
				const l = 1 / (Math.hypot(shared[s], shared[s + 1], shared[s + 2]) || 1);
				pos[d] = p[s]; pos[d + 1] = p[s + 1]; pos[d + 2] = p[s + 2];
				nor[d] = shared[s] * l; nor[d + 1] = shared[s + 1] * l; nor[d + 2] = shared[s + 2] * l;
			}
			g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
		}
	}
	return { group, update };
}
