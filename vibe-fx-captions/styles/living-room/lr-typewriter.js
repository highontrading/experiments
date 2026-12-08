// Typewriter: words are struck letter by letter onto a cream index card, with uneven ink and a carriage nudge.
VFX.style({
  id: "lr-typewriter", name: "Typewriter", bg: "living-room", family: "reveal",
  fonts: ["Special Elite", "Courier Prime"],
  desc: "A cream index card where each word is typed letter by letter in uneven typewriter ink, the card nudging with the carriage.",
  use: "Personal stories, diary-style confessions and 'let me tell you something' moments.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 12, chars: 58 });
    const pg = LR.pageAt(pages, S.lt, -0.03); if (!pg) return;
    const out = LR.out(S);
    const F = s => U.font(s, "Special Elite", 400);
    const L = LR.layout(c, pg.words, 712, 60, F, 3, 40);
    const lh = L.size * 1.45, padX = 64, padY = 70;
    const cw = 840, chh = Math.max(200, L.lines.length * lh + padY * 1.5);
    const cx = 540, cy = 1290;
    const ap = U.outCubic(U.inv(0, 0.35, S.lt));
    // carriage nudge: card slides left a hair per character typed in the current line
    let typedChars = 0, curLine = 0;
    const charsOf = w => { const n = w.w.length; const k = U.inv(w.t0 - 0.02, w.t0 + Math.min(0.32, 0.045 * n + 0.06), S.lt); return Math.floor(k * n + 0.0001); };
    L.lines.forEach((ln, li) => ln.words.forEach(w => { const k = charsOf(w); if (k > 0) { curLine = li; } }));
    L.lines[curLine].words.forEach(w => typedChars += charsOf(w) + (charsOf(w) ? 1 : 0));
    const nudge = -typedChars * 1.1;
    c.save();
    c.translate(cx + nudge * 0.6, cy + (1 - ap) * 120 + (1 - out) * 40);
    c.rotate(-0.012); c.globalAlpha = ap * out;
    LR.shadow(c, 40, 0.5, 18);
    c.fillStyle = "#efe2c8"; c.fillRect(-cw / 2, -chh / 2, cw, chh);
    LR.noShadow(c);
    LR.paper(c, -cw / 2, -chh / 2, cw, chh, "#f1e5cc", 0.22);
    // index card rules
    c.strokeStyle = "rgba(190,70,60,0.55)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-cw / 2, -chh / 2 + 54); c.lineTo(cw / 2, -chh / 2 + 54); c.stroke();
    c.strokeStyle = "rgba(90,120,170,0.25)"; c.lineWidth = 1.5;
    const ty0 = -chh / 2 + padY + L.size * 0.9;
    for (let y = ty0 + lh; y < chh / 2 - 10; y += lh) { c.beginPath(); c.moveTo(-cw / 2, y - lh + L.size * 0.25); c.lineTo(cw / 2, y - lh + L.size * 0.25); c.stroke(); }
    // typed text
    c.font = F(L.size); c.textBaseline = "alphabetic";
    let caret = null;
    L.lines.forEach((ln, li) => {
      const y = ty0 + li * lh, x0 = -cw / 2 + padX;
      ln.words.forEach(w => {
        const n = charsOf(w); if (n <= 0) return;
        let x = x0 + w.x;
        for (let i = 0; i < n; i++) {
          const ch = w.w[i], sd = w.i * 31 + i * 7.3;
          c.fillStyle = `rgba(28,20,14,${0.72 + 0.28 * U.hash(sd)})`;
          c.save(); c.translate(x, y + LR.j(sd + 1, 1.6)); c.rotate(LR.j(sd + 2, 0.025));
          c.fillText(ch, 0, 0);
          if (U.hash(sd + 3) > 0.7) { c.globalAlpha = 0.25; c.fillText(ch, 0.8, 0.5); }
          c.restore();
          x += c.measureText(ch).width;
        }
        caret = { x, y };
      });
    });
    if (caret && Math.floor(S.lt * 3) % 2 === 0) { c.fillStyle = "rgba(180,60,40,0.85)"; c.fillRect(caret.x + 4, caret.y + 8, L.size * 0.5, 4); }
    c.restore();
  },
});
