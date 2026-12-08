// Chalk Menu: a café chalkboard hangs behind him and the line is chalked on as today's special, mixing caps, script and outlines.
VFX.style({
  id: "plr-chalk-menu", name: "Chalk Menu", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Bebas Neue", "Kaushan Script", "Courier Prime"],
  desc: "A wood-framed café chalkboard hangs behind him; the line is chalked on word by word like today's special, tall dusty capitals mixed with a looping script key word, flourishes and a little chalk star.",
  use: "Recipes, tips of the day, menus of options and anything you'd write on a café board.",
  needs: ["cut"],
  assets: PLR.A("chalkboard.jpg", "wood.jpg", "tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const BX = 80, BY = 300, BW = 920, BH = 900, F = 28;
    const L = P.memo("cm" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 9, fill: true, maxW: BW - 2 * F - 110, maxH: BH - 2 * F - 200, maxSize: 170, lh: 1.08, gap: 0.26,
      txt: w => w.emph ? P.bare(w.w) : w.w.toUpperCase(),
      font: (s, w) => w.emph ? U.font(s * 0.92, "Kaushan Script", 400) : U.font(s, "Bebas Neue", 400),
      ls: (s, w) => w.emph ? 0 : s * 0.03,
    }));
    const lay = U.layer("plr-cm"); const g = lay.c;
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    g.setTransform(z, 0, 0, z, ox, oy);
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    g.globalAlpha = a;
    const board = P.cache("cmboard", BW, BH, q => {
      const ck = P.img(S, "chalkboard.jpg"), wd = P.img(S, "wood.jpg");
      q.fillStyle = wd ? P.pat(q, wd, 0.6) : "#8a5a33"; q.fillRect(0, 0, BW, BH);
      q.fillStyle = "rgba(70,35,15,0.35)"; q.fillRect(0, 0, BW, BH);
      q.fillStyle = ck ? P.pat(q, ck, 1.2) : "#2b302c"; q.fillRect(F, F, BW - 2 * F, BH - 2 * F);
      // inner bevel
      q.strokeStyle = "rgba(0,0,0,0.5)"; q.lineWidth = 6; q.strokeRect(F + 3, F + 3, BW - 2 * F - 6, BH - 2 * F - 6);
      q.strokeStyle = "rgba(255,230,200,0.18)"; q.lineWidth = 2; q.strokeRect(2, 2, BW - 4, BH - 4);
      // ghost of erased old writing
      q.save(); q.globalAlpha = 0.07; q.fillStyle = "#fff"; q.font = U.font(90, "Kaushan Script", 400); q.translate(200, 600); q.rotate(-0.1); q.fillText("soup of the day", 0, 0); q.restore();
      q.save(); q.globalAlpha = 0.05; q.fillStyle = "#fff"; q.fillRect(F + 60, F + 420, 600, 120); q.restore();
    });
    g.save(); P.shadow(g, 30, 0.55, 16, 4); g.drawImage(board, BX, BY); g.restore();
    // chalk layer
    const ch = U.layer("plr-cm-ch").c; ch.setTransform(z, 0, 0, z, ox, oy);
    const cx = BX + BW / 2;
    // header
    const ha = U.inv(0.05, 0.5, S.lt);
    if (ha > 0) {
      ch.fillStyle = "rgba(245,242,232,0.95)"; ch.font = U.font(30, "Courier Prime", 700); ch.textAlign = "center"; ch.letterSpacing = "10px";
      ch.fillText("TODAY'S SPECIAL", cx, BY + F + 74); ch.letterSpacing = "0px"; ch.textAlign = "left";
      P.strokes(ch, [P.shUnder(cx - 300, cx - 190, BY + F + 64, 3, 2), P.shUnder(cx + 190, cx + 300, BY + F + 64, 5, 2)], ha, { col: "rgba(245,242,232,0.9)", w: 4 });
    }
    const top = BY + F + 120 + (BH - 2 * F - 200 - L.height) / 2;
    let k = 0, keyBox = null;
    L.lines.forEach((ln, li) => {
      const lx = cx - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y;
        ch.save(); ch.beginPath(); ch.rect(x - 20, y - ln.s * 1.3, (it.width + 40) * U.outCubic(p), ln.s * 1.8); ch.clip();
        ch.font = it.f; ch.letterSpacing = it.ls + "px";
        if (w.emph) { ch.fillStyle = "#f4c95d"; ch.fillText(it.t, x, y); keyBox = { x, y, w: it.width, s: ln.s, p }; }
        else if (li % 3 === 1) { ch.strokeStyle = "rgba(246,243,234,0.95)"; ch.lineWidth = Math.max(2.5, ln.s * 0.035); ch.strokeText(it.t, x, y); ch.fillStyle = "rgba(246,243,234,0.18)"; ch.fillText(it.t, x, y); }
        else { ch.fillStyle = "rgba(246,243,234,0.96)"; ch.fillText(it.t, x, y); }
        ch.letterSpacing = "0px"; ch.restore();
      });
    });
    if (keyBox) P.strokes(ch, [P.shSquig(keyBox.x, keyBox.x + keyBox.w, keyBox.y + keyBox.s * 0.22, 6, Math.max(2, Math.round(keyBox.w / 60)), 3)], U.inv(0.5, 1, keyBox.p), { col: "rgba(244,201,93,0.9)", w: 5 });
    // flourish + star at the end
    const last = S.words[S.words.length - 1], fp = U.inv(last.t1 - 0.1, last.t1 + 0.6, S.lt);
    if (fp > 0) {
      const fy = BY + BH - F - 70;
      P.strokes(ch, [[[cx - 240, fy], [cx - 40, fy]], [[cx + 40, fy], [cx + 240, fy]]], fp, { col: "rgba(246,243,234,0.85)", w: 4 });
      P.strokes(ch, [P.shStar(cx, fy, 20, 5)], fp, { col: "#f4c95d", w: 4 });
    }
    ch.setTransform(1, 0, 0, 1, 0, 0);
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(ch, tt, 0.5, 0.7, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.save(); g.shadowColor = "rgba(255,255,255,0.25)"; g.shadowBlur = 6; g.drawImage(ch.canvas, 0, 0); g.restore();
    P.relight(g, S, 0.7);
    c.save(); c.globalAlpha = out; c.drawImage(lay.cv, 0, 0); c.restore();
    S.person(c);
    P.grain(c, S, 0.07);
  },
});
