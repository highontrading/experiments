import { ground, HOUSE, kit } from './land.js';

export default function ({ THREE, env }, state) {
  state.on ??= true;
  const root = new THREE.Group(), { mat, add, box, cyl } = kit(THREE, root);
  root.position.set(HOUSE[0], ground(...HOUSE) - .05, HOUSE[1]); root.rotation.y = .42;
  const wall = mat('#f3e8d4'), roof = mat('#3f5f78'), wood = mat('#7a4b32'), stone = mat('#8d8488'), trim = mat('#fffaf0');
  add(box(3.3, .3, 2.3), stone, 0, .1);
  add(box(3, 1.45, 2), wall, 0, .95);
  const gable = new THREE.Shape([[-1, 0], [1, 0], [0, 1.05]].map(p => new THREE.Vector2(...p)));
  add(new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false }).translate(0, 0, -1.5).rotateY(Math.PI / 2), wall, 0, 1.67);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { // overlapping rows of slate
    const o = add(box(3.4, .09, .48), roof, 0, 2.72 - i * .315, s * (.17 + i * .3)); o.rotation.x = s * .74;
  }
  add(box(3.44, .1, .16), wood, 0, 2.86);
  add(box(.42, 1.1, .42), stone, .95, 2.85, -.3); add(box(.54, .1, .54), stone, .95, 3.42, -.3);
  add(box(.62, 1.15, .1), trim, -.1, .82, 1); add(box(.48, 1.05, .1), mat('#c93a2e'), -.1, .78, 1.03); add(new THREE.SphereGeometry(.035, 8, 6), mat('#e8c25a'), .07, .8, 1.1);
  const pane = new THREE.MeshStandardMaterial({ color: '#3a4a68', emissive: '#ffa63f', roughness: .3 });
  const win = (x, z, ry) => { const w = new THREE.Group(); w.position.set(x, 1.05, z); w.rotation.y = ry; root.add(w);
    add(box(.68, .68, .08), trim, 0, 0, 0, w); add(box(.54, .54, .1), pane, 0, 0, .01, w); add(box(.05, .54, .12), trim, 0, 0, .01, w); add(box(.54, .05, .12), trim, 0, 0, .01, w);
    add(box(.74, .14, .2), wood, 0, -.42, .08, w);
    for (let i = 0; i < 5; i++) add(new THREE.IcosahedronGeometry(.075, 0), mat(['#ef6f8e', '#ffd25e', '#f4f0ff'][i % 3]), -.28 + i * .14, -.3, .1, w); };
  win(-.98, 1, 0); win(.9, 1, 0); win(1.5, 0, Math.PI / 2); win(-1.5, 0, -Math.PI / 2);
  // porch light, bench and woodpile
  const lamp = new THREE.PointLight('#ffab52', 0, 7, 1.7); lamp.position.set(.1, 1.3, 1.9); root.add(lamp);
  add(box(.9, .06, .3), wood, .92, .42, 1.42); for (const x of [.58, 1.26]) add(box(.07, .3, .26), wood, x, .27, 1.42);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) add(cyl(.1, .1, .5, 7).rotateZ(Math.PI / 2), wood, 1.82, .3 + r * .17, -.5 + r * .1 + i * .2);
  // chimney smoke
  const puffs = Array.from({ length: 14 }, (_, i) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, depthWrite: false, flatShading: true })); o.userData = { k: i / 14, ghost: true }; root.add(o); return o; });
  let p = state.on ? 1 : 0;
  return {
    root, name: 'Cottage', hint: 'click for the lights', focus: { look: [HOUSE[0], 3.6, HOUSE[1]], dist: 11 },
    click: () => { state.on = !state.on; },
    tick: (dt, t) => {
      p += ((state.on ? 1 : 0) - p) * Math.min(1, dt * 7);
      pane.emissiveIntensity = p * (.12 + env.night * 2.3); lamp.intensity = p * env.night * 5.5;
      for (const o of puffs) {
        const k = o.userData.k = (o.userData.k + dt * .11) % 1;
        o.position.set(.95 + k * k * 2.2 + Math.sin(t * .8 + o.id * 5) * .16 * (.3 + k * 2), 3.5 + k * 2.6, -.3 + k * .4 + Math.cos(t * .7 + o.id * 3) * .25 * k);
        o.scale.setScalar(.45 + k * 1.7); o.material.opacity = .4 * p * Math.sin(Math.PI * Math.min(1, k * 1.05)) ** .8;
      }
    },
  };
}
