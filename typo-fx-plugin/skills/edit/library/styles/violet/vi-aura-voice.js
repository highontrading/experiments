// Voice aura: a neon rim hugs his silhouette and swells with the loudness of the voice; the caption breathes with it.
VFX.style({
  id: "vi-aura-voice", name: "Voice Aura", bg: "violet", family: "voice",
  fonts: ["Outfit"],
  desc: "A neon magenta-to-cyan aura traces his silhouette and swells and brightens with every syllable of the voice, while the spoken word pulses in weight in the caption below.",
  use: "Music, motivational and high-energy voiceovers: the speaker literally glows when he talks.",
  needs: ["cut"],
  render(c, S) {
    const out = 1 - S.outP, inK = U.outCubic(U.inv(0, 0.4, S.lt));
    const a = S.amp();
    const m = S.matte;
    if (m) {
      const A = U.layer("vi-aura", 540, 960);
      const ac = A.c, blur = 6 + a * 22;
      ac.filter = `blur(${blur.toFixed(1)}px)`; ac.drawImage(m, 0, 0, 540, 960); ac.filter = "none";
      ac.globalCompositeOperation = "source-in";
      const g = ac.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, "#ff3fd8"); g.addColorStop(0.5, "#9a5cff"); g.addColorStop(1, "#3ff5ff");
      ac.fillStyle = g; ac.fillRect(0, 0, 540, 960);
      ac.globalCompositeOperation = "source-over";
      c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = out * inK * (0.55 + 0.45 * a);
      c.drawImage(A.cv, 0, 0, 1080, 1920); c.drawImage(A.cv, 0, 0, 1080, 1920);
      c.restore();
      S.person(c);
      // thin bright rim
      const R = U.layer("vi-aura-r", 540, 960); R.c.drawImage(m, 0, 0, 540, 960);
      R.c.globalCompositeOperation = "source-in"; R.c.fillStyle = "#ffd6fa"; R.c.fillRect(0, 0, 540, 960);
      R.c.globalCompositeOperation = "destination-out"; R.c.drawImage(m, 0, 2.5, 540, 958); R.c.globalCompositeOperation = "source-over";
      c.save(); c.globalAlpha = out * inK * (0.3 + 0.7 * a); c.globalCompositeOperation = "lighter"; c.drawImage(R.cv, 0, 0, 1080, 1920); c.restore();
    }
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    if (!pg) return;
    const act = U.activeIdx(S.words, S.lt);
    const F = (s, wt = 600) => U.font(s, "Outfit", wt);
    const b = VI.block(c, pg.words, { font: s => F(s, 800), size: 104, maxW: 900, maxLines: 2, lh: 1.08, cy: VI.capY(S, 1260) });
    c.save(); c.textBaseline = "alphabetic"; c.textAlign = "center";
    VI.allWords(b).forEach(w => {
      const k = U.outCubic(U.wordIn(w, S.lt, 0.18)); if (k <= 0) return;
      const on = w.i === act;
      const wt = on ? Math.round(300 + 600 * U.clamp(a * 1.3)) : 300;
      c.font = F(b.size, wt);
      c.globalAlpha = out * k;
      c.shadowColor = on ? "#ff3fd8" : "rgba(0,0,0,0.5)"; c.shadowBlur = on ? 10 + 40 * a : 14;
      c.fillStyle = on ? "#ffffff" : "#e6dcff";
      c.fillText(w.w, w.cx, w.y);
    });
    c.restore();
  },
});
