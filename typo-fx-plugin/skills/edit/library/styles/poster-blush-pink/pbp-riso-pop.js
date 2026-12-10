// Riso Pop: the whole frame is reprinted as a two-colour risograph: the scene in fluoro pink ink,
// the type in lilac ink behind the speaker, overprinting, slightly misregistered, on grainy paper.
VFX.style({
  id: "pbp-riso-pop", name: "Riso Pop", bg: "blush-pink", family: "format", collection: "poster",
  fonts: ["Rubik Mono One", "Inter"],
  desc: "The frame turns into a two-colour risograph print: the speaker in fluoro-pink ink on grainy cream paper and the line stamped in huge lilac capitals behind him, overprinting and slightly out of register.",
  use: "Zine, music, art and indie-brand content that wants a printed, analogue feel.",
  needs: ["cut"],
  assets: ["assets/tex/poster-blush-pink/paper.jpg"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Rubik Mono One", 400);
    const lay = P.cache(`rp-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 1000, maxH: 1150, max: 230, min: 50, lh: 1.0, gap: 0.22, top: 330, valign: "middle" }));
    const tex = S.img(P.A("paper.jpg"));
    const mix = U.outCubic(U.inv(0, 0.3, lt)) * out;
    // pink ink scene
    const L = U.layer("pbp-riso"), g = L.c;
    g.filter = "grayscale(1) contrast(1.35) brightness(1.12)"; g.drawImage(S.footage, 0, 0); g.filter = "none";
    g.globalCompositeOperation = "screen"; g.fillStyle = "#ff4fa3"; g.fillRect(0, 0, 1080, 1920);
    // halftone-ish dot screen
    const dots = P.cache("riso-dots", () => { const cv = P.canvas(9, 9), d = cv.getContext("2d"); d.fillStyle = "#fff"; d.fillRect(0, 0, 9, 9); d.fillStyle = "#e7dccd"; d.beginPath(); d.arc(4.5, 4.5, 2.4, 0, Math.PI * 2); d.fill(); return cv; });
    g.globalCompositeOperation = "multiply"; g.fillStyle = g.createPattern(dots, "repeat"); g.fillRect(0, 0, 1080, 1920);
    c.save(); c.globalAlpha = mix;
    c.fillStyle = "#f6efe2"; c.fillRect(0, 0, 1080, 1920);
    if (tex) { c.fillStyle = c.createPattern(tex, "repeat"); c.fillRect(0, 0, 1080, 1920); }
    c.globalCompositeOperation = "multiply"; c.drawImage(L.cv, 0, 0);
    c.restore();
    // lilac ink type, knocked back behind the person (70%), misregistered
    const T = U.layer("pbp-riso-t"), t = T.c;
    t.fillStyle = "#6f5be0";
    lay.items.forEach((w, i) => {
      const k = P.k(w, lt, 0.12); if (k <= 0) return;
      const j = (1 - U.outCubic(U.clamp((lt - w.t0) / 0.35))) * 18;
      t.save(); t.font = F(w.size); t.globalAlpha = U.clamp(k * 2); t.fillText(w.txt, w.x + j, w.y - j * 0.5); t.restore();
    });
    const m = S.matte;
    if (m) { t.globalCompositeOperation = "destination-out"; t.globalAlpha = 0.72; t.drawImage(m, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = "source-over"; }
    // ink texture: speckle the type
    t.globalCompositeOperation = "destination-out"; t.globalAlpha = 0.35; t.fillStyle = t.createPattern(P.grainTile(), "repeat"); t.fillRect(0, 0, 1080, 1920); t.globalAlpha = 1; t.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.globalCompositeOperation = "multiply"; c.drawImage(T.cv, 5, 3); c.restore();
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.save(); c.globalAlpha = a; c.globalCompositeOperation = "multiply";
    P.meta(c, "RISO EDITION 2/2 — PINK + LILAC", 70, 1490, 18, "#6f5be0", "left", 4);
    P.meta(c, "PRINTED BY HAND", 1010, 1490, 18, "#ff4fa3", "right", 4);
    c.restore();
    P.grain(c, S, 0.12);
  },
});
