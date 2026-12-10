// Clapper Slate: a black slate rises into the lower frame; its striped clapstick snaps shut on every new phrase.
VFX.style({
  id: "rr-clapper-slate", name: "Clapper Slate", bg: "rouge-red", family: "format",
  fonts: ["Archivo Narrow"],
  desc: "A film clapperboard rises into the lower third; its black-and-white striped stick snaps shut at the start of every phrase and the words chalk up in bold narrow caps on the slate.",
  use: "Behind-the-scenes, 'take two', process and filmmaking content.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 20 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const up = U.outCubic(U.inv(0, 0.35, lt));
    const x = 100, w = 880, h = 320, y = 1140 + (1 - up) * 500 + U.inCubic(S.outP) * 500;
    // slate body
    c.save(); c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 40; c.shadowOffsetY = 16;
    c.fillStyle = "#121012"; c.fillRect(x, y, w, h); c.restore();
    c.strokeStyle = "rgba(248,236,224,0.35)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 24, y + h - 70); c.lineTo(x + w - 24, y + h - 70); c.moveTo(x + w / 2, y + h - 70); c.lineTo(x + w / 2, y + h - 18); c.stroke();
    // clapstick: bottom stick fixed, top stick rotates shut on page start
    const stripes = (sx, sy, sw, sh) => {
      c.fillStyle = "#f5f0e8"; c.fillRect(sx, sy, sw, sh);
      c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); c.fillStyle = "#121012";
      for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(sx + i * 90, sy + sh); c.lineTo(sx + i * 90 + 45, sy + sh); c.lineTo(sx + i * 90 + 85, sy); c.lineTo(sx + i * 90 + 40, sy); c.closePath(); c.fill(); }
      c.restore();
    };
    stripes(x, y - 46, w, 46);
    const clapT = pg.t0 - 0.05;
    const open = lt < clapT ? 1 : 1 - U.inCubic(U.inv(clapT - 0.0, clapT + 0.1, lt));
    const pre = U.outCubic(U.inv(clapT - 0.3, clapT - 0.05, lt));
    const ang = -0.38 * (lt < clapT ? pre : open);
    c.save(); c.translate(x, y - 46); c.rotate(ang); stripes(0, -48, w, 46); c.restore();
    // chalk text
    const fontFn = s => U.font(s, "Archivo Narrow", 700);
    const fit = RR.fitLines(c, RR.up(pg.words), w - 80, 2, 132, fontFn, 44, 0.24);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.25;
    const nL = Math.min(2, fit.lines.length);
    const ty = y + (h - 70) / 2 - ((nL - 1) * lh) / 2 + cap / 2;
    c.textBaseline = "alphabetic";
    fit.lines.slice(0, 2).forEach((ln, li) => {
      ln.words.forEach(wd => {
        if (!RR.on(wd, lt)) return;
        const e = U.inv(wd.t0 - 0.03, wd.t0 + 0.1, lt);
        c.globalAlpha = a * e; c.fillStyle = "#f5efe6";
        c.fillText(wd.w, x + 40 + wd.x, ty + li * lh);
      });
    });
    c.globalAlpha = 1;
  },
});
