// Walnut inlay: heavy grotesk letters cut from walnut veneer, routed in left to right with a bevel and soft wall shadow.
VFX.style({
  id: "cs-walnut-inlay", name: "Walnut Inlay", bg: "chair-studio", family: "material",
  fonts: ["DM Sans", "IBM Plex Mono"],
  desc: "Chunky letters made of figured walnut veneer, matching the chair, are routed in left to right with a fine bevel and a soft shadow on the wall.",
  use: "Craft, furniture, interior and slow-living content that should feel tactile and warm.",
  needs: [],
  render(c, S) {
    const pg = CS.page(S, 3, 15); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const x0 = 80, top = 430;
    const oy = 380, RH = 820;
    // grain texture (procedural, deterministic; built once and cached because it never changes)
    if (!CS._grain) {
      const cv = document.createElement("canvas"); cv.width = 1080; cv.height = RH; const gc = cv.getContext("2d");
      gc.fillStyle = "#93603f"; gc.fillRect(0, 0, 1080, RH);
      // broad tone bands (heartwood figure)
      for (let i = 0; i < 14; i++) { const y = U.rnd(i + 70, 0, RH), h = U.rnd(i + 80, 20, 90); gc.fillStyle = U.rnd(i + 90) > 0.5 ? "rgba(70,38,20,0.22)" : "rgba(196,140,94,0.20)"; gc.beginPath(); gc.moveTo(0, y);
        for (let x = 0; x <= 1080; x += 40) gc.lineTo(x, y + Math.sin(x * 0.004 + i) * 30); for (let x = 1080; x >= 0; x -= 40) gc.lineTo(x, y + h + Math.sin(x * 0.004 + i + 0.6) * 30); gc.fill(); }
      let y = 0;
      for (let i = 0; y < RH + 40; i++) {
        y += U.rnd(i, 3, 11); const amp = U.rnd(i + 3, 10, 34), f = U.rnd(i + 9, 0.002, 0.006);
        const tone = U.rnd(i + 21); gc.strokeStyle = tone > 0.55 ? `rgba(48,24,12,${0.25 + tone * 0.35})` : `rgba(206,152,104,${0.12 + tone * 0.3})`;
        gc.lineWidth = U.rnd(i + 5, 0.8, 2.6); gc.beginPath();
        for (let x = 0; x <= 1080; x += 24) { const yy = y + Math.sin(x * f + i * 0.3) * amp + U.noise1(x * 0.012 + i) * 5; x ? gc.lineTo(x, yy) : gc.moveTo(x, yy); }
        gc.stroke();
      }
      CS._grain = cv;
    }
    // letters layer
    const L = U.layer("cs-inlay", 1080, RH);
    const lc = L.c; lc.textBaseline = "alphabetic";
    let y = top; const rows = [];
    pg.words.forEach(w => {
      const txt = w.w.toLowerCase();
      const avail = Math.min(900, edge(y, y + 150) - 46 - x0);
      lc.letterSpacing = "-3px";
      const size = CS.fitSize(lc, txt, avail, 168, q => U.font(q, "DM Sans", 800), 60);
      y += size * 0.78; rows.push({ w, txt, size, y }); y += size * 0.2;
    });
    rows.forEach(r => {
      const k = U.inv(r.w.t0 - 0.08, r.w.t0 + 0.35, S.lt); if (k <= 0) return;
      lc.font = U.font(r.size, "DM Sans", 800); lc.letterSpacing = "-3px";
      const tw = lc.measureText(r.txt).width;
      lc.save(); lc.beginPath(); lc.rect(x0 - 10, r.y - oy - r.size, (tw + 20) * U.outCubic(k), r.size * 1.3); lc.clip();
      lc.fillStyle = "#000"; lc.fillText(r.txt, x0, r.y - oy); lc.restore();
    });
    lc.letterSpacing = "0px";
    // shadow on the wall
    c.save(); c.globalAlpha = 0.35 * ex; c.filter = "blur(8px)"; c.translate(6, 12);
    c.drawImage(L.cv, 0, oy); c.restore();
    // grain inside letters
    const T = U.layer("cs-inlay2", 1080, RH); T.c.drawImage(L.cv, 0, 0); T.c.globalCompositeOperation = "source-in"; T.c.drawImage(CS._grain, 0, 0);
    // bevel: light rim top-left, dark rim bottom-right
    T.c.globalCompositeOperation = "source-over";
    CS.rim(T, L.cv, 3, 3, "#f3d2ae", 0.75, 1);
    CS.rim(T, L.cv, -3, -3, "#2a160a", 0.7, 1);
    c.save(); c.globalAlpha = ex; c.drawImage(T.cv, 0, oy); c.restore();
    const a = U.smooth(pg.t0, pg.t0 + 0.4, S.lt) * ex;
    if (rows.length) CS.meta(c, "BLACK WALNUT  /  OILED", x0, rows[rows.length - 1].y + 50, { size: 15, a: 0.6 * a, sp: 2.5, col: CS.walnutDk });
  },
});
