// Puts one islander together from the data made by build.py: skeleton, skin, hair, shorts, sunglasses and the rest.
import * as THREE from 'three';
import { weld } from '../parts/kit.js';
const raw = (b, A) => new A(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer), V = a => new THREE.Vector3(...a);

export function makePerson(data, tex, look) {
  const root = new THREE.Group(), list = data.bones.map(b => { const o = new THREE.Bone(); o.name = b.name; return o; }), bones = Object.fromEntries(list.map(b => [b.name, b]));
  data.bones.forEach((b, i) => { const h = V(b.head); if (b.parent < 0) { list[i].position.copy(h); root.add(list[i]); } else { list[i].position.copy(h.sub(V(data.bones[b.parent].head))); list[b.parent].add(list[i]); } });
  root.updateMatrixWorld(true); const skeleton = new THREE.Skeleton(list), rest = Object.fromEntries(data.bones.map(b => [b.name, V(b.head)]));
  const wear = (name, mat) => { const m = data.meshes[name], g = new THREE.BufferGeometry(), p = raw(m.p, Int16Array), q = new Float32Array(p.length); for (let i = 0; i < p.length; i++) q[i] = p[i] / 32767 * m.scale;
    g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(raw(m.n, Int8Array), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(raw(m.uv, Uint16Array), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(raw(m.b, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(raw(m.w, Uint8Array), 4, true)); g.setIndex(new THREE.BufferAttribute(raw(m.i, Uint16Array), 1));
    const o = new THREE.SkinnedMesh(g, mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); o.bind(skeleton, new THREE.Matrix4()); return o; };

  // skin: photographed colour, fine pores, a wet sheen, and light that softens and reddens where it turns to shadow
  const skin = new THREE.MeshPhysicalMaterial({ map: tex.skin, roughness: .52, clearcoat: look.wet ?? .25, clearcoatRoughness: .38, color: new THREE.Color(...(look.tone ?? [1.5, 1.42, 1.34])), bumpMap: tex.skinBump, bumpScale: look.bump ?? .3 });
  skin.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      { vec3 L=directionalLights[0].direction; float nl=dot(normal,L), wrap=clamp((nl+.42)/1.42,0.,1.)-clamp(nl,0.,1.); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.55,.38)*directionalLights[0].color*wrap*.045;
        float rim=pow(1.-clamp(dot(normal,geometryViewDir),0.,1.),3.); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.5,.35)*directionalLights[0].color*rim*clamp(dot(-geometryViewDir,L)+.3,0.,1.)*.05; }
      #endif`); };
  const lockMat = new THREE.MeshPhysicalMaterial({ map: tex.lock, normalMap: tex.lockN, normalScale: new THREE.Vector2(.9, .9), alphaTest: .3, side: THREE.DoubleSide, roughness: .46, specularIntensity: .55, envMapIntensity: .5, color: look.hairColour ?? '#544a43', vertexColors: true });
  const body = wear('body', skin), hairMat = new THREE.MeshPhysicalMaterial({ map: tex.hair, alphaTest: .35, side: THREE.DoubleSide, roughness: .85, color: '#3a332e' });
  wear('hair', hairMat); wear('brows', new THREE.MeshStandardMaterial({ map: tex.brows, color: '#2a211c', alphaTest: .22, side: THREE.DoubleSide, roughness: .8 })).castShadow = false; wear('eyes', new THREE.MeshPhysicalMaterial({ map: tex.eyes, roughness: .15, clearcoat: 1 }));
  wear('shorts', look.shorts);

  // things that ride on a bone, given in the body's own rest position
  const on = (bone, mesh) => { const g = new THREE.Group(); g.position.copy(rest[bone]).negate(); bones[bone].add(g); g.add(mesh); if (mesh.isGroup) weld(mesh); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); return mesh; };
  const M = data.marks, eL = V(M.eyes[0]), eR = V(M.eyes[1]), mid = eL.clone().add(eR).multiplyScalar(.5);
  const hair = on('head', new THREE.Mesh(locks(data.hair), lockMat));
  if (look.glasses) on('head', glasses(M, mid, eL.x - eR.x, look.glasses));
  if (look.shells) on('neck01', shells(M.neck.map(V)));
  if (look.watch) on('lowerarm02.L', watch(M.wrist.map(V), V(M.wristAxis)));
  return { root, bones, list, rest, data, body, skeleton, hair, hairCount: hair.geometry.index.count, on };
}

