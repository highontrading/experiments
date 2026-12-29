#!/usr/bin/env node
/**
 *   node render.mjs SCENE --frames 0,40,90 --width 432 --samples 4 --out build/look    chosen frames
 *   node render.mjs SCENE                                                              the whole film into build/SCENE
 *   options: --height 1080 (square)   --shard 0/2 (every second frame, to run two at once)   --force (draw again)
 * Frames that exist are skipped, so a stopped render goes on where it was.
 */
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const [scene, ...rest] = process.argv.slice(2), args = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) args[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[++i];
const root = import.meta.dirname, width = +(args.width ?? 1080), height = +(args.height ?? Math.round(width * 16 / 9 / 2) * 2), samples = +(args.samples ?? 12), out = resolve(args.out ?? `build/${scene}`);
const require = createRequire(import.meta.url); let playwright;
try { playwright = require('playwright'); } catch { playwright = require(join(execSync('npm root -g').toString().trim(), 'playwright')); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => {
	const path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
	if (!path.startsWith(root) || !existsSync(path) || !statSync(path).isFile()) return res.writeHead(404).end();
	res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await playwright.chromium.launch({ args: ['--headless=new', '--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); page.setDefaultTimeout(0);
const said = new Set();
page.on('console', m => {
	const text = m.text(); if (!['error', 'warning'].includes(m.type()) || /GPU stall|favicon|404|program not valid/.test(text)) return;
	const short = /Shader Error/.test(text) ? 'SHADER ' + (text.match(/ERROR: .*/g) ?? [text]).slice(0, 2).join(' | ') + '\n' + (text.match(/^> .*/m)?.[0].slice(0, 400) ?? '') : text.slice(0, 900);
	if (!said.has(short) && said.size < 6) { said.add(short); console.log(short); }
});
await page.goto(`http://127.0.0.1:${server.address().port}/page.html?scene=${scene}&w=${width}&h=${height}${args.query ? '&' + args.query : ''}`);
await page.waitForFunction(() => window.READY || window.FAILED);
const total = await page.evaluate(() => window.FAILED ? 0 : window.FILM.frames);
if (!total) { console.log('The scene did not load.'); await browser.close(); process.exit(1); }
let list = args.frames ? args.frames.split(',').map(Number) : Array.from({ length: total }, (_, i) => i);
if (args.shard) { const [a, b] = args.shard.split('/').map(Number); list = list.filter((_, i) => i % b === a); }
mkdirSync(out, { recursive: true });
let warm = false;
for (const n of list) {
	const file = join(out, `${String(n).padStart(4, '0')}.jpg`);
	if (existsSync(file) && !args.force) continue;
	if (!warm) { await page.evaluate(n => window.FILM.render(n, 1).then(() => 0), n); warm = true; }
	const t = performance.now(), url = await page.evaluate(([n, s]) => window.FILM.render(n, s), [n, samples]);
	writeFileSync(file + '.part', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); renameSync(file + '.part', file);
	console.log(`frame ${n} of ${total}  ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close();
