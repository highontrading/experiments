// Knockout Card: a heavy black card rises over his legs with the words die-cut out of it, the scene showing through.
VFX.style({
  id: "prr-knockout-card", name: "Knockout Card", bg: "rouge-red", family: "inverse", collection: "poster",
  fonts: ["Archivo", "Inter"],
  desc: "A thick matte black card slides up over the lower frame and every word is die-cut out of it as it is spoken, so his legs and the red floor show through the letters, with bevelled cut edges and a cobalt key word.",
  use: "Minimal, high-contrast statements; product and brand lines that should feel premium but street.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => `normal 900 condensed ${Math.round(s)}px "Archivo"`;
    const top = Math.max(S.head.y1 + 380, 900);
    const rise = U.outCubic(U.inv(0, 0.4, lt));
    const ct = top + (1 - rise) * 1100;
    const fb = PRR.fitBox(c, PRR.up(S.words), 940, 1500 - top - 100, fontFn, 260, 0.98, 40, 0.18);
    const L = U.layer("prr-kc"), g = L.c;
    g.fillStyle = "#0e0c0d"; g.fillRect(0, ct, S.W, S.H - ct);
    const cl = PRR.img(S, "paper.jpg");
    if (cl) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.3; g.fillStyle = PRR.pat(g, cl, 0, 0, 1); g.fillRect(0, ct, S.W, S.H - ct); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    g.fillStyle = "rgba(255,255,255,0.7)"; g.font = U.font(18, "Inter", 800); g.letterSpacing = "6px"; g.fillText("DIE-CUT EDITION  —  01 / 40", 70, ct + 48); g.letterSpacing = "0px";
    g.font = fontFn(fb.size);
    const y0 = ct + 80 + fb.asc;
    const cuts = [];
    fb.lines.forEach((ln, li) => ln.words.forEach(w => { if (PRR.on(w, lt)) cuts.push({ w, x: S.W / 2 - ln.width / 2 + w.x, y: y0 + li * fb.lh }); }));
    // bevel highlight, then punch
    g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,255,255,0.22)"; cuts.forEach(p => g.fillText(p.w.w, p.x + 3, p.y + 3)); g.restore();
    g.save(); g.globalCompositeOperation = "destination-out"; cuts.forEach(p => { const k = PRR.k(p.w, lt, 0.1); g.globalAlpha = U.clamp(k * 1.5); g.fillText(p.w.w, p.x, p.y); }); g.restore();
    c.save(); c.globalAlpha = out;
    // what shows through the cuts: the scene, lifted with a cream wash so it reads against the black card
    c.save(); c.beginPath(); c.rect(0, ct, S.W, S.H - ct); c.clip(); c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(241,227,200,0.85)"; c.fillRect(0, ct, S.W, S.H - ct); c.restore();
    // cobalt backing behind the key word
    cuts.filter(p => p.w.emph).forEach(p => { c.fillStyle = K.cobalt; c.fillRect(p.x - 10, p.y - fb.asc - 10, p.w.width + 20, fb.asc + 20); });
    c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 30; c.shadowOffsetY = -6; c.drawImage(L.cv, 0, 0);
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
