// Notebook: a lined notebook page; each word is handwritten in blue ink as a pen sweeps across, key words underlined in red.
VFX.style({
  id: "lr-notebook", name: "Notebook", bg: "living-room", family: "format",
  fonts: ["Caveat"],
  desc: "A torn-out lined notebook page where each word is written in blue ballpoint as it is spoken, with key words double-underlined in red pen.",
  use: "Study tips, journaling, lists and 'note to self' style advice.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 10, chars: 40 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Caveat", w && w.emph ? 700 : 600);
    const L = LR.layout(c, pg.words, 700, 104, F, 3, 54);
    const rule = 94;
    const PW = 860, PH = Math.max(300, L.lines.length * rule + 140);
    const cx = 540, PY = 1440 - PH;
    const ap = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.globalAlpha = out * ap;
    c.translate(cx, PY + PH / 2 + (1 - ap) * 70); c.rotate(-0.025 + (1 - ap) * 0.05);
    const X = -PW / 2, Y = -PH / 2;
    LR.shadow(c, 36, 0.5, 16);
    // torn top edge
    c.beginPath(); c.moveTo(X, Y + 10);
    for (let i = 0; i <= 40; i++) c.lineTo(X + (i / 40) * PW, Y + 6 + U.hash(i * 3.7) * 10);
    c.lineTo(X + PW, Y + PH); c.lineTo(X, Y + PH); c.closePath();
    c.fillStyle = "#fbf6ea"; c.fill(); LR.noShadow(c);
    c.save(); c.clip(); LR.paper(c, X, Y, PW, PH, "#fbf6ea", 0.12);
    // rules + margin
    c.strokeStyle = "rgba(90,140,200,0.45)"; c.lineWidth = 2;
    const firstBase = Y + 100;
    for (let y = firstBase; y < Y + PH; y += rule) { c.beginPath(); c.moveTo(X, y); c.lineTo(X + PW, y); c.stroke(); }
    c.strokeStyle = "rgba(220,80,80,0.6)"; c.beginPath(); c.moveTo(X + 92, Y); c.lineTo(X + 92, Y + PH); c.stroke();
    c.restore();
    // handwriting: reveal by a left-to-right sweep per word
    c.textBaseline = "alphabetic";
    let pen = null;
    L.lines.forEach((ln, li) => {
      const y = firstBase + li * rule - 14;
      ln.words.forEach(w => {
        const dur = Math.max(0.16, Math.min(0.42, (w.t1 - w.t0) * 0.9));
        const k = U.inv(w.t0 - 0.04, w.t0 - 0.04 + dur, S.lt); if (k <= 0) return;
        const x = X + 120 + w.x + LR.j(w.i * 3.1, 3), yy = y + LR.j(w.i * 5.3, 3);
        c.save(); c.beginPath(); c.rect(x - 10, yy - L.size, (w.width + 20) * k, L.size * 1.5); c.clip();
        c.font = F(L.size, w); c.fillStyle = "#1f3a7a"; c.globalAlpha = out * ap * 0.95;
        c.translate(x, yy); c.rotate(LR.j(w.i * 7.7, 0.02)); c.fillText(w.w, 0, 0);
        c.restore();
        if (k < 1) pen = { x: x + w.width * k, y: yy - L.size * 0.3 };
        if (w.emph) {
          const u = U.inv(w.t0 + dur * 0.8, w.t0 + dur * 0.8 + 0.25, S.lt);
          if (u > 0) {
            c.save(); c.strokeStyle = "#c8372d"; c.lineWidth = 4; c.lineCap = "round"; c.globalAlpha = out * ap;
            for (let r = 0; r < 2; r++) {
              const uu = U.clamp(u * 1.6 - r * 0.6); if (uu <= 0) continue;
              c.beginPath(); const yu = yy + 14 + r * 10;
              c.moveTo(x - 4, yu + LR.j(r + w.i, 2)); c.quadraticCurveTo(x + w.width * 0.5, yu + 6 - r * 4, x - 4 + (w.width + 12) * uu, yu - 2 + r * 2); c.stroke();
            }
            c.restore();
          }
        }
      });
    });
    // pen nib following the stroke
    if (pen) {
      c.save(); c.globalAlpha = out * ap; c.translate(pen.x, pen.y); c.rotate(-0.7);
      c.fillStyle = "#2b2b33"; c.fillRect(-8, -150, 16, 130);
      c.fillStyle = "#c9a45c"; c.fillRect(-8, -40, 16, 14);
      c.beginPath(); c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#cfcfd6"; c.fill();
      c.restore();
    }
    c.restore();
  },
});
