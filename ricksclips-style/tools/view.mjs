// Look at sets from debug cameras:  node tools/view.mjs projects/<slug>/web views.json outdir
// views.json: [{name, set, light, pos:[x,y,z], look:[x,y,z], fov, f}]   (positions are WORLD coords)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [, , web, vfile, out = 'views'] = process.argv; fs.mkdirSync(out, { recursive: true });
const views = JSON.parse(fs.readFileSync(vfile, 'utf8')); const root = path.resolve(web);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
for (const v of views) { const t0 = Date.now();
  const d = await pg.evaluate((v) => { if (v.frame !== undefined) window.renderFrame(v.frame); else window.renderView(v); if (v.js) console.log(String(eval(v.js))); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, v);
  fs.writeFileSync(path.join(out, (v.name || 'v') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log(v.name, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
await b.close(); srv.close();
