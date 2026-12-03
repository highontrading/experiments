// Timeline for "The Lottery That Was Rigged With Paint", timed to raw/voice_tight.wav (77.63 s, 30 fps).
// Word start frames come from work/words.json (faster-whisper). Every clause gets a story action + a camera move.
// All positions below are SET-LOCAL; the set's X offset (SETX) is added for cameras, actors and FX.
import { M as E, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
import { SETX } from './world.js';

export const FPS = 30, TOTAL = 2334;

// ---------- lights ----------
export const LIGHTS = {
  studio: { az: 70, el: 55, sky: '#dfe6ff', ground: '#7a6a5a', hemi: 1.25, sun: '#fff4e0', sunI: 1.6, fog: '#20283f', fogNear: 30, fogFar: 120, skyTop: '#1a2244', skyHor: '#33406a', sat: 1.1, vig: 0.2, shadowExt: 12 },
  city: { az: 250, el: 14, sky: '#ffd2a8', ground: '#4a4a6a', hemi: 1.05, sun: '#ffb27a', sunI: 1.5, fog: '#c88a8a', fogNear: 40, fogFar: 160, skyTop: '#3a3f7a', skyHor: '#ff9f7a', sat: 1.12, vig: 0.22, shadowExt: 30 },
  workshop: { az: 30, el: 70, sky: '#c8e0b0', ground: '#4a3a2a', hemi: 0.95, sun: '#e8ffd0', sunI: 1.5, fog: '#1a1f18', fogNear: 10, fogFar: 40, skyTop: '#10140f', skyHor: '#1a2018', sat: 1.08, vig: 0.28, shadowExt: 6 },
  popcorn: { az: 120, el: 50, sky: '#cfe8ff', ground: '#b8a070', hemi: 1.3, sun: '#fff6e0', sunI: 1.6, fog: '#bfe0ff', fogNear: 40, fogFar: 160, skyTop: '#3a8ad8', skyHor: '#bfe6ff', sat: 1.12, vig: 0.15, shadowExt: 10 },
  road: { az: 140, el: 40, sky: '#cfe8ff', ground: '#6a8a4a', hemi: 1.25, sun: '#fff1d0', sunI: 1.6, fog: '#cfe6ff', fogNear: 60, fogFar: 260, skyTop: '#3f86d6', skyHor: '#d6eeff', sat: 1.12, vig: 0.15, shadowExt: 16 },
  store: { az: 60, el: 65, sky: '#fff6e0', ground: '#8a7a5a', hemi: 1.3, sun: '#fff8ea', sunI: 1.35, fog: '#3a3020', fogNear: 14, fogFar: 50, skyTop: '#2a2418', skyHor: '#3a3020', sat: 1.1, vig: 0.2, shadowExt: 6 },
  bookie: { az: 20, el: 72, sky: '#d8e8c0', ground: '#3a2a20', hemi: 0.85, sun: '#f0ffd0', sunI: 1.55, fog: '#1d1a16', fogNear: 10, fogFar: 40, skyTop: '#141210', skyHor: '#1d1a16', sat: 1.05, vig: 0.3, shadowExt: 6 },
  bar: { az: 40, el: 60, sky: '#ffd8b0', ground: '#4a2a22', hemi: 1.0, sun: '#ffe0b8', sunI: 1.45, fog: '#24161a', fogNear: 12, fogFar: 45, skyTop: '#1a1014', skyHor: '#24161a', sat: 1.12, vig: 0.26, shadowExt: 7 },
  mugshot: { az: 10, el: 60, sky: '#e8f4ff', ground: '#7a8288', hemi: 1.35, sun: '#ffffff', sunI: 1.3, fog: '#2a3036', fogNear: 12, fogFar: 40, skyTop: '#20262c', skyHor: '#2a3036', sat: 1.0, vig: 0.22, shadowExt: 6 },
};

// ---------- cast (looks locked in lottery-paint_cast.js; these are the same outfit objects) ----------
const C = {
  nick: { outfit: 'hostplaid', hat: 'pomp', top: '#a8562c', tie: '#2f5fa8', pants: '#5a3a26' },
  joe: { outfit: 'smock', hat: 'beret', glasses: 'round', moustache: '#3a2a22', top: '#5f8fb8' },
  fred: { outfit: 'crew', hat: 'headset', hair: '#7a4a2a' },
  ed: { outfit: 'uniform', hat: 'gendarme', moustache: '#5a4632' },
  pete: { outfit: 'leisure', hat: 'hair', hair: '#1e1714', top: '#3f7a4f', shirt: '#f3d36b', moustache: '#1e1714' },
  jack: { outfit: 'leisure', hat: 'curly', hairStyle: 'curly', hair: '#1e1714', top: '#8a3a52', shirt: '#bfe0f2', moustache: '#1e1714' },
  clerk: { outfit: 'cardigan', hat: 'visor', hair: '#c9c2b8', glasses: 'round' },
  sal: { outfit: 'waistcoat', hat: 'fedora', hatCol: '#4b4a3e', band: '#b8262c', top: '#4a3b5c', tie: '#b8262c' },
  mo: { outfit: 'waistcoat', hat: 'bald', hair: '#9a958c', top: '#2f5a4a', goatee: '#2b1f1c' },
  trooper: { outfit: 'trooper', hat: 'trooper' },
  devil: { outfit: 'devilsuit', hat: 'horns', goatee: '#1d1418' },
  popcorn: { outfit: 'stripes', hat: 'paper', top: '#d8343a' },
  convict: { outfit: 'jumpsuit', hat: 'pomp', number: '80-666' },
  // background extras (one-off looks for this video)
  aud1: { outfit: 'dress', hairStyle: 'long', hair: '#6b4226', top: '#e77fa0' },
  aud2: { outfit: 'vest', hat: 'flatcap', hatCol: '#6a5a4a', top: '#5c6b7a', moustache: '#4a3a2a' },
  aud3: { outfit: 'tee', hat: 'cap', hatCol: '#2f8f6f', top: '#f2b733', pants: '#3a4a6a' },
  kid: { kid: true, outfit: 'tee', hat: 'cap', hatCol: '#2f5fa8', top: '#f2c94c' },
  ped1: { outfit: 'trench', hat: 'fedora', hatCol: '#3e3943', band: '#2b2a33' },
  ped2: { outfit: 'tee', hairStyle: 'bun', hair: '#2b211c', top: '#3f8fd0', pants: '#6a4a3a' },
  barman: { outfit: 'apron', hat: 'bald', hair: '#d8d2c8', moustache: '#3a2a22' },
  patron: { outfit: 'hoodie', hat: 'beanie', hatCol: '#c0392b', top: '#5a6a3a' },
};

// ---------- helpers ----------
const CARD_S = 1.1; // rick() draw scale inside the 600x1000 card (about 1.73 m tall standing)
const pick = (f, list) => { let v = list[0][1]; for (const [a, x] of list) if (f >= a) v = x; return v; };
const arm = (f, f0, f1, A, B) => (f <= f0 ? A : f >= f1 ? B : { a: A, b: B, t: E.smooth((f - f0) / (f1 - f0)) });
const talk = (f, ranges, seed = 0) => { for (const [a, b] of ranges) if (f >= a && f <= b) { const v = Math.abs(Math.sin((f + seed) * 0.95)) * (0.6 + 0.4 * Math.sin(f * 0.37 + seed)); return q(v > 0.55 ? 0.9 : v > 0.2 ? 0.4 : 0, 1); } return 0; };
const pop = (f, f0, n = 8) => (f < f0 ? 0 : E.back(clamp((f - f0) / n)));
const cyc = (f, seed, list, per = 22) => list[Math.floor((f + seed * 13) / per) % list.length];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// an actor spec: who, set-local position, rick opts, extras { y, flip, s, alpha, walk, seed, noIdle }
const a = (who, x, z, opts = {}, ex = {}) => ({ who, x, z, opts, ...ex });
const K = (f, pos, look, fov = 42, roll = 0, ease, path) => ({ f, pos, look, fov, roll, ease, path });
// orbit key: look at target from dist metres, yaw (deg, 0 = from +z, + = from +x side), pitch (deg, + = from above)
const O = (f, t, d, yaw, pitch, fov = 46, roll = 0, ease) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return K(f, [t[0] + d * Math.sin(y) * Math.cos(p), t[1] + d * Math.sin(p), t[2] + d * Math.cos(y) * Math.cos(p)], t, fov, roll, ease); };
const orbit = (t, d, yaw, pitch) => O(0, t, d, yaw, pitch).pos;

