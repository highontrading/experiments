import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, finishTexture, fbm2, loadModel, loadSurface, meshesOf, mix, noise2, rng, shadowed, wet } from './util.js';
import { STONE, WOMAN, roadCentre } from './story.js';
import { vergeHeight } from './ground.js';

const W = 0.46, H = 0.98, D = 0.19;      // milestone, including the part in the ground

/** Hand-painted milestone face over scanned plaster: colour, flaking letters and grime. */
function stonePaint(plaster, moss) {
	const w = 1024, h = Math.round(1024 * H / W);
	const colour = canvas(w, h, (g) => {
		g.drawImage(plaster, 0, 0, 2048, 2048, 0, 0, w, w);
		g.drawImage(plaster, 0, 0, 2048, 2048, 0, w, w, w);
		g.drawImage(plaster, 0, 0, 2048, 2048, 0, 2 * w, w, w);
		g.globalCompositeOperation = 'multiply';
		g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, w, h);
		const layer = canvas(w, h, (p) => {
			p.fillStyle = '#8e2419';
			p.fillRect(0, 0, w, h * 0.245);
			p.fillStyle = '#17120e';
			p.textAlign = 'center';
			p.font = '700 150px FreeSans';
			p.fillText('घाटमळी', w / 2, h * 0.375);
			p.save();
			p.translate(w / 2, h * 0.455); p.scale(0.86, 1);
			p.font = '700 158px "DejaVu Sans"';
			p.fillText('GHATMALI', 0, 0);
			p.restore();
			p.save();
			p.translate(w / 2, h * 0.70); p.scale(0.95, 1.12);
			p.font = '700 500px "DejaVu Sans"';
			p.fillText('13', 0, 0);
			p.restore();
			// Paint has flaked away where the plaster is worn.
			const d = p.getImageData(0, 0, w, h);
			for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
				const n = fbm2(x * 0.018, y * 0.018, 5), fine = noise2(x * 0.16, y * 0.09);
				const keep = Math.min(1, Math.max(0, (0.67 + 0.10 * fine - n) * 9));
				d.data[o + 3] *= keep * (0.80 + 0.2 * noise2(x * 0.03, y * 0.004));
			}
			p.putImageData(d, 0, 0);
		});
		g.drawImage(layer, 0, 0);
		// Rain streaks, soot and splashed mud.
		const r = rng(5);
		for (let i = 0; i < 90; i++) {
			const x = r() * w, y = r() * h * 0.6, l = 120 + r() * 700, a = 0.05 + r() * 0.13;
			const f = g.createLinearGradient(0, y, 0, y + l);
			f.addColorStop(0, `rgba(48,42,32,${a})`); f.addColorStop(1, 'rgba(48,42,32,0)');
			g.fillStyle = f; g.fillRect(x, y, 3 + r() * 26, l);
		}
		const f = g.createLinearGradient(0, h * 0.62, 0, h * 0.92);
		f.addColorStop(0, 'rgba(92,70,46,0)'); f.addColorStop(1, 'rgba(70,52,34,1)');
		g.fillStyle = f; g.fillRect(0, h * 0.62, w, h);
		g.globalAlpha = 0.55;
		g.drawImage(moss, 0, 0, 2048, 2048, 0, 0, w, h);
	});
	return finishTexture(new THREE.CanvasTexture(colour), { srgb: true, anisotropy: 8 });
}

async function buildStone() {
	const [plaster, moss] = await Promise.all(['white_rough_plaster', 'worn_mossy_plasterwall'].map(loadSurface));
	const s = new THREE.Shape(), rise = 0.17;
	s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H - rise);
	s.bezierCurveTo(W / 2, H - 0.02, W / 4, H, 0, H);
	s.bezierCurveTo(-W / 4, H, -W / 2, H - 0.02, -W / 2, H - rise);
	const g = new THREE.ExtrudeGeometry(s, { depth: D - 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 5, curveSegments: 24, steps: 6 });
	g.translate(0, 0, -D / 2 + 0.025);
	const p = g.attributes.position, uv = new Float32Array(p.count * 2);
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
		const chip = 0.010 * (fbm2(x * 14 + z * 9 + 5, y * 14 - z * 7, 3) - 0.5);
		p.setXYZ(i, x * (1 + chip * 2), y + chip * 0.8, z + chip);
		uv[i * 2] = 0.5 + x / (W + 0.05);
		uv[i * 2 + 1] = y / H;
	}
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	const smoothed = toCreasedNormals(g, 0.7);
	const nor = plaster.nor.clone();
	nor.repeat.set(1, H / W);
	const m = wet(new THREE.MeshStandardMaterial({ map: stonePaint(plaster.diff.image, moss.diff.image), normalMap: nor, roughness: 0.82 }), { dark: 0.62, gloss: 1 });
	m.normalScale.set(0.7, 0.7);
	const mesh = shadowed(new THREE.Mesh(smoothed, m));
	mesh.position.copy(STONE);
	mesh.position.y = -0.03;
	mesh.rotation.set(-0.045, Math.PI + 0.13, 0.05);       // leaning, turned a little to the road
	return mesh;
}

