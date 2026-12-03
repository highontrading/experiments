// Design sheet of a project's cast:  node tools/cast_sheet.mjs projects/<slug> out.jpg
// Draws every CAST entry (from <slug>_cast.js) with the locked renderer in web/toon.js (run tools/build_toon.py first).
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [, , proj, out = 'cast_sheet.jpg'] = process.argv;
const slug = path.basename(path.resolve(proj));
const castSrc = fs.readFileSync(path.join(proj, `${slug}_cast.js`), 'utf8');
const castObj = castSrc.slice(castSrc.indexOf('export const CAST') + 'export const CAST'.length).replace(/^\s*=\s*/, '').replace(/;\s*$/, '');
const root = path.resolve(proj, 'web');
const page = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#000"><canvas id="c"></canvas><script type="module">
import * as T from './toon.js';
const CAST = ${castObj};
const keys = Object.keys(CAST), cols = Math.min(5, keys.length), rows = Math.ceil(keys.length / cols), CW = 420, CH = 760;
const c = document.getElementById('c'); c.width = cols * CW; c.height = rows * CH; const g = c.getContext('2d');
g.fillStyle = '#efc35c'; g.fillRect(0, 0, c.width, c.height);
keys.forEach((k, i) => { const e = CAST[k], x = (i % cols) * CW + CW / 2, y = Math.floor(i / cols) * CH + CH - 110;
  g.save(); g.translate(x, y); g.scale(0.62, 0.62); T.rick(g, e.o, e.opts || {}); g.restore();
  g.fillStyle = '#2b1f1c'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText(e.name || k, x, y + 70); });
window.done = true;
</script></body></html>`;
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__sheet.html') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end(page); }
  const p = path.join(root, u); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2100, height: 2300 } });
pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('PAGE', m.text()));
await pg.goto(`http://localhost:${srv.address().port}/__sheet.html`); await pg.waitForFunction(() => window.done, null, { timeout: 60000 });
const d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.92));
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', out);
await b.close(); srv.close();