// ---------- studio state over the whole video ----------
const studioBoard = (f) => {
  if (f < 76) return [10, 10, 10]; if (f < 107) return [6, 10, 10]; if (f < 125) return [6, 6, 10]; if (f < 331) return [6, 6, 6];
  if (f < 400) return f >= 373 ? [(f >> 2) % 10, (f * 7 >> 3) % 10, (f * 3 >> 2) % 10] : [3, 8, 1];
  if (f < 1507) return f >= 566 && f < 1112 ? [7, 10, 10] : [10, 10, 10];
  if (f < 1564) return [10, 10, 10]; if (f < 1580) return [6, 10, 10]; if (f < 1607) return [6, 6, 10];
  if (f >= 2237 && f < 2288) return [4, 6, 6];
  return [6, 6, 6];
};
const POPS = [
  [0, 6, 52, 76], [1, 6, 90, 107], [2, 6, 110, 125],
  [0, 7, 528, 562],
  [0, 6, 1544, 1564], [1, 6, 1566, 1580], [2, 6, 1588, 1607],
];
const studioState = (f, extra = {}) => ({
  board: studioBoard(f),
  pops: POPS.filter((p) => f >= p[2] && f < p[2] + 500).map(([m, d, s, e]) => ({ m, d, t: clamp((f - s) / (e - s)) })),
  rigged: !(f >= 331 && f < 1112),
  wild: false, xray: false,
  flash: (f >= 125 && f < 160) || (f >= 566 && f < 595) || (f >= 1607 && f < 1760) || (f >= 2182 && f < 2237),
  tally: f >= 1507 && f < 1760, tv: 6,
  ...extra,
});
const money = (f) => { const t0 = 1637; if (f < t0) return null; const t = f < 1760 ? (f - t0) / 30 : (1760 - t0) / 30 + 0.05 * Math.sin((f - 1760) * 0.35); /* frozen bills quiver in mid-air */ return { set: 'studio', t, x: 6.6, z: -1.5, w: 3.4, top: 4.8, n: 64 }; };
// floating tiles are in WORLD coordinates: tile(ch, set, [x,y,z], scale, spin)
const tile = (ch, set, p, s = 1, f = 0, seed = 0) => ({ ch, pos: [p[0] + SETX[set], p[1] + Math.sin(f * 0.15 + seed) * 0.03, p[2]], s, ry: Math.sin(f * 0.08 + seed) * 0.5, rz: Math.sin(f * 0.11 + seed) * 0.15 });

// audience on the bleachers (row k: seat height 0.54 + 0.45k at z -2.75 + k)
const seat = (k) => ({ y: 0.54 + 0.45 * k, z: -2.75 + k });
const audience = (f, cheer = false, skip = []) => {
  const out = [];
  const L = [['aud1', 5.8, 0, 3], ['aud3', 7.9, 0, 5], ['aud2', 7.3, 2, 4], ['kid', 6.3, 2, 6]];
  for (const [w, x, k, sd] of L) { if (skip.includes(w)) continue; const S = seat(k);
    out.push(a(w, x, S.z, { pose: 'sit', expr: cheer ? cyc(f, sd, ['beam', 'laugh', 'grin'], 9) : cyc(f, sd, ['neutral', 'smile', 'think', 'grin'], 26), L: cheer ? arm(f, 0, 0, 'up', 'up') : cyc(f, sd, ['hang', 'chin', 'hang', 'cross'], 31), R: cheer ? (f % 16 < 8 ? 'up' : 'wave') : 'hang', look: Math.sin(f * 0.03 + sd) * 0.6 }, { y: S.y, seed: sd })); }
  return out;
};
const nickHost = (f, o = {}) => a('nick', 2.0, -0.9, { expr: 'smirk', L: 'hip', R: 'holdUp', propR: 'mic', ...o }, { seed: 1 });

// ---------- shots ----------
const SH = [];
const S = (id, aF, bF, set, o) => SH.push({ id, a: aF, b: bF, set, light: o.light || set, ...o });

