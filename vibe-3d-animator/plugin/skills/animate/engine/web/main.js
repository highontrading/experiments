/* Runs inside the browser: asks the engine for work, draws or plays it, and sends the result back. */
const root = new URL('../../', location.href).href, worker = new URLSearchParams(location.search).get('w') ?? 0;
const send = (what, body) => fetch(`${root}post/${what}`, { method: 'POST', body });
const fail = e => { const m = e?.message ?? '', k = e?.stack ?? ''; return send('error', ((k.includes(m) ? k : m + '\n' + k) || String(e)).replaceAll(root, '')); };
const said = new Set();
for (const level of ['error', 'warn']) {
	const was = console[level].bind(console);
	console[level] = (...a) => {
		was(...a); let text = a.map(x => x?.stack ?? String(x)).join(' ');
		if (/GPU stall|program not valid|Multiple instances/.test(text)) return;
		if (/Shader Error/.test(text)) text = 'A material did not compile: ' + (text.match(/ERROR: .*/g) ?? [text.slice(0, 300)]).slice(0, 3).join(' | ') + ' ' + (text.match(/^> .*/m)?.[0].slice(0, 300) ?? '');
		text = text.replaceAll(root, '').slice(0, 600); if (said.has(text) || said.size > 7) return; said.add(text); send('log', text);
	};
}
addEventListener('unhandledrejection', e => fail(e.reason)); addEventListener('error', e => fail(e.error ?? e.message));

const job = await (await fetch(`${root}job`)).json();
const passes = { draft: 4, good: 12, best: 24 }[job.quality] ?? 12;

async function open(width, height) {
	let seed = 1; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;      // the same chance in every browser, so all frames belong to one film
	await Promise.all([...document.fonts].map(f => f.load()));      // lettering drawn before its font arrives would be wrong
	const [{ Film }, made] = await Promise.all([import('./film.js'), import(`${root}project/scene.js`)]);
	if (typeof made.default !== 'function') throw Error('scene.js needs "export default async film => ({ ... })"');
	const film = new Film(width, height, job.fps); film.path = `${root}project/`;
	const gl = film.renderer.getContext(); gl.canvas.addEventListener('webglcontextlost', () => fail('The graphics card stopped answering. Close other heavy apps, or render with --jobs 1.'));
	await film.load(made.default);
	return film;
}
const shrink = async (blob, w, h) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(await createImageBitmap(blob), 0, 0, w, h); return x; };
const pixels = async blob => (await shrink(blob, 48, 48)).getImageData(0, 0, 48, 48).data;
const apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };

