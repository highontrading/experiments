/* All sound is made here, on the buyer's own computer: no files to license, no service to pay.
   A cue is { t, s, gain, pan, pitch, dur, room } or { t, file: 'assets/voice.mp3', gain }. See reference/sound.md. */
const R = 48000, TAU = Math.PI * 2;
const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hz = m => 440 * 2 ** ((m - 69) / 12);

/* ---------- building blocks: every one returns samples ---------- */
const make = (sec, f) => { const a = new Float32Array(Math.max(1, Math.round(sec * R))); for (let i = 0; i < a.length; i++) a[i] = f(i / R, i); return a; };
const sum = (...l) => { const a = new Float32Array(Math.max(...l.map(([x, , d = 0]) => x.length + Math.round(d * R)))); for (const [x, g = 1, d = 0] of l) { const o = Math.round(d * R); for (let i = 0; i < x.length; i++) a[i + o] += x[i] * g; } return a; };
const noise = (sec, seed = 1) => { const r = rng(seed); return make(sec, () => r() * 2 - 1); };
const env = (a, attack, decay, hold = 0) => { for (let i = 0; i < a.length; i++) { const t = i / R; a[i] *= t < attack ? t / attack : t < attack + hold ? 1 : Math.exp(-(t - attack - hold) / decay); } const f = Math.min(a.length, 480); for (let i = 0; i < f; i++) a[a.length - 1 - i] *= i / f; return a; };
/** A filter whose frequency may move: kind 'lp', 'hp', 'bp'; f a number or a function of time. */
function filt(a, kind, f, q = .7) { const o = new Float32Array(a.length), mv = typeof f === 'function'; let l = 0, b = 0, g, k = 1 / q; for (let i = 0; i < a.length; i++) { if (!i || mv && i % 16 === 0) g = Math.tan(Math.PI * clamp((mv ? f(i / R) : f) / R, 1e-5, .49)); const h = (a[i] - (k + g) * b - l) / (1 + g * (g + k)), bp = g * h + b; b = g * h + bp; const lp = g * bp + l; l = g * bp + lp; o[i] = kind === 'lp' ? lp : kind === 'hp' ? h : bp * k; } return o; }
/** A tone whose pitch may move. */
const tone = (sec, f, shape = 'sine') => { let p = 0; const mv = typeof f === 'function'; return make(sec, t => { p += (mv ? f(t) : f) / R; const x = p % 1; return shape === 'sine' ? Math.sin(TAU * p) : shape === 'tri' ? 4 * Math.abs(x - .5) - 1 : shape === 'saw' ? 2 * x - 1 : x < .5 ? 1 : -1; }); };
/** A struck object: partials [ratio, loudness, decay in seconds]. */
const struck = (f, parts, sec = 2) => { const a = new Float32Array(Math.round(sec * R)); for (const [r, g, d] of parts) { const w = TAU * f * r / R; if (f * r > 19000) continue; for (let i = 0; i < a.length; i++) a[i] += Math.sin(w * i) * g * Math.exp(-i / R / d); } const n = Math.min(96, a.length); for (let i = 0; i < n; i++) a[i] *= i / n; return env(a, 0, 1e6); };
const drive = (a, k) => { for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * k) / Math.tanh(k); return a; };
const level = (a, p = .8) => { let m = 1e-6; for (const v of a) m = Math.max(m, Math.abs(v)); for (let i = 0; i < a.length; i++) a[i] *= p / m; return a; };
/** Random small grains: crackle, rain, pouring, footsteps in gravel. */
const grains = (sec, many, grain, seed = 1, shape = () => 1) => { const r = rng(seed), a = new Float32Array(Math.round((sec + .2) * R)), n = Math.round(sec * many); for (let j = 0; j < n; j++) { const t = r() * sec; if (r() > shape(t / sec)) continue; const g = grain(r), o = Math.round(t * R), k = .3 + r() * .7; for (let i = 0; i < g.length && o + i < a.length; i++) a[o + i] += g[i] * k; } return a; };
const rise = (t, d, p = 2) => clamp(t / d) ** p;

