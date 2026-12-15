// Dump every style object (name, group, recipe, fonts, music) to JSON:  node catalog.js out.json
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage();
  await p.goto("file://" + path.join(path.join(__dirname), "stage", "stage.html"));
  await p.evaluate(() => window.stageReady);
  const cat = await p.evaluate(() => Object.entries(window.STYLES).map(([id, s]) => ({ id, name: s.name, fam: s.fam, accent: s.accent, desc: s.desc, use: s.use, recipe: s.recipe, fonts: s.fonts, music: s.music })));
  fs.writeFileSync(process.argv[2], JSON.stringify(cat, null, 1));
  console.log(cat.length, cat.map(c => c.id).join(" "));
  await b.close();
})();
