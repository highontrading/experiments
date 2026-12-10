// Coffee Zine: the shot becomes a photocopied zine page with a xeroxed photo of him, a cut-and-paste headline and coffee rings.
VFX.style({
  id: "plr-coffee-zine", name: "Coffee Zine", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Anton", "Special Elite", "Reenie Beanie"],
  desc: "A stapled, photocopied zine page fills the frame: a gritty black-and-white xerox of him, a heavy headline pasted up word by word, typewritten strips, a ballpoint circle on the key word and coffee rings soaked into the paper.",
  use: "Punk, DIY, indie-creator and behind-the-scenes lines; anything raw and self-published.",
  needs: [],
  assets: PLR.A("newsprint.jpg", "coffee.png", "crumple.jpg", "speckle.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const PX = 40, PY = 250, PW = 1000, PH = 1330;
    const L = P.memo("cz" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 6, fill: true, maxW: PW - 140, maxH: 470, maxSize: 170, lh: 0.98, gap: 0.2,
      txt: w => w.w.toUpperCase(), font: (s, w) => U.font(s, "Anton", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    const g = U.layer("plr-cz").c;
    g.translate(540, 915); g.rotate(-0.018); g.translate(-540, -915);
    P.paper(g, PX, PY, PW, PH, { seed: 12, tex: P.img(S, "newsprint.jpg"), sides: "", crumple: P.img(S, "crumple.jpg"), crA: 0.45, shadow: [30, 0.55, 14, 4] });
    // xerox photo of him
    const IX = PX + 60, IY = PY + 560, IW = PW - 120, IH = PH - 640;
    const F = U.layer("plr-cz-f"); const f = F.c;
    f.filter = "grayscale(1) contrast(2.3) brightness(1.15)";
    const [sx, sy] = S.map(170, 560); const sw = 900 * S.zoom, sh = sw * IH / IW;
    f.drawImage(S.footage, sx, sy, sw, sh, 0, 0, IW, IH); f.filter = "none";
    f.globalCompositeOperation = "multiply"; const spk = P.img(S, "speckle.png"); if (spk) { f.fillStyle = P.pat(f, spk, 1); f.fillRect(0, 0, IW, IH); }
    f.globalCompositeOperation = "source-over";
    g.save(); g.beginPath(); g.rect(IX, IY, IW, IH); g.clip();
    g.globalCompositeOperation = "multiply"; g.drawImage(F.cv, 0, 0, IW, IH, IX, IY, IW, IH); g.globalCompositeOperation = "source-over";
    g.restore();
    // typewritten strip (meta)
    g.save(); g.translate(IX + 40, IY - 22); g.rotate(-0.02);
    P.paper(g, 0, -26, 470, 46, { seed: 3, col: "#f4efe2", sides: "lr", jag: 3, shadow: [6, 0.35, 2] });
    g.fillStyle = "#222"; g.font = U.font(24, "Special Elite", 400); g.fillText("issue no. 3 — notes from the sofa", 16, 6); g.restore();
    // headline pasted up word by word (xerox black, slightly rough)
    const top = PY + 70 + (470 - L.height) / 2;
    let k = 0, keyBox = null;
    L.lines.forEach((ln, li) => {
      const lx = PX + 70 + P.j(li + 9, 10);
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = P.show(w, S.lt, 0.16); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y;
        g.save(); g.translate(x + it.width / 2, y); g.rotate(P.j(idx * 3 + S.seed, 0.02)); g.scale(1 + 0.12 * (1 - U.outCubic(p)), 1 + 0.12 * (1 - U.outCubic(p)));
        g.globalAlpha = U.clamp(p * 3);
        g.font = it.f; g.fillStyle = "#141210"; g.globalCompositeOperation = "multiply"; g.fillText(it.t, -it.width / 2, 0);
        g.restore();
        if (w.emph) keyBox = { x, y, w: it.width, s: ln.s, w0: w };
      });
    });
    if (keyBox) {
      const kp = U.inv(keyBox.w0.t0 + 0.15, keyBox.w0.t0 + 0.7, S.lt);
      P.strokes(g, [P.shLoop(keyBox.x + keyBox.w / 2, keyBox.y - keyBox.s * 0.36, keyBox.w / 2 + 34, keyBox.s * 0.62, 7)], kp, { col: "rgba(30,60,170,0.85)", w: 5 });
      if (kp > 0.9) { g.fillStyle = "rgba(30,60,170,0.85)"; g.font = U.font(52, "Reenie Beanie", 400); g.globalAlpha = U.inv(0.9, 1, kp); g.fillText("yes!!", keyBox.x + keyBox.w + 20, keyBox.y - keyBox.s * 0.9); g.globalAlpha = 1; }
    }
    // coffee rings soaked into the page
    const cof = P.img(S, "coffee.png");
    if (cof) { g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.8; g.drawImage(cof, PX + PW - 560, PY + 380, 620, 620); g.globalAlpha = 0.55; g.drawImage(cof, PX - 160, PY + PH - 420, 480, 480); g.restore(); }
    // staples
    [[PX + 18, PY + 300], [PX + 18, PY + PH - 300]].forEach(([x, y]) => { g.fillStyle = "#9a9a98"; g.fillRect(x - 3, y - 34, 6, 68); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(x - 3, y - 34, 2, 68); });
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.6);
    c.save(); c.globalAlpha = out * a; c.translate(0, (1 - a) * 60); c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.1);
  },
});