// 1 HOOK: "On live TV, a lottery host calls out six..."
S('hook1', 0, 92, 'studio', {
  cam: [K(0, [-1.5, 2.05, -1.9], [-1.75, 1.88, -3.0], 42), O(30, [1.6, 1.6, -1.6], 4.6, 16, 5, 52, -2), O(54, [1.3, 1.75, -1.8], 4.8, 6, 6, 50, 1), K(76, [-0.3, 2.35, 1.0], [-1.7, 3.25, -3.0], 46, 3, 'easeOut'), K(92, [-0.2, 2.5, 1.5], [-1.1, 3.9, -5.0], 48, 2)],
  kicks: [{ f: 76, a: 0.05 }], focus: (f) => (f < 24 ? [-1.75, 1.88, -3.0] : f < 60 ? [2.0, 1.4, -0.9] : [-1.75, 3.3, -3.0]), cinf: 7,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [
    nickHost(f, { expr: pick(f, [[0, 'grin'], [28, 'smirk'], [50, 'grin'], [74, 'beam']]), L: arm(f, 40, 50, 'hip', 'point'), talk: talk(f, [[30, 52], [64, 84]]), look: f < 50 ? 0.4 : -0.6 }),
    a('ed', -2.9, -2.4, { expr: pick(f, [[0, 'bored'], [78, 'shock'], [86, 'neutral']]), R: 'cross', L: 'hang', look: 0.3 }, { y: 0.38, seed: 2 }),
    a('fred', -4.2, -1.2, { expr: pick(f, [[0, 'nervous'], [60, 'think']]), L: 'hold', propL: 'ball', R: arm(f, 70, 78, 'hang', 'thumb'), look: 0.5 }, { seed: 3 }),
    ...audience(f, f > 76),
  ],
});
// "...six... six." (balls 2 and 3 pop, the board fills 6 6 6)
S('hook2', 93, 150, 'studio', { dis: 6,
  cam: [O(93, [1.1, 2.3, -2.1], 3.8, 28, -10, 52, -3), O(107, [0.0, 3.0, -3.0], 3.9, 22, -8, 50, 0, 'easeOut'), O(125, [1.75, 3.1, -3.0], 3.6, -10, -6, 48, 2, 'easeOut'), O(150, [0.9, 2.6, -3.6], 6.6, 12, 4, 54, -3)],
  kicks: [{ f: 107, a: 0.04 }, { f: 125, a: 0.05 }], focus: (f) => (f < 128 ? [1.0, 3.2, -3.0] : [0, 4.1, -5.9]), cinf: 6,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [
    nickHost(f, { expr: pick(f, [[93, 'grin'], [107, 'beam'], [118, 'smugsmile'], [125, 'beam']]), L: arm(f, 112, 122, 'point', 'up'), talk: talk(f, [[100, 112], [119, 130]]), look: -0.5 }),
    a('ed', -2.9, -2.4, { expr: pick(f, [[93, 'neutral'], [108, 'think'], [126, 'shock']]), R: 'cross' }, { y: 0.38, seed: 2 }),
    ...audience(f, f > 110),
  ],
});
// 2 "He already knew." (close on Nick: sly wink)
S('wink', 151, 205, 'studio', { dis: 6,
  cam: [K(151, [3.4, 1.55, 2.2], [2.0, 1.38, -0.9], 40, 0), K(205, [2.6, 1.45, 1.55], [2.0, 1.36, -0.9], 37, 4, 'smooth', [[3.5, 1.45, 1.4]])],
  focus: () => [2.0, 1.36, -0.9], cinf: 12,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [nickHost(f, { expr: pick(f, [[151, 'smugsmile'], [158, 'sly'], [163, 'wink'], [178, 'sly'], [192, 'smirk']]), L: arm(f, 160, 168, 'hip', 'thumb'), headTilt: f > 163 ? 6 : 0, look: pick(f, [[151, 0.6], [163, 0], [185, -0.4]]) }),
    a('ed', -2.9, -2.4, { expr: 'bored', R: 'cross' }, { y: 0.38, seed: 2 })],
});
// 3 "Because he'd filled the other balls with paint." (X-ray into the dome: painted balls stuck at the bottom)
S('xray', 206, 259, 'studio', { dis: 7, whip: [0, 0.02],
  cam: [K(206, [0.45, 2.25, -1.85], [0, 1.75, -3.0], 44, -4), K(230, [-0.5, 1.8, -2.05], [0, 1.6, -3.0], 40, 3), K(259, [0.6, 1.62, -2.15], [0, 1.55, -3.0], 36, -2)],
  kicks: [{ f: 230, a: 0.03 }], focus: () => [0, 1.6, -3.0], cinf: 10,
  W: (f) => ({ studio: studioState(f, { xray: true }) }),
  A: (f) => [nickHost(f, { expr: 'sly' }), a('ed', -2.9, -2.4, { expr: 'bored', R: 'cross' }, { y: 0.38, seed: 2 })],
});
// 4 "You see, it's 1980 in Pittsburgh." (bank clock reads 1980 -> crane up to the skyline)
const peds = (f) => [
  a('ped1', -6 + ((f * 0.035) % 26), -1.7, { expr: cyc(f, 1, ['neutral', 'bored', 'smile'], 30), walk: (f * 0.035 / 1.6) % 1, R: 'hold', propR: 'briefcase' }, { seed: 7 }),
  a('ped2', 14 - ((f * 0.03) % 24), -2.1, { expr: cyc(f, 2, ['smile', 'neutral'], 34), walk: (f * 0.03 / 1.6) % 1, L: 'hold', propL: 'book' }, { flip: true, seed: 8 }),
  a('kid', 4 + Math.sin(f * 0.02) * 1.5, -1.4, { expr: 'grin', R: 'wave', walk: (f * 0.02) % 1 }, { seed: 9 }),
];
S('city1', 260, 295, 'city', { dis: 8, whip: [0.03, 0],
  cam: [K(260, [10.4, 4.5, 1.0], [12.6, 4.6, -2.6], 38, 0), K(280, [9.0, 5.4, 4.6], [12.0, 4.5, -2.6], 44, -2), K(295, [6.0, 8.4, 10.0], [4, 6.5, -30], 50, -3)],
  focus: (f) => (f < 282 ? [12.6, 4.6, -2.6] : [0, 6, -40]), cinf: 4,
  W: () => ({}), A: (f) => peds(f),
});
S('city2', 296, 330, 'city', { dis: 6,
  cam: [K(296, [-2, 9.5, 14], [-12, 8, -60], 52, -2), K(312, [10, 7.5, 10], [30, 9, -12], 46, 1, 'smooth'), K(330, [27.5, 9.6, -2.0], [33.9, 9.9, -13.3], 34, 0)],
  focus: (f) => (f < 306 ? [-10, 10, -70] : [33.9, 9.9, -13.3]), cinf: 3,
  W: () => ({}), A: (f) => peds(f),
});
// 5 "Nick Perry hosts the state lottery every night."
S('host1', 331, 372, 'studio', { dis: 8,
  cam: [K(331, [5.2, 2.6, 3.4], [2.4, 1.7, -1.2], 48, -3), K(372, [3.6, 1.8, 2.6], [2.0, 1.6, -1.6], 44, 2, 'smooth', [[5.0, 2.0, 2.2]])],
  focus: () => [2.0, 1.4, -0.9], cinf: 6,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [nickHost(f, { expr: pick(f, [[331, 'grin'], [345, 'beam'], [358, 'smile']]), L: arm(f, 336, 346, 'hip', 'wave'), talk: talk(f, [[340, 368]]) }),
    a('ed', -2.9, -2.4, { expr: 'bored', R: 'cross' }, { y: 0.38, seed: 2 }), ...audience(f)],
});
S('host2', 373, 399, 'studio', { dis: 5,
  cam: [O(373, [2.5, 1.6, -1.2], 3.4, 25, 8, 46, 0), O(399, [4.4, 5.3, -5.95], 2.6, -12, -14, 40, 6, 'easeOut')],
  focus: () => [4.4, 5.3, -5.95], cinf: 4,
  W: (f) => ({ studio: studioState(f), clockSpin: true }),
  A: (f) => [nickHost(f, { expr: cyc(f, 1, ['beam', 'grin', 'smugsmile'], 7), talk: talk(f, [[373, 399]]), L: f % 14 < 7 ? 'wave' : 'point' })],
});
// 6 "Three machines, ten ping-pong balls each."
S('mach1', 400, 429, 'studio', { dis: 6,
  cam: [K(400, [-3.4, 1.55, -0.9], [-1.75, 1.9, -3.0], 48, -3), K(429, [2.9, 1.7, -0.5], [1.75, 1.9, -3.0], 48, 3, 'smooth', [[0, 1.4, -0.3]])],
  focus: (f) => [lerp(-1.75, 1.75, ramp(f, 400, 429)), 1.9, -3.0], cinf: 6,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [a('ed', -2.6 + (f - 400) * 0.03, -1.9, { expr: 'bored', walk: ((f - 400) * 0.03 / 1.6) % 1, R: 'cross' }, { y: 0.38, seed: 2 }),
    a('fred', 3.2, -1.3, { expr: pick(f, [[400, 'neutral'], [415, 'grin']]), L: 'hold', propL: 'ball', R: 'point' }, { flip: true, seed: 3 })],
});
S('mach2', 430, 478, 'studio', { dis: 5,
  cam: [O(430, [1.75, 1.88, -3.0], 1.55, 18, 8, 42, -3), O(478, [1.75, 1.88, -3.0], 1.35, -22, 6, 40, 4)],
  focus: () => [1.75, 1.88, -3.0], cinf: 9,
  W: (f) => ({ studio: studioState(f, { wild: f > 440 }) }),
  A: (f) => [a('fred', 0.9, -1.75, { expr: pick(f, [[430, 'think'], [450, 'grin']]), L: 'hold', propL: 'ball', R: arm(f, 440, 450, 'hang', 'point'), look: 0.6 }, { seed: 3 })],
});
// 7 "Air blows them around, and whichever ball shoots up the tube... wins."
S('air1', 479, 517, 'studio', { dis: 6,
  cam: [O(479, [-1.9, 1.6, -2.8], 2.8, -38, 8, 48, 3), O(517, [-1.75, 1.75, -3.0], 2.4, -8, 6, 46, -3)],
  focus: () => [-1.75, 1.6, -3.0], cinf: 9,
  W: (f) => ({ studio: studioState(f, { wild: true, xray: true }) }),
  A: () => [],
});
S('air2', 518, 565, 'studio', { dis: 5,
  cam: [K(518, [-1.0, 1.95, -1.85], [-1.75, 1.9, -3.0], 42, 0), K(546, [-1.1, 2.65, -1.7], [-1.75, 2.75, -3.0], 40, -2, 'smooth'), K(565, [-1.0, 3.35, -1.6], [-1.75, 3.4, -3.0], 38, 2)],
  focus: (f) => [-1.75, lerp(1.9, 3.38, ramp(f, 528, 562)), -3.0], cinf: 9,
  W: (f) => ({ studio: studioState(f, { wild: true }) }),
  A: (f) => [a('ed', -2.85, -2.35, { expr: pick(f, [[518, 'bored'], [540, 'think'], [556, 'shock']]), R: 'cross', look: 0.5, headTilt: -8 * ramp(f, 528, 560) }, { y: 0.38, seed: 2 })],
});
S('wins', 566, 595, 'studio', { dis: 6,
  cam: [K(566, [-0.7, 3.0, 0.6], [-0.6, 3.9, -5.9], 46, 3, 'easeOut'), K(595, [1.0, 2.1, 4.4], [0.7, 2.3, -3.0], 54, -2)],
  kicks: [{ f: 566, a: 0.05 }], focus: (f) => (f < 580 ? [-1.2, 4.1, -5.9] : [2.0, 1.4, -0.9]), cinf: 5,
  W: (f) => ({ studio: studioState(f), tiles: f >= 566 ? [tile('!', 'studio', [-1.2, 5.0 + 0.3 * pop(f, 566), -5.7], pop(f, 566), f)] : [] }),
  A: (f) => [nickHost(f, { expr: 'beam', L: 'up', talk: talk(f, [[566, 580]]) }), a('ed', -2.9, -2.4, { expr: 'neutral', R: 'thumb' }, { y: 0.38, seed: 2 }), ...audience(f, true)],
});

