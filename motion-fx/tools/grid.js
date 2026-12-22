// Render one 2x2 grid video: four looks of four people, each with its own timeline, in one designed frame.
//
//   node tools/grid.js grids/01.json out/grids/01.mp4                    picture (silent) + out/grids/01.cues.json
//   node tools/grid.js grids/01.json out/x.jpg --at 1.2,3.4,6 [--tile 2] still frames of the finished grid (or one tile)
//
// Every tile is one page in its own browser process, rendered in frame order at the exact size it is shown.
"use strict";
const fs = require("fs"), path = require("path"), http = require("http"), os = require("os");
const { execFileSync, spawnSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."), WEB = path.join(ROOT, "web");
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const [SHOW, OUT] = args, FPS = 30;
const show = JSON.parse(fs.readFileSync(SHOW, "utf8")), T = show.T || 25, N = Math.round(T * FPS);
const LOOKS = path.join(ROOT, "footage", "looks");
const fr = show.frame || {}, gap = fr.gap ?? 14, mx = fr.margin ?? 16;
const cw = Math.round((1080 - 2 * mx - gap) / 2);

const job = fs.mkdtempSync(path.join(os.tmpdir(), "mfxgrid-"));
// older pieces were scored with the first sound set: their hits map onto the UI set
const UI = { "ping-1": "mfxu-chime-1", "ping-2": "mfxu-chime-2", "ping-3": "mfxu-chime-3", "ping-4": "mfxu-chime-4", "ping-5": "mfxu-chime-5", key: "mfxu-key", "key-2": "mfxu-key-2", tick: "mfxu-tick", blip: "mfxu-tap",
  "blip-hi": "mfxu-click", pop: "mfxu-pop", thock: "mfxu-haptic", glass: "mfxu-glass", "sub-kick": "mfxu-haptic", beam: "mfxu-glow", scatter: "mfxu-count", shimmer: "mfxu-glass" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".ttf": "font/ttf", ".otf": "font/otf" };
const lookDir = (l) => path.join(LOOKS, [l.clip, l.flip ? "f" : "n", Math.round((l.zoom || 1) * 100), (l.wall || "raw").replace("#", ""), Math.round((l.top || 0)), Math.round((l.mix ?? .92) * 100)].join("_"));

function page(i) {
  const tl = show.tiles[i], d = lookDir(tl.look);
  if (!fs.existsSync(path.join(d, "track.json"))) { fs.mkdirSync(d, { recursive: true }); const sp = path.join(job, `look${i}.json`); fs.writeFileSync(sp, JSON.stringify(tl.look));
    execFileSync("python3", [path.join(__dirname, "variant.py"), sp, d], { stdio: "inherit" }); }
  const tr = JSON.parse(fs.readFileSync(path.join(d, "track.json"), "utf8")).frames, n = tr.length;
  const s = Math.round((tl.s || 0) * FPS), s2 = Math.round((tl.s2 || 0) * FPS), c = Math.round((tl.cut ?? 99) * FPS);
  const map = [...Array(N)].map((_, f) => f < c ? s + f : s2 + f - c);
  const bad = map.findIndex(v => v >= n); if (bad >= 0) console.error(`tile ${i + 1}: footage runs out at ${(bad / FPS).toFixed(2)} s`);
  const mp = map.map(v => Math.min(v, n - 1));
  const items = tl.items.map(it => ({ id: it.effect, name: it.effect, cat: "ui", t0: it.t0, t1: it.t1, params: it.params }));
  const cfg = { mode: "edit", fps: FPS, T, src: `/look/${i}/src`, mask: `/look/${i}/cut`, cut: `/look/${i}/cut`, plate: `/look/${i}/src/00001.jpg`, srcFps: FPS, srcN: N, map: mp, steady: true,
    track: { frames: mp.map(v => tr[v]) }, categories: {}, brand: "", reel: { id: "g", vol: "", items } };
  const ids = [...new Set(items.map(q => q.id))];
  if (ids.includes("focus-lock") && !fs.existsSync(path.join(d, "plate.jpg"))) execFileSync("python3", [path.join(__dirname, "plate.py"), d], { stdio: "inherit" });      // the empty set, for blurring only the wall
  if (fs.existsSync(path.join(d, "plate.jpg"))) { cfg.plate = `/look/${i}/plate.jpg`; cfg.cleanPlate = true; }
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/themes/motion.css"></head><body>
<div id="frame"><div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div><div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div><div id="OV" class="L"></div>
<div id="HUD" class="L" style="display:none"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div><div id="hudName"></div><div id="hudCat"></div></div>
<div id="TOP" class="L"></div><div id="grade" class="L"></div><canvas id="grain"></canvas></div>
<script>window.CFG = ${JSON.stringify(cfg)};</script><script src="/engine/runtime.js"></script><script src="/engine/kit.js"></script>${ids.map(q => `<script src="/effects/${q}.js"></script>`).join("")}</body></html>`;
}

(async () => {
  const only = opt("tile") ? [+opt("tile") - 1] : [0, 1, 2, 3], at = opt("at") ? opt("at").split(",").map(Number) : null;
  const html = {}; only.forEach(i => { html[i] = page(i); });
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]);
    const m = u.match(/^\/p(\d)\.html$/), l = u.match(/^\/look\/(\d)\/(.+)$/);
    if (m) { r.writeHead(200, { "Content-Type": "text/html" }); return r.end(html[m[1]]); }
    let p = l ? path.join(lookDir(show.tiles[l[1]].look), l[2]) : path.join(WEB, u);
    if (l && p.endsWith(".webp") && !fs.existsSync(p)) p = p.slice(0, -5) + ".png";      // cut-outs are stored as png (faster to make)
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(d); }); });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const frames = at ? at.map(t => Math.round(t * FPS)) : [...Array(N).keys()];
  const t0 = Date.now(); let meta = {}, errs = 0;
  await Promise.all(only.map(async i => {
    const b = await chromium.launch({ args: ["--disable-web-security", "--font-render-hinting=none", "--disable-gpu-vsync", "--disable-frame-rate-limit"] });
    const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: cw / 1080 });
    pg.on("console", m => { if (m.type() === "error") { errs++; if (errs < 12) console.error(`[tile ${i + 1}]`, m.text()); } });
    pg.on("pageerror", e => { errs++; console.error(`[tile ${i + 1}]`, e.message); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/p${i}.html`); await pg.evaluate("window.ready");
    Object.assign(meta, await pg.evaluate("window.FX_META()"));
    const cdp = await pg.context().newCDPSession(pg);
    fs.mkdirSync(path.join(job, "t" + i));
    for (let k = 0; k < frames.length; k++) {
      await pg.evaluate(`window.renderAt(${frames[k] / FPS})`);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 95, optimizeForSpeed: true });
      fs.writeFileSync(path.join(job, "t" + i, String(k + 1).padStart(5, "0") + ".jpg"), Buffer.from(data, "base64"));
    }
    await b.close();
  }));
  srv.close();
  console.log(`${path.basename(SHOW)}: ${frames.length} frames x ${only.length} in ${((Date.now() - t0) / 1000).toFixed(0)} s (${((Date.now() - t0) / frames.length).toFixed(0)} ms/frame), ${errs} page errors`);
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
  if (!at) { const cues = []; show.tiles.forEach((tl, i) => tl.items.forEach(it => { const m = meta[it.effect] || {}, len = it.t1 - it.t0;
      (it.sfx || m.sfx || []).forEach(([name, a, db, pan]) => { let nm = name;
        if (!nm.startsWith("mfxu-")) { nm = UI[nm.slice(4)]; if (!nm) return; db = Math.min(db - 2, -17); }          // sweeps are dropped, not replaced
        if (a > m.dur - .8) { if (it.covered) return; a += len - m.dur; }                                            // leave-taking sounds follow the real end
        cues.push([nm, +(it.t0 + a).toFixed(3), db, pan || 0, i]); }); }));
    fs.writeFileSync(OUT.replace(/\.mp4$/, ".cues.json"), JSON.stringify(cues)); }
  if (args.includes("--raw")) { fs.rmSync(opt("raw"), { recursive: true, force: true }); fs.cpSync(job, opt("raw"), { recursive: true }); fs.rmSync(job, { recursive: true, force: true }); process.exit(errs ? 2 : 0); }      // tiles as frames, not composed (tools/library.py)
  const r = spawnSync("python3", [path.join(__dirname, "compose.py"), SHOW, job, OUT, only.length === 1 ? "tile" + only[0] : "grid", at ? JSON.stringify(frames) : "all"], { stdio: "inherit" });
  if (!args.includes("--keep")) fs.rmSync(job, { recursive: true, force: true }); else console.log("frames kept in", job);
  process.exit(r.status || (errs ? 2 : 0));
})();
