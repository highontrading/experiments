// Contact Sheet: the shot becomes a photographer's contact sheet; the line is scrawled across it in red grease pencil.
VFX.style({
  id: "plr-contact-sheet", name: "Contact Sheet", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Permanent Marker", "Courier Prime"],
  desc: "A black-and-white contact sheet of film strips from the room, with edge printing and frame numbers; the line is scrawled across it in waxy red grease pencil while picks get circled and rejects crossed out.",
  use: "Photography, picking the best take, editing decisions and 'which one?' moments.",
  needs: [],
  assets: PLR.A("paper.jpg", "tooth.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const SX = 40, SY = 250, SW = 1000, SH = 1320;
    const L = P.memo("cts" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 6, fill: true, maxW: SW - 120, maxH: SH - 260, maxSize: 170, lh: 1.08, gap: 0.22,
      txt: w => w.w.toUpperCase(), font: (s) => U.font(s, "Permanent Marker", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    const g = U.layer("plr-cts").c;
    g.translate(540, SY + SH / 2); g.rotate(-0.015); g.translate(-540, -(SY + SH / 2));
    P.shadow(g, 30, 0.5, 12, 3); g.fillStyle = "#f2efe8"; g.fillRect(SX, SY, SW, SH); P.noShadow(g);
    const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.5; g.fillStyle = P.pat(g, pt, 1); g.fillRect(SX, SY, SW, SH); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    // film strips: 6 rows x 4 frames, each a crop of the room
    const rows = 6, fw = 210, fh = 150, stripH = fh + 46, gapY = (SH - 80 - rows * stripH) / (rows - 1);
    const F = U.layer("plr-cts-f"); F.c.filter = "grayscale(1) contrast(1.25) brightness(1.05)"; F.c.drawImage(S.footage, 0, 0); F.c.filter = "none";
    for (let r = 0; r < rows; r++) {
      const y = SY + 40 + r * (stripH + gapY), x = SX + 40 + (r % 2) * 8;
      g.fillStyle = "#151313"; g.fillRect(x, y, SW - 80, stripH);
      g.fillStyle = "#f2efe8"; for (let h = x + 10; h < x + SW - 90; h += 24) { g.fillRect(h, y + 6, 12, 8); g.fillRect(h, y + stripH - 14, 12, 8); }
      for (let q = 0; q < 4; q++) {
        const fx = x + 16 + q * (fw + 24), fy = y + 23, id = r * 4 + q;
        const cx = 120 + U.hash(id * 3.7) * 760, cy = 300 + U.hash(id * 1.9) * 1100, z = 1.2 + U.hash(id) * 1.6;
        g.drawImage(F.cv, cx - fw * z / 2, cy - fh * z / 2, fw * z, fh * z, fx, fy, fw, fh);
        g.fillStyle = "#d8b25a"; g.font = U.font(13, "Courier Prime", 700); g.fillText(String(id + 1) + (q % 2 ? "A" : ""), fx + 6, y + stripH - 2);
      }
      g.fillStyle = "#d8b25a"; g.font = U.font(13, "Courier Prime", 700); g.fillText("KODAK 400TX   " + (r + 7), x + 40, y + 19);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // grease pencil layer
    const D = U.layer("plr-cts-d").c;
    D.translate(540, SY + SH / 2); D.rotate(-0.04); D.translate(-540, -(SY + SH / 2));
    const top = SY + 140 + (SH - 260 - L.height) / 2;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y;
        D.save(); D.beginPath(); D.rect(x - 10, y - ln.s * 1.2, (it.width + 20) * U.outCubic(p), ln.s * 1.7); D.clip();
        D.font = it.f; D.lineJoin = "round"; D.strokeStyle = "rgba(20,10,10,0.55)"; D.lineWidth = ln.s * 0.09; D.strokeText(it.t, x, y);
        D.fillStyle = w.emph ? "#ffd23c" : "#e2231a"; D.fillText(it.t, x, y); D.restore();
      });
    });
    D.setTransform(1, 0, 0, 1, 0, 0);
    // picks: circle a frame and cross another as the line goes
    const mid = S.words[Math.floor(S.words.length / 2)], cp = U.inv(mid.t0, mid.t0 + 0.6, S.lt);
    if (cp > 0) {
      P.strokes(D, [P.shLoop(SX + 40 + 16 + 3 * 234 + 105, SY + 40 + 23 + 75, 130, 100, 4)], cp, { col: "#e2231a", w: 9 });
      const xx = SX + 56 + 105, yy = SY + 40 + 5 * ((SH - 80 - 6 * 196) / 5 + 196) + 23 + 75;
      P.strokes(D, [[[xx - 80, yy - 55], [xx + 80, yy + 55]], [[xx + 80, yy - 55], [xx - 80, yy + 55]]], U.inv(0.3, 1, cp), { col: "#e2231a", w: 9 });
    }
    const tt = P.img(S, "tooth.png"); if (tt) P.erode(D, tt, 0.45, 0.7);
    g.drawImage(D.canvas, 0, 0);
    c.save(); c.globalAlpha = out * a; c.translate(0, (1 - a) * 50); c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.08);
  },
});