// ---------- WORKSHOP ----------
// 8 "But Nick has a plan."
const ws = (f, o = {}) => ({ workshop: { target: 0, inj: 0, painted: 0, lucky: 0, weigh: 0.2 + 0.1 * Math.sin(f * 0.05), ...o } });
S('plan', 596, 648, 'workshop', { dis: 8, whip: [0.035, 0],
  cam: [K(596, [-0.45, 2.35, -0.95], [-0.5, 0.98, -1.35], 40, 6), K(622, [0.1, 1.65, 1.5], [-0.8, 1.3, -0.9], 44, -2, 'easeOut'), K(648, [0.55, 1.55, 1.75], [-0.7, 1.3, -1.0], 41, 2)],
  kicks: [{ f: 622, a: 0.03 }], focus: (f) => (f < 612 ? [-0.5, 0.98, -1.35] : [-1.0, 1.34, -0.6]), cinf: 9,
  W: (f) => ({ ...ws(f, { syringe: false }) }),
  A: (f) => [
    a('nick', -1.05, -0.6, { expr: pick(f, [[596, 'think'], [609, 'sly'], [622, 'smirk'], [636, 'smugsmile']]), L: 'hip', R: arm(f, 612, 622, 'hang', 'point'), look: 0.5 }, { seed: 1 }),
    a('joe', -0.6, -2.45, { expr: pick(f, [[596, 'neutral'], [624, 'grin']]), L: 'hang', R: 'chin' }, { seed: 4 }),
    a('fred', 0.7, -2.45, { expr: pick(f, [[596, 'nervous'], [630, 'shock']]), L: 'hold', propL: 'ball', R: 'hang', look: -0.6 }, { seed: 3 }),
  ],
});
// "His crew makes fake balls,"
S('crew', 649, 702, 'workshop', { dis: 6,
  cam: [O(649, [0, 1.25, -2.0], 3.4, -25, 12, 56, -3), O(702, [0, 1.25, -2.0], 3.2, 22, 10, 54, 3)],
  focus: () => [0, 1.2, -1.9], cinf: 6,
  W: (f) => ({ ...ws(f, { syringe: false }) }),
  A: (f) => [
    a('joe', -0.55, -2.45, { expr: pick(f, [[649, 'think'], [665, 'grin'], [688, 'smile']]), L: arm(f, 660, 670, 'hang', 'holdUp'), propL: f > 665 ? 'ball' : null, R: 'hold' }, { seed: 4 }),
    a('fred', 0.6, -2.45, { expr: pick(f, [[649, 'neutral'], [685, 'beam']]), L: 'hold', R: arm(f, 680, 690, 'hang', 'holdUp'), propR: f > 685 ? 'ball' : null }, { seed: 3 }),
  ],
});
// "and with a syringe,"
S('syr', 703, 750, 'workshop', { dis: 6,
  cam: [O(703, [-1.1, 1.25, -1.7], 1.75, 12, 6, 46, -3), O(750, [-1.1, 1.25, -1.7], 1.45, -14, 4, 42, 4)],
  focus: () => [-1.05, 1.25, -1.3], cinf: 10,
  W: (f) => ({ ...ws(f, { syringeHold: [-0.8, 1.08 + 0.03 * Math.sin(f * 0.2), -1.3], syringeTilt: 0.5 + 0.1 * Math.sin(f * 0.1), inj: f > 716 ? Math.min(0.25, (f - 716) / 40) : 0 }) }),
  A: (f) => [a('joe', -1.45, -2.45, { expr: pick(f, [[703, 'sly'], [716, 'smugsmile'], [735, 'sly']]), L: 'hang', R: 'holdUp', look: 0.6 }, { seed: 4 })],
});
// "they squirt white paint into every single one..."
const PAINT_ORDER = [0, 1, 2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 23, 25, 27, 28, 29];
S('inject', 751, 850, 'workshop', { dis: 6,
  cam: [O(751, [-1.0, 1.15, -1.75], 2.1, -6, 18, 46, -2), O(850, [0.45, 1.15, -1.75], 2.1, 6, 18, 46, 3)],
  focus: (f) => [lerp(-1.0, 0.45, ramp(f, 751, 850)), 1.05, -1.5], cinf: 8,
  W: (f) => { const n = Math.floor((f - 751) / 4.2), k = PAINT_ORDER[Math.min(PAINT_ORDER.length - 1, n)]; return { ...ws(f, { target: k, inj: ((f - 751) % 4.2) / 4.2, painted: n }) }; },
  A: (f) => { const sx = lerp(-1.1, 0.5, ramp(f, 751, 850)); return [
    a('joe', sx - 0.15, -2.45, { expr: cyc(f, 4, ['think', 'sly', 'grin'], 14), L: 'hang', R: 'hold', look: -0.6 }, { seed: 4 }),
    a('fred', 1.45, -2.45, { expr: pick(f, [[751, 'neutral'], [800, 'nervous']]), L: 'hold', propL: 'paintcan', R: 'hang', look: -0.8 }, { seed: 3 })]; },
});
// "[whispers] except the fours and the sixes."
S('lucky', 851, 932, 'workshop', { dis: 6,
  cam: [K(851, [-0.6, 1.6, 0.85], [-1.3, 1.25, -1.6], 46, -2), K(932, [-1.35, 1.4, -0.05], [-1.55, 1.15, -1.45], 40, 3, 'smooth')],
  focus: (f) => (f < 875 ? [-1.3, 1.34, -2.45] : [-1.65, 1.05, -1.35]), cinf: 8,
  W: (f) => ({ ...ws(f, { painted: 30, syringe: false, lucky: ramp(f, 879, 915) }), tiles: [f >= 880 ? tile('4', 'workshop', [-1.85, 1.5 + 0.2 * pop(f, 880), -1.35], 0.5 * pop(f, 880), f) : null, f >= 906 ? tile('6', 'workshop', [-1.45, 1.5 + 0.2 * pop(f, 906), -1.35], 0.5 * pop(f, 906), f, 2) : null].filter(Boolean) }),
  A: (f) => [a('joe', -1.3, -2.45, { expr: pick(f, [[851, 'sly'], [866, 'wink'], [885, 'sly'], [906, 'smugsmile']]), L: arm(f, 851, 860, 'hang', 'mouth'), R: arm(f, 880, 890, 'hang', 'point'), look: 0.4 }, { seed: 4 }),
    a('fred', 0.2, -2.45, { expr: pick(f, [[851, 'think'], [890, 'grin']]), L: 'chin', R: 'hang', look: -0.7 }, { seed: 3 })],
});

// ---------- POPCORN ----------
const popGuy = (f, o = {}) => a('popcorn', 0.45, -2.25, { expr: 'grin', L: 'hold', R: 'hold', ...o }, { y: 0.25, seed: 10 });
const popCrowd = (f) => [a('kid', 1.7, 0.4, { expr: cyc(f, 6, ['grin', 'beam', 'laugh'], 15), R: f % 20 < 10 ? 'up' : 'wave', look: -0.5 }, { seed: 6 }),
  a('aud1', -1.7, 0.3, { expr: cyc(f, 3, ['smile', 'laugh', 'grin'], 19), L: 'hold', propL: 'coffee', look: 0.5 }, { seed: 5 })];
S('pop1', 933, 968, 'popcorn', { dis: 8, whip: [0.035, 0],
  cam: [K(933, [4.2, 2.8, 7.2], [0.2, 1.8, -1.2], 50, -3), K(968, [1.8, 2.0, 4.0], [0.3, 1.5, -1.3], 44, 2, 'smooth', [[3.6, 2.2, 5.0]])],
  focus: () => [0.3, 1.4, -1.5], cinf: 4,
  W: (f) => ({ popcorn: { shake: 0.2, jump: 0.3 } }),
  A: (f) => [popGuy(f, { expr: pick(f, [[933, 'beam'], [945, 'grin']]), R: arm(f, 935, 945, 'hold', 'wave'), talk: talk(f, [[935, 950]]) }), ...popCrowd(f)],
});
S('pop2', 969, 1021, 'popcorn', { dis: 6,
  cam: [O(969, [0.45, 1.5, -1.5], 2.1, 18, 24, 48, -4), O(1021, [0.45, 1.55, -1.5], 1.9, -12, 22, 46, 4)],
  kicks: [{ f: 969, a: 0.02 }], focus: () => [0.45, 1.5, -1.1], cinf: 9,
  W: (f) => ({ popcorn: { shake: ramp(f, 969, 975), jump: ramp(f, 990, 1000) } }),
  A: (f) => [popGuy(f, { expr: pick(f, [[969, 'grin'], [995, 'beam']]), squash: 0.03 * Math.sin(f * 1.6) })],
});
S('pop3', 1022, 1066, 'popcorn', { dis: 5,
  cam: [K(1022, [0.55, 2.45, -0.55], [0.45, 1.18, -1.1], 38, -5), K(1066, [0.32, 2.2, -0.72], [0.45, 1.14, -1.1], 34, 6)],
  focus: () => [0.45, 1.2, -1.1], cinf: 8,
  W: (f) => ({ popcorn: { shake: 1, jump: 0.45 } }),
  A: (f) => [popGuy(f, { expr: 'think', squash: 0.03 * Math.sin(f * 1.6) })],
});
S('pop4', 1067, 1111, 'popcorn', { dis: 6,
  cam: [K(1067, [0.3, 1.75, 1.3], [0.2, 1.45, -1.5], 44, 3), K(1111, [-1.3, 1.95, 3.1], [0.0, 1.5, -1.5], 50, -2, 'smooth')],
  focus: () => [0.2, 1.45, -1.6], cinf: 6,
  W: (f) => ({ popcorn: { shake: 0.6, jump: 0.8 } }),
  A: (f) => [popGuy(f, { expr: pick(f, [[1067, 'grin'], [1084, 'laugh']]), L: 'hold', R: arm(f, 1070, 1080, 'hold', 'point'), talk: talk(f, [[1070, 1090]]) }), ...popCrowd(f)],
});

