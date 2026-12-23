import * as THREE from 'three';
import { ground, TOWER } from './land.js';
import { workshop, weather, weld } from './kit.js';

export default function (ctx, state) {
  const { env, tex } = ctx; state.on ??= true;
  const root = new THREE.Group(); root.position.set(TOWER[0], ground(...TOWER) - .1, TOWER[1]);
  const { add, std, painted, surf, iron, brass, glass, board, block, tube } = workshop(ctx, root);
  const paint = tint => { const m = surf('plaster', { tint, roughness: .72, roughnessMap: null }); m.normalMap = tex.stoneN; m.normalScale.set(.42, .42); return weather(m, { streak: .8 }); };
  const white = paint('#f1ede2'), red = paint('#a5251a'), trim = std('#e9e4d6', { roughness: .55 }), redIron = std('#8f1f17', { roughness: .42, metalness: .15 });
  const H = 6.2, rad = y => 1.18 - .46 * (y / H) ** .8, V2 = (x, y) => new THREE.Vector2(x, y);

  // stone footing and steps
  const foot = surf('stone', { tint: '#cfc9bf' }), lathe = (pts, m, y, seg = 96, tile = 2.2) => { const g = new THREE.LatheGeometry(pts, seg), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(6.6 / tile), p.getY(i) / tile); return add(g, m, 0, y, 0); };
  lathe([V2(1.66, -.5), V2(1.6, .34), V2(1.56, .44), V2(1.46, .5), V2(1.1, .52)], foot, 0);
  for (let i = 0; i < 3; i++) add(block(1.1 - i * .12, .17, .9 - i * .22, 1.4, .03), foot, .12, .12 + i * .16, 1.62 - i * .1);
  for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 6; k++) { const y = (i + k / 6) * H / 5; pts.push(V2(rad(y), y)); } lathe(pts, i % 2 ? red : white, .5); }

  // door in a stone surround
  const wood = painted('#2f5a6a');
  const d = new THREE.Group(); d.position.set(.12, .56, 1.1); d.rotation.set(-.055, .1, 0); root.add(d);
  add(block(.78, 1.22, .22, 1.4, .03), foot, 0, .6, 0, d); add(block(.6, 1.08, .06), std('#16181a'), 0, .56, .1, d);
  for (let i = 0; i < 4; i++) add(board(.138, 1.02, .05), wood, -.21 + i * .14, .54, .125, d);
  for (const y of [.24, .84]) add(block(.44, .045, .02), iron, -.05, y, .158, d); add(new THREE.SphereGeometry(.026, 16, 12), brass, .2, .52, .185, d);
  // windows set into the wall
  const pane = new THREE.MeshPhysicalMaterial({ color: '#0d1418', emissive: '#ff9a3c', roughness: .06, clearcoat: 1 });
  for (const [y, a] of [[2.35, .45], [3.75, -.1], [5.1, .8], [2.9, 2.6], [4.5, -2]]) {
    const w = new THREE.Group(), r = rad(y); w.position.set(Math.sin(a) * (r - .03), y + .5, Math.cos(a) * (r - .03)); w.rotation.set(0, a, 0); root.add(w);
    add(block(.42, .62, .16, 1.4, .02), trim, 0, 0, 0, w); add(block(.3, .5, .14), std('#101214'), 0, 0, .02, w); add(block(.27, .47, .02), pane, 0, 0, .088, w); add(block(.5, .06, .24), foot, 0, -.33, .04, w);
    add(block(.022, .47, .03), trim, 0, 0, .094, w); for (const v of [-.09, .09]) add(block(.27, .02, .03), trim, 0, v, .094, w);
  }
  // corbels, gallery and railing
  const top = H + .5;
  lathe([V2(.74, -.18), V2(.78, -.1), V2(.86, .02), V2(1.0, .13), V2(1.14, .19), V2(1.18, .2), V2(1.2, .24), V2(1.2, .31), V2(1.17, .33), V2(.5, .33)], trim, top);
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, o = add(block(.06, .24, .22), trim, Math.sin(a) * .96, top + .03, Math.cos(a) * .96); o.rotation.y = a; }
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, big = i % 4 === 0; add(tube(big ? .017 : .008, big ? .017 : .008, .5, 8), iron, Math.sin(a) * 1.13, top + .57, Math.cos(a) * 1.13); if (big) add(new THREE.SphereGeometry(.026, 12, 8), iron, Math.sin(a) * 1.13, top + .84, Math.cos(a) * 1.13); }
  for (const [y, r] of [[.46, .01], [.64, .01], [.82, .018]]) add(new THREE.TorusGeometry(1.13, r, 8, 96).rotateX(Math.PI / 2), iron, 0, top + y);
  // lantern room
  lathe([V2(.64, .32), V2(.64, .36), V2(.61, .38), V2(.61, .56), V2(.65, .58), V2(.65, .62), V2(.3, .62)], redIron, top, 48);
  const gl = add(new THREE.CylinderGeometry(.565, .565, .92, 12, 1, true), glass, 0, top + 1.08); gl.castShadow = false;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(block(.026, .94, .034), iron, Math.sin(a) * .57, top + 1.08, Math.cos(a) * .57).rotation.y = a; }
  for (const y of [.8, 1.3]) { const o = add(new THREE.TorusGeometry(.57, .011, 6, 12).rotateX(Math.PI / 2).rotateY(Math.PI / 2), iron, 0, top + y); o.castShadow = false; }
  lathe([V2(.5, 1.5), V2(.74, 1.52), V2(.77, 1.55), V2(.75, 1.6), V2(.7, 1.63), V2(.6, 1.78), V2(.44, 1.94), V2(.24, 2.06), V2(.12, 2.1), V2(.1, 2.16), V2(.13, 2.2), V2(.13, 2.25), V2(.05, 2.29), V2(0, 2.3)], redIron, top, 64);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = new THREE.CatmullRomCurve3([[.735, 1.62], [.61, 1.79], [.45, 1.95], [.25, 2.07], [.12, 2.11]].map(([r, y]) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r))); add(new THREE.TubeGeometry(c, 12, .013, 5), redIron, 0, top); }
  add(new THREE.SphereGeometry(.085, 24, 16), brass, 0, top + 2.36); add(tube(.009, .012, .62, 8), iron, 0, top + 2.7); const vane = new THREE.Group(); vane.userData.live = true; vane.position.y = top + 2.72; root.add(vane); add(block(.34, .012, .012), iron, 0, 0, 0, vane); add(new THREE.ConeGeometry(.03, .09, 4).rotateZ(-Math.PI / 2), iron, .2, 0, 0, vane); add(block(.09, .08, .006), iron, -.15, 0, 0, vane);

  // the lamp inside its ribbed lens
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffcf86' }), lens = new THREE.MeshPhysicalMaterial({ color: '#e9f6ee', transparent: true, opacity: .3, roughness: .05, clearcoat: 1, emissive: '#ffc870', depthWrite: false });
  add(new THREE.SphereGeometry(.1, 20, 14), lampMat, 0, top + 1.06).castShadow = false; add(tube(.05, .09, .32, 16), brass, 0, top + .78);
  const head = new THREE.Group(); head.userData.live = true; head.position.y = top + 1.06; root.add(head);
  for (let i = -5; i <= 5; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(.27 * Math.cos(i * .19), .024, 8, 32).rotateX(Math.PI / 2), lens); o.position.y = i * .056; head.add(o); }
  for (const s of [-1, 1]) for (const r of [.05, .1, .15]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 6, 28), lens); o.position.z = s * .27; head.add(o); }
  const L = 34, cone = new THREE.CylinderGeometry(.13, 2.7, L, 48, 1, true).translate(0, -L / 2, 0).rotateX(-Math.PI / 2);
  const beam = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: { p: { value: 0 } },
    vertexShader: 'varying vec3 n,v; varying float d; void main(){ d=abs(position.z)/34.; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying vec3 n,v; varying float d; uniform float p; void main(){ float e=pow(clamp(abs(dot(n,v))/max(length(n)*length(v),1e-4),0.,1.),3.2); float k=clamp(1.-d,0.,1.); gl_FragColor=vec4(vec3(1.,.84,.58)*e*(k*k*k*.55+.45*exp(-d*9.))*p,1.); }' });
  const spots = [0, Math.PI].map(a => {
    const o = new THREE.Mesh(cone, beam); o.rotation.set(.05, a, 0, 'YXZ'); o.userData.ghost = true; head.add(o);
    const s = new THREE.SpotLight('#ffdc9a', 0, 60, .15, 1, 1.2); s.target.position.set(Math.sin(a) * 10, -2.2, Math.cos(a) * 10); head.add(s, s.target); return s;
  });
  const glow = new THREE.PointLight('#ffc46e', 0, 9, 1.6); glow.position.y = top + 1.1; root.add(glow);
  weld(root);
  let power = state.on ? 1 : 0;
  return {
    root, name: 'Lighthouse', hint: 'click to switch the lamp', focus: { look: [TOWER[0], 7.6, TOWER[1]], dist: 17 },
    click: () => { state.on = !state.on; },
    turn: a => { head.rotation.y = a; power = 1; },
    tick: (dt, t) => {
      power += ((state.on ? 1 : 0) - power) * Math.min(1, dt * 5);
      const p = power * (.08 + .92 * Math.max(env.night, env.rain * .5));
      head.rotation.y += dt * .42 * (env.calm ? .3 : 1); vane.rotation.y = -.5 + Math.sin(t * .37) * .3 + Math.sin(t * 1.3) * .06;
      beam.uniforms.p.value = p * .30; lampMat.emissiveIntensity = power * (2 + 9 * env.night); lens.emissiveIntensity = p * .8; glow.intensity = p * 3;
      for (const s of spots) s.intensity = p * 60;
      pane.emissiveIntensity = env.night * .9;
    },
  };
}
