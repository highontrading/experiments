// Riso Two-Tone: the whole frame becomes a two-colour risograph print on fibrous paper: the footage
// in violet ink, the type and a halftone sun in fluorescent pink, slightly out of register.
VFX.style({
  id: "pvi-riso", name: "Riso Two-Tone", bg: "violet", collection: "poster", family: "format",
  fonts: ["Anton", "Instrument Serif", "Space Mono"],
  desc: "The frame turns into a grainy two-colour risograph print: he is printed in violet ink on cream paper, while the line stacks up in fluorescent pink condensed capitals and italic serif, overprinting him a few pixels out of register.",
  use: "Indie, zine and gig-poster energy: event announcements, art drops, music.",
  needs: [], assets: PVI.A("paper.jpg", "grain.png"),
  render(c, S) {
    const out = PVI.out(S), INK = "#3a24b8", PINK = "#ff4aa8";
    const paper = S.img(PVI.T + "paper.jpg");
    const k0 = U.outCubic(U.inv(0, 0.3, S.lt));
    // paper
    if (paper) c.drawImage(paper, 0, 0, 1080, 1920); else { c.fillStyle = "#f3ece0"; c.fillRect(0, 0, 1080, 1920); }
    // violet ink pass: luminance -> ink density
    const L = U.layer("pvi-riso-ink");
    L.c.filter = "grayscale(1) brightness(2.7) contrast(2.3)"; L.c.drawImage(S.footage, 0, 0); L.c.filter = "none";
    PVI.grainIn(L.c, S, 0.55);
    L.c.globalCompositeOperation = "screen"; L.c.fillStyle = INK; L.c.fillRect(0, 0, 1080, 1920);
    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = k0; c.drawImage(L.cv, 0, 0); c.restore();
    if (k0 < 1) { c.save(); c.globalAlpha = 1 - k0; c.drawImage(S.footage, 0, 0); c.restore(); }

    // pink pass (drawn on its own layer, then multiplied with a misregistration offset)
    const P = U.layer("pvi-riso-pink"), pc = P.c;
    // halftone sun behind his head
    const sx = S.head.cx + 120, sy = S.head.cy - 10;
    pc.fillStyle = PINK;
    for (let y = -330; y <= 330; y += 22) for (let x = -330; x <= 330; x += 22) {
      const ox = (Math.round(y / 22) % 2) * 11, d = Math.hypot(x + ox, y) / 330;
      if (d > 1) continue;
      const r = 10.5 * Math.sqrt(U.clamp(1 - d * d * 0.9)) * (0.4 + 0.6 * U.clamp((y + 330) / 660));
      pc.beginPath(); pc.arc(sx + x + ox, sy + y, r, 0, Math.PI * 2); pc.fill();
    }
    // the line: Anton stack with italic serif key words
    const F = (s, w) => (w && w.emph ? U.font(s * 1.08, "Instrument Serif", 400, "italic") : U.font(s, "Anton", 400));
    const G = PVI.stack(c, S.words, { id: "riso", font: F, maxW: 940, maxH: 1050, maxSize: 330, lh: 0.86, top: 360, gap: 0.18, upper: false, capH: 0.75 });
    pc.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.12, 0.03); if (k <= 0) return;
      pc.font = F(w.size, w); pc.globalAlpha = k;
      const t = w.emph ? w.w : w.w.toUpperCase();
      pc.fillText(t, w.x, w.base);
    });
    pc.globalAlpha = 1;
    // tiny print meta in pink
    pc.font = U.font(22, "Space Mono", 700); pc.letterSpacing = "3px";
    pc.fillText("RISOGRAPH  /  2 COLOUR  /  FLUO PINK + VIOLET", 70, 1470);
    pc.letterSpacing = "0px";
    PVI.grainIn(pc, S, 0.6);
    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = out;
    c.translate(7, -5); c.rotate(0.003); c.drawImage(P.cv, 0, 0); c.restore();
    // registration marks
    c.save(); c.strokeStyle = INK; c.globalAlpha = 0.7 * k0; c.lineWidth = 2;
    [[80, 1440], [1000, 1440]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.moveTo(x, y - 24); c.lineTo(x, y + 24); c.stroke(); });
    c.restore();
    PVI.grain(c, S, 0.18);
  },
});
