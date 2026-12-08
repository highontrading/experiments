// Gallery Wall: spoken words are hung in the actual picture frames on the wall behind him, developing like prints.
VFX.style({
  id: "lr-gallery-wall", name: "Gallery Wall", bg: "living-room", family: "layout",
  fonts: ["Gloock", "Instrument Serif"],
  desc: "Each spoken word develops like a print inside one of the real picture frames on the gallery wall, while the full line runs as a quiet caption below.",
  use: "Interior, art and lifestyle content, or any time you want the room itself to carry the words.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const order = ["E", "F", "H", "I", "B", "D", "A", "G"];
    const fr = order.map(k => ({ k, ...LR.SCENE.frames[k] })).map(f => ({ ...f, M: LR.box(S, f.mat), O: LR.box(S, f.outer) }))
      .filter(f => f.O.y0 >= 300 && f.O.x0 > 10 && f.O.x1 < 1070 && f.O.y1 < 1480 && !(f.O.x0 < 470 && f.O.y0 < 310));
    const frames = fr.length >= 2 ? fr : order.slice(0, 3).map(k => ({ k, ...LR.SCENE.frames[k] })).map(f => ({ ...f, M: LR.box(S, f.mat), O: LR.box(S, f.outer) }));
    const N = frames.length;
    // word i goes into frame i % N; a frame shows the latest word assigned to it
    S.words.forEach((w, i) => {
      if (S.lt < w.t0 - 0.08) return;
      const later = S.words.find((v, j) => j > i && j % N === i % N && S.lt >= v.t0 - 0.08);
      if (later) return;
      const f = frames[i % N], M = f.M;
      const dev = U.inv(w.t0 - 0.08, w.t0 + 0.5, S.lt);
      c.save(); c.globalAlpha = out;
      // blank the print: warm mat card
      c.fillStyle = "#efe6d6"; c.fillRect(M.x0, M.y0, M.w, M.h);
      const sh = c.createLinearGradient(M.x0, M.y0, M.x0, M.y1);
      sh.addColorStop(0, "rgba(255,190,120,0.18)"); sh.addColorStop(1, "rgba(60,30,10,0.18)");
      c.fillStyle = sh; c.fillRect(M.x0, M.y0, M.w, M.h);
      // inner bevel
      c.strokeStyle = "rgba(80,50,25,0.35)"; c.lineWidth = 2; c.strokeRect(M.x0 + M.w * 0.1, M.y0 + M.h * 0.1, M.w * 0.8, M.h * 0.8);
      // the word "prints" in: from pale to ink
      const label = LR.bare(w.w);
      const maxW = M.w * 0.74; let s = Math.min(M.h * 0.34, 120);
      c.font = U.font(s, "Gloock", 400);
      while (s > 12 && c.measureText(label).width > maxW) { s -= 1; c.font = U.font(s, "Gloock", 400); }
      c.textAlign = "center"; c.textBaseline = "middle";
      const ink = U.outCubic(dev);
      c.fillStyle = w.emph ? `rgba(150,60,20,${ink})` : `rgba(28,20,14,${ink})`;
      c.filter = dev < 1 ? `blur(${((1 - ink) * 4).toFixed(1)}px)` : "none";
      c.fillText(label, M.cx, M.cy + s * 0.04);
      c.filter = "none";
      // glass glare
      const gl = c.createLinearGradient(M.x0, M.y0, M.x1, M.y1);
      gl.addColorStop(0, "rgba(255,255,255,0.10)"); gl.addColorStop(0.4, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,240,220,0.06)");
      c.fillStyle = gl; c.fillRect(M.x0, M.y0, M.w, M.h);
      // flash of lamp light as it lands
      const fl = U.pulse(S.lt, w.t0 - 0.08, 0.4);
      if (fl > 0) LR.glow(c, M.cx, M.cy, M.w * 1.2, "255,200,130", 0.35 * fl, "screen");
      c.restore();
    });
    // running caption below
    const pages = LR.pages(S.words, { max: 7, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const F = (s, w) => U.font(s, "Instrument Serif", 400, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 900, 86, F, 2, 44);
    const lh = L.size * 1.1, y0 = 1410 - (L.lines.length - 1) * lh;
    c.save(); c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    LR.glow(c, 540, y0 - L.size * 0.2 + (L.lines.length - 1) * lh / 2, 560, "14,9,5", 0.5, "source-over"); c.restore();
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = F(L.size, w); LR.shadow(c, 14, 0.6, 2);
      c.fillStyle = w.emph ? "#ffc77d" : LR.C.cream; c.fillText(w.w, 540 - ln.width / 2 + w.x, y0 + li * lh); c.restore();
    }));
  },
});
