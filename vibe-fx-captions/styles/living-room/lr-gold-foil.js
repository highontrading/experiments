// Gold Foil: a green clothbound book cover; words are foil-stamped in gold capitals and a light sheen rolls across them.
VFX.style({
  id: "lr-gold-foil", name: "Gold Foil", bg: "living-room", family: "material",
  fonts: ["Cinzel"],
  desc: "A deep green clothbound cover with a gilt double border; each word is foil-stamped in gold capitals and a sheen of lamplight rolls across the foil.",
  use: "Premium offers, milestones, book and course launches: anything that should feel like a gift.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 6, chars: 24 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Cinzel", w && w.emph ? 800 : 600);
    c.letterSpacing = "4px";
    const L = LR.layout(c, pg.words.map(w => ({ ...w, w: w.w.toUpperCase() })), 700, 78, F, 3, 40);
    const lh = L.size * 1.35;
    const cw = 860, ch = Math.max(320, L.lines.length * lh + 200);
    const cx = 540, cy = 1270;
    const ap = U.outCubic(U.inv(0, 0.45, S.lt));
    c.save(); c.globalAlpha = ap * out; c.translate(cx, cy + (1 - ap) * 60);
    LR.shadow(c, 50, 0.6, 24);
    c.fillStyle = "#1f2c22"; U.rr(c, -cw / 2, -ch / 2, cw, ch, 10); c.fill(); LR.noShadow(c);
    // cloth texture + vignette
    c.save(); U.rr(c, -cw / 2, -ch / 2, cw, ch, 10); c.clip();
    c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.35; c.fillStyle = c.createPattern(LR.paperTile(), "repeat"); c.fillRect(-cw / 2, -ch / 2, cw, ch);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    const vg = c.createRadialGradient(-cw * 0.2, -ch * 0.3, 40, 0, 0, cw * 0.75);
    vg.addColorStop(0, "rgba(255,200,130,0.10)"); vg.addColorStop(1, "rgba(0,0,0,0.45)");
    c.fillStyle = vg; c.fillRect(-cw / 2, -ch / 2, cw, ch);
    c.restore();
    // foil gradient (moves with a slow sheen)
    const sheenX = -cw + ((S.lt * 0.55) % 1.6) * cw * 1.4;
    const foil = (y0, y1) => {
      const g = c.createLinearGradient(sheenX - 300, y0, sheenX + 300, y1);
      g.addColorStop(0, "#d9b264"); g.addColorStop(0.38, "#e8c77c"); g.addColorStop(0.5, "#fff4cf"); g.addColorStop(0.62, "#e6c072"); g.addColorStop(1, "#c99d4f");
      return g;
    };
    // gilt borders
    const bk = U.outCubic(U.inv(0.05, 0.6, S.lt));
    c.strokeStyle = foil(-ch / 2, ch / 2); c.globalAlpha = ap * out * bk;
    c.lineWidth = 3; c.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
    c.lineWidth = 1.2; c.strokeRect(-cw / 2 + 36, -ch / 2 + 36, cw - 72, ch - 72);
    // corner fleurons
    c.fillStyle = foil(-ch / 2, ch / 2);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.save(); c.translate(sx * (cw / 2 - 31), sy * (ch / 2 - 31)); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); });
    c.globalAlpha = ap * out;
    const y0 = -((L.lines.length - 1) * lh) / 2 + L.size * 0.36;
    c.textBaseline = "alphabetic"; c.letterSpacing = "4px";
    L.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.25, S.lt); if (k <= 0) return;
        const e = U.outCubic(k);
        c.save(); c.font = F(L.size, w); c.globalAlpha = out * e;
        // stamped shadow + highlight
        c.fillStyle = "rgba(0,0,0,0.55)"; c.fillText(w.w, x0 + w.x, y + 2.5);
        c.fillStyle = foil(y - L.size, y);
        c.fillText(w.w, x0 + w.x, y);
        // land flash
        const fl = U.pulse(S.lt, w.t0 - 0.02, 0.35);
        if (fl > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5 * fl * out; c.fillStyle = "#fff4d0"; c.fillText(w.w, x0 + w.x, y); }
        c.restore();
      });
    });
    c.restore(); c.letterSpacing = "0px";
  },
});
