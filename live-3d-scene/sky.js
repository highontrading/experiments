// The sky: sunlight scattered through an atmosphere, volumetric clouds, stars, and the light all that casts on the scene.
// - `air`   small map of the clear sky's colour, redrawn when the clock moves
// - `cloud` large map of the clouds, redrawn a strip at a time and cross-faded, so it costs little per frame
// skyAt(direction) in GLSL combines them. The dome, the water and the scene's reflected light all use it.
import * as THREE from 'three';
import { rng } from './parts/land.js';

const SUN = 4.2, GAIN = 1.15; // strength of sunlight, and how much brighter than life the sky is drawn
const BR = [5.802e-6, 13.558e-6, 33.1e-6], BM = 2.6e-6, BO = [.65e-6, 1.881e-6, .085e-6], RE = 6360e3, RA = 6420e3;
const ATMOS = `
  const vec3 BR=vec3(5.802e-6,13.558e-6,33.1e-6), BO=vec3(.65e-6,1.881e-6,.085e-6); const float BM=2.6e-6, RE=6360e3, RA=6420e3;
  vec2 hitS(vec3 o,vec3 d,float r){ float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c; if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); return vec2(-b-h,-b+h); }
  vec3 dens(float h){ return vec3(exp(-h/8e3),exp(-h/1200.),max(0.,1.-abs(h-25e3)/15e3)); }
  vec3 fade3(vec3 od){ return exp(-(BR*od.x+vec3(BM*1.11)*od.y+BO*od.z)); }
  vec3 toSun(vec3 p,vec3 s){ float L=hitS(p,s,RA).y/6.; vec3 od=vec3(0.); for(int i=0;i<6;i++) od+=dens(max(length(p+s*L*(float(i)+.5))-RE,0.))*L; vec2 g=hitS(p,s,RE); if(g.x>0.&&g.x<1e8) od.x+=g.y>g.x?(g.y-g.x)*.6:0.; return od; }
  uniform float thick; // more haze in the light's path when the sun is low
  vec3 scatter(vec3 d,vec3 s){ vec3 o=vec3(0.,RE+60.,0.); float L=hitS(o,d,RA).y; vec3 od=vec3(0.),R=vec3(0.),M=vec3(0.),A=vec3(0.); float mu=dot(d,s),last=0.;
    for(int i=0;i<26;i++){ float k=(float(i)+1.)/26.,t=L*k*k,dt=t-last; vec3 p=o+d*(last+dt*.5); last=t; vec3 q=dens(max(length(p)-RE,0.))*dt; od+=q; vec3 os=toSun(p,s); vec3 T=fade3(od+os*thick); R+=q.x*T; M+=q.y*T; A+=(q.x*BR+q.y*BM)*fade3(od)*fade3(os*.32); }
    float g=.78,ph=3./(16.*3.14159)*(1.+mu*mu), pm=3./(8.*3.14159)*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(max(1.+g*g-2.*g*mu,1e-4),1.5));
    return R*BR*ph+M*BM*pm+A*vec3(.085,.092,.10); }`;

// the same physics in JavaScript, for the colour of the sun itself
function sunColour(y, thick) {
  const od = [0, 0, 0], sx = Math.sqrt(1 - y * y), o = RE + 60, L = -o * y + Math.sqrt(Math.max(0, o * o * y * y - o * o + RA * RA)), n = 40;
  for (let i = 0; i < n; i++) { const k0 = (i / n) ** 2, k1 = ((i + 1) / n) ** 2, t = L * (k0 + k1) / 2, dt = L * (k1 - k0), h = Math.max(0, Math.hypot(sx * t, o + y * t) - RE); od[0] += Math.exp(-h / 8e3) * dt; od[1] += Math.exp(-h / 1200) * dt; od[2] += Math.max(0, 1 - Math.abs(h - 25e3) / 15e3) * dt; }
  return BR.map((b, i) => Math.exp(-(b * od[0] + BM * 1.11 * od[1] + BO[i] * od[2]) * Math.min(thick, 1.25)));
}

