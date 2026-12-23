// Films the scene frame by frame, without needing a fast computer:  node film.js <shots.json> <out dir> <worker> <workers> [every]
// Every frame depends only on its number, so several workers can share the job.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , list, out, me = 0, many = 1, every = 1] = process.argv, ROOT = path.resolve(__dirname, '..'), THREE_DIR = process.env.THREE_DIR;
const spec = JSON.parse(fs.readFileSync(list)), TYPES = { html: 'text/html', js: 'text/javascript', jpg: 'image/jpeg', webp: 'image/webp', json: 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0);
  await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: spec.width, height: spec.height } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && console.log(m.text().slice(0, 800)));
  if (THREE_DIR) await p.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(THREE_DIR, r.request().url().split('three@0.187.0/')[1])) }));
  await p.route('https://fonts.g*/**', r => r.abort());
  await p.addInitScript(s => { window.LOW = { sky: s, full: 1, slow: 1, shadow: 4096 }; const q = window.requestAnimationFrame; window.requestAnimationFrame = f => window.HOLD ? 0 : q(f); }, spec.sky);
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.stage', null, { timeout: 120000 });
  await p.evaluate(fs.readFileSync(path.join(__dirname, 'director.js'), 'utf8'));
  await p.evaluate(s => director.setup(s), spec);
  const jobs = []; let n = 0; for (const s of spec.shots) for (let i = 0; i < Math.round(s.secs * spec.fps); i++, n++) if (n % every === 0) jobs.push([s, i, n]);
  const size = Math.ceil(jobs.length / many), mine = jobs.slice(me * size, (+me + 1) * size); fs.mkdirSync(out, { recursive: true }); // neighbours share a worker
  for (const [s, i, n] of mine) { const f = path.join(out, String(n).padStart(5, '0') + '.jpg'); if (fs.existsSync(f)) continue; const t = Date.now(), d = await p.evaluate(([s, i]) => director.shoot(s, i), [s, i]); fs.writeFileSync(f + '.part', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(f + '.part', f); console.log(me, n, s.name, ((Date.now() - t) / 1000).toFixed(1) + 's'); }
  await b.close(); srv.close();
})();