// every lock is a narrow, slightly cupped ribbon carrying a picture of a dozen strands
function locks(h) {
  const q = raw(h.p, Int16Array), wd = raw(h.w, Uint16Array), P = [], N = [], T = [], C = [], I = [], a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), o = new THREE.Vector3(), s = new THREE.Vector3(), cen = V(h.centre), at = (v, i, k) => v.set(q[(i * h.k + k) * 3], q[(i * h.k + k) * 3 + 1], q[(i * h.k + k) * 3 + 2]).multiplyScalar(h.scale / 32767), rnd = i => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < h.n; i++) { const w = wd[i] / 1e5, cell = Math.floor(rnd(i) * 4), tone = .7 + rnd(i + .5) * .6, tilt = (rnd(i + .3) - .5) * 1.5;
    for (let k = 0; k < h.k; k++) { at(a, i, Math.max(0, k - 1)); at(b, i, Math.min(h.k - 1, k + 1)); t.subVectors(b, a).normalize(); at(a, i, k); o.subVectors(a, cen).normalize(); s.crossVectors(t, o).normalize().applyAxisAngle(t, tilt); o.crossVectors(s, t).normalize(); const u = k / (h.k - 1), half = w * (1 - .75 * u ** 2.5) * (.75 + .25 * Math.min(1, u * 5));
      for (const e of [-1, 0, 1]) { P.push(a.x + s.x * half * e - o.x * half * .35 * e * e, a.y + s.y * half * e - o.y * half * .35 * e * e, a.z + s.z * half * e - o.z * half * .35 * e * e); b.copy(o).addScaledVector(s, e * .55).normalize(); N.push(b.x, b.y, b.z); T.push((cell + .5 + e * .48) / 4, 1 - u); const c = tone * (.45 + .55 * Math.min(1, u * 1.6)); C.push(c, c, c); }
      if (k) { const v = (i * h.k + k) * 3; for (const e of [0, 1]) I.push(v - 3 + e, v + e, v - 2 + e, v - 2 + e, v + e, v + 1 + e); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
function glasses(M, mid, gap, style) {
  const g = new THREE.Group(), frame = new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: .22, clearcoat: 1, clearcoatRoughness: .1 }), lens = new THREE.MeshPhysicalMaterial({ color: '#07080a', roughness: .03, metalness: .1, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.6 });
  const W = style.w ?? .0118, H = style.h ?? .0078, z = M.bridge + .0022, r = style.r ?? .0026, t = .0013;
  const outline = (w, h, r) => { const s = new THREE.Shape(), taper = .92; s.moveTo(-w + r, h); s.lineTo(w - r, h); s.quadraticCurveTo(w, h, w, h - r); s.lineTo(w * taper, -h + r * 1.4); s.quadraticCurveTo(w * taper, -h, w * taper - r * 1.4, -h); s.lineTo(-w * taper + r * 1.4, -h); s.quadraticCurveTo(-w * taper, -h, -w * taper, -h + r * 1.4); s.lineTo(-w, h - r); s.quadraticCurveTo(-w, h, -w + r, h); return s; };
  for (const s of [-1, 1]) { const e = new THREE.Group(), rim = outline(W + t, H + t, r + t * .6); rim.holes.push(outline(W, H, r)); e.position.set(mid.x + s * gap * .53, mid.y + .0002, z); e.rotation.y = s * .13; g.add(e);
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(rim, { depth: .0018, bevelEnabled: true, bevelSize: .0004, bevelThickness: .0004, bevelSegments: 2, curveSegments: 10 }), frame); e.add(f);
    const lg = new THREE.ExtrudeGeometry(outline(W + .0004, H + .0004, r), { depth: .0008, bevelEnabled: false, curveSegments: 10 }), l = new THREE.Mesh(lg, lens); l.position.z = .0009; e.add(l);
    const hinge = new THREE.Vector3(mid.x + s * (gap * .53 + W + t), mid.y + H * .55, z - .0012), ear = new THREE.Vector3(s * (Math.abs(M.ear[0]) + .0005), mid.y + H * .35, M.ear[2] + .003), a = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hinge, hinge.clone().lerp(ear, .12).add(new THREE.Vector3(s * .0022, 0, 0)), hinge.clone().lerp(ear, .6).add(new THREE.Vector3(s * .001, 0, 0)), ear, ear.clone().add(new THREE.Vector3(-s * .001, -.012, -.009))]), 24, .0013, 6), frame); a.scale.set(1, 1, 1); g.add(a); }
  const br = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(mid.x - gap * .53 + W, mid.y + H * .35, z + .001), new THREE.Vector3(mid.x, mid.y + H * .6, z + .0026), new THREE.Vector3(mid.x + gap * .53 - W, mid.y + H * .35, z + .001)]), 12, .0015, 8), frame); g.add(br); return g;
}
function shells(pts) { // cowries strung on a cord
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3(pts, true), cen = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length), cord = new THREE.MeshStandardMaterial({ color: '#2c241c', roughness: .9 }), shell = new THREE.MeshPhysicalMaterial({ color: '#f1e7d3', roughness: .28, clearcoat: .7 }), slit = new THREE.MeshStandardMaterial({ color: '#6e5238', roughness: .8 });
  const out = c.getSpacedPoints(120).map(p => p.clone().add(p.clone().sub(cen).setY(0).normalize().multiplyScalar(.0014))); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out, true), 160, .0007, 5, true), cord));
  const n = Math.round(c.getLength() / .0092), body = new THREE.SphereGeometry(1, 14, 10), cut = new THREE.SphereGeometry(1, 10, 6);
  for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), o = p.clone().sub(cen).setY(0).normalize(), up = new THREE.Vector3().crossVectors(o, t).normalize(), m = new THREE.Group(); o.crossVectors(t, up).normalize(); if (o.dot(p.clone().sub(cen)) < 0) o.negate();
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, new THREE.Vector3().crossVectors(o, t), o)); m.position.copy(p).addScaledVector(o, .0022); const a = new THREE.Mesh(body, shell); a.scale.set(.0043, .0031, .0023); const b = new THREE.Mesh(cut, slit); b.scale.set(.0032, .00045, .0005); b.position.z = .0021; m.add(a, b); g.add(m); }
  return g;
}
function watch(pts, axis) {
  const g = new THREE.Group(), cen = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length), strap = new THREE.MeshStandardMaterial({ color: '#111214', roughness: .7, side: THREE.DoubleSide }), rows = 5, P = [], I = [], n = pts.length;
  for (let i = 0; i <= n; i++) for (let j = 0; j < rows; j++) { const p = pts[i % n], o = p.clone().sub(cen).normalize(), u = j / (rows - 1) - .5; p.clone().addScaledVector(o, .0012 - Math.abs(u) ** 3 * .006).addScaledVector(axis, u * .0115).toArray(P, P.length); }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows - 1; j++) { const a = i * rows + j; I.push(a, a + rows, a + 1, a + 1, a + rows, a + rows + 1); }
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.setIndex(I); s.computeVertexNormals(); g.add(new THREE.Mesh(s, strap));
  const top = pts.reduce((a, p) => p.y + p.z * .35 > a.y + a.z * .35 ? p : a), o = top.clone().sub(cen); o.addScaledVector(axis, -o.dot(axis)).normalize(); const f = new THREE.Group(); f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis, new THREE.Vector3().crossVectors(o, axis), o)); f.position.copy(top).addScaledVector(o, .0025); g.add(f);
  const sq = (w, r) => { const s = new THREE.Shape(); s.absarc(w - r, w - r, r, 0, Math.PI / 2); s.absarc(-w + r, w - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -w + r, r, Math.PI, Math.PI * 1.5); s.absarc(w - r, -w + r, r, Math.PI * 1.5, Math.PI * 2); return s; };
  f.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sq(.0088, .0028), { depth: .0026, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0006, bevelSegments: 3, curveSegments: 6 }), new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: .9, roughness: .3 }))); const face = new THREE.Mesh(new THREE.ShapeGeometry(sq(.0079, .0024), 6), new THREE.MeshPhysicalMaterial({ color: '#050607', roughness: .05, clearcoat: 1 })); face.position.z = .0034; f.add(face); return g;
}

