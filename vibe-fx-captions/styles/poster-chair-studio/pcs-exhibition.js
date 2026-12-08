// Exhibition: the frame becomes a printed museum exhibition poster: off-white paper border, the line as the
// show's title in a quirky wide grotesk running behind the sitter, cobalt dates, venue and a sticker.
VFX.style({
  id: "pcs-exhibition", name: "Exhibition", bg: "chair-studio", family: "format", collection: "poster",
  fonts: ["Syne", "Inter"],
  desc: "The shot is printed inside a paper-bordered museum poster; the line becomes the exhibition title in a wide grotesk behind the sitter, with cobalt dates, venue details and a round sticker.",
  use: "Launches, events, portfolio pieces and anything you want to present like a show.",
  needs: ["cut"], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Syne", w.emph ? 800 : 700);
    const words = S.words.map(w => ({ ...w, w: w.w.toLowerCase() }));
    const zones = PCS.zonesAround(S, { top: 330, bandEnd: hd.y0 + hd.h * 0.1, colEnd: 1040, x0: 72, x1: 1008, gap: 22, bandAlign: "left" });
    const B = PCS.memo("exh|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 0.92, gapK: 0.22, heroK: 1.0, max: 170, capK: 0.78, sp: -3 }));
    c.textBaseline = "alphabetic";
    B.lines.forEach(ln => ln.words.forEach(w => {
      const e = U.outExpo(PCS.inn(w, S, 0.4)); if (e <= 0) return;
      c.save(); c.beginPath(); c.rect(w.x - 10, ln.y - ln.size, w.width + 40, ln.size * 1.25); c.clip();
      c.globalAlpha = ex; c.font = fontAt(w, ln.size); c.letterSpacing = "-3px"; c.fillStyle = w.emph ? C.cobalt : C.ink;
      c.fillText(w.w, w.x, ln.y + (1 - e) * ln.size); c.restore();
    }));
    S.person(c);
    // details
    const a = U.smooth(0.1, 0.6, S.lt) * ex;
    PCS.meta(c, "EXHIBITION", 1008, 302, { size: 16, a: 0.9 * a, sp: 4, align: "right", wt: 700 });
    const fy = 1330;
    c.save(); c.globalAlpha = a; c.fillStyle = C.cobalt; c.font = U.font(30, "Syne", 700); c.textAlign = "left";
    c.fillText("12.12.26 — 04.04.27", 72, fy); c.restore();
    PCS.meta(c, "KUNSTHAL STUDIO BLUE", 72, fy + 40, { size: 15, a: 0.8 * a, sp: 2.5 });
    PCS.meta(c, "HALL 3 · TUE–SUN 10–18", 72, fy + 64, { size: 15, a: 0.6 * a, sp: 2.5 });
    // round sticker
    const st = U.outBack(U.inv(0.4, 0.8, S.lt));
    if (st > 0) {
      const sx = 900, sy = 1250;
      c.save(); c.globalAlpha = ex; c.translate(sx, sy); c.rotate(-0.25); c.scale(st, st);
      c.save(); c.filter = "blur(5px)"; c.fillStyle = "rgba(20,30,40,0.3)"; c.beginPath(); c.arc(4, 6, 78, 0, 7); c.fill(); c.restore();
      c.fillStyle = C.cobalt; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = U.font(26, "Syne", 800); c.fillText("free", 0, -4); c.font = U.font(26, "Syne", 800); c.fillText("entry", 0, 24);
      c.restore();
    }
    // paper border, printed-poster finish
    const pat = PCS.pattern(c, S, "paper.jpg"), m = 30;
    c.save(); c.beginPath(); c.rect(0, 0, S.W, S.H); c.rect(m, m, S.W - 2 * m, S.H - 2 * m); c.fillStyle = pat || C.white; c.fill("evenodd"); c.restore();
    c.save(); c.strokeStyle = "rgba(0,0,0,0.08)"; c.lineWidth = 2; c.strokeRect(m, m, S.W - 2 * m, S.H - 2 * m); c.restore();
    PCS.grain(c, S, 0.12);
  },
});
