// Airmail Letter: an airmail envelope lands in front of him, stamped with his face and postmarked, the line hand-written as the address.
VFX.style({
  id: "plr-airmail", name: "Airmail Letter", bg: "living-room", collection: "poster", family: "format",
  fonts: ["Kalam", "Archivo", "Courier Prime"],
  desc: "A red-and-blue striped airmail envelope slides in over his lap, a perforated stamp of his face in the corner gets thumped with a wavy postmark, and the line is hand-written across it in ink as the address.",
  use: "Messages to your audience, open letters, 'dear future me' and heartfelt notes.",
  needs: [],
  assets: PLR.A("paper.jpg", "wear.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const EW = 940, EH = 600;
    const L = P.memo("am" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: EW - 200, maxH: EH - 230, size: 92, min: 36, lh: 1.12, gap: 0.26, txt: w => w.w,
      font: (s, w) => U.font(s, "Kalam", 700),
    }));
    const a = U.outCubic(U.inv(0, 0.45, S.lt));
    c.save(); c.globalAlpha = out; c.translate(540 - (1 - a) * 1200, 1290); c.rotate(-0.04 + (1 - a) * 0.2);
    const x0 = -EW / 2, y0 = -EH / 2;
    P.shadow(c, 40, 0.55, 20, 5); c.fillStyle = "#f4efe4"; c.fillRect(x0, y0, EW, EH); P.noShadow(c);
    c.save(); c.beginPath(); c.rect(x0, y0, EW, EH); c.clip();
    const pt = P.img(S, "paper.jpg"); if (pt) { c.globalCompositeOperation = "multiply"; c.fillStyle = P.pat(c, pt, 1); c.fillRect(x0, y0, EW, EH); c.globalCompositeOperation = "source-over"; }
    // chevron border
    const bw = 26;
    for (let k = -2; k < (EW + EH) * 2 / 46 + 2; k++) {
      c.fillStyle = k % 2 ? "#c8312a" : "#2b4f9c";
      const s0 = k * 46;
      c.save(); c.beginPath(); c.rect(x0, y0, EW, bw); c.rect(x0, y0 + EH - bw, EW, bw); c.rect(x0, y0, bw, EH); c.rect(x0 + EW - bw, y0, bw, EH); c.clip();
      c.translate(x0 + s0, y0); c.beginPath(); c.moveTo(0, 0); c.lineTo(23, 0); c.lineTo(23 - EH * 2, EH * 2); c.lineTo(-EH * 2, EH * 2); c.closePath(); c.fill(); c.restore();
    }
    // back flap shading lines
    c.strokeStyle = "rgba(80,60,40,0.10)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(0, 40); c.lineTo(x0 + EW, y0); c.stroke();
    c.restore();
    // PAR AVION label
    c.save(); c.translate(x0 + 70, y0 + 64); c.fillStyle = "#2b4f9c"; c.fillRect(0, -30, 250, 56);
    c.fillStyle = "#f4efe4"; c.font = U.font(26, "Archivo", 800); c.letterSpacing = "4px"; c.fillText("PAR AVION", 18, 8); c.font = U.font(14, "Archivo", 600); c.letterSpacing = "2px"; c.fillText("BY AIR MAIL", 22, 22); c.letterSpacing = "0px"; c.restore();
    // stamp with his face
    const sw = 150, sh = 180, sx = x0 + EW - 70 - sw, sy = y0 + 50;
    c.save(); P.shadow(c, 6, 0.35, 3);
    c.fillStyle = "#fbf8f0"; c.fillRect(sx, sy, sw, sh); P.noShadow(c); c.restore();
    c.save(); c.fillStyle = "#f4efe4"; for (let i = 0; i <= 8; i++) { [[sx + i * sw / 8, sy], [sx + i * sw / 8, sy + sh]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); } for (let i = 0; i <= 10; i++) { [[sx, sy + i * sh / 10], [sx + sw, sy + i * sh / 10]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); } c.restore();
    const hb = S.head, side = hb.h * 1.7;
    c.save(); c.beginPath(); c.rect(sx + 12, sy + 12, sw - 24, sh - 50); c.clip();
    c.filter = "saturate(0.6) sepia(0.4) contrast(1.1)";
    c.drawImage(S.footage, hb.cx - side * 0.45, hb.cy - side * 0.55, side * 0.9, side * 0.9 * (sh - 50) / (sw - 24), sx + 12, sy + 12, sw - 24, sh - 50);
    c.filter = "none"; c.restore();
    c.fillStyle = "#c8312a"; c.font = U.font(22, "Archivo", 800); c.fillText("12c", sx + 14, sy + sh - 14); c.font = U.font(12, "Archivo", 700); c.fillText("LIVING ROOM POST", sx + 50, sy + sh - 16);
    // postmark thump
    const pm = U.inv(0.35, 0.5, S.lt);
    if (pm > 0) {
      const W = U.layer("plr-am-pm", 360, 200).c;
      W.strokeStyle = "#2a2a3a"; W.lineWidth = 4; W.beginPath(); W.arc(100, 100, 66, 0, 7); W.stroke(); W.lineWidth = 2; W.beginPath(); W.arc(100, 100, 52, 0, 7); W.stroke();
      W.fillStyle = "#2a2a3a"; W.font = U.font(18, "Courier Prime", 700); W.textAlign = "center"; W.fillText("DEC 08", 100, 96); W.fillText("SOFA", 100, 120);
      W.lineWidth = 4; for (let r = 0; r < 4; r++) { W.beginPath(); for (let x = 175; x < 360; x += 4) { const y = 58 + r * 26 + Math.sin(x * 0.06) * 8; x === 175 ? W.moveTo(x, y) : W.lineTo(x, y); } W.stroke(); }
      const wr = P.img(S, "wear.png"); if (wr) P.erode(W, wr, 0.8, 0.8, 40, 20);
      c.save(); c.globalAlpha = 0.8 * U.clamp(pm * 2); c.translate(sx - 120, sy + 40); c.rotate(-0.12); const sc = 1.25 - 0.25 * U.outCubic(pm); c.scale(sc, sc);
      c.globalCompositeOperation = "multiply"; c.drawImage(W.canvas, -100, -60); c.restore();
    }
    // hand-written address
    const top = y0 + 190 + (EH - 230 - L.height) / 2;
    let k = 0;
    L.lines.forEach((ln, li) => {
      const lx = x0 + 120 + li * 26;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y + L.s * 0.85;
        c.save(); c.beginPath(); c.rect(x - 6, y - L.s * 1.2, (it.width + 12) * U.outCubic(p), L.s * 1.7); c.clip();
        c.font = it.f; c.fillStyle = w.emph ? "#c8312a" : "#1d2a58"; c.fillText(it.t, x, y); c.restore();
        if (w.emph) P.strokes(c, [P.shUnder(x, x + it.width, y + L.s * 0.18, k, 4)], U.inv(w.t0 + d, w.t0 + d + 0.35, S.lt), { col: "#c8312a", w: 4 });
      });
    });
    c.restore();
    P.grain(c, S, 0.07);
  },
});
