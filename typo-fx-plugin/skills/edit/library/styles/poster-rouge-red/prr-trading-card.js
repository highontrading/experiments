// Trading Card: the frame becomes a holo sports trading card; his head breaks out of the top border, the line is his quote.
VFX.style({
  id: "prr-trading-card", name: "Trading Card", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["Archivo", "Inter"],
  desc: "The frame turns into a rookie trading card with a shimmering holo border, team plate and stat strip; his head pops out over the top edge and the line fills the name plate in heavy italic, word by word.",
  use: "Introductions, personal brand, 'meet the team' and creator bios.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const m = 46, x0 = m, y0 = Math.max(S.head.y0 + 90, 300), x1 = S.W - m, y1 = 1530, r = 34;
    const k = U.outCubic(U.inv(0, 0.4, lt));
    // outside the card: dark
    c.save(); c.fillStyle = `rgba(14,4,6,${0.85 * k})`; c.fillRect(0, 0, S.W, S.H); c.restore();
    // holo border, then the photo window inside it
    c.save(); c.globalAlpha = k;
    const sh = (S.t * 0.25) % 1;
    const hg = c.createLinearGradient(x0, y0, x1, y1);
    ["#f7efdf", "#9fd8ff", "#e2f43a", "#ffb3e6", "#f7efdf", "#7fe0c0", "#f7efdf"].forEach((col, i, a) => hg.addColorStop(U.clamp((i / (a.length - 1) + sh) % 1), col));
    U.rr(c, x0, y0, x1 - x0, y1 - y0, r); c.fillStyle = hg; c.fill();
    c.restore();
    c.save(); U.rr(c, x0 + 22, y0 + 22, x1 - x0 - 44, y1 - y0 - 44, r - 10); c.clip();
    c.filter = "contrast(1.15) saturate(1.2)"; c.drawImage(S.footage, 0, 0); c.filter = "none"; c.restore();
    c.save(); c.globalAlpha = k;
    c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 3; U.rr(c, x0 + 22, y0 + 22, x1 - x0 - 44, y1 - y0 - 44, r - 10); c.stroke();
    // team plate
    c.fillStyle = K.cobalt; c.beginPath(); c.moveTo(x0 + 22, y0 + 60); c.lineTo(x0 + 330, y0 + 60); c.lineTo(x0 + 290, y0 + 130); c.lineTo(x0 + 22, y0 + 130); c.fill();
    c.fillStyle = K.bone; c.font = U.font(30, "Archivo", 900); c.letterSpacing = "4px"; c.fillText("RED ROOM", x0 + 46, y0 + 108); c.letterSpacing = "0px";
    c.fillStyle = K.acid; c.beginPath(); c.arc(x1 - 100, y0 + 100, 52, 0, Math.PI * 2); c.fill(); c.fillStyle = K.ink; c.font = U.font(24, "Inter", 900); c.textAlign = "center"; c.fillText("RC", x1 - 100, y0 + 109); c.textAlign = "left";
    c.restore();
    // head breaks out of the top border
    c.save(); c.beginPath(); c.rect(0, 0, S.W, y0 + 60); c.clip(); S.person(c); c.restore();
    // name plate with the line
    const fontFn = s => `italic 900 ${Math.round(s)}px "Archivo"`;
    const words = PRR.up(S.words);
    const fb = PRR.fitBox(c, words, x1 - x0 - 120, 360, fontFn, 120, 1.02, 30, 0.2);
    const ph = fb.asc + (fb.lines.length - 1) * fb.lh + 120, py = y1 - 22 - ph - 60;
    c.save(); c.globalAlpha = out * k;
    c.fillStyle = "rgba(10,8,9,0.92)"; c.beginPath(); c.moveTo(x0 + 22, py + 30); c.lineTo(x1 - 22, py); c.lineTo(x1 - 22, py + ph); c.lineTo(x0 + 22, py + ph + 20); c.fill();
    c.font = fontFn(fb.size);
    fb.lines.forEach((ln, li) => ln.words.forEach(w => {
      if (!PRR.on(w, lt)) return;
      const kk = U.outBack(PRR.k(w, lt, 0.16), 2);
      c.save(); c.translate(x0 + 70 + w.x, py + 60 + fb.asc + li * fb.lh); c.scale(kk, kk);
      c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, 0, 0); c.restore();
    }));
    // stats strip
    c.fillStyle = K.acid; c.fillRect(x0 + 22, y1 - 22 - 60, x1 - x0 - 44, 60);
    c.fillStyle = K.ink; c.font = U.font(22, "Inter", 900); c.letterSpacing = "4px";
    c.fillText("HT 6'1   ·   POS MC   ·   HOOK 99   ·   STYLE 07", x0 + 52, y1 - 22 - 22); c.letterSpacing = "0px";
    c.restore();
    PRR.grain(c, S, 0.2);
  },
});