// repeating 3D noise: billowy blobs broken up at several sizes
function cloudNoise() {
  const N = 48, R = rng(12), layer = n => { const p = new Float32Array(n * n * n * 3).map(() => R()), out = new Float32Array(N ** 3), m = (i, n) => (i + n) % n;
    for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = x / N * n, Y = y / N * n, Z = z / N * n, i = X | 0, j = Y | 0, k = Z | 0; let best = 9;
      for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = (m(k + c, n) * n * n + m(j + b, n) * n + m(i + a, n)) * 3, dx = i + a + p[q] - X, dy = j + b + p[q + 1] - Y, dz = k + c + p[q + 2] - Z, d = dx * dx + dy * dy + dz * dz; if (d < best) best = d; }
      out[o] = 1 - Math.min(1, Math.sqrt(best)); } return out; };
  const a = layer(4), b = layer(8), c = layer(15), d = new Uint8Array(N ** 3 * 4);
  for (let o = 0; o < N ** 3; o++) d.set([(a[o] * .62 + b[o] * .26 + c[o] * .12) * 255, (b[o] * .6 + c[o] * .4) * 255, a[o] * 255, 255], o * 4);
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function createSky(renderer, scene, env) {
  const target = (w, h, type) => { const t = new THREE.WebGLRenderTarget(w, h, { type, depthBuffer: false }); t.texture.wrapS = THREE.RepeatWrapping; t.texture.generateMipmaps = false; return t; };
  const W = window.LOW?.sky ?? (Math.max(innerWidth, innerHeight) * devicePixelRatio > 1500 ? 4096 : 3072), H = W / 4, STRIPS = 32;
  const air = target(256, 128, THREE.HalfFloatType);
  let maps = [0, 1, 2].map(() => target(W, H, THREE.UnsignedByteType));
  const U = env.skyUniforms = { skyAir: { value: air.texture }, skyA: { value: null }, skyB: { value: null }, skyMix: { value: 0 }, skySun: { value: env.sun }, skyLight: { value: env.light }, skyAmb: { value: env.amb }, skyUp: { value: 1 }, skyClouds: { value: 0 }, skyWet: { value: 0 } };
  env.skyGLSL = `uniform sampler2D skyAir,skyA,skyB; uniform float skyMix,skyUp,skyClouds,skyWet; uniform vec3 skySun,skyLight,skyAmb;
    vec2 skyUV(vec3 n){ return vec2(atan(n.z,n.x)/6.2831853+.5,sqrt(asin(clamp(n.y,0.,1.))/1.5707963)); }
    vec4 cloudAt(vec3 n){ vec2 q=skyUV(n); vec4 c=mix(textureLod(skyA,q,0.),textureLod(skyB,q,0.),skyMix); return c*skyClouds; }
    vec3 airAt(vec3 n){ return textureLod(skyAir,skyUV(n),0.).rgb; }
    vec3 cloudOver(vec3 col,vec4 c){ col=col*(1.-c.a)+skyLight*c.r*c.r*2.1+(skyAmb*1.05)*c.g*c.g*1.35; float l=dot(col,vec3(.25,.6,.15)); return mix(col,l*vec3(.44,.48,.54),skyWet*.85); }
    vec3 skyAt(vec3 n){ return cloudOver(airAt(n),cloudAt(n)); }`;

  // full-screen helper
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const draw = (mat, rt) => { const was = renderer.getRenderTarget(), auto = renderer.autoClear, sh = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.autoClear = false; quad.material = mat; renderer.setRenderTarget(rt); renderer.render(qs, cam); renderer.setRenderTarget(was); renderer.autoClear = auto; renderer.shadowMap.needsUpdate = sh; };
  const vert = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const dirOf = 'vec3 dirOf(vec2 u){ float a=(u.x-.5)*6.2831853,e=u.y*u.y*1.5707963; return vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e)); }';
  const realSun = new THREE.Vector3(0, 1, 0);
  const airMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vert, uniforms: { sun: { value: realSun }, moon: { value: 0 }, thick: { value: 1 }, dusk: { value: 0 } },
    fragmentShader: `varying vec2 u; uniform vec3 sun; uniform float moon,dusk; ${ATMOS} ${dirOf}
      void main(){ vec3 d=dirOf(u); vec3 c=scatter(d,sun)*${(SUN * GAIN).toFixed(2)}; float g=pow(1.-d.y,3.); c+=mix(vec3(.009,.017,.040),vec3(.026,.038,.064),g)*moon; 
        // afterglow: light bounced many times, which outlasts the direct sun
        float side=.5+.5*dot(normalize(d.xz+1e-4),normalize(sun.xz)),lo=exp(-d.y*7.); c*=1.-dusk*.55;
        c+=dusk*(mix(vec3(.016,.034,.105),vec3(.045,.065,.14),exp(-d.y*2.6))+lo*pow(side,3.)*vec3(.50,.17,.055)+exp(-d.y*5.)*(1.-side)*vec3(.035,.015,.03));
        float m=max(c.r,max(c.g,c.b)); c*=m>.75?(.75+(m-.75)*.24)/m:1.; gl_FragColor=vec4(min(c,vec3(2.2)),1.); }` });
  const noise = cloudNoise();
  const cloudMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vert, uniforms: { sun: { value: new THREE.Vector3() }, n3: { value: noise }, time: { value: 0 }, cover: { value: .45 }, wet: { value: 0 }, seed: { value: 0 } },
    fragmentShader: `precision highp sampler3D; varying vec2 u; uniform vec3 sun; uniform sampler3D n3; uniform float time,cover,wet,seed; ${dirOf}
      const float RB=6361400., RT=6364000., RG=6360000.;
      float shell(vec3 d,float r){ float b=RG*d.y; return -b+sqrt(b*b+r*r-RG*RG); }
      float hgt(vec3 p){ return (length(p+vec3(0.,RG,0.))-RB)/(RT-RB); }
      float den(vec3 p,float h,bool fine){ if(h<0.||h>1.) return 0.; vec3 q=p+vec3(time*9.,0.,time*4.);
        float w=textureLod(n3,vec3(q.xz/27000.,.37),0.).b*.62+textureLod(n3,vec3(q.zx/11000.,.71),0.).b*.38;
        float c=clamp(cover+(w-.5)*1.25,0.,1.);
        float shape=textureLod(n3,q/vec3(5200.,4300.,5200.),0.).r;
        float prof=smoothstep(0.,.10,h)*mix(smoothstep(1.,.25,h),smoothstep(1.,.7,h),clamp(c*1.1-.2+wet*.5,0.,1.));
        float d=clamp((shape*prof-(1.-c)*.78)/.30,0.,1.); if(d<=0.) return 0.;
        if(fine){ float e=textureLod(n3,q/1150.+vec3(0.,-time*.004,0.),0.).g*.65+textureLod(n3,q/410.,0.).g*.35; e=mix(e,1.-e,clamp(1.-h*4.,0.,1.)); d=clamp(d-(1.-e)*.52*(1.-d*.6),0.,1.); }
        return d*(1.+wet); }
      float hg(float m,float g){ return (1.-g*g)/(12.566*pow(1.+g*g-2.*g*m,1.5)); }
      void main(){ vec3 d=dirOf(u); float t0=shell(d,RB),t1=shell(d,RT); t1=min(t1,t0+16000.);
        float mu=dot(d,sun),phase=mix(hg(mu,.72),hg(mu,-.18),.55)*6.+.12;
        float jit=.2+.6*fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453);
        float dt=(t1-t0)/44.,T=1.,S=0.,A=0.,far=0.,fw=0.;
        if(t0<70000.) for(int i=0;i<44;i++){ float t=t0+dt*(float(i)+jit); vec3 p=d*t; float h=hgt(p),r=den(p,h,true); if(r<.004) continue;
          float od=0.; for(int j=0;j<5;j++){ float l=70.*pow(1.95,float(j)); vec3 q=p+sun*l*1.4; od+=den(q,hgt(q),j<2)*l; }
          float sig=.0052,a=exp(-r*dt*sig),up=exp(-od*sig),soft=exp(-od*sig*.22)*.42;
          float lit=(up*phase+soft*(.45+.25*phase))*(1.-.45*exp(-r*22.)); 
          S+=T*(1.-a)*lit; A+=T*(1.-a)*mix(.42,1.,pow(clamp(h*1.25,0.,1.),.6))*mix(1.,.55,wet); far+=T*(1.-a)*t; fw+=T*(1.-a); T*=a; if(T<.01) break; }
        float al=1.-T; far=fw>0.?far/fw:0.;
        // thin high cloud, drawn out by the wind
        float tc=shell(d,RG+8200.); vec3 pc=d*tc+vec3(time*14.,0.,time*3.); vec2 cq=mat2(.94,.34,-.34,.94)*pc.xz; float wisp=textureLod(n3,vec3(cq.x/62000.,cq.y/15000.,.2),0.).r*.55+textureLod(n3,vec3(cq.x/21000.,cq.y/4300.,.6),0.).g*.45;
        float ci=smoothstep(.56,.92,wisp)*.34*exp(-tc/90000.)*T; 
        S+=ci*(.35+phase*.4); A+=ci*.8; float haze=exp(-pow(far/42000.,1.4));
        S*=mix(1.,haze,step(.001,al)); A*=mix(1.,haze,step(.001,al)); al=al*haze+ci;
        gl_FragColor=vec4(sqrt(clamp(S/2.6,0.,1.)),sqrt(clamp(A/1.35,0.,1.)),0.,clamp(al,0.,1.)); }` });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 40), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: true,
    uniforms: { ...U, night: { value: 0 }, time: { value: 0 }, disc: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float night,time; uniform vec3 disc; ${env.skyGLSL}
      float hash(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 n=normalize(d); float h=max(n.y,0.); vec3 c=airAt(n);
        float s=dot(n,skySun); c+=disc*smoothstep(.99986,.99993,s)*skyUp+disc*(pow(max(s,0.),900.)*.05+pow(max(s,0.),90.)*.006)*skyUp;
        // moon, with a hint of its dark patches
        float m=smoothstep(.99965,.99972,s)*(1.-skyUp); if(m>0.){ vec3 a=normalize(cross(skySun,vec3(0.,1.,0.))),b=cross(a,skySun); vec2 q=vec2(dot(n,a),dot(n,b))*60.; c=mix(c,vec3(1.5,1.5,1.42)*(.72+.28*sin(q.x*3.1+1.)*sin(q.y*3.7+q.x*2.)),m); }
        c+=vec3(.5,.55,.65)*pow(max(s,0.),260.)*.12*(1.-skyUp);
        for(int k=0;k<2;k++){ float z=k==0?170.:310.; vec3 g=n*z,id=floor(g); float r=hash(id+float(k)*7.); float st=step(.9972,r)*smoothstep(.42,.05,length(fract(g)-.5)); c+=mix(vec3(1.,.86,.7),vec3(.75,.86,1.),fract(r*9e3))*st*(.55+.45*sin(time*2.3+r*9e3))*night*smoothstep(.0,.25,h)*(k==0?.9:.4); }
        gl_FragColor=vec4(cloudOver(c,cloudAt(n)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  // light from the whole sky, caught as an environment map
  const pmrem = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: dome.material.vertexShader,
    fragmentShader: `varying vec3 d; ${env.skyGLSL} void main(){ vec3 n=normalize(d); vec3 c=min(skyAt(normalize(vec3(n.x,max(n.y,.01),n.z))),vec3(3.)); vec3 low=skyAt(normalize(vec3(n.x,.12,n.z)))*.3+skyLight*max(skySun.y,0.)*vec3(.05,.055,.04); gl_FragColor=vec4(n.y<0.?mix(c,low,smoothstep(0.,-.12,n.y)):c,1.); }` })));
  let envRT = null;
  const catchLight = () => { const old = envRT, sh = renderer.shadowMap.needsUpdate; envRT = pmrem.fromScene(es, 0, .1, 50, { size: 128 }); renderer.shadowMap.needsUpdate = sh; scene.environment = envRT.texture; old?.dispose(); };

  let now = 400, wet = 0, strip = 0, cycle = 0, ready = 0, dirty = true, wait = 0, tick = 0; const box = new THREE.Vector4();
  const paint = n => { if (!strip) { const c = cloudMat.uniforms; c.seed.value = (c.seed.value + 7.31) % 100; c.sun.value.copy(env.sun); c.time.value = now; c.cover.value = .385 + wet * .42; c.wet.value = wet; } /* one pass, one moment: no seams between strips */ const rt = maps[2]; for (let i = 0; i < n && strip < STRIPS; i++, strip++) { rt.scissorTest = true; rt.scissor.set(strip * W / STRIPS, 0, W / STRIPS, H); rt.viewport.set(0, 0, W, H); draw(cloudMat, rt); } };
  return {
    dome,
    // sun position and everything that follows from it
    set(hour) {
      const ang = (hour - 5.5) / 13.8 * Math.PI; realSun.set(Math.cos(ang) * .92, Math.sin(ang) * .85, .62 - 1.12 * Math.abs(Math.cos(ang)) ** 1.5).normalize();
      const y = realSun.y, day = y > -.035, dim = THREE.MathUtils.smoothstep(y, -.035, .03);
      const thick = 1 + 1.5 * (1 - THREE.MathUtils.smoothstep(y, 0, .26)); airMat.uniforms.thick.value = thick;
      airMat.uniforms.dusk.value = THREE.MathUtils.smoothstep(y, -.30, -.04) * (1 - THREE.MathUtils.smoothstep(y, -.03, .13));
      const c = sunColour(Math.max(y, .012), thick);
      if (day) { env.sun.copy(realSun); env.light.setRGB(c[0] * SUN * dim, c[1] * SUN * dim, c[2] * SUN * dim); }
      else { env.sun.set(-.62, .52, -.62).normalize(); env.light.setRGB(.04, .056, .092).multiplyScalar(THREE.MathUtils.smoothstep(-y, .05, .2)); }
      env.night = 1 - THREE.MathUtils.smoothstep(y, .02, .28);
      const dusk = 1 - THREE.MathUtils.smoothstep(y, -.2, -.02);
      // average skylight, for clouds and water: blue by day, warm then violet at the ends, faint at night
      const k = THREE.MathUtils.smoothstep(y, -.16, .5); env.amb.setRGB(.012 + .30 * k + .10 * c[0] * dim * (1 - k), .017 + .42 * k + .07 * c[1] * dim * (1 - k), .034 + .62 * k + .10 * dim * (1 - k));
      U.skyUp.value = day ? 1 : 0; airMat.uniforms.moon.value = dusk;
      dome.material.uniforms.night.value = 1 - THREE.MathUtils.smoothstep(y, -.22, -.06);
      dome.material.uniforms.disc.value.setRGB(c[0], c[1], c[2]).multiplyScalar(26 * dim);
      env.exposure = THREE.MathUtils.lerp(THREE.MathUtils.lerp(2.2, 1.55, THREE.MathUtils.smoothstep(y, -.45, -.055)), .92, THREE.MathUtils.smoothstep(y, -.02, .4));
      dirty = true;
    },
    changed() { dirty = true; },
    // for filming: draw the whole sky for one exact moment, so frames can be made in any order
    film(t, rain) { now = t; wet = rain; strip = 0; dome.material.uniforms.time.value = t; U.skyWet.value = rain; draw(airMat, air); const was = maps[2]; maps[2] = maps[0]; paint(STRIPS); maps[2] = was; strip = 0; U.skyA.value = U.skyB.value = maps[0].texture; U.skyMix.value = 0; U.skyClouds.value = 1; catchLight(); },
    tick(dt, t, rain) {
      tick++; dome.material.uniforms.time.value = t;
      now = t + 400; wet = rain; const late = cloudMat.uniforms.sun.value.distanceTo(env.sun) > .02 || Math.abs(cloudMat.uniforms.wet.value - rain) > .12; // the light has changed: catch up faster
      if (dirty) { draw(airMat, air); }
      if (ready < 2) { paint(window.LOW && !window.LOW.slow ? STRIPS : 2); if (strip >= STRIPS) { strip = 0; ready++; maps.unshift(maps.pop()); if (ready === 1) { U.skyA.value = U.skyB.value = maps[0].texture; dirty = true; } else { U.skyA.value = maps[1].texture; U.skyB.value = maps[0].texture; U.skyMix.value = 0; } } }
      else { paint(late ? 4 : 1); U.skyMix.value = strip / STRIPS; if (strip >= STRIPS) { strip = 0; const done = maps[2]; maps = [done, maps[0], maps[1]]; U.skyA.value = maps[1].texture; U.skyB.value = maps[0].texture; U.skyMix.value = 0; wait++; } }
      U.skyWet.value = rain;
      if (ready) U.skyClouds.value = Math.min(1, U.skyClouds.value + dt * .8);
      if ((dirty && (tick % 8 === 1 || (window.LOW && !window.LOW.slow))) || wait >= 4 || !envRT || (ready === 1 && tick % 20 === 0) || (rain > 0 && rain < 1 && tick % 30 === 0)) { catchLight(); wait = 0; dirty = false; }
    },
  };
}
