// Strip Cut: each word is a black paper label sliced into strips that drop into place one after another.
VFX.style({
  id: "prr-strip-cut", name: "Strip Cut", bg: "rouge-red", family: "reveal", collection: "poster",
  fonts: ["Anton"],
  desc: "Every word is printed on a black paper label that has been shredded into vertical strips; the strips drop in one after another and land slightly out of line, reassembling the word with cut edges and shadows.",
  use: "Reveals, 'putting it back together' stories and punchy lines that need a tactile build.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const yTop = Math.max(S.head.y1 + 160, 700), yBot = 1480;
    const fb = PRR.fitBox(c, words, 900, yBot - yTop, fontFn, 170, 1.4, 40, 0.34);
    const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, y0 = yTop + (yBot - yTop - blockH) / 2 + fb.asc;
    const pad = fb.size * 0.16;
    fb.lines.forEach((ln, li) => {
      const x0 = S.W / 2 - ln.width / 2;
      ln.words.forEach(w => {
        if (!PRR.on(w, lt, 0.12)) return;
        const lx = x0 + w.x - pad, ly = y0 + li * fb.lh - fb.asc - pad, lw = w.width + pad * 2, lh = fb.asc + pad * 2;
        const T = U.layer("prr-sc-w", Math.ceil(lw) + 4, Math.ceil(lh) + 4), g = T.c;
        g.fillStyle = w.emph ? K.acid : "#121011"; g.fillRect(0, 0, lw, lh);
        g.font = fontFn(fb.size); g.fillStyle = w.emph ? K.ink : K.bone; g.fillText(w.w, pad, pad + fb.asc);
        const n = Math.max(4, Math.round(lw / 34)), sw = lw / n;
        for (let i = 0; i < n; i++) {
          const t = w.t0 - 0.1 + i * Math.min(0.03, 0.22 / n), k = U.outCubic(U.inv(t, t + 0.18, lt));
          if (k <= 0) continue;
          const h = U.hash(w.i * 13 + i * 3.7), dy = (1 - k) * -220 + (h - 0.5) * 7, rot = (1 - k) * (h - 0.5) * 0.4 + (h - 0.5) * 0.015;
          c.save(); c.globalAlpha = out * U.clamp(k * 3); c.translate(lx + i * sw + sw / 2, ly + lh / 2 + dy); c.rotate(rot);
          c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 8; c.shadowOffsetY = 5;
          c.drawImage(T.cv, i * sw, 0, sw - 1.5, lh, -sw / 2, -lh / 2, sw - 1.5, lh);
          c.restore();
        }
      });
    });
    PRR.grain(c, S, 0.22);
  },
});
