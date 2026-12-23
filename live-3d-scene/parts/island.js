// The ground: a fine height mesh, with scanned rock, turf and sand mixed by slope, height and wear.
import { ground, noise, smooth, nearPath, HOUSE, TOWER } from './land.js';
import { waterTextures } from './water-textures.js';

export default function ({ THREE, env, tex }) {
  const N = env.low ? 200 : 320, S = 36, W = N + 1, pos = new Float32Array(W * W * 3), extra = new Float32Array(W * W * 2), H = new Float32Array(W * W);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const o = j * W + i, x = (i / N - .5) * S, z = (j / N - .5) * S; H[o] = ground(x, z); pos.set([x, H[o], z], o * 3); }
  const at = (i, j) => H[Math.max(0, Math.min(N, j)) * W + Math.max(0, Math.min(N, i))];
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { // hollows are darker; feet and walls wear the turf
    const o = j * W + i, x = pos[o * 3], z = pos[o * 3 + 2]; let sum = 0; for (const r of [2, 5]) sum += at(i - r, j) + at(i + r, j) + at(i, j - r) + at(i, j + r) - 4 * H[o];
    const wall = Math.min(Math.hypot(x - TOWER[0], z - TOWER[1]) - 1.6, Math.max(0, Math.hypot(x - HOUSE[0], z - HOUSE[1]) - 1.9));
    extra[o * 2] = 1 - Math.min(.7, Math.max(0, sum * .16)) - .3 * smooth(.35, 0, wall); extra[o * 2 + 1] = Math.max(smooth(.62, .16, nearPath(x, z) + (noise(x * 3, z * 3) - .5) * .4), smooth(.3, -.1, wall));
  }
  const idx = new Uint32Array(N * N * 6); let k = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.set(Math.abs(H[a] - H[d]) < Math.abs(H[b] - H[c]) ? [a, c, d, a, d, b] : [a, c, b, b, c, d], k); k += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('extra', new THREE.BufferAttribute(extra, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();

  const u = { iTime: { value: 0 }, iWet: { value: 0 }, iLace: { value: waterTextures(THREE).lace }, iUp: env.skyUniforms.skyUp }; for (const t of ['rock', 'turf', 'sand']) { u[t] = { value: tex[t] }; u[t + 'N'] = { value: tex[t + 'N'] }; }
  const mat = new THREE.MeshStandardMaterial({ roughness: 1 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 extra; varying vec3 vI,vG; varying vec2 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=position; vG=normal; vE=extra;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vI,vG; varying vec2 vE; uniform float iTime,iUp,iWet; uniform sampler2D iLace,rock,rockN,turf,turfN,sand,sandN;
      vec3 nm(sampler2D t,vec2 q){ return texture2D(t,q).xyz*2.-1.; }
      // look the same texture up at two sizes and angles so it never visibly repeats
      vec3 two(sampler2D t,vec2 q,float m){ return mix(texture2D(t,q).rgb,texture2D(t,mat2(.8,.6,-.6,.8)*q*.41+.37).rgb,m); }`)
      .replace('#include <color_fragment>', `
        vec3 G=normalize(vG),P=vI; float big=texture2D(iLace,P.xz*.031).r, mid=texture2D(turf,P.xz*.09).g;
        float rockW=smoothstep(.76,.60,G.y+(mid-.4)*.30), low=smoothstep(1.42,.92,P.y+(mid-.4)*1.1-(1.-G.y)*.4);
        rockW=mix(rockW,smoothstep(.62,.46,G.y+(mid-.4)*.2),smoothstep(.5,.1,P.y));
        vec3 bw=pow(abs(G),vec3(5.)); bw/=bw.x+bw.y+bw.z; float rs=.34;
        vec3 cr=two(rock,P.zy*rs,.35)*bw.x+two(rock,P.xz*rs,.35)*bw.y+two(rock,P.xy*rs,.35)*bw.z;
        vec3 fine=texture2D(rock,P.zy*1.3).rgb*bw.x+texture2D(rock,P.xz*1.3).rgb*bw.y+texture2D(rock,P.xy*1.3).rgb*bw.z; cr*=.45+fine*1.5;
        cr*=mix(1.,.72,smoothstep(.35,.75,texture2D(turf,vec2(P.x+P.z,P.y*.25)*.16).r)); // rain streaks
        vec3 lichen=vec3(.62,.60,.42)*dot(fine,vec3(.9)); cr=mix(cr,lichen,smoothstep(.52,.75,mid)*smoothstep(1.2,2.4,P.y)*.35);
        vec3 ct=two(turf,P.xz*.22,.5); ct=mix(ct,vec3(dot(ct,vec3(.4,.5,.1))),.35)*vec3(.46,.66,.26); ct=mix(ct,ct*vec3(1.4,1.12,.8),smoothstep(.3,.8,big)*.5);
        vec3 cs=two(sand,P.xz*.42,.4)*mix(.92,1.1,big);
        vec3 soil=two(sand,P.xz*.6,.5)*vec3(.62,.52,.42);
        vec3 flat3=mix(mix(ct,soil,vE.y*(1.-low)*.8),cs,low);
        diffuseColor.rgb=mix(flat3,cr,rockW)*vE.x;
        float line=.30+.06*sin(iTime*.66+P.x*.5), wetness=smoothstep(line+.06,line-.12,P.y), deep=max(-P.y,0.);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.55),vec3(.34,.38,.30),rockW),smoothstep(.75,.2,P.y)*rockW); // weed on tidal rock
        diffuseColor.rgb*=mix(1.,.58,max(wetness,iWet*.7));
        float caust=min(texture2D(iLace,P.xz*.17+iTime*vec2(.021,.013)).r,texture2D(iLace,P.zx*.21-iTime*vec2(.017,.024)).r);
        diffuseColor.rgb*=1.+smoothstep(.02,.35,deep)*exp(-deep*.8)*(pow(caust,2.)*4.-.2)*iUp;
        diffuseColor.rgb*=exp(-deep*vec3(1.05,.30,.24));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.96,.86,rockW),.36,max(wetness*step(-.05,vI.y),iWet*.8));')
      .replace('#include <normal_fragment_maps>', `
        vec3 nx=nm(rockN,P.zy*rs)+nm(rockN,P.zy*1.3)*.6, ny=nm(rockN,P.xz*rs)+nm(rockN,P.xz*1.3)*.6, nz=nm(rockN,P.xy*rs)+nm(rockN,P.xy*1.3)*.6;
        vec3 bend=(vec3(0.,nx.y,nx.x)*bw.x+vec3(ny.x,0.,-ny.y)*bw.y+vec3(nz.x,nz.y,0.)*bw.z)*rockW*1.5;
        vec3 nt=nm(turfN,P.xz*.22)*1.1*(1.-low)+nm(sandN,P.xz*.42)*mix(1.2,.5,wetness)*low; bend+=vec3(nt.x,0.,-nt.y)*(1.-rockW);
        normal=normalize((viewMatrix*vec4(normalize(G+bend),0.)).xyz);`);
  };
  const root = new THREE.Mesh(g, mat); root.castShadow = root.receiveShadow = true;
  root.raycast = (ray, hits) => { // step along the ray until it is under the ground: far quicker than testing every triangle
    const { origin: o, direction: d } = ray.ray, p = new THREE.Vector3(); let k = d.y < 0 ? Math.max(0, (o.y - 7) / -d.y) : 0;
    for (let i = 0; i < 260 && k < 90; i++, k += .16) { p.copy(d).multiplyScalar(k).add(o); if (Math.hypot(p.x, p.z) < 14 && p.y < ground(p.x, p.z) && p.y > -3) { hits.push({ distance: k, point: p, object: root }); return; } if (d.y < 0 && p.y < -3) return; if (Math.hypot(p.x, p.z) > 16) k += .6; } };
  return { root, name: 'Island', arrive: k => { root.position.y = (k - 1) * 8; }, tick: (dt, t) => { u.iTime.value = t; u.iWet.value = Math.max(env.rain, u.iWet.value - dt * .03); } };
}
