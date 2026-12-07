// Renders a page (style or comparison template) frame by frame with headless Chromium.
// usage: node studio/lib/render.js <page.html> <data.json> <outDir> [workers=4] [times csv -> PNG stills]
// The page gets the json as window.CFG and must define window.renderAt(t) and window.ready.
// Frame k (1-based) is written as outDir/00001.jpg ... (JPEG q95), or PNG for stills.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const page_ = path.resolve(process.argv[2]);
  const cfg = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
  const out = process.argv[4];
  const workers = parseInt(process.argv[5] || "4", 10);
  const only = process.argv[6] ? process.argv[6].split(",").map(Number) : null;
  fs.mkdirSync(out, { recursive: true });
  const N = cfg.N || Math.round(cfg.T * 30);
  const frames = only ? only.map(t => Math.min(N - 1, Math.round(t * 30))) : [...Array(N).keys()];
  const browser = await chromium.launch({ args: ["--disable-web-security", "--allow-file-access-from-files"] });
  let next = 0, done = 0, errors = 0;
  const t0 = Date.now();
  async function worker() {
    const page = await browser.newPage({ viewport: { width: cfg.W || 1080, height: cfg.H || 1920 }, deviceScaleFactor: 1 });
    page.on("pageerror", e => { errors++; if (errors < 6) console.error("PAGE ERROR", e.message); });
    page.on("console", m => { if (m.type() === "error" && errors++ < 6) console.error("CONSOLE", m.text()); });
    await page.addInitScript(c => { window.CFG = c; }, cfg);
    await page.goto("file://" + page_);
    await page.evaluate(() => window.ready);
    while (next < frames.length) {
      const f = frames[next++];
      await page.evaluate(t => window.renderAt(t), f / 30);
      await page.screenshot({ path: path.join(out, `${String(f + 1).padStart(5, "0")}.${only ? "png" : "jpg"}`), ...(only ? {} : { type: "jpeg", quality: 95 }) });
      done++;
      if (!only && done % 150 === 0) console.log(`${done}/${frames.length} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await page.close();
  }
  await Promise.all([...Array(workers)].map(worker));
  await browser.close();
  console.log(`rendered ${done} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s${errors ? `  (${errors} page errors)` : ""}`);
  if (errors) process.exitCode = 3;
})();
