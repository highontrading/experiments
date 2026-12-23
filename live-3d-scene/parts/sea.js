import { shore } from './land.js';

const WAVES = [[.21, .13, .9, .17], [-.12, .29, 1.2, .12], [.43, -.31, 1.7, .06], [.7, .55, 2.3, .035]];
export const wave = (x, z, t) => WAVES.reduce((h, [a, b, s, m]) => h + Math.sin(x * a + z * b + t * s) * m, 0) - .05;

export default function ({ THREE, env }) {
  const geo = new THREE.PlaneGeometry(2, 2, 230, 230).rotateX(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { // fine triangles near the island, broad ones far out
    const x = p.getX(i), z = p.getZ(i), f = q => Math.sign(q) * (Math.abs(q) * 26 + Math.abs(q) ** 5 * 230);
    p.setXYZ(i, f(x) + Math.sin(i * 12.9) * .06, 0, f(z) + Math.sin(i * 78.2) * .06);
  }
  const drops = Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -99));
  const u = { time: { value: 0 }, drops: { value: drops }, hor: { value: env.hor }, sun: { value: env.sun }, sunCol: { value: env.light }, night: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ color: '#135e80', roughness: .5, metalness: .05, flatShading: true });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: u.time, uDrops: u.drops, uHor: u.hor, uNight: u.night });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uTime; uniform vec3 uDrops[6]; varying vec3 vW;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; float far=smoothstep(150.,60.,length(position.xz));
      float w=-.05; ${WAVES.map(([a, b, f, m]) => `w+=sin(position.x*${a.toFixed(3)}+position.z*${b.toFixed(3)}+uTime*${f.toFixed(3)})*${m.toFixed(3)};`).join('')}
      for(int i=0;i<6;i++){ float a=uTime-uDrops[i].z, d=distance(position.xz,uDrops[i].xy); if(a<5.) w+=sin(d*3.6-a*8.)*.3*exp(-abs(d-a*2.2)*1.3)*exp(-a*.75); }
      transformed.y+=w*far; vW=transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uTime,uNight; uniform vec3 uHor; varying vec3 vW;
      float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float ang=atan(vW.z,vW.x), rim=9.2+sin(ang*2.+1.)*.7+sin(ang*3.)*.6+sin(ang*7.+2.)*.22, e=length(vW.xz)-rim;
      float q=nn(vW.xz*.9+uTime*.12)*.9;
      diffuseColor.rgb=mix(vec3(.10,.52,.50),diffuseColor.rgb,smoothstep(-.4,4.6,e+q));
      float ring=sin(e*2.6-uTime*1.1+q*5.)*.5+.5;
      float foam=smoothstep(1.,.15,e+q*.7-.15)+smoothstep(.8,.95,ring)*smoothstep(3.6,.6,e)*.75;
      foam=max(foam,smoothstep(.30,.42,vW.y)*step(e,60.)*.35*nn(vW.xz*2.));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.97,.96),clamp(foam,0.,1.)*mix(1.,.55,uNight));`)
      .replace('#include <opaque_fragment>', `float fr=pow(clamp(1.-dot(normalize(vViewPosition),normal),0.,1.),3.);
      outgoingLight=mix(outgoingLight,uHor,clamp(fr*.5,0.,.55)); #include <opaque_fragment>`.replace('; #include', ';\n#include'));
  };
  const root = new THREE.Mesh(geo, mat);
  root.receiveShadow = true; root.frustumCulled = false;
  let n = 0;
  return {
    root, name: 'Sea', hint: 'click to splash', arrive: () => {},
    tick: (dt, t) => { u.time.value = t; u.night.value = env.night; },
    click: hit => { if (hit) drops[n++ % 6].set(hit.point.x, hit.point.z, env.time); },
  };
}
