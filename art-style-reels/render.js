// Render one style frame by frame with headless Chromium.
//   node render.js <style>                    360 frames -> build/<style>/frames/
//   node render.js <style> --times 1,3.5,8    stills -> build/<style>/stills/
//   node render.js <style> --from 1 --to 90   a frame range
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const style = args[0];
if (!style || style.startsWith("--")) { console.error("usage: node render.js <style> [--times a,b] [--from n --to m]"); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FPS = 30, N = FPS * 12, B = path.join("build", style);

(async () => {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--allow-file-access-from-files"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
  page.on("console", (m) => console.log("page:", m.text()));
  await page.goto("file://" + path.join(__dirname, "stage.html") + "?style=" + encodeURIComponent(style));
  await page.waitForFunction(() => window.stageReady !== undefined);
  await page.evaluate(() => window.stageReady);
  console.log("stage:", JSON.stringify(await page.evaluate(() => window.stageInfo)));

  let jobs;
  if (opt("--times")) jobs = opt("--times").split(",").map((s) => ({ t: +s, file: `${B}/stills/t_${(+s).toFixed(2).padStart(5, "0")}.png` }));
  else { jobs = []; for (let f = +opt("--from", 1); f <= +opt("--to", N); f++) jobs.push({ t: (f - 1) / FPS, file: `${B}/frames/f${String(f).padStart(4, "0")}.png` }); }
  for (const dir of new Set(jobs.map((j) => path.dirname(j.file)))) fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
  const canvas = await page.$("#c"), t0 = Date.now();
  for (const [i, j] of jobs.entries()) {
    await page.evaluate((t) => window.renderAt(t), j.t);
    await canvas.screenshot({ path: path.join(__dirname, j.file) });
    if (i % 30 === 0) console.log(`${i + 1}/${jobs.length}  t=${j.t.toFixed(2)}  ${((Date.now() - t0) / (i + 1)).toFixed(0)} ms/frame`);
  }
  await browser.close();
  console.log(`done: ${jobs.length} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
})();
