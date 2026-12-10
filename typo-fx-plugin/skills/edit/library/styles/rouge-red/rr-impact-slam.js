// Impact Slam: one word at a time, as wide as the frame, slammed in with overshoot and a camera shake.
VFX.style({
  id: "rr-impact-slam", name: "Impact Slam", bg: "rouge-red", family: "kinetic",
  fonts: ["Anton"],
  desc: "Each spoken word slams in alone at frame width, overshooting from huge, with a hard camera shake and a smear trail; key words flip to black on cream.",
  use: "Hooks and hype lines where every single word should hit like a drum.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const act = U.activeIdx(S.words, lt + 0.02); if (act < 0) return;
    const w = S.words[act];
    const fontFn = s => U.font(s, "Anton", 400);
    const txt = w.w.toUpperCase().replace(/[,.;:]$/, "");
    const size = U.fit(c, txt, 900, 420, fontFn, 90);
    c.font = fontFn(size);
    const cap = RR.cap(c), tw = c.measureText(txt).width;
    const k = U.inv(w.t0 - 0.02, w.t0 + 0.1, lt);
    const sc = U.lerp(2.3, 1, U.outCubic(k)) * (1 + 0.04 * U.pulse(lt, w.t0 + 0.1, 0.18));
    const hits = S.words.map(x => x.t0 + 0.08);
    const [dx, dy] = RR.shake(lt, hits, 22, 0.26, S.seed);
    // shake the footage too: redraw it offset
    if (Math.abs(dx) + Math.abs(dy) > 0.5) { c.drawImage(S.footage, dx * 0.6, dy * 0.6); }
    const cy = 1300;
    const a = RR.out(S) * U.clamp(k * 3);
    c.globalAlpha = a; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.translate(S.W / 2 + dx, cy + dy); c.scale(sc, sc);
    const emph = w.emph;
    if (emph) {
      c.fillStyle = K.cream; c.fillRect(-tw / 2 - size * 0.12, -cap - size * 0.12, tw + size * 0.24, cap + size * 0.24);
      c.fillStyle = K.ink; c.fillText(txt, 0, 0);
    } else {
      // smear trail (ghost copies) during the slam
      if (k < 1) { for (let g = 3; g >= 1; g--) { c.globalAlpha = a * 0.12 * (1 - k); c.fillStyle = K.cream; c.save(); c.scale(1 + g * 0.12 * (1 - k), 1 + g * 0.12 * (1 - k)); c.fillText(txt, 0, 0); c.restore(); } }
      c.globalAlpha = a;
      c.shadowColor = "rgba(15,0,3,0.7)"; c.shadowBlur = 40; c.shadowOffsetY = 10;
      c.fillStyle = K.cream; c.fillText(txt, 0, 0);
    }
  },
});
