// Riso Print: two-ink risograph poster, him in cobalt, headline in tomato overprinting him, slightly off register.
VFX.style({
  id: "prr-riso-print", name: "Riso Print", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["Bowlby One", "Inter"],
  desc: "The frame becomes a two-colour risograph poster on cream stock: he is printed in grainy cobalt, and the line overprints him in big tomato letters, the two inks mixing where they cross and drifting out of register.",
  use: "Art, design, culture and indie launches: a printed-matter look that stays readable over the person.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const reg = Math.floor(S.t * 4);
    // paper
    c.fillStyle = "#f2e8d5"; c.fillRect(0, 0, S.W, S.H);
    const im = PRR.img(S, "paper.jpg");
    if (im) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.6; c.fillStyle = PRR.pat(c, im, 0, 0, 1); c.fillRect(0, 0, S.W, S.H); c.restore(); }
    // cobalt drum: person tones
    const A = U.layer("prr-riso-a"), a = A.c;
    a.fillStyle = "#fff"; a.fillRect(0, 0, S.W, S.H);
    a.filter = "grayscale(1) brightness(1.25) contrast(1.6)"; a.drawImage(S.personCanvas, 0, 0); a.filter = "none";
    a.globalCompositeOperation = "screen"; a.fillStyle = "#1f3fbf"; a.fillRect(0, 0, S.W, S.H);
    PRR.erode(a, S, 9, 1, 0.5, 0.18);
    c.save(); c.globalCompositeOperation = "multiply"; c.drawImage(A.cv, U.noise1(reg) * 3, U.noise1(reg + 5) * 3); c.restore();
    // tomato drum: headline
    const fontFn = s => U.font(s, "Bowlby One", 400);
    const words = PRR.up(S.words);
    const fb = PRR.fitBox(c, words, 980, 1080, fontFn, 230, 0.98, 50, 0.16);
    const B = U.layer("prr-riso-b"), b = B.c; b.font = fontFn(fb.size);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = 860 - blockH / 2 + fb.asc;
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2;
      ln.words.forEach(w => { if (!PRR.on(w, lt)) return; const k = PRR.k(w, lt, 0.1); b.globalAlpha = U.clamp(k * 1.4); b.fillStyle = w.emph ? K.acid : "#f0462a"; b.fillText(w.w, x0 + w.x, y0 + li * fb.lh); });
    });
    PRR.erode(b, S, 21, 2, 0.45, 0.4);
    c.save(); c.globalAlpha = out * 0.92; c.globalCompositeOperation = "multiply"; c.drawImage(B.cv, 7 + U.noise1(reg + 2) * 4, -5 + U.noise1(reg + 8) * 3); c.restore();
    // tiny print matter
    c.save(); c.globalAlpha = out; c.fillStyle = "#1f3fbf"; c.font = U.font(19, "Inter", 800); c.letterSpacing = "5px";
    c.fillText("2 COLOUR RISO — 300 COPIES", 70, 1500); c.textAlign = "right"; c.fillText("TOMATO / COBALT", 1010, 1500); c.restore();
    PRR.grain(c, S, 0.3, "multiply");
  },
});
