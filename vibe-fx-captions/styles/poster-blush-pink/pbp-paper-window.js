// Paper Window: a sheet of butter-yellow paper hangs behind the speaker and another torn strip
// sits in front of him; every word is cut clean out of the paper, so the scene shows through.
VFX.style({
  id: "pbp-paper-window", name: "Paper Window", bg: "blush-pink", family: "inverse", collection: "poster",
  fonts: ["Archivo Black", "Inter"],
  desc: "Butter-yellow paper hangs behind the speaker and a torn strip lies across him; each word is knife-cut out of the paper as it is spoken, so the pink studio and the speaker show through the letters with real paper-edge shadows.",
  use: "Statements and reveals that should feel crafted, graphic and a little bit art-school.",
  needs: ["cut"],
  assets: ["assets/tex/poster-blush-pink/paper.jpg"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Archivo Black", 400);
    const o = { font: F, upper: true, strip: true, max: 260, min: 50, lh: 0.9, gap: 0.16 };
    const lay = P.cache(`pw-lay|${P.key(S)}`, () => P.split(c, S.words, { ...o, top: 300, maxH: 300, maxW: 1000, maxLines: 2, valign: "middle" }, { ...o, top: 880, maxH: 540, maxW: 940, valign: "middle" }, 1.15));
    const tex = S.img(P.A("paper.jpg"));
    const sheet = (key, x, y, w, h, seed, words) => {
      const L = U.layer(key), g = L.c;
      P.tornRect(g, x, y, w, h, seed, 9); g.fillStyle = "#ffd85e"; g.fill();
      if (tex) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.9; g.fillStyle = g.createPattern(tex, "repeat"); g.fill(); g.globalAlpha = 1; }
      g.globalCompositeOperation = "destination-out";
      for (const w of words) {
        const k = U.outCubic(P.k(w, lt, 0.22)); if (k <= 0) continue;
        g.save(); g.font = F(w.size); g.translate(w.x + w.width / 2, w.y - w.size * 0.36); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); g.globalAlpha = k;
        g.fillText(w.txt, -w.width / 2, w.size * 0.36); g.restore();
      }
      g.globalCompositeOperation = "source-over";
      return L.cv;
    };
    const slide = U.outCubic(U.inv(0, 0.4, lt));
    const A = lay.a, B = lay.b;
    const backCv = sheet("pbp-pw-a", 30, A.top - 50 - (1 - slide) * 500, 1020, A.bottom - A.top + 100, 3 + S.seed, A.items);
    c.save(); c.globalAlpha = out; c.shadowColor = "rgba(90,30,10,0.45)"; c.shadowBlur = 22; c.shadowOffsetX = 6; c.shadowOffsetY = 12;
    c.drawImage(backCv, 0, 0); c.restore();
    S.person(c);
    if (B) {
      const sl = U.outCubic(U.inv(0.1, 0.5, lt));
      const fCv = sheet("pbp-pw-b", 50 + (1 - sl) * 1100, B.top - 46, 980, B.bottom - B.top + 92, 9 + S.seed, B.items);
      c.save(); c.globalAlpha = out; c.translate(540, B.top); c.rotate(-0.025); c.translate(-540, -B.top);
      c.shadowColor = "rgba(70,20,10,0.5)"; c.shadowBlur = 26; c.shadowOffsetX = 8; c.shadowOffsetY = 14;
      c.drawImage(fCv, 0, 0); c.restore();
      // tape
      c.save(); c.globalAlpha = out * sl * 0.8; c.translate(120 + (1 - sl) * 1100, B.top - 40); c.rotate(-0.5); c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(-70, -22, 140, 44); c.restore();
    }
    P.grain(c, S, 0.06);
  },
});
