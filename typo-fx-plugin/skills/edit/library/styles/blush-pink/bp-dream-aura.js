// Dream Aura: the speaker is backlit by a breathing lilac-and-rose aura traced from his own
// silhouette, while huge pearly script words float up through the glow.
VFX.style({
  id: "bp-dream-aura", name: "Dream Aura", bg: "blush-pink", family: "person",
  fonts: ["Ballet"],
  desc: "A breathing lilac-and-rose aura glows out from the speaker's silhouette while huge pearly script words float up through the light.",
  use: "Manifesting, affirmations, dreamy and spiritual or self-love content.",
  needs: ["cut"],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const inA = U.outCubic(U.inv(0, 0.6, lt)) * out;
    // aura: blurred, tinted copy of the matte, at quarter res
    if (S.matte) {
      const A = U.layer("bp_aura", 270, 480);
      const br = 1 + 0.08 * Math.sin(S.t * 2.4);
      A.c.filter = "blur(10px)";
      A.c.translate(135, 240); A.c.scale(br, br); A.c.translate(-135, -240);
      A.c.drawImage(S.matte, 0, 0, 270, 480);
      A.c.setTransform(1, 0, 0, 1, 0, 0); A.c.filter = "blur(4px)"; A.c.drawImage(S.matte, 0, 0, 270, 480); A.c.filter = "none";
      A.c.globalCompositeOperation = "source-in";
      const g = A.c.createLinearGradient(0, 0, 270, 480);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.4, "#e6d4ff"); g.addColorStop(1, "#ffb6cf");
      A.c.fillStyle = g; A.c.fillRect(0, 0, 270, 480);
      c.save(); c.globalAlpha = 0.95 * inA; c.globalCompositeOperation = "screen"; c.drawImage(A.cv, 0, 0, 1080, 1920);
      c.globalAlpha = 0.6 * inA; c.drawImage(A.cv, 0, 0, 1080, 1920); c.restore();
    }
    S.person(c);
    // words float in the glow, in front of the speaker
    const F = s => U.font(s, "Ballet", 400);
    const size = BP.fitWords(c, S.words, 900, 200, F, 80);
    const L = BP.page(c, S, { max: 3, chars: 14, font: F(size), maxW: 900, lh: size * 0.95, cy: 1220 });
    if (L) {
      c.font = F(size); c.textBaseline = "alphabetic";
      for (const w of L.items) {
        const a = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.35, lt)); if (a <= 0) continue;
        c.save(); c.globalAlpha = out * a;
        c.translate(0, (1 - a) * 40 + Math.sin(S.t * 1.5 + w.i) * 5);
        c.shadowColor = "rgba(80,30,120,0.85)"; c.shadowBlur = 18; c.shadowOffsetY = 3;
        c.fillStyle = w.emph ? "#ffe0ec" : "#fffaff"; c.fillText(w.w, w.x, w.y);
        c.shadowOffsetY = 0; c.shadowColor = "rgba(255,255,255,0.9)"; c.shadowBlur = 8; c.fillText(w.w, w.x, w.y);
        c.restore();
      }
    }
    // a few motes of light
    for (let j = 0; j < 10; j++) {
      const sd = j * 5.7;
      const x = S.body.cx + U.rnd(sd, -360, 360) + Math.sin(S.t + j) * 20;
      const y = 1500 - ((S.t * U.rnd(sd + 1, 30, 70) + U.rnd(sd + 2, 0, 1100)) % 1100);
      const tw = 0.4 + 0.6 * Math.max(0, Math.sin(S.t * 3 + j));
      BP.sparkle(c, x, y, 10 * tw * inA, "rgba(255,255,255,0.95)", j);
    }
  },
});
