// Cinema Marquee: a lit theatre marquee with chasing bulbs; black letter tiles slot onto the glowing board as spoken.
VFX.style({
  id: "rr-marquee", name: "Cinema Marquee", bg: "rouge-red", family: "format",
  fonts: ["Fjalla One"],
  desc: "An old picture-palace marquee: a warm glowing lightbox ringed with chasing golden bulbs, its black letter tiles dropping onto the board one word at a time.",
  use: "Premieres, announcements, 'now showing' launches and event promos.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const on = U.outCubic(U.inv(0, 0.3, lt));
    const w = 880, h = 330, x = S.W / 2 - w / 2, y = 1130;
    c.save(); c.globalAlpha = a * on;
    // frame
    c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 40; c.shadowOffsetY = 14;
    c.fillStyle = "#1a0b06"; c.fillRect(x, y, w, h); c.shadowColor = "transparent";
    // lightbox
    const bx = x + 46, by = y + 46, bw = w - 92, bh = h - 92;
    const lg = c.createLinearGradient(0, by, 0, by + bh); lg.addColorStop(0, "#fff7e2"); lg.addColorStop(1, "#f4d9a6");
    c.fillStyle = lg; c.fillRect(bx, by, bw, bh);
    // letter rails
    c.fillStyle = "rgba(90,50,20,0.18)"; for (let i = 1; i < 3; i++) c.fillRect(bx, by + bh * i / 3, bw, 2);
    // bulbs
    const per = 2 * (w + h), n = 40;
    for (let i = 0; i < n; i++) {
      const d = i / n * per; let px, py;
      if (d < w) { px = x + d; py = y + 23; } else if (d < w + h) { px = x + w - 23; py = y + d - w; } else if (d < 2 * w + h) { px = x + w - (d - w - h); py = y + h - 23; } else { px = x + 23; py = y + h - (d - 2 * w - h); }
      px = U.clamp(px, x + 23, x + w - 23); py = U.clamp(py, y + 23, y + h - 23);
      const lit = (i + Math.floor(S.t * 10)) % 3 === 0;
      c.fillStyle = lit ? "#fff1c4" : "#8a5a24";
      if (lit) { c.shadowColor = "rgba(255,200,110,0.9)"; c.shadowBlur = 16; }
      c.beginPath(); c.arc(px, py, 8, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    }
    c.restore();
    const fontFn = s => U.font(s, "Fjalla One", 400);
    const fit = RR.fitLines(c, RR.up(pg.words), bw - 50, 2, 128, fontFn, 44, 0.3);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.32;
    const yTop = by + bh / 2 - (fit.lines.length - 1) * lh / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, yy = yTop + li * lh;
      ln.words.forEach(wd => {
        if (!RR.on(wd, lt)) return;
        const k = U.outBack(U.inv(wd.t0 - 0.04, wd.t0 + 0.16, lt), 2);
        c.save(); c.globalAlpha = a * U.clamp(k * 2); c.translate(0, (1 - k) * -30);
        c.fillStyle = "#16090a"; c.fillText(wd.w, x0 + wd.x, yy); c.restore();
      });
    });
  },
});
