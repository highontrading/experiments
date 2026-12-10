// Behind the head: the spoken words are set huge across the wall behind him at head height, his head and shoulders cutting in front.
VFX.style({
  id: "vi-behind-giant", name: "Behind Giant", bg: "violet", family: "person",
  fonts: ["Unbounded", "Space Grotesk"],
  desc: "One or two words at a time are set giant on the wall behind him in a lavender-to-white gradient, rising up from behind his shoulders so his head cuts in front of the type.",
  use: "Magazine-cover hooks and bold one-word statements on a talking head.",
  needs: ["cut"],
  render(c, S) {
    const { pg } = VI.page(S, { max: 2, chars: 11 });
    if (!pg) return;
    const out = 1 - S.outP, hd = S.head;
    const F = s => U.font(s, "Unbounded", 900);
    const t = pg.words.map(w => w.w.toUpperCase());
    // one line, fit across the frame
    const txt = t.join(" ");
    const size = Math.min(300, U.fit(c, txt, 940, 300, F, 60));
    c.font = F(size); c.letterSpacing = (-0.02 * size) + "px";
    const total = c.measureText(txt).width;
    const base = Math.max(330 + size * 0.75, hd.y1 + size * 0.12);   // baseline just under the chin
    let x = 540 - total / 2;
    c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
    pg.words.forEach((w, j) => {
      const s = t[j] + (j < t.length - 1 ? " " : ""), ww = c.measureText(s).width;
      const k = U.outQuint(U.inv(w.t0 - 0.06, w.t0 + 0.4, S.lt));
      if (k > 0) {
        c.save(); c.beginPath(); c.rect(0, 0, 1080, base + size * 0.12); c.clip();
        const g = c.createLinearGradient(0, base - size * 0.8, 0, base);
        g.addColorStop(0, "#ffffff"); g.addColorStop(1, w.emph ? "#7ff8ff" : "#b9a2ff");
        c.globalAlpha = out; c.fillStyle = g;
        c.shadowColor = "rgba(10,4,40,0.45)"; c.shadowBlur = 40;
        c.fillText(t[j], x, base + (1 - k) * size * 0.9);
        c.restore();
      }
      x += ww;
    });
    c.restore();
    c.letterSpacing = "0px";
    S.person(c);
    // the full line, small, in front at the waist
    const ws = S.words, act = U.activeIdx(ws, S.lt);
    const { pg: p2 } = VI.page(S, { max: 6, chars: 30 });
    const f2 = s2 => U.font(s2, "Space Grotesk", 600);
    const b = VI.block(c, p2.words, { font: f2, size: 46, maxW: 760, maxLines: 2, lh: 1.2, cy: VI.capY(S, 1290) });
    c.save(); c.font = f2(b.size); c.textBaseline = "alphabetic"; c.globalAlpha = out;
    c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 12;
    VI.allWords(b).forEach(w => { const a = U.wordIn(w, S.lt, 0.15); if (a <= 0) return; c.globalAlpha = out * a; c.fillStyle = w.i === act ? "#ffffff" : "rgba(220,210,255,0.75)"; c.fillText(w.w, w.x, w.y); });
    c.restore();
  },
});
