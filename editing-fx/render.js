// Render one Editing FX style on one prepared footage clip with headless Chromium.
//   node render.js --style punch-cut --footage walk            -> build/walk/punch-cut.video.mp4 + cues.json
//   node render.js --style punch-cut --footage walk --stills 12  -> build/walk/stills/punch-cut.jpg (contact sheet)
//   node render.js --style punch-cut --footage walk --times 1.2,4.5
//   --half   render at 540x960 (fast preview)
const { chromium } = require("playwright");
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(k);
const style = opt("--style"), foot = opt("--footage", "walk");
const FPS = 30, TAIL = 0.5;
const job = path.join(__dirname, "build", foot);
const edit = JSON.parse(fs.readFileSync(path.join(job, "edit.json")));
const plan = JSON.parse(fs.readFileSync(path.join(__dirname, "footage", foot + ".plan.json")));
const dur = edit.dur + TAIL;

(async () => {
  const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--allow-file-access-from-files", "--disable-web-security"] });
  const scale = has("--half") ? 0.5 : 1;
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  page.on("pageerror", (e) => { console.error("page error:", e.message); process.exit(1); });
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") console.log("[page]", m.text()); });
  await page.goto("file://" + path.join(__dirname, "stage", "stage.html"));
  await page.evaluate(() => window.stageReady);
  await page.evaluate((d) => window.EFX.init(d), { edit, plan, style, base: "file://" + job });
  const info = await page.evaluate(() => window.EFX.INFO);
  const shot = () => page.screenshot({ type: "jpeg", quality: 92 });

  if (has("--stills") || has("--times")) {
    let times;
    if (has("--times")) times = opt("--times").split(",").map(Number);
    else { const k = +opt("--stills"); times = Array.from({ length: k }, (_, i) => +(0.15 + (i * (dur - 0.3)) / (k - 1)).toFixed(2)); }
    const dir = path.join(job, "stills", style); fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
    for (const [i, t] of times.entries()) {
      await page.evaluate((tt) => window.EFX.renderAt(tt), t);
      fs.writeFileSync(path.join(dir, `s${String(i).padStart(2, "0")}.jpg`), await shot());
    }
    const cols = Math.min(times.length, 6), rows = Math.ceil(times.length / cols);
    const sheet = path.join(job, "stills", `${style}.jpg`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(dir, "s%02d.jpg"), "-vf", `scale=270:480,drawtext=text='%{n}':x=6:y=6:fontcolor=white:fontsize=18:box=1:boxcolor=black@0.5,tile=${cols}x${rows}:padding=4`, "-frames:v", "1", sheet]);
    console.log("times:", times.join(", "));
    console.log("sheet:", sheet);
    await browser.close();
    return;
  }

  const N = Math.round(dur * FPS);
  const out = path.join(job, `${style}.video.mp4`);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-vf", "scale=1080:1920", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await page.evaluate((tt) => window.EFX.renderAt(tt), f / FPS);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 60 === 0) console.log(`${style}: ${f + 1}/${N}  ${((Date.now() - t0) / (f + 1)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  const cues = await page.evaluate(() => window.EFX.CUES);
  fs.writeFileSync(path.join(job, `${style}.cues.json`), JSON.stringify({ dur, cues, music: await page.evaluate(() => window.EFX.MUSIC), info }, null, 1));
  await browser.close();
  console.log(`${style}: ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${out}`);
})();
