// Tracing Paper: a frosted sheet of vellum covers the shot and each word is cut out of it, showing the sharp warm room through the letters.
VFX.style({
  id: "plr-tracing-paper", name: "Tracing Paper", bg: "living-room", collection: "poster", family: "inverse",
  fonts: ["Gloock", "Courier Prime"],
  desc: "A frosted sheet of tracing paper is taped over the whole shot so the room goes milky and soft; every spoken word is cut out of the sheet, so the sharp, warm room shows through the letters, with blue pencil guide lines around them.",
  use: "Clarity, focus, 'cut through the noise' and design-process lines.",
  needs: [],
  assets: PLR.A("paper.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("tp" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 4, fill: true, maxW: 920, maxH: 1080, maxSize: 260, lh: 1.02, gap: 0.2,
      txt: w => P.bare(w.w).toLowerCase(), font: (s) => U.font(s, "Gloock", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.35, S.lt)) * out;
    // vellum sheet: blurred, lifted copy of the room
    const V = U.layer("plr-tp"); const g = V.c;
    g.filter = "blur(22px) saturate(0.5) brightness(1.2)"; g.drawImage(S.footage, 0, 0); g.filter = "none";
    g.fillStyle = "rgba(242,238,230,0.7)"; g.fillRect(0, 0, 1080, 1920);
    const pt = P.img(S, "paper.jpg"), cr = P.img(S, "crumple.jpg");
    if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35; g.fillStyle = P.pat(g, pt, 1.5); g.fillRect(0, 0, 1080, 1920); }
    if (cr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.3; g.fillStyle = P.pat(g, cr, 1.8); g.fillRect(0, 0, 1080, 1920); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    const top = 330 + (1080 - L.height) * 0.4;
    // pencil guides (drawn on the sheet)
    g.strokeStyle = "rgba(60,110,200,0.45)"; g.lineWidth = 1.5;
    L.lines.forEach(ln => {
      const y = top + ln.y, lp = U.inv(ln.items[0].w.t0 - 0.3, ln.items[0].w.t0, S.lt);
      if (lp <= 0) return;
      g.beginPath(); g.moveTo(40, y); g.lineTo(40 + 1000 * lp, y); g.stroke();
      g.setLineDash([8, 8]); g.beginPath(); g.moveTo(40, y - ln.s * 0.52); g.lineTo(40 + 1000 * lp, y - ln.s * 0.52); g.stroke(); g.setLineDash([]);
    });
    g.fillStyle = "rgba(60,110,200,0.6)"; g.font = U.font(18, "Courier Prime", 700); g.fillText("x-height", 44, top + L.lines[0].y - L.lines[0].s * 0.52 - 8);
    // registration marks
    [[80, 1460], [1000, 1460]].forEach(([x, y]) => { g.strokeStyle = "rgba(30,30,30,0.6)"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.moveTo(x, y - 24); g.lineTo(x, y + 24); g.stroke(); });
    // cut the words out of the sheet
    let k = 0; const cuts = [];
    L.lines.forEach(ln => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const p = P.show(w, S.lt, 0.2); if (p <= 0) return;
        cuts.push([it, lx + it.x, top + ln.y, p]);
      });
    });
    g.save(); g.globalCompositeOperation = "destination-out";
    cuts.forEach(([it, x, y, p]) => { g.font = it.f; g.globalAlpha = U.clamp(p * 1.4); g.fillText(it.t, x, y); });
    g.restore();
    // cut edge: thin white paper edge + shadow cast onto the room through the cut
    c.save(); c.globalAlpha = a;
    P.shadow(c, 10, 0.75, 5, 3); c.drawImage(V.cv, 0, 0); P.noShadow(c);
    c.restore();
    c.save(); c.globalAlpha = a * 0.8; c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.5;
    cuts.forEach(([it, x, y, p]) => { if (p < 1) return; c.font = it.f; c.strokeText(it.t, x, y); });
    c.restore();
    // tape corners
    c.save(); c.globalAlpha = a; P.tape(c, 70, 250, 150, 44, -0.7, { seed: 3 }); P.tape(c, 1010, 250, 150, 44, 0.7, { seed: 5 }); c.restore();
    P.grain(c, S, 0.07);
  },
});
