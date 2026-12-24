// The two islanders. One strolls the beach, stops to photograph the view and wades back through the surf; the other sits on the end of the jetty.
import * as THREE from 'three';
import { makePerson, fabric } from '../people/body.js';
import { Rig } from '../people/rig.js';
import { ground, smooth } from './land.js';
import { wave } from './sea.js';
import { JETTY } from './jetty.js';

const Y = new THREE.Vector3(0, 1, 0), v = (x, y, z) => new THREE.Vector3(x, y, z), slow = (t, a, b = 0) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 1.7 + b * 2.3) * .4;

function person(ctx, name, look) {
  const { tex, folk } = ctx, t = { skin: tex[name + '-skin'], hair: tex[name + '-hair'], brows: tex[name + '-brows'], skinBump: tex.skinBump, eyes: tex.eyes, lock: tex.lock, lockN: tex.lockN }, p = makePerson(folk[name], t, look), rig = new Rig(p), hold = new THREE.Group(); hold.add(p.root);
  const hit = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .62, 3, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .46; hold.add(hit); p.root.traverse(o => { if (o.isMesh) o.raycast = () => {}; }); // easy to click, cheap to test
  if (ctx.env.low) ctx.env.noMirror.push(p.hair);
  return { ...p, rig, hold, hit, near(cam) { const d = cam.position.distanceTo(hold.position), share = (d < 5 ? 1 : d < 14 ? .6 : .34) * (ctx.env.low ? .6 : 1); p.hair.geometry.setDrawRange(0, Math.floor(p.hairCount * share / 6) * 6); return d; } }; // fewer hairs from far away
}
// where to turn the head: towards the viewer when they are close and in front, otherwise wherever the mind wanders
function gaze(me, cam, yaw, height, idleX, idleY, dt, st) {
  const dx = cam.position.x - me.hold.position.x, dy = cam.position.y - me.hold.position.y - height, dz = cam.position.z - me.hold.position.z, flat = Math.hypot(dx, dz); let a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const see = flat < 5 && Math.abs(a) < 1.25 ? 1 : 0;
  st.see = (st.see ?? 0) + (see - (st.see ?? 0)) * Math.min(1, dt * 2.2); const k = st.see * .85; return [idleX * (1 - k) - Math.max(-.5, Math.min(.5, Math.atan2(dy, flat))) * k, idleY * (1 - k) + Math.max(-1.05, Math.min(1.05, a)) * k];
}
const waving = (rig, w, t, s = 'L') => { if (w > .01) rig.arm(s, { down: .72 - w * 1.75, elbow: .12 + w * 1.5, roll: -w * 1.35, twist: Math.sin(t * 8.5) * .1 * w }); return w; };

