// Swatch card: every phrase is a new colour-swatch card dealt onto the wall, the words printed as the colour's name.
VFX.style({
  id: "cs-swatch", name: "Swatch Card", bg: "chair-studio", family: "format",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "Colour-reference cards are dealt onto the wall one per phrase, each with a fresh studio colour chip, a mono code and the spoken words as the colour name.",
  use: "Interior, fashion, branding and colour-palette content.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 3, 14), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const chips = ["#8a5a3c", "#6f8597", "#1b2227", "#ff4f1a", "#d9d2c3", "#1d44c8", "#a7b49b"];
    const names = ["WALNUT", "SLATE", "GRAPHITE", "SIGNAL", "LINEN", "COBALT", "SAGE"];
    const by = 410, ch = 540;
    const cw = U.clamp(edge(by, by + ch) - 50 - 74, 300, 380), chH = cw * 0.84;
    const bx = 74;
    const shown = pages.filter(p => S.lt >= p.t0 - 0.12);
    const startI = Math.max(0, shown.length - 3);
    shown.slice(startI).forEach((p, j) => {
      const k = U.outQuint(U.inv(p.t0 - 0.12, p.t0 + 0.35, S.lt));
      const depth = shown.length - 1 - (startI + j);         // 0 = top card
      const rot = (U.hash(p.i * 7 + S.seed) - 0.5) * 0.09 + depth * -0.03;
      const ci = (p.i + S.index * 2) % chips.length;
      c.save(); c.globalAlpha = ex;
      c.translate(bx + cw / 2 + depth * 10 + (1 - k) * -300, by + ch / 2 + depth * -12 + (1 - k) * 80);
      c.rotate(rot + (1 - k) * -0.25);
      c.shadowColor = "rgba(25,35,45,0.28)"; c.shadowBlur = 26; c.shadowOffsetY = 12;
      c.fillStyle = "#fbfaf7"; c.fillRect(-cw / 2, -ch / 2, cw, ch);
      c.shadowColor = "transparent";
      c.fillStyle = chips[ci]; c.fillRect(-cw / 2 + 18, -ch / 2 + 18, cw - 36, chH);
      c.textBaseline = "alphabetic";
      CS.meta(c, "STUDIO " + names[ci], -cw / 2 + 22, -ch / 2 + chH + 50, { size: 15, a: 0.6, sp: 2.5 });
      // name: words of this phrase
      const txt = p.words.map(w => w.w).join(" ");
      const size = CS.fitSize(c, txt, cw - 44, 48, q => U.font(q, "Inter", 700), 26);
      let x = -cw / 2 + 22;
      p.words.forEach(w => {
        c.font = U.font(size, "Inter", 700); const ww = c.measureText(w.w + " ").width;
        const e = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.22, S.lt));
        c.globalAlpha = ex * e; c.fillStyle = CS.ink; c.fillText(w.w, x, -ch / 2 + chH + 108);
        x += ww;
      });
      c.globalAlpha = ex;
      CS.meta(c, (17 + ci) + "-" + String(1000 + ci * 137 + p.i * 11).slice(-4) + " TCX", -cw / 2 + 22, ch / 2 - 26, { size: 14, a: 0.55, sp: 2 });
      c.restore();
    });
  },
});
