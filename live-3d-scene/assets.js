// Loads the scanned materials and models in assets/ (all from polyhaven.com, public domain, CC0).
import * as THREE from 'three';
const SURF = ['rock', 'turf', 'sand', 'plaster', 'stone', 'slate', 'wood', 'bark'], GEO = ['boulder-a', 'boulder-b', 'boulder-lo', 'fern', 'fern-b', 'crate', 'barrel'];
export async function loadAssets(progress) {
  const tex = {}, geo = {}, loader = new THREE.TextureLoader(); let done = 0;
  const jobs = [], step = p => { jobs.push(p.then(() => progress(++done / jobs.length))); };
  const T = (key, file, colour) => step(loader.loadAsync('assets/' + file).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace; tex[key] = t; }));
  for (const s of SURF) { T(s, s + '.jpg', 1); T(s + 'N', s + '-n.jpg'); if (!'rock turf sand'.includes(s)) T(s + 'R', s + '-r.jpg'); }
  for (const s of ['boulder-a', 'boulder-b', 'crate', 'barrel']) { T(s, s + '.jpg', 1); T(s + 'N', s + '-n.jpg'); }
  T('fern', 'fern.webp', 1); T('fir', 'fir.webp', 1); T('firN', 'fir-n.jpg');
  const raw = (b, A) => new A(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer);
  for (const g of GEO) step(fetch(`assets/${g}.json`).then(r => r.json()).then(j => {
    const o = new THREE.BufferGeometry(), p = raw(j.p, Int16Array), q = new Float32Array(p.length); for (let i = 0; i < p.length; i++) q[i] = p[i] / 32767 * j.scale;
    o.setAttribute('position', new THREE.BufferAttribute(q, 3)); o.setAttribute('normal', new THREE.BufferAttribute(raw(j.n, Int8Array), 3, true)); o.setAttribute('uv', new THREE.BufferAttribute(raw(j.uv, Float32Array), 2)); o.setIndex(new THREE.BufferAttribute(raw(j.i, Uint16Array), 1)); geo[g] = o; }));
  // the islanders
  const folk = {}; T('skinBump', 'people/skin-bump.jpg'); T('eyes', 'people/eyes.jpg', 1); T('lock', 'people/lock.webp', 1); T('lockN', 'people/lock-n.jpg');
  for (const n of ['walker', 'sitter']) { T(n + '-skin', `people/${n}-skin.jpg`, 1); T(n + '-hair', `people/${n}-hair.webp`, 1); T(n + '-brows', `people/${n}-brows.webp`, 1); step(fetch(`assets/people/${n}.json`).then(r => r.json()).then(j => { folk[n] = j; })); }
  await Promise.all(jobs);
  for (const k of ['boulder-a', 'boulder-aN', 'boulder-b', 'boulder-bN', 'crate', 'crateN', 'barrel', 'barrelN', 'fern']) tex[k].flipY = false;
  return { tex, geo, folk };
}
// A scanned surface as a material. `tile` is how many scene units one copy of the texture covers.
export function surface(tex, name, o = {}) {
  const { tint = '#ffffff', repeat, bump = 1, ...rest } = o, use = t => { if (!repeat) return t; const c = t.clone(); c.repeat.set(...repeat); return c; };
  return new THREE.MeshStandardMaterial({ map: use(tex[name]), normalMap: use(tex[name + 'N']), roughnessMap: tex[name + 'R'] ? use(tex[name + 'R']) : null, normalScale: new THREE.Vector2(bump, bump), color: tint, ...rest });
}
