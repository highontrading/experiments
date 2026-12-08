// Paper Cutout: the studio is swapped for flat cream paper; the speaker stays in colour like a collage cut-out, type printed on the paper.
VFX.style({
  id: "rr-paper-cutout", name: "Paper Cutout", bg: "rouge-red", family: "person",
  fonts: ["DM Serif Display", "Inter"],
  desc: "The red studio is knocked out to flat cream paper with a cast shadow, leaving the speaker as a collage cut-out, while the line prints on in big black Didone with the live word in red.",
  use: "Editorial, magazine-style and fashion-commentary reels that should feel like a printed spread.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    if (!S.matte) return;
    const on = U.inOut(U.inv(0.0, 0.32, lt)) * (1 - U.inCubic(S.outP));
    // paper wipes in from the top
    const L = U.layer("rr-paper"), g = L.c;
    g.fillStyle = "#f3e6d6"; g.fillRect(0, 0, S.W, S.H);
    // subtle paper vignette
    const vg = g.createRadialGradient(S.W / 2, S.H * 0.45, 200, S.W / 2, S.H * 0.45, 1200);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(90,40,20,0.18)"); g.fillStyle = vg; g.fillRect(0, 0, S.W, S.H);
    // cast shadow of the cut-out
    g.save(); g.filter = "blur(6px)"; g.globalAlpha = 0.35; g.drawImage(S.matte, 22, 16); g.restore();
    g.globalCompositeOperation = "source-in"; // keep shadow tint dark: draw shadow colour where alpha
    g.globalCompositeOperation = "source-over";
    c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H * on); c.clip(); c.drawImage(L.cv, 0, 0); c.restore();
    RR.grain(c, S, 0.05);
    S.person(c);
    // type
    const pages = U.pages(S.words, { max: 4, chars: 18 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "DM Serif Display", 400);
    const fit = RR.fitLines(c, pg.words, 880, 2, 150, fontFn, 60);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = fit.size * 0.98;
    const act = U.activeIdx(S.words, lt);
    const y0 = 1460 - (fit.lines.length - 1) * lh;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = 90, y = y0 + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.14, lt));
        c.globalAlpha = on * k;
        c.fillStyle = w.i === act ? K.blood : "#140608";
        c.fillText(w.w, x0 + w.x, y + (1 - k) * 18);
      });
    });
    c.globalAlpha = 1;
  },
});
