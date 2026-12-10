// Blueprint: the studio turns into a cyanotype technical drawing; the chair is traced in white and the line sits in a title block.
VFX.style({
  id: "cs-blueprint", name: "Blueprint", bg: "chair-studio", family: "format",
  fonts: ["Space Mono", "IBM Plex Mono"],
  desc: "A cobalt cyanotype wash sweeps down the frame, a drafting grid appears, the chair is traced in white line with a seat-height dimension, and the words fill a technical title block.",
  use: "Behind-the-scenes, process, engineering or 'how it's made' explanations.",
  needs: [],
  render(c, S) {
    const pages = CS.pages(S, 3, 15), pg = U.pageAt(pages, S.lt); if (!pg) return;
    const ex = CS.exit(S), edge = CS.edge(S);
    const wipe = U.inOut(U.inv(0, 0.5, S.lt));
    const H = S.H * wipe;
    c.save(); c.beginPath(); c.rect(0, 0, S.W, H); c.clip();
    // cyanotype wash
    c.globalAlpha = ex; c.globalCompositeOperation = "multiply"; c.fillStyle = "#2a55c9"; c.fillRect(0, 0, S.W, S.H);
    c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(14,40,120,0.18)"; c.fillRect(0, 0, S.W, S.H);
    // grid anchored to the scene
    c.strokeStyle = "#ffffff"; c.lineWidth = 1;
    const [ox, oy] = S.map(0, 0), step = 54 * S.zoom;
    for (let i = 0; i * step < S.W + step; i++) { const x = ox + i * step; c.globalAlpha = ex * (i % 5 ? 0.07 : 0.16); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S.H); c.stroke(); }
    for (let i = 0; i * step < S.H + step; i++) { const y = oy + i * step; c.globalAlpha = ex * (i % 5 ? 0.07 : 0.16); c.beginPath(); c.moveTo(0, y); c.lineTo(S.W, y); c.stroke(); }
    c.restore();
    // chair trace (draw-on)
    const d = U.inOut(U.inv(0.3, 1.3, S.lt));
    const P = (x, y) => S.map(x, y);
    const paths = [
      [[424, 1222], [776, 1200]], [[424, 1222], [424, 1256], [650, 1262], [790, 1250]],
      [[616, 1262], [629, 1578], [650, 1578], [661, 1262]], [[562, 1262], [560, 1472], [579, 1472], [594, 1262]],
      [[786, 1250], [821, 1507], [840, 1507], [814, 1250]], [[790, 1215], [786, 940], [800, 926], [822, 928], [818, 1250]],
    ];
    c.save(); c.globalAlpha = ex * 0.95; c.strokeStyle = "#ffffff"; c.lineWidth = 2.2; c.lineJoin = "round";
    c.setLineDash([1400 * d, 2000]);
    paths.forEach(pt => { c.beginPath(); pt.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); });
    c.setLineDash([]);
    // seat height dimension
    const da = U.smooth(0.9, 1.4, S.lt) * ex;
    const [dx, d0] = P(905, 1205), [, d1] = P(905, 1506);
    c.globalAlpha = da; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(dx, d0); c.lineTo(dx, d1); c.moveTo(P(790, 0)[0], d0); c.lineTo(dx + 16, d0); c.moveTo(P(850, 0)[0], d1); c.lineTo(dx + 16, d1); c.stroke();
    CS.tick(c, dx, d0, 9, 2, "#fff"); CS.tick(c, dx, d1, 9, 2, "#fff");
    c.save(); c.translate(dx - 12, (d0 + d1) / 2); c.rotate(-Math.PI / 2); c.fillStyle = "#fff"; c.font = U.font(20, "IBM Plex Mono", 500); c.textAlign = "center"; c.fillText("SEAT 450", 0, 0); c.restore();
    c.restore();
    // title block
    const x0 = 70, y0 = 400, bw = Math.min(600, edge(y0, y0 + 330) - 40 - x0), bh = 300;
    const ta = U.smooth(0.2, 0.6, S.lt) * ex;
    c.save(); c.globalAlpha = ta; c.strokeStyle = "#ffffff"; c.lineWidth = 2;
    c.strokeRect(x0, y0, bw, bh); c.lineWidth = 1;
    c.beginPath(); c.moveTo(x0, y0 + 56); c.lineTo(x0 + bw, y0 + 56); c.moveTo(x0 + bw * 0.55, y0); c.lineTo(x0 + bw * 0.55, y0 + 56);
    c.moveTo(x0, y0 + bh - 46); c.lineTo(x0 + bw, y0 + bh - 46); c.stroke();
    CS.meta(c, "PROJECT  CHAIR STUDIO", x0 + 16, y0 + 35, { size: 15, col: "#fff", a: 0.9, sp: 2 });
    CS.meta(c, "SHEET A-" + String(S.index + 1).padStart(2, "0"), x0 + bw * 0.55 + 16, y0 + 35, { size: 15, col: "#fff", a: 0.9, sp: 2 });
    CS.meta(c, "SCALE 1:10   DRAWN  CS", x0 + 16, y0 + bh - 16, { size: 14, col: "#fff", a: 0.75, sp: 2 });
    // caption in the block
    const size = 50, font = w => U.font(size, "Space Mono", 700);
    c.font = font({});
    const lines = U.lines(c, pg.words.map(w => ({ ...w, w: w.w.toUpperCase() })), bw - 40, size * 0.5, font);
    let sz = size; if (lines.length > 3) sz = 40;
    lines.slice(0, 3).forEach((ln, li) => ln.words.forEach(w => {
      const e = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.2, S.lt)); if (e <= 0) return;
      c.globalAlpha = ta * e; c.fillStyle = "#ffffff"; c.font = U.font(sz, "Space Mono", 700);
      c.fillText(w.w, x0 + 20 + w.x * sz / size, y0 + 56 + 62 + li * sz * 1.18);
    }));
    c.restore();
  },
});
