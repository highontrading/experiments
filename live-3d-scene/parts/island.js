import { ground, noise, smooth, rng } from './land.js';

export default function ({ THREE }) {
  const N = 104, S = 26, R = rng(4), v = [], c = [], P = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const edge = i && j && i < N && j < N ? .11 : 0;
    const x = (i / N - .5) * S + (R() - .5) * edge, z = (j / N - .5) * S + (R() - .5) * edge;
    P.push(new THREE.Vector3(x, ground(x, z), z));
  }
  const grass = [new THREE.Color('#6f9a45'), new THREE.Color('#88ab4e')], rock = [new THREE.Color('#6d6470'), new THREE.Color('#978a8c')], sand = new THREE.Color('#e8cf9d'), wet = new THREE.Color('#3f4152');
  const n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), col = new THREE.Color();
  const tri = (p, q, r) => {
    if (Math.max(p.y, q.y, r.y) < -2.6) return;
    n.crossVectors(a.subVectors(q, p), b.subVectors(r, p)).normalize();
    const y = (p.y + q.y + r.y) / 3, x = p.x, z = p.z, k = noise(x * 1.3, z * 1.3);
    if (n.y > .8 && y > 1.15) col.lerpColors(...grass, k);
    else if (n.y > .84) col.copy(sand).lerp(grass[1], smooth(.95, 1.3, y));
    else col.lerpColors(...rock, k);
    if (y < .3) col.lerp(wet, smooth(.3, -.2, y) * .7);
    col.multiplyScalar(.94 + R() * .12);
    for (const m of [p, q, r]) { v.push(m.x, m.y, m.z); c.push(col.r, col.g, col.b); }
  };
  const W = N + 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = j * W + i;
    if ((i + j) % 2) { tri(P[o], P[o + W], P[o + 1]); tri(P[o + 1], P[o + W], P[o + W + 1]); }
    else { tri(P[o], P[o + W], P[o + W + 1]); tri(P[o], P[o + W + 1], P[o + 1]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const root = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  root.castShadow = root.receiveShadow = true;
  return { root, name: 'Island', arrive: k => { root.position.y = (k - 1) * 8; } };
}
