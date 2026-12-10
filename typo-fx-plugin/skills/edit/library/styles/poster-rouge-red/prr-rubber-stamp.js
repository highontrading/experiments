// Rubber Stamp: inky rubber stamps thump onto his tee and the wall, one per phrase, uneven ink and all.
VFX.style({
  id: "prr-rubber-stamp", name: "Rubber Stamp", bg: "rouge-red", family: "emphasis", collection: "poster",
  fonts: ["Rubik Mono One", "Inter"],
  desc: "Each phrase is a rubber stamp that thumps onto his white tee with a double border, patchy ink and a little bleed, black and cobalt, the key phrase stamped in tomato.",
  use: "Verdicts, rules, approvals and do-or-don't lists: anything that deserves an official stamp.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const pages = U.pages(PRR.up(S.words), { max: 2, chars: 13 });
    const fontFn = s => U.font(s, "Rubik Mono One", 400);
    const y0 = S.head.y1 + 90, y1 = Math.min(1300, S.map(0, 1070)[1]);
    const step = pages.length > 1 ? (y1 - y0) / (pages.length - 1) : 0;
    const L = U.layer("prr-stamp"), g = L.c;
    pages.forEach((pg, pi) => {
      if (lt < pg.t0 - 0.03) return;
      const k = U.inv(pg.t0 - 0.03, pg.t0 + 0.07, lt);
      const txt = pg.words.map(w => w.w).join(" ");
      const emph = pg.words.some(w => w.emph);
      const ink = emph ? K.tomato : (pi + S.seed) % 2 ? K.cobalt : "#17121a";
      g.font = fontFn(100); const w100 = g.measureText(txt).width;
      const size = Math.min(84, 100 * 560 / w100, Math.max(40, (step || 200) * 0.5));
      g.font = fontFn(size); const tw = g.measureText(txt).width, asc = PRR.cap(g);
      const bw = tw + 70, bh = asc + 92;
      const cx = S.W / 2 + (pi % 2 ? 1 : -1) * (40 + U.hash(pi * 3.1 + S.seed) * 50), cy = y0 + pi * step;
      const rot = (U.hash(pi * 7.7 + S.seed) - 0.5) * 0.18, sc = 1 + 0.25 * (1 - U.outCubic(k));
      g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = U.clamp(k * 1.5);
      g.strokeStyle = ink; g.fillStyle = ink;
      g.lineWidth = 7; U.rr(g, -bw / 2, -bh / 2, bw, bh, 12); g.stroke();
      g.lineWidth = 2.5; U.rr(g, -bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24, 6); g.stroke();
      g.textAlign = "center"; g.fillText(txt, 0, asc / 2 + 6);
      g.font = U.font(15, "Inter", 800); g.letterSpacing = "5px";
      g.fillText(`CERTIFIED · Nº ${String(pi + 1).padStart(3, "0")}`, 0, -bh / 2 + 32);
      g.letterSpacing = "0px";
      g.restore();
    });
    PRR.erode(g, S, 5 + S.seed, 2, 0.6, 0.7);
    PRR.erode(g, S, 51, 1, 1.6, 0.3);
    const sh = PRR.shake(lt, pages.map(p => p.t0), 6, 0.16);
    c.save(); c.globalAlpha = out * 0.92; c.globalCompositeOperation = "multiply"; c.drawImage(L.cv, sh[0], sh[1]); c.restore();
    c.save(); c.globalAlpha = out * 0.25; c.filter = "blur(1.5px)"; c.drawImage(L.cv, sh[0], sh[1]); c.restore();
    PRR.grain(c, S, 0.2);
  },
});
