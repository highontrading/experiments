// Everything that grows or lies on the island: firs, grass, ferns, flowers, boulders and the stepping stones.
import { ground, nearPath, noise, smooth, PATH, TOWER, HOUSE, rng } from './land.js';
import { surface } from '../assets.js';

// One fir: a trunk, and whorls of boughs cut from pictures of scanned fir branches.
function fir(THREE, seed) {
  const R = rng(seed), H = 4, p = [], n = [], uv = [], c = [], ix = [], V = THREE.Vector3;
  const bough = (y, az, len, lift, cell, roll, upright) => {
    const out = upright ? new V(0, 1, 0) : new V(Math.cos(az), 0, Math.sin(az)), side = new V(-Math.sin(az), 0, Math.cos(az)), up = upright ? new V(Math.cos(az), 0, Math.sin(az)) : new V(0, 1, 0), wide = len * .5, base = p.length / 3, sway = (R() - .5) * .3;
    side.applyAxisAngle(out, roll); const nn = up.clone().applyAxisAngle(out, roll);
    for (let i = 0; i <= 4; i++) { const t = i / 4, r = t * len, drop = upright ? 0 : lift * r - t * t * len * .34 + Math.max(0, t - .7) * len * .22;
      for (const s of [-1, 0, 1]) { const q = new V(0, y + drop, 0).addScaledVector(out, r).addScaledVector(side, s * wide * .5 + sway * t * t * len * .4).addScaledVector(nn, -Math.abs(s) * wide * .13); p.push(q.x, q.y, q.z);
        const m = nn.clone().multiplyScalar(.75).addScaledVector(out, .45 + t * .4).addScaledVector(side, s * .35).normalize(); n.push(m.x, m.y, m.z);
        uv.push((cell + .5 + s * .485) / 3, .02 + t * .97); const k = (.5 + .5 * Math.min(1, t * 1.25)) * (.72 + .28 * y / H) * (.88 + R() * .2), fresh = t > .8 ? 1.12 : 1; c.push(k * fresh, k * fresh, k); } }
    for (let i = 0; i < 4; i++) for (let s = 0; s < 2; s++) { const a = base + i * 3 + s; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } };
  for (let w = 0; w < 25; w++) { const t = w / 24, y = .42 + (H - .55) * t ** .92, len = (1.22 * (1 - t) ** .82 + .15) * (w < 2 ? .7 : 1), k = Math.round(7 - t * 2.5), a0 = R() * 6.28;
    for (let b = 0; b < k; b++) { const az = a0 + b / k * 6.283 + (R() - .5) * .5, L = len * (.78 + R() * .4), lift = -.12 + t * .75 + (R() - .5) * .16, cell = R() * 3 | 0, yy = y + (R() - .5) * .12; bough(yy, az, L, lift, cell, (R() - .5) * .5); bough(yy, az + .08, L * .86, lift - .05, (cell + 1) % 3, .95 * (R() < .5 ? -1 : 1)); } }
  for (let b = 0; b < 3; b++) bough(H - .62, b * 1.05, .72, 0, b, 0, true); // the leader
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(.105 * (1 - t) ** .9 + .012 + .07 * Math.exp(-t * 26), t * H * .97)); }
  const trunk = new THREE.LatheGeometry(pts, 10);
  return { leaves: g, trunk };
}

