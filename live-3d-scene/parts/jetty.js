import * as THREE from 'three';
import { rng } from './land.js';
import { workshop, weather, weld } from './kit.js';
export const JETTY = { x: 6.1, z: 5.3, turn: 1.2, length: 7 }; // starts on the sand, runs out to sea

export default function (ctx, state) {
  const { env } = ctx; state.on ??= true;
  const root = new THREE.Group(), R = rng(8), { add, std, surf, iron, glass, board, tube, rope, model } = workshop(ctx, root);
  root.position.set(JETTY.x, .62, JETTY.z); root.rotation.y = JETTY.turn; // local +z points out to sea
  const wood = ['#d2c4b0', '#bfb2a0', '#e0d3bf', '#a99c8c'].map(t => surf('wood', { tint: t, bump: 1.4 })), post = weather(surf('wood', { tint: '#a8967f', bump: 1.6 }), { tide: true }), hemp = std('#b39a6b', { roughness: 1 });
  for (let i = 0; i < 30; i++) { const o = add(board(1.24 + R() * .12, .06, .215), wood[R() * 4 | 0], (R() - .5) * .06, R() * .008, i * .235); o.rotation.set((R() - .5) * .02, (R() - .5) * .035, (R() - .5) * .012); for (const x of [-.45, .45]) add(new THREE.SphereGeometry(.011, 6, 4), iron, x + (R() - .5) * .02, .031, i * .235).castShadow = false; }
  for (const x of [-.45, .45]) add(board(.11, .15, 7), post, x, -.11, 3.42);
  for (let i = 0; i < 5; i++) { for (const s of [-1, 1]) { const o = add(tube(.075, .09, 2.7 + R() * .1, 14, .8), post, s * .66, -.92, .55 + i * 1.55); o.rotation.set((R() - .5) * .03, R() * 6, (R() - .5) * .03); } add(board(1.5, .12, .1), post, 0, -.25, .55 + i * 1.55); if (i > 1) for (const s of [-1, 1]) { const o = add(board(1.55, .08, .05), post, 0, -.78, .55 + i * 1.55 + s * .09); o.rotation.z = s * .42; } }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { if (s < 0 && i === 3) continue; const a = .55 + i * 1.55, b = a + 1.55, p = []; for (let k = 0; k <= 8; k++) { const u = k / 8; p.push([s * .66, .34 - Math.sin(u * Math.PI) * .13, a + (b - a) * u]); } rope(p, .014, hemp); }
  const bulb = std('#ffe9bd', { emissive: '#ffa848' }), lights = [];
  for (const [x, z] of [[-.66, .55], [.66, 3.65], [-.66, 6.75]]) {
    add(tube(.022, .03, 1.55, 12), iron, x, 1.05, z); add(new THREE.TorusGeometry(.09, .011, 6, 20, Math.PI), iron, x, 1.8, z);
    add(tube(.085, .095, .03, 16), iron, x, 1.83, z); const g = add(tube(.066, .066, .2, 16), glass, x, 1.94, z); g.castShadow = false; add(new THREE.CapsuleGeometry(.024, .06, 6, 12), bulb, x, 1.93, z).castShadow = false; for (let i = 0; i < 4; i++) add(tube(.006, .006, .2, 6), iron, x + Math.sin(i * 1.571) * .076, 1.94, z + Math.cos(i * 1.571) * .076);
    const cap = add(new THREE.LatheGeometry([[.115, 0], [.105, .025], [.05, .075], [.03, .11], [.012, .12], [0, .15]].map(p => new THREE.Vector2(...p)), 24), iron, x, 2.04, z); cap.material = iron.clone(); cap.material.side = THREE.DoubleSide;
    const l = new THREE.PointLight('#ffab52', 0, 6, 1.7); l.position.set(x, 1.86, z); root.add(l); lights.push(l);
  }
  model('crate', .3, .03, 1.72, .62, .08); model('crate', .3, .03, 2.12, .58, -.1, '#dccfbf'); model('crate', .32, .24, 1.9, .52, .5); model('barrel', -.32, .03, 2.5, .52, .4);
  for (let i = 0; i < 5; i++) add(new THREE.TorusGeometry(.17 - (i > 3 ? .03 : 0), .017, 8, 40).rotateX(Math.PI / 2), hemp, .3 + (R() - .5) * .02, .045 + i * .03, 5.6);
  rope([[-.66, .2, 5.2], [-.8, .05, 5.25], [-1.05, -.12, 5.3], [-1.3, -.02, 5.6]], .012, hemp);
  // life ring on the last post
  const ring = new THREE.Group(); ring.position.set(.75, .22, 5.2); ring.rotation.y = Math.PI / 2; root.add(ring); add(new THREE.TorusGeometry(.15, .045, 14, 40), std('#f1ece0', { roughness: .5 }), 0, 0, 0, ring); for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(.15, .047, 14, 12, .5).rotateZ(i * 1.571 + .5), std('#c4341f', { roughness: .5 }), 0, 0, 0, ring);
  weld(root);
  let p = state.on ? 1 : 0;
  return {
    root, name: 'Jetty', hint: 'click for the lanterns', focus: { look: [8.6, 1.4, 7.6], dist: 12 },
    click: () => { state.on = !state.on; },
    tick: (dt, t) => { p += ((state.on ? 1 : 0) - p) * Math.min(1, dt * 7); bulb.emissiveIntensity = p * (.3 + env.night * 9); lights.forEach((l, i) => l.intensity = p * env.night * (2.6 + Math.sin(t * 7 + i * 2) * .12)); },
  };
}
