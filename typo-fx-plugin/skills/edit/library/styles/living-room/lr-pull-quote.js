// Pull Quote: a magazine pull-quote block: amber rule, Bodoni italic set ragged-right, lines wiped in, a tracked attribution.
VFX.style({
  id: "lr-pull-quote", name: "Pull Quote", bg: "living-room", family: "layout",
  fonts: ["Bodoni Moda", "DM Sans"],
  desc: "A magazine pull-quote: a thick amber rule draws across, the line sets in high-contrast Bodoni italic word by word, and a small tracked attribution signs it off.",
  use: "The one sentence of the video you want people to screenshot.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 9, chars: 40 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Bodoni Moda", w && w.emph ? 700 : 500, "italic");
    const L = LR.layout(c, pg.words, 820, 96, F, 3, 50);
    const lh = L.size * 1.12, x0 = 110;
    const ybot = 1400, y0 = ybot - (L.lines.length - 1) * lh;
    const top = y0 - L.size - 50;
    // shade
    c.save(); c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    const g = c.createLinearGradient(0, top - 180, 0, ybot + 200);
    g.addColorStop(0, "rgba(14,9,5,0)"); g.addColorStop(0.3, "rgba(14,9,5,0.55)"); g.addColorStop(0.8, "rgba(14,9,5,0.55)"); g.addColorStop(1, "rgba(14,9,5,0)");
    c.fillStyle = g; c.fillRect(0, top - 180, 1080, ybot + 380 - top); c.restore();
    // rule
    const rk = U.outQuint(U.inv(0.0, 0.55, S.lt));
    c.globalAlpha = out; c.fillStyle = LR.C.amber; c.fillRect(x0, top, 860 * rk, 8);
    c.fillRect(x0, top + 14, 860 * rk, 1.5);
    // text
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.06, w.t0 + 0.22, S.lt); if (k <= 0) return;
        const e = U.outCubic(k);
        c.save(); c.beginPath(); c.rect(x0 + w.x - 20, y - L.size * 1.1, (w.width + 40) * e + 10, L.size * 1.5); c.clip();
        c.font = F(L.size, w); c.globalAlpha = out; LR.shadow(c, 14, 0.5, 2);
        c.fillStyle = w.emph ? LR.C.amber : LR.C.cream; c.fillText(w.w, x0 + w.x - (1 - e) * 16, y);
        c.restore();
      });
    });
    // attribution
    const ak = U.outCubic(U.inv(0.4, 0.9, S.lt));
    c.globalAlpha = out * ak * 0.85; c.fillStyle = LR.C.cream; c.font = U.font(24, "DM Sans", 600);
    c.fillRect(x0, ybot + 52, 40 * ak, 2);
    U.spaced(c, "IN CONVERSATION", x0 + 56, ybot + 61, 5);
  },
});
