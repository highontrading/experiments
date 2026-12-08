// Step & Repeat: a press-wall backdrop of the spoken words appears behind the speaker; the line itself sits on a black plate.
VFX.style({
  id: "rr-step-repeat", name: "Step And Repeat", bg: "rouge-red", family: "person",
  fonts: ["Cinzel", "Inter"],
  desc: "Behind the speaker the wall turns into a red-carpet step-and-repeat: the spoken words tile the backdrop in staggered champagne caps, while the live line sits on a black press plate.",
  use: "Launches, events, collabs and brand announcements; anything that should feel like a premiere.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt, a = RR.out(S);
    const on = U.outCubic(U.inv(0.0, 0.4, lt)) * a;
    // darken wall
    c.fillStyle = `rgba(30,2,8,${0.55 * on})`; c.fillRect(0, 0, S.W, S.H);
    const spoken = S.words.filter(w => RR.on(w, lt)).map(w => w.w.toUpperCase().replace(/[,.;:!?]/g, ""));
    if (spoken.length) {
      c.save(); c.font = U.font(34, "Cinzel", 700); c.letterSpacing = "5px"; c.textAlign = "center"; c.textBaseline = "middle";
      const cw = 300, rh = 92;
      let n = 0;
      for (let r = 0, y = 360; y < 1500; r++, y += rh) {
        for (let x = (r % 2 ? cw / 2 : 0) + 30; x < S.W + cw; x += cw) {
          const word = spoken[(n * 7 + r * 3) % spoken.length]; n++;
          const fresh = word === spoken[spoken.length - 1];
          c.globalAlpha = on * (fresh ? 0.9 : 0.42) * U.clamp((y - 330) / 60);
          c.fillStyle = fresh ? K.champ : K.gold;
          c.fillText(word, x, y);
        }
      }
      c.restore();
    }
    S.person(c);
    // press plate
    const pages = U.pages(S.words, { max: 5, chars: 24 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const fontFn = s => U.font(s, "Cinzel", 800);
    c.letterSpacing = "4px";
    const fit = RR.fitLines(c, RR.up(pg.words), 820, 2, 74, fontFn, 40, 0.4);
    c.font = fontFn(fit.size);
    const cap = RR.cap(c), lh = cap * 1.9;
    const nL = fit.lines.length, ph = nL * lh + 40, pw = Math.max(...fit.lines.map(l => l.width)) + 100;
    const cy = 1340;
    const pk = U.outCubic(U.inv(0.0, 0.3, lt));
    c.globalAlpha = a; c.fillStyle = "rgba(8,2,3,0.88)"; c.fillRect(S.W / 2 - pw / 2 * pk, cy - ph / 2, pw * pk, ph);
    c.strokeStyle = K.gold; c.lineWidth = 2; c.strokeRect(S.W / 2 - pw / 2 * pk + 10, cy - ph / 2 + 10, pw * pk - 20, ph - 20);
    c.textBaseline = "alphabetic";
    fit.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2, y = cy - (nL - 1) * lh / 2 + li * lh + cap / 2;
      ln.words.forEach(w => {
        if (!RR.on(w, lt)) return;
        c.globalAlpha = a * U.inv(w.t0 - 0.04, w.t0 + 0.12, lt);
        c.fillStyle = RR.gold(c, y - cap, y); c.fillText(w.w, x0 + w.x, y);
      });
    });
    c.letterSpacing = "0px"; c.globalAlpha = 1;
  },
});
