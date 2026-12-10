// Paper Unfold: each phrase is printed on a folded cream card pinned to the wall; as it is spoken the top half
// swings down on its crease and unfolds, leaving a soft crease line and a tomato pushpin.
VFX.style({
  id: "pcs-paper-unfold", name: "Paper Unfold", bg: "chair-studio", family: "reveal", collection: "poster",
  fonts: ["Young Serif", "Inter"],
  desc: "Phrases are printed on folded cream cards pinned to the studio wall; each card's top half swings down on its crease and unfolds as the words are spoken.",
  use: "Reveals, secrets, tips and 'here is the thing' moments.",
  needs: ["cut"], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, E = PCS.edge(S);
    const pages = U.pages(S.words, { max: 3, chars: 15 });
    const fam = "Young Serif", hero = PCS.heroSet(S);
    const pat = PCS.pattern(c, S, "paper.jpg");
    // stack cards down the free left side and over the head
    let y = 330;
    const avail = PCS.y(S, 1040) - 330, ch = Math.min(150, avail / pages.length - 18);
    pages.forEach((pg, k) => {
      const txt = pg.words.map(w => PCS.clean(w.w)).join(" ");
      const lim = Math.min(900, Math.max(320, (y + ch < hd.y0 ? 950 : E.L(y, y + ch) - 60 - 90)));
      const fs = Math.min(ch * 0.5, PCS.fitW(c, txt, lim - 60, ch * 0.5, s => U.font(s, fam, 400)));
      c.font = U.font(fs, fam, 400); const tw = c.measureText(txt).width;
      const cw = tw + 64, x = 80 + (k % 2) * 28, cy = y;
      y += ch + 18;
      const p = U.inv(pg.t0 - 0.12, pg.t0 + 0.35, S.lt); if (p <= 0) return;
      const rot = (k % 2 ? 1 : -1) * 0.012;
      c.save(); c.globalAlpha = ex; c.translate(x, cy); c.rotate(rot);
      const half = ch / 2, f = U.clamp(U.outBack(p, 1.3), 0, 1.08);
      const cosT = Math.cos(Math.PI * (1 - f));                 // 1 = open flat, -1 = folded down over the bottom half
      // wall shadow of the visible card
      const topY = cosT > 0 ? half - half * cosT : half;
      c.save(); c.filter = "blur(8px)"; c.fillStyle = "rgba(22,34,46,0.28)"; c.fillRect(8, topY + 10, cw, ch - topY); c.restore();
      const words = (clipY0, clipY1) => {
        c.save(); c.beginPath(); c.rect(0, clipY0, cw, clipY1 - clipY0); c.clip();
        c.font = U.font(fs, fam, 400); c.textBaseline = "middle"; let xx = 32; const sp = c.measureText(" ").width;
        pg.words.forEach(w => { const t = PCS.clean(w.w), ww = c.measureText(t).width; c.fillStyle = hero.has(w.i) ? C.tomato : C.ink; if (PCS.on(w, S)) c.fillText(t, xx, half + fs * 0.06); xx += ww + sp; });
        c.restore();
      };
      // bottom half (fixed to the wall)
      c.fillStyle = pat || C.cream; c.fillRect(0, half, cw, half); words(half, ch);
      // top half, hinged on the crease
      c.save(); c.translate(0, half); c.scale(1, Math.abs(cosT) < 0.02 ? 0.02 : cosT); c.translate(0, -half);
      if (cosT < 0) { c.fillStyle = "#e6dece"; c.fillRect(0, 0, cw, half); c.fillStyle = "rgba(40,35,25,0.12)"; c.fillRect(0, 0, cw, half); }
      else { c.fillStyle = pat || C.cream; c.fillRect(0, 0, cw, half); words(0, half); c.fillStyle = `rgba(40,35,25,${0.22 * (1 - cosT)})`; c.fillRect(0, 0, cw, half); }
      c.restore();
      // crease
      const g = c.createLinearGradient(0, half - 5, 0, half + 5); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(60,50,35,0.22)"); g.addColorStop(1, "rgba(255,255,255,0.25)");
      c.fillStyle = g; c.fillRect(0, half - 5, cw, 10);
      // pushpin
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(cw / 2 + 4, half + 4 - (cosT > 0 ? half * cosT : 0) + 14, 9, 0, 7); c.fill();
      const py = half - (cosT > 0 ? half * cosT : 0) + 10; const pg2 = c.createRadialGradient(cw / 2 - 3, py - 4, 1, cw / 2, py, 11); pg2.addColorStop(0, "#ff9a84"); pg2.addColorStop(1, C.tomato);
      c.fillStyle = pg2; c.beginPath(); c.arc(cw / 2, py, 10, 0, 7); c.fill();
      c.restore();
    });
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
