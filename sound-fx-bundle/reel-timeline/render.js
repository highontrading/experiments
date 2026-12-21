// Render stage.html frame by frame with headless Chromium (Playwright).
//   node render.js                  every frame -> build/frames/f0001.png …  (3 pages in parallel)
//   node render.js --stills 18      evenly spaced stills -> build/stills/
//   node render.js --times 3.5,8.5  specific times -> build/stills/
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SRC = (f) => path.join(__dirname, "..", "reel-minimal", "build", f);
const B = (f) => path.join(__dirname, "build", f);
const TL = JSON.parse(fs.readFileSync(SRC("timeline.json")));
const M = JSON.parse(fs.readFileSync(SRC("meters.json")));
const OFF = +opt("--offset", 0);                      // seconds trimmed from the start
const N = Math.round((TL.dur - OFF) * TL.fps);
const LIB = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "dist", "SOUND FX", "sounds.json")));
const PEAKS = Object.fromEntries(LIB.sounds.map((s) => [s.id, s.peaks]));

let jobs;
if (opt("--stills")) {
  const k = +opt("--stills");
  jobs = Array.from({ length: k }, (_, i) => {
    const t = +(0.2 + (i * (TL.dur - 0.3)) / (k - 1)).toFixed(3);
    return { t, file: B(`stills/s${String(i + 1).padStart(2, "0")}_${t.toFixed(2)}.png`) };
  });
} else if (opt("--times")) {
  jobs = opt("--times").split(",").map((s) => ({ t: +s, file: B(`stills/t_${(+s).toFixed(2)}.png`) }));
} else {
  jobs = Array.from({ length: N }, (_, f) => ({ t: f / TL.fps + OFF, file: B(`frames/f${String(f + 1).padStart(4, "0")}.png`) }));
}
for (const d of new Set(jobs.map((j) => path.dirname(j.file)))) fs.mkdirSync(d, { recursive: true });

(async () => {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none"] });
  const workers = Math.min(+opt("--workers", 3), jobs.length);
  const t0 = Date.now();
  let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const page = await browser.newPage({ viewport: { width: TL.w, height: TL.h }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
    await page.goto("file://" + path.join(__dirname, "stage.html"));
    await page.evaluate(() => window.stageReady);
    await page.evaluate(([tl, m, p, off]) => { window.OFF = off; window.init(tl, m, p); }, [TL, M, PEAKS, OFF]);
    for (let i = w; i < jobs.length; i += workers) {
      await page.evaluate((t) => window.renderAt(t), jobs[i].t);
      await page.screenshot({ path: jobs[i].file });
      if (++done % 60 === 0) console.log(`${done}/${jobs.length}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
  }));
  await browser.close();
  console.log(`done: ${jobs.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
})();