// ---------- STUDIO: rigged ----------
// 10 "Now only fours and sixes can fly."
S('rig1', 1112, 1150, 'studio', { dis: 8, whip: [0.035, 0],
  cam: [O(1112, [1.75, 1.85, -3.0], 1.5, 22, 10, 44, -4), O(1150, [1.75, 1.85, -3.0], 1.3, -18, 6, 41, 4)],
  focus: () => [1.75, 1.85, -3.0], cinf: 9,
  W: (f) => ({ studio: studioState(f, { xray: true }), tiles: [f >= 1133 ? tile('4', 'studio', [1.45, 2.55, -2.8], 0.5 * pop(f, 1133), f) : null, f >= 1156 ? tile('6', 'studio', [2.05, 2.55, -2.8], 0.5 * pop(f, 1156), f, 2) : null].filter(Boolean) }),
  A: () => [],
});
S('rig2', 1151, 1205, 'studio', { dis: 6,
  cam: [O(1151, [1.6, 1.6, -1.7], 4.4, 14, 8, 52, 3), O(1205, [0.9, 1.9, -2.2], 6.6, -2, 8, 56, -3, 'smooth')],
  focus: () => [1.0, 1.6, -1.8], cinf: 5,
  W: (f) => ({ studio: studioState(f), tiles: [-1.75, 0, 1.75].flatMap((x, i) => [tile('4', 'studio', [x - 0.25, 3.95, -3.0], 0.55 * pop(f, 1156 + i * 4), f, i), tile('6', 'studio', [x + 0.25, 3.95, -3.0], 0.55 * pop(f, 1160 + i * 4), f, i + 3)]) }),
  A: (f) => [nickHost(f, { expr: pick(f, [[1151, 'sly'], [1173, 'wink'], [1188, 'smugsmile']]), L: arm(f, 1170, 1180, 'hip', 'thumb') }),
    a('fred', -4.0, -1.2, { expr: 'grin', L: 'hold', propL: 'ball', R: 'thumb' }, { seed: 3 }),
    a('ed', -2.9, -2.4, { expr: 'bored', R: 'cross' }, { y: 0.38, seed: 2 })],
});

// ---------- ROAD ----------
// 11 "So his partners drive across the state buying thousands of tickets."
const carZ1 = (f) => 30 - (f - 1206) * 0.42, carZ2 = (f) => -150 - (f - 1260) * 0.5;
const carCrew = (f, z, tixUp = false) => [
  a('pete', 1.18, z + 0.25, { pose: 'sit', expr: cyc(f, 11, ['grin', 'beam', 'smugsmile'], 18), L: 'hold', R: 'hold', look: 0.3 }, { y: 0.9, seed: 11, s: 0.95 }),
  a('jack', 2.0, z + 1.1, { expr: cyc(f, 12, ['beam', 'laugh', 'grin'], 14), L: 'hip', R: f % 16 < 8 ? 'wave' : 'up', propR: 'tickets' }, { y: 0.55, seed: 12, s: 0.95 }),
];
S('road1', 1206, 1259, 'road', { dis: 8, whip: [0.04, 0],
  camFn: (f) => { const z = carZ1(f), t = E.smooth(ramp(f, 1206, 1259)), tg = [1.6, 1.35, z + 0.7]; return { pos: orbit(tg, lerp(4.6, 4.2, t), lerp(60, 125, t), lerp(10, 16, t)), look: tg, fov: lerp(48, 50, t), roll: lerp(-3, 3, t) }; },
  focus: (f) => [1.6, 1.2, carZ1(f)], cinf: 5,
  W: (f) => ({ road: { carZ: carZ1(f), tix: false } }),
  A: (f) => carCrew(f, carZ1(f)),
});
S('road2', 1260, 1318, 'road', { dis: 6,
  camFn: (f) => { const z = carZ2(f), t = ramp(f, 1260, 1318); return { pos: [lerp(4.0, -1.0, t), lerp(6.0, 4.5, t), z + lerp(10, 7, t)], look: [lerp(1.0, -3.0, t), lerp(1.4, 2.4, t), z - lerp(4, 10, t)], fov: lerp(48, 52, t), roll: lerp(3, -3, t) }; },
  focus: (f) => [1.6, 1.2, carZ2(f)], cinf: 3,
  W: (f) => ({ road: { carZ: carZ2(f), tix: true } }),
  A: (f) => carCrew(f, carZ2(f)),
});

// ---------- STORE ----------
// 12 "Four, four, six. Six, four, six. Every combo." / "The clerk laughs: Buddy, you know there are ten numbers, right?"
const dot = (f, o = {}) => a('clerk', -0.25, -1.6, { expr: 'smile', L: 'hang', R: 'hold', ...o }, { y: 0.22, seed: 13 });
const storePair = (f, o1 = {}, o2 = {}) => [a('pete', -1.35, 0.25, { expr: 'grin', L: 'holdUp', propL: 'tickets', R: 'hip', ...o1 }, { seed: 11 }), a('jack', -0.45, 0.6, { expr: 'beam', L: 'hip', R: 'holdUp', propR: 'cash', ...o2 }, { seed: 12 })];
const SAY = [[1319, '4'], [1322, '4'], [1325, '6'], [1349, '6'], [1355, '4'], [1360, '6']];
S('store1', 1319, 1376, 'store', { dis: 8, whip: [0.035, 0],
  cam: [O(1319, [-0.85, 1.45, -0.4], 4.4, 30, 4, 52, -3), O(1376, [-0.85, 1.5, -0.45], 4.2, 12, 6, 50, 3, 'smooth')],
  focus: () => [-0.6, 1.4, 0.2], cinf: 6,
  W: (f) => ({ store: { print: f < 1325 ? 0 : f < 1360 ? 1 : 2 }, tiles: SAY.filter(([t]) => f >= t).map(([t, ch], i) => tile(ch, 'store', [-1.45 + (i % 3) * 0.33, 2.15 + 0.15 * pop(f, t) - (i < 3 && f >= 1345 ? (f - 1345) * 0.06 : 0), 0.15], 0.38 * pop(f, t) * (i < 3 && f >= 1345 ? Math.max(0, 1 - (f - 1345) / 6) : 1), f, i))
    .filter((t) => t.s > 0.01) }),
  A: (f) => [...storePair(f, { expr: pick(f, [[1319, 'grin'], [1340, 'smugsmile']]), talk: talk(f, [[1319, 1330], [1349, 1364]]), R: arm(f, 1319, 1325, 'hip', 'point') }, { expr: pick(f, [[1319, 'beam'], [1350, 'grin']]) }),
    dot(f, { expr: pick(f, [[1319, 'neutral'], [1330, 'think'], [1360, 'bored']]), look: -0.6 })],
});
S('store2', 1377, 1410, 'store', { dis: 5,
  cam: [K(1377, [0.75, 2.45, -0.35], [0.7, 1.06, -0.75], 44, -6), K(1410, [0.55, 2.75, -0.1], [0.6, 1.06, -0.8], 50, 8)],
  focus: () => [0.7, 1.06, -0.75], cinf: 6,
  W: (f) => ({ store: { print: 2 + (f - 1377) * 1.1 } }),
  A: (f) => [dot(f, { expr: 'shock', look: 0.3 })],
});
S('store3', 1411, 1447, 'store', { dis: 6,
  cam: [O(1411, [-0.25, 1.5, -1.6], 2.2, 24, 6, 42, -3), O(1447, [-0.25, 1.52, -1.6], 1.95, 6, 5, 40, 3)],
  focus: () => [-0.25, 1.56, -1.6], cinf: 10,
  W: (f) => ({ store: { print: 40 } }),
  A: (f) => [dot(f, { expr: pick(f, [[1411, 'smile'], [1421, 'laugh']]), L: arm(f, 1418, 1426, 'hang', 'cross'), R: 'hold', squash: f > 1421 ? 0.03 * Math.sin(f * 1.3) : 0, headTilt: f > 1421 ? 8 * Math.sin(f * 0.6) : 0 })],
});
S('store4', 1448, 1506, 'store', { dis: 6,
  cam: [O(1448, [-0.8, 1.6, -0.8], 4.4, 28, 6, 54, -3), O(1506, [-1.3, 1.8, -1.4], 4.7, -4, 6, 56, 3, 'smooth')],
  focus: () => [-0.2, 1.4, -0.4], cinf: 5,
  W: (f) => ({ store: { print: 40 } }),
  A: (f) => [dot(f, { expr: pick(f, [[1448, 'laugh'], [1462, 'smile'], [1478, 'sly'], [1493, 'grin']]), talk: talk(f, [[1448, 1500]]), L: arm(f, 1470, 1478, 'hang', 'point'), R: 'hold' }),
    ...storePair(f, { expr: pick(f, [[1448, 'grin'], [1480, 'wink'], [1494, 'smugsmile']]) }, { expr: pick(f, [[1448, 'beam'], [1485, 'laugh']]), L: arm(f, 1485, 1493, 'hip', 'thumb') })],
});

