// Closed Captions: broadcast roll-up CC: monospaced caps on tight black line boxes, rolling up, with bracketed sound tags.
VFX.style({
  id: "lr-closed-captions", name: "Closed Captions", bg: "living-room", family: "format",
  fonts: ["IBM Plex Mono"],
  desc: "Real broadcast-style roll-up closed captions: monospaced capitals on tight black line boxes that roll up line by line, opened by a bracketed sound tag.",
  use: "Ironic or deadpan clips, accessibility-first content and anything that should look like live TV.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const tags = ["[SOFT JAZZ PLAYING]", "[VINYL CRACKLES]", "[LAMP CLICKS ON]", "[CHUCKLES]", "[RAIN ON WINDOW]", "[SOFA CREAKS]"];
    const tag = tags[Math.floor(U.hash(S.seed * 3.3) * tags.length)];
    const size = 50; c.font = U.font(size, "IBM Plex Mono", 500);
    const cw = c.measureText("M").width, maxC = Math.floor(860 / cw);
    // build rows: tag row then wrapped words
    const rows = [{ items: [{ t: tag, t0: 0.02, tag: true }] }];
    let cur = { items: [] }, n = 0;
    S.words.forEach(w => { const t = w.w.toUpperCase(); if (cur.items.length && n + 1 + t.length > maxC) { rows.push(cur); cur = { items: [] }; n = 0; } cur.items.push({ t, t0: w.t0, emph: w.emph }); n += (cur.items.length > 1 ? 1 : 0) + t.length; });
    if (cur.items.length) rows.push(cur);
    rows.forEach(r => r.t0 = r.items[0].t0);
    // visible rows: last 3 that have started; roll-up animation when a new row begins
    const started = rows.filter(r => S.lt >= r.t0 - 0.02);
    if (!started.length) return;
    const lastI = started.length - 1;
    const roll = U.outCubic(U.inv(rows[lastI].t0 - 0.02, rows[lastI].t0 + 0.14, S.lt));
    const lh = size * 1.42, x0 = 100, yb = 1430;
    c.textBaseline = "middle";
    for (let i = Math.max(0, lastI - 3); i <= lastI; i++) {
      const fromEnd = lastI - i;
      const y = yb - fromEnd * lh + (1 - roll) * lh;
      let a = out; if (fromEnd === 3) a *= (1 - roll); if (a <= 0.01) continue;
      const r = rows[i];
      let txt = "";
      r.items.forEach((it, j) => { if (S.lt >= it.t0 - 0.02) txt += (j ? " " : "") + it.t; });
      if (!txt) continue;
      const w = c.measureText(txt).width;
      c.globalAlpha = a;
      c.fillStyle = "rgba(0,0,0,0.86)"; c.fillRect(x0 - 12, y - lh / 2, w + 24, lh);
      c.fillStyle = r.items[0].tag ? "#e8e8e8" : "#ffffff";
      c.font = U.font(size, "IBM Plex Mono", r.items[0].tag ? 400 : 500, r.items[0].tag ? "italic" : "normal");
      c.fillText(txt, x0, y + 2);
      // blinking cursor on the live row
      if (i === lastI && Math.floor(S.lt * 4) % 2 === 0) c.fillRect(x0 + w + 4, y - size * 0.4, cw * 0.6, size * 0.8);
    }
  },
});
