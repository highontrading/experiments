// Serif swap: a clean grotesk line where key words turn into walnut serif italics as they are spoken.
VFX.style({
  id: "cs-serif-swap", name: "Serif Swap", bg: "chair-studio", family: "emphasis",
  fonts: ["Familjen Grotesk", "Instrument Serif"],
  desc: "Neutral grotesk words appear in sync; the spoken word briefly morphs into a walnut serif italic, and key words keep the italic.",
  use: "Lifestyle and design voiceovers that want one touch of warmth and personality.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 5, 24); if (!pg) return;
    const x0 = 86;
    const ex = CS.exit(S), size = 80 * CS.fitScale(c, S, pg.words, { x0, y0: 590, size: 80, lh: 94, gap: 50, fontAt: (w, s) => U.font(s * 1.22, "Instrument Serif", 400, "italic") }), lh = size * 1.18;
    const fG = U.font(size, "Familjen Grotesk", 500), fS = U.font(size * 1.22, "Instrument Serif", 400, "italic");
    const slot = w => { c.font = fG; const a = c.measureText(w.w).width; c.font = fS; const b = c.measureText(w.w).width; return Math.max(a, b); };
    // layout with slot widths
    const edge = CS.edge(S); const lines = []; let y = 590, cur = { words: [], width: 0, y };
    const avail = yy => Math.min(860, edge(yy - size, yy + 20) - 50 - x0);
    pg.words.forEach(w => { const sw = slot(w), x = cur.words.length ? cur.width + size * 0.26 : 0;
      if (cur.words.length && x + sw > avail(cur.y)) { lines.push(cur); y += lh; cur = { words: [], width: 0, y }; }
      const xx = cur.words.length ? cur.width + size * 0.26 : 0; cur.words.push({ ...w, x: xx, sw }); cur.width = xx + sw; });
    lines.push(cur);
    c.textBaseline = "alphabetic";
    lines.forEach(ln => ln.words.forEach(w => {
      const a = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.25, S.lt)); if (a <= 0) return;
      const nx = S.words[w.i + 1];
      const s = w.emph ? U.smooth(w.t0 - 0.06, w.t0 + 0.14, S.lt) : CS.live(w, S, nx);
      c.save(); c.globalAlpha = a * ex * (1 - s); c.font = fG; c.fillStyle = CS.ink;
      c.fillText(w.w, x0 + w.x, ln.y + s * 8);
      c.globalAlpha = a * ex * s; c.font = fS; c.fillStyle = CS.walnut;
      c.fillText(w.w, x0 + w.x, ln.y + (1 - s) * -8);
      c.restore();
    }));
  },
});
