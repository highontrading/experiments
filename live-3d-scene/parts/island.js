import { ground, noise, smooth, rng } from './land.js';
import { waterTextures } from './water-textures.js';

export default function ({ THREE, env }) {
  const N = 144, S = 36, R = rng(4), v = [], c = [], P = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const edge = i && j && i < N && j < N ? .11 : 0;
    const x = (i / N - .5) * S + (R() - .5) * edge, z = (j / N - .5) * S + (R() - .5) * edge;
    P.push(new THREE.Vector3(x, ground(x, z), z));
  }
  const grass = [new THREE.Color('#6f9a45'), new THREE.Color('#88ab4e')], rock = [new THREE.Color('#6d6470'), new THREE.Color('#978a8c')], sand = new THREE.Color('#e8cf9d');
  const n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), col = new THREE.Color();
  const tri = (p, q, r) => {
    n.crossVectors(a.subVectors(q, p), b.subVectors(r, p)).normalize();
    const y = (p.y + q.y + r.y) / 3, x = p.x, z = p.z, k = noise(x * 1.3, z * 1.3);
    if (n.y > .8 && y > 1.15) col.lerpColors(...grass, k);
    else if (n.y > .84) col.copy(sand).lerp(grass[1], smooth(.95, 1.3, y));
    else col.lerpColors(...rock, k);
    if (y < .5) col.lerp(sand, smooth(.5, .1, y) * smooth(.45, .78, n.y)); // the seabed is mostly sand
    col.multiplyScalar(.94 + R() * .12);
    for (const m of [p, q, r]) { v.push(m.x, m.y, m.z); c.push(col.r, col.g, col.b); }
  };
  const W = N + 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = j * W + i;
    if ((i + j) % 2) { tri(P[o], P[o + W], P[o + 1]); tri(P[o + 1], P[o + W], P[o + W + 1]); }
    else { tri(P[o], P[o + W], P[o + W + 1]); tri(P[o], P[o + W + 1], P[o + 1]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  // wet band at the waterline, colour lost with depth, and rippling light on the bottom
  const time = { value: 0 }, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { iTime: time, iLace: { value: waterTextures(THREE).lace }, iUp: env.skyUniforms.skyUp });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vI; uniform float iTime,iUp; uniform sampler2D iLace;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wetness=smoothstep(.34+.05*sin(iTime*.66+vI.x*.5),.10,vI.y), deep=max(-vI.y,0.);
        diffuseColor.rgb*=mix(1.,.56,wetness);
        float caust=min(texture2D(iLace,vI.xz*.17+iTime*vec2(.021,.013)).r,texture2D(iLace,vI.zx*.21-iTime*vec2(.017,.024)).r);
        diffuseColor.rgb*=1.+smoothstep(.02,.35,deep)*exp(-deep*.8)*(pow(caust,2.)*4.2-.2)*iUp;
        diffuseColor.rgb*=exp(-deep*vec3(1.05,.30,.24));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.42,wetness*step(-.05,vI.y));');
  };
  const root = new THREE.Mesh(g, mat);
  root.castShadow = root.receiveShadow = true;
  return { root, name: 'Island', arrive: k => { root.position.y = (k - 1) * 8; }, tick: (dt, t) => { time.value = t; } };
}
