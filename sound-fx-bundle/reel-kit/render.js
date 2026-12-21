// Render a timeline-layout reel frame by frame with headless Chromium (Playwright).
//   node ../reel-kit/render.js <reel dir>                 every frame -> <reel>/build/frames/
//   node ../reel-kit/render.js <reel dir> --times 1,2.5   stills -> <reel>/build/stills/
//   --workers N (default 4)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const REEL = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const B = (f) => path.join(REEL, "build", f);
const TL = JSON.parse(fs.readFileSync(B("timeline.json")));
const M = JSON.parse(fs.readFileSync(B("meters.json")));
const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "dist", "SOUND FX", "sounds.json")));
const PEAKS = Object.fromEntries(LIB.sounds.map((s) => [s.id, s.peaks]));
const SCENES = fs.readFileSync(path.join(REEL, "scenes.js"), "utf8");
const N = Math.round(TL.dur * TL.fps);

let jobs;
if (opt("--times")) jobs = opt("--times").split(",").map((s) => ({ t: +s, file: B(`stills/t_${(+s).toFixed(2).padStart(6, "0")}.png`) }));
else jobs = Array.from({ length: N }, (_, f) => ({ t: f / TL.fps, file: B(`frames/f${String(f + 1).padStart(4, "0")}.png`) }));
for (const d of new Set(jobs.map((j) => path.dirname(j.file)))) fs.mkdirSync(d, { recursive: true });

(async () => {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none"] });
  const workers = Math.min(+opt("--workers", 4), jobs.length);
  const t0 = Date.now();
  let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const page = await browser.newPage({ viewport: { width: TL.w, height: TL.h }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
    await page.goto("file://" + path.join(__dirname, "stage.html"));
    await page.addScriptTag({ content: SCENES });
    await page.evaluate(() => window.stageReady);
    await page.evaluate(([tl, m, p]) => window.init(tl, m, p), [TL, M, PEAKS]);
    for (let i = w; i < jobs.length; i += workers) {
      await page.evaluate((t) => window.renderAt(t), jobs[i].t);
      await page.screenshot({ path: jobs[i].file });
      if (++done % 300 === 0) console.log(`${done}/${jobs.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
  }));
  await browser.close();
  console.log(`done: ${jobs.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
})();
