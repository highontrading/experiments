// v3: renders the "video does what she says" edit frame by frame in headless Chromium.
// usage: node v3/render3.js <story.json> <outDir> [workers] [times csv]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const story = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const out = process.argv[3];
  const workers = parseInt(process.argv[4] || "4", 10);
  const only = process.argv[5] ? process.argv[5].split(",").map(Number) : null;
  fs.mkdirSync(out, { recursive: true });
  const frames = only ? only.map(t => Math.round(t * story.fps)) : [...Array(story.N).keys()];
  const browser = await chromium.launch();
  const url = "file://" + path.resolve(__dirname, "comp3.html");
  let next = 0, done = 0;
  const t0 = Date.now();
  async function worker() {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on("pageerror", e => console.error("PAGE ERROR", e.message));
    await page.addInitScript(c => { window.CFG = c; }, story);
    await page.goto(url);
    await page.evaluate(() => window.ready);
    while (next < frames.length) {
      const f = frames[next++];
      await page.evaluate(t => window.renderAt(t), f / story.fps);
      await page.screenshot({ path: path.join(out, `${String(f + 1).padStart(5, "0")}.${only ? "png" : "jpg"}`), ...(only ? {} : { type: "jpeg", quality: 97 }) });
      done++;
      if (done % 100 === 0) console.log(`${done}/${frames.length} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await page.close();
  }
  await Promise.all([...Array(workers)].map(worker));
  await browser.close();
  console.log(`rendered ${done} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
