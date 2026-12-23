// Two small repeating textures, computed once: wind ripples, and the lacy pattern foam and light make.
import { rng } from './land.js';
let made;
export function waterTextures(THREE, aniso = 8) {
  if (made) return made;
  const N = 256, R = rng(5), tau = Math.PI * 2;
  const wrap = (data, linear) => { const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t; };
  // ripples: many sine waves with whole-number frequencies (so it tiles), mostly running with the wind
  const h = new Float32Array(N * N), gx = new Float32Array(N * N), gy = new Float32Array(N * N);
  for (let w = 0; w < 70; w++) {
    const k = 2 + 20 * R() ** 1.7, a = .5 + (R() + R() + R() - 1.5) * 1.5, kx = Math.round(k * Math.cos(a)), ky = Math.round(k * Math.sin(a)), kk = Math.hypot(kx, ky); if (!kk) continue;
    const amp = kk ** -1.35, ph = R() * tau, cx = [], sx = [];
    for (let i = 0; i < N; i++) { cx.push(Math.cos(kx * i / N * tau)); sx.push(Math.sin(kx * i / N * tau)); }
    for (let j = 0; j < N; j++) { const c = Math.cos(ky * j / N * tau + ph), s = Math.sin(ky * j / N * tau + ph);
      for (let i = 0; i < N; i++) { const o = j * N + i, S = sx[i] * c + cx[i] * s, C = cx[i] * c - sx[i] * s; h[o] += S * amp; gx[o] += C * amp * kx; gy[o] += C * amp * ky; } }
  }
  const rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length), rg = Math.max(rms(gx), rms(gy)) * 3.2, rh = rms(h) * 3, d = new Uint8Array(N * N * 4), byte = v => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
  for (let o = 0; o < N * N; o++) d.set([byte(gx[o] / rg), byte(gy[o] / rg), byte(h[o] / rh), 255], o * 4);
  // lace: bright along the edges between scattered cells, at two sizes
  const cells = n => { const p = Array.from({ length: n * n }, () => [R(), R()]); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9;
    for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = p[((j + v + n) % n) * n + (i + u + n) % n], e = Math.hypot(i + u + q[0] - x, j + v + q[1] - y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return b - a; }; };
  const big = cells(9), small = cells(26), f = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i, wx = h[o] / rh * .035, x = (i / N + wx + 1) % 1, y = (j / N - wx + 1) % 1, a = 1 - Math.min(1, big(x, y) * 1.9), b = 1 - Math.min(1, small(x, y) * 1.7); f.set([a * 255, b * 255, 0, 255], o * 4); }
  return made = { ripple: wrap(d), lace: wrap(f) };
}
