// Halftone Press: the whole frame printed as a newsprint halftone, headline overprinted in a tomato spot colour.
VFX.style({
  id: "prr-halftone-press", name: "Halftone Press", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["UnifrakturMaguntia", "Archivo Black", "Inter"],
  desc: "The footage becomes a coarse black halftone on cream newsprint with a blackletter masthead, and the line overprints word by word in tomato spot ink, slightly off register.",
  use: "News, hot takes and 'breaking' announcements with a tabloid, printed feel.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    // newsprint
    c.fillStyle = "#ece3cf"; c.fillRect(0, 0, S.W, S.H);
    const im = PRR.img(S, "paper.jpg");
    if (im) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.6; c.fillStyle = PRR.pat(c, im, 0, 0, 1.2); c.fillRect(0, 0, S.W, S.H); c.restore(); }
    // tone source: footage brightened so the red wall becomes a mid grey
    const T = U.layer("prr-hp-src");
    const bgG = T.c.createRadialGradient(S.W / 2, S.H * 0.4, 100, S.W / 2, S.H * 0.4, S.H * 0.8); bgG.addColorStop(0, "#f2f2f2"); bgG.addColorStop(1, "#a9a9a9");
    T.c.fillStyle = bgG; T.c.fillRect(0, 0, S.W, S.H);
    T.c.filter = "grayscale(1) brightness(1.1) contrast(1.35)"; T.c.drawImage(S.personCanvas, 0, 0); T.c.filter = "none";
    c.save(); c.globalAlpha = 0.9; PRR.halftone(c, S, T.cv, 11, "#1a1516", { angle: 0.785, gain: 1.05 }); c.restore();
    // masthead
    c.fillStyle = "#1a1516"; c.font = U.font(70, "UnifrakturMaguntia", 400); c.textAlign = "center";
    c.fillText("The Red Room Daily", S.W / 2, 400);
    c.fillRect(70, 420, 940, 4); c.fillRect(70, 428, 940, 1.5);
    c.font = U.font(18, "Inter", 700); c.letterSpacing = "4px"; c.fillText("LATE EDITION  ·  VOL. VII  ·  PRICE: ONE SCROLL", S.W / 2, 452); c.letterSpacing = "0px";
    // headline overprint
    const fontFn = s => U.font(s, "Archivo Black", 400);
    const words = PRR.up(S.words);
    const yTop = Math.max(980, S.head.y1 + 400), yBot = 1470;
    const fb = PRR.fitBox(c, words, 950, yBot - yTop, fontFn, 190, 1.02, 40, 0.2);
    const L = U.layer("prr-hp-head"), g = L.c; g.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => { if (!PRR.on(w, lt)) return; g.globalAlpha = U.clamp(PRR.k(w, lt, 0.08) * 1.4); g.fillStyle = w.emph ? K.cobalt : K.tomato; g.fillText(w.w, x0 + w.x, y); });
    });
    PRR.erode(g, S, 2 + S.seed, 1, 0.5, 0.5);
    c.save(); c.globalAlpha = out * 0.9; c.drawImage(L.cv, 4, -3); c.restore();
    c.save(); c.globalAlpha = out * 0.5; c.globalCompositeOperation = "multiply"; c.drawImage(L.cv, -3, 3); c.restore();
    PRR.grain(c, S, 0.3, "multiply");
  },
});
