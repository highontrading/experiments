// Torn Through: he bursts through a printed poster; a ragged hole round his upper body, headline on the paper below.
VFX.style({
  id: "prr-torn-through", name: "Torn Through", bg: "rouge-red", family: "person", collection: "poster",
  fonts: ["Anton", "Instrument Serif", "Inter"],
  desc: "A cream poster covers the frame and he bursts through it: a ragged torn hole opens around his head and shoulders while the headline prints word by word on the paper below.",
  use: "Big reveals, comebacks and announcements: breaking through is the whole message.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const open = U.outCubic(U.inv(0.0, 0.45, lt));
    const cutY = S.head.y1 + 360;
    // hole = dilated matte, only above cutY with a ragged lower edge
    const H = PRR.dilate(S, 28 + 26 * open, "prr-tt-hole", 0.5, 3, 18);
    const hc = H.c; hc.save(); hc.scale(0.5, 0.5); hc.globalCompositeOperation = "destination-out"; hc.beginPath(); hc.moveTo(0, S.H);
    for (let x = 0; x <= S.W; x += 18) hc.lineTo(x, cutY + U.noise1(x * 0.04) * 26 + (U.hash(x) - 0.5) * 16 - (1 - open) * 500);
    hc.lineTo(S.W, S.H); hc.closePath(); hc.fill(); hc.restore();
    // torn white fibre edge = hole grown a bit more (half resolution)
    const E = U.layer("prr-tt-edge", 540, 960); E.c.drawImage(H.cv, 0, 0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = (9 + U.hash(i * 3) * 8) / 2; E.c.drawImage(H.cv, Math.cos(a) * r, Math.sin(a) * r); }
    // paper
    const Pp = U.layer("prr-tt-paper"), p = Pp.c;
    p.fillStyle = "#f4ead6"; p.fillRect(0, 0, S.W, S.H);
    const im = PRR.img(S, "paper.jpg"), wr = PRR.img(S, "wrinkle.jpg");
    if (im) { p.globalCompositeOperation = "multiply"; p.globalAlpha = 0.55; p.fillStyle = PRR.pat(p, im, 0, 0, 1.1); p.fillRect(0, 0, S.W, S.H); p.globalAlpha = 1; }
    if (wr) { p.globalCompositeOperation = "overlay"; p.globalAlpha = 0.5; p.fillStyle = PRR.pat(p, wr, 100, 40, 1.3); p.fillRect(0, 0, S.W, S.H); p.globalAlpha = 1; }
    p.globalCompositeOperation = "multiply";
    // headline on the lower paper
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const yTop = Math.max(cutY + 70, 980), yBot = 1480;
    const fb = PRR.fitBox(c, words, 940, yBot - yTop, fontFn, 240, 1.04, 50, 0.2);
    const by = yTop + fb.asc + Math.max(0, (yBot - yTop - (fb.asc + (fb.lines.length - 1) * fb.lh)) / 2);
    p.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => {
      const x0 = 70 + (940 - ln.width) / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        p.globalAlpha = U.clamp(PRR.k(w, lt, 0.1) * 1.3);
        p.fillStyle = w.emph ? K.tomato : "#1a1213"; p.fillText(w.w, x0 + w.x, by + li * fb.lh);
      });
    });
    p.globalAlpha = 1;
    p.fillStyle = "#1a1213"; p.font = U.font(20, "Inter", 700); p.letterSpacing = "5px";
    p.fillText("ISSUE 07", 70, 330); p.textAlign = "right"; p.fillText("RED ROOM PRESS", 1010, 330); p.textAlign = "left"; p.letterSpacing = "0px";
    p.font = U.font(44, "Instrument Serif", 400, "italic"); p.fillText("vol. seven, side A", 70, yTop - 18);
    PRR.erode(p, S, 8, 1, 0.9, 0.2);
    p.globalCompositeOperation = "destination-out"; p.drawImage(E.cv, 0, 0, S.W, S.H);
    // white torn core of the paper around the hole
    const R = U.layer("prr-tt-ring", 540, 960); R.c.drawImage(E.cv, 0, 0); R.c.globalCompositeOperation = "destination-out"; R.c.drawImage(H.cv, 0, 0);
    PRR.fillAlpha(R, "#fbf7ef");
    p.globalCompositeOperation = "source-over"; p.drawImage(R.cv, 0, 0, S.W, S.H);
    // composite: footage + person shown in hole, paper with shadow on top
    c.save(); c.globalAlpha = out; c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 30; c.shadowOffsetX = 0; c.shadowOffsetY = 10;
    c.drawImage(Pp.cv, 0, 0); c.restore();
    // he leans out: the person over the paper only inside the upper zone
    const Q = U.layer("prr-tt-person"); Q.c.drawImage(S.personCanvas, 0, 0); Q.c.globalCompositeOperation = "destination-in"; Q.c.drawImage(H.cv, 0, 0, S.W, S.H);
    c.save(); c.globalAlpha = out; c.drawImage(Q.cv, 0, 0); c.restore();
    PRR.grain(c, S, 0.22);
  },
});
