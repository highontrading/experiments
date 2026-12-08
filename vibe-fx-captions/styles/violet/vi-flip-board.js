// Split-flap board: a grid of black flap tiles; each word's tiles clatter through letters and land on the spoken word.
VFX.style({
  id: "vi-flip-board", name: "Flip Board", bg: "violet", family: "format",
  fonts: ["JetBrains Mono"],
  desc: "A departures-style split-flap board: as each word is spoken its tiles flip through a flurry of characters with folding flaps and settle on the word.",
  use: "Travel, launches, announcements and 'what's next' lines: classic airport-board drama.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    if (!pg) return;
    const cols = 12, tw = 70, th = 100, gap = 6;
    // wrap words into rows of <= cols chars
    const rows = [[]]; let n = 0;
    pg.words.forEach(w => { const L = w.w.toUpperCase().length; if (n && n + 1 + L > cols) { rows.push([]); n = 0; } if (n) n += 1; rows[rows.length - 1].push({ w, col: n }); n += L; });
    // centre each row
    rows.forEach(r => { const last = r[r.length - 1]; const len = last.col + last.w.w.length; const off = Math.floor((cols - len) / 2); r.forEach(x => x.col += Math.max(0, off)); });
    const nr = Math.max(2, rows.length);
    const BW = cols * (tw + gap) - gap, BH = nr * (th + gap) - gap, X0 = 540 - BW / 2, Y0 = 1215 - BH / 2;
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.3, S.lt));
    // target chars
    const grid = {};
    rows.forEach((r, ri) => r.forEach(({ w, col }) => [...w.w.toUpperCase()].forEach((ch, j) => { if (col + j < cols) grid[ri + "," + (col + j)] = { ch, w, j }; })));
    c.save(); c.globalAlpha = out * inK;
    c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 40; c.shadowOffsetY = 18;
    U.rr(c, X0 - 22, Y0 - 22, BW + 44, BH + 44, 14); c.fillStyle = "#0b0816"; c.fill(); c.shadowColor = "transparent";
    const F = U.font(76, "JetBrains Mono", 800);
    c.font = F; c.textAlign = "center"; c.textBaseline = "middle";
    const half = (x, y, ch, top, col, sy = 1) => {
      c.save(); c.beginPath(); c.rect(x, top ? y : y + th / 2, tw, th / 2); c.clip();
      c.translate(0, y + th / 2); c.scale(1, sy); c.translate(0, -(y + th / 2));
      U.rr(c, x, y, tw, th, 7); c.fillStyle = top ? "#221b3a" : "#1a1430"; c.fill();
      c.fillStyle = col; c.fillText(ch, x + tw / 2, y + th / 2 + 4);
      c.restore();
    };
    for (let r = 0; r < nr; r++) for (let k = 0; k < cols; k++) {
      const x = X0 + k * (tw + gap), y = Y0 + r * (th + gap);
      const g = grid[r + "," + k];
      let cur = " ", prev = " ", f = 1, col = "#f4f0ff";
      if (g && S.lt >= g.w.t0 - 0.04) {
        const t = S.lt - (g.w.t0 - 0.04) - g.j * 0.02, flips = 4 + (g.j % 3), per = 0.05;
        const idx = Math.floor(t / per);
        if (t < 0) { cur = " "; }
        else if (idx >= flips) { cur = g.ch; prev = VI.glyph(g.j * 5 + flips - 1 + g.w.i * 9); f = 1; }
        else { cur = VI.glyph(g.j * 5 + idx + g.w.i * 9); prev = idx ? VI.glyph(g.j * 5 + idx - 1 + g.w.i * 9) : " "; f = (t - idx * per) / per; }
        if (g.w.emph) col = "#ffd65f";
      }
      // static halves: top shows new char, bottom shows old until the flap lands
      half(x, y, cur, true, col);
      half(x, y, f >= 1 ? cur : prev, false, col);
      if (f < 1) {
        if (f < 0.5) half(x, y, prev, true, col, Math.cos(f * Math.PI));            // old top flap folding down
        else half(x, y, cur, false, col, -Math.cos(f * Math.PI));                   // new bottom flap landing
      }
      c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(x, y + th / 2 - 1.5, tw, 3);
    }
    c.restore();
  },
});