// cloth, woven in a small canvas: plain dark swim fabric, or cream with fine stripes
export function fabric(kind) {
  const c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = c.height = h.width = h.height = 128; const x = c.getContext('2d'), y = h.getContext('2d'), black = kind === 'black';
  x.fillStyle = black ? '#1b1c1f' : '#d9cfb6'; x.fillRect(0, 0, 128, 128); if (!black) for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(150,128,92,.55)'; x.fillRect(i * 32 + 4, 0, 5, 128); x.fillStyle = 'rgba(255,250,236,.5)'; x.fillRect(i * 32 + 18, 0, 8, 128); }
  y.fillStyle = '#808080'; y.fillRect(0, 0, 128, 128); for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { const v = (i + j) % 2 ? 150 : 96, n = Math.random() * 30 - 15; y.fillStyle = `rgb(${v + n},${v + n},${v + n})`; y.fillRect(i * 2, j * 2, 2, 2); x.fillStyle = `rgba(${black ? '90,92,100' : '80,62,34'},${Math.random() * .10})`; x.fillRect(i * 2, j * 2, 2, 2); }
  const t = [c, h].map((k, i) => { const q = new THREE.CanvasTexture(k); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(1 / .022, 1 / .022); q.anisotropy = 8; if (!i) q.colorSpace = THREE.SRGBColorSpace; return q; });
  return new THREE.MeshPhysicalMaterial({ map: t[0], bumpMap: t[1], bumpScale: black ? .5 : 1, roughness: black ? .62 : .92, sheen: black ? .5 : .3, sheenRoughness: .5, sheenColor: new THREE.Color(black ? '#50545c' : '#fff4dc'), side: THREE.DoubleSide });
}
