// Script Swap: crisp tracked capitals carry the line; the key word lands in caps and then
// dissolves into an oversized raspberry flourish script, inline with the rest.
VFX.style({
  id: "bp-script-swap", name: "Script Swap", bg: "blush-pink", family: "emphasis",
  fonts: ["Montserrat", "Mrs Saint Delafield"],
  desc: "Clean tracked berry capitals carry the line, and the key word lands in caps before melting into an oversized raspberry flourish script right in place.",
  use: "Fashion and beauty voiceovers where one word deserves a signature moment.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const capF = s => U.font(s, "Montserrat", 700);
    const scrF = s => U.font(s, "Mrs Saint Delafield", 400);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt);
    const ws = pg.words.map(w => ({ ...w, cap: w.w.toUpperCase() }));
    let hero = ws.find(w => w.emph); if (!hero) hero = ws.reduce((a, b) => (b.w.length > a.w.length ? b : a));
    let cs = 82, ss = 220;
    const sp = 6;
    const widthOf = w => { if (w.i === hero.i) { c.font = scrF(ss); return c.measureText(w.w).width; } c.font = capF(cs); return c.measureText(w.cap).width + sp * w.cap.length; };
    // fit: shrink both until each line fits
    for (let it = 0; it < 12; it++) { if (ws.every(w => widthOf(w) < 880)) break; cs *= 0.92; ss *= 0.92; }
    c.font = capF(cs); const spaceW = c.measureText(" ").width + sp * 2;
    // simple line wrap with mixed widths
    const lines = []; let cur = [], cw = 0;
    for (const w of ws) { const ww = widthOf(w); const nx = cur.length ? cw + spaceW + ww : ww; if (cur.length && nx > 900) { lines.push({ ws: cur, w: cw }); cur = []; cw = 0; } w.width = ww; w.x = cur.length ? cw + spaceW : 0; cur.push(w); cw = w.x + ww; }
    if (cur.length) lines.push({ ws: cur, w: cw });
    const lh = cs * 1.55, cy0 = 760 - (lines.length - 1) * lh / 2;
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => {
      const x0 = 540 - ln.w / 2, y = cy0 + li * lh + cs * 0.36;
      for (const w of ln.ws) {
        const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.18, lt)); if (a <= 0) continue;
        c.save(); c.globalAlpha = out;
        c.shadowColor = "rgba(255,244,247,0.9)"; c.shadowBlur = 14;
        if (w.i === hero.i) {
          const m = U.smooth(w.t0 + 0.12, w.t0 + 0.42, lt);         // caps -> script
          if (m < 1) {
            c.globalAlpha = out * a * (1 - m); c.font = capF(cs); c.letterSpacing = sp + "px"; c.fillStyle = C.berry;
            const cwid = c.measureText(w.cap).width; c.fillText(w.cap, x0 + w.x + (w.width - cwid) / 2, y);
            c.letterSpacing = "0px";
          }
          if (m > 0) {
            c.globalAlpha = out * m; c.font = scrF(ss); c.fillStyle = C.rasp;
            c.translate(x0 + w.x + w.width / 2, y + ss * 0.08); c.rotate(-0.07); const sc = 0.85 + 0.15 * U.outBack(m);
            c.scale(sc, sc); if (m < 0.95) c.filter = `blur(${(1 - m) * 6}px)`;
            c.fillText(w.w, -w.width / 2, 0);
          }
        } else {
          c.globalAlpha = out * a; c.font = capF(cs); c.letterSpacing = sp + "px"; c.fillStyle = C.berry;
          c.fillText(w.cap, x0 + w.x - (1 - a) * 24, y);
        }
        c.restore();
      }
    });
  },
});
