// The stage: renderer, sky, light, camera, picking and the "build it in" animation.
// Everything you can see in the scene lives in parts/*.js and is listed in parts.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createSky } from './sky.js';
import { loadAssets } from './assets.js';
import { ground } from './parts/land.js';
import parts from './parts.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME = { pos: [18.7, 8.8, 28.4], look: [.9, 3.2, .8] };

async function start(saved = {}) {
  let stuff;
  try { stuff = await loadAssets(k => { $('say').textContent = `Setting the stage ${Math.round(k * 100)}%`; }); }
  catch (e) { $('say').textContent = 'Part of the scene did not load. Reload the page to try again.'; console.error(e); return; }
  const canvas = $('view');
  let moved = !!saved.moved;               // has the viewer taken the camera? then an update leaves it alone
  if (!moved) saved.pos = saved.look = undefined;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' }); }
  catch { $('say').textContent = 'This browser has 3D graphics (WebGL) turned off, so the scene cannot be drawn.'; return; }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
  camera.position.fromArray(saved.pos ?? HOME.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.target.fromArray(saved.look ?? HOME.look);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, minDistance: .9, maxDistance: 60, maxPolarAngle: 1.53, enablePan: false });

  // shared state every part can read
  const env = { hour: saved.hour ?? 18.7, night: 0, time: 0, rain: 0, exposure: 1, light: new THREE.Color(), amb: new THREE.Color(), sun: new THREE.Vector3(0, 1, 0), calm, noMirror: [], low: !!window.LOW || matchMedia('(pointer: coarse)').matches };

  const sky = createSky(renderer, scene, env); env.sky = sky.dome;

  const key = new THREE.DirectionalLight('#fff', 3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(window.LOW ? window.LOW.shadow ?? 1024 : 4096);
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 10, far: 120 });
  key.shadow.normalBias = 0.03;
  scene.add(key, key.target);

  function setHour(h) {
    env.hour = h; sky.set(h);
    const d = env.sun.clone(); d.y = Math.max(d.y, .1);
    key.position.copy(d.normalize().multiplyScalar(60));
    const m = Math.round(h * 60) % 1440;
    $('clock').textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    $('hour').value = h;
  }
  setHour(env.hour);
  $('hour').oninput = e => setHour(+e.target.value);

  // ---------- parts ----------
  const say = (t, ms = 3200) => { const p = $('say'); p.textContent = t; p.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => p.style.opacity = 0, ms); };
  const seen = new Set(saved.seen ?? []), first = !saved.seen;
  const ctx = { THREE, ...stuff, scene, camera, env, parts: {}, state: saved.state ?? {}, say };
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
    if (p.button) { const b = document.createElement('button'); b.id = 'do-' + id; b.textContent = p.button; b.onclick = () => p.click(); $('list').append(b); }
    if (p.name && p.focus) {
      const b = document.createElement('button');
      b.id = 'go-' + id; b.textContent = p.name; b.onclick = () => { if (near === p) p.click?.(); else { fly(p.focus); near = p; p.was = null; } };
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
  function fly({ look, dist = 13, low }) {
    const to = new THREE.Vector3(...look), dir = camera.position.clone().sub(controls.target).normalize();
    dir.y = low ? .13 : Math.max(dir.y, .22); // people are met at eye level
    moved = true;
    trip = { k: 0, a: camera.position.clone(), b: to.clone().addScaledVector(dir.normalize(), dist), c: controls.target.clone(), d: to };
  }
  controls.addEventListener('start', () => { trip = null; if (!near?.follow) near = null; moved = true; });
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
  let moveE = null; canvas.addEventListener('pointermove', e => { moveE = e; });
  const hover = () => { const e = moveE; moveE = null;
    if (!e || e.pointerType !== 'mouse' || e.buttons) return;
    const p = pick(e)?.part, t = $('tag');
    canvas.style.cursor = p?.click ? 'pointer' : 'grab';
    t.style.opacity = p?.name ? 1 : 0;
    if (p?.name) { t.textContent = p.hint ? `${p.name}: ${p.hint}` : p.name; t.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - t.offsetWidth - 8)}px,${e.clientY + 16}px)`; }
  };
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
      float ok(float x){ return (floatBitsToUint(x)&0x7f800000u)==0x7f800000u ? 0. : clamp(x,0.,9.); }
      void main(){ vec4 c=texture2D(tDiffuse,u); gl_FragColor=vec4(ok(c.r),ok(c.g),ok(c.b),1.); }` }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .15, .5, 1.6); composer.addPass(bloom);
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

  const clock = new THREE.Timer(); let drawn = 0, slow = 0, begun = 0, frames = 0, plain = false;
  const px = new Uint8Array(4), blank = () => { const gl = renderer.getContext(); // is the finished frame see-through?
    renderer.setRenderTarget(null); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px[3] === 0 && !gl.isContextLost(); };
  const frame = raw => {
    const dt = Math.min(raw, .05);
    env.time += calm ? dt * .25 : dt; begun += dt;
    env.rain += (Math.min(1, Math.max(0, env.shower ?? 0)) - env.rain) * Math.min(1, dt * .45); env.shower = Math.max(0, (env.shower ?? 0) - dt / 14);
    if (env.rain < .002) env.rain = 0;
    sky.dome.position.copy(camera.position); sky.tick(dt, env.time, env.rain);
    key.color.copy(env.light); key.intensity = 1 - env.rain * .82; renderer.toneMappingExposure = env.exposure * (1 + env.rain * .35);
    bloom.threshold = 1.5 / renderer.toneMappingExposure;
    renderer.shadowMap.needsUpdate = ++drawn % 2 === 1;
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
    if (near?.follow && trip === null) { const d = near.follow.position.clone().sub(near.was ?? near.follow.position); camera.position.add(d); controls.target.add(d); } // walk along with someone you are watching
    if (near?.follow) near.was = near.follow.position.clone();
    controls.update(); hover();
    const floor = Math.max(ground(camera.position.x, camera.position.z), 0) + .16; if (camera.position.y < floor) camera.position.y = floor;
    if (plain) renderer.render(scene, camera); else composer.render();
    if (!plain && ++frames % 120 === 3 && blank()) { plain = true; console.warn('Effects gave an empty frame, drawing without them'); }
    slow = begun < 8 ? 0 : raw > .03 && raw < .5 ? slow + 1 : Math.max(0, slow - 1);  // step resolution down on slow machines
    if (slow > 45 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; size(); }
  };
  renderer.setAnimationLoop(() => { clock.update(); frame(clock.getDelta()); });
  window.stage = { frame, renderer, sky, live, composer, bloom, key, ctx, setHour, camera, controls, fly };
}

const hot = window.claude?.hot;
hot?.ready ? hot.ready(d => start(d ?? {})) : start(hot?.data ?? {});
