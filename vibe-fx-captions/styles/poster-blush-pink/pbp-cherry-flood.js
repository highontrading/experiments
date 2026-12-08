// Cherry Flood: tall cherry capitals stack on the blush studio; on the key word the wall behind
// the speaker floods cherry red from that word outwards and the type flips to blush.
VFX.style({
  id: "pbp-cherry-flood", name: "Cherry Flood", bg: "blush-pink", family: "inverse", collection: "poster",
  fonts: ["Anton", "Instrument Serif", "Inter"],
  desc: "Tall condensed cherry capitals stack over the blush studio; when the key word lands the whole backdrop behind the speaker floods cherry red from that word and the type flips to pale blush.",
  use: "A turn in the story: the 'but then', the twist, the moment the vibe flips.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Anton", 400);
    const lay = P.cache(`cf-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 960, maxH: 880, max: 300, min: 60, lh: 0.98, gap: 0.14, top: 600, valign: "middle" }));
    let em = lay.items.find(w => w.emph) || lay.items[Math.floor(lay.items.length * 0.6)];
    const ft = lt - em.t0 + 0.05;
    const fr = U.inOut(U.clamp(ft / 0.45)) * 2300;
    const ex = em.x + em.width / 2, ey = em.y - em.size * 0.35;
    if (fr > 0) {
      const L = U.layer("pbp-cf"), g = L.c;
      g.fillStyle = "#c8102e"; g.beginPath(); g.arc(ex, ey, fr, 0, Math.PI * 2); g.fill();
      const v = g.createRadialGradient(540, 800, 200, 540, 900, 1300); v.addColorStop(0, "rgba(255,60,70,0.25)"); v.addColorStop(1, "rgba(60,0,10,0.45)");
      g.globalCompositeOperation = "source-atop"; g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
      // keep the studio's light: multiply the footage luminance back in
      g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.3; g.filter = "grayscale(1) brightness(1.35)"; g.drawImage(S.footage, 0, 0); g.filter = "none"; g.globalAlpha = 1;
      g.globalCompositeOperation = "destination-in"; g.beginPath(); g.arc(ex, ey, fr, 0, Math.PI * 2); g.fill();
      c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
      S.person(c);
    }
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.2)); if (k <= 0) return;
      const inside = Math.hypot(w.x + w.width / 2 - ex, w.y - w.size * 0.35 - ey) < fr;
      c.save(); c.globalAlpha = out * k; c.font = F(w.size);
      c.translate(0, (1 - k) * w.size * 0.25);
      c.beginPath(); c.rect(w.x - 10, w.y - w.size * (0.85 - 0.85 * k) - w.size, w.width + 20, w.size * 1.2); c.clip();
      if (inside) { c.fillStyle = "#6e0414"; c.fillText(w.txt, w.x + w.size * 0.03, w.y + w.size * 0.04); }
      c.fillStyle = inside ? (w === em ? "#fff3e3" : "#ffc9d5") : "#c8102e";
      c.fillText(w.txt, w.x, w.y);
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    const flipped = fr > 1400;
    c.globalAlpha = a; c.fillStyle = flipped ? "#ffd3dc" : C.cherryD; c.font = U.font(44, "Instrument Serif", 400, "italic"); c.textAlign = "left";
    c.fillText("and then it all turned red.", 72, lay.top - 24);
    c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
