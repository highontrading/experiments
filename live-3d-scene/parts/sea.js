// Water: real reflections, see-through shallows, wind ripples, sun glitter and foam.
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ground, smooth } from './land.js';
import { waterTextures } from './water-textures.js';

//             x     z    speed height   swell from the west, crossed by smaller waves
const WAVES = [[.36, .20, .95, .085], [.52, .55, 1.2, .055], [1.05, .12, 1.5, .034], [.75, 1.35, 1.8, .021], [-.9, 1.9, 2.1, .012]];
const calmShore = (x, z) => .25 + .75 * smooth(0, 2.6, -ground(x, z));
export const wave = (x, z, t) => WAVES.reduce((h, [a, b, s, m]) => h + Math.sin(x * a + z * b - t * s) * m, 0) * calmShore(x, z);

export default function ({ THREE, env }) {
  const geo = new THREE.PlaneGeometry(2, 2, 230, 230).rotateX(-Math.PI / 2), p = geo.attributes.position;
  const far = q => Math.sign(q) * (Math.abs(q) * 26 + Math.abs(q) ** 5 * 354); // fine near the island, broad far out
  for (let i = 0; i < p.count; i++) p.setXYZ(i, far(p.getX(i)), 0, far(p.getZ(i)));

  // how deep the bottom is, as a texture the water can look up
  const B = 256, SPAN = 44, bed = new Uint16Array(B * B);
  for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) bed[j * B + i] = THREE.DataUtils.toHalfFloat(ground(((i + .5) / B - .5) * SPAN, ((j + .5) / B - .5) * SPAN));
  const bedTex = new THREE.DataTexture(bed, B, B, THREE.RedFormat, THREE.HalfFloatType); bedTex.magFilter = bedTex.minFilter = THREE.LinearFilter; bedTex.needsUpdate = true;

  const mirror = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: 512, textureHeight: 512, clipBias: .002, multisample: 2 });
  mirror.rotation.x = -Math.PI / 2; mirror.updateMatrixWorld(); mirror.forceUpdate = true;

  const { ripple, lace } = waterTextures(THREE);
  const drops = Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -99));
  const u = { wTime: { value: 0 }, wRain: { value: 0 }, wDrops: { value: drops }, wBed: { value: bedTex }, wRipple: { value: ripple }, wLace: { value: lace },
    wMirror: { value: mirror.getRenderTarget().texture }, wMat: mirror.material.uniforms.textureMatrix, ...env.skyUniforms };
  const mat = new THREE.MeshStandardMaterial({ color: '#0b4a57', roughness: .2, metalness: 0, transparent: true, fog: false });
  const shared = `uniform float wTime,wRain; uniform vec3 wDrops[6]; uniform sampler2D wBed; varying vec3 vW;
    float bedAt(vec2 p){ vec2 q=p/${SPAN.toFixed(1)}+.5; return texture2D(wBed,clamp(q,.004,.996)).r; }
    float calmAt(vec2 p){ return (.25+.75*smoothstep(0.,2.6,-bedAt(p)))*smoothstep(170.,50.,length(p)); }`;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${shared}`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vec2 q=position.xz; float w=0.;
        ${WAVES.map(([a, b, f, m]) => `w+=sin(q.x*${a.toFixed(3)}+q.y*${b.toFixed(3)}-wTime*${f.toFixed(3)})*${m.toFixed(4)};`).join('')}
        transformed.y+=w*calmAt(q); vW=transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${shared}\n${env.skyGLSL}
      uniform sampler2D wRipple,wLace,wMirror; uniform mat4 wMat;
      vec3 rip(vec2 p){ return texture2D(wRipple,p).xyz*2.-1.; }`)
      .replace('#include <color_fragment>', `
        vec2 P=vW.xz; vec3 toCam=cameraPosition-vW; float D=length(toCam); vec3 V=toCam/max(D,.001);
        float depth=max(vW.y-bedAt(P),0.);
        // slope of the surface: big waves, then ripples at four sizes, then rings from splashes
        vec2 g=vec2(0.); ${WAVES.map(([a, b, f, m]) => `g+=vec2(${a.toFixed(3)},${b.toFixed(3)})*cos(P.x*${a.toFixed(3)}+P.y*${b.toFixed(3)}-wTime*${f.toFixed(3)})*${m.toFixed(4)};`).join('')}
        g*=calmAt(P);
        float gust=clamp(.75+rip(P*.011-wTime*.004).z*.75,.25,1.5)*mix(.5,1.,smoothstep(0.,1.6,depth));
        vec3 r1=rip(P*.043-wTime*vec2(.017,.011)), r2=rip(mat2(.86,.5,-.5,.86)*P*.105-wTime*vec2(.032,.014)), r3=rip(mat2(.6,-.8,.8,.6)*P*.27+wTime*vec2(-.05,.045)), r4=rip(P*.71-wTime*vec2(.11,.06));
        g+=(r1.xy*.11*mix(1.,.6,smoothstep(40.,120.,D))+r2.xy*.13+r3.xy*.10+r4.xy*.07*smoothstep(45.,8.,D))*gust;
        for(int i=0;i<6;i++){ float a=wTime-wDrops[i].z; if(a<6.){ vec2 e=P-wDrops[i].xy; float d=length(e),x=d-a*1.5; g+=e/max(d,.05)*cos(x*8.)*exp(-x*x*1.6)*exp(-a*.7)*.75*smoothstep(0.,.2,d); } }
        if(wRain>.01&&D<60.) for(int k=0;k<3;k++){ vec2 q=P*(1.7+float(k)*.6)+float(k)*17.3,id=floor(q),f=fract(q)-.5; float h=fract(sin(dot(id,vec2(127.1,311.7))+float(k))*43758.5),a=fract(wTime*(.7+h*.5)+h); vec2 e=f-(vec2(h,fract(h*7.3))-.5)*.5; float d=length(e),x=d-a*.42; g+=e/max(d,.02)*cos(x*46.)*exp(-x*x*420.)*(1.-a)*(1.-a)*.9*wRain*step(h,.25+wRain*.7); }
        vec3 wN=normalize(vec3(-g.x,1.,-g.y));
        float facing=clamp(dot(wN,V),0.,1.);
        // foam: sheets that run up the beach and thin out behind, plus a line where water meets land
        float l1=texture2D(wLace,P*.16+g*.12+wTime*.006).r, l2=texture2D(wLace,P*.23-wTime*.009).g, web=l1*.62+l2*.38;
        float ph=fract(depth*.62+wTime*.105+r1.z*.16+rip(P*.02).z*.55), shore=smoothstep(.95,.1,depth);
        float amt=pow(1.-ph,2.2)*smoothstep(0.,.05,ph)*shore*.95+smoothstep(.2,.02,depth)*.62;
        amt+=smoothstep(.62,1.,r1.z*.6+r2.z*.5+gust*.12)*.3*l2*smoothstep(1.5,3.,depth)*smoothstep(70.,25.,D);
        float foam=smoothstep(1.-amt,1.45-amt,web+.12)*smoothstep(0.,.03,depth);
        // light left after passing down through the water and back
        float clear=exp(-depth*(.62+.5/max(.3,V.y)*.35))*smoothstep(2.5,1.5,depth);
        float F=.02+.98*pow(clamp(1.-facing,0.,1.),4.2)/(1.+1.1*gust*.55);
        diffuseColor.rgb=mix(vec3(.016,.20,.21),vec3(.004,.050,.082),smoothstep(.3,2.8,depth));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.90),foam);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.17,.34,smoothstep(12.,110.,D)),.9,foam);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(mix(wN,vec3(0.,1.,0.),foam*.6),0.)).xyz);')
      .replace('#include <lights_fragment_maps>', '') // skylight is worked out below, per ripple
      .replace('#include <opaque_fragment>', `
        vec3 Rf=reflect(-V,wN); Rf.y=abs(Rf.y)+.015; Rf=normalize(Rf);
        vec3 seen=skyAt(Rf);
        vec4 c=wMat*vec4(P.x,-P.y,0.,1.); vec2 uvR=c.xy/max(c.w,.001)+vec2(g.x*.75,-abs(g.y)*.5-g.y*.4)*(.05+1.6/D);
        vec4 land=texture2D(wMirror,clamp(uvR,.002,.998)); seen=seen*(1.-clamp(land.a,0.,1.))+land.rgb;
        // sun shining through the thin tops of waves
        vec3 thru=vec3(.02,.30,.26)*skyLight*pow(clamp(dot(-V,skySun)*.5+.5,0.,1.),4.)*clamp(vW.y*3.+r1.z*.35,0.,1.)*skyUp*.3;
        float body=1.-clear*(1.-foam);
        float mir=F*(1.-foam*.85);
        totalDiffuse+=diffuseColor.rgb*skyAmb;
        vec3 col=(totalDiffuse+thru*(1.-foam))*body*(1.-mir)+seen*mir+min(totalSpecular,vec3(6.))*mix(.22,1.,skyUp);
        float alpha=1.-(1.-body)*(1.-mir);
        float haze=smoothstep(55.,230.,D); vec3 away=-V; away.y=max(away.y,0.); 
        col=mix(col,skyAt(normalize(away+vec3(0.,.002,0.))),haze*haze*(3.-2.*haze));
        gl_FragColor=vec4(col,alpha);`)
      .replace('#include <fog_fragment>', '').replace('#include <premultiplied_alpha_fragment>', '');
  };
  mat.premultipliedAlpha = true;
  const root = new THREE.Mesh(geo, mat);
  root.receiveShadow = true; root.frustumCulled = false; root.renderOrder = -1;
  root.raycast = (ray, hits) => { // a flat plane is all a click needs
    const o = ray.ray.origin, d = ray.ray.direction, k = -o.y / d.y; if (k > 0 && k < 400) hits.push({ distance: k, point: o.clone().addScaledVector(d, k), object: root }); };
  // before the sea is drawn, draw the scene mirrored in it (land only: the sky is worked out per ripple)
  const size = new THREE.Vector2(), clearCol = new THREE.Color();
  root.onBeforeRender = (renderer, scene, camera) => {
    const rt = mirror.getRenderTarget(), now = renderer.getRenderTarget();
    if (now) { size.set(now.width, now.height).multiplyScalar(.5).round(); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y); }
    const a = renderer.getClearAlpha(); renderer.getClearColor(clearCol); renderer.setClearColor(0, 0);
    const off = env.noMirror.filter(o => o.visible); for (const o of off) o.visible = false;
    root.visible = env.sky.visible = false; mirror.forceUpdate = true;
    mirror.onBeforeRender(renderer, scene, camera);
    for (const o of off) o.visible = true;
    root.visible = env.sky.visible = true; renderer.setClearColor(clearCol, a);
  };
  let n = 0;
  return {
    root, name: 'Sea', hint: 'click to splash', arrive: () => {},
    tick: (dt, t) => { u.wTime.value = t; u.wRain.value = env.rain; },
    click: hit => { if (hit) drops[n++ % 6].set(hit.point.x, hit.point.z, env.time); },
  };
}
