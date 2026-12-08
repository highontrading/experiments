// Side Stencil: military stencil type sprayed vertically up the wall on both sides of him.
VFX.style({
  id: "prr-side-stencil", name: "Side Stencil", bg: "rouge-red", family: "reveal", collection: "poster",
  fonts: ["Stardos Stencil", "Inter"],
  desc: "The line is sprayed through a stencil in tall vertical columns up the wall on his left and down his right, black paint with overspray and runs, revealed letter by letter like the can passing over the plate.",
  use: "Brand drops, slogans and short punchy lines that should feel stamped onto the set.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fontFn = s => U.font(s, "Stardos Stencil", 700);
    const words = PRR.up(S.words);
    const groups = words.length > 1 ? PRR.split(words, 2) : [words, []];
    const colH = 1220, colW = 260;
    const L = U.layer("prr-ss"), g = L.c;
    const cols = [{ x: Math.min(S.body.x0 - 20, 330) - 10, rot: -Math.PI / 2, ws: groups[0] }, { x: Math.max(S.body.x1 + 20, 750) + 10, rot: Math.PI / 2, ws: groups[1] }];
    const fits = cols.map(col => PRR.fitBox(c, col.ws, colH, colW, fontFn, 210, 1.0, 50, 0.3));
    const size = Math.min(...fits.filter((f, i) => cols[i].ws.length).map(f => f.size));
    cols.forEach((col, ci) => {
      if (!col.ws.length) return;
      const fb = PRR.fitBox(c, col.ws, colH, colW, s => fontFn(Math.min(s, size)), size, 1.0, 50, 0.3);
      g.save(); g.translate(col.x, 880); g.rotate(col.rot); g.font = fontFn(fb.size); g.textBaseline = "alphabetic";
      const asc = fb.asc;
      fb.lines.forEach((ln, li) => {
        const x0 = -ln.width / 2, y = (ci ? -1 : 1) * 0 + asc / 2 + li * fb.lh - (fb.lines.length - 1) * fb.lh / 2;
        ln.words.forEach(w => {
          if (!PRR.on(w, lt)) return;
          const k = U.inv(w.t0 - 0.04, w.t0 + 0.24, lt), x = x0 + w.x;
          g.save(); g.globalAlpha = 0.3 * k; g.filter = "blur(10px)"; g.fillStyle = K.bone; g.fillText(w.w, x, y); g.restore();
          PRR.spray(g, S, x + w.width * 0.5, y - asc / 2, Math.max(w.width, asc) * 0.8, K.bone, 0.3 * k);
          g.save(); g.beginPath(); g.rect(x - 20, y - asc - 30, (w.width + 40) * U.outCubic(k), asc + 60); g.clip();
          g.fillStyle = w.emph ? K.acid : K.bone; g.fillText(w.w, x, y); g.restore();
          PRR.drips(g, x + 8, x + w.width - 8, y - 2, U.inv(w.t0 + 0.2, w.t0 + 2.4, lt), w.i * 5 + 1, w.emph ? K.acid : K.bone, 2, 60, 6);
        });
      });
      g.font = U.font(18, "Inter", 700); g.fillStyle = K.bone; g.letterSpacing = "6px"; g.globalAlpha = S.inP;
      g.fillText(ci ? "FRAGILE — THIS SIDE UP" : "CRATE 07 — HANDLE LOUD", -colH / 2, -colW / 2 - 6); g.restore();
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    PRR.erode(g, S, 3 + S.seed, 1, 0.8, 0.45);
    PRR.light(g, S, 0.35);
    PRR.personShadow(g, S, 26, 14, 22, 0.45);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.24);
  },
});
