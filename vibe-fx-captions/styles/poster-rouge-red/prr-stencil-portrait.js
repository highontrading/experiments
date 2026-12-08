// Stencil Portrait: he becomes a two-layer spray stencil on the red wall, overspray and runs, slogan sprayed below.
VFX.style({
  id: "prr-stencil-portrait", name: "Stencil Portrait", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Black Ops One", "Inter"],
  desc: "He is turned into a two-tone street-art stencil sprayed straight onto the red wall, black shadows and cream highlights with soft overspray and paint runs, and the line is sprayed below in stencil capitals.",
  use: "Statements, activism and iconic one-liners that should feel like street art.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const sk = U.outCubic(U.inv(0.0, 0.45, lt));
    // wipe the real person off the wall: blurred wall copy over his silhouette
    const W = U.layer("prr-sp-wall", 540, 960); W.c.filter = "blur(20px)"; W.c.drawImage(S.footage, -130, 0, 540, 960); W.c.drawImage(S.footage, 130, 0, 540, 960); W.c.filter = "none";
    W.c.globalCompositeOperation = "destination-in"; W.c.drawImage(PRR.dilate(S, 14, "prr-sp-d").cv, 0, 0);
    c.save(); c.globalAlpha = sk; c.drawImage(W.cv, 0, 0, S.W, S.H); c.restore();
    // two-level stencil
    const T = U.layer("prr-sp-st"), t = T.c;
    t.filter = "grayscale(1) brightness(1.05) contrast(7)"; t.drawImage(S.personCanvas, 0, 0); t.filter = "none";
    t.globalCompositeOperation = "multiply"; t.fillStyle = K.bone; t.fillRect(0, 0, S.W, S.H);
    t.globalCompositeOperation = "destination-in"; t.drawImage(S.matte || S.personCanvas, 0, 0);
    t.globalCompositeOperation = "source-over";
    PRR.erode(t, S, 4, 1, 0.6, 0.35);
    // overspray halo
    const Hh = U.layer("prr-sp-halo", 540, 960); Hh.c.filter = "blur(4px)"; Hh.c.drawImage(PRR.dilate(S, 4, "prr-sp-h").cv, 0, 0); Hh.c.filter = "none";
    c.save(); c.globalAlpha = 0.35 * sk * out; c.drawImage(Hh.cv, 0, 0, S.W, S.H); c.restore();
    // reveal top to bottom like a spray pass
    c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H * sk + 60); c.clip(); c.globalAlpha = out; c.drawImage(T.cv, 0, 0); c.restore();
    // slogan
    const fontFn = s => U.font(s, "Black Ops One", 400);
    const yTop = PRR.legsTop(S), yBot = 1490;
    const fb = PRR.fitBox(c, PRR.up(S.words), 960, yBot - yTop, fontFn, 150, 1.08, 36, 0.24);
    const L = U.layer("prr-sp-txt"), g = L.c; g.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = yTop + fb.asc + li * fb.lh;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const k = U.inv(w.t0 - 0.04, w.t0 + 0.2, lt), col = w.emph ? K.acid : K.bone;
        g.save(); g.globalAlpha = 0.3 * k; g.filter = "blur(8px)"; g.fillStyle = col; g.fillText(w.w, x0 + w.x, y); g.restore();
        g.save(); g.beginPath(); g.rect(x0 + w.x - 10, y - fb.asc - 20, (w.width + 20) * U.outCubic(k), fb.asc + 40); g.clip(); g.lineJoin = "round"; g.lineWidth = fb.size * 0.1; g.strokeStyle = "#0c0a0b"; g.strokeText(w.w, x0 + w.x + 4, y + 5); g.fillStyle = "#0c0a0b"; g.fillText(w.w, x0 + w.x + 4, y + 5); g.fillStyle = col; g.fillText(w.w, x0 + w.x, y); g.restore();
        PRR.drips(g, x0 + w.x + 6, x0 + w.x + w.width - 6, y - 2, U.inv(w.t0 + 0.2, w.t0 + 2.4, lt), w.i * 3 + 7, col, 2, 50, 5);
      });
    });
    PRR.erode(g, S, 17, 1, 0.5, 0.3);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    PRR.grain(c, S, 0.26);
  },
});
