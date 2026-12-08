// Frosted Cut: a pane of frosted pearl glass slides over the frame and the words are cut
// clean through it, so the crisp, deeper-toned scene shows through the letterforms.
VFX.style({
  id: "bp-frosted-cut", name: "Frosted Cut", bg: "blush-pink", family: "inverse",
  fonts: ["Fraunces"],
  desc: "A pane of frosted pearl glass glides over the frame and each word is cut clean through it, revealing the crisp, richer scene inside the letterforms.",
  use: "Clean, luxe statements and product reveals that should feel like etched glass.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Fraunces", 900);
    const size = BP.fitWords(c, S.words, 820, 170, F, 70);
    const L = BP.page(c, S, { max: 3, chars: 13, font: F(size), maxW: 850, lh: size * 0.98, cy: 1180, gap: size * 0.22 });
    if (!L) return;
    const inA = U.outCubic(U.inv(0, 0.4, lt));
    const ph = Math.max(L.h + 110, 330), py = 1180 - ph / 2 + (1 - inA) * 80, px = 80, pw = 920;
    c.save(); c.globalAlpha = out * inA;
    // crisp, richer scene under the glass (seen only through the letters)
    c.save(); U.rr(c, px, py, pw, ph, 48); c.clip();
    c.filter = "brightness(0.72) saturate(1.45) contrast(1.1)"; c.drawImage(S.footage, 0, 0); c.filter = "none";
    c.restore();
    // frosted pane with letter holes
    const Fr = U.layer("bp_frost");
    const fc = Fr.c;
    fc.save(); U.rr(fc, px, py, pw, ph, 48); fc.clip();
    fc.drawImage(BP.blurred(S, 7, "bp_frostblur"), 0, 0, 1080, 1920);
    const g = fc.createLinearGradient(px, py, px + pw, py + ph);
    g.addColorStop(0, "rgba(255,250,252,0.72)"); g.addColorStop(0.5, "rgba(255,238,244,0.6)"); g.addColorStop(1, "rgba(255,250,252,0.7)");
    fc.fillStyle = g; fc.fillRect(px, py, pw, ph);
    fc.restore();
    fc.globalCompositeOperation = "destination-out";
    fc.font = F(size); fc.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.2, lt)); if (a <= 0) continue;
      fc.save(); fc.globalAlpha = a; fc.translate(w.x + w.width / 2, w.y); const sc = 0.9 + 0.1 * a; fc.scale(sc, sc);
      fc.fillText(w.w, -w.width / 2, 0); fc.restore();
    }
    fc.globalCompositeOperation = "source-over";
    c.save(); c.shadowColor = "rgba(74,16,38,0.22)"; c.shadowBlur = 40; c.shadowOffsetY = 16; c.drawImage(Fr.cv, 0, 0); c.restore();
    // cut edges: fine bright bevel
    c.font = F(size); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.2, lt)); if (a <= 0) continue;
      c.save(); c.globalAlpha = out * inA * a; c.translate(w.x + w.width / 2, w.y); const sc = 0.9 + 0.1 * a; c.scale(sc, sc);
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2.5; c.strokeText(w.w, -w.width / 2, 0);
      c.strokeStyle = w.emph ? "rgba(194,24,91,0.8)" : "rgba(74,16,38,0.35)"; c.lineWidth = 1.5; c.strokeText(w.w, -w.width / 2 + 1.5, 2);
      c.restore();
    }
    // pane rim + glint
    U.rr(c, px + 1, py + 1, pw - 2, ph - 2, 47); c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2.5; c.stroke();
    c.restore();
  },
});