// ---------- STUDIO: the draw ----------
const bleacherPair = (f, o1 = {}, o2 = {}) => [a('pete', 6.0, seat(1).z, { pose: 'sit', expr: 'grin', L: 'holdUp', propL: 'tickets', R: 'hang', ...o1 }, { y: seat(1).y, seed: 11 }),
  a('jack', 6.95, seat(1).z, { pose: 'sit', expr: 'beam', L: 'hang', R: 'holdUp', propR: 'tickets', ...o2 }, { y: seat(1).y, seed: 12 })];
// 13 "Then the cameras roll."
S('draw1', 1507, 1563, 'studio', { dis: 8, whip: [0.035, 0],
  cam: [K(1507, [3.3, 1.8, 5.2], [1.8, 1.6, -1.0], 46, -3), K(1563, [1.3, 1.85, 2.2], [0.5, 2.1, -3.0], 46, 2, 'smooth', [[3.6, 1.95, 3.0]])],
  focus: (f) => (f < 1530 ? [2.4, 1.6, 3.4] : [2.0, 1.4, -0.9]), cinf: 6,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [nickHost(f, { expr: pick(f, [[1507, 'smugsmile'], [1534, 'grin']]), talk: talk(f, [[1530, 1560]]), L: arm(f, 1534, 1544, 'hip', 'point'), look: -0.5 }),
    a('ed', -2.9, -2.4, { expr: 'neutral', R: 'cross' }, { y: 0.38, seed: 2 }), a('fred', -4.2, -1.2, { expr: 'nervous', L: 'hold', propL: 'ball' }, { seed: 3 }), ...audience(f, false, ['kid'])],
});
// "Six... six... six!"
S('draw2', 1564, 1636, 'studio', { dis: 6,
  cam: [K(1564, [-0.8, 2.45, -0.5], [-1.75, 3.25, -3.0], 44, -4), K(1580, [0.55, 2.55, -0.45], [0.0, 3.3, -3.0], 44, 3, 'easeOut'), K(1607, [1.6, 2.6, -0.35], [1.75, 3.3, -3.0], 44, -3, 'easeOut'), K(1636, [0.4, 2.2, 1.9], [0.0, 4.1, -5.9], 55, 2)],
  kicks: [{ f: 1564, a: 0.04 }, { f: 1580, a: 0.04 }, { f: 1607, a: 0.06 }], focus: (f) => (f < 1612 ? [lerp(-1.75, 1.75, ramp(f, 1564, 1607)), 3.3, -3.0] : [0, 4.1, -5.9]), cinf: 7,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [nickHost(f, { expr: pick(f, [[1564, 'beam'], [1590, 'grin'], [1607, 'beam']]), L: 'up', talk: talk(f, [[1564, 1572], [1580, 1588], [1607, 1618]]) }), a('ed', -2.9, -2.4, { expr: pick(f, [[1564, 'neutral'], [1600, 'shock']]), R: 'cross' }, { y: 0.38, seed: 2 })],
});
// "Over a million dollars."
S('draw3', 1637, 1680, 'studio', { dis: 6,
  cam: [K(1637, [4.3, 1.65, 1.9], [6.5, 1.6, -1.6], 46, 3), K(1680, [3.7, 1.35, 2.7], [6.5, 2.0, -1.6], 52, -5, 'smooth')],
  focus: () => [6.5, 1.6, -1.75], cinf: 5,
  W: (f) => ({ studio: studioState(f), money: money(f) }),
  A: (f) => [...bleacherPair(f, { expr: cyc(f, 11, ['beam', 'laugh'], 8), L: f % 12 < 6 ? 'up' : 'wave', R: 'up' }, { expr: cyc(f, 12, ['laugh', 'beam'], 9), R: f % 14 < 7 ? 'up' : 'wave', L: 'up' }), ...audience(f, true, ['kid'])],
});
// 14 "Even the devil thought that was a bit obvious."
S('devil1', 1681, 1720, 'studio', { dis: 6,
  cam: [O(1681, [4.6, 1.4, -0.7], 4.0, -8, 6, 50, -2), O(1720, [4.5, 1.35, -0.3], 3.3, 4, 4, 46, 3, 'smooth')],
  kicks: [{ f: 1700, a: 0.03 }], focus: () => [4.5, 1.4, -0.3], cinf: 7,
  W: (f) => ({ studio: studioState(f), money: money(f) }),
  A: (f) => [...(f >= 1698 ? [a('devil', 4.5, -0.3, { expr: pick(f, [[1698, 'bored'], [1712, 'sleepy']]), L: 'hang', R: 'hold', propR: 'pitchfork', squash: -0.25 * (1 - pop(f, 1698)) }, { s: pop(f, 1698), seed: 14 })] : []),
    ...bleacherPair(f, { expr: 'beam', L: 'up' }, { expr: 'laugh', R: 'up' })],
});
S('devil2', 1721, 1759, 'studio', { dis: 5,
  cam: [O(1721, [4.5, 1.4, -0.3], 2.3, 28, 2, 42, -3), O(1759, [4.5, 1.4, -0.3], 2.05, 16, 0, 39, 3)],
  focus: () => [4.5, 1.42, -0.3], cinf: 11,
  W: (f) => ({ studio: studioState(f), money: money(f) }),
  A: (f) => [a('devil', 4.5, -0.3, { expr: pick(f, [[1721, 'bored'], [1736, 'sleepy'], [1748, 'bored']]), L: arm(f, 1724, 1734, 'hang', 'mouth'), R: 'hold', propR: 'pitchfork', headTilt: 6 * Math.sin(f * 0.25), look: pick(f, [[1721, 0.5], [1736, -0.5]]) }, { seed: 14 })],
});
// 15 "[curious] Wait... so how did they get caught?"  (hard cut: everything freezes, money hangs in the air)
S('wait', 1760, 1819, 'studio', { dis: 0,
  cam: [K(1760, [4.5, 1.5, 1.35], [6.5, 1.5, -1.75], 28, 0), K(1772, [4.5, 1.55, 1.4], [6.48, 1.55, -1.75], 50, 2), K(1795, [4.3, 1.6, 1.55], [6.48, 1.6, -1.75], 55, -1), K(1819, [4.75, 1.75, 1.25], [6.48, 1.6, -1.75], 51, -4)],
  kicks: [{ f: 1760, a: 0.03 }, { f: 1802, a: 0.03 }], focus: () => [6.5, 1.5, -1.75], cinf: 8,
  W: (f) => ({ studio: studioState(f, { flash: false }), money: money(f), tiles: [f >= 1762 ? tile('?', 'studio', [6.0, 2.35 + 0.15 * pop(f, 1762), -1.7], 0.5 * pop(f, 1762), f) : null, f >= 1802 ? tile('?', 'studio', [6.95, 2.35 + 0.15 * pop(f, 1802), -1.7], 0.55 * pop(f, 1802), f, 2) : null].filter(Boolean) }),
  A: (f) => [...bleacherPair(f, { expr: pick(f, [[1760, 'shock'], [1780, 'nervous']]), L: 'up', look: pick(f, [[1760, 0], [1790, 0.6]]), headTilt: 5 * Math.sin(f * 0.9) }, { expr: pick(f, [[1760, 'shock'], [1802, 'nervous']]), R: 'up', look: pick(f, [[1760, 0], [1795, -0.6]]), headTilt: -5 * Math.sin(f * 0.8 + 1) })],
});

