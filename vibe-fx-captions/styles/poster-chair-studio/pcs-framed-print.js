// Framed Print: the line is a typographic art print in a walnut frame with a wide mat, hung on the studio wall
// beside the sitter; it builds behind glass, with a real shadow on the wall and a soft glass reflection.
VFX.style({
  id: "pcs-framed-print", name: "Framed Print", bg: "chair-studio", family: "format", collection: "poster",
  fonts: ["Bodoni Moda", "Inter"],
  desc: "A walnut-framed typographic art print hangs on the wall beside the sitter; the line prints itself onto the matted poster behind glass, with a wall shadow and a glass reflection.",
  use: "Quotes and principles you want to feel collectable; home, interior and design content.",
  needs: ["cut"], assets: [PCS.TEX("paper.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, z = S.zoom;
    const fx = 64, fy = 316, fw = Math.min(560, Math.max(430, hd.x0 - 40 - fx)), fh = Math.min(1060, fw * 1.42);
    const hang = U.outBack(U.inv(0, 0.5, S.lt), 1.4);
    const tilt = -0.012 + Math.sin(S.t * 0.8) * 0.002;
    c.save(); c.globalAlpha = ex * U.clamp(hang * 1.5);
    c.translate(fx + fw / 2, fy + (1 - hang) * -120); c.rotate(tilt); c.translate(-fw / 2, 0);
    // wall shadow
    c.save(); c.filter = "blur(18px)"; c.fillStyle = "rgba(20,32,44,0.38)"; c.fillRect(16, 26, fw, fh); c.restore();
    // walnut frame
    const fr = 26;
    const wg = c.createLinearGradient(0, 0, fw, fh); wg.addColorStop(0, "#7a4b30"); wg.addColorStop(0.5, "#5a3722"); wg.addColorStop(1, "#4a2c1a");
    c.fillStyle = wg; c.fillRect(0, 0, fw, fh);
    c.strokeStyle = "rgba(255,220,180,0.25)"; c.lineWidth = 2; c.strokeRect(1, 1, fw - 2, fh - 2);
    c.strokeStyle = "rgba(0,0,0,0.4)"; c.strokeRect(fr - 1, fr - 1, fw - 2 * fr + 2, fh - 2 * fr + 2);
    // mat + print
    const pat = PCS.pattern(c, S, "paper.jpg");
    c.fillStyle = pat || C.white; c.fillRect(fr, fr, fw - 2 * fr, fh - 2 * fr);
    const m = 46, px = fr + m, py = fr + m, pw = fw - 2 * (fr + m), ph = fh - 2 * (fr + m);
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; c.strokeRect(px - 3, py - 3, pw + 6, ph + 6);           // mat bevel
    c.fillStyle = "#f4efe5"; c.fillRect(px, py, pw, ph);
    // print typography
    const fontAt = (w, s) => U.font(s, "Bodoni Moda", w.emph ? 500 : 700, w.emph ? "italic" : "normal");
    const words = S.words.map(w => ({ ...w, w: w.emph ? w.w : w.w.toUpperCase() }));
    const B = PCS.memo("framed|" + S.text + "|" + Math.round(pw), () => PCS.fitBlock(c, words, pw - 50, ph - 130, fontAt, { gapK: 0.22, lhK: 0.94, max: 120 }));
    c.textBaseline = "alphabetic";
    B.lines.forEach((ln, li) => {
      const y = py + 40 + li * B.lh + B.size * 0.8;
      ln.words.forEach(w => {
        const a = U.outCubic(PCS.inn(w, S, 0.3)); if (a <= 0) return;
        c.globalAlpha = ex * a; c.font = fontAt(w, B.size); c.fillStyle = w.emph ? C.tomato : C.ink; c.fillText(w.w, px + 25 + w.x, y);
      });
    });
    c.globalAlpha = ex;
    PCS.meta(c, "EDITION OF 50", px + 25, py + ph - 26, { size: 11, a: 0.65, sp: 2.5 });
    PCS.meta(c, "No. " + (7 + S.index), px + pw - 25, py + ph - 26, { size: 11, a: 0.65, sp: 2.5, align: "right" });
    // glass reflection streak
    c.save(); c.beginPath(); c.rect(fr, fr, fw - 2 * fr, fh - 2 * fr); c.clip(); c.globalCompositeOperation = "screen";
    const rg = c.createLinearGradient(0, 0, fw, fh * 0.6); rg.addColorStop(0.25, "rgba(255,255,255,0)"); rg.addColorStop(0.34, "rgba(255,255,255,0.22)"); rg.addColorStop(0.4, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.fillRect(0, 0, fw, fh); c.restore();
    c.restore();
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
