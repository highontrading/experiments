// Drop Cap: each phrase opens with a giant amber initial in a hairline box; the rest of the text wraps around it like a book page.
VFX.style({
  id: "lr-drop-cap", name: "Drop Cap", bg: "living-room", family: "layout",
  fonts: ["Playfair Display", "EB Garamond"],
  desc: "Every phrase opens with a towering amber initial that drops into a hairline box, while the rest of the words set around it in book Garamond.",
  use: "The opening line of a story, a chapter-style intro, or a slow narrative voiceover.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 12, chars: 54 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const X0 = 100, X1 = 980, size = 70, lh = size * 1.2;
    const F = (w) => U.font(size, "EB Garamond", w && w.emph ? 600 : 400, w && w.emph ? "italic" : "normal");
    const first = pg.words[0];
    const m = first.w.match(/^([^A-Za-z0-9]*)([A-Za-z0-9])(.*)$/) || [null, "", first.w[0], first.w.slice(1)];
    const capCh = m[2].toUpperCase();
    let capLines = 3;
    const words0 = pg.words.map((w, j) => j === 0 ? { ...w, w: m[1] + m[3] } : w);
    c.font = F(null); { const tot = words0.reduce((n, w) => { c.font = F(w); return n + c.measureText(w.w + " ").width; }, 0); if (tot < (X1 - X0 - 200) * 2) capLines = 2; }
    const capH = lh * (capLines - 1) + size * 0.72;
    const capFont = U.font(capH * 1.38, "Playfair Display", 700);
    c.font = capFont; const capW = c.measureText(capCh).width;
    const boxW = capW + 44, boxH = capH + 44;
    // custom wrap: first capLines lines are indented by the box
    const words = pg.words.map((w, j) => j === 0 ? { ...w, w: m[1] + m[3] } : w);
    const lines = []; let cur = []; let x = 0;
    const lineW = li => li < capLines ? (X1 - X0 - boxW - 26) : (X1 - X0);
    c.font = F(null); const sp = c.measureText(" ").width;
    words.forEach(w => {
      c.font = F(w); const ww = c.measureText(w.w).width;
      if (cur.length && x + sp + ww > lineW(lines.length)) { lines.push(cur); cur = []; x = 0; }
      const xx = cur.length ? x + sp : (w === words[0] && w.w === "" ? 0 : 0);
      cur.push({ ...w, x: xx, width: ww }); x = xx + ww;
    });
    if (cur.length) lines.push(cur);
    const nL = Math.max(capLines, lines.length);
    const yTop = 1440 - (nL - 1) * lh - size * 0.75;
    // shade
    c.save(); c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    const g = c.createLinearGradient(0, yTop - 200, 0, 1620);
    g.addColorStop(0, "rgba(14,9,5,0)"); g.addColorStop(0.3, "rgba(14,9,5,0.6)"); g.addColorStop(0.8, "rgba(14,9,5,0.6)"); g.addColorStop(1, "rgba(14,9,5,0)");
    c.fillStyle = g; c.fillRect(0, yTop - 200, 1080, 1620 - yTop + 200); c.restore();
    // cap box
    const ck = U.inv(first.t0 - 0.12, first.t0 + 0.45, S.lt);
    const bx = X0, by = yTop - 22;
    c.save(); c.globalAlpha = out;
    c.strokeStyle = U.rgba(LR.C.amber, 0.9); c.lineWidth = 2;
    const per = 2 * (boxW + boxH), dl = per * U.outCubic(ck);
    c.setLineDash([dl, per]); c.strokeRect(bx, by, boxW, boxH); c.setLineDash([]);
    // cap letter drops in, clipped to the box
    c.beginPath(); c.rect(bx, by, boxW, boxH); c.clip();
    const e = U.outBack(U.inv(first.t0 - 0.08, first.t0 + 0.4, S.lt), 1.2);
    c.font = capFont; c.textAlign = "center"; c.fillStyle = LR.C.amber;
    LR.shadow(c, 24, 0.5, 3);
    c.fillText(capCh, bx + boxW / 2, by + 22 + capH + (1 - e) * -boxH);
    c.restore();
    // body text
    c.textBaseline = "alphabetic";
    lines.forEach((ln, li) => {
      const lx = li < capLines ? X0 + boxW + 26 : X0;
      const y = yTop + size * 0.72 + li * lh;
      ln.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (k <= 0 || !w.w) return;
        c.save(); c.globalAlpha = out * k; c.font = F(w); LR.shadow(c, 14, 0.55, 2);
        c.fillStyle = w.emph ? LR.C.amber : "#f6ead6"; c.fillText(w.w, lx + w.x, y + (1 - k) * 8); c.restore();
      });
    });
  },
});
