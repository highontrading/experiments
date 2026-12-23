#!/usr/bin/env node
/**
 * Render frames of the scene in headless Chromium.
 *
 *   node render.mjs --out frames                       every frame
 *   node render.mjs --out look --frames 40,120,200     chosen frames
 *   node render.mjs --out frames --range 0:119         a range, inclusive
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
	const path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
	if (!path.startsWith(root) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end(); return; }
	res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const browser = await playwright.chromium.launch({
	args: ['--headless=new', '--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.setDefaultTimeout(0);
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.text().slice(0, 3000)); });
page.on('pageerror', e => console.log('page error', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?w=${args.width ?? 1080}`);
await page.waitForFunction(() => window.READY || window.FAILED);
const total = await page.evaluate(() => { if (window.FAILED) throw new Error(window.FAILED); return window.FILM.frames; });

let list = Array.from({ length: total }, (_, i) => i);
if (args.frames) list = args.frames.split(',').map(Number);
if (args.range) { const [a, b] = args.range.split(':').map(Number); list = list.slice(a, b + 1); }
mkdirSync(out, { recursive: true });
const view = args.view ? JSON.parse(args.view) : null;
await page.evaluate(()=>{const F=window.FILM,r=F.renderer,gl=r.getContext(),o=r.render.bind(r);window.T={};const px=new Uint8Array(4);r.render=(s,c)=>{const t=performance.now();o(s,c);const h=s.isScene?(s===F.scene?(c.far<1?'shadow':r.clippingPlanes.length?'mirror':'main'):'rain'):'quad:'+(s.material.fragmentShader||'').length;gl.finish();const f=r.getRenderTarget();gl.readPixels(0,0,1,1,gl.RGBA,f&&f.texture.type!==1009?gl.FLOAT:gl.UNSIGNED_BYTE,f&&f.texture.type!==1009?new Float32Array(4):px);T[h]=(T[h]||0)+performance.now()-t}});for (const n of list) {
	const file = join(out, `${String(n).padStart(4, '0')}.jpg`);
	if (existsSync(file) && !args.force) continue;
	const t = performance.now();
	const url = await page.evaluate(([n, s, v]) => window.FILM.render(n, s, v), [n, +(args.samples ?? 16), view]);
	writeFileSync(file + '.part', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
	renameSync(file + '.part', file);
	console.log(`frame ${n} ${((performance.now() - t) / 1000).toFixed(1)} s`);
}
console.log(await page.evaluate(()=>[T,Object.assign({},FILM.renderer.info.render)]));await browser.close();
server.close();
