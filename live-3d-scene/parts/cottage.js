import * as THREE from 'three';
import { ground, HOUSE, rng } from './land.js';
import { workshop, lay, weather, weld } from './kit.js';

export default function (ctx, state) {
  const { env, tex, geo } = ctx; state.on ??= true;
  const root = new THREE.Group(), R = rng(14), { add, std, painted, surf, iron, brass, board, block, tube, model } = workshop(ctx, root);
  root.position.set(HOUSE[0], ground(...HOUSE) - .05, HOUSE[1]); root.rotation.y = .42;
  // whitewash over rubble stone, with bare stone at the corners
  const lime = surf('plaster', { tint: '#fffaf0', roughness: .9, roughnessMap: null, repeat: [1, 1] }); lime.normalMap = tex.stoneN; lime.normalScale.set(.95, .95); weather(lime);
  const stone = surf('stone', { tint: '#d9d2c6' }), trim = painted('#e6e2d6'), wood = surf('wood', { tint: '#a98a6c' }), blue = painted('#4d7484'), redW = painted('#a32a1e');
  add(block(3.24, .5, 2.24, 1.5, .03), stone, 0, 0);
  add(lay(new THREE.BoxGeometry(3, 1.45, 2), 1.7), lime, 0, .95);
  const gable = new THREE.Shape([[-1, 0], [1, 0], [0, 1.02]].map(p => new THREE.Vector2(...p)));
  add(lay(new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false }).translate(0, 0, -1.5).rotateY(Math.PI / 2), 1.7), lime, 0, 1.67);
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 7; i++) { const long = i % 2; add(block(long ? .34 : .2, .19, long ? .2 : .34, 1.3, .025), stone, x * (1.5 - (long ? .15 : .08)), .36 + i * .205, z * (1 - (long ? .08 : .15))); }
  // roof: thick slate slopes that overhang, ridge, bargeboards, gutters
  const slate = surf('slate', { tint: '#c9ced6', bump: 1.6 }), A = Math.atan2(1.02, 1), run = Math.hypot(1.02, 1) + .22;
  for (const s of [-1, 1]) {
    const sl = new THREE.Group(); sl.position.set(0, 2.74, 0); sl.rotation.x = s > 0 ? A : -A; root.add(sl);
    add(lay(new THREE.BoxGeometry(3.36, .07, run), 1.55, 'z'), slate, 0, .02, s * run / 2, sl);
    for (let i = 0; i < 13; i++) add(lay(new THREE.BoxGeometry(3.38, .014, .13), 1.55, 'z', i * .31, i * .17), slate, 0, .058, s * (.1 + i * (run - .1) / 12.6), sl).rotation.x = s * -.055; // each course lifts a little
    for (const x of [-1.69, 1.69]) add(block(.05, .15, run), trim, x, -.03, s * run / 2, sl);
    const ey = 2.74 - Math.sin(A) * run - .02, ez = s * (Math.cos(A) * run + .03); const gut = add(new THREE.CylinderGeometry(.05, .05, 3.42, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 + Math.PI), iron, 0, ey, ez); gut.material = iron.clone(); gut.material.side = THREE.DoubleSide;
    add(tube(.026, .026, ey - .2, 10), iron, 1.56, ey / 2 + .1, s * 1.05);
  }
  for (let i = 0; i < 9; i++) add(lay(new THREE.CylinderGeometry(.085, .085, .4, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), 1.2), stone, -1.55 + i * .388, 2.765, 0);
  // chimney
  add(block(.5, 1.25, .5, 1.2, .03), stone, .95, 2.85, -.3); add(block(.6, .1, .6, 1.2, .02), stone, .95, 3.48, -.3); add(block(.54, .06, .54), stone, .95, 3.55, -.3);
  const pot = std('#a2583a', { roughness: .85 }); for (const z of [-.42, -.18]) { add(tube(.075, .095, .26, 20), pot, .95, 3.7, z); add(new THREE.TorusGeometry(.082, .016, 8, 20).rotateX(Math.PI / 2), pot, .95, 3.82, z); }
  // door
  add(block(.86, .1, .5, 1.3, .03), stone, -.1, .2, 1.24); add(block(.74, 1.3, .12), trim, -.1, .88, .99); add(block(.56, 1.16, .06), std('#1b1512'), -.1, .84, 1.035);
  for (let i = 0; i < 4; i++) add(board(.134, 1.12, .045), redW, -.1 - .204 + i * .136, .83, 1.062); for (const y of [.48, 1.14]) add(block(.42, .035, .015), iron, -.16, y, 1.093); add(new THREE.SphereGeometry(.026, 16, 12), brass, .11, .82, 1.11); add(block(.86, .08, .2), stone, -.1, 1.57, 1.03);
  // windows: warm rooms behind reflecting glass
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), gr = c.createRadialGradient(70, 52, 6, 64, 64, 92); gr.addColorStop(0, '#fff1c9'); gr.addColorStop(.35, '#ffc470'); gr.addColorStop(1, '#7a3d12'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  for (const [x, w] of [[0, 30], [98, 30]]) for (let i = 0; i < w; i += 3) { c.fillStyle = `rgba(${120 + (i % 9) * 9},${50 + (i % 9) * 5},30,.72)`; c.fillRect(x + i, 0, 3, 128); } c.fillStyle = 'rgba(60,28,10,.75)'; c.fillRect(52, 92, 26, 36); c.beginPath(); c.arc(65, 84, 12, 0, 7); c.fill();
  const room = new THREE.CanvasTexture(cv); room.colorSpace = THREE.SRGBColorSpace;
  const pane = new THREE.MeshPhysicalMaterial({ color: '#0b0f12', emissive: '#ffffff', emissiveMap: room, roughness: .05, clearcoat: 1, clearcoatRoughness: .02 }), leafM = new THREE.MeshStandardMaterial({ map: tex.fern, alphaTest: .4, side: THREE.DoubleSide, color: new THREE.Color(1.6, 1.8, 1.2) });
  const petals = ['#e0567a', '#f2c230', '#f6f1ff', '#d8402c'].map(k => std(k, { roughness: .7 })), bloom = new THREE.IcosahedronGeometry(.032, 1);
  const win = (x, z, ry, box) => { const w = new THREE.Group(); w.position.set(x, 1.08, z); w.rotation.y = ry; root.add(w);
    add(block(.74, .78, .1), trim, 0, 0, -.01, w); add(block(.6, .64, .1), std('#14100d'), 0, 0, .004, w); add(new THREE.PlaneGeometry(.57, .61), pane, 0, 0, .056, w);
    for (const u of [-.095, .095]) add(block(.018, .61, .024), trim, u, 0, .062, w); for (const u of [-.155, .155]) add(block(.57, .016, .022), trim, 0, u, .062, w); add(block(.57, .034, .036), trim, 0, 0, .066, w); add(block(.84, .06, .2), stone, 0, -.42, .05, w); add(block(.84, .1, .12), stone, 0, .44, .01, w);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(board(.092, .74, .032), blue, s * (.44 + i * .097), 0, .035, w);
    if (!box) return; for (const [bw, bh, bd, bz, by] of [[.7, .14, .025, .235, -.33], [.7, .025, .19, .15, -.39], [.025, .14, .19, .15, -.33]]) add(board(bw, bh, bd), wood, bw < .1 ? -.34 : 0, by, bz, w); add(board(.025, .14, .19), wood, .34, -.33, .15, w);
    for (let i = 0; i < 6; i++) { const f = add(geo.fern, leafM, -.28 + i * .112, -.29, .15, w); f.scale.setScalar(.34 + R() * .1); f.rotation.y = R() * 6; f.castShadow = false; }
    for (let i = 0; i < 26; i++) { const f = add(bloom, petals[i % 4], (R() - .5) * .66, -.24 + R() * .12, .09 + R() * .18, w); f.scale.setScalar(.6 + R() * .7); f.castShadow = false; } };
  win(-.98, 1, 0, true); win(.86, 1, 0, true); win(1.5, 0, Math.PI / 2); win(-1.5, 0, -Math.PI / 2); win(0, -1, Math.PI);
  // lamp by the door, bench, barrel, logs
  const bulb = std('#ffe9bd', { emissive: '#ffb050' }); add(block(.03, .03, .16), iron, .42, 1.5, 1.08); add(tube(.05, .035, .12, 12), bulb, .42, 1.41, 1.15).castShadow = false; add(new THREE.ConeGeometry(.08, .06, 16), iron, .42, 1.5, 1.15);
  const lamp = new THREE.PointLight('#ffab52', 0, 7, 1.7); lamp.position.set(.42, 1.38, 1.4); root.add(lamp); const spill = new THREE.PointLight('#ffa850', 0, 5, 1.8); spill.position.set(-.98, 1, 1.55); root.add(spill);
  for (const z of [-.1, 0, .1]) add(board(1, .035, .092), wood, 1.02, .46, 1.45 + z); for (const z of [0, .11]) add(board(1, .08, .025), wood, 1.02, .64 + z, 1.3); for (const x of [.6, 1.44]) { add(board(.05, .28, .28), wood, x, .31, 1.45); add(board(.05, .62, .04), wood, x, .5, 1.29); }
  model('barrel', -1.72, .18, .72, .72, 1);
  const barkM = surf('bark', { repeat: [2, 1], tint: '#cfc0b2' }), end = std('#c79a63', { roughness: .9 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const a = .075 + R() * .018, o = add(new THREE.CylinderGeometry(a, a, .5 + R() * .05, 12), [barkM, end, end], 1.86, .26 + r * .145, -.62 + r * .082 + i * .165); o.rotation.set(0, (R() - .5) * .12, Math.PI / 2); }

  weld(root);

  // chimney smoke: soft drifting puffs
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const q = sc.getContext('2d'); for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = R() ** .7 * 34, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, s = 10 + R() * 18, g = q.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
  const smoke = new THREE.CanvasTexture(sc), puffs = Array.from({ length: 26 }, (_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: smoke, transparent: true, depthWrite: false, rotation: R() * 6 })); o.userData = { k: i / 26, ghost: true, r: R() }; o.raycast = () => {}; root.add(o); return o; }), tone = new THREE.Color();
  let p = state.on ? 1 : 0;
  return {
    root, name: 'Cottage', hint: 'click for the lights', focus: { look: [HOUSE[0], 3.6, HOUSE[1]], dist: 11 },
    click: () => { state.on = !state.on; },
    seed: () => { p = 1; puffs.forEach((o, i) => { o.userData.k = i / puffs.length; o.material.rotation = o.userData.r * 6; }); },
    tick: (dt, t) => {
      p += ((state.on ? 1 : 0) - p) * Math.min(1, dt * 7);
      pane.emissiveIntensity = p * (.05 + env.night * 1.25); bulb.emissiveIntensity = p * (.2 + env.night * 6); lamp.intensity = p * env.night * 2.6; spill.intensity = p * env.night * 1.6;
      tone.setRGB(env.amb.r + env.light.r * .16, env.amb.g + env.light.g * .16, env.amb.b + env.light.b * .16).multiplyScalar(1 - env.rain * .72);
      for (const o of puffs) {
        const k = o.userData.k = (o.userData.k + dt * .075) % 1, r = o.userData.r;
        o.position.set(.95 + k ** 1.6 * 3.2 + Math.sin(t * .7 + r * 20 + k * 5) * .16 * k, 3.86 + k ** .8 * 2.5, -.3 + (r - .5) * .1 + k * .5 + Math.cos(t * .5 + r * 30) * .2 * k);
        o.scale.setScalar(.24 + k * 1.7); o.material.rotation += dt * (r - .5) * .5; o.material.color.copy(tone); o.material.opacity = .55 * p * Math.min(1, k * 9) * (1 - k) ** 1.5;
      }
    },
  };
}
