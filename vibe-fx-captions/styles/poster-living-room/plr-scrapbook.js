// Scrapbook Page: a kraft scrapbook spread with his photo in corner mounts, a ticket stub and washi tape; the line is journaled in big handwriting.
VFX.style({
  id: "plr-scrapbook", name: "Scrapbook Page", bg: "living-room", collection: "poster", family: "layout",
  fonts: ["Caveat", "Courier Prime", "Archivo"],
  desc: "A kraft-paper scrapbook page: a photo of him held in black corner mounts, a cinema ticket stub, washi tape and a doodled heart, while the line is journaled underneath in big loopy ink handwriting.",
  use: "Diaries, weekly recaps, memories, gratitude and personal stories.",
  needs: [],
  assets: PLR.A("kraft.jpg", "paper.jpg", "crumple.jpg", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const PX = 30, PY = 245, PW = 1020, PH = 1340;
    const JY = 990, JH = 520;
    const L = P.memo("sbp" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: PW - 140, maxH: JH - 40, size: 130, min: 44, lh: 1.0, gap: 0.24, txt: w => w.w,
      font: (s, w) => U.font(w.emph ? s * 1.1 : s, "Caveat", 700),
    }));
    const a = U.outCubic(U.inv(0, 0.3, S.lt));
    const g = U.layer("plr-sbp").c;
    g.translate(540, PY + PH / 2); g.rotate(0.014); g.translate(-540, -(PY + PH / 2));
    P.paper(g, PX, PY, PW, PH, { seed: 5, tex: P.img(S, "kraft.jpg"), sides: "", crumple: P.img(S, "crumple.jpg"), crA: 0.35, shadow: [30, 0.55, 14, 4] });
    // photo print in corner mounts
    const IX = 90, IY = 320, IW = 560, IH = 600;
    g.save(); g.translate(IX + IW / 2, IY + IH / 2); g.rotate(-0.04);
    P.shadow(g, 14, 0.45, 6, 2); g.fillStyle = "#f7f3ea"; g.fillRect(-IW / 2, -IH / 2, IW, IH); P.noShadow(g);
    const hb = S.head, side = hb.h * 3.4;
    g.save(); g.beginPath(); g.rect(-IW / 2 + 24, -IH / 2 + 24, IW - 48, IH - 48); g.clip();
    g.filter = "saturate(0.85) contrast(1.05)";
    g.drawImage(S.footage, hb.cx - side * 0.5, hb.cy - side * 0.42, side, side * (IH - 48) / (IW - 48), -IW / 2 + 24, -IH / 2 + 24, IW - 48, IH - 48);
    g.filter = "none"; g.globalCompositeOperation = "soft-light"; g.fillStyle = "rgba(255,170,100,0.45)"; g.fillRect(-IW / 2, -IH / 2, IW, IH); g.restore();
    g.fillStyle = "#151313";
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { g.save(); g.translate(sx * IW / 2, sy * IH / 2); g.scale(sx, sy); P.shadow(g, 4, 0.4, 2); g.beginPath(); g.moveTo(8, 8); g.lineTo(-62, 8); g.lineTo(8, -62); g.closePath(); g.fill(); P.noShadow(g); g.restore(); });
    g.restore();
    // ticket stub
    const ta = U.outBack(U.inv(0.15, 0.5, S.lt), 1.6);
    g.save(); g.translate(830, 470); g.rotate(0.18); g.scale(ta, ta);
    P.paper(g, -150, -70, 300, 140, { seed: 21, col: "#e9b44a", tex: P.img(S, "paper.jpg"), sides: "r", jag: 4, shadow: [8, 0.4, 4] });
    g.strokeStyle = "rgba(60,30,10,0.6)"; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(80, -60); g.lineTo(80, 60); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#3a1e0c"; g.font = U.font(36, "Archivo", 800); g.letterSpacing = "4px"; g.fillText("ADMIT ONE", -130, -8); g.letterSpacing = "0px";
    g.font = U.font(20, "Courier Prime", 700); g.fillText("ROW F · SEAT 12", -130, 30); g.save(); g.translate(115, 0); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("Nº 0712", 0, 6); g.restore();
    g.restore();
    P.tape(g, 845, 395, 140, 40, 0.5, { seed: 33, col: "rgba(126,170,140,0.72)", stripe: "rgba(255,255,255,0.35)" });
    P.tape(g, 380, 315, 150, 42, -0.08, { seed: 34, col: "rgba(232,120,110,0.65)", dots: "rgba(255,255,255,0.55)" });
    // pressed doodle heart
    const hp = U.inv(0.3, 0.9, S.lt);
    P.strokes(g, [[[830, 700], [800, 668], [790, 640], [805, 620], [830, 635], [855, 620], [870, 640], [860, 668], [830, 700]]], hp, { col: "#c8321e", w: 5 });
    g.fillStyle = "rgba(40,22,10,0.8)"; g.font = U.font(42, "Caveat", 600); g.fillText("sunday, living room", 690, 800);
    // journaling
    const top = JY + 20 + (JH - 40 - L.height) / 2;
    let k = 0;
    L.lines.forEach(ln => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w, idx = k++;
        const d = Math.max(0.2, Math.min(0.4, w.t1 - w.t0));
        const p = U.inv(w.t0 - 0.05, w.t0 + d, S.lt); if (p <= 0) return;
        const x = lx + it.x, y = top + ln.y + L.s * 0.78;
        if (w.emph) { // highlighted with a strip of yellow tape
          const hp2 = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.1, S.lt));
          g.save(); g.globalAlpha = 0.85; g.fillStyle = "#f2d04a"; g.fillRect(x - 12, y - L.s * 0.55, (it.width + 24) * hp2, L.s * 0.62); g.restore();
        }
        g.save(); g.beginPath(); g.rect(x - 8, y - L.s * 1.1, (it.width + 16) * U.outCubic(p), L.s * 1.5); g.clip();
        g.font = it.f; g.fillStyle = "#1d1830"; g.fillText(it.t, x, y); g.restore();
      });
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    P.relight(g, S, 0.5);
    c.save(); c.globalAlpha = out * a; c.translate(0, (1 - a) * 50); c.drawImage(g.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.08);
  },
});
