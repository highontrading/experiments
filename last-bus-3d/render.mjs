#!/usr/bin/env node
/**
 * Render frames of the scene in headless Chromium.
 *
 *   node render.mjs --out frames                       every frame
 *   node render.mjs --out look --frames 40,120,200     chosen frames
 *   node render.mjs --out frames --range 0:119         a range, inclusive
 *   node render.mjs --page studio.html --query who=pinu --out look --frames 0   a character on their own
 *   options: --width 1080  --samples 16  --view '{"eye":[..],"target":[..],"fov":40}'
 *
 * Frames that already exist are skipped, so an interrupted render can be resumed.
 * Without a GPU, run it under `xvfb-run -a` so Chromium can use Mesa's faster software renderer.
 */
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).join('\n').split(/^--/m).filter(Boolean)
	.map(a => { const [k, ...v] = a.trim().split('\n'); return [k, v.join(' ') || true]; }));
const root = import.meta.dirname, out = resolve(args.out ?? 'frames');
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(join(execSync('npm root -g').toString().trim(), 'playwright')); }

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.gltf': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => {
	const url = decodeURIComponent(new URL(req.url, 'http://x').pathname), path = url.startsWith('/story/') ? normalize(join(root, '../village-under-the-lake', url.slice(7))) : normalize(join(root, url));
	if (!path.startsWith(normalize(join(root, '..'))) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end(); return; }
	res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const browser = await playwright.chromium.launch({
	args: ['--headless=new', '--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.setDefaultTimeout(0);
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.text().slice(0, 3000)); });
page.on('pageerror', e => { console.log('page error', e.message, e.stack?.slice(0, 600)); process.exitCode = 1; if (!started) process.exit(1); });
let started = false;
await page.goto(`http://127.0.0.1:${server.address().port}/${args.page ?? 'index.html'}?w=${args.width ?? 1080}${args.query ? '&' + args.query : ''}`);
await page.waitForFunction(() => window.READY || window.FAILED);
started = true;
const total = await page.evaluate(() => { if (window.FAILED) throw new Error(window.FAILED); return window.FILM.frames; });

let list = Array.from({ length: total }, (_, i) => i);
if (args.frames) list = args.frames.split(',').map(Number);
if (args.range) { const [a, b] = args.range.split(':').map(Number); list = list.slice(a, b + 1); }
mkdirSync(out, { recursive: true });
const view = args.view ? JSON.parse(args.view) : null;
if (args.prof) { const code = readFileSync(args.prof, "utf8"); console.log(await page.evaluate(code)); list = []; }
// The first picture a browser draws is slightly off in brightness, so it is drawn once for nothing.
const first = list.find(n => args.force || !existsSync(join(out, `${String(n).padStart(4, '0')}.jpg`)));
if (first !== undefined && +(args.samples ?? 16) > 6) await page.evaluate(([n, s, v]) => window.FILM.render(n, s, v).then(() => 0), [first, +(args.samples ?? 16), view]);
for (const n of list) {
	const file = join(out, `${String(n).padStart(4, '0')}.jpg`);
	if (existsSync(file) && !args.force) continue;
	const t = performance.now();
	const url = await page.evaluate(([n, s, v]) => window.FILM.render(n, s, v), [n, +(args.samples ?? 16), view]);
	writeFileSync(file + '.part', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
	renameSync(file + '.part', file);
	console.log(`frame ${n} ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close();
server.close();