/* ---------- the sounds. p = pitch, d = length in seconds, v = a number that differs each time a sound is used ---------- */
const WOOD = [[1, 1, .09], [2.57, .5, .05], [4.95, .25, .03], [7.2, .12, .02]], GLASS = [[1, 1, .55], [2.32, .6, .4], [4.25, .4, .25], [6.63, .25, .16], [9.38, .15, .1]], BELL = [[.5, .3, 2.2], [1, 1, 1.7], [1.19, .35, 1.2], [2, .55, 1], [2.74, .35, .7], [3.76, .22, .5], [5.4, .12, .3]], PLATE = [[1, 1, .7], [1.47, .8, .55], [2.09, .7, .45], [2.56, .6, .4], [3.39, .45, .3], [4.07, .35, .25], [5.1, .3, .2], [6.8, .2, .12]];
const SOUNDS = {
	// touches
	pop: (p, d, v) => env(tone(.16, t => (420 + 500 * Math.exp(-t * 60)) * p * (1 + v * .06)), .002, .035),
	bubble: (p, d, v) => env(tone(.2, t => (380 + 900 * t / .12) * p * (1 + v * .15)), .006, .045),
	tap: (p, d, v) => sum([struck(900 * p * (1 + v * .08), WOOD, .25)], [env(filt(noise(.02, 3 + v * 9), 'hp', 2500), .0005, .004), .5]),
	knock: (p, d, v) => sum([struck(310 * p * (1 + v * .05), WOOD, .5)], [env(filt(noise(.06, 5), 'lp', 900), .001, .02), .8]),
	block: (p, d, v) => sum([struck(620 * p * (1 + v * .07), WOOD, .4)], [env(filt(noise(.03, 6 + v), 'bp', 2100), .001, .008), .5]),
	tick: (p, d, v) => sum([env(filt(noise(.03, 7 + v * 5), 'bp', 4200 * p, 2), .0004, .005)], [struck(2600 * p, [[1, .4, .02]], .1)]),
	snap: (p) => sum([env(filt(noise(.08, 9), 'bp', 1900 * p, 1.2), .0005, .016)], [env(filt(noise(.03, 4), 'hp', 5000), .0003, .005), .7]),
	latch: (p) => sum([env(filt(noise(.05, 2), 'bp', 2600 * p, 2), .0004, .007)], [struck(1500 * p, PLATE, .3), .3], [env(filt(noise(.05, 12), 'bp', 1500 * p, 2), .0004, .01), .9, .055], [struck(880 * p, PLATE, .3), .35, .055]),
	// landings
	thud: (p, d, v) => sum([env(tone(.5, t => (52 + 70 * Math.exp(-t * 34)) * p), .002, .11)], [env(filt(noise(.2, 11 + v * 7), 'lp', 700 * p), .001, .04), 1.3], [struck(205 * p, WOOD, .3), .4], [env(filt(noise(.03, 3), 'bp', 1800), .0005, .006), .4]),
	heavy: (p, d, v) => sum([drive(env(tone(1.1, t => (48 + 90 * Math.exp(-t * 22)) * p), .002, .22), 3.5)], [env(filt(noise(.6, 21), 'lp', t => 260 + 1900 * Math.exp(-t * 16)), .001, .13), 1.7], [struck(160 * p, WOOD, .5), .5], [grains(.5, 90, r => env(filt(noise(.02, r() * 99), 'bp', 900 + r() * 1800, 2), .001, .005), 5, x => (1 - x) ** 2), .25, .05]),
	boom: (p) => sum([drive(env(tone(2.4, t => (38 + 85 * Math.exp(-t * 12)) * p), .003, .55), 5)], [env(filt(noise(1.6, 31), 'lp', t => 160 + 1700 * Math.exp(-t * 6)), .002, .36), 1.9]),
	soft: (p) => env(filt(noise(.3, 15), 'lp', 420 * p), .006, .055),
	step: (p, d, v) => sum([env(filt(noise(.12, 40 + v * 30), 'lp', 900 * p), .002, .022)], [env(tone(.12, 95 * p), .002, .03), .6], [env(filt(noise(.06, 50 + v * 20), 'hp', 3000), .004, .012), .18, .012]),
	stone: (p, d, v) => sum([struck(210 * p * (1 + v * .1), [[1, 1, .05], [1.9, .8, .04], [3.3, .6, .03], [5.1, .3, .02]], .4)], [env(filt(noise(.3, 17 + v * 9), 'lp', 1700), .001, .05), .9], [grains(.5, 70, r => env(filt(noise(.015, r() * 99), 'bp', 1200 + r() * 2500, 3), .0005, .004), 8 + v * 5, x => (1 - x) ** 2), .3, .04]),
	// materials
	glass: (p, d, v) => struck(1750 * p * (1 + v * .04), GLASS, 1.6),
	clink: (p, d, v) => sum([struck(2900 * p * (1 + v * .06), GLASS, .9)], [struck(3660 * p, GLASS, .7), .5, .018]),
	metal: (p, d, v) => sum([struck(480 * p * (1 + v * .05), PLATE, 1.6)], [env(filt(noise(.05, 8), 'hp', 2500), .0005, .008), .5]),
	clang: (p) => sum([struck(230 * p, PLATE, 2.6)], [struck(346 * p, PLATE, 2), .6], [env(filt(noise(.15, 8), 'bp', 2400), .0005, .03), .7]),
	bell: (p) => struck(620 * p, BELL, 4),
	crack: (p) => sum([env(filt(noise(.08, 14), 'hp', 900 * p), .0003, .012)], [grains(.35, 120, r => env(filt(noise(.01, r() * 999), 'bp', 1500 + r() * 3500, 3), .0003, .002), 6, x => (1 - x) ** 3), .7]),
	crunch: (p, d, v) => grains(.28, 260, r => env(filt(noise(.014, r() * 999), 'bp', (700 + r() * 3000) * p, 2.5), .0005, .004), 9 + v * 7, x => Math.sin(Math.PI * x ** .6)),
	sizzle: (p, d = 1.5) => sum([env(filt(noise(d, 18), 'hp', 4800), .05, d * .5, d * .3), .25], [grains(d, 160, r => env(filt(noise(.006, r() * 999), 'hp', 3000 + r() * 4000), .0002, .0015), 4, x => 1 - x * .6), .7]),
	// air
	whoosh: (p, d = .7) => { const k = d * .55; return filt(noise(d, 23), 'bp', t => (260 + 2100 * Math.exp(-(((t - k) / (d * .2)) ** 2))) * p, 1.1).map((x, i) => x * Math.exp(-(((i / R - k) / (d * .22)) ** 2))); },
	swish: (p, d = .32) => { const k = d * .5; return filt(noise(d, 25), 'bp', t => (1300 + 3800 * Math.exp(-(((t - k) / (d * .25)) ** 2))) * p, 1.3).map((x, i) => x * Math.exp(-(((i / R - k) / (d * .2)) ** 2))); },
	air: (p, d = 1.6) => filt(noise(d, 27), 'bp', t => (300 + 500 * Math.sin(Math.PI * t / d)) * p, .8).map((x, i) => x * Math.sin(Math.PI * i / R / d) ** 2),
	puff: (p) => env(filt(noise(.4, 29), 'lp', t => 300 + 2600 * Math.exp(-t * 16) * p), .006, .07),
	flap: (p) => sum([env(filt(noise(.14, 33), 'lp', 900 * p), .012, .03)], [env(filt(noise(.14, 34), 'lp', 700 * p), .012, .03), .8, .11], [env(filt(noise(.14, 35), 'lp', 800 * p), .012, .03), .6, .22]),
	// building up and letting go
	riser: (p, d = 1.5) => sum([filt(noise(d, 37), 'bp', t => (200 + 4200 * rise(t, d, 2.2)) * p, 1.6).map((x, i) => x * rise(i / R, d, 1.8))], [tone(d, t => (90 + 360 * rise(t, d, 2)) * p, 'saw').map((x, i) => x * .16 * rise(i / R, d, 2)), 1]),
	reverse: (p, d = 1.2) => struck(520 * p, BELL, d).reverse().map((x, i, a) => x * Math.min(1, (a.length - i) / 240)),
	fall: (p, d = .8) => env(tone(d, t => (880 * Math.exp(-t * 3.2) + 90) * p, 'tri'), .01, d * .5),
	zip: (p, d = .25) => env(tone(d, t => (300 + 2400 * (t / d) ** 1.6) * p, 'tri'), .008, d * .7).map((x, i) => x * (1 - i / R / d)),
	// character
	boing: (p, d = .6) => env(tone(d, t => (190 + 90 * Math.exp(-t * 4) * Math.sin(TAU * 13 * t) + 60 * Math.exp(-t * 9)) * p, 'tri'), .004, .17),
	squeak: (p, d = .22, v) => env(tone(d, t => (1150 + 420 * Math.sin(Math.PI * t / d) + 40 * Math.sin(TAU * 31 * t)) * p * (1 + v * .1), 'tri'), .02, .09).map((x, i) => x * Math.sin(Math.PI * clamp(i / R / d)) ** .5),
	chirp: (p, d, v) => sum(...[0, .09, .17].map((o, i) => [env(tone(.08, t => (2300 + i * 260 + 1500 * t / .08) * p), .008, .03), .8, o])),
	robot: (p, d, v) => sum(...[0, .1, .2, .28].map((o, i) => [env(tone(.085, hz(76 + [0, 7, 3, 12][(i + Math.round(v * 3)) % 4]) * p, 'square'), .004, .05), .35, o])),
	servo: (p, d = .4) => filt(tone(d, t => (210 + 190 * Math.sin(Math.PI * t / d)) * p, 'saw'), 'bp', 1500 * p, 1.2).map((x, i) => x * .8 * Math.min(1, i / 900, (d * R - i) / 900)),
	purr: (p, d = 1) => filt(noise(d, 41), 'lp', 420 * p).map((x, i) => x * (.5 + .5 * Math.sin(TAU * 24 * i / R)) * Math.sin(Math.PI * i / R / d)),
	// water
	drip: (p, d, v) => env(tone(.16, t => (900 + 1400 * clamp(t / .05)) * p * (1 + v * .12)), .002, .03),
	splash: (p, d = 1.1) => sum([env(filt(noise(d, 43), 'bp', t => (900 + 2600 * Math.exp(-t * 7)) * p, .7), .006, d * .2)], [env(tone(.3, t => 90 + 80 * Math.exp(-t * 20)), .003, .06), .6], [grains(d, 90, r => env(tone(.05, (600 + r() * 1900) * p), .001, .008), 3, x => (1 - x) ** 1.5), .3, .08]),
	pour: (p, d = 1.6) => sum([filt(noise(d, 45), 'bp', t => (500 + 700 * t / d) * p, 1.2).map((x, i) => x * .7 * Math.min(1, i / 3000, (d * R - i) / 5000))], [grains(d, 70, r => env(tone(.07, t => (350 + r() * 900 + 900 * t) * p), .002, .014), 7), .35]),
	// electricity and light
	switch: (p) => sum([env(filt(noise(.04, 2), 'bp', 3000 * p, 2), .0003, .005)], [struck(1200 * p, WOOD, .2), .5, .002], [env(tone(.5, 118, 'saw'), .05, .12), .07, .03]),
	buzz: (p, d = .8) => filt(tone(d, 100 * p, 'saw'), 'bp', 900, .6).map((x, i) => x * Math.min(1, i / 400, (d * R - i) / 2000) * (.75 + .25 * Math.sin(TAU * 50 * i / R))),
	spark: (p) => sum([grains(.5, 240, r => env(filt(noise(.006, r() * 999), 'hp', 2500 + r() * 5000), .0002, .0012), 11, x => (1 - x) ** 2)], [env(filt(noise(.08, 12), 'hp', 3500), .0003, .012), .8]),
	power: (p, d = 1) => sum([filt(tone(d, t => (55 + 110 * clamp(t / .5) ** .6) * p, 'saw'), 'lp', t => 200 + 1900 * clamp(t / .5)).map((x, i) => x * .7 * Math.min(1, i / 1500, (d * R - i) / (R * .4)))], [env(filt(noise(.03, 2), 'hp', 2500), .0003, .005), .6]),
	laser: (p) => env(tone(.35, t => (2600 * Math.exp(-t * 13) + 160) * p, 'saw'), .002, .08),
	// the moment itself
	chime: (p) => sum(...[0, 7, 12, 16].map((n, i) => [struck(hz(76 + n) * p, [[1, 1, .9], [2, .25, .5], [3.01, .12, .25]], 2.6), .5, i * .055])),
	sparkle: (p, d = 1) => { const r = rng(5), N = [0, 2, 4, 7, 9, 12, 14, 16, 19]; return sum(...Array.from({ length: 14 }, (_, i) => [struck(hz(84 + N[Math.floor(r() * 9)]) * p, [[1, 1, .25], [2.76, .3, .1]], .9), .2 + r() * .3, i / 14 * d])); },
	success: (p) => sum(...[0, 4, 7, 12].map((n, i) => [struck(hz(72 + n) * p, [[1, 1, .5], [2, .4, .3], [4, .15, .12]], 1.8), .6, i * .085])),
	swell: (p, d = 2) => { const c = [0, 7, 12, 16].map((n, i) => filt(tone(d, hz(48 + n) * p * (1 + i * .0015), 'saw'), 'lp', t => 250 + 1900 * Math.sin(Math.PI * clamp(t / d)))); return make(d, (t, i) => c.reduce((s, x) => s + x[i], 0) * .2 * Math.sin(Math.PI * t / d) ** 1.3); },
	hit: (p) => sum([SOUNDS.boom(p), .9], [sum(...[0, 7, 12].map(n => [filt(env(tone(1.6, hz(36 + n) * p, 'saw'), .003, .4), 'lp', t => 200 + 2600 * Math.exp(-t * 5)), .3])), .8]),
	// bigger events
	thunder: (p) => sum([env(filt(noise(.3, 51), 'hp', 700), .001, .04), .5], [env(filt(noise(3.5, 53), 'lp', t => 90 + 900 * Math.exp(-t * 2.5)), .01, .9).map((x, i) => x * (.6 + .4 * Math.sin(i / R * 21) * Math.sin(i / R * 7.3))), 1.6]),
	engine: (p, d = 2) => filt(drive(sum([tone(d, t => (62 + 3 * Math.sin(t * 9)) * p, 'saw')], [tone(d, t => 93 * p, 'square'), .4], [filt(noise(d, 55), 'lp', 400), .6]), 1.5), 'lp', 1100).map((x, i) => x * (.7 + .3 * Math.sin(TAU * 15.5 * p * i / R)) * Math.min(1, i / 3000, (d * R - i) / 6000)),
	horn: (p) => sum(...[0, .22].map((o, i) => [filt(tone(i ? .32 : .14, 415 * p, 'saw'), 'bp', 1000 * p, 1.5).map((x, n, a) => x * Math.min(1, n / 300, (a.length - n) / 700)), 1, o])),
	moan: (p, d = 3) => filt(sum([tone(d, t => (78 + 50 * Math.sin(Math.PI * t / d) + 3 * Math.sin(t * 27)) * p, 'saw')], [tone(d, t => (156 + 100 * Math.sin(Math.PI * t / d)) * p, 'tri'), .7]), 'lp', t => 300 + 500 * Math.sin(Math.PI * t / d)).map((x, i) => x * Math.sin(Math.PI * i / R / d) ** .8),
	heartbeat: (p) => sum([env(tone(.3, t => (44 + 40 * Math.exp(-t * 30)) * p), .004, .06)], [env(tone(.3, t => (40 + 30 * Math.exp(-t * 30)) * p), .004, .05), .7, .2]),
};
const RECORDED = { card: 5, paper: 4, rip: 3, book: 3, cloth: 3, slide: 4, key: 6, mouse: 2, click: 4, toggle: 4, pin: 3, shutter: 1, map: 2 }, FILES = { paper: 'page', toggle: 'switch' };

