// Letter Board: a black ribbed felt letter board in an oak frame; white plastic letters are pressed in one by one.
VFX.style({
  id: "lr-letter-board", name: "Letter Board", bg: "living-room", family: "material",
  fonts: ["DM Sans"],
  desc: "A ribbed black felt letter board in an oak frame where white plastic letters get pushed into the grooves one by one, slightly crooked like the real thing.",
  use: "Cafe, home and lifestyle accounts, announcements and cheeky one-liners.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 7, chars: 34 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const size = 62, F = U.font(size, "DM Sans", 600);
    c.font = F; c.letterSpacing = "6px";
    const ws = pg.words.map(w => ({ ...w, w: w.w.toUpperCase() }));
    const lines = U.lines(c, ws, 740, size * 0.6);
    const rowH = 92;
    const bw = 880, bh = Math.max(280, lines.length * rowH + 110);
    const cx = 540, cy = 1270, X = cx - bw / 2, Y = cy - bh / 2;
    const ap = U.outCubic(U.inv(0, 0.4, S.lt));
    c.save(); c.globalAlpha = ap * out; c.translate(0, (1 - ap) * 60);
    // oak frame
    LR.shadow(c, 40, 0.55, 20);
    const og = c.createLinearGradient(X, Y, X + bw, Y + bh); og.addColorStop(0, "#c9a06a"); og.addColorStop(1, "#8f6a3e");
    c.fillStyle = og; c.fillRect(X, Y, bw, bh); LR.noShadow(c);
    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.25; c.strokeStyle = "#5a3b1c"; c.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const yy = Y + (i / 40) * bh; c.beginPath(); c.moveTo(X, yy + Math.sin(i) * 2); c.bezierCurveTo(X + bw * 0.3, yy + 3, X + bw * 0.7, yy - 3, X + bw, yy + Math.cos(i) * 2); c.stroke(); }
    c.restore();
    const b = 22, IX = X + b, IY = Y + b, IW = bw - 2 * b, IH = bh - 2 * b;
    // felt with ribs
    c.fillStyle = "#151313"; c.fillRect(IX, IY, IW, IH);
    for (let y = IY + 4; y < IY + IH; y += 9) { c.fillStyle = "rgba(255,255,255,0.045)"; c.fillRect(IX, y, IW, 2); c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(IX, y + 3, IW, 2); }
    const ig = c.createLinearGradient(0, IY, 0, IY + 30); ig.addColorStop(0, "rgba(0,0,0,0.6)"); ig.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = ig; c.fillRect(IX, IY, IW, 30);
    // letters
    const y0 = cy - (lines.length - 1) * rowH / 2 + size * 0.36;
    c.font = F; c.textBaseline = "alphabetic"; c.letterSpacing = "0px";
    lines.forEach((ln, li) => {
      const x0 = cx - ln.width / 2, y = y0 + li * rowH;
      ln.words.forEach(w => {
        const n = w.w.length; let x = x0 + w.x;
        const dur = Math.max(0.18, Math.min(0.42, w.t1 - w.t0));
        for (let i = 0; i < n; i++) {
          const ch = w.w[i]; const cwid = c.measureText(ch).width;
          const ti = w.t0 - 0.04 + (i / n) * dur;
          const k = U.inv(ti, ti + 0.1, S.lt);
          if (k > 0) {
            const sd = w.i * 17 + i * 3.3 + S.seed;
            c.save(); c.translate(x + cwid / 2, y + LR.j(sd, 2) - (1 - U.outBack(k)) * 14); c.rotate(LR.j(sd + 1, 0.035));
            c.globalAlpha = out * ap * U.clamp(k * 2);
            c.fillStyle = "rgba(0,0,0,0.6)"; c.fillText(ch, -cwid / 2 + 2, 3);
            c.fillStyle = w.emph ? "#ffcf7a" : "#f3f0ea"; c.fillText(ch, -cwid / 2, 0);
            c.restore();
          }
          x += cwid + 6;
        }
      });
    });
    c.restore(); c.letterSpacing = "0px";
  },
});