/** Steel crash barrier on the valley side, torn open at the milestone. */
async function buildBarrier() {
	const steel = await loadSurface('green_metal_rust');
	const metal = wet(new THREE.MeshStandardMaterial({ color: 0x8b8a84, roughnessMap: steel.rough, normalMap: steel.nor, roughness: 1 }), { dark: 0.55, gloss: 0.62 });
	metal.metalness = 0.55;
	const posts = wet(new THREE.MeshStandardMaterial({ color: 0x77736a, normalMap: steel.nor, roughness: 0.8 }), { dark: 0.5, gloss: 0.6 });
	const group = new THREE.Group();
	const profile = [[0, -.155], [.03, -.145], [.075, -.10], [.075, -.055], [.03, -.012], [.03, .012], [.075, .055], [.075, .10], [.03, .145], [0, .155]];
	const rail = (z0, z1, tear) => {
		const n = 60, pos = [], uv = [], index = [];
		for (let i = 0; i <= n; i++) {
			const k = i / n, z = mix(z0, z1, k);
			// Near the gap the rail is dragged out over the drop and twisted.
			const near = Math.exp(-Math.abs(z - tear) / 0.9);
			const x = roadCentre(z) + 4.72 + 1.15 * near ** 1.6 + 0.02 * Math.sin(z * 2.1);
			const y = 0.62 + vergeHeight(4.7, z) - 0.42 * near ** 2, roll = 1.1 * near ** 1.5;
			for (const [a, b] of profile) {
				pos.push(x - a * Math.cos(roll) - b * Math.sin(roll), y + b * Math.cos(roll) - a * Math.sin(roll), z + 0.25 * near * b);
				uv.push(z * 0.4, b * 1.5);
			}
			if (i < n) for (let j = 0; j < profile.length - 1; j++) {
				const a = i * profile.length + j, c = a + profile.length;
				index.push(a, a + 1, c, a + 1, c + 1, c);
			}
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		g.setIndex(index); g.computeVertexNormals();
		metal.side = THREE.DoubleSide;
		group.add(new THREE.Mesh(g, metal));
	};
	rail(-60, -4.6, -4.6);
	rail(6.4, 38, 6.4);
	const post = new THREE.BoxGeometry(0.11, 1.05, 0.13);
	for (let z = -58; z < 38; z += 2.6) {
		if (z > -4.4 && z < 6.2) continue;
		const bent = Math.exp(-Math.min(Math.abs(z + 4.6), Math.abs(z - 6.4)) / 0.9);
		const m = new THREE.Mesh(post, posts);
		m.position.set(roadCentre(z) + 4.88 + 0.35 * bent, 0.28 + vergeHeight(4.9, z) + 0.1, z);
		m.rotation.z = -0.55 * bent;
		group.add(m);
	}
	return shadowed(group);
}

/** Scatter copies of scanned plants as instances. */
function scatter(meshes, spots, dark = 0.55, casts = false) {
	const group = new THREE.Group(), q = new THREE.Quaternion(), e = new THREE.Euler();
	meshes.forEach((mesh, k) => {
		const mine = spots.filter((_, i) => i % meshes.length === k);
		if (!mine.length) return;
		const m = wet(mesh.material.clone(), { dark, gloss: 0.6 });
		m.side = THREE.DoubleSide;
		const inst = new THREE.InstancedMesh(mesh.geometry, m, mine.length);
		mine.forEach(({ x, y, z, s, turn, lean = 0 }, i) => {
			q.setFromEuler(e.set(lean, turn, lean * 0.6));
			inst.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)));
		});
		inst.computeBoundingSphere();
		inst.receiveShadow = true;
		inst.castShadow = casts;       // only plants the headlights rake across in view
		group.add(inst);
	});
	return group;
}

const clear = (x, z) => Math.hypot(x - STONE.x, z - STONE.z) > 0.33 && Math.hypot(x - WOMAN.x, z - WOMAN.z) > 0.36;

