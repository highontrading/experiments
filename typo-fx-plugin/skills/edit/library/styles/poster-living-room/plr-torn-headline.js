// Torn Headline: the line is built as a newspaper-collage headline on the wall, each word on its own torn strip, tucked behind him.
VFX.style({
  id: "plr-torn-headline", name: "Torn Headline", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Anton", "Instrument Serif", "Courier Prime"],
  desc: "A collage headline builds across the gallery wall: every spoken word slaps on as its own torn strip of newsprint, kraft or tomato paper, and he sits in front of the pile.",
  use: "Big statements and hooks that should feel like a cut-and-paste magazine cover.",
  needs: ["cut"],
  assets: PLR.A("newsprint.jpg", "paper.jpg", "kraft.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, C = P.C, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("th" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 8, fill: true, maxW: 920, maxH: 800, maxSize: 230, lh: 1.02, gap: 0.2,
      txt: w => w.emph ? P.bare(w.w).toLowerCase() : w.w.toUpperCase(),
      font: (s, w) => w.emph ? U.font(s * 1.1, "Instrument Serif", 400, "italic") : U.font(s, "Anton", 400),
    }));
    const Y0 = 330;
    const papers = [
      { tex: "newsprint.jpg", col: null, ink: C.ink },
      { tex: "paper.jpg", col: null, ink: C.ink },
      { tex: "kraft.jpg", col: null, ink: C.ink },
      { tex: "newsprint.jpg", col: null, ink: C.ink },
      { tex: "paper.jpg", col: C.mustard, ink: C.ink },
    ];
    const Lr = U.layer("plr-th");
    const g = Lr.c;
    g.globalAlpha = out;
    let k = 0;
    // meta scrap
    const ma = U.outCubic(U.inv(0.05, 0.4, S.lt));
    if (ma > 0) {
      g.save(); g.globalAlpha = ma * out; g.translate(760, 300); g.rotate(0.03);
      P.paper(g, -150, -26, 300, 44, { seed: 901, tex: P.img(S, "paper.jpg"), sides: "lr", jag: 4, shadow: [8, 0.4, 3] });
      g.fillStyle = C.ink; g.font = U.font(19, "Courier Prime", 700); g.letterSpacing = "3px"; g.textAlign = "center";
      g.fillText("ISSUE Nº 07 · SPOKEN", 0, 4); g.letterSpacing = "0px"; g.restore();
    }
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2 + P.j(S.seed * 3 + li, 26);
      const base = Y0 + ln.y;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const p = P.show(w, S.lt, 0.24);
        if (p <= 0) return;
        g.font = it.f; const m = g.measureText(it.t);
        const asc = m.actualBoundingBoxAscent, desc = Math.max(m.actualBoundingBoxDescent, ln.s * 0.04);
        const pad = ln.s * 0.11;
        const x = lx + it.x, bw = it.width + pad * 2, bh = asc + desc + pad * 2;
        const cx = x + it.width / 2, cy = base - asc / 2 + desc / 2;
        const rot = P.j(S.seed * 17 + idx * 5.3, 0.045);
        const e = U.outBack(p, 2.2), sc = 1 + 0.22 * (1 - e);
        const pp = w.emph ? { tex: "paper.jpg", col: C.tomato, ink: C.white } : papers[Math.floor(U.hash(S.seed + idx * 2.7) * papers.length)];
        g.save(); g.globalAlpha = U.clamp(p * 4) * out;
        g.translate(cx, cy); g.rotate(rot + (1 - e) * 0.08); g.scale(sc, sc);
        P.paper(g, -bw / 2, -bh / 2, bw, bh, {
          seed: S.seed * 31 + idx * 7, tex: P.img(S, pp.tex), col: pp.col, sides: "tblr", jag: 4.5,
          crumple: P.img(S, "crumple.jpg"), crA: 0.3, shadow: [14 + 10 * (1 - e), 0.5, 5 + 8 * (1 - e), 2],
        });
        g.font = it.f; g.textBaseline = "alphabetic";
        g.globalCompositeOperation = pp.ink === C.ink ? "multiply" : "source-over";
        g.fillStyle = pp.ink; g.fillText(it.t, -it.width / 2, asc / 2 - desc / 2);
        g.globalCompositeOperation = "source-over";
        g.restore();
        if (idx === 0 || w.emph) P.tape(g, x + (idx % 2 ? bw - pad * 2 : 0), base - asc - pad, 110, 34, -0.5 + (idx % 2) * 1.0, { seed: idx + 3, col: "rgba(232,220,190,0.75)" });
      });
    });
    P.relight(g, S, 0.9);
    c.drawImage(Lr.cv, 0, 0);
    S.person(c);
    P.grain(c, S, 0.1);
  },
});
