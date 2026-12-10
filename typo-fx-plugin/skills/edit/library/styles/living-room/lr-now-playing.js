// Now Playing: a vinyl "now playing" card; the record spins out of its sleeve and the spoken words become the track title.
VFX.style({
  id: "lr-now-playing", name: "Now Playing", bg: "living-room", family: "format",
  fonts: ["DM Serif Display", "DM Sans"],
  desc: "A frosted now-playing card with a spinning vinyl record sliding out of its sleeve; the spoken phrase types in as the track title and the needle bar moves along.",
  use: "Music, mood and 'soundtrack of my life' content, or anything you want to feel like a favourite record.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const pages = LR.pages(S.words, { max: 5, chars: 22 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const ap = U.outCubic(U.inv(0, 0.45, S.lt));
    const X = 80, Y = 1110, W = 920, H = 340;
    c.save(); c.globalAlpha = out * ap; c.translate(0, (1 - ap) * 80);
    // frosted card: blurred footage behind
    c.save(); U.rr(c, X, Y, W, H, 34); c.clip();
    c.filter = "blur(26px)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
    c.fillStyle = "rgba(24,16,10,0.62)"; c.fillRect(X, Y, W, H);
    c.restore();
    c.strokeStyle = "rgba(255,240,220,0.16)"; c.lineWidth = 2; U.rr(c, X, Y, W, H, 34); c.stroke();
    // sleeve art = the room, warm graded
    const sx = X + 34, sy = Y + 50, ss = 240;
    const rx = sx + ss * 0.5 + ss * 0.36 * U.outCubic(U.inv(0.1, 0.7, S.lt)), ry = sy + ss / 2;
    // record
    c.save(); c.translate(rx, ry); c.rotate(S.t * 3.4);
    c.fillStyle = "#0d0b0a"; c.beginPath(); c.arc(0, 0, ss * 0.48, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,230,200,0.35)"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, ss * 0.48, 0, 7); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.09)"; c.lineWidth = 1;
    for (let r = ss * 0.2; r < ss * 0.47; r += 4) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    c.fillStyle = "rgba(255,240,220,0.16)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, ss * 0.47, -0.6, -0.15); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, ss * 0.47, 2.55, 3.0); c.fill();
    c.fillStyle = LR.C.amber; c.beginPath(); c.arc(0, 0, ss * 0.16, 0, 7); c.fill();
    c.fillStyle = "#1a120b"; c.font = U.font(14, "DM Sans", 700); c.textAlign = "center"; c.fillText("SIDE A", 0, -12);
    c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill();
    c.restore();
    c.save(); LR.shadow(c, 24, 0.6, 6);
    c.drawImage(S.footage, 180, 300, 720, 720, sx, sy, ss, ss);
    c.restore();
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,150,60,0.6)"; c.fillRect(sx, sy, ss, ss); c.restore();
    c.fillStyle = "rgba(255,244,227,0.92)"; c.font = U.font(22, "DM Serif Display", 400, "italic"); c.textAlign = "left";
    c.fillText("Living Room Sessions", sx + 16, sy + ss - 18);
    // text side
    const tx = sx + ss + 120, tw = X + W - 40 - tx;
    c.fillStyle = U.rgba(LR.C.amber, 0.95); c.font = U.font(20, "DM Sans", 700);
    U.spaced(c, "NOW PLAYING", tx, Y + 66, 4);
    // eq bars
    for (let i = 0; i < 4; i++) { const h = 8 + 16 * Math.abs(U.noise1(S.t * 6 + i * 3.1)); c.fillRect(tx + 196 + i * 9, Y + 66 - h, 5, h); }
    const F = s => U.font(s, "DM Serif Display", 400);
    const L = LR.layout(c, pg.words, tw, 66, F, 2, 34);
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const k = U.inv(w.t0 - 0.05, w.t0 + 0.16, S.lt); if (k <= 0) return;
      c.globalAlpha = out * ap * k; c.font = F(L.size); c.fillStyle = w.emph ? "#ffc97e" : "#fff4e3";
      c.fillText(w.w, tx + w.x, Y + 140 + li * L.size * 1.05);
    }));
    c.globalAlpha = out * ap;
    c.fillStyle = "rgba(255,244,227,0.6)"; c.font = U.font(24, "DM Sans", 500);
    c.fillText("The Sofa Tapes", tx, Y + 140 + (L.lines.length - 1) * L.size * 1.05 + 46);
    // progress + controls
    const py = Y + H - 76;
    c.fillStyle = "rgba(255,244,227,0.2)"; U.rr(c, tx, py, tw, 6, 3); c.fill();
    c.fillStyle = LR.C.cream; U.rr(c, tx, py, tw * (0.12 + 0.8 * S.p), 6, 3); c.fill();
    c.beginPath(); c.arc(tx + tw * (0.12 + 0.8 * S.p), py + 3, 10, 0, 7); c.fill();
    const cyc = Y + H - 30, cxm = tx + tw / 2;
    c.fillStyle = LR.C.cream;
    // prev, pause, next
    c.beginPath(); c.moveTo(cxm - 70, cyc - 12); c.lineTo(cxm - 88, cyc); c.lineTo(cxm - 70, cyc + 12); c.fill(); c.fillRect(cxm - 92, cyc - 12, 4, 24);
    c.fillRect(cxm - 9, cyc - 14, 6, 28); c.fillRect(cxm + 4, cyc - 14, 6, 28);
    c.beginPath(); c.moveTo(cxm + 70, cyc - 12); c.lineTo(cxm + 88, cyc); c.lineTo(cxm + 70, cyc + 12); c.fill(); c.fillRect(cxm + 88, cyc - 12, 4, 24);
    c.restore();
  },
});