// ---------- BOOKIE ----------
// 16 "You see, bookies notice everybody betting the same two numbers."
const sal = (f, o = {}) => a('sal', 1.15, -2.4, { expr: 'stern', L: 'holdUp', propL: 'chalk', R: 'hang', propR: 'cigar', ...o }, { seed: 15 });
const mo = (f, o = {}, x = -0.5) => a('mo', x, -0.95, { pose: 'sit', expr: 'think', L: 'chin', R: 'hang', ...o }, { y: 0.46, seed: 16 });
S('bk1', 1820, 1866, 'bookie', { dis: 8, whip: [0.035, 0],
  cam: [O(1820, [-0.1, 1.5, -1.5], 4.0, 12, 6, 58, -3), O(1843, [-0.1, 1.52, -1.55], 3.85, 4, 6, 57, 0), O(1866, [-0.1, 1.56, -1.6], 3.6, -6, 5, 55, 3)],
  focus: () => [0.4, 1.6, -2.0], cinf: 6,
  W: (f) => ({ bookie: { lines: Math.floor(ramp(f, 1836, 1866) * 9), hi: false } }),
  A: (f) => [sal(f, { expr: pick(f, [[1820, 'stern'], [1845, 'think']]), L: f % 10 < 5 ? 'holdUp' : 'point', look: -0.7 }), mo(f, { expr: pick(f, [[1820, 'think'], [1852, 'neutral']]), R: arm(f, 1840, 1848, 'hang', 'holdUp'), propR: f > 1844 ? 'phone' : null, talk: talk(f, [[1848, 1866]]) })],
});
S('bk2', 1867, 1917, 'bookie', { dis: 5,
  cam: [O(1867, [-0.15, 1.6, -2.98], 3.7, 6, 0, 50, 3), O(1888, [-0.1, 1.65, -2.98], 3.4, -3, 1, 48, -2), O(1897, [-0.25, 1.5, -2.0], 4.4, 6, 6, 60, 2, 'easeOut'), O(1917, [-0.25, 1.5, -2.0], 4.1, 0, 5, 58, -2)],
  kicks: [{ f: 1890, a: 0.04 }], focus: () => [-0.4, 1.75, -2.98], cinf: 6,
  W: (f) => ({ bookie: { lines: 9 + Math.floor(ramp(f, 1867, 1888) * 9), hi: f >= 1890 } }),
  A: (f) => [a('sal', 0.3, -2.6, { expr: pick(f, [[1867, 'think'], [1890, 'shock']]), L: f < 1888 ? (f % 8 < 4 ? 'holdUp' : 'up') : arm(f, 1888, 1894, 'holdUp', 'up'), propL: 'chalk', R: 'hang', propR: 'cigar', look: pick(f, [[1867, -0.9], [1890, 0.4]]), headTilt: f < 1888 ? 4 * Math.sin(f * 0.6) : 0 }, { seed: 15 }), mo(f, { expr: pick(f, [[1867, 'neutral'], [1891, 'shock']]), L: arm(f, 1889, 1895, 'chin', 'up'), R: 'hang' }, -0.8)],
});

// ---------- BAR ----------
// 17 "And at one bar, a guy makes a phone call in Greek... and holds the phone up to the ticket printer."
const barman = (f, o = {}) => a('barman', -0.9, -2.0, { expr: cyc(f, 17, ['neutral', 'bored', 'think'], 24), L: 'hold', R: f % 30 < 15 ? 'hold' : 'hang', ...o }, { y: 0.22, seed: 17 });
const patron = (f) => a('patron', -2.1, -0.35, { pose: 'sit', expr: cyc(f, 18, ['sleepy', 'smile', 'neutral'], 28), L: 'hold', R: 'hang' }, { y: 0.82, seed: 18 });
const RX = (f) => (f < 1969 ? [4.7, 1.45, -1.0] : f < 2017 ? [4.3, 1.36, -0.55] : lerp3([4.3, 1.36, -0.55], [2.3, 1.36, -1.05], E.smooth(ramp(f, 2017, 2040))));
S('bar1', 1918, 1968, 'bar', { dis: 8, whip: [0.035, 0],
  cam: [K(1918, [-2.6, 1.85, 3.1], [0.8, 1.5, -1.0], 50, -3), K(1968, [1.6, 1.6, 2.6], [4.0, 1.5, -0.9], 46, 3, 'smooth', [[-0.4, 1.7, 3.3]])],
  focus: (f) => [lerp(0.8, 4.0, ramp(f, 1918, 1968)), 1.4, -0.7], cinf: 5,
  W: (f) => ({ bar: { receiver: RX(f), print: 0 } }),
  A: (f) => [barman(f), patron(f), a('pete', lerp(0.6, 4.0, E.smooth(ramp(f, 1922, 1962))), lerp(-0.2, -0.6, ramp(f, 1922, 1962)), { expr: pick(f, [[1918, 'sly'], [1950, 'smirk']]), walk: f < 1962 ? ((f - 1918) * 0.04) % 1 : null, L: 'hang', R: 'hang', look: 0.6 }, { seed: 11 })],
});
const GREEK = ['Ω', 'Σ', 'Δ', 'Π', 'Ω', 'Σ'];
S('bar2', 1969, 2016, 'bar', { dis: 6,
  cam: [O(1969, [4.05, 1.35, -0.6], 3.1, -52, 4, 44, -3), O(2016, [4.05, 1.35, -0.6], 2.7, -36, 2, 41, 3)],
  focus: () => [4.0, 1.38, -0.6], cinf: 9,
  W: (f) => ({ bar: { receiver: RX(f), recRot: [0, 0, 0.3], print: 0 }, tiles: GREEK.map((ch, i) => { const t0 = 1975 + i * 6; if (f < t0) return null; const u = (f - t0) / 30; return tile(ch, 'bar', [4.45 - u * 0.5 - (i % 2) * 0.12, 1.5 + u * 0.55, -0.65 + (i % 3) * 0.05], 0.32 * pop(f, t0) * Math.max(0, 1 - u * 0.35), f, i); }).filter(Boolean) }),
  A: (f) => [a('pete', 4.0, -0.6, { expr: pick(f, [[1969, 'sly'], [1990, 'grin'], [2005, 'smirk']]), L: 'hang', R: 'mouth', talk: talk(f, [[1972, 2014]], 3), look: -0.5 }, { seed: 11 })],
});
S('bar3', 2017, 2085, 'bar', { dis: 6,
  cam: [O(2017, [3.0, 1.3, -0.8], 3.2, 32, 6, 48, 3), O(2085, [2.4, 1.3, -1.0], 2.5, -8, 4, 44, -3, 'smooth')],
  focus: () => [2.3, 1.3, -1.1], cinf: 8,
  W: (f) => ({ bar: { receiver: RX(f), recRot: [0, 0, lerp(0.3, 1.2, ramp(f, 2017, 2040))], print: ramp(f, 2045, 2080) * 9 } }),
  A: (f) => [a('pete', lerp(4.0, 2.8, E.smooth(ramp(f, 2017, 2040))), lerp(-0.6, -0.55, ramp(f, 2017, 2040)), { expr: pick(f, [[2017, 'smirk'], [2050, 'smugsmile']]), R: arm(f, 2017, 2035, 'mouth', 'point'), L: 'hip', walk: f < 2040 ? ((f - 2017) * 0.05) % 1 : null, look: -0.6 }, { seed: 11 }),
    barman(f, { expr: pick(f, [[2017, 'bored'], [2055, 'think']]), look: 0.6 })],
});

