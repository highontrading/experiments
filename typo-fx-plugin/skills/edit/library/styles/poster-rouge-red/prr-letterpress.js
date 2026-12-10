// Letterpress: a woodtype broadside pasted over the lower frame, every line its own wood face, ink skips and impression.
VFX.style({
  id: "prr-letterpress", name: "Letterpress", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Alfa Slab One", "Ultra", "Bebas Neue", "Abril Fatface", "Rye", "Inter"],
  desc: "A cream woodtype broadside covers his legs and each line of the speech is set in a different wood face and ink, justified edge to edge with rules and stars between, inky and worn like an old fight bill.",
  use: "Event bills, old-school announcements, lists and anything with a vintage sports-poster voice.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const top = Math.max(S.head.y1 + 400, 880) + (1 - U.outCubic(U.inv(0, 0.35, lt))) * 900;
    const sx = 50, sw = 980, bot = 1640;
    c.save(); c.globalAlpha = out; c.translate(540, (top + bot) / 2); c.rotate(-0.012); c.translate(-540, -(top + bot) / 2);
    PRR.sheet(c, S, sx, top, sw, bot - top, { seed: 4, color: "#efe4cc", jag: 3, wrinkle: 0.45, shadow: 0.55 });
    const L = U.layer("prr-lp"), g = L.c;
    const faces = [["Alfa Slab One", 400, K.ink], ["Ultra", 400, K.red], ["Bebas Neue", 400, K.ink], ["Abril Fatface", 400, K.cobalt], ["Rye", 400, K.ink]];
    const words = PRR.up(S.words);
    const n = Math.min(words.length, Math.max(2, Math.ceil(words.length / 2.6)));
    const groups = PRR.split(words, n);
    let y = top + 70;
    g.fillStyle = K.ink; g.font = U.font(20, "Inter", 800); g.letterSpacing = "6px"; g.textAlign = "center";
    g.fillText("★  TONIGHT ONLY  ★", 540, y); g.letterSpacing = "0px"; g.textAlign = "left"; y += 26;
    const room = Math.min(bot - 110, 1500) - y;
    const sizes = groups.map((gr, i) => { const f = faces[(i + S.seed) % faces.length]; g.font = U.font(100, f[0], f[1]); return Math.min(170, 100 * (sw - 90) / g.measureText(gr.map(w => w.w).join(" ")).width); });
    const tot = sizes.reduce((a, s) => a + s * 0.82 + 24, 0), sc = Math.min(1, room / tot);
    groups.forEach((gr, i) => {
      const f = faces[(i + S.seed) % faces.length], s = sizes[i] * sc;
      g.font = U.font(s, f[0], f[1]); const asc = PRR.cap(g);
      y += asc + 6;
      const tw = g.measureText(gr.map(w => w.w).join(" ")).width, sp = g.measureText(" ").width; let x = 540 - tw / 2;
      gr.forEach(w => { const ww = g.measureText(w.w).width; if (PRR.on(w, lt)) { g.globalAlpha = U.clamp(PRR.k(w, lt, 0.07) * 1.5); g.fillStyle = w.emph ? K.tomato : f[2]; g.fillText(w.w, x, y); g.globalAlpha = 1; } x += ww + sp; });
      y += 10;
      if (i < groups.length - 1 && PRR.on(groups[i + 1][0], lt)) { g.fillStyle = K.ink; g.fillRect(sx + 60, y, sw - 120, 3); y += 14; }
    });
    PRR.erode(g, S, 12 + S.seed, 2, 0.55, 0.75);
    c.globalCompositeOperation = "multiply"; c.drawImage(L.cv, 0, 0);
    c.restore();
    PRR.grain(c, S, 0.24);
  },
});
