// Sci-Fi Paperback: the frame becomes a 1970s science-fiction paperback cover: cream paper border,
// publisher band, price, an airbrushed ringed planet rising behind him, and the line as the title.
VFX.style({
  id: "pvi-paperback", name: "Sci-Fi Paperback", bg: "violet", collection: "poster", family: "format",
  fonts: ["Fraunces", "Space Grotesk"],
  desc: "The frame turns into a worn seventies sci-fi paperback: cream cover stock with a publisher band and price, an airbrushed ringed planet rising behind him, and the spoken line setting itself as the bold italic title.",
  use: "Storytelling hooks, 'imagine the future' lines and epic intros.",
  needs: ["cut"], assets: PVI.A("paper.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), paper = S.img(PVI.T + "paper.jpg");
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    const X0 = 46, X1 = 1034, Y0 = 306, Y1 = 1500;
    // the art window: deep space wall + planet behind him
    c.save(); c.globalAlpha = k0;
    c.fillStyle = "rgba(10,6,34,0.55)"; c.fillRect(0, 0, 1080, 1920);
    const px = S.head.cx + 230, py = S.head.cy + 360, pr = 330;
    const pg = c.createRadialGradient(px - pr * 0.4, py - pr * 0.45, pr * 0.1, px, py, pr);
    pg.addColorStop(0, "#ffd9a0"); pg.addColorStop(0.35, "#ff7a3c"); pg.addColorStop(0.75, "#b0306e"); pg.addColorStop(1, "#2b0f45");
    // ring (back half)
    const ring = (front) => { c.save(); c.translate(px, py); c.rotate(-0.32); c.beginPath(); if (front) c.ellipse(0, 0, pr * 1.75, pr * 0.32, 0, 0, Math.PI); else c.ellipse(0, 0, pr * 1.75, pr * 0.32, 0, Math.PI, Math.PI * 2); c.lineWidth = 26; c.strokeStyle = "rgba(255,226,170,0.75)"; c.stroke(); c.lineWidth = 8; c.strokeStyle = "rgba(255,140,90,0.7)"; c.stroke(); c.restore(); };
    ring(false);
    c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fillStyle = pg; c.fill();
    c.save(); c.clip(); c.globalAlpha = 0.25; c.strokeStyle = "#ffe2b5"; c.lineWidth = 10; for (let i = -6; i <= 6; i++) { c.beginPath(); c.ellipse(px, py + i * 46, pr, 18, -0.32, 0, Math.PI * 2); c.stroke(); } c.restore();
    ring(true);
    // stars
    c.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { const x = U.hash(i * 1.3) * 1080, y = 520 + U.hash(i * 2.7) * 980; c.globalAlpha = k0 * (0.3 + 0.7 * U.hash(i * 9.1)); c.fillRect(x, y, 2.4, 2.4); }
    c.restore();
    // title: bold italic serif with a stripe gradient, set in the cover top + spilling over the art
    const F = (s, w) => U.font(s, "Fraunces", w && w.emph ? 900 : 800, "italic");
    const G = PVI.stack(c, S.words, { id: "pbk", font: F, maxW: 940, maxH: 620, maxSize: 210, lh: 0.88, top: 330, gap: 0.2, ls: -0.03, capH: 0.7, align: "left", x: 72 });
    c.save(); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
      c.font = F(w.size, w); c.letterSpacing = (-0.03 * w.size) + "px"; c.globalAlpha = out * U.clamp(k * 2);
      const x = w.x + (1 - U.outCubic(k)) * -40;
      c.fillStyle = "#1b0f45"; c.fillText(w.w, x + w.size * 0.045, w.base + w.size * 0.045);
      const g = c.createLinearGradient(0, w.base - w.size * 0.72, 0, w.base);
      if (w.emph) { g.addColorStop(0, "#fff"); g.addColorStop(0.45, C.mint); g.addColorStop(1, "#14a37f"); }
      else { g.addColorStop(0, "#fff36b"); g.addColorStop(0.48, "#ffb12b"); g.addColorStop(0.52, C.tang); g.addColorStop(1, "#e0306e"); }
      c.fillStyle = g; c.fillText(w.w, x, w.base);
      c.strokeStyle = "rgba(27,15,69,0.9)"; c.lineWidth = 2.5; c.strokeText(w.w, x, w.base);
    });
    c.restore();
    S.person(c);
    // cover stock frame around the art window
    c.save(); c.globalAlpha = k0;
    c.beginPath(); c.rect(0, 0, 1080, 1920); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip("evenodd");
    if (paper) c.drawImage(paper, 0, 0, 1080, 1920); else { c.fillStyle = "#efe6d4"; c.fillRect(0, 0, 1080, 1920); }
    c.fillStyle = "rgba(255,240,215,0.25)"; c.fillRect(0, 0, 1080, 1920);
    // publisher band
    c.fillStyle = "#2a1a7a"; c.fillRect(420, 236, X1 - 420, 46);
    c.fillStyle = C.acid; c.fillRect(420, 282, X1 - 420, 8); c.fillStyle = C.tang; c.fillRect(420, 290, X1 - 420, 8);
    c.fillStyle = "#fff4e2"; c.font = U.font(24, "Space Grotesk", 700); c.letterSpacing = "6px"; c.textAlign = "right";
    c.fillText("VIOLET SCIENCE FICTION   SF-2026   95¢", X1 - 20, 268);
    c.restore();
    c.save(); c.globalAlpha = k0; c.strokeStyle = "#2a1a7a"; c.lineWidth = 5; c.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); c.restore();
    // author line
    const a2 = U.outCubic(U.inv(0.2, 0.7, S.lt)) * out;
    c.save(); c.globalAlpha = a2; c.fillStyle = "#fff4e2"; c.font = U.font(26, "Space Grotesk", 600); c.letterSpacing = "8px"; c.textAlign = "center";
    c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 10; c.fillText("A NOVEL OF THE VIOLET FRONTIER", 540, Y1 - 34); c.restore();
    // wear: corner crease + edge scuffs
    c.save(); c.globalAlpha = 0.25 * k0; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(X1 - 130, 236); c.lineTo(X1, 380); c.stroke(); c.restore();
    PVI.grain(c, S, 0.16);
  },
});
