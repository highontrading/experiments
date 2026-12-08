// Sticker Bomb: each spoken word pops on as a glossy die-cut vinyl sticker, slapped on the wall behind him and on the sofa in front.
VFX.style({
  id: "plr-sticker-bomb", name: "Sticker Bomb", bg: "living-room", collection: "poster", family: "kinetic",
  fonts: ["Titan One", "Shrikhand", "Rubik Mono One", "Bungee"],
  desc: "Every word pops on as a chunky die-cut vinyl sticker with a fat white border, glossy sheen and a lifted corner, slapped across the wall behind his head and over the sofa in front of him.",
  use: "Hype, launches, merch, fun facts and energetic lists.",
  needs: ["cut"],
  assets: PLR.A("grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const FN = [["Titan One", 400, "normal"], ["Shrikhand", 400, "normal"], ["Rubik Mono One", 400, "normal"], ["Bungee", 400, "normal"]];
    const COL = ["#e8442b", "#2f7fe0", "#f2b62d", "#3aa55a", "#ef7fb0", "#1d1a1a", "#7a4fd8"];
    // slots in raw coords: [x, y, behind?]
    const SL = [[250, 400, 1], [790, 380, 1], [520, 560, 1], [190, 640, 1], [860, 640, 1], [290, 1180, 0], [800, 1230, 0],
      [330, 1440, 0], [760, 1470, 0], [540, 330, 1], [220, 900, 1], [860, 900, 1], [540, 1330, 0], [250, 1650, 0]];
    const ms = U.layer("plr-measure", 8, 8).c;
    const B = U.layer("plr-sk-b").c, F = U.layer("plr-sk-f").c;
    const [ox, oy] = S.map(0, 0), z = S.zoom;
    S.words.forEach((w, i) => {
      const slot = SL[i % SL.length];
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.28, S.lt); if (p <= 0) return;
      const fnt = FN[(i + S.seed) % FN.length], col = w.emph ? "#e8442b" : COL[(i * 3 + S.seed) % COL.length];
      const t = fnt[0] === "Shrikhand" ? P.bare(w.w) : P.bare(w.w).toUpperCase();
      let fs = w.emph ? 150 : 112; ms.font = U.font(fs, fnt[0], fnt[1]);
      while (ms.measureText(t).width > (w.emph ? 560 : 420) && fs > 40) { fs -= 4; ms.font = U.font(fs, fnt[0], fnt[1]); }
      const font = U.font(fs, fnt[0], fnt[1]);
      const m = ms.measureText(t), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent, pad = 34;
      const cv = P.cache("sk" + P.segKey(S) + i + font, m.width + pad * 2, asc + desc + pad * 2, q => {
        const W = q.canvas.width, H = q.canvas.height;
        q.font = font; q.textBaseline = "alphabetic"; q.lineJoin = "round";
        q.strokeStyle = "rgba(0,0,0,0.18)"; q.lineWidth = fs * 0.34 + 3; q.strokeText(t, pad, pad + asc);
        q.strokeStyle = "#fbfaf6"; q.lineWidth = fs * 0.34; q.strokeText(t, pad, pad + asc);
        q.fillStyle = col; q.fillText(t, pad, pad + asc);
        if (col !== "#1d1a1a") { q.strokeStyle = "rgba(0,0,0,0.25)"; q.lineWidth = 2; q.strokeText(t, pad, pad + asc); }
        // gloss
        q.globalCompositeOperation = "source-atop";
        const g2 = q.createLinearGradient(0, 0, W, H); g2.addColorStop(0, "rgba(255,255,255,0)"); g2.addColorStop(0.42, "rgba(255,255,255,0)"); g2.addColorStop(0.5, "rgba(255,255,255,0.45)"); g2.addColorStop(0.58, "rgba(255,255,255,0)"); g2.addColorStop(1, "rgba(0,0,0,0.08)");
        q.fillStyle = g2; q.fillRect(0, 0, W, H);
        const g3 = q.createLinearGradient(0, 0, 0, H); g3.addColorStop(0, "rgba(255,255,255,0.18)"); g3.addColorStop(1, "rgba(0,0,0,0.12)"); q.fillStyle = g3; q.fillRect(0, 0, W, H);
        // lifted corner: fold the top-right a bit lighter
        q.globalCompositeOperation = "destination-out"; q.beginPath(); q.moveTo(W, 0); q.lineTo(W - 42, 0); q.lineTo(W, 42); q.closePath(); q.fill();
        q.globalCompositeOperation = "source-over";
      });
      const e = U.spring(S.lt - w.t0 + 0.06, 18, 0.42), sc = Math.max(0.01, e);
      const rot = P.j(S.seed * 9 + i * 2.7, 0.22);
      const x = ox + z * slot[0], y = oy + z * slot[1];
      const g = slot[2] ? B : F;
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * z, sc * z); g.globalAlpha = U.clamp(p * 4);
      P.shadow(g, 12, 0.45, 6, 3); g.drawImage(cv, -cv.width / 2, -cv.height / 2); P.noShadow(g);
      // peel flap
      g.fillStyle = "#e9e6de"; g.beginPath(); g.moveTo(cv.width / 2 - 42, -cv.height / 2); g.lineTo(cv.width / 2 - 42, -cv.height / 2 + 42); g.lineTo(cv.width / 2, -cv.height / 2 + 42); g.closePath();
      if (U.hash(i + S.seed) < 0.5) { P.shadow(g, 5, 0.3, 2, -2); g.fill(); P.noShadow(g); }
      g.restore();
    });
    P.relight(B, S, 0.6); P.relight(F, S, 0.5);
    c.save(); c.globalAlpha = out; c.drawImage(B.canvas, 0, 0); c.restore();
    S.person(c);
    c.save(); c.globalAlpha = out; c.drawImage(F.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.07);
  },
});
