// Interview Q&A: magazine interview layout; phrases alternate as Q (bold sans) and A (serif), the previous exchange dims above.
VFX.style({
  id: "lr-interview", name: "Interview Q&A", bg: "living-room", family: "layout",
  fonts: ["Playfair Display", "DM Sans", "Newsreader"],
  desc: "A printed magazine interview: each phrase is set as a Q in bold sans or an A in book serif beside a large amber initial, with the previous exchange dimming above.",
  use: "Podcast clips, FAQs and any video where you answer a question you get asked a lot.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 7, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const xL = 92, xT = 210, maxW = 780;
    const FQ = (s, w) => U.font(s, "DM Sans", 700);
    const FA = (s, w) => U.font(s, "Newsreader", w && w.emph ? 600 : 400, w && w.emph ? "italic" : "normal");
    const blockOf = (q) => {
      const isQ = q.i % 2 === 0;
      const L = LR.layout(c, q.words, maxW, isQ ? 64 : 74, isQ ? FQ : FA, 3, 40);
      return { q, isQ, L, lh: L.size * (isQ ? 1.18 : 1.2), h: L.lines.length * L.size * (isQ ? 1.18 : 1.2) };
    };
    const cur = blockOf(pg), prev = pg.i > 0 ? blockOf(pages[pg.i - 1]) : null;
    const ybot = 1440;
    const curTop = ybot - cur.h;
    const sl = U.outCubic(U.inv(pg.t0 - 0.06, pg.t0 + 0.3, S.lt));
    // shade
    c.save(); c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    const g = c.createLinearGradient(0, 860, 0, 1560);
    g.addColorStop(0, "rgba(14,9,5,0)"); g.addColorStop(0.35, "rgba(14,9,5,0.6)"); g.addColorStop(0.85, "rgba(14,9,5,0.6)"); g.addColorStop(1, "rgba(14,9,5,0)");
    c.fillStyle = g; c.fillRect(0, 860, 1080, 700); c.restore();
    const drawBlock = (B, top, alpha, live) => {
      // initial
      c.save(); c.globalAlpha = alpha * out;
      c.font = U.font(B.isQ ? 120 : 120, "Playfair Display", 900, B.isQ ? "normal" : "italic");
      c.fillStyle = B.isQ ? LR.C.amber : "#e9d9bd"; LR.shadow(c, 18, 0.5, 2);
      c.fillText(B.isQ ? "Q" : "A", xL, top + B.L.size * 0.88 - B.L.size * 0.7 + 86);
      c.restore();
      B.L.lines.forEach((ln, li) => {
        const y = top + B.L.size * 0.88 + li * B.lh;
        ln.words.forEach(w => {
          const k = live ? U.inv(w.t0 - 0.05, w.t0 + 0.18, S.lt) : 1; if (k <= 0) return;
          c.save(); c.globalAlpha = alpha * out * k; c.font = (B.isQ ? FQ : FA)(B.L.size, w);
          LR.shadow(c, 14, 0.55, 2);
          c.fillStyle = B.isQ ? "#fff7ea" : (w.emph ? LR.C.amber : "#f4e6cf");
          c.fillText(w.w, xT + w.x, y + (1 - U.outCubic(k)) * 10); c.restore();
        });
      });
    };
    if (prev) drawBlock(prev, curTop - 46 - prev.h - (1 - sl) * -60, 0.38 * sl + (1 - sl) * 1, false);
    drawBlock(cur, curTop + (1 - sl) * 40, U.clamp(sl * 1.5), true);
    // hairline between Q/A column and text
    c.globalAlpha = out * 0.5; c.fillStyle = LR.C.amber; c.fillRect(xT - 28, curTop + 10, 1.5, cur.h - 10);
  },
});
