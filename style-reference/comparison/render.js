const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
(async () => {
  const dir = __dirname;
  const data = fs.readFileSync(path.join(dir, 'data.json'), 'utf8');
  fs.writeFileSync(path.join(dir, 'page.html'), fs.readFileSync(path.join(dir, 'ui.html'), 'utf8').replace('__DATA__', data));
  const mode = process.argv[2] || 'test';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'page.html'));
  await page.evaluate(() => document.fonts.ready);
  if (mode === 'chips') {
    await page.evaluate(() => window.__build(true));
    await page.screenshot({ path: path.join(dir, 'chips.png'), omitBackground: true });
  } else if (mode === 'test') {
    await page.evaluate(() => window.__build(false));
    for (const t of process.argv.slice(3).map(Number)) {
      await page.evaluate(t => window.__render(t), t);
      await page.screenshot({ path: path.join(dir, `test_${t}.png`) });
    }
  } else {
    await page.evaluate(() => window.__build(false));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '30', '-i', '-',
      '-c:v', 'ffv1', '-pix_fmt', 'yuv444p', path.join(dir, 'ui.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = 450;
    for (let i = 0; i < N; i++) {
      await page.evaluate(t => window.__render(t), i / 30);
      const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 90 === 0) console.log('frame', i);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
