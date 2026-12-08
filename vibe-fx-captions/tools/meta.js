// Dump every style's metadata (id, name, bg, family, fonts, desc, use, needs) -> build/styles.json
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..");
(async () => {
  const files = [];
  for (const bg of fs.readdirSync(path.join(ROOT, "styles")).sort()) {
    if (bg.startsWith("_")) continue;
    for (const f of fs.readdirSync(path.join(ROOT, "styles", bg)).sort()) if (f.endsWith(".js")) files.push(`/styles/${bg}/${f}`);
  }
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, q.url.split("?")[0]); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": p.endsWith(".js") ? "text/javascript" : "text/html" }); fs.createReadStream(p).pipe(r); }).listen(0);
  await new Promise(r => srv.on("listening", r));
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/engine/stage.html`);
  for (const f of files) await pg.addScriptTag({ url: f }).catch(e => console.error("load fail", f, e.message));
  const meta = await pg.evaluate(() => Object.values(VFX.STYLES).map(s => ({ id: s.id, name: s.name, bg: s.bg, collection: s.collection || 'captions', family: s.family, fonts: s.fonts || [], desc: s.desc, use: s.use, needs: s.needs || [] })));
  fs.writeFileSync(path.join(ROOT, "build", "styles.json"), JSON.stringify(meta, null, 1));
  const by = {}; meta.forEach(m => { by[m.bg] = (by[m.bg] || 0) + 1; });
  console.log(meta.length, "styles", JSON.stringify(by));
  await b.close(); srv.close();
})();
