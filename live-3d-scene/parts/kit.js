// Carpentry for the built things: softened edges, textures laid along the grain, weathering and glass.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from '../assets.js';

// Lay a texture on any shape by the way each face points. `grain` is the axis the texture's upright follows.
export function lay(g, tile, grain = 'y', ou = 0, ov = 0) {
  g.computeBoundingBox(); if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), G = 'xyz'.indexOf(grain);
  for (let i = 0; i < p.count; i++) { const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs), k = N.indexOf(Math.max(...N)), rest = [0, 1, 2].filter(a => a !== k), v = rest.includes(G) ? G : rest[1], u = rest.find(a => a !== v); uv[i * 2] = P[u] / tile + ou; uv[i * 2 + 1] = P[v] / tile + ov; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
// darken and shine what the tide reaches; optional grime running down from the top
export function weather(m, { tide = false, streak = 0, top = 1 } = {}) {
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tideW=${tide ? 'smoothstep(.62,.12,vWp.y+n2(vWp.xz*6.)*.2)' : '0.'}; diffuseColor.rgb*=mix(vec3(1.),vec3(.34,.38,.30),tideW)*exp(-max(-vWp.y,0.)*vec3(1.,.3,.24));
        ${streak ? `float a0=atan(vWp.z+2.2,vWp.x+3.4); float st=n2(vec2(a0*16.,vWp.y*.55))*n2(vec2(a0*43.+3.,vWp.y*.9)); float run=smoothstep(.22,.62,st)*${streak.toFixed(2)}; float patch0=smoothstep(.55,.8,n2(vWp.xy*2.3+vWp.z)*.6+n2(vWp.zy*7.)*.4);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.52,.42),run); diffuseColor.rgb*=1.-patch0*.10; diffuseColor.rgb*=mix(vec3(.70,.72,.64),vec3(1.),smoothstep(4.3,5.6,vWp.y+n2(vec2(a0*9.,1.))*.7));` : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,tideW);'); };
  return m;
}
export function workshop(ctx, root) {
  const { tex, geo } = ctx, std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, to = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  let k = 0;
  const painted = (tint, o) => { const m = surface(tex, 'wood', { tint, roughness: .62, bump: 1.2, ...o }); m.map = null; return m; };
  return { add, std, painted, surf: (n, o) => surface(tex, n, o),
    iron: std('#23262b', { metalness: .75, roughness: .48 }), brass: std('#c8a24a', { metalness: 1, roughness: .28 }), glass: new THREE.MeshPhysicalMaterial({ color: '#dfeef2', transparent: true, opacity: .16, roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, depthWrite: false, side: THREE.DoubleSide }),
    // a board: one plank of the scanned wood per board, running along its longest side
    board: (w, h, d, tile = 1.2) => { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * .16), a = [w, h, d], grain = 'xyz'[a.indexOf(Math.max(...a))]; k++; return lay(g, tile, grain, (k * 7 % 5) * .2 + .1, (k * .37) % 1); },
    block: (w, h, d, tile = 1.5, r = .02) => lay(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * .3)), tile),
    tube: (a, b, h, n = 20, tile = 1) => { const g = new THREE.CylinderGeometry(a, b, h, n), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(6.28 * b / tile)), uv.getY(i) * h / tile); return g; },
    rope: (pts, r, m) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), pts.length * 6, r, 6), m),
    model: (name, x, y, z, s, ry = 0, tint = '#ffffff') => { const o = add(geo[name], surface(tex, name, { tint, roughness: .8 }), x, y, z); o.scale.setScalar(s); o.rotation.y = ry; return o; } };
}

// Join every piece that never moves and shares a material into one mesh: far less work for the graphics card.
export function weld(group) {
  group.updateMatrixWorld(true); const home = group.matrixWorld.clone().invert(), sets = new Map(), old = [];
  const walk = o => { if (o !== group && (o.userData.live || o.userData.ghost)) return; if (o.isMesh && !Array.isArray(o.material) && o.material.visible) { const k = o.material.uuid + o.castShadow; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); } o.children.forEach(walk); }; walk(group);
  for (const list of sets.values()) { if (list.length < 2) continue;
    const g = mergeGeometries(list.map(o => { let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); for (const a of ['normal', 'uv']) if (q.attributes[a].normalized || !(q.attributes[a].array instanceof Float32Array)) { const s = q.attributes[a], f = new Float32Array(s.count * s.itemSize); for (let i = 0; i < s.count; i++) for (let k = 0; k < s.itemSize; k++) f[i * s.itemSize + k] = s.getComponent(i, k); q.setAttribute(a, new THREE.BufferAttribute(f, s.itemSize)); } q.morphAttributes = {}; return q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(home, o.matrixWorld)); }));
    const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; group.add(m); old.push(...list); }
  for (const o of old) o.removeFromParent();
}
