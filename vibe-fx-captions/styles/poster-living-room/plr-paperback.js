// Paperback: the frame becomes a vintage tri-band paperback cover, the line set as the book title and him cut out on the cream band.
VFX.style({
  id: "plr-paperback", name: "Paperback Cover", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Young Serif", "Tenor Sans", "Courier Prime"],
  desc: "The shot turns into a worn vintage paperback cover: a tomato top band where the line is set as the book title in a warm serif, him cut out and standing on the cream middle band, with a spine crease, shelf wear and a tiny price.",
  use: "Book talk, life lessons, 'chapter one' moments and quotable lines that deserve a cover.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const BX = 50, BY = 250, BW = 980, BH = 1400, TB = 470;
    const L = P.memo("pb" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: BW - 170, maxH: TB - 150, size: 140, min: 40, lh: 1.04, gap: 0.26, txt: w => w.w,
      font: (s, w) => w.emph ? U.font(s, "Young Serif", 400, "italic") : U.font(s, "Young Serif", 400),
    }));
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    const g = U.layer("plr-pb").c;
    g.translate(540, BY + BH / 2); g.rotate(0.012); g.translate(-540, -(BY + BH / 2));
    // cover board
    P.shadow(g, 36, 0.55, 16, 4); g.fillStyle = "#efe4cc"; g.fillRect(BX, BY, BW, BH); P.noShadow(g);
    g.save(); g.beginPath(); g.rect(BX, BY, BW, BH); g.clip();
    const pt = P.img(S, "paper.jpg"); if (pt) { g.globalCompositeOperation = "multiply"; g.fillStyle = P.pat(g, pt, 1); g.fillRect(BX, BY, BW, BH); g.globalCompositeOperation = "source-over"; }
    // the room fades out to a flat cream band, him cut out on it
    g.drawImage(S.personCanvas, 0, 0);
    const shadeY = BY + BH - 190;
    // bands
    g.fillStyle = "#df5a2c"; g.fillRect(BX, BY, BW, TB); g.fillRect(BX, shadeY, BW, 190);
    g.fillStyle = "#f4ead4"; g.fillRect(BX, BY + TB, BW, 6); g.fillRect(BX, shadeY - 6, BW, 6);
    if (pt) { g.globalCompositeOperation = "multiply"; g.fillStyle = P.pat(g, pt, 1, 50, 50); g.fillRect(BX, BY, BW, TB); g.fillRect(BX, shadeY, BW, 190); g.globalCompositeOperation = "source-over"; }
    // his head breaks over the top band
    g.save(); g.beginPath(); g.rect(BX, BY, BW, TB + 6); g.clip(); g.drawImage(S.personCanvas, 0, 0); g.restore();
    // title
    const top = BY + 60 + (TB - 150 - L.height) / 2;
    g.fillStyle = "#fbf1dc"; g.font = U.font(20, "Tenor Sans", 400); g.letterSpacing = "8px"; g.textAlign = "center";
    g.fillText("A LIVING ROOM PAPERBACK", 540, BY + TB - 26); g.letterSpacing = "0px"; g.textAlign = "left";
    let k = 0;
    L.lines.forEach(ln => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const p = P.show(w, S.lt, 0.24); if (p <= 0) return;
        g.save(); g.globalAlpha = U.clamp(p * 1.5); g.font = it.f; g.fillStyle = w.emph ? "#2a1a12" : "#fbf1dc";
        g.fillText(it.t, lx + it.x, top + ln.y + L.s * 0.85 + (1 - U.outCubic(p)) * 14); g.restore();
      });
    });
    // bottom band: logo + price
    g.fillStyle = "#fbf1dc"; g.beginPath(); g.ellipse(540, shadeY + 95, 46, 58, 0, 0, 7); g.fill();
    g.fillStyle = "#df5a2c"; g.font = U.font(34, "Young Serif", 400); g.textAlign = "center"; g.fillText("lr", 540, shadeY + 106);
    g.fillStyle = "#fbf1dc"; g.font = U.font(22, "Courier Prime", 700); g.fillText("3'6", BX + BW - 90, shadeY + 104); g.textAlign = "left";
    // wear: spine crease, crumple, corner rub
    const cr = P.img(S, "crumple.jpg"); if (cr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.3; g.fillStyle = P.pat(g, cr, 1.4); g.fillRect(BX, BY, BW, BH); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    for (let i = 0; i < 3; i++) { const x = BX + 40 + i * 9; const sg = g.createLinearGradient(x - 4, 0, x + 4, 0); sg.addColorStop(0, "rgba(0,0,0,0)"); sg.addColorStop(0.5, "rgba(255,245,225,0.35)"); sg.addColorStop(1, "rgba(40,20,10,0.15)"); g.fillStyle = sg; g.fillRect(x - 4, BY, 8, BH); }
    g.strokeStyle = "rgba(255,245,225,0.5)"; g.lineWidth = 4; g.strokeRect(BX + 2, BY + 2, BW - 4, BH - 4);
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    c.save(); c.globalAlpha = out * a; c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.1);
  },
});
