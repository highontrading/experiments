// Behind the figure: giant tight grotesk rises up behind the sitter, his head and shoulders cutting in front of it.
VFX.style({
  id: "cs-behind-figure", name: "Behind The Figure", bg: "chair-studio", family: "person",
  fonts: ["Familjen Grotesk", "IBM Plex Mono"],
  desc: "Huge graphite words rise from behind the sitter's shoulders and fill the wall edge to edge, with his head and body cutting in front like a magazine cover.",
  use: "Hooks, titles and one-idea statements with a cover-shoot look.",
  needs: ["cut"],
  render(c, S) {
    const pg = CS.page(S, 2, 12); if (!pg) return;
    const ex = CS.exit(S), head = CS.head(S);
    const rows = pg.words.map(w => w.w.toUpperCase().replace(/[,.!?;:]$/, ""));
    c.letterSpacing = "-8px";
    let sizes = rows.map(r => CS.fitSize(c, r, 950, 330, q => U.font(q, "Familjen Grotesk", 700), 90));
    // the stack ends just under the chin so the head and shoulders cut in front of it
    const bottom = U.clamp(head.y0 + head.h * (rows.length > 1 ? 0.95 : 0.62), 620, 1000), room = bottom - 410;
    let total = sizes.reduce((a, s) => a + s * 0.8, 0);
    if (total > room) { sizes = sizes.map(s => s * room / total); total = room; }
    let y = bottom - total;
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    pg.words.forEach((w, i) => {
      const s = sizes[i]; y += s * 0.8;
      const e = U.outExpo(U.inv(w.t0 - 0.08, w.t0 + 0.4, S.lt)); if (e <= 0) return;
      c.save(); c.beginPath(); c.rect(0, y - s * 0.8, S.W, s * 0.84); c.clip();
      c.globalAlpha = ex; c.font = U.font(s, "Familjen Grotesk", 700); c.fillStyle = w.emph ? CS.walnut : CS.ink;
      c.fillText(rows[i], 64, y + (1 - e) * s * 0.85);
      c.restore();
    });
    c.letterSpacing = "0px"; c.textAlign = "left";
    S.person(c);
    const a = U.smooth(pg.t0, pg.t0 + 0.4, S.lt) * ex;
    CS.meta(c, "ISSUE " + String(S.index + 4).padStart(2, "0") + "  /  THE CHAIR EDITION", 76, 380, { size: 15, a: 0.6 * a, sp: 3 });
  },
});
