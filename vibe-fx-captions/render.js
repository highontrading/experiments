// Render reels or test stills with headless Chromium.
//   node render.js reel build/reels/<id>.json [--from N --to M] [--out file.mp4]
//   node render.js still <styleId[,id2..]> [--text "..."] [--times 0.6,1.6,2.8] [--bg <bg>] [--src off,zoom,fx,fy]
//   node render.js sheet <bg> [--time 1.6]          one still per style of a background -> contact sheet
//   node render.js clip <styleId> [--text "..."]    a 4 s silent test MP4 of one style
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), { spawn, execSync } = require("child_process");
const ROOT = __dirname;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream", "Cache-Control": "max-age=3600" });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, "127.0.0.1", () => res(srv));
  });
}
function styleFiles(filter) {
  const out = [];
  const dir = path.join(ROOT, "styles");
  if (!fs.existsSync(dir)) return out;
  for (const bg of fs.readdirSync(dir).sort()) {
    const d = path.join(dir, bg); if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d).sort()) if (f.endsWith(".js") && (f.startsWith("_") || !filter || filter(bg, f))) out.push(`../styles/${bg}/${f}`);
  }
  return out;
}
const BG_OF = {};   // style id -> bg (from file path)
for (const f of styleFiles()) { const [, , bg, file] = f.split("/"); if (!file.startsWith("_")) BG_OF[file.replace(/\.js$/, "")] = bg; }
const FOOT = folder => folder.replace(/^poster-/, "");   // style folder -> footage background

// synthetic word timings for tests: ~2.7 words/s from 0.25 s
function fakeWords(text, t0 = 0.25, rate = 0.37) {
  return text.split(/\s+/).filter(Boolean).map((raw, i) => {
    const emph = /^\*.*\*[,.!?]?$/.test(raw); const w = raw.replace(/\*/g, "");
    const a = t0 + i * rate; return { w, emph, t0: a, t1: a + rate * 0.85 };
  });
}
const SRC = s => { if (!s) return undefined; const [off, zoom, fx, fy] = s.split(",").map(Number); return { off, zoom, fx, fy }; };

async function open(config) {
  const srv = await serve();
  const browser = await chromium.launch({ args: ["--disable-gpu", "--font-render-hinting=none"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("console", m => { if (m.type() === "error") console.error("[page]", m.text()); });
  page.on("pageerror", e => console.error("[pageerror]", e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/engine/stage.html`);
  const info = await page.evaluate(c => VFX.load(c), config);
  if (info.missing.length) console.error("missing styles:", info.missing.join(", "));
  return { page, close: async () => { await browser.close(); srv.close(); } };
}
async function grab(page, t, file) {
  const url = await page.evaluate(t => VFX.frame(t), t);
  const buf = Buffer.from(url.split(",")[1], "base64");
  if (file) fs.writeFileSync(file, buf);
  return buf;
}

async function main() {
  const mode = args[0];
  fs.mkdirSync(path.join(ROOT, "build", "stills"), { recursive: true });
  if (mode === "still" || mode === "clip") {
    const ids = args[1].split(",");
    const text = opt("text", "This is how your *captions* should look on every single reel");
    const bg = FOOT(opt("bg", BG_OF[ids[0]] || "violet"));
    const dur = Number(opt("dur", 4));
    const segments = ids.map((id, k) => ({ style: id, t0: k * dur, t1: (k + 1) * dur, seed: k, src: SRC(opt("src")) || { off: k * 3.1, zoom: 1, fx: 0.5, fy: 0.4 }, words: fakeWords(text, k * dur + 0.25) }));
    const config = { bg, fps: 30, segments, watermark: "@ideabro.studio", styleFiles: styleFiles((b, f) => ids.includes(f.replace(/\.js$/, ""))) };
    const { page, close } = await open(config);
    if (mode === "still") {
      const times = opt("times", "0.7,1.6,3.2").split(",").map(Number);
      const outs = [];
      for (const [k, id] of ids.entries()) for (const [j, tt] of times.entries()) {
        const f = path.join(ROOT, "build", "stills", `${id}_${j + 1}.jpg`); await grab(page, k * dur + tt, f); outs.push(f);
      }
      await close();
      const strip = path.join(ROOT, "build", "stills", `${ids.length > 1 ? ids[0] + "_plus" + (ids.length - 1) : ids[0]}_strip.jpg`);
      execSync(`montage ${outs.join(" ")} -tile ${times.length}x${ids.length} -geometry 360x640+4+4 -background "#222" ${strip}`);
      console.log(strip);
    } else {
      const out = opt("out", path.join(ROOT, "build", "stills", `${ids[0]}.mp4`));
      await encode(page, 0, Math.round(dur * ids.length * 30), out, null);
      await close(); console.log(out);
    }
    return;
  }
  if (mode === "sheet") {
    const bg = args[1]; const tt = Number(opt("time", 1.6));
    const files = styleFiles(b => b === bg); const ids = files.map(f => path.basename(f, ".js")).filter(id => !id.startsWith("_") && BG_OF[id] === bg);
    const text = opt("text", "This is how your *captions* should look on every single reel");
    const segments = ids.map((id, k) => ({ style: id, t0: k * 4, t1: k * 4 + 4, seed: k, src: { off: (k * 3.1) % 14, zoom: 1, fx: 0.5, fy: 0.4 }, words: fakeWords(text, k * 4 + 0.25) }));
    const { page, close } = await open({ bg: FOOT(bg), fps: 30, segments, watermark: "@ideabro.studio", styleFiles: files });
    const outs = [];
    for (const [k, id] of ids.entries()) { const f = path.join(ROOT, "build", "stills", `sheet_${bg}_${k}.jpg`); await grab(page, k * 4 + tt, f); outs.push(f); }
    await close();
    const sheet = path.join(ROOT, "build", `sheet_${bg}.jpg`);
    execSync(`montage ${outs.join(" ")} -tile 8x -geometry 270x480+3+3 -background "#111" ${sheet}`);
    console.log(sheet, ids.length, "styles");
    return;
  }
  if (mode === "reel") {
    const file = args[1]; const reel = JSON.parse(fs.readFileSync(file, "utf8"));
    reel.styleFiles = styleFiles((b, f) => reel.segments.some(s => s.style === f.replace(/\.js$/, "")));
    const fps = reel.fps || 30, n = Math.round(reel.dur * fps);
    const from = Number(opt("from", 0)), to = Number(opt("to", n));
    const out = opt("out", path.join(ROOT, "build", "video", `${reel.id}.mp4`));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const { page, close } = await open(reel);
    await encode(page, from, to, out, fps);
    await close(); console.log(out);
  }
}

async function encode(page, from, to, out, fps = 30) {
  fps = fps || 30;
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let f = from; f < to; f++) {
    const buf = await grab(page, f / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if ((f - from) % 150 === 0) console.error(`${path.basename(out)} ${f}/${to} ${((Date.now() - t0) / 1000 / Math.max(1, f - from + 1)).toFixed(3)} s/frame`);
  }
  ff.stdin.end(); await new Promise(r => ff.on("close", r));
}
main().catch(e => { console.error(e); process.exit(1); });
