// Scramble decode: each word arrives as cycling cipher glyphs that lock in left to right on its beat.
VFX.style({
  id: "vi-scramble", name: "Scramble Decode", bg: "violet", family: "reveal",
  fonts: ["Michroma", "JetBrains Mono"],
  desc: "Wide tracked capitals decode from cycling cipher glyphs, locking in letter by letter as each word is spoken, with a cyan scan tick under the decoding letter.",
  use: "Reveals, secrets, data and AI topics: anything that should feel like information being decrypted.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 3, chars: 15 });
    if (!pg) return;
    const F = s => U.font(s, "Michroma", 400);
    const b = VI.block(c, pg.words, { font: F, size: 76, maxW: 900, maxLines: 2, lh: 1.45, cy: VI.capY(S, 1235), upper: true, track: 0.06, gap: 0.55 });
    const sz = b.size, out = 1 - S.outP, sp = sz * 0.06;
    c.save(); c.globalAlpha = out; c.textBaseline = "alphabetic"; c.textAlign = "center";
    // dark soft band for legibility
    VI.scrim(c, b.top - 90, b.bottom + 90, 0.42);
    const fr = Math.floor(S.lt * 30);
    VI.allWords(b).forEach(w => {
      if (S.lt < w.t0 - 0.03) return;
      c.font = F(sz);
      const chars = [...w.w]; let x = w.x;
      const widths = chars.map(ch => c.measureText(ch).width + sp);
      chars.forEach((ch, j) => {
        const cx = x + widths[j] / 2 - sp / 2; x += widths[j];
        const tA = w.t0 - 0.03 + j * 0.015, tL = w.t0 + 0.08 + j * 0.045;
        if (S.lt < tA) return;
        if (S.lt >= tL) {
          const flash = 1 - U.inv(tL, tL + 0.25, S.lt);
          c.font = F(sz); c.fillStyle = w.emph ? "#9ff8ff" : "#ffffff";
          c.shadowColor = w.emph ? "#3ff5ff" : "rgba(199,182,255,0.9)"; c.shadowBlur = 8 + 30 * flash;
          c.fillText(ch, cx, w.y); c.shadowBlur = 0;
        } else {
          c.font = U.font(sz * 0.9, "JetBrains Mono", 500);
          c.fillStyle = U.hash(j + fr) > 0.7 ? "#ff3fd8" : "#3ff5ff";
          c.globalAlpha = out * 0.85;
          c.fillText(VI.glyph(j * 31 + fr * 7 + w.i * 13), cx, w.y);
          c.globalAlpha = out;
          c.fillRect(cx - widths[j] * 0.35, w.y + sz * 0.22, widths[j] * 0.7, 4);
        }
      });
    });
    c.restore();
  },
});