/* ---------- places that sound all the time. Every one repeats without a seam ---------- */
const AMBIENCE = {
	room: (d) => filt(noise(d, 61), 'lp', 260), wind: (d, L) => filt(noise(d, 63), 'bp', t => 330 + 170 * Math.sin(TAU * t / L) + 90 * Math.sin(TAU * 3 * t / L + 1), 1.3).map((x, i) => x * (.65 + .35 * Math.sin(TAU * 2 * i / R / L + 2)) * 1.6),
	rain: (d) => sum([filt(noise(d, 65), 'hp', 1800), .22], [filt(noise(d, 66), 'lp', 500), .25], [grains(d, 220, r => env(tone(.02, 1500 + r() * 3500), .0006, .003), 67), .18]),
	sea: (d, L) => filt(noise(d, 69), 'lp', t => 380 + 700 * (.5 + .5 * Math.sin(TAU * Math.max(1, Math.round(L / 6)) * t / L)) ** 2).map((x, i) => x * (.35 + .9 * (.5 + .5 * Math.sin(TAU * Math.max(1, Math.round(L / 6)) * i / R / L)) ** 2)),
	night: (d) => sum([filt(noise(d, 71), 'lp', 300), .5], [make(d, t => { const c = (t * 2.5) % 1; return c < .45 ? Math.sin(TAU * 4150 * t) * (.5 + .5 * Math.sin(TAU * 46 * t)) * Math.sin(Math.PI * c / .45) : 0; }), .06], [make(d, t => { const c = (t * 1.5 + .4) % 1; return c < .5 ? Math.sin(TAU * 4720 * t) * (.5 + .5 * Math.sin(TAU * 38 * t)) * Math.sin(Math.PI * c / .5) : 0; }), .03]),
	cafe: (d) => sum([grains(d, 15, r => env(filt(noise(.3, r() * 999), 'bp', 250 + r() * 700, 3), .06, .07), 73), .8], [filt(noise(d, 74), 'lp', 350), .35], [grains(d, 1.1, r => struck(2200 + r() * 1700, GLASS, .5), 75), .1]),
	fire: (d) => sum([filt(noise(d, 77), 'lp', 240), .7], [grains(d, 16, r => env(filt(noise(.03, r() * 999), 'bp', 700 + r() * 2600, 2), .0004, .004), 78), .8]),
	city: (d, L) => sum([filt(noise(d, 79), 'lp', t => 300 + 120 * Math.sin(TAU * t / L)), 1], [filt(noise(d, 80), 'bp', 900, .6), .08]),
	birds: (d) => sum([filt(noise(d, 81), 'lp', 500), .22], [grains(d, 1.6, r => { const f = 2600 + r() * 1800, n = .06 + r() * .1, k = r() > .5 ? 1 : -1; return env(tone(n * 2, t => f + k * 900 * t / n + 200 * Math.sin(TAU * 28 * t)), .01, n * .5); }, 82), .2]),
	space: (d, L) => sum([filt(noise(d, 83), 'lp', 130), 1.2], ...[41, 48, 53].map((m, i) => [make(d, t => Math.sin(TAU * Math.round(hz(m) * L) / L * t) * (.5 + .5 * Math.sin(TAU * (i + 1) * t / L + i * 2))), .12])),
	engine: (d, L) => filt(drive(make(d, t => { const f = Math.round(58 * L) / L; return 2 * ((t * f) % 1) - 1 + .5 * Math.sin(TAU * 2 * f * t); }), 1.4), 'lp', 420).map((x, i) => x * .7),
	underwater: (d, L) => sum([filt(noise(d, 85), 'lp', t => 180 + 80 * Math.sin(TAU * t / L)), 1.4], [grains(d, 5, r => env(tone(.1, t => 300 + r() * 600 + 2500 * t), .004, .02), 86), .12]),
};

