// Candy Stripe: chewy candy-cane letters with scrolling cherry and cream stripes, a glossy
// sugar shine and a double outline; each word unwraps with a twist.
VFX.style({
  id: "bp-candy-stripe", name: "Candy Stripe", bg: "blush-pink", family: "material",
  fonts: ["Chewy"],
  desc: "Chewy candy letters filled with scrolling cherry-and-cream stripes and a sugar-glass shine unwrap with a twist on every word.",
  use: "Sweet treats, fun promos and light-hearted, playful lines.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Chewy", 400);
    const size = BP.fitWords(c, S.words, 820, 150, F, 70);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 860, lh: size * 1.08, cy: 1150, gap: size * 0.28 });
    if (!L) return;
    const stripe = BP.memo("candyStripe", () => {
      const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const x = cv.getContext("2d");
      x.fillStyle = "#fff4ec"; x.fillRect(0, 0, 64, 64);
      x.fillStyle = "#d81b4a";
      for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(k * 64, 64); x.lineTo(k * 64 + 22, 64); x.lineTo(k * 64 + 86, 0); x.lineTo(k * 64 + 64, 0); x.closePath(); x.fill(); }
      return cv;
    });
    const pat = c.createPattern(stripe, "repeat");
    pat.setTransform(new DOMMatrix().translate((S.t * 60) % 64, 0).scale(2.0, 2.0));
    c.font = F(size); c.textBaseline = "alphabetic"; c.lineJoin = "round";
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.05; if (dt <= 0) continue;
      const tw = U.outBack(U.inv(0, 0.3, dt), 2.2);   // twist open
      const cx = w.x + w.width / 2, cy = w.y - size * 0.35;
      c.save(); c.globalAlpha = out * U.clamp(dt / 0.08);
      c.translate(cx, cy); c.rotate((1 - U.clamp(tw)) * -0.5); c.scale(Math.max(0.02, tw), 1);
      const x = -w.width / 2, y = size * 0.35;
      c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 14; c.shadowOffsetY = 8;
      c.strokeStyle = w.emph ? C.berry : "#7a1236"; c.lineWidth = size * 0.2; c.strokeText(w.w, x, y);
      c.shadowColor = "transparent";
      c.strokeStyle = "#fff"; c.lineWidth = size * 0.1; c.strokeText(w.w, x, y);
      c.fillStyle = w.emph ? "#ff5f8f" : pat; c.fillText(w.w, x, y);
      if (w.emph) { c.fillStyle = pat; c.globalAlpha *= 0.35; c.fillText(w.w, x, y); c.globalAlpha /= 0.35; }
      c.restore();
      // sugar shine: a highlight strip clipped by a second, inset copy of the text in a layer
      const lw = Math.ceil(w.width + 40), lh = Math.ceil(size * 1.3);
      const Ly = U.layer("bp_candy" + (w.i % 6), lw, lh), lx = Ly.c;
      lx.font = F(size); lx.textBaseline = "alphabetic"; lx.fillStyle = "#fff"; lx.fillText(w.w, 20, size * 1.0);
      lx.globalCompositeOperation = "source-in";
      const g = lx.createLinearGradient(0, size * 0.15, 0, size * 0.65);
      g.addColorStop(0, "rgba(255,255,255,0.75)"); g.addColorStop(0.6, "rgba(255,255,255,0.12)"); g.addColorStop(0.62, "rgba(255,255,255,0)");
      lx.fillStyle = g; lx.fillRect(0, 0, lw, lh);
      c.save(); c.globalAlpha = out * U.clamp(dt / 0.08);
      c.translate(cx, cy); c.rotate((1 - U.clamp(tw)) * -0.5); c.scale(Math.max(0.02, tw), 1);
      c.drawImage(Ly.cv, -w.width / 2 - 20, size * 0.35 - size * 1.0);
      c.restore();
    }
  },
});
