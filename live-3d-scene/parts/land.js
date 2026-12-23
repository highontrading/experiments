// The shape of the island. Any part can ask ground(x, z) how high the land is there.
const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v);
}
export const TOWER = [-3.4, -2.2], HOUSE = [2.3, -1.6], BEACH = 0.72; // BEACH: compass angle of the sandy side
export const shore = a => 9.2 + Math.sin(a * 2 + 1) * .7 + Math.sin(a * 3) * .6 + Math.sin(a * 7 + 2) * .22;
export function ground(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), e = 1 - r / shore(a);
  const sand = smooth(.35, .92, Math.cos(a - BEACH));
  let h = mix(-3, 0, smooth(mix(-.5, -.85, sand), 0, e)) + smooth(-.02, mix(.17, .62, sand), e) * 2.3;
  const rough = noise(x * .9 + 5, z * .9) * .5 + noise(x * 2.3, z * 2.3 + 9) * .22 - .3;
  const face = smooth(-.12, .03, e) * smooth(.34, .12, e) * (1 - sand * .9); // the cliff band gets ribs and ledges
  h += rough * mix(1.9, .3, smooth(.1, .4, e)) * (1 - sand * .8);
  h += face * ((Math.abs(noise(a * 9 + 3, r * .6) - .5) - .22) * 1.5 + (noise(x * 3.1, z * 3.1) - .5) * .75 + (noise(x * 6.7, z * 6.7) - .5) * .34);
  h += (noise(x * 5, z * 5) - .5) * .05 * smooth(.3, 1, h);
  const k = Math.hypot(x - TOWER[0], z - TOWER[1]);
  h += 2 * smooth(6, 1.3, k);
  h = mix(h, 4.25, smooth(2.5, 1.7, k));
  h = mix(h, 2.45, smooth(3, 1.9, Math.hypot(x - HOUSE[0], z - HOUSE[1])));
  return h;
}
// Small modelling kit shared by the built things.
export function kit(THREE, root) {
  const mat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .85, flatShading: true, ...o });
  const add = (geo, m, x = 0, y = 0, z = 0, to = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  return { mat, add, box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n) };
}
// The path from the lighthouse door, past the cottage, down to the jetty.
export const PATH = [[-3.1, -.3], [-2, 1], [-.2, 1.5], [1.6, 1.4], [3, 2.1], [4.4, 3.5], [5.9, 5]];
export const nearPath = (x, z) => Math.min(...PATH.slice(1).map(([bx, bz], i) => {
  const [ax, az] = PATH[i], k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
  return Math.hypot(x - mix(ax, bx, k), z - mix(az, bz, k));
}));
