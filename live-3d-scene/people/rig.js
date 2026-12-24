// Moves an islander. Every bone rests unrotated, so a turn is always "about this direction in the body's own space".
import * as THREE from 'three';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Matrix4();
export class Rig {
  constructor(p) {
    this.p = p; this.B = p.bones; const h = p.rest, dir = (u, v) => h[v].clone().sub(h[u]).normalize(); this.axes = {}; this.home = p.bones.root.position.clone();
    for (const s of 'LR') { const up = dir('upperarm01.' + s, 'lowerarm01.' + s), fore = dir('lowerarm01.' + s, 'wrist.' + s), across = h['finger2-1.' + s].clone().sub(h['finger5-1.' + s]).normalize(), palm = new THREE.Vector3().crossVectors(across, dir('wrist.' + s, 'finger3-1.' + s)).normalize(); if (palm.y > 0) palm.negate();
      this.axes[s] = { up, fore, elbow: new THREE.Vector3().crossVectors(up, fore).normalize(), bent: up.angleTo(fore), palm, curl: new THREE.Vector3().crossVectors(dir('finger3-1.' + s, 'finger3-2.' + s), palm).normalize(), thumb: new THREE.Vector3().crossVectors(dir('finger1-1.' + s, 'finger1-2.' + s), palm.clone().add(across.clone().multiplyScalar(.6)).normalize()).normalize() };
      const hip = h['upperleg01.' + s], knee = h['lowerleg01.' + s], foot = h['foot.' + s]; this.axes[s].leg = { hip, thigh: hip.distanceTo(knee), shin: knee.distanceTo(foot), td: knee.clone().sub(hip).normalize(), sd: foot.clone().sub(knee).normalize(), ankle: foot.y, toe: h['toe3-1.' + s].z - foot.z, x: foot.x }; }
  }
  rest() { for (const o of this.p.list) o.quaternion.identity(); this.B.root.position.copy(this.home); }
  turn(bone, axis, angle) { this.B[bone].quaternion.multiply(q.setFromAxisAngle(axis, angle)); return this; }
  spine(x, y, z) { for (const [n, k] of [['spine05', .15], ['spine04', .2], ['spine03', .25], ['spine02', .2], ['spine01', .2]]) this.turn(n, X, x * k).turn(n, Y, y * k).turn(n, Z, z * k); }
  head(x, y, z = 0) { for (const [n, k] of [['neck01', .2], ['neck02', .2], ['neck03', .2], ['head', .4]]) this.turn(n, Y, y * k).turn(n, X, x * k).turn(n, Z, z * k); }
  // arm: elbow is the bend itself (0 = straight); down = how far it drops from the rest pose, swing forward/back, out to the side, elbow bend, forearm twist
  arm(s, { down = .72, swing = 0, out = 0, elbow = .25, twist = 0, wrist = 0, roll = 0 }) { const k = s === 'L' ? 1 : -1, A = this.axes[s];
    this.turn('clavicle.' + s, Z, -k * down * .10).turn('shoulder01.' + s, Z, -k * down * .10); const u = this.B['upperarm01.' + s]; u.quaternion.setFromAxisAngle(X, -swing).multiply(q.setFromAxisAngle(Z, -k * (down * .8 - out))).multiply(q.setFromAxisAngle(A.up, k * roll));
    this.turn('lowerarm01.' + s, A.elbow, elbow - A.bent + .1).turn('lowerarm02.' + s, A.fore, k * twist).turn('wrist.' + s, A.curl, wrist); }
  hand(s, curl, spread = 0, thumb = .25) { const A = this.axes[s]; for (let f = 2; f < 6; f++) for (let j = 1; j < 4; j++) this.turn(`finger${f}-${j}.${s}`, A.curl, (Array.isArray(curl) ? curl[f - 2] : curl * (.85 + f * .05)) * (j === 1 ? .8 : j === 2 ? 1.1 : .7)); for (let j = 1; j < 4; j++) this.turn(`finger1-${j}.${s}`, A.thumb, thumb * (j === 1 ? .5 : .8)); }
  // reach: bend hip and knee so the ankle lands on a point given in the person's own space; pitch lifts (+) or drops (-) the toes
  leg(s, target, pitch, yaw = 0, toe = 0) { const L = this.axes[s].leg, pel = this.B.root, hip = a.copy(L.hip).sub(this.home).applyQuaternion(pel.quaternion).add(pel.position), d = b.copy(target).sub(hip), len = Math.min(d.length(), (L.thigh + L.shin) * .9985); d.normalize();
    const cosH = (L.thigh ** 2 + len ** 2 - L.shin ** 2) / (2 * L.thigh * len), bend = Math.acos(Math.min(1, Math.max(-1, cosH))), side = c.set(Math.cos(yaw), 0, -Math.sin(yaw)), fwd = new THREE.Vector3().crossVectors(side, d).normalize(); side.crossVectors(d, fwd).normalize();
    const thigh = d.clone().applyAxisAngle(side, -bend), knee = hip.clone().addScaledVector(thigh, L.thigh), shin = hip.clone().addScaledVector(d, len).sub(knee).normalize(), frame = (dir, rest) => { const x = side.clone(), f = new THREE.Vector3().crossVectors(x, dir).normalize(), rx = X.clone().addScaledVector(rest, -rest.x).normalize(), rf = new THREE.Vector3().crossVectors(rx, rest); return new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(x, dir, f)).multiply(new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(rx, rest, rf)).invert()); };
    const Qt = frame(thigh, L.td), Qs = frame(shin, L.sd), up = pel.quaternion.clone().multiply(this.B['pelvis.' + s].quaternion), Qf = new THREE.Quaternion().setFromAxisAngle(Y, yaw).multiply(q.setFromAxisAngle(X, -pitch));
    this.B['upperleg01.' + s].quaternion.copy(up.invert().multiply(Qt)); this.B['upperleg02.' + s].quaternion.identity(); this.B['lowerleg01.' + s].quaternion.copy(Qt.invert().multiply(Qs)); this.B['lowerleg02.' + s].quaternion.identity(); this.B['foot.' + s].quaternion.copy(Qs.invert().multiply(Qf)); this.B['toe3-1.' + s].quaternion.setFromAxisAngle(X, -toe); }
}
