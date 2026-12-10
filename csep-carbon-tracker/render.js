// Render stage.html frame by frame with headless Chromium.
//   node render.js                     all frames, split across --workers (default 4)
//   node render.js --times 2,5.3       stills -> build/stills/
//   node render.js --stills 20         evenly spaced stills -> build/stills/
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TL = JSON.parse(fs.readFileSync(path.join(__dirname, "build/timeline.json")));
const N = Math.round(TL.dur * TL.fps);

async function run(jobs, tagName) {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--allow-file-access-from-files"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
  page.on("console", (m) => { if (m.type() === "error") console.error("console:", m.text()); });
  await page.goto("file://" + path.join(__dirname, "stage.html"));
  await page.evaluate(() => window.stageReady);
  const t0 = Date.now();
  for (const [i, j] of jobs.entries()) {
    await page.evaluate((t) => window.renderAt(t), j.t);
    await page.screenshot({ path: path.join(__dirname, j.file), type: j.file.endsWith(".jpg") ? "jpeg" : "png", quality: j.file.endsWith(".jpg") ? 95 : undefined });
    if (i % 60 === 0) console.log(`${tagName} ${i + 1}/${jobs.length} ${((Date.now() - t0) / (i + 1)).toFixed(0)} ms/f`);
  }
  await browser.close();
}

(async () => {
  if (opt("--stills") || opt("--times")) {
    fs.mkdirSync(path.join(__dirname, "build/stills"), { recursive: true });
    let ts;
    if (opt("--times")) ts = opt("--times").split(",").map(Number);
    else { const k = +opt("--stills"); ts = Array.from({ length: k }, (_, i) => +(0.4 + (i * (TL.dur - 0.8)) / (k - 1)).toFixed(2)); }
    await run(ts.map((t) => ({ t, file: `build/stills/t_${t.toFixed(2).padStart(5, "0")}.png` })), "stills");
    return;
  }
  if (opt("--worker")) {
    const from = +opt("--from"), to = +opt("--to"), jobs = [];
    for (let f = from; f <= to; f++) jobs.push({ t: (f - 1) / TL.fps, file: `build/frames/f${String(f).padStart(4, "0")}.jpg` });
    await run(jobs, `w${opt("--worker")}`);
    return;
  }
  fs.mkdirSync(path.join(__dirname, "build/frames"), { recursive: true });
  const nw = +opt("--workers", 4), from = +opt("--from", 1), to = +opt("--to", N), per = Math.ceil((to - from + 1) / nw);
  const { spawn } = require("child_process");
  await Promise.all(Array.from({ length: nw }, (_, w) => new Promise((res, rej) => {
    const a = from + w * per, b = Math.min(to, a + per - 1);
    if (a > b) return res();
    const c = spawn(process.execPath, [__filename, "--worker", w, "--from", a, "--to", b], { stdio: "inherit" });
    c.on("exit", (code) => (code ? rej(new Error("worker " + w + " failed")) : res()));
  })));
  console.log("frames done");
})();
