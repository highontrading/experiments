// usage: node stills.js page.html w h t1 t2 ... -> writes still_<page>_<t>.png
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [page, w, h, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, page));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
  for (const t of ts) {
    await p.evaluate((t) => window.render(+t), t);
    await p.screenshot({ path: path.resolve(__dirname, 'stills', `${page.replace('.html', '')}_${t}.png`) });
  }
  if (errs.length) console.log('ERRORS:', errs.join('\n'));
  await b.close();
})();
