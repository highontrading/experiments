// Swipe & Swell: a crisp tracked grotesk line; on the key word a butter-yellow highlighter swipes
// across and the word swells into a huge cherry italic serif that dominates the poster.
VFX.style({
  id: "pbp-swipe-swell", name: "Swipe & Swell", bg: "blush-pink", family: "emphasis", collection: "poster",
  fonts: ["Inter", "Gloock", "Gochi Hand"],
  desc: "Small tracked chocolate capitals carry the line while the key word gets a butter-yellow highlighter swipe and swells into a giant cherry serif that takes over the poster.",
  use: "Make one idea impossible to miss: the reveal, the number, the twist.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    let em = S.words.filter(w => w.emph); if (!em.length) em = [S.words[S.words.length - 1]];
    const isE = w => em.some(e => e.i === w.i);
    const Fs = s => U.font(s, "Inter", 800), Fb = s => U.font(s, "Gloock", 400);
    const lay = P.cache(`ss-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: (s, w) => isE(w) ? Fb(s) : Fs(s), txt: w => isE(w) ? w.w : w.w.toUpperCase(), maxW: 980, maxH: 900, max: 110, min: 30, lh: 1.15, gap: 0.3, top: 600, valign: "middle", scale: w => isE(w) ? 2.7 : 1, breakAt: (w, cur) => isE(w) || cur.words.some(x => isE(x)) }));
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.2)); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.textBaseline = "alphabetic";
      if (isE(w)) {
        // highlighter swipe first, then the swell
        const sw = U.inOut(U.clamp((lt - w.t0 + 0.05) / 0.25));
        c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "rgba(255,222,90,0.9)";
        c.beginPath(); const hy = w.y - w.size * 0.42, hh = w.size * 0.42;
        c.moveTo(w.x - 20, hy + 8); c.lineTo(w.x - 20 + (w.width + 40) * sw, hy - 4); c.lineTo(w.x - 20 + (w.width + 40) * sw, hy + hh); c.lineTo(w.x - 20, hy + hh + 10); c.closePath(); c.fill();
        c.restore();
        const sp = U.spring(lt - w.t0 - 0.12, 12, 0.42), s = 0.3 + 0.7 * sp;
        if (sp > 0) {
          c.translate(w.x + w.width / 2, w.y - w.size * 0.3); c.scale(s, s); c.translate(-w.width / 2, w.size * 0.3);
          c.font = Fb(w.size); c.fillStyle = "rgba(120,10,30,0.22)"; c.fillText(w.txt, 6, 8);
          c.fillStyle = C.cherry; c.fillText(w.txt, 0, 0);
        }
      } else {
        c.font = Fs(w.size); c.fillStyle = C.choc;
        c.fillText(w.txt, w.x, w.y + (1 - k) * 14);
      }
      c.restore();
    });
    // a marker arrow toward the swollen word
    const e = lay.items.find(isE);
    if (e) {
      const pr = U.clamp((lt - e.t0 - 0.3) / 0.35);
      const x1 = e.x - 20, y1 = e.y - e.size * 0.4, x0 = Math.max(90, x1 - 160), y0 = y1 - 150;
      c.save(); c.globalAlpha = out;
      if (e.x > 220) { P.marker(c, P.pts.arrow(x0, y0, x1, y1, -0.35), pr, C.cherry, 7); if (pr >= 1) P.marker(c, [[x1 - 34, y1 - 6], [x1, y1], [x1 - 14, y1 - 34]], 1, C.cherry, 7); }
      c.restore();
    }
    P.grain(c, S, 0.05);
  },
});
