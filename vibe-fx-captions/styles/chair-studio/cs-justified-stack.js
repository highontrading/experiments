// Justified stack: every line is scaled so it fills exactly the same measure, alternating heavy and hairline weights.
VFX.style({
  id: "cs-justified-stack", name: "Justified Stack", bg: "chair-studio", family: "layout",
  fonts: ["Inter"],
  desc: "Words build a tight poster block where each line is sized to fill the same width exactly, alternating black and hairline weights.",
  use: "Punchy statements and hooks that should look like a printed typographic poster.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 6, 26); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S), x0 = 80, top = 400;
    const bw = Math.min(560, edge(top, top + 230) - 46 - x0);
    // group into lines of >= 7 letters
    const groups = []; let cur = [];
    pg.words.forEach((w, i) => { cur.push(w); const len = cur.map(q => q.w).join(" ").length; if (len >= 7 || i === pg.words.length - 1) { groups.push(cur); cur = []; } });
    let y = top, yShown = top; c.textBaseline = "alphabetic"; c.textAlign = "left";
    groups.forEach((g, gi) => {
      const wt = gi % 2 ? 200 : 800, txt = g.map(q => q.w.toUpperCase()).join(" ");
      c.letterSpacing = (gi % 2 ? 2 : -2) + "px";
      c.font = U.font(100, "Inter", wt); const w100 = c.measureText(txt).width;
      const size = Math.min(210, 100 * bw / w100);
      c.font = U.font(size, "Inter", wt);
      // fit exactly via letter spacing correction
      const tw = c.measureText(txt).width;
      y += size * 0.73;
      const sp = size < 210 ? 0 : 0;
      let x = x0 + (bw - tw) / 2 * (size >= 210 ? 1 : 0);
      g.forEach((w, k) => {
        const s = (k ? " " : "") + w.w.toUpperCase();
        const ww = c.measureText(s).width;
        const e = U.outQuint(U.inv(w.t0 - 0.08, w.t0 + 0.32, S.lt));
        if (e > 0) {
          c.save(); c.beginPath(); c.rect(x0 - 20, y - size * 0.76, bw + 40, size * 0.8); c.clip();
          c.globalAlpha = ex; c.fillStyle = CS.ink;
          c.fillText(s, x, y + (1 - e) * size * 0.8);
          c.restore();
        }
        x += ww;
      });
      y += size * 0.11 + 6; if (CS.seen(g[0], S, 0.08)) yShown = y;
    });
    c.letterSpacing = "0px";
    // hairline measure under the block
    const a = U.smooth(pg.t0, pg.t0 + 0.4, S.lt) * ex;
    CS.hair(c, x0, yShown + 14, x0 + bw * a, yShown + 14, 2, CS.ink, 0.8);
  },
});
