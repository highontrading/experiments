// Gulls and weather.
import * as THREE from 'three';
import { rng, TOWER } from './land.js';

// a smooth skin through rows of points, coloured by row
const skin = (rows, tint) => { const p = [], c = [], ix = [], n = rows[0].length, k = new THREE.Color(); rows.forEach((r, i) => r.forEach((q, j) => { p.push(...q); k.set(tint(i / (rows.length - 1), j / (n - 1))); c.push(k.r, k.g, k.b); })); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const o = i * n + j; ix.push(o, o + n, o + 1, o + 1, o + n, o + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };

export function gulls() {
  const root = new THREE.Group(), feather = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }), beak = new THREE.MeshStandardMaterial({ color: '#e0a02c', roughness: .5 });
  const mesh = (g, m, to) => { const o = new THREE.Mesh(g, m); o.castShadow = true; to.add(o); return o; };
  const ring = (z, r, y = 0) => Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * 6.283) * r, y + Math.sin(i / 12 * 6.283) * r * .9, z]);
  const bodyG = skin([[-.52, .012], [-.42, .035], [-.3, .07], [-.12, .11], [.05, .12], [.18, .1], [.25, .075], [.31, .068], [.37, .06], [.41, .035], [.425, .005]].map(([z, r]) => ring(z, r, z > .2 ? .03 : 0)), () => '#f6f5f1');
  const tailG = skin([0, 1].map(i => Array.from({ length: 7 }, (_, j) => [(j / 6 - .5) * (.08 + i * .24), .01, -.4 - i * (.2 - Math.abs(j / 6 - .5) * .08)])), () => '#f3f2ee');
  // wing planform: leading and trailing edge along the span
  const wing = (s, from, to, tip) => skin(Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = u * (to - from), a = from + x, lead = .13 + Math.sin(a * 3.2) * .07 - Math.max(0, a - .45) ** 1.5 * .42, chord = (.25 - a * .13) * (tip ? Math.sqrt(Math.max(.02, 1 - u ** 3)) : 1); return Array.from({ length: 6 }, (_, j) => { const v = j / 5; return [s * x, Math.sin(v * Math.PI) * .022 * (1 - a * .6), lead - chord * v]; }); }), (u, v) => tip && u > .72 ? '#22252b' : v > .84 ? '#f2f2ef' : '#9aa5b3');
  const birds = Array.from({ length: 7 }, (_, i) => {
    const b = new THREE.Group(); root.add(b); b.scale.setScalar(.72); mesh(bodyG, feather, b); mesh(tailG, feather, b); const bk = mesh(new THREE.ConeGeometry(.02, .11, 8).rotateX(Math.PI / 2), beak, b); bk.position.set(0, .022, .47);
    const wings = [-1, 1].map(s => { const w = new THREE.Group(), tip = new THREE.Group(); b.add(w); w.position.set(s * .05, .05, 0); tip.position.x = s * .42; w.add(tip); mesh(wing(s, 0, .42), feather, w); mesh(wing(s, .42, 1.02, true), feather, tip); return { w, tip, s }; });
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.8), new THREE.MeshBasicMaterial({ visible: false })); b.add(hit); // easier to click
    return { b, wings, a: i * .9, r: 4.5 + (i * 2.7) % 5.5, y: 7.6 + (i * 1.9) % 4.4, v: .32 + (i % 3) * .06 };
  });
  let scare = 0;
  return {
    root, name: 'Gulls', hint: 'click to scatter them', arrive: k => { root.visible = k > 0; root.position.y = (1 - Math.min(1, k)) * 14; },
    click: () => { scare = 1; },
    reset: () => { scare = 0; birds.forEach((g, i) => { g.a = i * .9; }); },
    tick: (dt, t) => { scare *= Math.exp(-dt * .35);
      for (const g of birds) { g.a += dt * g.v * (1 + scare * 2.4); const r = g.r + scare * 6 + Math.sin(t * .3 + g.y) * .8;
        g.b.position.set(TOWER[0] + Math.cos(g.a) * r, g.y + Math.sin(t * .5 + g.r) * .6 + scare * 2.5, TOWER[1] + Math.sin(g.a) * r);
        g.b.rotation.set(0, -g.a, .28 + scare * .3, 'YXZ');
        const lazy = Math.max(scare, Math.max(0, Math.sin(t * .7 + g.r * 3))), f = Math.sin(t * (8 + scare * 7) + g.y) * (.12 + .5 * lazy) + .12;
        for (const { w, tip, s } of g.wings) { w.rotation.z = s * f; tip.rotation.z = s * (f * .8 - .22); } } },
  };
}

export function weather({ THREE, env }) { // a passing shower
  const root = new THREE.Group(), R = rng(3), N = 2600, S = 34, v = [], drop = [];
  for (let i = 0; i < N; i++) { const x = (R() - .5) * S, y = R() * 22, z = (R() - .5) * S; v.push(x, y, z, x, y, z); drop.push(0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('end', new THREE.Float32BufferAttribute(drop, 1));
  const u = { t: { value: 0 }, k: { value: 0 }, c: { value: env.amb } };
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'attribute float end; uniform float t; varying float a; void main(){ vec3 p=position; float v=17.+fract(p.x*7.)*4.; p.y=mod(p.y-t*v,22.)+end*.5; p.x+=(p.y-11.)*.09; a=end; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: 'uniform float k; uniform vec3 c; varying float a; void main(){ gl_FragColor=vec4(c*1.7+.02,k*.34*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  rain.frustumCulled = false; rain.userData.ghost = true; root.add(rain); env.noMirror.push(rain);
  return { root, name: null, button: 'Rain', arrive: () => {}, click: () => { env.shower = 2.2; }, tick: (dt, t) => { u.t.value = t; u.k.value = env.rain; rain.visible = env.rain > .02; } };
}