export function walker(ctx) {
  const { env, camera } = ctx, me = person(ctx, 'walker', { glasses: {}, watch: true, shorts: fabric('black'), wet: .3 }), { rig, hold, bones, rest } = me, st = {};
  // phone in the right hand
  const A = rig.axes.R, along = rest['finger3-1.R'].clone().sub(rest['wrist.R']).normalize(), flat = A.palm.clone().addScaledVector(along, -A.palm.dot(along)).normalize(), phone = new THREE.Group(), shape = (w, h, r) => { const s = new THREE.Shape(); s.absarc(w - r, h - r, r, 0, 1.571); s.absarc(-w + r, h - r, r, 1.571, 3.142); s.absarc(-w + r, -h + r, r, 3.142, 4.712); s.absarc(w - r, -h + r, r, 4.712, 6.283); return s; };
  const slab = (w, h, r, d, m, z) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(w, h, r), { depth: d, bevelEnabled: true, bevelSize: .0004, bevelThickness: .0004, bevelSegments: 2, curveSegments: 8 }), m); o.position.z = z; o.castShadow = true; phone.add(o); return o; };
  slab(.0185, .0375, .0052, .0036, new THREE.MeshStandardMaterial({ color: '#f0441f', roughness: .62 }), 0); slab(.0172, .0362, .0045, .0002, new THREE.MeshPhysicalMaterial({ color: '#040506', roughness: .04, clearcoat: 1 }), .0040); const cams = slab(.0082, .0082, .0028, .0008, new THREE.MeshPhysicalMaterial({ color: '#16171a', roughness: .15, clearcoat: 1 }), -.0012); cams.position.x = .0085; cams.position.y = .026;
  for (const [x, y] of [[-.0036, .0036], [.0036, -.0036]]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.0031, .0031, .001, 20).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0a0c14', roughness: .02, clearcoat: 1 })); o.position.set(x, y, -.0008); cams.add(o); }
  const wide = new THREE.Vector3().crossVectors(along, flat).normalize(); phone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(wide, along, flat.clone())); phone.position.copy(rest['finger3-1.R']).addScaledVector(along, .008).addScaledVector(flat, .0085); me.on('wrist.R', phone);

  const loop = new THREE.CatmullRomCurve3([[2.1, 6.75], [3.1, 6.15], [4.3, 5.95], [5.4, 6.2], [6.2, 6.95], [6.05, 7.95], [5.1, 8.4], [3.95, 8.2], [2.75, 7.75]].map(([x, z]) => v(x, 0, z)), true, 'catmullrom', .5); loop.arcLengthDivisions = 400; const LEN = loop.getLength(), PACE = .43, STRIDE = .62, DUTY = .62, STOP = 6.5, P = v(), T = v(), N = v();
  const where = s => { const k = ((s / LEN) % 1 + 1) % 1; loop.getPointAt(k, P); loop.getTangentAt(k, T).normalize(); N.set(T.z, 0, -T.x); return P; }, feet = { L: { o: 0, k: 1 }, R: { o: .5, k: -1 } }, F = v(), G = v();
  let S0 = LEN * .9, best = 9; for (let i = 0; i < 60; i++) { const p = where(LEN * i / 60), k = Math.max(...[0, 1, 2, 3].map(j => Math.abs(ground(p.x + Math.cos(j * 1.571) * .09, p.z + Math.sin(j * 1.571) * .09) - ground(p.x, p.z)))) + (ground(p.x, p.z) < .22 ? .1 : 0); if (k < best) { best = k; S0 = LEN * i / 60; } } // the most level dry spot is where he stops
  let clock = 8, s = null, speed = 0, wv = 0, hello = 0, turn = 0, yaw = null; const focus = { look: [4, 1, 7], dist: 3.1, low: true };
  return {
    root: hold, name: 'Beach walker', hint: 'click to say hello', focus, follow: hold, height: .62,
    arrive: k => { hold.visible = k > 0; }, click: () => { hello = 3.6; }, stopAt: () => S0 / PACE, reset: c => { clock = c ?? 8; s = null; hello = wv = 0; },
    tick: (dt, t) => {
      hello = Math.max(0, hello - dt); wv += ((hello > .5 ? 1 : 0) - wv) * Math.min(1, dt * 5); clock += dt * (1 - Math.min(1, wv * 1.4));
      const lap = LEN / PACE + STOP, u = clock % lap, whole = Math.floor(clock / lap) * LEN, aim = whole + (u < S0 / PACE ? u * PACE : u < S0 / PACE + STOP ? S0 : (u - STOP) * PACE), was = s ?? aim; s = s === null ? aim : s + (aim - s) * (1 - Math.exp(-dt * 5)); if (dt > 0) speed += ((s - was) / dt - speed) * Math.min(1, dt * 9);
      const go = smooth(.04, .24, speed), still = 1 - go, photo = smooth(S0 / PACE + .5, S0 / PACE + 1.5, u) * smooth(S0 / PACE + STOP - .4, S0 / PACE + STOP - 1.4, u) * (1 - wv);
      where(s); const x = P.x, z = P.z; let want = Math.atan2(T.x, T.z); turn += (photo * 1.15 - turn) * Math.min(1, dt * 1.8); want += turn; if (wv > .02) { let c = Math.atan2(camera.position.x - x, camera.position.z - z) - want; c = Math.atan2(Math.sin(c), Math.cos(c)); want += c * smooth(0, 1, wv) * .8; }
      if (yaw === null) yaw = want; let dy = want - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * Math.min(1, dt * 6);
      const phase = s / STRIDE, spin = phase * 2 * Math.PI, base = Math.min(ground(x, z), ground(x + T.x * .12, z + T.z * .12), ground(x - T.x * .12, z - T.z * .12)) * .45 + ground(x, z) * .55;
      hold.position.set(x, base, z); hold.rotation.y = yaw; rig.rest(); const R = bones.root, breathe = Math.sin(t * 1.35);
      R.position.y += -.008 * go - .003 + go * Math.cos(spin * 2) * -.006 + still * breathe * .0008; R.position.x += Math.cos(spin - 1.9) * .009 * go + still * .008 * slow(t, .5); R.quaternion.setFromAxisAngle(Y, -Math.cos(spin) * .085 * go).multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), Math.cos(spin - 1.9) * .045 * go + still * .02 * slow(t, .5)));
      rig.spine(.035 * go + .012 * breathe - .02 * photo, Math.cos(spin) * .16 * go, -Math.cos(spin - 1.9) * .05 * go - still * .02 * slow(t, .5));
      hold.updateMatrixWorld(true);
      for (const f of 'LR') { const { o, k } = feet[f], L = rig.axes[f].leg, ph = phase + o, n = Math.floor(ph), p = ph - n, at = i => { where((i - o) * STRIDE + STRIDE * DUTY * .5); return v(P.x + N.x * .040 * k, 0, P.z + N.z * .040 * k); }; let pitch, up = 0, fwd = 0, toe = 0; const roll = a => { up = L.toe * Math.sin(a); fwd = L.toe * (1 - Math.cos(a)); };
        if (p < DUTY) { F.copy(at(n)); const lift = smooth(.36, DUTY, p) * .82; pitch = .34 * (1 - smooth(0, .11, p)) - lift; roll(lift); toe = lift * .8; F.y = ground(F.x, F.z); }
        else { const e = (p - DUTY) / (1 - DUTY), g = e * e * (3 - 2 * e); F.copy(at(n)); F.y = ground(F.x, F.z); G.copy(at(n + 1)); G.y = ground(G.x, G.z); F.lerp(G, g); roll(.82 * (1 - smooth(0, .75, e))); fwd *= 1 - g; up += Math.sin(Math.PI * e) * .020; pitch = -.82 * (1 - smooth(0, .62, e)) + .34 * smooth(.5, 1, e); toe = .5 * (1 - smooth(0, .4, e)); }
        const tx = hold.position.clone(); G.copy(F); hold.worldToLocal(G); const stand = v(L.x * .92 * k * Math.sign(L.x) , 0, k > 0 ? .012 : -.020); F.copy(stand); hold.localToWorld(F); stand.y = ground(F.x, F.z) - hold.position.y; const foot = v(G.x, G.y + L.ankle + up, G.z + fwd - .012 - 0); foot.lerp(stand.setY(stand.y + L.ankle), still);
        rig.leg(f, foot, pitch * go, k * .10 * (.5 + still), toe * go); }
      const sw = Math.cos(spin + .25) * .30 * go; rig.arm('R', { down: .70 - photo * .12, swing: .05 + sw + photo * .95, elbow: .16 + Math.max(0, sw) * .7 + photo * 1.05, twist: -.55 + photo * .9, wrist: .08, roll: photo * -.25 }); rig.hand('R', [.42, .48, .52, .55], 0, .55);
      if (waving(rig, wv, t, 'L') <= .01) rig.arm('L', { down: .70, swing: .04 - sw, elbow: .16 + Math.max(0, -sw) * .7, twist: -.55 }); rig.hand('L', .30 * (1 - wv) + .04);
      const [hx, hy] = gaze(me, camera, yaw, .8, .04 + slow(t, .31) * .06 - photo * .02, slow(t, .23, 1) * .28 * (1 - photo), dt, st); rig.head(hx, hy - turn * .1, slow(t, .27, 3) * .03);
      focus.look[0] = x; focus.look[1] = base + .60; focus.look[2] = z; me.near(camera);
    },
  };
}