const modes = {
	/** How long the film is, before any picture is drawn. */
	async facts() { const film = await open(job.width, job.height); await send('result', JSON.stringify({ duration: film.show.duration, frames: film.frames })); },
	async render() {
		const film = await open(job.width, job.height); await film.render(0, 1);
		for (;;) { const { n } = await (await fetch(`${root}next/${worker}`)).json(); if (n === undefined) break; await send(`frame/${n}`, await film.render(n, passes)); }
	},
	/** Chosen moments side by side on one sheet, or one large picture. */
	async look() {
		const film = await open(job.width, job.height), T = film.show.duration, last = film.frames - 1, at = job.times ?? Array.from({ length: job.count }, (_, i) => i * T / job.count);
		const list = at.map(t => Math.min(last, Math.max(0, Math.round(t * film.fps)))); await film.render(list[0], 1);
		if (job.single) return send('file', await film.render(list[0], passes));
		const w = film.width, h = film.height, cols = Math.min(list.length, film.shape === 'wide' ? 3 : film.shape === 'square' ? 4 : 6), c = new OffscreenCanvas(cols * (w + 8), Math.ceil(list.length / cols) * (h + 34)), x = c.getContext('2d');
		x.fillStyle = '#ddd'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#111'; x.font = '600 20px Inter, sans-serif';
		for (const [i, n] of list.entries()) { const X = i % cols * (w + 8), Y = Math.floor(i / cols) * (h + 34); x.drawImage(await createImageBitmap(await film.render(n, passes)), X, Y + 28); x.fillText(`${(n / film.fps).toFixed(2)} s`, X + 6, Y + 21); await send('beat'); }
		await send('file', await c.convertToBlob({ type: 'image/jpeg', quality: .9 }));
	},
	/** Finds the faults a person would notice only after waiting for the whole film. */
	async check() {
		const film = await open(job.width, job.height), s = film.show, T = s.duration, N = film.frames, warn = [], note = [];
		const mid = Math.floor(N / 2), first = await pixels(await film.render(mid, 1)); await film.render(0, 1); await film.render(N - 1, 1);
		if (apart(first, await pixels(await film.render(mid, 1))) > .6) warn.push('The same moment looks different when it is drawn again. Something adds up from frame to frame: work everything out from t alone.');
		const step = Math.max(1, Math.round(film.fps / 6)), moves = []; let was, stillFrom = null;
		for (let n = 0; n < N; n += step) {
			const p = await pixels(await film.render(n, 2)); let y = 0, black = 0, white = 0; for (let i = 0; i < p.length; i += 4) { const v = .21 * p[i] + .72 * p[i + 1] + .07 * p[i + 2]; y += v; black += v < 8; white += v > 250; } const q = p.length / 4, t = n / film.fps;
			moves.push({ t, light: y / q, black: black / q, white: white / q, move: was ? apart(p, was) : null }); was = p; await send('beat');
		}
		const say = (test, text) => { const l = moves.filter(test); if (l.length) warn.push(`${text} (${l.slice(0, 4).map(m => m.t.toFixed(1) + ' s').join(', ')}${l.length > 4 ? ', ...' : ''})`); };
		say(m => m.light < 14 && m.t > .2 && m.t < T - .3, 'Almost black'); say(m => m.white > .45, 'Nearly half the picture is burnt out to white');
		for (const m of moves) { if (m.move !== null && m.move < .12) stillFrom ??= m.t; else if (stillFrom !== null) { if (m.t - stillFrom > .7) warn.push(`Nothing moves from ${stillFrom.toFixed(1)} to ${m.t.toFixed(1)} s. Keep at least the camera drifting.`); stillFrom = null; } }
		if (s.loop) { const a = await pixels(await film.render(0, 1)), b = await pixels(await film.render(N - 1, 1)), c = await pixels(await film.render(1, 1)), jump = apart(a, b), usual = apart(a, c); note.push(`loop seam: ${jump.toFixed(2)} (a normal step is ${usual.toFixed(2)})`); if (jump > Math.max(1.2, usual * 2.5)) warn.push('The end does not meet the beginning, so the loop will jump.'); }
		const cues = s.sound ?? []; if (!cues.length && !s.music && !s.ambience) warn.push('The film has no sound.');
		const { names } = await import('./sound.js');
		for (const q of cues) { if (!(q.t >= 0 && q.t < T)) warn.push(`The sound "${q.s ?? q.file}" at ${q.t} s is outside the film.`); if (!q.file && !names.sounds.includes(q.s)) warn.push(`There is no sound called "${q.s}".`); }
		await send('result', JSON.stringify({ duration: T, frames: N, fps: film.fps, loop: !!s.loop, cues: cues.length, music: s.music?.style ?? s.music?.file ?? s.music ?? null, warn, note, triangles: film.renderer.info.render.triangles }));
	},
	async sound() {
		const film = await open(64, 64), { mix } = await import('./sound.js'); await send('file', await mix(film.show, film.path));
	},
	/** Listening copies of single sounds, used by `hear`. */
	async hear() { const { demo } = await import('./sound.js'); await send('file', await demo(job.names)); },
	async test() {
		const { Film } = await import('./film.js'), THREE = await import('three'), { mat } = await import('./kit.js');
		const film = new Film(job.width, job.height, 24), gl = film.renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
		await film.load(async () => { const scene = new THREE.Scene(), m = new THREE.Mesh(new THREE.TorusKnotGeometry(1, .35, 300, 40), mat({ color: 0xff5a1f, rough: .3, clearcoat: 1 })); m.castShadow = m.receiveShadow = true; const f = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-1.57), mat({ color: 0xdddddd })); f.position.y = -1.6; f.receiveShadow = true; scene.add(m, f); return { duration: 1, scene, sky: { intensity: 3, radius: 4 }, camera: () => ({ eye: [0, 1, 7], target: [0, 0, 0] }) }; });
		await film.render(0, 1); const p = await pixels(await film.render(1, 2)), t = performance.now(), n = job.software ? 1 : 4; for (let i = 0; i < n; i++) await film.render(2 + i, 12);
		await send('result', JSON.stringify({ gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown', seconds: (performance.now() - t) / 1000 / n, ok: p.some((v, i) => i % 4 === 0 && v > 90 && p[i + 2] < 70) }));
	},
};
try { await modes[job.mode](); await send('done/' + worker); } catch (e) { fail(e); }
