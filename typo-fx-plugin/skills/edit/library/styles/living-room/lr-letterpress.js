// Letterpress: a thick cotton card; every word is pressed into the paper with ink, a lit lower lip and a shadowed upper rim.
VFX.style({
  id: "lr-letterpress", name: "Letterpress", bg: "living-room", family: "material",
  fonts: ["DM Serif Display", "DM Sans"],
  desc: "A thick cotton-paper card where each word is stamped into the stock: it presses in with a bump, leaving inked letters with a debossed lip.",
  use: "Wedding, craft, stationery and slow-living content, or any line that should feel handmade and tactile.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 7, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "DM Serif Display", 400, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 720, 96, F, 2, 48);
    const lh = L.size * 1.12;
    const cw = 860, ch = Math.max(300, L.lines.length * lh + 190);
    const cx = 540, cy = 1270;
    const ap = U.outCubic(U.inv(0, 0.4, S.lt));
    // the latest stamp shakes the card a hair
    let bump = 0; S.words.forEach(w => { bump = Math.max(bump, U.pulse(S.lt, w.t0 - 0.02, 0.12)); });
    c.save(); c.globalAlpha = ap * out;
    c.translate(cx, cy + (1 - ap) * 80 + bump * 2); c.rotate(0.006);
    LR.shadow(c, 50, 0.55, 22);
    c.fillStyle = "#f4ecdd"; U.rr(c, -cw / 2, -ch / 2, cw, ch, 6); c.fill();
    LR.noShadow(c);
    LR.paper(c, -cw / 2, -ch / 2, cw, ch, "#f5eddf", 0.3, 6);
    // card edge thickness
    c.fillStyle = "rgba(160,130,90,0.35)"; c.fillRect(-cw / 2 + 6, ch / 2 - 3, cw - 12, 3);
    // blind-debossed border
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.strokeRect(-cw / 2 + 31, -ch / 2 + 31, cw - 62, ch - 62);
    c.strokeStyle = "rgba(120,95,60,0.35)"; c.strokeRect(-cw / 2 + 30, -ch / 2 + 30, cw - 62, ch - 62);
    // small mark
    c.fillStyle = "rgba(122,46,31,0.75)"; c.font = U.font(18, "DM Sans", 700);
    U.spaced(c, "•  PRESSED BY HAND  •", 0, -ch / 2 + 70, 5, "center");
    const y0 = -((L.lines.length - 1) * lh) / 2 + L.size * 0.36 + 18;
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.04, w.t0 + 0.14, S.lt); if (k <= 0) return;
        const press = U.outCubic(k); const x = x0 + w.x;
        c.save(); c.font = F(L.size, w);
        // pressing: shadow appears first, then ink
        const sc = 1 + (1 - press) * 0.08; c.translate(x + w.width / 2, y); c.scale(sc, sc); c.translate(-w.width / 2, 0);
        c.globalAlpha = out * press;
        c.fillStyle = "rgba(255,255,255,0.95)"; c.fillText(w.w, 0, 2.2);           // lit lower lip
        c.fillStyle = "rgba(90,65,35,0.55)"; c.fillText(w.w, 0, -1.6);            // shadowed upper rim
        c.fillStyle = w.emph ? "#8a2f1c" : "#2f3a2b"; c.fillText(w.w, 0, 0);     // ink
        // ink texture: lighter speckle via paper pattern multiply
        c.restore();
      });
    });
    c.restore();
  },
});
