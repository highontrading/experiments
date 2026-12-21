// Writes web/catalog.json + web/packs.json in the VIBE FX format by loading every effect and reading FX_META.
//   node tools/catalog.js
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const WEB = path.resolve(__dirname, "..", "web");
const ids = fs.readdirSync(path.join(WEB, "effects")).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3)).sort();
const cfg = { mode: "edit", fps: 30, T: 2, src: "/x", mask: "/x", cut: "/x", plate: "/x.jpg", srcFps: 30, srcN: 60, track: { frames: {} }, categories: {}, reel: { id: "cat", vol: "", items: [] } };
const html = `<!doctype html><html><head><link rel="stylesheet" href="/themes/motion.css"></head><body><div id="frame"><div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div><div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div><div id="OV"></div><div id="HUD"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div><div id="hudName"></div><div id="hudCat"></div></div><div id="TOP"></div><div id="grade"></div><canvas id="grain"></canvas></div>
<script>window.CFG=${JSON.stringify(cfg)}</script><script src="/engine/runtime.js"></script><script src="/engine/kit.js"></script>${ids.map(i => `<script src="/effects/${i}.js"></script>`).join("")}</body></html>`;
const srv = http.createServer((q, r) => { const u = q.url.split("?")[0];
  if (u === "/cat.html") { r.writeHead(200, { "Content-Type": "text/html" }); r.end(html); return; }
  fs.readFile(path.join(WEB, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": u.endsWith(".js") ? "text/javascript" : u.endsWith(".css") ? "text/css" : "application/octet-stream" }); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on("pageerror", e => console.error("[page]", e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/cat.html`); await pg.evaluate("window.ready");
  const meta = await pg.evaluate("window.FX_META()"); await b.close(); srv.close();
  const sfx = new Set(fs.readdirSync(path.join(WEB, "assets/sfx")).filter(f => f.endsWith(".wav")).map(f => f.slice(0, -4)));
  for (const [k, m] of Object.entries(meta)) { m.pack = "motion"; m.status = "ready";
    m.sfx.forEach(([n]) => { if (!sfx.has(n)) throw new Error(`${k}: missing sound ${n}`); }); }
  fs.writeFileSync(path.join(WEB, "catalog.json"), JSON.stringify(meta, null, 1));
  fs.writeFileSync(path.join(WEB, "packs.json"), JSON.stringify({ motion: { id: "motion", name: "Motion FX Vol.01", mood: "product-grade motion design: glass UI, neon bloom, heavy grotesk + one script accent",
    accent: "2F7BFF", prefix: "", count: ids.length, light: false, best_for: "Creator explainers, product, tech, business and design reels", effects: ids } }, null, 1));
  console.log(`${ids.length} effects -> catalog.json (all sound cues resolved)`);
})().catch(e => { console.error(e); srv.close(); process.exit(1); });
