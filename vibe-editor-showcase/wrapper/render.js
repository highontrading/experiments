// Renders the comparison wrapper frame by frame with headless Chromium.
// usage: node render.js <cfg.json> <outDir> [workers]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const cfg = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const out = process.argv[3];
  const workers = parseInt(process.argv[4] || "3", 10);
  const only = process.argv[5] ? process.argv[5].split(",").map(Number) : null; // optional list of times (stills)
  fs.mkdirSync(out, { recursive: true });
  const total = Math.round(cfg.T * 30);
  const frames = only ? only.map(t => Math.round(t * 30)) : [...Array(total).keys()];
  const browser = await chromium.launch();
  const url = "file://" + path.resolve(__dirname, cfg.html || "stage.html");  // cfg.html picks another stage (e.g. stage5.html)
  let next = 0, done = 0;
  const t0 = Date.now();
  async function worker() {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.addInitScript(c => { window.CFG = c; }, cfg);
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    while (next < frames.length) {
      const f = frames[next++];
      await page.evaluate(t => window.renderAt(t), f / 30);
      await page.screenshot({ path: path.join(out, `${String(f + 1).padStart(5, "0")}.png`) });
      done++;
      if (done % 60 === 0) console.log(`${done}/${frames.length} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await page.close();
  }
  await Promise.all([...Array(workers)].map(worker));
  await browser.close();
  console.log(`rendered ${done} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
