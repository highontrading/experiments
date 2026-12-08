// Soft Serif: centred Cormorant lines; each word condenses out of a warm blur and settles upward.
VFX.style({
  id: "lr-fade-serif", name: "Soft Serif", bg: "living-room", family: "reveal",
  fonts: ["Cormorant Garamond"],
  desc: "Elegant centred serif lines where every word condenses out of a soft blur and drifts up into place.",
  use: "Calm, reflective talking-head moments where you want the words to feel gentle and expensive.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Cormorant Garamond", w && w.emph ? 500 : 500, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 900, 104, F, 2, 56);
    const lh = L.size * 1.08, cy = 1270, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.32;
    // soft legibility pool
    c.globalAlpha = out * U.smooth(0, 0.4, S.lt);
    LR.glow(c, 540, cy, 620, "14,9,5", 0.55, "source-over");
    c.globalAlpha = 1;
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.06, w.t0 + 0.38, S.lt); if (k <= 0) return;
        const e = U.outCubic(k);
        c.save();
        c.globalAlpha = e * out;
        const bl = (1 - e) * 14; if (bl > 0.3) c.filter = `blur(${bl.toFixed(1)}px)`;
        c.font = F(L.size, w);
        LR.shadow(c, 22, 0.6, 2);
        c.fillStyle = w.emph ? "#ffd59a" : LR.C.cream;
        c.fillText(w.w, x0 + w.x, y + (1 - e) * 26 - (1 - out) * 30);
        c.restore();
      });
    });
  },
});
