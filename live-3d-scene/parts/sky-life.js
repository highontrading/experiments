// Gulls and clouds.
import { rng, noise, kit, TOWER } from './land.js';

export function gulls({ THREE }) {
  const root = new THREE.Group(), { mat, add } = kit(THREE, root), white = mat('#ffffff', { side: THREE.DoubleSide }), grey = mat('#7d8799', { side: THREE.DoubleSide }), beak = mat('#f0a03c');
  const flat = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
  const birds = Array.from({ length: 7 }, (_, i) => {
    const b = new THREE.Group(); root.add(b); b.scale.setScalar(.8);
    const body = add(new THREE.SphereGeometry(.13, 8, 6), white, 0, 0, 0, b); body.scale.set(1, .85, 2.4);
    add(new THREE.ConeGeometry(.035, .16, 5).rotateX(Math.PI / 2), beak, 0, .02, .38, b);
    add(flat([-.05, 0, -.25, .05, 0, -.25, -.12, .01, -.5, .05, 0, -.25, .12, .01, -.5, -.12, .01, -.5]), white, 0, 0, 0, b);
    const wings = [-1, 1].map(s => { const w = new THREE.Group(), tip = new THREE.Group(); b.add(w); tip.position.x = s * .42; w.add(tip);
      add(flat([0, 0, .16, 0, 0, -.13, s * .42, 0, .18, s * .42, 0, .18, 0, 0, -.13, s * .42, 0, -.08]), white, 0, 0, 0, w);
      add(flat([0, 0, .18, 0, 0, -.08, s * .52, 0, -.06]), grey, 0, 0, 0, tip); return { w, tip, s }; });
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.8), new THREE.MeshBasicMaterial({ visible: false })); b.add(hit); // easier to click
    return { b, wings, a: i * .9, r: 4.5 + (i * 2.7) % 5.5, y: 7.6 + (i * 1.9) % 4.4, v: .32 + (i % 3) * .06 };
  });
  let scare = 0;
  return {
    root, name: 'Gulls', hint: 'click to scatter them', arrive: k => { root.visible = k > 0; root.position.y = (1 - Math.min(1, k)) * 14; },
    click: () => { scare = 1; },
    tick: (dt, t) => { scare *= Math.exp(-dt * .35);
      for (const g of birds) { g.a += dt * g.v * (1 + scare * 2.4); const r = g.r + scare * 6 + Math.sin(t * .3 + g.y) * .8;
        g.b.position.set(TOWER[0] + Math.cos(g.a) * r, g.y + Math.sin(t * .5 + g.r) * .6 + scare * 2.5, TOWER[1] + Math.sin(g.a) * r);
        g.b.rotation.set(0, -g.a, .28 + scare * .3, 'YXZ');
        const lazy = Math.max(scare, Math.max(0, Math.sin(t * .7 + g.r * 3))), f = Math.sin(t * (8 + scare * 7) + g.y) * (.12 + .5 * lazy) + .12;
        for (const { w, tip, s } of g.wings) { w.rotation.z = s * f; tip.rotation.z = s * (f * .8 - .22); } } },
  };
}

export function clouds({ THREE, env }) {
  const root = new THREE.Group(), R = rng(77), all = [], puff = new THREE.IcosahedronGeometry(1, 2), p = puff.attributes.position;
  for (let i = 0; i < p.count; i++) { const n = .88 + noise(p.getX(i) * 2.2 + 9, p.getZ(i) * 2.2 + p.getY(i) * 3) * .26; p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } puff.computeVertexNormals();
  for (const [x, y, z, size] of [[-17, 14.5, -13, 1.35], [15, 13, -17, 1.15], [3, 18.5, -34, 1.9], [-40, 17, -36, 2.4], [34, 20, -42, 2.3], [-30, 19, 24, 1.8], [30, 16, 18, 1.5]]) {
    const c = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, flatShading: true }); c.position.set(x, y, z); root.add(c);
    for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, s = (1.35 - Math.abs(u) * .75) * (.8 + R() * .35), o = new THREE.Mesh(puff, m); o.position.set(u * 2.5, s * .42 + (R() - .5) * .2, (R() - .5) * 1.3); o.scale.set(s, s * .72, s); o.rotation.y = R() * 6; o.castShadow = size < 1.4; c.add(o); }
    const drops = []; for (let i = 0; i < 110; i++) { const a = (R() - .5) * 5, b = (R() - .5) * 2, d = -R() * y / size; drops.push(a, d, b, a, d - .5, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
    const rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0, depthWrite: false })); rain.userData.ghost = true; rain.visible = false; rain.frustumCulled = false; c.add(rain);
    all.push({ c, m, rain, size, x, wet: 0, floor: y / size, drops });
  }
  const dry = new THREE.Color('#ffffff'), grey = new THREE.Color('#77829b');
  return {
    root, name: 'Cloud', hint: 'click to make it rain', arrive: k => { root.visible = k > 0; for (const o of all) o.c.scale.setScalar(o.size * Math.max(.001, k)); },
    click: hit => { const o = all.find(o => o.c === hit?.object.parent); if (o) o.wet = 1; },
    tick: (dt, t) => { for (const o of all) {
      o.c.position.x = (o.x + t * .22 + 48) % 96 - 48;
      o.wet = Math.max(0, o.wet - dt / 9); const w = Math.min(1, o.wet * 4) * Math.min(1, (1 - o.wet) * 9);
      o.m.color.lerpColors(dry, grey, w); o.rain.visible = w > .01; o.rain.material.opacity = w * .7;
      if (o.rain.visible) { const q = o.rain.geometry.attributes.position; for (let i = 0; i < q.count; i += 2) { let y = q.getY(i) - dt * 9 / o.size * 1.4; if (y < -o.floor) y += o.floor; q.setY(i, y); q.setY(i + 1, y - .4); } q.needsUpdate = true; }
    } },
  };
}