async function buildPlants() {
	const names = ['grass_medium_01', 'grass_medium_02', 'weed_plant_02', 'fern_02', 'nettle_plant', 'searsia_lucida'];
	const [g1, g2, weed, fern, nettle, bush] = (await Promise.all(names.map(loadModel))).map(meshesOf);
	const r = rng(31), group = new THREE.Group();
	const spots = (n, u0, u1, z0, z1, s0, s1, lean = 0.15) => {
		const out = [];
		for (let tries = 0; out.length < n && tries < n * 6; tries++) {
			const z = mix(z0, z1, r()), u = mix(u0, u1, r());
			// Grass grows in tufts rather than evenly.
			if (fbm2(u * 1.3 + 60, z * 1.3, 3) < 0.44 || !clear(u, z)) continue;
			out.push({ x: roadCentre(z) + u, y: vergeHeight(u, z) - 0.015, z, s: mix(s0, s1, r()), turn: r() * 6.28, lean: (r() - 0.5) * lean });
		}
		return out;
	};
	const small = g1.filter(m => m.geometry.attributes.position.count < 2700);
	group.add(scatter(small, spots(230, 3.45, 5.6, -4, 7, 1.0, 1.9), 0.5, true));
	group.add(scatter(g2, spots(110, 3.55, 5.6, -4, 7, 0.9, 1.5), 0.5, true));
	group.add(scatter(small, spots(90, 3.7, 5.4, -20, -4, 1.3, 2.2), 0.5));
	group.add(scatter(weed, spots(40, 3.4, 5.0, -3.5, 6, 1.2, 2.2), 0.6));
	group.add(scatter(nettle, spots(12, 4.4, 5.5, -2.5, 5, 1.6, 2.6), 0.6, true));
	group.add(scatter(fern, spots(16, 4.7, 6.2, -4, 8, 0.7, 1.1), 0.55));
	group.add(scatter(small, spots(80, -3.6, -5.2, -14, 8, 1.2, 2.2), 0.5));
	group.add(scatter(fern, spots(26, -4.8, -6.4, -20, 8, 0.9, 1.5), 0.55));
	// Tufts pressed against the foot of the milestone.
	const foot = [];
	for (let i = 0; i < 17; i++) {
		const a = r() * 6.28, d = 0.24 + r() * 0.12, x = STONE.x + Math.cos(a) * d * 1.15, z = STONE.z + Math.sin(a) * d * 0.75;
		foot.push({ x, y: vergeHeight(x, z) - 0.02, z, s: 0.7 + r() * 0.6, turn: r() * 6.28, lean: (r() - .5) * .3 });
	}
	group.add(scatter(g2, foot, 0.5, true));
	// Bushes: trunk, twigs and leaves are separate meshes of the same plant.
	const plants = [[0, 1, 2], [9, 10, 11]].map(ids => ids.map(i => bush[i]).filter(Boolean));
	plants.forEach((parts, k) => {
		const list = spots(7, -5.6, -8.5, -24, 8, 0.9, 1.6).concat(k ? spots(5, 5.7, 6.4, -14, 12, 0.6, 1.0) : []);
		for (const part of parts) group.add(scatter([part], list, 0.5));
	});
	return group;
}

async function buildRocks() {
	const [f1, f2, set1, set2] = (await Promise.all(['rock_face_01', 'rock_face_02', 'rock_moss_set_01', 'rock_moss_set_02'].map(loadModel))).map(meshesOf);
	const group = new THREE.Group(), r = rng(12);
	const place = (mesh, x, y, z, s, turn, tilt = 0) => {
		const m = new THREE.Mesh(mesh.geometry, mesh.material.isWet ? mesh.material : wet(mesh.material, { dark: 0.55, gloss: 0.55 }));
		mesh.material.isWet = true;
		m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(tilt, turn, 0);
		group.add(m);
	};
	for (let i = 0; i < 9; i++) {
		const z = -44 + i * 6.2;
		place(i % 2 ? f1[0] : f2[0], roadCentre(z) - 5.9 - r() * 0.7, -0.3, z, 1.25 + r() * 0.6, Math.PI / 2 + (r() - .5) * .5, -0.1);
	}
	for (let i = 0; i < 16; i++) {
		const z = -26 + r() * 36, u = -4.5 - r() * 0.8, set = r() < .5 ? set1 : set2;
		place(set[Math.floor(r() * set.length)], roadCentre(z) + u, vergeHeight(u, z) + 0.02, z, 0.16 + r() * 0.34, r() * 6.28);
	}
	for (const [x, z, s] of [[4.42, .30, .15], [3.72, -.42, .085], [4.3, -.5, .11], [4.75, 1.5, .24], [3.62, 1.15, .06], [4.9, -1.7, .28], [3.85, 3.4, .10]]) {
		place(set2[Math.floor(r() * set2.length)], x, vergeHeight(x, z) + 0.02, z, s, r() * 6.28);
	}
	return shadowed(group);
}

/** The dead tamarind: a scanned tree with every leaf removed. */
async function buildTree() {
	const scene = await loadModel('island_tree_02'), group = new THREE.Group();
	const bark = await loadSurface('jolcham_oak_bark_01');
	for (const mesh of meshesOf(scene)) {
		if (/leaves/.test(mesh.material.name)) continue;
		const m = wet(mesh.material, { dark: 0.5, gloss: 0.6 });
		if (/branches/.test(m.name)) { m.map ??= bark.diff; m.color.multiplyScalar(0.8); }
		group.add(new THREE.Mesh(mesh.geometry, m));
	}
	group.scale.setScalar(1.75);
	group.position.set(5.75, vergeHeight(5.75, 4.3) - 0.15, 4.3);
	group.rotation.y = 2.4;
	return group;           // no lamp shines through it, so it casts no shadow
}

export async function buildSet() {
	const [stone, barrier, plants, rocks, tree] = await Promise.all([buildStone(), buildBarrier(), buildPlants(), buildRocks(), buildTree()]);
	const group = new THREE.Group();
	group.add(stone, barrier, plants, rocks, tree);
	return { group, fine: [plants, tree] };
}
