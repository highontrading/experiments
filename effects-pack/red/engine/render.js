// Render frames of a reel page with headless Chromium.
// usage: node engine/render.js <page path relative to effects-lab> <out dir> <frames: "all" | "a-b" | "1,5,9"> [workers=2] [quality=93]
// Frames are 0-based reel frame indices (t = f / 30). Writes <out>/<f+1 padded 5>.jpg and <out>/../meta.json.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
const [, , pagePath, outDir, spec = "all", workersArg = "2", qArg = "93"] = process.argv;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png",
  ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".mp4": "video/mp4" };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream", "Cache-Control": "max-age=3600" });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, "127.0.0.1", () => res(srv));
  });
}

(async () => {
  const srv = await serve(), port = srv.address().port;
  const url = `http://127.0.0.1:${port}/${pagePath}`;
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--disable-gpu-vsync", "--font-render-hinting=none", "--force-color-profile=srgb"] });
  const probe = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = [];
  probe.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  probe.on("pageerror", e => errs.push(String(e)));
  await probe.goto(url); await probe.evaluate(() => window.ready);
  const info = await probe.evaluate(() => ({ N: Math.round(window.CFG.T * window.CFG.fps), meta: window.FX_META ? window.FX_META() : null }));
  if (info.meta) fs.writeFileSync(path.join(outDir, "..", "meta.json"), JSON.stringify(info.meta, null, 1));
  await probe.close();
  let frames;
  if (spec === "all") frames = [...Array(info.N).keys()];
  else if (/^\d+-\d+$/.test(spec)) { const [a, b] = spec.split("-").map(Number); frames = []; for (let f = a; f <= b; f++) frames.push(f); }
  else frames = spec.split(",").filter(Boolean).map(Number);
  const nw = Math.max(1, Math.min(+workersArg, frames.length)), q = +qArg;
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all([...Array(nw)].map(async () => {
    const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    pg.on("pageerror", e => errs.push(String(e)));
    await pg.goto(url); await pg.evaluate(() => window.ready);
    while (next < frames.length) {
      const f = frames[next++];
      await pg.evaluate((t) => window.renderAt(t), f / 30);
      await pg.screenshot({ path: path.join(outDir, String(f + 1).padStart(5, "0") + ".jpg"), type: "jpeg", quality: q });
      if (++done % 60 === 0) process.stdout.write(`  ${done}/${frames.length} frames (${((Date.now() - t0) / done).toFixed(0)} ms/frame)\n`);
    }
    await pg.close();
  }));
  await browser.close(); srv.close();
  const uniq = [...new Set(errs)];
  if (uniq.length) { console.log("PAGE ERRORS:"); uniq.slice(0, 30).forEach(e => console.log("  " + e)); }
  console.log(`rendered ${frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
})().catch(e => { console.error(e); process.exit(1); });
