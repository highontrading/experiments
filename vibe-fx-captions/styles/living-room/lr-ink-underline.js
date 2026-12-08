// Ink Underline: a hand-drawn amber ink stroke glides under the word being spoken; key words keep their stroke.
VFX.style({
  id: "lr-ink-underline", name: "Ink Underline", bg: "living-room", family: "emphasis",
  fonts: ["Newsreader"],
  desc: "Crisp newspaper serif where a wobbly hand-inked underline glides from word to word as they are spoken.",
  use: "Explainers and tips, to pull the eye along the sentence without shouting.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 28 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Newsreader", w && w.emph ? 700 : 560, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 880, 92, F, 2, 50);
    const lh = L.size * 1.34, cy = 1280, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.3;
    c.globalAlpha = out * U.smooth(0, 0.4, S.lt);
    LR.glow(c, 540, cy, 600, "14,9,5", 0.5, "source-over");
    c.globalAlpha = out;
    const pos = [];
    L.lines.forEach((ln, li) => ln.words.forEach(w => pos.push({ w, x: 540 - ln.width / 2 + w.x, y: y0 + li * lh })));
    // ink stroke under one word
    const stroke = (p, a, seed, prog = 1) => {
      const x0 = p.x - 6, x1 = p.x + p.w.width + 6, y = p.y + L.size * 0.2;
      const n = 18; c.save(); c.globalAlpha = a * out; c.fillStyle = LR.C.amber;
      c.beginPath();
      const xe = U.lerp(x0, x1, prog);
      for (let i = 0; i <= n; i++) { const t = i / n, x = U.lerp(x0, xe, t); const yy = y + Math.sin(t * 3.1 + seed) * 3 + LR.j(seed + i, 1.2) - Math.sin(t * Math.PI) * 4; const th = (3 + 8 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (L.size / 92); i ? c.lineTo(x, yy - th) : c.moveTo(x, yy - th); }
      for (let i = n; i >= 0; i--) { const t = i / n, x = U.lerp(x0, xe, t); const yy = y + Math.sin(t * 3.1 + seed) * 3 + LR.j(seed + i, 1.2) - Math.sin(t * Math.PI) * 4; const th = (3 + 8 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (L.size / 92); c.lineTo(x, yy + th * 0.6); }
      c.closePath(); c.fill(); c.restore();
    };
    // key words keep a stroke once spoken
    pos.forEach(p => { if (p.w.emph) { const k = U.inv(p.w.t0, p.w.t0 + 0.25, S.lt); if (k > 0) stroke(p, 0.95, p.w.i * 3.7, U.outCubic(k)); } });
    // the travelling stroke
    const act = U.activeIdx(S.words, S.lt);
    const ai = pos.findIndex(p => p.w.i === act);
    if (ai >= 0 && !pos[ai].w.emph) {
      const p = pos[ai], prev = pos[ai - 1];
      const k = U.outCubic(U.inv(p.w.t0 - 0.04, p.w.t0 + 0.16, S.lt));
      const q = prev && prev.y === p.y ? { w: { width: U.lerp(prev.w.width, p.w.width, k) }, x: U.lerp(prev.x, p.x, k), y: p.y } : { w: { width: p.w.width * k }, x: p.x, y: p.y };
      stroke(q, 0.85, 1.3);
    }
    c.textBaseline = "alphabetic";
    pos.forEach(p => {
      const k = U.inv(p.w.t0 - 0.06, p.w.t0 + 0.14, S.lt); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = F(L.size, p.w); LR.shadow(c, 16, 0.6, 2);
      c.fillStyle = p.w.i === act || p.w.emph ? "#fffaf0" : "rgba(255,244,227,0.86)";
      c.fillText(p.w.w, p.x, p.y + (1 - k) * 10); c.restore();
    });
  },
});
