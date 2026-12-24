#!/usr/bin/env node
/**
 * Run the speed test on a rented server, without a screen.
 *
 *   unzip last-bus-speed-test.zip -d speedtest && cd speedtest
 *   npm install playwright && npx playwright install --with-deps chromium
 *   node server-test.mjs            # NVIDIA card, through Vulkan
 *   xvfb-run -a node server-test.mjs --cpu     # processor only
 */
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = import.meta.dirname, cpu = process.argv.includes('--cpu');
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(join(execSync('npm root -g').toString().trim(), 'playwright')); }

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.gltf': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => {
	const path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html')));
	if (!path.startsWith(root) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end(); return; }
	res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const browser = await playwright.chromium.launch({ args: ['--headless=new', '--no-sandbox', '--ignore-gpu-blocklist',
	...(cpu ? ['--use-gl=angle', '--use-angle=gl'] : ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'])] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(0);
page.on('pageerror', e => console.log('page error:', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.click('#go');
await page.waitForFunction(() => window.RESULT);
console.log(await page.evaluate(() => window.RESULT));
if (process.argv.includes('--screenshot')) await page.screenshot({ path: '/tmp/speedtest.png' });
await browser.close();
server.close();
