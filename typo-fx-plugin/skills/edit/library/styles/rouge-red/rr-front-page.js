// Front Page: a newsprint front page slides up, the headline stamping in word by word under a red tabloid banner.
VFX.style({
  id: "rr-front-page", name: "Front Page", bg: "rouge-red", family: "format",
  fonts: ["Anton", "Playfair Display"],
  desc: "A tilted sheet of newsprint slides up under a red tabloid banner and the line stamps in as a screaming black condensed headline, with the key word in red.",
  use: "News, hot takes, drama and 'breaking' announcements.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 5, chars: 22 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const up = U.outBack(U.inv(0, 0.4, lt), 1.1);
    const pw = 880, ph = 470, cx = S.W / 2, cy = 1230 + (1 - up) * 700;
    c.save(); c.translate(cx, cy); c.rotate(-0.035);
    c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 40; c.shadowOffsetY = 18;
    c.fillStyle = "#efe6d6"; c.fillRect(-pw / 2, -ph / 2, pw, ph); c.shadowColor = "transparent";
    // newsprint texture: faint column lines
    c.fillStyle = "rgba(40,20,20,0.10)";
    for (let i = 0; i < 9; i++) c.fillRect(-pw / 2 + 40, ph / 2 - 70 + (i % 3) * 18, i < 3 ? 240 : 0, 6);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(-pw / 2 + 40 + j * 280, ph / 2 - 76 + i * 18, 250, 6);
    // banner
    c.fillStyle = K.blood; c.fillRect(-pw / 2, -ph / 2, pw, 44);
    c.fillStyle = "#1a0a0c"; c.fillRect(-pw / 2 + 30, -ph / 2 + 58, pw - 60, 3); c.fillRect(-pw / 2 + 30, -ph / 2 + 66, pw - 60, 1);
    // headline
    const fontFn = s => U.font(s, "Anton", 400);
    const fit = RR.fitLines(c, RR.up(pg.words), pw - 70, 2, 150, fontFn, 60, 0.2);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap + 22;
    const top = -ph / 2 + 90 + (300 - (fit.lines.length * lh - 22)) / 2;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2, y = top + cap + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.03, w.t0 + 0.09, lt);
        const sc = U.lerp(1.5, 1, U.outCubic(k));
        c.save(); c.globalAlpha = a * U.clamp(k * 3); c.translate(x0 + w.x + w.width / 2, y - cap / 2); c.scale(sc, sc);
        c.fillStyle = w.emph ? K.blood : "#141012";
        c.fillText(w.w, -w.width / 2, cap / 2); c.restore();
      });
    });
    c.restore();
  },
});
