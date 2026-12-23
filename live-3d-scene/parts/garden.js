// Trees, bushes, boulders, grass and the stepping-stone path.
import { ground, nearPath, noise, PATH, TOWER, HOUSE, rng, kit } from './land.js';

export default function ({ THREE, env }) {
  const root = new THREE.Group(), { mat, add, cyl } = kit(THREE, root), R = rng(21);
  const bark = mat('#6b4a3a'), leaf = ['#2f6b4a', '#3b7d4c', '#4d8b4a'].map(c => mat(c)), rock = mat('#887e86'), slab = mat('#b9aca3');
  const clear = (x, z, gap) => nearPath(x, z) > gap && Math.hypot(x - TOWER[0], z - TOWER[1]) > 1.9 + gap * .5 && Math.hypot(x - HOUSE[0], z - HOUSE[1]) > 2.1 + gap * .4;
  const spot = (gap, low, reach = 8) => { for (let i = 0; i < 400; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * reach, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z); if (y > low && Math.abs(ground(x + .4, z) - y) < .3 && Math.abs(ground(x, z + .4) - y) < .3 && clear(x, z, gap)) return [x, y, z]; } };
  const rough = (geo, amt) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + (noise(p.getX(i) * 9 + 3, p.getZ(i) * 9 + p.getY(i) * 5) - .5) * amt; p.setXYZ(i, p.getX(i) * n, p.getY(i), p.getZ(i) * n); } return geo; };
  const pines = [], taken = [];
  for (let i = 0; i < 60 && pines.length < 17; i++) {
    const s = spot(.95, 1.5); if (!s || taken.some(t => Math.hypot(t[0] - s[0], t[2] - s[2]) < 1.05)) continue; taken.push(s);
    // keep the view from the front open: tall trees at the back, short ones in front
    const g = new THREE.Group(), size = (.62 + R() * .5) * (s[0] * .55 + s[2] * .83 > 1.5 ? .62 : 1.12);
    g.position.set(s[0], s[1] - .08, s[2]); g.rotation.y = R() * 6; root.add(g);
    add(cyl(.07, .12, .8, 6), bark, 0, .35, 0, g);
    for (let k = 0; k < 4; k++) { const w = .82 - k * .19; add(rough(new THREE.ConeGeometry(w, .95, 9), .35), leaf[(i + k) % 3], 0, .95 + k * .5, 0, g).rotation.y = k * 1.3; }
    pines.push({ g, size, d: R() * .5, ph: s[0] * .4 + s[2] * .3, hit: 0 }); g.scale.setScalar(size);
  }
  for (let i = 0; i < 12; i++) { const s = spot(.55, 1.2); if (!s) continue; const o = add(rough(new THREE.IcosahedronGeometry(.3 + R() * .16, 1), .4), leaf[i % 3], s[0], s[1] + .08, s[2]); o.scale.y = .75; }
  for (let i = 0; i < 26; i++) { // boulders, on land and awash
    const a = R() * 6.283, r = i < 9 ? 4 + R() * 3 : 8.9 + R() * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (nearPath(x, z) < 1.8) continue;
    const o = add(rough(new THREE.IcosahedronGeometry(.22 + R() * (i < 9 ? .25 : .55), 1), .55), rock, x, Math.max(ground(x, z), -.35) + .04, z); o.scale.y = .7; o.rotation.set(R(), R() * 6, 0);
  }
  for (let i = 1; i < PATH.length; i++) { // stepping stones
    const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i], n = Math.round(Math.hypot(bx - ax, bz - az) / .5);
    for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n + (R() - .5) * .16, z = az + (bz - az) * k / n + (R() - .5) * .16; const o = add(cyl(.2 + R() * .06, .24, .14, 7), slab, x, ground(x, z) + .02, z); o.rotation.y = R() * 6; }
  }
  const blade = new THREE.ConeGeometry(.045, .34, 3).translate(0, .15, 0), N = 900, tuft = new THREE.InstancedMesh(blade, mat('#8fb250'), N), m = new THREE.Object3D(); let c = 0;
  for (let i = 0; i < 260 && c < N; i++) { const s = spot(.3, 1.5, 8.4); if (!s) continue; for (let k = 0; k < 4 && c < N; k++) { const x = s[0] + (R() - .5) * .3, z = s[2] + (R() - .5) * .3; m.position.set(x, ground(x, z), z); m.rotation.set((R() - .5) * .7, R() * 6, (R() - .5) * .7); m.scale.setScalar(.6 + R() * .8); m.updateMatrix(); tuft.setMatrixAt(c++, m.matrix); } }
  tuft.count = c; tuft.receiveShadow = true; root.add(tuft);
  const tip = new THREE.Vector3();
  return {
    root, name: 'Trees and path', hint: 'click a tree to shake it',
    arrive: k => { for (const o of root.children) o.scale.x || (o.scale.x = .001); root.visible = k > 0; root.position.y = (Math.min(k, 1) - 1) * 1.2; for (const p of pines) p.g.scale.setScalar(p.size * Math.max(.001, Math.min(1.15, k))); },
    click: hit => { if (!hit) return; const p = pines.find(p => { let o = hit.object; while (o && o !== p.g) o = o.parent; return o; }); if (p) p.hit = 1; },
    tick: (dt, t) => { for (const p of pines) { p.hit *= Math.exp(-dt * 1.6); p.g.rotation.z = Math.sin(t * 1.1 + p.ph) * .025 + Math.sin(t * 17) * .16 * p.hit; p.g.rotation.x = Math.cos(t * .9 + p.ph) * .018; } },
  };
}
