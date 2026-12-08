// Small Caps: tracked-out Roman capitals whose letter-spacing closes in as each word lands; key words in italic.
VFX.style({
  id: "lr-tracking-in", name: "Small Caps", bg: "living-room", family: "reveal",
  fonts: ["Cormorant Garamond"],
  desc: "Wide-tracked serif capitals whose spacing tightens as each word arrives, with key words set in a lowercase italic.",
  use: "Premium, slow-paced lines: brand intros, quotes, anything that should feel like a book jacket.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 24 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const TR = 0.16; // final tracking in em
    const word = w => (w.emph ? LR.bare(w.w).toLowerCase() + (w.w.match(/[.,!?;:]+$/) || [""])[0] : w.w.toUpperCase());
    const F = (s, w) => w && w.emph ? U.font(s * 1.45, "Cormorant Garamond", 500, "italic") : U.font(s, "Cormorant Garamond", 600);
    const ws = pg.words.map(w => ({ ...w, w: word(w) }));
    let size = 80, L;
    for (; size >= 40; size -= 2) {
      c.letterSpacing = (size * TR) + "px";
      L = U.lines(c, ws, 900, size * 0.55, w => F(size, w));
      if (L.length <= 2 && Math.max(...L.map(l => l.width)) <= 900) break;
    }
    const lh = size * 1.75, cy = 1290, y0 = cy - (L.length - 1) * lh / 2 + size * 0.35;
    c.globalAlpha = out * U.smooth(0, 0.4, S.lt);
    LR.glow(c, 540, cy, 620, "14,9,5", 0.55, "source-over");
    // hairlines above and below
    const hl = U.outCubic(U.inv(0.1, 0.7, S.lt));
    c.globalAlpha = out * 0.8; c.fillStyle = LR.C.amber;
    const hw = 260 * hl;
    c.fillRect(540 - hw / 2, y0 - size * 1.35, hw, 2);
    c.fillRect(540 - hw / 2, y0 + (L.length - 1) * lh + size * 0.75, hw, 2);
    c.beginPath(); c.arc(540, y0 - size * 1.35 + 1, 5 * hl, 0, 7); c.fill();
    L.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.5, S.lt); if (k <= 0) return;
        const e = U.outQuint(k);
        c.save(); c.font = F(size, w);
        const extra = (1 - e) * size * 0.22;
        c.letterSpacing = (size * TR + extra) + "px";
        c.textAlign = "left"; c.globalAlpha = out * U.clamp(k * 1.6);
        LR.shadow(c, 18, 0.6, 2);
        c.fillStyle = w.emph ? "#ffc982" : LR.C.cream;
        // letter-spacing adds trailing space after the last glyph: shift to keep it optically centred
        c.fillText(w.w, x0 + w.x + (size * TR) / 2, y);
        c.restore();
      });
    });
    c.letterSpacing = "0px";
  },
});
