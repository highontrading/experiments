import * as THREE from 'three';
import { HAIRS, LOOKS, dress } from './person.js';
import { PASS, clamp, noise2, smooth } from './util.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), vec = a => a.isVector3 ? a.clone() : V(...a);
const FACES = ['blink', 'smile', 'fear', 'sad', 'open'];
const turn = (axis, angle) => Q().setFromAxisAngle(axis.clone().normalize(), angle);
const euler = ([x, y, z = 0]) => turn(V(0, 1, 0), y).multiply(turn(V(1, 0, 0), x)).multiply(turn(V(0, 0, 1), z));

/** Moves a face: adds the blended shapes to a material that already has its own shader changes. */
function faced(material, face) {
	const own = material.onBeforeCompile, key = material.customProgramCacheKey?.bind(material);
	material.onBeforeCompile = (s, r) => {
		own?.call(material, s, r);
		s.uniforms.face = { value: face };
		s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float face[ 5 ]; attribute vec3 ${FACES.map(f => 'to_' + f).join(', ')};`)
			.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += ${FACES.map((f, i) => `to_${f} * face[ ${i} ]`).join(' + ')};`);
	};
	material.customProgramCacheKey = () => 'faced' + (key?.() ?? '');
	return material;
}

const files = new Map(), once = (k, f) => files.get(k) ?? files.set(k, f()).get(k);

/**
 * A person who can move. Describe what they do at time t with `actor.act = t => ({ ... })`:
 *   at: [x, y, z], turn     where they stand (metres) and which way they face (radians, 0 looks along +z)
 *   pose: 'stand'           a named pose from cast.py; or pose: ['a', 'b', k] to go from one to the other
 *   aim: { bone: [..] }     extra changes, as in cast.py
 *   look: [x, y, z]         a point in the room for head and eyes; lookAmount 0..1, eyesOnly
 *   handR, handL: { at: [x,y,z], dir, palm, curl, elbow }   put the middle of the palm at a point in the room
 *   walk: metres walked     steps in time with the ground covered; run: true
 *   hips: [x, y, z]         puts the hips at a point in the room, for sitting; feet: [[x,y,z],[x,y,z]] keeps the feet there
 *   lean: [x, y, z]         bends the back; head: [x, y, z] adds to the head
 *   face: { blink, smile, fear, sad, open }   0..1;  still: true stops breathing and blinking (the dead)
 */
