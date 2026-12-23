import { kit, rng } from './land.js';
export const JETTY = { x: 6.1, z: 5.3, turn: 1.2, length: 7 }; // starts on the sand, runs out to sea

export default function ({ THREE, env }, state) {
  state.on ??= true;
  const root = new THREE.Group(), { mat, add, box, cyl } = kit(THREE, root), R = rng(8);
  root.position.set(JETTY.x, .62, JETTY.z); root.rotation.y = JETTY.turn; // local +z points out to sea
  const wood = ['#a9805c', '#b78d66', '#95704f'].map(c => mat(c)), post = mat('#6b4c3a'), iron = mat('#2b3044');
  for (let i = 0; i < 26; i++) { const o = add(box(1.25 + R() * .08, .08, .235), wood[i % 3], (R() - .5) * .05, 0, i * .27); o.rotation.y = (R() - .5) * .04; }
  for (const x of [-.45, .45]) add(box(.1, .12, 7), post, x, -.1, 3.4);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(cyl(.08, .09, 2.4), post, s * .62, -.85, .6 + i * 1.55);
  const bulb = new THREE.MeshStandardMaterial({ color: '#ffe9bd', emissive: '#ffae4d' }), lights = [];
  for (const [x, z] of [[-.62, .6], [.62, 3.7], [-.62, 6.8]]) {
    add(cyl(.035, .045, 1.5, 6), iron, x, 1, z); add(box(.24, .04, .24), iron, x, 1.72, z); add(box(.17, .22, .17), bulb, x, 1.86, z).castShadow = false;
    add(new THREE.ConeGeometry(.19, .15, 4).rotateY(Math.PI / 4), iron, x, 2.05, z);
    const l = new THREE.PointLight('#ffab52', 0, 6, 1.7); l.position.set(x, 1.8, z); root.add(l); lights.push(l);
  }
  for (const [x, z, h] of [[.3, 1.7, 0], [.34, 2.15, 0], [.32, 1.93, .36]]) add(box(.4, .34, .38), wood[h ? 0 : 2], x, .21 + h, z).rotation.y = h + .1;
  add(new THREE.TorusGeometry(.17, .05, 6, 14).rotateX(Math.PI / 2), mat('#e9d9b4'), .3, .09, 5.7);
  let p = state.on ? 1 : 0;
  return {
    root, name: 'Jetty', hint: 'click for the lanterns', focus: { look: [8.6, 1.4, 7.6], dist: 12 },
    click: () => { state.on = !state.on; },
    tick: (dt, t) => { p += ((state.on ? 1 : 0) - p) * Math.min(1, dt * 7); bulb.emissiveIntensity = p * (.3 + env.night * 3.4); lights.forEach((l, i) => l.intensity = p * env.night * (6 + Math.sin(t * 7 + i * 2) * .5)); },
  };
}
