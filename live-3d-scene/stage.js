// The stage: renderer, sky, light, camera, picking and the "build it in" animation.
// Everything you can see in the scene lives in parts/*.js and is listed in parts.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import parts from './parts.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME = { pos: [18.7, 8.8, 28.4], look: [.9, 3.2, .8] };

// ---------- time of day ----------
//            hour  top        horizon    light      power  fill
const SKY = [[0,   '#0a1230', '#22345f', '#8fb0ff', 0.9,  0.55],
             [4.6, '#0f1a40', '#33426f', '#8fb0ff', 0.7,  0.6],
             [6.2, '#5a76b0', '#ffb898', '#ffb27d', 2.4,  1.1],
             [9,   '#2f86c8', '#a9dcec', '#fff0d2', 3.1,  1.0],
             [15.5,'#2f86c8', '#a9dcec', '#fff0d2', 3.1,  1.0],
             [17.1,'#4d86bd', '#f2d2a6', '#ffcf96', 3.2,  1.05],
             [18.3,'#42599c', '#ff9a66', '#ff9d5c', 3.2,  1.25],
             [19.3,'#26346d', '#c0627a', '#ff8a6a', 0.5,  0.9],
             [20.8,'#0f1a40', '#33426f', '#8fb0ff', 0.8,  0.6],
             [24,  '#0a1230', '#22345f', '#8fb0ff', 0.9,  0.55]]
  .map(([h, a, b, c, p, f]) => ({ h, top: new THREE.Color(a), hor: new THREE.Color(b), light: new THREE.Color(c), p, f }));