export class Actor {
	constructor(name, info, data, poses, materials, look) {
		Object.assign(this, { name, info, poses, materials });
		const n = info.bones.length;
		this.index = Object.fromEntries(info.bones.map((b, i) => [b, i]));
		this.head = Array.from({ length: n }, (_, i) => V(...info.head.slice(i * 3, i * 3 + 3))); this.tail = Array.from({ length: n }, (_, i) => V(...info.tail.slice(i * 3, i * 3 + 3)));
		this.order = []; const done = new Set([-1]);
		while (this.order.length < n) info.parent.forEach((p, i) => { if (!done.has(i) && done.has(p)) { done.add(i); this.order.push(i); } });
		this.R = Array.from({ length: n }, Q); this.T = Array.from({ length: n }, () => V());
		this.group = new THREE.Group(); this.rigid = []; this.held = []; this.far = 1; this.bounds = new THREE.Sphere(V(0, info.height / 2, 0), info.height * .8); this.face = new Float32Array(5); this.seed = [...name].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 997;
		const bones = Array.from({ length: n }, () => new THREE.Bone());
		this.skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
		this.skeleton.update = () => {}; this.skeleton.computeBoneTexture();
		const faces = new Set();
		for (const [key, m] of Object.entries(info.meshes)) {
			const g = new THREE.BufferGeometry(), at = (o, k) => new THREE.BufferAttribute(new Float32Array(data, o, m.count * k), k);
			g.setAttribute('position', at(m.position, 3)); g.setAttribute('rest', g.attributes.position); g.setAttribute('normal', at(m.normal, 3)); g.setAttribute('uv', at(m.uv, 2));
			g.setIndex(new THREE.BufferAttribute(new Uint32Array(data, m.index, m.indices), 1));
			if (m.scalp !== undefined) g.setAttribute('scalp', at(m.scalp, 1));
			const material = materials[key];
			if (m.shapes) { for (const f of FACES) g.setAttribute('to_' + f, at(m.shapes[f], 3)); if (!faces.has(material)) { faces.add(material); faced(material, this.face); } }
			let mesh;
			if (m.rigid) { mesh = new THREE.Mesh(g, material); mesh.matrixAutoUpdate = false; this.rigid.push([mesh, this.index[m.rigid]]); }
			else {
				g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(data, m.bones, m.count * 4), 4)); g.setAttribute('skinWeight', at(m.weights, 4));
				mesh = new THREE.SkinnedMesh(g, material); mesh.bindMode = 'detached'; mesh.bind(this.skeleton, new THREE.Matrix4());
			}
			mesh.name = key; mesh.frustumCulled = false; if (mesh.isSkinnedMesh) { mesh.boundingSphere = this.bounds; mesh.frustumCulled = true; } mesh.castShadow = !HAIRS.has(key); mesh.receiveShadow = true;
			// Strands are stored in random order, so any run of them is a fair sample: near the camera every hair is drawn twice in a frame, further away fewer of them (see far below).
			const share = look.shares?.[key] ?? (HAIRS.has(key) && key !== 'lashes' && key !== 'brows' ? 1 : 0);
			if (share) mesh.onBeforeRender = () => { const n = share * this.far, run = Math.floor(m.indices / 6 / n) * 6; g.setDrawRange(PASS.n % n * run, run); };
			this.group.add(mesh);
		}
		const side = s => {                                        // the hand's own axes, from the unposed skeleton
			const w = this.head[this.index['wrist.' + s]], i = this.head[this.index['finger2-1.' + s]], p = this.head[this.index['finger5-1.' + s]];
			const x = i.clone().add(p).multiplyScalar(.5).sub(w), long = x.length(); x.normalize();
			const y = i.clone().sub(p); y.addScaledVector(x, -y.dot(x)).normalize();
			return { x, y, z: x.clone().cross(y).multiplyScalar(s === 'L' ? -1 : 1).normalize(), long };
		};
		this.hand = { L: side('L'), R: side('R') };
		for (const s of 'LR') {                                    // make z the direction the palm faces: towards the curled fingertips
			const h = this.hand[s], a = this.head[this.index['finger3-1.' + s]], b = this.tail[this.index['finger3-3.' + s]];
			if (b.clone().sub(a).dot(h.z) < 0) h.z.negate();
		}
		this.act = () => ({}); this.group.name = name;
	}

	/** Fix an object to a hand. In the hand's own frame x runs along the fingers, y towards the thumb side, z out of the palm. `along` points the object's own up. A pen: at [.055, .036, .052], along [-.35, .25, -.9], with the palm turned sideways and curl .6. */
	hold(side, object, { at = [0, 0, 0], rot = [0, 0, 0], along } = {}) {
		const g = new THREE.Group(); object.position.set(...at); object.rotation.set(...rot); if (along) object.quaternion.setFromUnitVectors(V(0, 1, 0), V(...along).normalize()); g.add(object); g.matrixAutoUpdate = false; this.group.add(g);
		this.held.push([g, side]); return object;
	}

	/** Fix an object to any bone (an anklet to 'foot.L', a cap to 'head'). `at` and `rot` are in the unposed body: x to their left, y up, z forward, from the start of the bone. */
	attach(bone, object, { at = [0, 0, 0], rot = [0, 0, 0] } = {}) {
		const g = new THREE.Group(); object.position.copy(this.head[this.index[bone]]).add(V(...at)); object.rotation.set(...rot); g.add(object); g.matrixAutoUpdate = false; this.group.add(g);
		this.held.push([g, null, this.index[bone]]); return object;
	}

	at(bone) { return this.group.localToWorld(this.local(bone)); }
	local(bone) { const i = this.index[bone]; return this.head[i].clone().applyQuaternion(this.R[i]).add(this.T[i]); }

	/** Two-bone reach. Gives the directions of the upper and lower limb. */
	reach(from, to, a, b, pole) {
		const d = to.clone().sub(from), long = clamp(d.length(), Math.abs(a - b) + .01, (a + b) * .999), dir = d.normalize();
		const cos = clamp((a * a + long * long - b * b) / (2 * a * long), -1, 1), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
		const knee = dir.clone().multiplyScalar(a * cos).addScaledVector(side, a * Math.sqrt(1 - cos * cos));
		return [knee.clone().normalize(), dir.multiplyScalar(long).sub(knee).normalize()];
	}

	aims(pose) {
		const p = {};
		for (const [k, v] of Object.entries({ ...this.poses.rest, ...(typeof pose === 'string' ? this.poses[pose] ?? (() => { throw new Error('no pose ' + pose); })() : pose) })) p[k] = v;
		return p;
	}

	/** Orientation and place of every bone for one description. */
	solve(s, t) {
		const { index, head, tail, info, R, T } = this, two = Array.isArray(s.pose), A = this.aims(two ? s.pose[0] : s.pose ?? 'stand'), B = two ? this.aims(s.pose[1]) : null, k = two ? smooth(0, 1, s.pose[2]) : 0;
		const place = s.at ? vec(s.at) : V(), face = s.turn ?? 0, back = turn(V(0, 1, 0), -face), into = p => vec(p).sub(place).applyQuaternion(back), dir = p => vec(p).applyQuaternion(back);
		const live = s.still ? 0 : 1, breath = Math.sin(t * 1.65 + this.seed) * live, sway = f => (noise2(t * f + this.seed, this.seed * 1.7) - .5) * live;
		const len = (a, b) => head[index[a]].distanceTo(head[index[b]]), hipsY = head[index['upperleg01.L']].y;
		const extra = { spine03: [.006 * breath, 0, .012 * sway(.23)], spine01: [-.012 * breath + (s.lean?.[0] ?? 0) * .35, (s.lean?.[1] ?? 0) * .4, (s.lean?.[2] ?? 0) * .35], spine02: [(s.lean?.[0] ?? 0) * .35, (s.lean?.[1] ?? 0) * .3, (s.lean?.[2] ?? 0) * .35], spine04: [(s.lean?.[0] ?? 0) * .3, (s.lean?.[1] ?? 0) * .3, (s.lean?.[2] ?? 0) * .3] };
		const move = V(0, 0, 0), feet = {}, arms = {};
		if (s.walk !== undefined) {
			const cycle = (s.run ? 1.75 : 1.24) * (info.height / 1.62), ph = s.walk / cycle, st = s.run ? .42 : .60, amp = Math.min(1, s.stride ?? 1);
			for (const [side, o] of [['L', 0], ['R', .5]]) {
				const f = ((ph + o) % 1 + 1) % 1, ankle = head[index['foot.' + side]], z = f < st ? .5 - f / st : -.5 + smooth(0, 1, (f - st) / (1 - st)), up = f < st ? 0 : Math.sin((f - st) / (1 - st) * Math.PI);
				feet[side] = { at: V(ankle.x * .75, ankle.y + .13 * up * amp * (s.run ? 1.7 : 1) + .05 * smooth(.72, 1, f / st) * (f < st), z * st * cycle * amp + .01), pitch: f < st ? .55 * smooth(.6, 1, f / st) - .22 * smooth(.25, 0, f / st) : .55 - .8 * smooth(0, .8, (f - st) / (1 - st)) };
			}
			move.y = -.028 * amp + .016 * amp * Math.cos(ph * 4 * Math.PI + .6); move.x = .014 * Math.sin(ph * 2 * Math.PI);
			extra.spine05 = [s.run ? .12 : .035, .07 * Math.sin(ph * 2 * Math.PI) * amp, 0]; extra.spine03[1] -= .11 * Math.sin(ph * 2 * Math.PI) * amp;
			const swing = (s.run ? .75 : .34) * amp * Math.sin(ph * 2 * Math.PI + .3), bend = s.run ? 1.1 : .22;
			for (const [side, q, x] of [['L', -swing, .16], ['R', swing, -.16]]) arms[side] = [V(x, -Math.cos(q), Math.sin(q) - .03), V(x * .4, -Math.cos(q + bend), Math.sin(q + bend + .1))];
		}
		if (s.hips) move.copy(into(s.hips)).sub(head[index['upperleg01.L']].clone().add(head[index['upperleg01.R']]).multiplyScalar(.5));
		if (s.crouch) move.y -= s.crouch;
		if (s.feet || s.crouch) for (const [i, side] of ['L', 'R'].entries()) { const f = s.feet?.[i], a = head[index['foot.' + side]]; feet[side] = { at: f ? into(f).add(V(0, a.y, 0)) : a.clone(), pitch: s.footPitch ?? 0 }; }
		const gaze = {}; let look = null;
		if (s.look) look = into(s.look);
		const limb = {}, hang = {};
		// Which way a palm should face: as asked, or towards the thigh when the arm just hangs.
		const palmOf = sd => limb[sd] ? limb[sd][3] ?? (s['hand' + sd]?.at ? null : V(sd === 'L' ? -1 : 1, 0, -.30)) : hang[sd] ? V(sd === 'L' ? -1 : 1, 0, -.30) : null;
		const roll = (q, sd, d, palm, share) => {
			if (!palm) return q;
			const a = this.hand[sd].z.clone().applyQuaternion(q), b = palm.clone(); a.addScaledVector(d, -a.dot(d)).normalize(); b.addScaledVector(d, -b.dot(d)).normalize();
			return turn(d, share * Math.atan2(a.clone().cross(b).dot(d), clamp(a.dot(b), -1, 1))).multiply(q);
		};
		for (const i of this.order) {
			const name = info.bones[i], p = info.parent[i], Rp = p < 0 ? Q() : R[p], joint = p < 0 ? head[i].clone().add(move) : head[i].clone().applyQuaternion(Rp).add(T[p]), sd = name.at(-1);
			const one = pose => {
				const act = pose[name];
				if (Array.isArray(act) && this.isTurn(pose, name)) return Rp.clone().multiply(euler(act));
				if (act) { const d = V(...act).normalize(), q = Q().setFromUnitVectors(tail[i].clone().sub(head[i]).applyQuaternion(Rp).normalize(), d).multiply(Rp); return act.length > 3 ? turn(d, act[3]).multiply(q) : q; }
				return null;
			};
			let q = one(A); if (two) { const b = one(B); q = q || b ? (q ?? Rp.clone()).slerp(b ?? Rp.clone(), k) : null; }
			const swingTo = d => Q().setFromUnitVectors(tail[i].clone().sub(head[i]).applyQuaternion(Rp).normalize(), d.clone().normalize()).multiply(Rp);
			const hs = s['hand' + sd];
			if (name.startsWith('upperarm01') && (hs?.at || arms[sd])) {
				if (hs?.at) {
					const hd = this.hand[sd], want = into(hs.at), to = hs.dir ? dir(hs.dir).normalize() : null, L1 = len('upperarm01.' + sd, 'lowerarm01.' + sd), L2 = len('lowerarm01.' + sd, 'wrist.' + sd);
					const pole = hs.elbow ? dir(hs.elbow) : V(sd === 'L' ? .55 : -.55, -1, -.35);
					let wrist = want.clone(); let r;
					for (let g = 0; g < 4; g++) { r = this.reach(joint, wrist, L1, L2, pole); wrist = want.clone().addScaledVector(to ?? r[1], -hd.long * .85); }
					const mix_ = hs.k ?? 1; limb[sd] = [r[0], r[1], to ?? r[1].clone(), hs.palm ? dir(hs.palm).normalize() : null, mix_];
				} else limb[sd] = [...arms[sd], arms[sd][1], null, 1];
			}
			if (name.startsWith('lowerarm02') && !limb[sd]) hang[sd] = !(A['wrist.' + sd] !== this.poses.rest['wrist.' + sd] || (two && B['wrist.' + sd] !== this.poses.rest['wrist.' + sd]));
			if (limb[sd] && /^(upperarm|lowerarm)/.test(name)) { const w = swingTo(limb[sd][name.startsWith('upper') ? 0 : 1]); q = q ? q.slerp(w, limb[sd][4]) : w; }
			if (name.startsWith('lowerarm02') && q) { const p = palmOf(sd); if (p) q = roll(q, sd, tail[i].clone().sub(head[i]).applyQuaternion(q).normalize(), p, .5 * (limb[sd]?.[4] ?? 1)); }
			if (limb[sd] && name.startsWith('wrist')) {
				const [, , d, palm, m] = limb[sd]; let w = swingTo(d);
				w = roll(w, sd, d, palm ?? palmOf(sd), 1);
				q = q && m < 1 ? q.slerp(w, m) : w;
			} else if (name.startsWith('wrist') && palmOf(sd)) q = roll(q ?? Rp.clone(), sd, this.hand[sd].x.clone().applyQuaternion(q ?? Rp).normalize(), palmOf(sd), 1);
			if (feet[sd] && name.startsWith('upperleg01')) limb['leg' + sd] = this.reach(joint, feet[sd].at, len('upperleg01.' + sd, 'lowerleg01.' + sd), len('lowerleg01.' + sd, 'foot.' + sd), s.knees ? dir(s.knees) : V(sd === 'L' ? .12 : -.12, .05, 1));
			if (feet[sd] && /^(upper|lower)leg/.test(name)) q = swingTo(limb['leg' + sd][name.startsWith('upper') ? 0 : 1]);
			if (feet[sd] && name.startsWith('foot')) q = turn(V(1, 0, 0), feet[sd].pitch);
			if (!q && name.startsWith('finger')) {
				const c = hs?.curl ?? A['curl.' + sd] ?? .42, c2 = two && hs?.curl === undefined ? c + ((B['curl.' + sd] ?? .42) - c) * k : c;
				if (name[6] !== '1' && '123'.includes(name[8])) { const palm = head[index['finger2-1.' + sd]].clone().sub(head[index['finger5-1.' + sd]]).multiplyScalar(sd === 'L' ? -1 : 1); q = Rp.clone().multiply(turn(palm, c2 * (name[8] === '2' ? 1.1 : .8)));
					if (name[8] === '1' && name[6] !== '3') {              // fingers lie closer together than in the scan
						const mid = index['finger3-1.' + sd], a = tail[i].clone().sub(head[i]).normalize(), b = tail[mid].clone().sub(head[mid]).normalize(), z = this.hand[sd].z;
						a.addScaledVector(z, -a.dot(z)).normalize(); b.addScaledVector(z, -b.dot(z)).normalize();
						q = q.multiply(turn(z, .75 * Math.atan2(a.clone().cross(b).dot(z), a.dot(b))));
					} }
				else if (name[6] === '1' && '123'.includes(name[8])) { // the thumb closes over the first finger
					const own = tail[i].clone().sub(head[i]).normalize(), h = this.hand[sd], to = h.x.clone().multiplyScalar(1).addScaledVector(h.z, .55).normalize();
					q = Rp.clone().multiply(turn(own.clone().cross(to), (name[8] === '1' ? .22 : .10) + (name[8] === '1' ? .30 : .42) * c2));
				}
			}
			q ??= Rp.clone();
			if (extra[name]) q = q.multiply(euler(extra[name]));
			if (name === 'neck01' && look) {                       // share the turn between neck, head and eyes
				const chest = Rp.clone().invert(), d = look.clone().sub(this.head[index.head].clone().sub(head[i]).add(joint)).applyQuaternion(chest).normalize(), m = s.lookAmount ?? .85;
				gaze.y = clamp(Math.atan2(d.x, d.z), -1.35, 1.35); gaze.x = clamp(-Math.asin(clamp(d.y, -1, 1)), -.75, .85); gaze.m = s.eyesOnly ? 0 : m;
			}
			if (gaze.y !== undefined && (name === 'neck01' || name === 'neck02' || name === 'head')) { const part = { neck01: .25, neck02: .2, head: .55 }[name] * gaze.m; q = (name === 'head' ? Rp.clone() : Rp.clone()).multiply(euler([gaze.x * part + .02 * sway(.31), gaze.y * part + .02 * sway(.27), 0])); }
			if (name === 'head') { q = q.multiply(euler([(s.head?.[0] ?? 0) + .012 * sway(.4), (s.head?.[1] ?? 0) + .016 * sway(.33), s.head?.[2] ?? 0])); }
			if (gaze.y !== undefined && name.startsWith('eye.')) q = q.multiply(euler([clamp(gaze.x * (1 - gaze.m), -.35, .35) + .02 * sway(1.7), clamp(gaze.y * (1 - gaze.m), -.5, .5) + .03 * sway(1.3), 0]));
			R[i].copy(q); T[i].copy(joint).sub(head[i].clone().applyQuaternion(q));
		}
	}

	/** In cast.py tuples turn a bone and lists aim it. JSON keeps only the numbers, so the bone's name decides. */
	isTurn(pose, name) { return /^(spine|neck|head|eye|root)/.test(name); }

	/** shadow(false): this person casts none, as the ten families of the shore. Lasts for the shot. */
	shadow(on) { this.group.traverse(m => { if (m.isMesh) { m.casts ??= m.castShadow; m.castShadow = on && m.casts; } }); }

	/** Let go of everything. Called between shots. */
	drop() { for (const [g] of this.held) g.removeFromParent(); this.held = []; this.shadow(true); }

	/** t is the time in the film; `from` is when the shot began, and act() counts from there. */
	update(t, from = 0) {
		const s = this.act(t - from) ?? {}; this.now = s;
		this.group.visible = s.hidden !== true;
		if (s.hidden) return;
		this.group.position.set(...(s.at ? vec(s.at).toArray() : [0, 0, 0])); this.group.rotation.y = s.turn ?? 0; this.group.updateMatrixWorld(true);
		this.solve(s, t); this.bounds.center.copy(this.local('spine03'));
		const m = new THREE.Matrix4(), one = V(1, 1, 1), out = this.skeleton.boneMatrices;
		for (let i = 0; i < this.R.length; i++) m.compose(this.T[i], this.R[i], one).toArray(out, i * 16);
		this.skeleton.boneTexture.needsUpdate = true;
		for (const [mesh, i] of this.rigid) { mesh.matrix.compose(this.T[i], this.R[i], one); mesh.matrixWorldNeedsUpdate = true; }
		for (const [g, side, bone] of this.held) {
			if (side === null) { g.matrix.compose(this.T[bone], this.R[bone], one); g.matrixWorldNeedsUpdate = true; continue; }
			const i = this.index['wrist.' + side], h = this.hand[side], q = this.R[i], basis = new THREE.Matrix4().makeBasis(h.x.clone().applyQuaternion(q), h.y.clone().applyQuaternion(q), h.z.clone().applyQuaternion(q));
			g.matrix.copy(basis).setPosition(this.local('wrist.' + side).addScaledVector(h.x.clone().applyQuaternion(q), h.long * .85)); g.matrixWorldNeedsUpdate = true;
		}
		// Blink every few seconds, for a sixth of a second.
		const beat = 3.1 + this.seed % 7 * .23, c = (t + this.seed * .37) % beat, blink = s.still ? 0 : Math.max(0, 1 - Math.abs(c - .1) / .09), f = s.face ?? {};
		FACES.forEach((k, i) => { this.face[i] = f[k] ?? 0; }); this.face[0] = Math.max(this.face[0], blink);
	}
}

/** Load a character baked with `python3 people.py --rig name`. `as` gives the body another skin, hair or dress from LOOKS. */
export async function loadActor(name, as = name) {
	const [info, data, poses] = await Promise.all([once(name + 'i', () => fetch(`baked/rig/${name}.json`).then(r => r.json())), once(name + 'd', () => fetch(`baked/rig/${name}.bin`).then(r => r.arrayBuffer())), once('poses', () => fetch('baked/rig/poses.json').then(r => r.json()))]);
	return new Actor(name, info, data, poses, await dress(LOOKS[as], info), LOOKS[as]);
}
