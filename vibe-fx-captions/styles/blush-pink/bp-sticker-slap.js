// Sticker Slap: every word is a die-cut vinyl sticker that slaps down onto the frame at a
// jaunty angle, its shadow tightening as it lands.
VFX.style({
  id: "bp-sticker-slap", name: "Sticker Slap", bg: "blush-pink", family: "kinetic",
  fonts: ["Bagel Fat One"],
  desc: "Each word is a chunky die-cut sticker with a thick white border that slaps onto the frame at its own angle, shadow snapping tight on impact.",
  use: "Playful lists, product names and upbeat hooks.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Bagel Fat One", 400);
    const size = BP.fitWords(c, S.words, 760, 128, F, 60);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 780, lh: size * 1.12, cy: 1180, gap: size * 0.32 });
    if (!L) return;
    const fills = [C.rasp, C.berry, "#e8607f"];
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.04; if (dt <= 0) continue;
      const k = U.outCubic(dt / 0.16);             // fall onto the surface
      const settle = U.spring(dt - 0.12, 26, 0.35);  // little impact wobble
      const sc = U.lerp(1.7, 1, k) * (dt > 0.12 ? 1 + (1 - settle) * -0.06 : 1);
      const rot = U.rnd(S.seed * 9 + w.i * 3.7, -0.13, 0.13);
      const lift = 1 - k;
      const cx = w.x + w.width / 2, cy = w.y - size * 0.35;
      // build the sticker in a small offscreen layer (so the gloss can use source-atop)
      const pad = size * 0.5, lw = Math.ceil(w.width + pad * 2), lhh = Math.ceil(size * 1.9);
      const Ly = U.layer("bp_slap" + (w.i % 6), lw, lhh), x = Ly.c;
      x.font = F(size); x.textBaseline = "alphabetic"; x.lineJoin = "round";
      const by = size * 1.25;
      x.strokeStyle = "#fff"; x.lineWidth = size * 0.26; x.strokeText(w.w, pad, by);
      x.fillStyle = w.emph ? C.cherry : fills[(w.i + S.seed) % 3]; x.fillText(w.w, pad, by);
      x.globalCompositeOperation = "source-atop";
      const g = x.createLinearGradient(0, by - size * 0.85, 0, by - size * 0.1);
      g.addColorStop(0, "rgba(255,255,255,0.4)"); g.addColorStop(0.55, "rgba(255,255,255,0.1)"); g.addColorStop(0.56, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(pad - size * 0.05, 0, w.width + size * 0.1, lhh);
      c.save(); c.globalAlpha = out * U.clamp(dt / 0.06);
      c.translate(cx, cy); c.rotate(rot + lift * 0.25); c.scale(sc, sc);
      c.shadowColor = `rgba(74,16,38,${0.18 + 0.14 * k})`; c.shadowBlur = 8 + lift * 40; c.shadowOffsetY = 5 + lift * 40; c.shadowOffsetX = 2 + lift * 14;
      c.drawImage(Ly.cv, -w.width / 2 - pad, size * 0.35 - by);
      c.restore();
    }
  },
});
