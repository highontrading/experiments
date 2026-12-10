// Typo FX renderer: draws a timeline with headless Chromium and pipes frames to ffmpeg.
//   node render.js video  <timeline.json> --out file.mp4 [--from F --to F] [--width 1080]
//   node render.js stills <timeline.json> --times 0.5,2.1,... --dir <folder>      one JPEG per time
//   node render.js meta   [--out styles.json]                                     metadata of every style
// Called by typofx.py; you normally never run it by hand.
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");

function loadPlaywright() {
  const tries = [
    "playwright",
    path.join(process.env.TYPOFX_RUNTIME || path.join(os.homedir(), ".typo-fx", "runtime"), "node_modules", "playwright"),
  ];
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  console.error("playwright is not installed. Run: python3 typofx.py install");
  process.exit(3);
}

const ENGINE = __dirname;
const LIB = path.join(ENGINE, "..", "library");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf" };

// URL prefix -> folder on disk
function serve(mounts) {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const url = decodeURIComponent(req.url.split("?")[0]);
      const pre = Object.keys(mounts).sort((a, b) => b.length - a.length).find(m => url === m || url.startsWith(m + "/"));
      if (!pre) { rsp.writeHead(404); return rsp.end(); }
      const root = path.resolve(mounts[pre]);
      const p = path.resolve(path.join(root, url.slice(pre.length)));
      if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { "Content-Type": MIME[path.extname(p).toLowerCase()] || "application/octet-stream", "Cache-Control": "max-age=3600" });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, "127.0.0.1", () => res(srv));
  });
}

// style id -> script URL (library styles, plus the creator's own styles folder)
function styleIndex(userDir) {
  const idx = {}, libs = [];
  const scan = (dir, prefix) => {
    if (!dir || !fs.existsSync(dir)) return;
    for (const sub of fs.readdirSync(dir).sort()) {
      const d = path.join(dir, sub);
      if (fs.statSync(d).isDirectory()) {
        for (const f of fs.readdirSync(d).sort()) {
          if (!f.endsWith(".js")) continue;
          const url = `${prefix}/${sub}/${f}`;
          if (f.startsWith("_")) libs.push(url); else idx[f.replace(/\.js$/, "")] = url;
        }
      } else if (sub.endsWith(".js")) {
        const url = `${prefix}/${sub}`;
        if (sub.startsWith("_")) libs.push(url); else idx[sub.replace(/\.js$/, "")] = url;
      }
    }
  };
  scan(path.join(LIB, "styles"), "/styles");
  scan(userDir, "/user-styles");
  return { idx, libs };
}

async function open(timeline, jobDir) {
  const { chromium } = loadPlaywright();
  const userDir = timeline.userStyles || null;
  const mounts = { "/engine": ENGINE, "/styles": path.join(LIB, "styles"), "/assets": path.join(LIB, "assets") };
  if (jobDir) mounts["/job"] = jobDir;
  if (userDir && fs.existsSync(userDir)) mounts["/user-styles"] = userDir;
  const srv = await serve(mounts);
  const { idx, libs } = styleIndex(userDir);
  const want = new Set((timeline.segments || []).map(s => s.style).filter(Boolean));
  const styleFiles = [...libs, ...[...want].filter(id => idx[id]).map(id => idx[id])];   // every _lib.js, then the styles used
  // style scripts are loaded relative to /engine/stage.html
  const config = Object.assign({}, timeline, { styleFiles: styleFiles.map(u => ".." + u), footage: jobDir ? "../job" : timeline.footage, label: false });
  const browser = await chromium.launch({ args: ["--disable-gpu", "--font-render-hinting=none"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("console", m => { if (m.type() === "error") console.error("[page]", m.text()); });
  page.on("pageerror", e => console.error("[pageerror]", e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/engine/stage.html`);
  const info = await page.evaluate(c => VFX.load(c), config);
  if (info.missing.length) console.error("missing styles:", info.missing.join(", "));
  return { page, info, close: async () => { await browser.close(); srv.close(); } };
}

async function grab(page, t) {
  const url = await page.evaluate(t => VFX.frame(t), t);
  return Buffer.from(url.split(",")[1], "base64");
}

async function main() {
  const mode = args[0];
  if (mode === "meta") {
    const { idx, libs } = styleIndex(opt("user"));
    const tl = { segments: Object.keys(idx).map(id => ({ style: id, t0: 0, t1: 1 })) };
    const { page, close } = await open(tl, null);
    const meta = await page.evaluate(() => Object.values(VFX.STYLES).map(s => ({ id: s.id, name: s.name, bg: s.bg, family: s.family, collection: s.collection, fonts: s.fonts || [], desc: s.desc, use: s.use, needs: s.needs || [], assets: s.assets || [] })));
    await close();
    const out = opt("out"); const txt = JSON.stringify(meta, null, 1);
    if (out) fs.writeFileSync(out, txt); else process.stdout.write(txt);
    console.error(meta.length, "styles,", libs.length, "helper libs");
    return;
  }
  const file = args[1];
  const timeline = JSON.parse(fs.readFileSync(file, "utf8"));
  const jobDir = timeline.job || path.dirname(path.resolve(file));
  const fps = timeline.fps || 30;
  const { page, close } = await open(timeline, jobDir);
  if (mode === "stills") {
    const dir = opt("dir", path.join(jobDir, "stills"));
    fs.mkdirSync(dir, { recursive: true });
    const times = opt("times", "").split(",").filter(Boolean).map(Number);
    for (const [k, t] of times.entries()) {
      const f = path.join(dir, `still_${String(k).padStart(3, "0")}.jpg`);
      fs.writeFileSync(f, await grab(page, t)); console.log(f);
    }
  } else if (mode === "video") {
    const n = Math.round(timeline.dur * fps);
    const from = Number(opt("from", 0)), to = Math.min(n, Number(opt("to", n)));
    const out = opt("out", path.join(jobDir, "video.mp4"));
    const width = Number(opt("width", 1080));
    await encode(page, from, to, out, fps, width);
    console.log(out);
  } else {
    console.error("unknown mode " + mode); process.exitCode = 2;
  }
  await close();
}

async function encode(page, from, to, out, fps, width) {
  const vf = width < 1080 ? ["-vf", `scale=${width}:-2:flags=lanczos`] : [];
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", ...vf,
    "-c:v", "libx264", "-preset", width < 1080 ? "veryfast" : "medium", "-crf", width < 1080 ? "23" : "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let f = from; f < to; f++) {
    const buf = await grab(page, f / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if ((f - from) % 90 === 0) console.error(`frame ${f}/${to}  ${((Date.now() - t0) / 1000 / Math.max(1, f - from + 1)).toFixed(3)} s/frame`);
  }
  ff.stdin.end(); await new Promise(r => ff.on("close", r));
}
main().catch(e => { console.error(e); process.exit(1); });
