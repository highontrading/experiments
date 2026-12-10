// Heartbeat: a giant glossy inflated cherry heart sits behind the speaker and throbs with his
// voice; the line builds over it in cream italic serif with a soft shine.
VFX.style({
  id: "pbp-heartbeat", name: "Heartbeat", bg: "blush-pink", family: "voice", collection: "poster",
  fonts: ["Playfair Display", "Inter"],
  desc: "A giant glossy inflated cherry heart balloon sits behind the speaker and throbs with every beat of his voice, while the line builds over it in cream italic serif.",
  use: "Love, gratitude, passion projects and heartfelt messages.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const amp = S.amp();
    const HS = 760;
    const heart = P.cache("hb-heart", () => {
      const cv = P.canvas(HS + 80, HS + 80), g = cv.getContext("2d"); g.fillStyle = "#fff"; P.heartPath(g, (HS + 80) / 2, (HS + 80) / 2 + HS * 0.04, HS * 0.47); g.fill();
      return { cv, ox: -(HS + 80) / 2, oy: -(HS + 80) / 2, w: cv.width, h: cv.height };
    });
    const lit = P.lit("hb", heart, { blur: 34, depth: 60, base: [222, 18, 46], deep: [255, 60, 80], amb: 0.45, dif: 0.65, spec: 1.3, shin: 80, spec2: 0.4, shin2: 8, rim: [110, 0, 20], rimK: 0.8 });
    const grow = U.outBack(U.clamp(lt / 0.5), 1.6);
    const beat = 1 + amp * 0.12 + Math.max(0, Math.sin(S.t * 7.5)) * 0.015;
    const cx = S.head.cx, cy = S.head.y1 + 250;
    c.save(); c.globalAlpha = out * 0.35; c.translate(cx + 30, cy + 50); c.scale(grow * beat * 1.05, grow * beat * 0.95); c.filter = "blur(22px) brightness(0.3)"; c.drawImage(heart.cv, heart.ox, heart.oy); c.restore();
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.scale(grow * beat, grow * beat); c.drawImage(lit.cv, lit.ox, lit.oy); c.restore();
    S.person(c);
    const F = (s, w) => U.font(s, "Playfair Display", w && w.emph ? 900 : 700, "italic");
    const lay = P.cache(`hb-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 960, maxH: 640, max: 170, min: 50, lh: 1.0, gap: 0.2, top: 820, valign: "middle", scale: w => w.emph ? 1.3 : 1 }));
    const act = U.activeIdx(S.words, lt);
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.25)); if (k <= 0) return;
      const s = 1 + (w.i === act ? amp * 0.08 : 0);
      c.save(); c.globalAlpha = out * k; c.font = F(w.size, w);
      c.translate(w.x + w.width / 2, w.y - w.size * 0.3 + (1 - k) * 20); c.scale(s, s); c.translate(-w.width / 2, w.size * 0.3);
      c.fillStyle = "rgba(90,0,20,0.45)"; c.fillText(w.txt, 4, 6);
      c.fillStyle = w.emph ? "#ff3d5c" : "#fff4e6"; c.fillText(w.txt, 0, 0);
      c.restore();
    });
    P.grain(c, S, 0.05);
  },
});