/* ---------- music: written by rule for the exact length of the film ---------- */
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
const STYLES = {
	warm: { bpm: 84, key: 60, scale: MAJOR, chords: [1, 5, 6, 4], parts: ['pad', 'keys', 'bass'] },
	bounce: { bpm: 112, key: 62, scale: MAJOR, chords: [1, 6, 4, 5], parts: ['mallet', 'bass', 'clap', 'shaker', 'kick'] },
	pulse: { bpm: 120, key: 57, scale: MINOR, chords: [1, 6, 3, 7], parts: ['arp', 'bass', 'kick', 'hat', 'clap', 'pad'] },
	elegant: { bpm: 72, key: 63, scale: MAJOR, chords: [6, 4, 1, 5], parts: ['pad', 'harp', 'low'] },
	epic: { bpm: 96, key: 50, scale: MINOR, chords: [1, 6, 7, 1], parts: ['strings', 'taiko', 'low', 'brass'] },
	night: { bpm: 76, key: 58, scale: MINOR, chords: [1, 4, 6, 5], parts: ['keys', 'bass', 'softkick', 'snare', 'hat', 'pad'] },
	suspense: { bpm: 80, key: 48, scale: MINOR, chords: [1, 1, 6, 1], parts: ['low', 'ticks', 'strings'] },
	dhol: { bpm: 126, key: 57, scale: MINOR, chords: [1, 7, 6, 7], parts: ['dhol', 'bass', 'harp', 'clap', 'hat'] },
};
function music(style, T, loop, { bpm, key = 0, parts, seed = 1 } = {}) {
	const S = STYLES[style]; if (!S) throw Error(`There is no music style "${style}". Use ${Object.keys(STYLES).join(', ')}`);
	const want = bpm ?? S.bpm, bars = loop ? Math.max(1, Math.round(T * want / 240)) : Math.ceil(T * want / 240) + 1, B = loop ? T / bars / 4 : 60 / want, end = loop ? T : T - B * .5, tail = 4, L = new Float32Array(Math.round((T + tail) * R)), X = new Float32Array(L.length), r = rng(seed * 77), on = new Set(parts ?? S.parts);
	const note = (b, deg, oct = 0) => { const c = S.chords[b % 4] - 1 + deg, k = S.scale.length; return S.key + key + S.scale[((c % k) + k) % k] + 12 * (Math.floor(c / k) + oct); };
	const put = (t, a, g, pan = 0) => { if (t >= end - .02 || t < -1) return; const o = Math.round(t * R), l = g * Math.cos((pan + 1) * Math.PI / 4) * 1.3, q = g * Math.sin((pan + 1) * Math.PI / 4) * 1.3; for (let i = Math.max(0, -o); i < a.length && i + o < L.length; i++) { L[i + o] += a[i] * l; X[i + o] += a[i] * q; } };
	const memo = {}, once = (k, f) => memo[k] ??= f(), W = B * 4;
	const chord = (m, sec, f0, f1, at, sh = 'saw') => { const a = sum(...[-.06, .05].map(d => [tone(sec, hz(m + d), sh), .5])); return filt(a, 'lp', t => f0 + (f1 - f0) * Math.sin(Math.PI * clamp(t / sec))).map((x, i) => x * Math.min(1, i / R / at, (sec - i / R) / (sec * .35))); };
	const pluck = (m, d, bright = .5) => struck(hz(m), [[1, 1, d], [2, bright, d * .6], [3, bright * .4, d * .35], [4, bright * .2, d * .2]], Math.min(2.5, d * 4));
	const kick = once('k', () => drive(env(tone(.4, t => 50 + 170 * Math.exp(-t * 38)), .001, .1), 2.6)), hat = once('h', () => env(filt(noise(.08, 3), 'hp', 7500), .0005, .014)), clap = once('c', () => sum(...[0, .011, .023].map((o, i) => [env(filt(noise(.2, 5 + i), 'bp', 1500, 1), .0005, i === 2 ? .05 : .006), .6, o]))), low = once('t', () => sum([drive(env(tone(1.2, t => 54 + 75 * Math.exp(-t * 18)), .002, .22), 3.5)], [env(filt(noise(.3, 8), 'lp', 900), .001, .05), 1.5]));
	for (let b = 0; b < bars; b++) { const t0 = b * W, c = [0, 2, 4];
		const grow = loop ? 1 : .65 + .35 * clamp(b / Math.max(1, bars - 2));
		if (on.has('pad')) c.forEach((d, i) => put(t0 - .05, chord(note(b, d), W * 1.15, 350, 1300, .5), .09, (i - 1) * .5));
		if (on.has('strings')) c.forEach((d, i) => put(t0, chord(note(b, d, 1), W * 1.1, 500, 2200 * grow, .35), .085 * grow, (i - 1) * .6));
		if (on.has('brass') && b >= (loop ? 0 : Math.floor(bars / 2))) c.forEach((d, i) => put(t0, chord(note(b, d, 1), W * .9, 300, 3000, .08), .07, (i - 1) * .3));
		if (on.has('low')) put(t0, chord(note(b, 0, -1), W * 1.05, 180, 420, .2), .28);
		if (on.has('keys')) [[0, 0], [0, 2], [0, 4], [1.5, 7], [2.5, 4], [3.25, 2]].forEach(([q, d]) => put(t0 + q * B + r() * .012, pluck(note(b, d, 1), .7, .3), q ? .1 : .085, r() * .5 - .25));
		if (on.has('harp')) for (let i = 0; i < 8; i++) put(t0 + i * B / 2 + r() * .008, pluck(note(b, [0, 2, 4, 7, 9, 7, 4, 2][i], 1), .5, .35), .1, (i / 7 - .5) * .9);
		if (on.has('mallet')) [[0, 0], [.75, 4], [1.5, 7], [2, 4], [2.75, 2], [3.5, 4]].forEach(([q, d]) => put(t0 + q * B, sum([pluck(note(b, d, 1), .22, .12)], [pluck(note(b, d, 2), .08, .1), .25]), .2, q / 4 - .4));
		if (on.has('arp')) for (let i = 0; i < 16; i++) put(t0 + i * B / 4, env(filt(tone(.22, hz(note(b, [0, 4, 7, 9, 7, 4, 2, 4][i % 8], 1)), 'saw'), 'lp', t => 400 + (1500 + 1500 * grow) * Math.exp(-t * 18)), .002, .06), .085, i % 2 ? .45 : -.45);
		if (on.has('bass')) (style === 'pulse' || style === 'dhol' ? [0, .5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, 1.5, 2.5]).forEach(q => put(t0 + q * B, env(filt(tone(.5, hz(note(b, 0, -2) + (S.key > 60 ? 0 : 12)), 'tri'), 'lp', 700), .004, .16), .3));
		for (let q = 0; q < 4; q++) { const t = t0 + q * B;
			if (on.has('kick')) put(t, kick, .36); if (on.has('softkick') && (q === 0 || q === 2)) put(t + (q === 2 ? B * .5 : 0), kick, .3); if (on.has('snare') && q % 2) put(t, clap, .11); if (on.has('clap') && q % 2) put(t, clap, .17);
			if (on.has('hat')) { put(t + B / 2, hat, .09, .3); if (style !== 'night') put(t + B * .75, hat, .04, .3); } if (on.has('shaker')) for (let i = 0; i < 4; i++) put(t + i * B / 4, hat, i === 2 ? .05 : .022, -.35); if (on.has('ticks')) put(t, SOUNDS.tick(.8, 0, q / 4), .06, q % 2 ? .4 : -.4);
			if (on.has('taiko') && (q === 0 || q === 2 || q === 3 && b % 2)) put(t, low, q ? .3 : .48, q === 3 ? .2 : 0); }
		if (on.has('dhol')) [[0, 1], [.5, 0], [.75, 0], [1, 1], [1.5, 0], [2, 1], [2.25, 0], [2.5, 0], [3, 1], [3.5, 0], [3.75, 0]].forEach(([q, k]) => put(t0 + q * B, k ? once('dh', () => drive(env(tone(.4, t => 62 + 70 * Math.exp(-t * 30)), .001, .1), 2)) : once('dt', () => sum([struck(330, [[1, 1, .05], [1.6, .6, .04], [2.4, .4, .03]], .25)], [env(filt(noise(.05, 4), 'bp', 2200), .0005, .01), .5])), k ? .42 : .2, k ? 0 : .3)); }
	if (!loop) { const t = end; [0, 2, 4, 7].forEach((d, i) => { const a = pluck(S.key + key + S.scale[d % 7] + 12 * Math.floor(d / 7) + (S.key < 55 ? 12 : 0), 1.1, .3), o = Math.round(t * R); for (let j = 0; j < a.length && o + j < L.length; j++) { L[o + j] += a[j] * .12; X[o + j] += a[j] * .12; } }); }
	return [L, X];
}

