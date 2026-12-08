// Redacted: a newspaper clipping where everything is blacked out in marker except the words he says.
VFX.style({
  id: "prr-redacted", name: "Redacted", bg: "rouge-red", family: "inverse", collection: "poster",
  fonts: ["Newsreader", "Inter"],
  desc: "A torn newspaper clipping sits over his legs with every line blacked out in thick marker; only the words he says survive, popping out of the redaction one by one with an acid highlighter swipe on the key word.",
  use: "Secrets, truths, 'what they don't tell you' and myth-busting lines.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const FILL = ["the", "and", "of", "market", "sources", "report", "said", "while", "in", "a", "late", "council", "statement", "that", "was", "officials", "week", "under", "review"];
    const fs = 54, font = U.font(fs, "Newsreader", 600);
    c.font = font; const sp = c.measureText(" ").width;
    // token stream: 1-2 filler words before each spoken word
    const toks = [];
    S.words.forEach((w, i) => { const nf = 1 + Math.floor(U.hash(i * 3.3 + S.seed) * 2); for (let j = 0; j < nf; j++) toks.push({ f: FILL[Math.floor(U.hash(i * 7 + j * 13 + S.seed) * FILL.length)] }); toks.push({ w }); });
    for (let j = 0; j < 3; j++) toks.push({ f: FILL[(j * 5 + 3) % FILL.length] });
    const W = 860, lines = []; let cur = [], cw = 0;
    toks.forEach(t => { const s = t.w ? t.w.w : t.f, ww = c.measureText(s).width; if (cur.length && cw + sp + ww > W) { lines.push(cur); cur = []; cw = 0; } t.x = cur.length ? cw + sp : 0; t.ww = ww; t.s = s; cw = t.x + ww; cur.push(t); });
    if (cur.length) lines.push(cur);
    const lh = fs * 1.38, ph = lines.length * lh + 150;
    const top = Math.max(Math.min(1500 - ph, PRR.legsTop(S) - 60), S.head.y1 + 260) + (1 - U.outCubic(U.inv(0, 0.35, lt))) * 900;
    c.save(); c.globalAlpha = out; c.translate(540, top + ph / 2); c.rotate(0.015); c.translate(-540, -(top + ph / 2));
    PRR.sheet(c, S, 70, top, 940, ph, { seed: 9, color: "#ece6d8", jag: 4, wrinkle: 0.4, shadow: 0.55 });
    c.fillStyle = K.ink; c.font = U.font(18, "Inter", 800); c.letterSpacing = "5px"; c.fillText("CLASSIFIED — PAGE 07", 110, top + 48); c.letterSpacing = "0px";
    c.fillRect(110, top + 62, 860, 2);
    c.font = font; const x0 = 110;
    lines.forEach((ln, li) => {
      const y = top + 110 + fs * 0.75 + li * lh;
      ln.forEach(t => {
        if (t.w) {
          if (!PRR.on(t.w, lt)) { c.fillStyle = "#121012"; c.fillRect(x0 + t.x - 4, y - fs * 0.78, t.ww + 8, fs * 0.98); return; }
          const k = PRR.k(t.w, lt, 0.12);
          // bar wipes away to reveal the word
          if (t.w.emph) { c.fillStyle = U.rgba(K.acid, 0.95); c.fillRect(x0 + t.x - 8, y - fs * 0.8, (t.ww + 16) * U.outCubic(U.inv(t.w.t0 + 0.05, t.w.t0 + 0.3, lt)), fs * 1.02); }
          c.fillStyle = "#121012"; c.fillText(t.s, x0 + t.x, y);
          c.fillRect(x0 + t.x - 4 + (t.ww + 8) * U.outCubic(k), y - fs * 0.78, (t.ww + 8) * (1 - U.outCubic(k)), fs * 0.98);
        } else {
          c.fillStyle = "#121012"; c.fillRect(x0 + t.x - 4, y - fs * 0.78 + U.hash(t.x) * 4, t.ww + 8, fs * 0.98);
        }
      });
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
