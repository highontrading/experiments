// Ma: Japanese-minimal. A small vermilion sun, a hairline, and a few widely spaced words floating in empty space.
VFX.style({
  id: "cs-ma-minimal", name: "Ma Minimal", bg: "chair-studio", family: "layout",
  fonts: ["Tenor Sans", "IBM Plex Mono"],
  desc: "A small vermilion circle and a hairline sit in the empty wall; a few widely tracked lowercase words appear beneath, calm as a Japanese print.",
  use: "Slow, mindful or luxury content where silence and space matter as much as the words.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 18); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), head = CS.head(S);
    const cx = Math.min(300, (70 + Math.min(edge(420, 900), head.x0)) / 2);
    const cy = 520;
    // sun
    const s = U.outCubic(U.inv(0.05, 0.7, S.lt));
    c.globalAlpha = ex; c.fillStyle = "#d8432c";
    c.beginPath(); c.arc(cx, cy, 38 * s, 0, Math.PI * 2); c.fill();
    // hairline drop
    const h = U.inOut(U.inv(0.25, 0.9, S.lt));
    CS.hair(c, cx, cy + 70, cx, cy + 70 + 150 * h, 1.5, CS.ink, 0.55 * ex);
    // words centred under the line, one line per page
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    const size = 62, sp = 8, y = cy + 300;
    c.letterSpacing = sp + "px";
    const font = U.font(size, "Tenor Sans", 400);
    c.font = font;
    const txt = pg.words.map(w => w.w.toLowerCase());
    const maxW = Math.min(2 * (cx - 70), 860) + 60;
    let sz = size; const full = txt.join("  ");
    sz = CS.fitSize(c, full, Math.max(300, Math.min(edge(y - 60, y + 10) - 60, 2 * cx - 80)), size, q => U.font(q, "Tenor Sans", 400), 34);
    c.font = U.font(sz, "Tenor Sans", 400);
    const gapW = c.measureText("  ").width;
    const widths = txt.map(t => c.measureText(t).width);
    const total = widths.reduce((a, b) => a + b, 0) + gapW * (txt.length - 1);
    let x = Math.max(70, cx - total / 2);
    pg.words.forEach((w, i) => {
      const e = U.smooth(w.t0 - 0.12, w.t0 + 0.5, S.lt);
      c.globalAlpha = e * ex; c.fillStyle = w.emph ? "#d8432c" : CS.ink;
      c.fillText(txt[i], x, y - (1 - e) * 10);
      x += widths[i] + gapW;
    });
    c.letterSpacing = "0px";
    CS.meta(c, "MA  /  SPACE", cx, y + 70, { size: 15, a: 0.5 * ex * h, align: "center", sp: 4 });
  },
});