/* ---------- the mix ---------- */
const ROOMS = { dry: 0, small: .35, room: .7, hall: 2.2, cave: 3.2, outside: .25 };
function space(ctx, sec) { const b = ctx.createBuffer(2, Math.max(1, sec * 1.3 * R), R); for (let c = 0; c < 2; c++) { let a = noise(sec * 1.3, 90 + c); a = filt(a, 'lp', t => 6500 * Math.exp(-t / sec * 1.6) + 500); const d = b.getChannelData(c); for (let i = 0; i < a.length; i++) d[i] = a[i] * Math.exp(-i / R / sec * 4.5) * (i < 300 ? i / 300 : 1); } return b; }
const files = {}, decode = async (ctx, url, name) => files[url] ??= fetch(url).then(async r => { if (!r.ok) throw Error(`The sound file ${name} was not found`); try { return await ctx.decodeAudioData(await r.arrayBuffer()); } catch { throw Error(`The sound file ${name} could not be read. Use .mp3, .wav, .m4a or .ogg`); } });
export const names = { sounds: [...Object.keys(SOUNDS), ...Object.keys(RECORDED)].sort(), ambience: Object.keys(AMBIENCE), music: Object.keys(STYLES) };

/** Plays a show's sound list into a WAV file. In a loop everything that rings past the end is heard again at the start. */
export async function mix(show, path) {
	const T = show.duration, loop = !!show.loop, turns = loop ? 2 : 1, ctx = new OfflineAudioContext(2, Math.ceil(T * turns * R), R), out = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), verb = ctx.createConvolver(), room = show.room ?? 'room'; if (!(room in ROOMS)) throw Error(`There is no room "${room}". Use ${Object.keys(ROOMS).join(', ')}`);
	const limit = ctx.createDynamicsCompressor(); Object.assign(limit.threshold, { value: -10 }); limit.ratio.value = 4; limit.attack.value = .004; limit.release.value = .14; out.connect(limit); limit.connect(ctx.destination); dry.connect(out); if (ROOMS[room]) { verb.buffer = space(ctx, ROOMS[room]); wet.gain.value = room === 'hall' || room === 'cave' ? .55 : .38; wet.connect(verb); verb.connect(out); }
	const buffer = (l, r = l) => { const b = ctx.createBuffer(2, l.length, R); b.copyToChannel(Float32Array.from(l), 0); b.copyToChannel(Float32Array.from(r), 1); return b; };
	const play = (b, t, { gain = 1, pan = 0, rate = 1, send = .25, to = dry, fadeIn = 0, fadeOut = 0, dur, from = 0 } = {}) => { for (let n = 0; n < turns; n++) { const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), at = t + n * T; s.buffer = b; s.playbackRate.value = rate; p.pan.value = clamp(pan, -1, 1); g.gain.value = gain; const len = dur ?? (b.duration - from) / rate; if (fadeIn) { g.gain.setValueAtTime(0, Math.max(0, at)); g.gain.linearRampToValueAtTime(gain, at + fadeIn); } if (fadeOut) { g.gain.setValueAtTime(gain, Math.max(0, at + len - fadeOut)); g.gain.linearRampToValueAtTime(0, at + len); } s.connect(g); g.connect(p); p.connect(to); if (send) { const w = ctx.createGain(); w.gain.value = send; p.connect(w); w.connect(wet); } const late = Math.max(0, -at); s.start(Math.max(0, at), from + late * rate, dur); } };
	const duck = ctx.createGain(); duck.connect(out);      // music steps back a little under each strong sound
	const used = {}, cues = [...show.sound ?? []].sort((a, b) => a.t - b.t);
	for (const q of cues) {
		const { t, s, file, gain = .6, pitch = 1, pan = 0, dur, far = 0 } = q, g = gain * (1 - far * .5), send = .15 + far * .6;
		if (file) { play(await decode(ctx, path + file, file), t, { gain, pan, rate: pitch, send: q.send ?? 0, dur, from: q.from ?? 0, fadeIn: q.fadeIn, fadeOut: q.fadeOut }); continue; }
		const n = used[s] = (used[s] ?? -1) + 1;
		if (RECORDED[s]) { const k = n % RECORDED[s] + 1; play(await decode(ctx, new URL(`../sounds/${FILES[s] ?? s}${k}.ogg`, location.href).href, s), t, { gain: g * 1.1, pan, rate: pitch, send }); continue; }
		if (!SOUNDS[s]) throw Error(`There is no sound called "${s}". Use one of: ${names.sounds.join(', ')}`);
		const a = level(SOUNDS[s](pitch, dur, (n * .618) % 1)), lead = { whoosh: .55 * (dur ?? .7), swish: .5 * (dur ?? .32), riser: dur ?? 1.5, reverse: dur ?? 1.2 }[s] ?? 0;      // these arrive at t instead of starting there
		play(buffer(a), t - lead, { gain: g, pan, send });
	}
	for (const q of [show.ambience].flat().filter(Boolean)) {
		const { s, file, gain = .18, from: q0 = 0, to: q1 = T } = typeof q === 'string' ? { s: q } : q, x = .6, part = q0 > 0 || q1 < T ? { from: q0, dur: q1 - q0, fadeIn: Math.min(.5, (q1 - q0) / 3), fadeOut: Math.min(.5, (q1 - q0) / 3) } : {};
		if (file) { const b = await decode(ctx, path + file, file); for (let t = 0; t < T; t += b.duration - x) play(b, t, { gain, send: 0, fadeIn: t ? x : .05, fadeOut: x }); continue; }
		if (!AMBIENCE[s]) throw Error(`There is no ambience "${s}". Use ${names.ambience.join(', ')}`);
		const make2 = seed => { const a = level(AMBIENCE[s](T + x, T), .7), n = Math.round(T * R), m = Math.round(x * R), o = a.slice(0, n); if (loop) for (let i = 0; i < m && i < n; i++) { const k = i / m; o[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } else for (let i = 0; i < m; i++) { o[i] *= i / m; o[n - 1 - i] *= i / m; } return o; }, a = make2(), sh = Math.round(.013 * R), b = loop ? a.map((_, i) => a[(i + sh) % a.length]) : a.map((_, i) => a[Math.min(a.length - 1, i + sh)]); play(buffer(a, b), q0, { gain, send: 0, ...part });
	}
	if (show.music) {
		const m = typeof show.music === 'string' ? { style: show.music } : show.music, gain = m.gain ?? .5; duck.gain.value = 1;
		for (let n = 0; n < turns; n++) for (const q of cues) if ((q.gain ?? .6) >= .6 && !['riser', 'swell'].includes(q.s)) { const t = q.t + n * T; duck.gain.setTargetAtTime(.62, Math.max(0, t - .02), .015); duck.gain.setTargetAtTime(1, t + .12, .18); }
		if (m.file) { const b = await decode(ctx, path + m.file, m.file); play(b, 0, { gain, send: 0, to: duck, from: m.from ?? 0, dur: m.until ?? T, fadeIn: loop ? 0 : .05, fadeOut: loop || m.until ? .05 : Math.min(1.2, T * .2) }); }
		else { const [l, r] = music(m.style, T, loop, m); let pk = 1e-6; for (const a of [l, r]) for (const v of a) pk = Math.max(pk, Math.abs(v)); for (const a of [l, r]) for (let i = 0; i < a.length; i++) a[i] *= .8 / pk; play(buffer(l, r), 0, { gain, send: .12, to: duck, ...m.until ? { dur: m.until, fadeOut: .04 } : {} }); }
	}
	const b = await ctx.startRendering(), n = Math.round(T * R), from = loop ? n : 0, l = b.getChannelData(0).slice(from, from + n), r = b.getChannelData(1).slice(from, from + n);
	if (!loop) { const f = Math.round(Math.min(.35, T * .1) * R); for (let i = 0; i < f; i++) { const k = i / f; l[n - 1 - i] *= k; r[n - 1 - i] *= k; } } return wav(l, r);
}
function wav(l, r) { const d = new DataView(new ArrayBuffer(44 + l.length * 4)), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); d.setUint32(4, 36 + l.length * 4, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, R, true); d.setUint32(28, R * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, l.length * 4, true); for (let i = 0; i < l.length; i++) { d.setInt16(44 + i * 4, clamp(l[i], -1, 1) * 32767, true); d.setInt16(46 + i * 4, clamp(r[i], -1, 1) * 32767, true); } return d.buffer; }
/** One named sound, ambience or music style to listen to. */
export async function demo([name]) { if (STYLES[name]) return mix({ duration: 12, music: { style: name, gain: .9 } }, ''); if (AMBIENCE[name] && !SOUNDS[name]) return mix({ duration: 6, ambience: { s: name, gain: .8 } }, ''); return mix({ duration: 4, sound: [{ t: 1.5, s: name, gain: .9 }] }, ''); }
