// Beauty Label: each phrase is typeset like a luxury skincare label: tracked small caps
// around an italic serif hero word, gold double rule, on a pearl card that turns in.
VFX.style({
  id: "bp-beauty-label", name: "Beauty Label", bg: "blush-pink", family: "format",
  fonts: ["Cormorant Garamond", "Tenor Sans"],
  desc: "Each phrase is set like a luxury skincare label: tracked small caps around an italic serif hero word, framed in a gold double rule on a pearl card that turns into view.",
  use: "Product talk, ingredient breakdowns, routines and 'what's in my bag' content.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 22 });
    const pg = U.pageAt(pages, lt);
    const ws = pg.words;
    let hero = ws.find(w => w.emph);
    if (!hero) hero = ws.reduce((a, b) => (b.w.length > a.w.length ? b : a));
    const hi = ws.indexOf(hero);
    const before = ws.slice(0, hi), after = ws.slice(hi + 1);
    const cw = 640, chh = 560, cx = 540, cy = 860;
    const turn = U.outCubic(U.inv(pg.t0 - 0.12, pg.t0 + 0.25, lt));
    const sx = Math.max(0.02, turn);
    c.save(); c.globalAlpha = out * U.clamp(turn * 2);
    c.translate(cx, cy); c.scale(sx, 1);
    // card
    c.save(); c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 40; c.shadowOffsetY = 18;
    U.rr(c, -cw / 2, -chh / 2, cw, chh, 26);
    const g = c.createLinearGradient(-cw / 2, -chh / 2, cw / 2, chh / 2);
    g.addColorStop(0, "#fffaf6"); g.addColorStop(0.5, "#fbefe9"); g.addColorStop(1, "#f6e6e0");
    c.fillStyle = g; c.fill(); c.restore();
    // pearl sheen sweep
    c.save(); U.rr(c, -cw / 2, -chh / 2, cw, chh, 26); c.clip();
    const sh = c.createLinearGradient(-cw, 0, cw, 0); const so = ((S.t * 0.25) % 1) * 2 - 0.5;
    sh.addColorStop(U.clamp(so - 0.15), "rgba(255,255,255,0)"); sh.addColorStop(U.clamp(so), "rgba(255,255,255,0.55)"); sh.addColorStop(U.clamp(so + 0.15), "rgba(255,255,255,0)");
    c.fillStyle = sh; c.fillRect(-cw / 2, -chh / 2, cw, chh); c.restore();
    // gold double rule
    c.strokeStyle = "#c9a24f"; c.lineWidth = 2.5; U.rr(c, -cw / 2 + 26, -chh / 2 + 26, cw - 52, chh - 52, 14); c.stroke();
    c.lineWidth = 1; U.rr(c, -cw / 2 + 36, -chh / 2 + 36, cw - 72, chh - 72, 10); c.stroke();
    // ornament
    c.fillStyle = "#c9a24f";
    for (const yy of [-chh / 2 + 70, chh / 2 - 70]) { c.save(); c.translate(0, yy); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); c.fillRect(-90, yy - 0.75, 70, 1.5); c.fillRect(20, yy - 0.75, 70, 1.5); }
    c.restore();
    // text (drawn with the same transform)
    c.save(); c.globalAlpha = out * U.clamp(turn * 2); c.translate(cx, cy); c.scale(sx, 1);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    const smallLine = (arr, y) => {
      if (!arr.length) return;
      const f = s => U.font(s, "Tenor Sans", 400);
      const txt = arr.map(w => w.w.toUpperCase()).join("  ");
      let s = 36; c.font = f(s);
      while (s > 20 && c.measureText(txt).width + 7 * txt.length > cw - 120) { s -= 1; c.font = f(s); }
      // reveal word by word
      c.letterSpacing = "7px";
      const total = c.measureText(txt).width;
      let x = -total / 2;
      c.textAlign = "left";
      arr.forEach((w, k) => {
        const s2 = w.w.toUpperCase() + (k < arr.length - 1 ? "  " : "");
        const ww = c.measureText(s2).width;
        const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.15, lt));
        c.globalAlpha = out * a; c.fillStyle = "#6b3a4c"; c.fillText(s2, x, y);
        x += ww;
      });
      c.letterSpacing = "0px"; c.textAlign = "center";
    };
    smallLine(before, -95);
    const hf = s => U.font(s, "Cormorant Garamond", 600, "italic");
    const hs = U.fit(c, hero.w, cw - 120, 150, hf, 50);
    c.font = hf(hs);
    const ha = U.outCubic(U.inv(hero.t0 - 0.05, hero.t0 + 0.3, lt));
    c.globalAlpha = out * ha; c.fillStyle = C.berry;
    c.fillText(hero.w, 0, 40 + (1 - ha) * 16);
    smallLine(after, 125);
    c.restore();
  },
});
