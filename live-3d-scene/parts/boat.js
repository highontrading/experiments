import { kit } from './land.js';
import { wave } from './sea.js';
import { waterTextures } from './water-textures.js';

export default function ({ THREE, env }) {
  const root = new THREE.Group(), boat = new THREE.Group(), { mat, add, box, cyl } = kit(THREE, root); root.add(boat);
  // hull: ribs from stern to bow, skinned
  const v = [], idx = [], N = 12;
  for (let i = 0; i <= N; i++) { const t = i / N, z = -1.3 + t * 2.7, w = .56 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .3) / .7) ** 2.4)) * (t < .3 ? .78 + t * .73 : 1), y = .34 + Math.max(0, t - .4) ** 2 * .7;
    v.push(-w, y, z, -w * .72, -.02, z * .94, 0, -.22 + t * t * .16, z * .9, w * .72, -.02, z * .94, w, y, z, 0, .2, z * .97); }
  for (let i = 0; i < N; i++) for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]) { const p = i * 6; idx.push(p + a, p + b, p + 6 + a, p + 6 + a, p + b, p + 6 + b); }
  idx.push(0, 4, 1, 1, 4, 3, 1, 3, 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
  const white = mat('#fbf4e6', { side: THREE.DoubleSide }), wood = mat('#8a5a3c');
  add(g, mat('#2a6f8f', { side: THREE.DoubleSide }), 0, 0, 0, boat);
  for (const z of [-.75, 0]) add(box(.92, .05, .2), wood, 0, .33, z, boat);
  add(cyl(.035, .045, 3), wood, 0, 1.75, .35, boat);
  const rig = new THREE.Group(); rig.position.set(0, 0, .35); boat.add(rig);
  add(cyl(.025, .025, 1.6).rotateX(Math.PI / 2), wood, 0, .72, -.78, rig);
  const cloth = (a, b, c, belly, m, to) => { // a triangular sail with some wind in it
    const p = [], ix = [], n = 8; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, w = j / n * (1 - u), k = 1 - u - w; p.push(belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, w + .08)), a[0] * k + b[0] * u + c[0] * w, a[1] * k + b[1] * u + c[1] * w); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = i * (n + 1) + j; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.setIndex(ix); s.computeVertexNormals(); return add(s, m, 0, 0, 0, to); };
  cloth([.8, -.05], [3.1, -.04], [.8, -1.5], .3, white, rig);
  cloth([.7, .98], [2.8, .42], [.7, .5], .16, mat('#e2553f', { side: THREE.DoubleSide }), boat);
  const flag = add(box(.02, .16, .34), mat('#e2553f'), 0, 3.2, .17, boat);
  add(box(1.2, 1.5, 2.8), new THREE.MeshBasicMaterial({ visible: false }), 0, .6, 0, boat).castShadow = false; // an easy target to click
  // a lap of the island that begins and ends at the jetty
  const lap = new THREE.CatmullRomCurve3([[10.8, 8.7], [14.6, 10.2], [18, 7], [19, -2], [13, -14], [0, -19], [-14, -13], [-18, 0], [-13, 12], [-3, 16], [4.6, 13], [6.6, 9.8], [8.5, 8.4]].map(([x, z]) => new THREE.Vector3(x, 0, z)), true);
  const lace = waterTextures(THREE).lace, froth = () => { const m = new THREE.MeshStandardMaterial({ color: '#eef4f4', roughness: 1, transparent: true, depthWrite: false, fog: true });
    m.onBeforeCompile = s => { s.uniforms.lace = { value: lace };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF; varying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position.xz; vF=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF; varying vec2 vL; uniform sampler2D lace;').replace('#include <color_fragment>', 'float web=texture2D(lace,vF.xz*.3).g*.55+texture2D(lace,vF.zx*.21).r*.45, k=opacity*smoothstep(1.,.1,length(vL)/.3); diffuseColor.a=smoothstep(1.-k,1.35-k,web+.15);'); };
    return m; };
  const foam = Array.from({ length: 36 }, () => { const o = new THREE.Mesh(new THREE.CircleGeometry(.3, 9).rotateX(-Math.PI / 2), froth()); o.userData = { ghost: true, age: 9 }; root.add(o); return o; });
  let k = -1, n = 0, since = 0; const at = new THREE.Vector3(), way = new THREE.Vector3();
  return {
    root, name: 'Sailboat', hint: 'click to send it round the island', focus: { look: [10.8, 1.6, 8.7], dist: 13 },
    arrive: s => boat.scale.setScalar(Math.max(.001, s)),
    click: () => { if (k < 0) k = 0; },
    tick: (dt, t) => {
      if (k >= 0) { k += dt / 34; if (k >= 1) k = -1; }
      const u = k < 0 ? 0 : k * k * (3 - 2 * k), go = k < 0 ? 0 : Math.sin(Math.PI * k);
      lap.getPointAt(u, at); lap.getTangentAt(u, way);
      boat.position.set(at.x, wave(at.x, at.z, t) + .1, at.z);
      boat.rotation.set(Math.sin(t * 1.1) * .035, Math.atan2(way.x, way.z), Math.sin(t * .8) * .05 + go * .13, 'YXZ');
      rig.rotation.y = Math.sin(t * .6) * .04 + go * .5; flag.rotation.y = Math.sin(t * 6) * .3;
      since += dt * go;
      if (since > .16) { since = 0; const o = foam[n++ % foam.length]; o.userData.age = 0; o.position.set(at.x - way.x * 1.2, 0, at.z - way.z * 1.2); }
      for (const o of foam) { const a = o.userData.age += dt; o.material.opacity = Math.max(0, 1 - a / 5) * .95; o.visible = a < 5; o.scale.setScalar(1.3 + a * .9); o.position.y = wave(o.position.x, o.position.z, t) + .05; }
    },
  };
}
