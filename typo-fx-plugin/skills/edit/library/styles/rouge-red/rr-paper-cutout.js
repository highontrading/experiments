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
    const pTop = 322, pBot = 1500;
    c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H * on); c.clip(); c.drawImage(L.cv, 0, 0);
    // oxblood margins keep the label and watermark legible: a printed sheet in a dark frame
    c.fillStyle = "#3a0710"; c.fillRect(0, 0, S.W, pTop); c.fillRect(0, pBot, S.W, S.H - pBot);
    c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, pTop, S.W, 6);
    c.restore();
    RR.grain(c, S, 0.05);
    S.person(c);
    // type: each word on its own torn cream paper strip, pasted on as spoken
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "DM Serif Display", 400);
    const fit = RR.fitLines(c, pg.words, 820, 2, 140, fontFn, 56, 0.34);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c, "Hd"), lh = cap + fit.size * 0.5, padX = fit.size * 0.14;
    const act = U.activeIdx(S.words, lt);
    const y0 = 1430 - (fit.lines.length - 1) * lh;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        const k = U.outBack(U.inv(w.t0 - 0.04, w.t0 + 0.16, lt), 2);
        const rot = (U.rnd(w.i * 13 + S.seed) - 0.5) * 0.07;
        c.save(); c.globalAlpha = on * U.clamp(k * 2);
        c.translate(x0 + w.x + w.width / 2, y - cap / 2); c.rotate(rot); c.scale(U.lerp(1.15, 1, U.clamp(k)), U.lerp(1.15, 1, U.clamp(k)));
        c.shadowColor = "rgba(30,5,8,0.45)"; c.shadowBlur = 14; c.shadowOffsetY = 6;
        c.fillStyle = w.i === act ? "#141012" : "#f6ecdd";
        const top = -cap / 2 - fit.size * 0.2, hh = cap + fit.size * 0.42;
        c.beginPath(); c.moveTo(-w.width / 2 - padX, top + 3); c.lineTo(w.width / 2 + padX, top); c.lineTo(w.width / 2 + padX - 3, top + hh); c.lineTo(-w.width / 2 - padX + 2, top + hh - 2); c.closePath(); c.fill();
        c.shadowColor = "transparent";
        c.fillStyle = w.i === act ? "#f6ecdd" : (w.emph ? K.blood : "#141012");
        c.fillText(w.w, -w.width / 2, cap / 2);
        c.restore();
      });
    });
    c.globalAlpha = 1;
  },
});
