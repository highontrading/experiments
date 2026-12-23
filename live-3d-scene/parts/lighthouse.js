import { ground, TOWER } from './land.js';

export default function ({ THREE, env }, state) {
  state.on ??= true;
  const root = new THREE.Group(); root.position.set(TOWER[0], ground(...TOWER) - .1, TOWER[1]);
  const mat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
  const white = mat('#f4efe4'), red = mat('#c93a2e'), iron = mat('#2b3044', { roughness: .5 }), stone = mat('#8d8488', { flatShading: true });
  const add = (geo, m, x = 0, y = 0, z = 0, to = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);

  add(cyl(1.5, 1.62, .5, 14), stone, 0, .25);
  const H = 6.2, rad = y => 1.18 - .46 * (y / H) ** .8; // slight curve, like the real ones
  for (let i = 0; i < 5; i++) {
    const pts = []; for (let k = 0; k <= 4; k++) { const y = (i + k / 4) * H / 5; pts.push(new THREE.Vector2(rad(y), y)); }
    add(new THREE.LatheGeometry(pts, 36), i % 2 ? red : white, 0, .5);
  }
  // door, windows
  add(new THREE.BoxGeometry(.62, 1.05, .2), white, .1, 1, 1.13);
  add(new THREE.BoxGeometry(.46, .92, .2), mat('#2f5f73'), .1, .95, 1.16);
  const pane = new THREE.MeshStandardMaterial({ color: '#33405e', emissive: '#ffb14a', roughness: .3 });
  for (const [y, a] of [[2.5, .45], [3.9, -.1], [5.3, .8]]) {
    const w = new THREE.Group(), r = rad(y); w.position.set(Math.sin(a) * r, y + .5, Math.cos(a) * r); w.rotation.y = a; root.add(w);
    add(new THREE.BoxGeometry(.36, .52, .12), white, 0, 0, 0, w); add(new THREE.BoxGeometry(.22, .38, .14), pane, 0, 0, .01, w);
  }
  // gallery and railing
  const top = H + .5;
  add(cyl(1.12, .78, .32), white, 0, top + .06); add(cyl(1.2, 1.2, .1), iron, 0, top + .26);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; add(cyl(.018, .018, .5, 5), iron, Math.cos(a) * 1.13, top + .55, Math.sin(a) * 1.13); }
  for (const y of [.55, .8]) add(new THREE.TorusGeometry(1.13, .022, 6, 48).rotateX(Math.PI / 2), iron, 0, top + y);
  // lantern room
  add(cyl(.62, .62, .28), red, 0, top + .44);
  const glass = add(cyl(.56, .56, .9, 10), new THREE.MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: .22, roughness: .1, depthWrite: false }), 0, top + 1.03);
  glass.castShadow = false;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(cyl(.02, .02, .9, 5), iron, Math.sin(a) * .57, top + 1.03, Math.cos(a) * .57); }
  add(new THREE.LatheGeometry([[.72, 0], [.7, .06], [.52, .3], [.24, .5], [.07, .58], [.07, .68], [0, .7]].map(p => new THREE.Vector2(...p)), 32), red, 0, top + 1.47);
  add(new THREE.SphereGeometry(.1, 14, 10), iron, 0, top + 2.22); add(cyl(.012, .012, .5, 5), iron, 0, top + 2.5);

  // the lamp and its beam
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd58a' });
  add(new THREE.SphereGeometry(.2, 18, 14), lampMat, 0, top + 1.02).castShadow = false;
  const head = new THREE.Group(); head.position.y = top + 1.02; root.add(head);
  const L = 34, cone = new THREE.CylinderGeometry(.16, 3.1, L, 40, 1, true).translate(0, -L / 2, 0).rotateX(-Math.PI / 2);
  const beam = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: { p: { value: 0 } },
    vertexShader: 'varying vec3 n,v; varying float d; void main(){ d=abs(position.z)/34.; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying vec3 n,v; varying float d; uniform float p; void main(){ float e=pow(clamp(abs(dot(n,v))/max(length(n)*length(v),1e-4),0.,1.),2.2); gl_FragColor=vec4(vec3(1.,.82,.52)*e*pow(clamp(1.-d,0.,1.),1.7)*p,1.); }' });
  const spots = [0, Math.PI].map(a => {
    const o = new THREE.Mesh(cone, beam); o.rotation.set(.06, a, 0, 'YXZ'); o.userData.ghost = true; head.add(o);
    const s = new THREE.SpotLight('#ffdc9a', 0, 60, .16, .7, 1); s.target.position.set(Math.sin(a) * 10, -2.6, Math.cos(a) * 10); head.add(s, s.target); return s;
  });
  const glow = new THREE.PointLight('#ffc46e', 0, 9, 1.6); glow.position.y = top + 1; root.add(glow);
  let power = state.on ? 1 : 0;
  return {
    root, name: 'Lighthouse', hint: 'click to switch the lamp', focus: { look: [TOWER[0], 7.6, TOWER[1]], dist: 17 },
    click: () => { state.on = !state.on; },
    tick: dt => {
      power += ((state.on ? 1 : 0) - power) * Math.min(1, dt * 5);
      const p = power * (.12 + .88 * env.night);
      head.rotation.y += dt * .42 * (env.calm ? .3 : 1);
      beam.uniforms.p.value = p * .62; lampMat.emissiveIntensity = power * (1.5 + 5 * env.night); glow.intensity = p * 9;
      for (const s of spots) s.intensity = p * 90;
      pane.emissiveIntensity = env.night * 2.2;
    },
  };
}
