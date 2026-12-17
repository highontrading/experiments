// Render a stage page frame by frame with headless Chromium.
//   node render.js --page film/stage.html --out build/film/frames                 all frames
//   node render.js --page film/stage.html --out build/film/stills --times 1,5.5   stills at those times
//   node render.js --page carousel/stage.html?s=2 --out build/car/s02 --jobs 4
// The page must expose window.stageReady, window.SLIDE_INFO {dur,fps,w,h} and window.renderAt(t).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const PAGE = opt("--page", "film/stage.html");
const OUT = path.join(__dirname, opt("--out", "build/film/frames"));
const JOBS = +opt("--jobs", 4);
const pad = (n, k = 4) => String(n).padStart(k, "0");

(async () => {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-gpu-vsync"] });
  const [file, query] = PAGE.split("?");
  const url = `file://${path.join(__dirname, file)}${query ? "?" + query : ""}`;
  const probe = await browser.newPage();
  await probe.goto(url); await probe.evaluate(() => window.stageReady);
  const info = await probe.evaluate(() => window.SLIDE_INFO);
  await probe.close();
  let jobs;
  if (opt("--times")) {
    jobs = opt("--times").split(",").map(Number).map((t) => ({ t, file: `t${t.toFixed(2).padStart(6, "0")}.png` }));
  } else {
    const n = Math.round(info.dur * info.fps);
    const from = +opt("--from", 1), to = +opt("--to", n);
    jobs = [];
    for (let f = from; f <= to; f++) jobs.push({ t: (f - 1) / info.fps, file: `f${pad(f)}.png` });
  }
  fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  let done = 0;
  // contiguous chunks per worker keep each page's caches warm
  const per = Math.ceil(jobs.length / JOBS);
  await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, async (_, w) => {
    const mine = jobs.slice(w * per, (w + 1) * per);
    if (!mine.length) return;
    const page = await browser.newPage({ viewport: { width: info.w, height: info.h }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
    page.on("console", (m) => { if (m.type() === "error") console.error("console:", m.text()); });
    await page.goto(url); await page.evaluate(() => window.stageReady);
    for (const j of mine) {
      await page.evaluate((t) => window.renderAt(t), j.t);
      await page.screenshot({ path: path.join(OUT, j.file) });
      if (++done % 150 === 0) console.log(`${done}/${jobs.length} frames, ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
    await page.close();
  }));
  console.log(`${jobs.length} frames -> ${path.relative(__dirname, OUT)} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await browser.close();
})();
