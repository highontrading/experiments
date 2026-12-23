import * as THREE from 'three';
import { workshop, weld } from './kit.js';
import { wave } from './sea.js';
import { waterTextures } from './water-textures.js';

export default function (ctx) {
  const { env } = ctx, root = new THREE.Group(), boat = new THREE.Group(), { add, std, surf, iron, brass, board, tube } = workshop(ctx, root); root.add(boat);
  // hull: overlapping planks from rail to keel, lofted along its length
  const L = 2.9, half = t => .56 * Math.max(0, 1 - Math.max(0, (t - .38) / .62) ** 2.3) ** .75 * (.70 + .30 * Math.min(1, t / .38) ** .7), rail = t => .36 + Math.max(0, t - .35) ** 2 * .75 + Math.max(0, .25 - t) * .22, keel = t => -.24 + Math.max(0, t - .72) ** 2 * 3.4;
  const hull = (inset, lap) => { const g = new THREE.BufferGeometry(), p = [], uv = [], ix = [], NT = 48, NS = 28;
    for (const s of [-1, 1]) for (let i = 0; i <= NT; i++) for (let j = 0; j <= NS; j++) { const t = i / NT, a = j / NS, bend = a * Math.PI / 2, w = Math.max(0, half(t) - inset), step = lap ? (1 - (a * 7 % 1)) * -.012 + .006 : 0, y0 = rail(t), y1 = keel(t) + inset; p.push(s * (w * Math.cos(bend) ** .62 + (j < NS ? step : 0) * (w > .02 ? 1 : 0)), y1 + (y0 - y1) * (1 - Math.sin(bend) ** 1.25), (t - .46) * L + (1 - a) * Math.max(0, t - .8) * .5); uv.push(a * 1.4, t * 2.4); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < NT; i++) for (let j = 0; j < NS; j++) { const o = k * (NT + 1) * (NS + 1) + i * (NS + 1) + j, q = o + NS + 1; k ? ix.push(o, q, o + 1, o + 1, q, q + 1) : ix.push(o, o + 1, q, o + 1, q + 1, q); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const varnish = surf('wood', { tint: '#c98f56', roughness: .7 }), paint = std('#1f4a63', { roughness: .32, side: THREE.DoubleSide }), inner = surf('wood', { tint: '#b98a5c' }); inner.side = THREE.DoubleSide;
  add(hull(0, true), paint, 0, 0, 0, boat); add(hull(.03, false), inner, 0, .015, 0, boat);
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => { const t = i / 15; return new THREE.Vector3(s * half(t), rail(t) + .012, (t - .46) * L + Math.max(0, t - .8) * .5); })); add(new THREE.TubeGeometry(c, 60, .024, 8), varnish, 0, 0, 0, boat); }
  const st = new THREE.Shape(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * half(0), rail(0) - Math.sin(a) ** .7 * (rail(0) - keel(0))); } add(new THREE.ExtrudeGeometry(st, { depth: .035, bevelEnabled: false }), varnish, 0, 0, -.46 * L - .02, boat);
  for (const [z, w] of [[-.95, .78], [-.25, 1.0], [.45, .96]]) add(board(w, .035, .2), varnish, 0, .24, z, boat); for (let i = 0; i < 9; i++) { const t = .12 + i * .085, w = half(t) - .04; add(new THREE.TorusGeometry(1, .02, 6, 20, Math.PI).rotateZ(Math.PI), varnish, 0, rail(t) - .03, (t - .46) * L, boat).scale.set(w, rail(t) - keel(t) - .06, 1); } for (const x of [-.18, 0, .18]) add(board(.15, .02, 1.7), varnish, x, -.05, -.25, boat);
  add(board(.045, .62, .26), varnish, 0, .02, -.46 * L - .14, boat); add(board(.035, .035, .7), varnish, 0, .42, -.46 * L + .2, boat).rotation.x = -.08;
  add(tube(.024, .036, 3.1, 16), varnish, 0, 1.72, .45, boat); add(new THREE.SphereGeometry(.03, 12, 8), brass, 0, 3.29, .45, boat);
  const line = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = add(new THREE.CylinderGeometry(.005, .005, A.distanceTo(B), 5), iron, 0, 0, 0, boat); o.position.lerpVectors(A, B, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
  line([0, 3.2, .45], [0, .74, 1.72]); line([0, 3.2, .45], [.5, .38, .2]); line([0, 3.2, .45], [-.5, .38, .2]); line([0, 3.2, .45], [0, .42, -1.32]);
  const rig = new THREE.Group(); rig.userData.live = true; rig.position.set(0, 0, .45); boat.add(rig); add(tube(.018, .022, 1.7, 12).rotateX(Math.PI / 2), varnish, 0, .72, -.86, rig);
  const cloth = (a, b, c, belly, tint, to) => { // a sail: sewn panels, filled with wind, letting light through
    const p = [], uv = [], ix = [], n = 22; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, w = j / n * (1 - u), k = 1 - u - w; p.push(belly * Math.sin(Math.PI * Math.min(1, u * .92 + .06)) * Math.sin(Math.PI * Math.min(1, w * .85 + .1)) + Math.sin(u * 38) * .0025, a[0] * k + b[0] * u + c[0] * w, a[1] * k + b[1] * u + c[1] * w); uv.push(w, u); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = i * (n + 1) + j; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); s.setIndex(ix); s.computeVertexNormals();
    const m = std(tint, { side: THREE.DoubleSide, roughness: .85 }); m.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=uv;');
      h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat sm=abs(fract(vS.y*7.)-.5); diffuseColor.rgb*=1.-smoothstep(.47,.49,sm)*.22; diffuseColor.rgb*=.95+.05*sin(vS.x*420.)*sin(vS.y*600.);')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*clamp(-dot(normal,directionalLights[0].direction),0.,1.)*.12;\n#endif'); };
    return add(s, m, 0, 0, 0, to); };
  cloth([.76, -.04], [3.12, -.03], [.76, -1.62], .26, '#efe9da', rig);
  cloth([.78, 1.62], [2.9, .53], [.74, .55], .13, '#a83a26', boat);
  const flag = add(new THREE.PlaneGeometry(.34, .17, 10, 1).rotateY(Math.PI / 2), std('#b03324', { side: THREE.DoubleSide }), 0, 3.18, .27, boat);
  flag.userData.live = true; weld(boat); weld(rig);
  add(new THREE.BoxGeometry(1.2, 1.5, 2.8), new THREE.MeshBasicMaterial({ visible: false }), 0, .6, 0, boat).castShadow = false; // an easy target to click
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
    sail: at => { k = at; since = n = 0; for (const o of foam) o.userData.age = 9; },
    tick: (dt, t) => {
      if (k >= 0) { k += dt / 34; if (k >= 1) k = -1; }
      const u = k < 0 ? 0 : k * k * (3 - 2 * k), go = k < 0 ? 0 : Math.sin(Math.PI * k);
      lap.getPointAt(u, at); lap.getTangentAt(u, way);
      boat.position.set(at.x, wave(at.x, at.z, t) + .06, at.z);
      boat.rotation.set(Math.sin(t * 1.1) * .035, Math.atan2(way.x, way.z), Math.sin(t * .8) * .05 + go * .13, 'YXZ');
      rig.rotation.y = Math.sin(t * .6) * .04 + go * .5; flag.rotation.y = Math.sin(t * 6) * .3;
      since += dt * go;
      if (since > .16) { since = 0; const o = foam[n++ % foam.length]; o.userData.age = 0; o.position.set(at.x - way.x * 1.2, 0, at.z - way.z * 1.2); }
      for (const o of foam) { const a = o.userData.age += dt; o.material.opacity = Math.max(0, 1 - a / 5) * .95; o.visible = a < 5; o.scale.setScalar(1.3 + a * .9); o.position.y = wave(o.position.x, o.position.z, t) + .05; }
    },
  };
}
