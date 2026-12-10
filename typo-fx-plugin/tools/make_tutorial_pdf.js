const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("file://" + require("path").join(__dirname, "..", "docs", "tutorial.html") + ""); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: require("path").join(__dirname, "..", "docs", "Typo-FX-Claude-Code-Tutorial.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
