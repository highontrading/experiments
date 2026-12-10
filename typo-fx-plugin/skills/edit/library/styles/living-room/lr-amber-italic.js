// Amber Italic: left-set Instrument Serif; the word being spoken swings into amber italic, then settles back.
VFX.style({
  id: "lr-amber-italic", name: "Amber Italic", bg: "living-room", family: "emphasis",
  fonts: ["Instrument Serif", "Inter"],
  desc: "A flush-left serif block where the word being spoken turns into a glowing amber italic before settling back to roman.",
  use: "Storytelling clips where you want each spoken word to feel like a magazine emphasis.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 7, chars: 26 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const Fr = s => U.font(s, "Instrument Serif", 400);
    const Fi = s => U.font(s, "Instrument Serif", 400, "italic");
    const Fm = (sz, w) => { if (!w) return Fr(sz); c.font = Fr(sz); const a = c.measureText(w.w).width; c.font = Fi(sz * 1.06); const b = c.measureText(w.w).width; return a >= b ? Fr(sz) : Fi(sz * 1.06); };
    const L = LR.layout(c, pg.words, 860, 132, Fr, 3, 60, 0.27);
    const lh = L.size * 0.98, x0 = 96;
    const yb = 1430, y0 = yb - (L.lines.length - 1) * lh;
    // left-weighted legibility shade
    c.save(); c.globalAlpha = out * U.smooth(0, 0.4, S.lt);
    const g = c.createLinearGradient(0, y0 - L.size * 1.6, 0, yb + 160);
    g.addColorStop(0, "rgba(14,9,5,0)"); g.addColorStop(0.35, "rgba(14,9,5,0.5)"); g.addColorStop(0.75, "rgba(14,9,5,0.5)"); g.addColorStop(1, "rgba(14,9,5,0)");
    c.fillStyle = g; c.fillRect(0, y0 - L.size * 1.6, 1080, yb + 160 - (y0 - L.size * 1.6)); c.restore();
    // small rule + kicker line on the left
    const ra = U.outCubic(U.inv(0.05, 0.5, S.lt)) * out;
    c.fillStyle = U.rgba(LR.C.amber, 0.9 * ra); c.fillRect(x0, y0 - L.size - 26, 90 * ra, 3);
    const act = U.activeIdx(S.words, S.lt);
    L.lines.forEach((ln, li) => {
      const y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (k <= 0) return;
        // italic strength: on while spoken, eases back after it ends
        const hot = U.clamp(U.inv(w.t0 - 0.05, w.t0 + 0.08, S.lt) * (1 - U.inv(w.t1 + 0.05, w.t1 + 0.35, S.lt)));
        const it = w.emph ? Math.max(hot, 0.85 * U.inv(w.t0, w.t0 + 0.2, S.lt)) : hot;
        const cx = x0 + w.x + w.width / 2, rise = (1 - U.outCubic(k)) * 30;
        c.save(); c.textAlign = "center"; c.globalAlpha = out * U.outCubic(k);
        LR.shadow(c, 20, 0.5, 2);
        if (it < 1) { c.globalAlpha = out * U.outCubic(k) * (1 - it); c.font = Fr(L.size); c.fillStyle = LR.C.cream; c.fillText(w.w, cx, y + rise); }
        if (it > 0) {
          c.globalAlpha = out * U.outCubic(k) * it; c.font = Fi(L.size * 1.06);
          const iw = c.measureText(w.w).width; if (iw > w.width * 1.04) { c.translate(cx, 0); c.scale(w.width * 1.04 / iw, 1); c.translate(-cx, 0); }
          c.shadowColor = "rgba(255,150,50,0.65)"; c.shadowBlur = 30 * it; c.shadowOffsetY = 0;
          c.fillStyle = "#ffbf6b"; c.fillText(w.w, cx, y + rise);
        }
        c.restore();
      });
    });
  },
});