function start(saved = {}) {
  const canvas = $('view');
  let moved = !!saved.moved;               // has the viewer taken the camera? then an update leaves it alone
  if (!moved) saved.pos = saved.look = undefined;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' }); }
  catch { $('say').textContent = 'This browser has 3D graphics (WebGL) turned off, so the scene cannot be drawn.'; return; }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#ffffff', 60, 200);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
  camera.position.fromArray(saved.pos ?? HOME.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.target.fromArray(saved.look ?? HOME.look);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, minDistance: 6, maxDistance: 60, maxPolarAngle: 1.53, enablePan: false });

  // shared state every part can read
  const env = { hour: saved.hour ?? 18.4, night: 0, time: 0, top: new THREE.Color(), hor: new THREE.Color(), light: new THREE.Color(), sun: new THREE.Vector3(), calm };

  // the sky as a function of direction, shared with the water so reflections always match
  env.skyUniforms = { skyTop: { value: env.top }, skyHor: { value: env.hor }, skySun: { value: env.sun }, skyLight: { value: env.light }, skyUp: { value: 1 } };
  env.skyGLSL = `uniform vec3 skyTop,skyHor,skySun,skyLight; uniform float skyUp;
      vec3 skyAt(vec3 n){ vec3 c=mix(skyHor,skyTop,pow(smoothstep(0.,.62,max(n.y,0.)),.62)); float s=max(dot(n,skySun),0.);
        return c+skyLight*(pow(s,10.)*.16+pow(s,220.)*.3)*skyUp; }`;
  const sky = env.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { ...env.skyUniforms, night: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float night,time; ${env.skyGLSL}
      float hash(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 n=normalize(d); float h=max(n.y,0.);
        vec3 c=skyAt(n)+skyLight*smoothstep(.9988,.9993,dot(n,skySun))*mix(1.2,1.9,skyUp);
        vec3 g=n*130.; vec3 id=floor(g); float k=hash(id);
        float star=step(.9965,k)*smoothstep(.45,.0,length(fract(g)-.5))*(.6+.4*sin(time*2.+k*900.));
        c+=vec3(star)*night*smoothstep(.02,.3,h)*1.6;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false;
  scene.add(sky);

  const key = new THREE.DirectionalLight('#fff', 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 10, far: 110 });
  key.shadow.normalBias = 0.05;
  const fill = new THREE.HemisphereLight('#fff', '#5b5470', 1);
  scene.add(key, key.target, fill);

  function setHour(h) {
    env.hour = h;
    const i = Math.max(1, SKY.findIndex(s => s.h >= h)), a = SKY[i - 1], b = SKY[i], k = (h - a.h) / (b.h - a.h);
    env.top.lerpColors(a.top, b.top, k); env.hor.lerpColors(a.hor, b.hor, k); env.light.lerpColors(a.light, b.light, k);
    const ang = (h - 5.5) / 13.8 * Math.PI, up = h > 5.5 && h < 19.3;
    if (up) env.sun.set(Math.cos(ang) * .92, Math.sin(ang) * .85, -.5).normalize();
    else env.sun.set(.35, .62, .5).normalize();
    const lift = up ? Math.sin(ang) : 0;
    env.night = 1 - THREE.MathUtils.smoothstep(lift, .05, .42);
    sky.material.uniforms.night.value = 1 - THREE.MathUtils.smoothstep(lift, 0, .2);
    env.skyUniforms.skyUp.value = up ? 1 : .15;
    const d = env.sun.clone(); d.y = Math.max(d.y, .16);
    key.position.copy(d.normalize().multiplyScalar(55));
    key.color.copy(env.light); key.intensity = THREE.MathUtils.lerp(a.p, b.p, k);
    fill.color.copy(env.top).lerp(env.hor, .55).lerp(new THREE.Color('#fff'), .3); fill.intensity = THREE.MathUtils.lerp(a.f, b.f, k) * 1.5;
    scene.fog.color.copy(env.hor);
    const m = Math.round(h * 60) % 1440;
    $('clock').textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    $('hour').value = h;
  }
  setHour(env.hour);
  $('hour').oninput = e => setHour(+e.target.value);

  // ---------- parts ----------
  const say = (t, ms = 3200) => { const p = $('say'); p.textContent = t; p.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => p.style.opacity = 0, ms); };
  const seen = new Set(saved.seen ?? []), first = !saved.seen;
  const ctx = { THREE, scene, camera, env, parts: {}, state: saved.state ?? {}, say };
  const live = [];
  let wait = 0;
  for (const { id, rev, make } of parts) {
    const p = { id, key: id + '@' + rev, ...make(ctx, ctx.state[id] ??= {}) };
    ctx.parts[id] = p; live.push(p);
    p.root.userData.part = p; scene.add(p.root);
    p.lights = []; p.root.traverse(o => o.isLight && p.lights.push(o));
    p.fresh = !seen.has(p.key);
    p.arrive ??= k => p.root.scale.setScalar(Math.max(k, .0001));
    if (p.fresh && !calm) { p.at = wait += first ? .45 : 1.1; p.arrive(0); } else p.at = null;
    if (p.name && p.focus) {
      const b = document.createElement('button');
      b.id = 'go-' + id; b.textContent = p.name; b.onclick = () => { if (near === p) p.click?.(); else { fly(p.focus); near = p; } };
      $('list').append(b);
    }
  }
  const fresh = live.filter(p => p.fresh);
  if (first) say('Lighthouse island', 5000);
  else if (fresh.length) say('Just built: ' + fresh.map(p => (p.name ?? p.id).toLowerCase()).join(', '), 7000);
  else say('Updated', 2500);
  const back = k => k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

  // ---------- camera moves ----------
  let trip = null, near = null;
  function fly({ look, dist = 13 }) {
    const to = new THREE.Vector3(...look), dir = camera.position.clone().sub(controls.target).normalize();
    dir.y = Math.max(dir.y, .22);
    moved = true;
    trip = { k: 0, a: camera.position.clone(), b: to.clone().addScaledVector(dir.normalize(), dist), c: controls.target.clone(), d: to };
  }
  controls.addEventListener('start', () => { trip = null; near = null; moved = true; });
  canvas.addEventListener('dblclick', () => { moved = false; near = null; trip = { k: 0, a: camera.position.clone(), b: new THREE.Vector3(...HOME.pos), c: controls.target.clone(), d: new THREE.Vector3(...HOME.look) }; });

  // ---------- picking ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null;
  const pick = e => {
    mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    ray.setFromCamera(mouse, camera);
    for (const hit of ray.intersectObjects(live.map(p => p.root), true)) {
      let o = hit.object; if (o.userData.ghost) continue;
      while (o && !o.userData.part) o = o.parent;
      if (o) return { part: o.userData.part, hit };
    }
  };
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; $('tag').style.opacity = 0; });
  canvas.addEventListener('pointerup', e => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const h = pick(e); h?.part.click?.(h.hit); }
    down = null;
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const p = pick(e)?.part, t = $('tag');
    canvas.style.cursor = p?.click ? 'pointer' : 'grab';
    t.style.opacity = p?.name ? 1 : 0;
    if (p?.name) { t.textContent = p.hint ? `${p.name}: ${p.hint}` : p.name; t.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - t.offsetWidth - 8)}px,${e.clientY + 16}px)`; }
  });
  canvas.addEventListener('pointerleave', () => $('tag').style.opacity = 0);

  // ---------- drawing ----------
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  // One invalid (NaN) pixel would be smeared over the whole frame by the bloom blur and blank it.
  // Test the bits: GPUs are allowed to optimise isnan() away.
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse;
      float ok(float x){ return (floatBitsToUint(x)&0x7f800000u)==0x7f800000u ? 0. : clamp(x,0.,60.); }
      void main(){ vec4 c=texture2D(tDiffuse,u); gl_FragColor=vec4(ok(c.r),ok(c.g),ok(c.b),1.); }` }));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), .34, .45, 1.2));
  composer.addPass(new OutputPass());
  let ratio = Math.min(devicePixelRatio, 2);
  const size = () => {
    renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
    composer.setPixelRatio(ratio); composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? Math.min(58, 36 / camera.aspect ** .75) : 36; // keep the island in frame on phones
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', size); size();

  window.claude?.hot?.snapshot(() => ({ moved, pos: camera.position.toArray(), look: controls.target.toArray(), hour: env.hour, seen: live.map(p => p.key), state: ctx.state }));

  canvas.addEventListener('webglcontextlost', () => say('The graphics card dropped the scene. Reload the page to bring it back.', 1e9));
  canvas.addEventListener('webglcontextrestored', () => say('Back again'));

  const clock = new THREE.Timer(); let slow = 0, begun = 0, frames = 0, plain = false;
  const px = new Uint8Array(4), blank = () => { const gl = renderer.getContext(); // is the finished frame see-through?
    renderer.setRenderTarget(null); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px[3] === 0 && !gl.isContextLost(); };
  renderer.setAnimationLoop(() => {
    clock.update();
    const raw = clock.getDelta(), dt = Math.min(raw, .05);
    env.time += calm ? dt * .25 : dt; begun += dt;
    sky.material.uniforms.time.value = env.time; sky.position.copy(camera.position);
    for (const p of live) {
      const k = p.at == null ? 1 : Math.min(1, Math.max(0, (begun - p.at) / 1.1));
      if (p.at != null && k > 0) p.arrive(back(k));
      p.tick?.(dt, env.time);
      if (k < 1) for (const l of p.lights) l.intensity *= k; // no light from a lamp that is not built yet
      else p.at = null;
    }
    if (trip) {
      trip.k = Math.min(1, trip.k + (calm ? 1 : dt / 1.6)); const e = trip.k * trip.k * (3 - 2 * trip.k);
      camera.position.lerpVectors(trip.a, trip.b, e); controls.target.lerpVectors(trip.c, trip.d, e);
      if (trip.k === 1) trip = null;
    }
    controls.update();
    if (plain) renderer.render(scene, camera); else composer.render();
    if (!plain && ++frames % 120 === 3 && blank()) { plain = true; console.warn('Effects gave an empty frame, drawing without them'); }
    slow = raw > .03 && raw < .5 ? slow + 1 : Math.max(0, slow - 1);  // step resolution down on slow machines
    if (slow > 45 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; size(); }
  });
  window.stage = { ctx, setHour, camera, controls, fly };
}

const hot = window.claude?.hot;
hot?.ready ? hot.ready(d => start(d ?? {})) : start(hot?.data ?? {});