// ---------- TRACE ----------
// 18 "Police trace the call."
S('tr1', 2086, 2140, 'bar', { dis: 8, whip: [0.035, 0],
  cam: [O(2086, [4.05, 1.4, -0.6], 3.2, -42, 4, 46, -3), O(2112, [4.05, 1.5, -0.6], 3.0, -50, 4, 46, 0), O(2140, [4.8, 2.6, -0.7], 2.6, -60, -8, 44, 3, 'smooth')],
  focus: (f) => (f < 2115 ? [4.1, 1.4, -0.7] : [4.9, 2.6, -0.6]), cinf: 7,
  W: (f) => ({ bar: { receiver: [4.3, 1.02, -0.5], recRot: [0, 0, 0.4], print: 9, bead: f >= 2108 ? ramp(f, 2108, 2140) : null } }),
  A: (f) => [a('trooper', 4.0, -0.6, { expr: pick(f, [[2086, 'stern'], [2100, 'angry'], [2120, 'stern']]), L: 'hold', R: arm(f, 2104, 2112, 'hang', 'up'), talk: talk(f, [[2090, 2104]]), look: 0.4 }, { seed: 19 })],
});
// "It goes straight to the TV station..."
S('tr2', 2141, 2181, 'city', { dis: 7, whip: [0.0, 0.035],
  cam: [K(2141, [-3.5, 3.4, 6.5], [0.5, 4.8, -2.2], 46, -3), K(2160, [10, 7.6, 6.0], [18, 7.5, -6.5], 46, 2, 'smooth'), K(2181, [26.5, 10.2, 1.2], [34.5, 9.6, -12.0], 40, 0)],
  focus: (f) => [lerp(0, 34, ramp(f, 2141, 2181)), lerp(5, 9.6, ramp(f, 2141, 2181)), lerp(-2, -12, ramp(f, 2141, 2181))], cinf: 3,
  W: (f) => ({ city: { bead: E.smooth(ramp(f, 2141, 2181)) } }),
  A: (f) => peds(f),
});
// "...into the announcer's booth."  (Nick in the booth, caught holding the red phone)
S('tr3', 2182, 2236, 'studio', { dis: 7,
  cam: [K(2182, [-2.0, 2.25, 1.0], [-6.4, 2.0, -1.6], 46, -3), K(2221, [-4.55, 2.05, -0.95], [-6.7, 1.85, -1.95], 40, 2, 'smooth'), K(2236, [-4.75, 2.0, -1.15], [-6.8, 1.82, -1.95], 37, -3)],
  kicks: [{ f: 2221, a: 0.05 }], focus: () => [-7.0, 1.75, -1.9], cinf: 9,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [a('nick', -7.0, -1.9, { pose: 'sit', expr: pick(f, [[2182, 'grin'], [2206, 'nervous'], [2221, 'shock']]), L: 'holdUp', propL: 'receiver', R: arm(f, 2221, 2226, 'hang', 'up'), talk: talk(f, [[2182, 2215]]), look: pick(f, [[2182, 0], [2221, 0.7]]) }, { y: 1.06, seed: 1 }),
    ...(f >= 2214 ? [a('trooper', -6.2, -0.1, { expr: 'angry', L: 'hold', R: 'point' }, { y: 0.6, seed: 19, flip: true })] : [])],
});

// ---------- END ----------
// 19 "Nick Perry goes from reading the numbers... [beat] to wearing one."
S('end1', 2237, 2287, 'studio', { dis: 7, whip: [0.035, 0],
  cam: [O(2237, [2.9, 1.4, -1.0], 3.7, 38, 6, 46, -3), O(2287, [2.8, 1.4, -1.0], 3.0, 6, 4, 42, 3, 'smooth')],
  focus: () => [2.7, 1.4, -1.0], cinf: 8,
  W: (f) => ({ studio: studioState(f) }),
  A: (f) => [a('nick', 2.7, -1.0, { expr: pick(f, [[2237, 'beam'], [2255, 'smugsmile'], [2272, 'grin']]), L: 'hip', R: 'holdUp', propR: 'ticket', talk: talk(f, [[2262, 2286]]), look: -0.3 }, { seed: 1 }), ...audience(f)],
});
S('end2', 2288, 2334, 'mugshot', { dis: 0,
  cam: [K(2288, [3.25, 1.0, 1.35], [0.0, 0.92, -1.9], 22, 2), K(2300, [3.3, 1.32, 1.35], [0.0, 1.22, -1.9], 30, -2, 'easeOut'), K(2334, [3.55, 1.45, 1.5], [0.0, 1.28, -1.9], 34, 3, 'smooth')],
  kicks: [{ f: 2303, a: 0.04 }, { f: 2315, a: 0.06 }], focus: () => [0, 1.2, -1.9], cinf: 6,
  W: (f) => ({ mugshot: { door: ramp(f, 2312, 2318), flash: f >= 2303 && f < 2307 } }),
  A: (f) => [a('convict', 0.0, -1.9, { expr: pick(f, [[2288, 'nervous'], [2303, 'shock'], [2310, 'nervous']]), L: 'hold', propL: 'mugboard', R: 'hang', look: pick(f, [[2288, 0], [2316, 0.6]]) }, { seed: 1 }),
    a('trooper', -1.5, -1.1, { expr: pick(f, [[2288, 'stern'], [2316, 'smugsmile']]), L: 'hip', R: arm(f, 2296, 2304, 'hang', 'point') }, { seed: 19 })],
});

// link dissolves
SH.forEach((s, i) => { if (i && s.dis) s.inDissolve = { n: s.dis, prev: SH[i - 1], whip: s.whip }; });
export const SHOTS = SH;
export const shotAt = (f) => SH.find((s) => f >= s.a && f <= s.b) || SH[SH.length - 1];

// ---------- light ----------
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'host2') L.gain = (f >> 2) % 2 ? '#fff6e8' : '#e8eeff';
  return L;
};

// ---------- camera ----------
export const camAt = (f, S) => {
  const ox = SETX[S.set];
  let c = S.camFn ? S.camFn(f) : camFromKeys(S.cam, f, { kicks: S.kicks || [] });
  if (S.camFn) c = { ...c };
  c.pos = [c.pos[0] + ox, c.pos[1], c.pos[2]]; c.look = [c.look[0] + ox, c.look[1], c.look[2]];
  // handheld micro-drift so no frame is ever parked
  const s = S.a * 0.13; c.look = [c.look[0] + 0.012 * Math.sin(f * 0.07 + s), c.look[1] + 0.01 * Math.sin(f * 0.09 + s), c.look[2]];
  c.flash = 0;
  if (S.id === 'end2' && f >= 2303 && f < 2311) c.flash = 0.95 * (1 - (f - 2303) / 8);
  if (S.id === 'wait' && f < 1763) c.flash = 0.35 * (1 - (f - 1760) / 3);
  if (S.id === 'draw2' && f >= 1607 && f < 1612) c.flash = 0.3 * (1 - (f - 1607) / 5);
  if (S.id === 'devil1' && f >= 1698 && f < 1704) c.flash = 0.25 * (1 - (f - 1698) / 6);
  c.shadowAt = [c.look[0], 0, c.look[2]];
  return c;
};

// ---------- lens ----------
export const dofAt = (f, S, C) => {
  const p = S.focus ? S.focus(f) : [0, 1.4, 0];
  const w = [p[0] + SETX[S.set], p[1], p[2]];
  return { focus: dist(C.pos, w), cinf: S.cinf ?? 6, near: 1 };
};

// ---------- world ----------
export const worldAt = (f, S) => {
  const W = { sets: [S.set], ...(typeof S.W === 'function' ? S.W(f) : (S.W || {})) };
  if (S.set === 'studio' && !W.studio) W.studio = studioState(f);
  return W;
};

// ---------- actors ----------
export const actorsAt = (f, T, S) => {
  const ox = SETX[S.set];
  return (S.A ? S.A(f) : []).map((x) => {
    const o = C[x.who]; const sd = x.seed ?? 1; const id = idle(f, sd);
    const opts = { ...x.opts, blink: x.opts.blink ?? blinkAt(f, sd) };
    if (!x.noIdle) opts.headTilt = q((opts.headTilt || 0) + id.headTilt, 1);
    if (x.walk != null || x.opts.walk != null) opts.walk = q(x.opts.walk ?? x.walk, 2);
    if (opts.squash) opts.squash = q(opts.squash, 3);
    const s = (x.s ?? 1);
    const key = x.who + '|' + JSON.stringify(opts);
    return {
      key, draw: (g) => { g.translate(300, 975); g.scale(CARD_S, CARD_S); T.rick(g, o, opts); },
      x: x.x + ox, y: (x.y ?? 0) + (x.opts.pose === 'sit' ? 0 : id.bob * 0.5), z: x.z, s, flip: !!x.flip,
      roll: (id.tilt * Math.PI / 180) * 0.6, alpha: x.alpha ?? 1, ground: x.opts.pose === 'sit' ? null : (x.y ?? 0),
      blob: x.opts.pose === 'sit' ? false : undefined,
    };
  });
};
