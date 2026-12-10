// Marker Doodles: the speaker becomes the centre of a scribbled-on poster: a marker heart around
// his head, stars and sparkles, an arrow to him, and the line handwritten in the margins.
VFX.style({
  id: "pbp-marker-doodles", name: "Marker Doodles", bg: "blush-pink", family: "person", collection: "poster",
  fonts: ["Gochi Hand", "Caveat", "Inter"],
  desc: "The frame gets scribbled on like a teen's notebook: a cherry marker heart loops behind his head, stars and sparkles pop around him, an arrow points his way and the line is scrawled across the photo in fat marker.",
  use: "Personal, candid, behind-the-scenes and diary-style talking moments.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Gochi Hand", 400);
    const H = S.head, B = S.body;
    const lay = P.cache(`md-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, max: 170, min: 50, lh: 0.98, gap: 0.22, maxW: 940, maxH: 640, top: 830, valign: "middle" }));
    // heart behind the head
    c.save(); c.globalAlpha = out;
    const hp = U.clamp((lt - 0.1) / 0.8);
    P.marker(c, P.pts.heart(H.cx, H.cy + H.h * 0.05, H.h * 0.16), hp, C.cherry, 12);
    P.marker(c, P.pts.heart(H.cx + 6, H.cy + H.h * 0.08, H.h * 0.165), hp * 0.9, C.cherry, 5, 0.6);
    c.restore();
    S.person(c);
    const draw = (w, ox, i) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const p = U.clamp(t / 0.28), x = ox + w.x, rot = (U.hash(i * 3.1) - 0.5) * 0.1;
      c.save(); c.globalAlpha = out; c.translate(x, w.y); c.rotate(rot);
      c.beginPath(); c.rect(-10, -w.size * 1.2, (w.width + 20) * p, w.size * 1.6); c.clip();
      c.font = F(w.size); c.lineJoin = "round"; c.strokeStyle = "#fff4ea"; c.lineWidth = w.size * 0.12; c.strokeText(w.txt, 0, 0);
      c.fillStyle = w.emph ? C.cherry : C.ink; c.fillText(w.txt, 0, 0);
      c.restore();
      if (w.emph) { c.save(); c.globalAlpha = out; P.marker(c, P.pts.squiggle(x, w.y + w.size * 0.16, w.width, 6, 2), U.clamp((t - 0.25) / 0.3), C.cherry, 6); c.restore(); }
    };
    lay.items.forEach((w, i) => draw(w, 0, i));
    // doodles around him
    const d = (t0, f) => { const p = U.clamp((lt - t0) / 0.35); if (p > 0) { c.save(); c.globalAlpha = out; f(p); c.restore(); } };
    d(0.5, p => P.marker(c, P.pts.star(H.x0 - 110, H.y0 + 10, 40, 5, 0.45, -1.3), p, C.choc, 6));
    d(0.8, p => { P.sparkle(c, H.x0 - 60, H.cy + 60, 30 * U.outBack(p, 3), C.cherry, 0.2); P.sparkle(c, H.x0 - 150, H.cy + 90, 16 * U.outBack(p, 3), C.choc, 0.2); });
    d(1.0, p => P.marker(c, P.pts.heart(B.x1 + 40, B.y0 + B.h * 0.22, 26), p, C.cherry, 6));
    d(1.3, p => P.marker(c, P.pts.arrow(H.x1 + 150, H.y0 - 10, H.x1 + 20, H.cy, 0.35), p, C.choc, 6));
    const tg = U.clamp((lt - 1.1) / 0.4);
    if (tg > 0) { c.save(); c.globalAlpha = out * tg; c.font = U.font(46, "Caveat", 700); c.fillStyle = C.choc; c.translate(H.x1 + 90, H.y0 - 30); c.rotate(-0.1); c.fillText("main character", 0, 0); c.restore(); }
    P.grain(c, S, 0.05);
  },
});
