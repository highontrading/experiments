// Gig Ticket: a big festival ticket slides up in front of him: cream card stock with a perforated
// stub, holographic security strip, barcode and seat info; the line prints on as the ticket title.
VFX.style({
  id: "pvi-gig-ticket", name: "Gig Ticket", bg: "violet", collection: "poster", family: "format",
  fonts: ["Bungee", "Space Mono", "Instrument Serif"],
  desc: "A big, slightly tilted festival ticket slides up in front of him: cream card with a perforated stub, a holographic security strip, barcode and seat numbers, and the spoken line printing onto it as the event title.",
  use: "Event invites, 'you're invited' hooks, launches and limited drops.",
  needs: [], assets: PVI.A("paper.jpg", "holo.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), paper = S.img(PVI.T + "paper.jpg"), holo = S.img(PVI.T + "holo.jpg");
    const k0 = U.outCubic(U.inv(0.0, 0.45, S.lt));
    const TW = 900, TH = 560, SX = 700;   // ticket size, stub split
    const tx = 540, ty = 1130 + (1 - k0) * 900, rot = -0.07 + 0.01 * Math.sin(S.t * 0.8);
    c.save(); c.fillStyle = `rgba(14,6,44,${0.25 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.translate(tx, ty); c.rotate(rot); c.globalAlpha = out;
    // ticket shape with notches
    const shape = () => {
      c.beginPath(); const x0 = -TW / 2, y0 = -TH / 2, r = 26, nx = x0 + SX;
      c.moveTo(x0 + r, y0); c.lineTo(nx - 22, y0); c.arc(nx, y0, 22, Math.PI, 0, true); c.lineTo(x0 + TW - r, y0); c.arcTo(x0 + TW, y0, x0 + TW, y0 + r, r);
      c.lineTo(x0 + TW, y0 + TH - r); c.arcTo(x0 + TW, y0 + TH, x0 + TW - r, y0 + TH, r); c.lineTo(nx + 22, y0 + TH); c.arc(nx, y0 + TH, 22, 0, Math.PI, true);
      c.lineTo(x0 + r, y0 + TH); c.arcTo(x0, y0 + TH, x0, y0 + TH - r, r); c.lineTo(x0, y0 + r); c.arcTo(x0, y0, x0 + r, y0, r); c.closePath();
    };
    c.save(); c.shadowColor = "rgba(8,2,30,0.55)"; c.shadowBlur = 50; c.shadowOffsetY = 30; shape(); c.fillStyle = "#efe4cf"; c.fill(); c.restore();
    c.save(); shape(); c.clip();
    if (paper) c.drawImage(paper, -TW / 2, -TH / 2, TW, TH);
    // colour header band + holo strip
    c.fillStyle = "#2a1a7a"; c.fillRect(-TW / 2, -TH / 2, SX, 78);
    if (holo) { c.globalAlpha = out * 0.95; c.drawImage(holo, (S.t * 60) % 300, 0, 400, 400, -TW / 2 + SX - 70, -TH / 2, 34, TH); c.globalAlpha = out; }
    c.fillStyle = C.pink; c.fillRect(-TW / 2 + SX, -TH / 2, TW - SX, 78);
    c.restore();
    // perforation
    c.save(); c.setLineDash([6, 10]); c.strokeStyle = "rgba(42,26,122,0.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-TW / 2 + SX, -TH / 2 + 26); c.lineTo(-TW / 2 + SX, TH / 2 - 26); c.stroke(); c.restore();
    // header meta
    c.fillStyle = "#fff4e2"; c.font = U.font(22, "Space Mono", 700); c.letterSpacing = "4px";
    c.fillText("ADMIT ONE  ✦  VIOLET OPEN AIR", -TW / 2 + 28, -TH / 2 + 48);
    c.fillStyle = "#2a0f3e"; c.fillText("GATE B", -TW / 2 + SX + 28, -TH / 2 + 48);
    // title: the line
    const F = (s, w) => (w && w.emph ? U.font(s * 1.12, "Instrument Serif", 400, "italic") : U.font(s, "Bungee", 400));
    const G = PVI.stack(c, S.words, { id: "tkt", font: F, maxW: SX - 90, maxH: TH - 210, maxSize: 110, lh: 0.98, top: -TH / 2 + 104, gap: 0.24, upper: w => !w.emph, capH: 0.74, align: "left", x: -TW / 2 + 40 });
    c.textBaseline = "alphabetic"; c.letterSpacing = "0px";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.14, 0.02); if (k <= 0) return;
      c.font = F(w.size, w); c.globalAlpha = out * k;
      c.fillStyle = w.emph ? "#e0306e" : "#20114f"; c.fillText(w.t, w.x, w.base);
    });
    c.globalAlpha = out;
    // barcode + seat
    c.fillStyle = "#20114f";
    for (let i = 0; i < 60; i++) { const bw = 2 + Math.floor(U.hash(i * 3.3) * 4); if (U.hash(i * 1.7) > 0.35) c.fillRect(-TW / 2 + 40 + i * 8, TH / 2 - 80, bw, 50); }
    c.font = U.font(20, "Space Mono", 700); c.letterSpacing = "3px"; c.fillText("No. 004521  SEC 7  ROW C", -TW / 2 + 560 - 70, TH / 2 - 42);
    c.save(); c.translate(-TW / 2 + SX + (TW - SX) / 2, 30); c.rotate(-Math.PI / 2); c.font = U.font(34, "Bungee", 400); c.textAlign = "center"; c.letterSpacing = "2px"; c.fillStyle = "#20114f"; c.fillText("SEAT 12", 0, 0); c.font = U.font(18, "Space Mono", 700); c.fillText("SAT 13 · 21:00", 0, 40); c.restore();
    // validation stamp
    const sk = U.outBack(U.inv(S.words.length ? S.words[S.words.length - 1].t0 : 2, (S.words.length ? S.words[S.words.length - 1].t0 : 2) + 0.25, S.lt), 3);
    if (sk > 0) { c.save(); c.translate(TW / 2 - 100, TH / 2 - 110); c.rotate(0.3); c.scale(sk, sk); c.globalAlpha = out * 0.8; c.strokeStyle = "#e0306e"; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 66, 0, Math.PI * 2); c.stroke(); c.fillStyle = "#e0306e"; c.font = U.font(24, "Bungee", 400); c.textAlign = "center"; c.fillText("VALID", 0, 9); c.restore(); }
    c.restore();
    PVI.grain(c, S, 0.1);
  },
});
