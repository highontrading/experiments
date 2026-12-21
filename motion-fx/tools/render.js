// Motion FX preview renderer: builds one reel page (shared runtime + motion theme + the effects), renders every
// frame in headless Chromium (frames in parallel: effects are pure functions of time), encodes 30 fps H.264 and
// mixes each effect's own sound cues (tools/mix.py) to -14 LUFS.
//
//   node tools/render.js showcase.json out/showcase.mp4            full reel with HUD + sound
//   node tools/render.js showcase.json out/x.jpg --only id1,id2 --sheet 12   contact sheet: 12 frames per effect
//   node tools/render.js showcase.json out/x.mp4 --only id      one effect (fast check), still with HUD + sound
"use strict";
const fs = require("fs"), path = require("path"), http = require("http"), os = require("os");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, ".."), WEB = path.join(ROOT, "web");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const [SHOW, OUT] = args;
const FPS = 30, SRC_FPS = 10, WORKERS = +opt("workers", Math.max(2, Math.min(4, os.cpus().length)));

const show = JSON.parse(fs.readFileSync(SHOW, "utf8"));
let items = show.items;
if (opt("only")) { const keep = opt("only").split(","); items = items.filter(it => keep.includes(it.effect)); }
let t = 0;
items = items.map(it => { const o = { ...it, t0: t + (it.lead ?? 0.15), t1: t + it.dur - (it.tail ?? 0.1), a: t, b: t + it.dur }; t += it.dur; return o; });
const T = t;

const job = fs.mkdtempSync(path.join(os.tmpdir(), "motionfx-"));
fs.writeFileSync(path.join(job, "show.json"), JSON.stringify({ items }));
execFileSync("python3", ["-I", path.join(__dirname, "backdrop.py"), path.join(job, "show.json"), path.join(job, "src"), String(SRC_FPS)], { stdio: "inherit" });
const srcN = fs.readdirSync(path.join(job, "src")).length;

const CATS = { text: "Kinetic type", ui: "UI motion", data: "Data motion", camera: "Camera", decor: "Graphic", transition: "Transition" };
const cfg = { mode: "reel", fps: FPS, T, src: "/job/src", mask: "/job/src", cut: "/job/src", plate: "/job/src/00001.jpg",
  srcFps: SRC_FPS, srcN, track: { frames: [...Array(srcN)].map(() => ({ head: show.head || [540, 820, 125, 1090], body: show.body || [300, 820, 780, 1920] })) }, categories: CATS, brand: show.brand || "MOTION FX",
  reel: { id: "show", vol: show.vol || "01", items: items.map(it => ({ id: it.effect, name: it.name || it.effect, cat: it.cat || "ui", t0: it.t0, t1: it.t1, params: it.params })) } };
const ids = [...new Set(items.map(it => it.effect))];
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/themes/motion.css"></head><body>
<div id="frame"><div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div>
<div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div><div id="OV" class="L"></div>
<div id="HUD" class="L"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div><div id="hudName"></div><div id="hudCat"></div></div>
<div id="TOP" class="L"></div><div id="grade" class="L"></div><canvas id="grain"></canvas></div>
<script>window.CFG = ${JSON.stringify(cfg)};</script><script src="/engine/runtime.js"></script>
${ids.map(i => `<script src="/effects/${i}.js"></script>`).join("")}</body></html>`;
fs.writeFileSync(path.join(job, "page.html"), html);

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const p = u.startsWith("/job/") ? path.join(job, u.slice(5)) : path.join(WEB, u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); r.end(d); });
});

(async () => {
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${srv.address().port}/job/page.html`;
  const browser = await chromium.launch({ args: ["--disable-web-security", "--font-render-hinting=none"] });
  const open = async () => { const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    pg.on("console", m => { if (m.type() === "error") console.error("[page]", m.text()); });
    pg.on("pageerror", e => console.error("[page]", e.message));
    await pg.goto(url); await pg.evaluate("window.ready"); return pg; };

  let frames;
  const sheet = +opt("sheet", 0);
  if (sheet) {   // n evenly spaced frames inside each effect window
    frames = []; items.forEach(it => { for (let i = 0; i < sheet; i++) frames.push(Math.round((it.t0 + (it.t1 - it.t0 + 0.08) * i / (sheet - 1)) * FPS)); });
  } else frames = [...Array(Math.round(T * FPS)).keys()];
  const fdir = path.join(job, "frames"); fs.mkdirSync(fdir);
  const pages = await Promise.all([...Array(Math.min(WORKERS, frames.length))].map(open));
  const meta = await pages[0].evaluate("window.FX_META()");
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async pg => {
    while (next < frames.length) { const k = next++, f = frames[k];
      await pg.evaluate(`window.renderAt(${f / FPS})`);
      await pg.screenshot({ path: path.join(fdir, `${String(k + 1).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
      if (++done % 60 === 0) process.stdout.write(`\r  ${done}/${frames.length} frames  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`); }
  }));
  console.log(`\r  ${done}/${frames.length} frames rendered in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await browser.close(); srv.close();
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });

  if (sheet) {
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(fdir, "%05d.jpg"), "-vf",
      `scale=${opt('tw', 270)}:${Math.round(opt('tw', 270) * 16 / 9)},drawtext=fontfile=${path.join(WEB, "assets/fonts/JetBrainsMono.ttf")}:text='%{eif\\:n+1\\:d}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=${Math.min(frames.length, +opt('cols', 6))}x${Math.ceil(frames.length / Math.min(frames.length, +opt('cols', 6)))}:padding=3:color=white`,
      "-frames:v", "1", OUT], { stdio: "inherit" });
  } else {
    const cues = [];
    items.forEach(it => { const m = meta[it.effect] || {}; (m.sfx || []).forEach(([name, at, db, pan]) => cues.push({ file: path.join(WEB, "assets/sfx", name + ".wav"), at: it.t0 + at, db, pan: pan || 0 })); });
    fs.writeFileSync(path.join(job, "cues.json"), JSON.stringify({ T, cues }));
    execFileSync("python3", ["-I", path.join(__dirname, "mix.py"), path.join(job, "cues.json"), path.join(job, "mix.wav")], { stdio: "inherit" });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(fdir, "%05d.jpg"), "-i", path.join(job, "mix.wav"),
      "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      "-c:a", "aac", "-b:a", "256k", "-shortest", OUT], { stdio: "inherit" });
  }
  fs.rmSync(job, { recursive: true, force: true });
  console.log("->", OUT);
})().catch(e => { console.error(e); srv.close(); process.exit(1); });