export default function ({ THREE, env, tex, geo }) {
  const root = new THREE.Group(), R = rng(21), M = new THREE.Object3D();
  const clear = (x, z, gap) => nearPath(x, z) > gap && Math.hypot(x - TOWER[0], z - TOWER[1]) > 1.9 + gap * .5 && Math.hypot(x - HOUSE[0], z - HOUSE[1]) > 2.1 + gap * .4;
  const slope = (x, z, y) => Math.max(Math.abs(ground(x + .3, z) - y), Math.abs(ground(x, z + .3) - y)) / .3;
  const spot = (gap, low, reach = 8.4, steep = .8) => { for (let i = 0; i < 300; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * reach, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z); if (y > low && slope(x, z, y) < steep && clear(x, z, gap)) return [x, y, z]; } };
  const wind = { value: 0 };
  const scatter = (g, m, list, shadow = true) => { const o = new THREE.InstancedMesh(g, m, list.length); list.forEach((f, i) => { M.position.set(f.x, f.y, f.z); if (f.n) M.quaternion.setFromUnitVectors(M.up, f.n).multiply(new THREE.Quaternion().setFromAxisAngle(M.up, f.ry)); else M.rotation.set(f.rx || 0, f.ry || 0, f.rz || 0); M.scale.set(f.sx ?? f.s, f.sy ?? f.s, f.sz ?? f.s); M.updateMatrix(); o.setMatrixAt(i, M.matrix); }); o.castShadow = shadow; o.receiveShadow = true; o.raycast = () => {}; root.add(o); return o; };

  // firs
  const leaf = new THREE.MeshStandardMaterial({ map: tex.fir, normalMap: tex.firN, normalScale: new THREE.Vector2(.5, .5), alphaTest: .32, side: THREE.DoubleSide, roughness: .82, vertexColors: true, color: new THREE.Color(1.42, 1.5, 1.08) });
  leaf.onBeforeCompile = s => { // needles let some light through, and keep their fullness in the distance
    s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a*=1.+max(0.,log2(max(length(dFdx(vMapUv*vec2(1536.,1024.))),length(dFdy(vMapUv*vec2(1536.,1024.))))))*.10; if(diffuseColor.a<.32) discard;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal); nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(clamp(dot(-normalize(vViewPosition),directionalLights[0].direction),0.,1.),3.)*.13;\n#endif'); };
  const bark = surface(tex, 'bark', { repeat: [2, 9], tint: '#b9aba0' }), kinds = [3, 11, 27].map(s => fir(THREE, s)), pines = [], taken = [];
  for (let i = 0; i < 90 && pines.length < 18; i++) {
    const s = spot(.95, 1.5, 7.9, .6); if (!s || taken.some(t => Math.hypot(t[0] - s[0], t[2] - s[2]) < 1.4)) continue; taken.push(s);
    const front = s[0] * .55 + s[2] * .83 > 1.5, size = (.62 + R() * .42) * (front ? .5 : 1.02), g = new THREE.Group(), k = kinds[i % 3]; // keep the view of the house open
    g.position.set(s[0], s[1] - .06, s[2]); g.rotation.y = R() * 6; root.add(g);
    for (const [ge, m] of [[k.trunk, bark], [k.leaves, leaf]]) { const o = new THREE.Mesh(ge, m); o.castShadow = o.receiveShadow = true; g.add(o); }
    pines.push({ g, size, ph: s[0] * .4 + s[2] * .3, hit: 0 }); g.scale.setScalar(size);
  }

  // boulders and pebbles, all from two scanned stones
  const wetStone = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvY=(modelMatrix*wp).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat wt=smoothstep(.42,.18,vY); diffuseColor.rgb*=mix(1.,.45,wt)*exp(-max(-vY,0.)*vec3(1.05,.3,.24));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.92,.35,wt);'); }; return m; };
  const stA = wetStone(surface(tex, 'boulder-a')), stB = wetStone(surface(tex, 'boulder-b')), A = [], B = [], tiny = [];
  for (let i = 0; i < 46; i++) { const inland = i < 14, a = R() * 6.283, r = inland ? 4 + R() * 3.6 : 8.4 + R() * 2.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearPath(x, z) < (inland ? .9 : 1.7) || !clear(x, z, .5)) continue; const s = (.24 + R() ** 2 * (inland ? .5 : 1.15)), y = Math.max(ground(x, z), -.5); (i % 2 ? A : B).push({ x, y: y + s * .16, z, s: i % 2 ? s : s * .55, sy: (i % 2 ? s : s * .55) * (.7 + R() * .4), rx: (R() - .5) * .7, ry: R() * 6, rz: (R() - .5) * .7 }); }
  for (let i = 0; i < 420; i++) { const a = R() * 6.283, r = i < 300 ? 7.4 + R() * 3.4 : R() * 8, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z); if (y < -1.2 || y > 1.6 && i < 300 || !clear(x, z, .3)) continue; const s = .025 + R() ** 3 * .13; tiny.push({ x, y: y + s * .1, z, s, sy: s * .7, ry: R() * 6, rx: R() * .5 }); }
  const pier = o => { const k = Math.max(0, Math.min(7, (o.x - 6.1) * .932 + (o.z - 5.3) * .362)); return Math.hypot(o.x - 6.1 - k * .932, o.z - 5.3 - k * .362) > .8 + o.s * .5; }; for (const l of [A, B]) l.splice(0, l.length, ...l.filter(pier)); // none under the jetty
  scatter(geo['boulder-a'], stA, A); scatter(geo['boulder-b'], stB, B); scatter(geo['boulder-lo'], stA, tiny, false);
  const steps = []; for (let i = 1; i < PATH.length; i++) { const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i], n = Math.round(Math.hypot(bx - ax, bz - az) / .43); for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n + (R() - .5) * .14, z = az + (bz - az) * k / n + (R() - .5) * .14, s = .27 + R() * .08; steps.push({ x, y: ground(x, z) - .004, z, sx: s, sy: .085, sz: s * 1.55, ry: R() * 6, n: new THREE.Vector3(ground(x - .2, z) - ground(x + .2, z), .4, ground(x, z - .2) - ground(x, z + .2)).normalize() }); /* lies with the slope */ } }
  scatter(geo['boulder-a'], surface(tex, 'boulder-a', { tint: '#d8d4cc' }), steps);

  // grass: one blade shape, tens of thousands of copies bent by the wind
  const blade = new THREE.BufferGeometry(), bp = [], bn = []; for (const [w, h] of [[1, 0], [.8, .42], [.48, .76]]) { bp.push(-w, h, 0, w, h, 0); } bp.push(0, 1, 0); for (let i = 0; i < 7; i++) bn.push(0, 1, 0);
  blade.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute(bn, 3)); blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);
  const want = env.low && !window.LOW?.full ? 30000 : 90000, off = [], how = [];
  for (let i = 0; i < want * 1.7 && off.length < want * 3; i++) {
    const a = R() * 6.283, r = Math.sqrt(R()) * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z), tall = noise(x * 1.1 + 4, z * 1.1), near = nearPath(x, z), tw = Math.hypot(x - TOWER[0], z - TOWER[1]), hs = Math.hypot(x - HOUSE[0], z - HOUSE[1]);
    if (y < 1.05 + tall * .35 || near < .3 + R() * .22 || tw < 1.72 || hs < 1.75 && Math.abs((x - HOUSE[0]) * .913 - (z - HOUSE[1]) * .408) < 1.75 && Math.abs((x - HOUSE[0]) * .408 + (z - HOUSE[1]) * .913) < 1.22 || slope(x, z, y) > .95 + R() * .5) continue;
    off.push(x, y - .01, z); const tuft = noise(x * 4.3, z * 4.3); how.push(R() * 6.283, (.075 + .15 * tall * tuft + R() * .055) * (near < .8 ? .65 : 1), R(), smooth(.35, .75, noise(x * .7 + 9, z * .7)));
  }
  const gg = new THREE.InstancedBufferGeometry(); gg.index = blade.index; gg.attributes.position = blade.attributes.position; gg.attributes.normal = blade.attributes.normal;
  gg.setAttribute('off', new THREE.InstancedBufferAttribute(new Float32Array(off), 3)); gg.setAttribute('how', new THREE.InstancedBufferAttribute(new Float32Array(how), 4)); gg.instanceCount = off.length / 3;
  const gm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .78 });
  gm.onBeforeCompile = s => { s.uniforms.wind = wind;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 off; attribute vec4 how; uniform float wind; varying vec3 vC;')
      .replace('#include <beginnormal_vertex>', 'float ca=cos(how.x),sa=sin(how.x); vec3 objectNormal=normalize(vec3(sa*.35,1.,ca*.35));')
      .replace('#include <begin_vertex>', `float t=position.y, gust=sin(off.x*.9+off.z*.6-wind*1.7)*.5+.5; vec2 lean=vec2(sa,ca)*(.18+how.z*.5)+vec2(.8,.45)*(gust*.28+sin(wind*5.+how.z*40.)*.05);
        vec3 transformed=off+vec3(ca,0.,-sa)*position.x*(.0075+how.z*.004)+vec3(lean.x*t*t,t*(1.-.22*t*dot(lean,lean)),lean.y*t*t)*how.y;
        vC=mix(mix(vec3(.030,.052,.014),vec3(.17,.27,.055),t),mix(vec3(.050,.058,.018),vec3(.32,.31,.10),t),clamp(how.w*.38+step(.9,how.z)*.45,0.,1.))*(.75+.5*fract(how.z*17.));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>', 'diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal); nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*pow(clamp(dot(-normalize(vViewPosition),directionalLights[0].direction),0.,1.),3.)*.16;\n#endif'); };
  const grass = new THREE.Mesh(gg, gm); grass.frustumCulled = false; grass.receiveShadow = true; grass.raycast = () => {}; root.add(grass); env.noMirror.push(grass);

  // ferns by the trees and rocks, flowers in the open
  const fernM = new THREE.MeshStandardMaterial({ map: tex.fern, alphaTest: .4, side: THREE.DoubleSide, roughness: .8, color: new THREE.Color(1.7, 1.9, 1.3) }), f1 = [], f2 = [];
  for (let i = 0; i < 80; i++) { const t = taken[i % taken.length], a = R() * 6.283, d = .35 + R() * .75, x = t[0] + Math.cos(a) * d, z = t[2] + Math.sin(a) * d, y = ground(x, z); if (y < 1.3 || slope(x, z, y) > 1.2 || !clear(x, z, .25)) continue; (i % 2 ? f1 : f2).push({ x, y: y - .01, z, s: .75 + R() * .7, ry: R() * 6 }); }
  scatter(geo.fern, fernM, f1, false); scatter(geo['fern-b'], fernM, f2, false);
  const petal = new THREE.BufferGeometry(), pp = [], pc = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, b = a + .36, e = a - .36; pp.push(0, 1, 0, Math.cos(e), 1.12, Math.sin(e), Math.cos(b), 1.12, Math.sin(b)); pc.push(.95, .62, .08, 1, 1, 1, 1, 1, 1); } pp.push(-.07, 0, 0, .07, 0, 0, 0, 1, 0); pc.push(.12, .2, .04, .12, .2, .04, .16, .26, .06);
  petal.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); petal.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3)); petal.setAttribute('normal', new THREE.Float32BufferAttribute(pp.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const beds = [[], [], []]; for (let i = 0; i < 520; i++) { const s = spot(.4, 1.5, 8.6, .8); if (!s) continue; const k = noise(s[0] * .8, s[2] * .8 + 30); if (k < .42) continue; const w = .02 + R() * .012; beds[k > .66 ? 1 : i % 5 ? 0 : 2].push({ x: s[0], y: s[1], z: s[2], sx: w, sz: w, sy: .13 + R() * .1, ry: R() * 6, rx: (R() - .5) * .3 }); }
  beds.forEach((b, i) => b.length && scatter(petal, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7, color: ['#ffffff', '#f3c93a', '#d98ac0'][i] }), b, false));

  return {
    root, rocks: [...A, ...B].map(o => ({ x: o.x, z: o.z, r: o.s * .8 })), name: 'Trees and grass', hint: 'click a tree to shake it',
    arrive: k => { root.visible = k > 0; root.position.y = (Math.min(k, 1) - 1) * 1.2; for (const p of pines) p.g.scale.setScalar(p.size * Math.max(.001, Math.min(1.15, k))); },
    click: hit => { if (!hit) return; const p = pines.find(p => { let o = hit.object; while (o && o !== p.g) o = o.parent; return o; }); if (p) p.hit = 1; },
    tick: (dt, t) => { wind.value = t; for (const p of pines) { p.hit *= Math.exp(-dt * 1.6); p.g.rotation.z = Math.sin(t * 1.1 + p.ph) * .014 + Math.sin(t * 17) * .12 * p.hit; p.g.rotation.x = Math.cos(t * .9 + p.ph) * .011; } },
  };
}
