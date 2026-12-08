// Poster Stack: the line is set as a justified poster block: every row scaled to the same width, sizes alternating.
VFX.style({
  id: "rr-poster-stack", name: "Poster Stack", bg: "rouge-red", family: "layout",
  fonts: ["Anton", "Bodoni Moda"],
  desc: "A justified fashion-poster block: each row of words is scaled to exactly the same width, so short rows become enormous; rows print in as spoken, small Didone italics for little words.",
  use: "Statement lines and manifestos that should look like a printed campaign poster.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const pages = U.pages(S.words, { max: 6, chars: 30 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    // dim the footage for poster contrast
    c.fillStyle = `rgba(16,2,6,${0.38 * U.outCubic(S.inP) * a})`; c.fillRect(0, 0, S.W, S.H);
    const W0 = 860, X0 = S.W / 2 - W0 / 2;
    // rows: greedy pairs; small words (<=3 letters) ride along in serif italic
    const rows = []; let cur = [];
    pg.words.forEach(w => { cur.push(w); const big = cur.filter(x => x.w.replace(/[^A-Za-z0-9']/g, "").length > 3).length; const chars = cur.reduce((n, x) => n + x.w.length, 0); if (big >= 2 || chars >= 9) { rows.push(cur); cur = []; } });
    if (cur.length) rows.push(cur);
    const small = w => w.w.replace(/[^A-Za-z0-9']/g, "").length <= 3 && !w.emph;
    const fA = s => U.font(s, "Anton", 400), fB = s => U.font(s, "Bodoni Moda", 500, "italic");
    // measure each row at 100px and scale to W0
    const meas = rows.map(r => {
      let x = 0; const items = r.map(w => { c.font = small(w) ? fB(100) : fA(100); const t = small(w) ? w.w.toLowerCase() : w.w.toUpperCase(); const wd = c.measureText(t).width; const it = { w, t, x, wd, small: small(w) }; x += wd + 22; return it; });
      const width = x - 22; let s = W0 / width * 100; s = Math.min(s, 300);
      c.font = fA(100); const capA = RR.cap(c);
      return { items, s, width, capH: capA * s / 100 };
    });
    let total = meas.reduce((n, m) => n + m.capH, 0) + (meas.length - 1) * 26;
    let k = total > 720 ? 720 / total : 1;
    let y = Math.min(1460 - total * k, 1200 - total * k / 2);
    c.textBaseline = "alphabetic";
    meas.forEach((m, ri) => {
      const s = m.s * k, capH = m.capH * k, sc = s / 100;
      y += capH;
      const rowW = m.width * sc, rx = S.W / 2 - rowW / 2;
      m.items.forEach(it => {
        if (!RR.on(it.w, lt)) return;
        const e = U.outQuint(U.inv(it.w.t0 - 0.04, it.w.t0 + 0.18, lt));
        c.save(); c.beginPath(); c.rect(rx + it.x * sc - 10, y - capH * 1.15, it.wd * sc + 20, capH * 1.15 + s * 0.3); c.clip();
        c.globalAlpha = a;
        c.font = it.small ? fB(s * 0.62) : fA(s);
        c.fillStyle = K.ink; c.fillText(it.t, rx + it.x * sc + (it.small ? it.wd * sc * 0.19 : 0) + 7, y + (1 - e) * capH * 1.1 - (it.small ? capH * 0.18 : 0) + 7);
        c.fillStyle = it.w.emph ? K.champ : K.cream;
        c.fillText(it.t, rx + it.x * sc + (it.small ? it.wd * sc * 0.19 : 0), y + (1 - e) * capH * 1.1 - (it.small ? capH * 0.18 : 0));
        c.restore();
      });
      y += 26 * k;
    });
  },
});