export function sitter(ctx) {
  const { env, camera } = ctx, me = person(ctx, 'sitter', { glasses: { w: .0108, h: .0082, r: .0036 }, shells: true, watch: true, shorts: fabric('cream'), wet: .35 }), { rig, hold, bones } = me, st = {}, yaw = JETTY.turn + .10; let wv = 0, hello = 0;
  hold.position.set(JETTY.x + Math.sin(JETTY.turn) * 6.80 + Math.cos(JETTY.turn) * -.05, .651, JETTY.z + Math.cos(JETTY.turn) * 6.80 - Math.sin(JETTY.turn) * -.05); hold.rotation.y = yaw; me.hit.scale.y = .7; me.hit.position.y = .24; const focus = { look: [hold.position.x, .95, hold.position.z], dist: 3, low: true };
  return {
    root: hold, name: 'On the jetty', hint: 'click to say hello', focus, height: .3, arrive: k => { hold.visible = k > 0; }, click: () => { hello = 3.6; }, reset: () => { hello = wv = 0; },
    tick: (dt, t) => {
      hello = Math.max(0, hello - dt); wv += ((hello > .5 ? 1 : 0) - wv) * Math.min(1, dt * 5); rig.rest(); const br = Math.sin(t * 1.2), R = bones.root, lean = -.30 + .02 * slow(t, .33);
      R.position.y = .062; R.position.z = -.035; R.quaternion.setFromAxisAngle(v(1, 0, 0), lean); rig.spine(.05 + .014 * br, .03 * slow(t, .21), .015 * slow(t, .27)); const a = slow(t, 1.15) * .034, b = slow(t, 1.02, 2) * .034;
      rig.leg('L', v(.072, -.205 + Math.abs(a) * .15, .205 + a), -.22 + a * 3, .12); rig.leg('R', v(-.066, -.212 + Math.abs(b) * .15, .195 + b), -.28 + b * 3, -.10);
      rig.arm('R', { down: .80, swing: -.34, out: .02, elbow: .04, wrist: -1.05 }); rig.hand('R', .06, 0, .05); if (waving(rig, wv, t, 'L') <= .01) rig.arm('L', { down: .80, swing: -.34, out: .02, elbow: .04, wrist: -1.05 }); rig.hand('L', .06, 0, .05);
      const [hx, hy] = gaze(me, camera, yaw, .3, .20 + slow(t, .19) * .08, .15 + slow(t, .17, 4) * .40, dt, st); rig.head(hx + .16, hy, slow(t, .25) * .04); me.near(camera);
    },
  };
}
