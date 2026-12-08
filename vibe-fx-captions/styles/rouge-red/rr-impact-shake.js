// Impact Shake: the line builds in condensed caps; the key word detonates huge on a black slab and shakes the whole frame.
VFX.style({
  id: "rr-impact-shake", name: "Impact Shake", bg: "rouge-red", family: "kinetic",
  fonts: ["League Gothic"],
  desc: "The sentence builds in tall condensed caps; the key word (or number) detonates at double size on a tilted black slab with a white flash and a full-frame shake.",
  use: "Stats, prices, numbers and punchlines: the one word the viewer must remember.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    let keyI = S.words.findIndex(w => w.emph);
    if (keyI < 0) { let m = 0; S.words.forEach((w, i) => { if (w.w.length > m) { m = w.w.length; keyI = i; } }); }
    const key = S.words[keyI];
    const hitT = key.t0 + 0.06;
    const [dx, dy] = RR.shake(lt, [hitT], 34, 0.42, S.seed);
    if (Math.abs(dx) + Math.abs(dy) > 0.5) c.drawImage(S.footage, dx * 0.8 - 20, dy * 0.8 - 20, S.W + 40, S.H + 40);
    // white flash
    const fl = U.pulse(lt, hitT - 0.02, 0.14);
    if (fl > 0) { c.fillStyle = `rgba(255,245,235,${fl * 0.35})`; c.fillRect(0, 0, S.W, S.H); }
    const pages = U.pages(S.words, { max: 6, chars: 26 });
    const pg = U.pageAt(pages, lt); if (!pg) return;
    const a = RR.out(S);
    const fontFn = s => U.font(s, "League Gothic", 400);
    const big = 2.15, base = 118;
    // layout: words wrap; key word counts as wider
    c.font = fontFn(base);
    const wd = w => { c.font = fontFn(w.i === keyI ? base * big : base); const x = c.measureText(w.w.toUpperCase()).width; c.font = fontFn(base); return x; };
    const gap = base * 0.22, maxW = 900;
    const lines = []; let cur = [], cw = 0;
    pg.words.forEach(w => { const ww = wd(w); if (cur.length && cw + gap + ww > maxW) { lines.push({ ws: cur, w: cw }); cur = []; cw = 0; } cur.push({ w, ww, x: cur.length ? cw + gap : 0 }); cw = (cur.length > 1 ? cw + gap : 0) + ww; });
    if (cur.length) lines.push({ ws: cur, w: cw });
    const lhs = lines.map(l => l.ws.some(o => o.w.i === keyI) ? base * big * 0.9 : base * 0.92);
    const total = lhs.reduce((s, x) => s + x, 0);
    let y = 1290 - total / 2;
    c.save(); c.translate(dx, dy); c.textBaseline = "alphabetic";
    lines.forEach((l, li) => {
      y += lhs[li];
      const x0 = S.W / 2 - l.w / 2;
      l.ws.forEach(o => {
        const w = o.w; if (!RR.on(w, lt)) return;
        const isKey = w.i === keyI;
        c.font = fontFn(isKey ? base * big : base);
        const tx = w.w.toUpperCase();
        if (isKey) {
          const k = U.inv(w.t0 - 0.02, w.t0 + 0.09, lt);
          const sc = U.lerp(3, 1, U.outCubic(k));
          const cap = RR.cap(c);
          c.save(); c.translate(x0 + o.x + o.ww / 2, y - cap / 2); c.rotate(-0.045); c.scale(sc, sc);
          c.globalAlpha = a * U.clamp(k * 4);
          c.fillStyle = K.ink; c.fillRect(-o.ww / 2 - 22, -cap / 2 - 20, o.ww + 44, cap + 40);
          c.fillStyle = K.cream; c.textAlign = "center"; c.fillText(tx, 0, cap / 2);
          c.restore();
        } else {
          const e = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.1, lt));
          c.globalAlpha = a * e; c.fillStyle = K.cream;
          c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 16;
          c.fillText(tx, x0 + o.x, y + (1 - e) * 16); c.shadowBlur = 0;
        }
      });
    });
    c.restore();
  },
});
