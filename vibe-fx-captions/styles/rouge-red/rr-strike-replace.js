// Strike & Replace: every new word strikes out the one before it with a blood-red bar and takes its place.
VFX.style({
  id: "rr-strike-replace", name: "Strike Replace", bg: "rouge-red", family: "emphasis",
  fonts: ["Abril Fatface", "Inter"],
  desc: "One fat Didone word at a time; as the next word lands, the previous one drops below, shrinks and is struck through with a blood-red bar.",
  use: "Myth-busting and 'not this, but this' reels, corrections, before/after statements.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const act = U.activeIdx(S.words, lt + 0.02); if (act < 0) return;
    const a = RR.out(S), base = 1250;
    const fontFn = s => U.font(s, "Abril Fatface", 400);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    RR.scrim(c, S.W / 2, base + 30, 640, 240, 0.4 * RR.out(S) * U.smooth(0.1, 0.4, lt));
    // previous words (up to 2) stacked above, struck
    for (let back = 2; back >= 1; back--) {
      const j = act - back; if (j < 0) continue;
      const w = S.words[j], nxt = S.words[j + 1];
      const k = U.outCubic(U.inv(nxt.t0 - 0.02, nxt.t0 + 0.22, lt));        // move from big slot up
      const k2 = back === 2 ? U.outCubic(U.inv(S.words[j + 2].t0 - 0.02, S.words[j + 2].t0 + 0.22, lt)) : 0;
      const sz0 = U.fit(c, w.w, 900, 190, fontFn, 70);
      const sz = U.lerp(sz0, 72, k) * U.lerp(1, 0.78, k2);
      c.font = fontFn(sz);
      const cap = RR.cap(c), tw = c.measureText(w.w).width;
      const y = U.lerp(base, base + 150, k) + k2 * 76;
      c.globalAlpha = a * U.lerp(1, 0.78, k) * (1 - k2 * 0.65);
      c.fillStyle = K.cream; c.shadowColor = "rgba(10,0,2,0.55)"; c.shadowBlur = 16;
      c.fillText(w.w, S.W / 2, y); c.shadowBlur = 0;
      const sk = U.outQuint(U.inv(nxt.t0 + 0.04, nxt.t0 + 0.26, lt));
      if (sk > 0) {
        c.fillStyle = K.blood;
        const sh = Math.max(7, sz * 0.12);
        c.save(); c.translate(S.W / 2 - tw / 2 - 12, y - cap * 0.42); c.rotate(-0.04);
        c.fillRect(0, -sh / 2, (tw + 24) * sk, sh); c.restore();
      }
    }
    // current word, big
    const w = S.words[act];
    const sz = U.fit(c, w.w, 900, 190, fontFn, 70);
    c.font = fontFn(sz);
    const e = U.outBack(U.inv(w.t0 - 0.03, w.t0 + 0.2, lt), 1.4);
    c.globalAlpha = a * U.clamp(e * 2);
    c.save(); c.translate(S.W / 2, base + (1 - e) * 60);
    c.fillStyle = w.emph ? K.champ : K.cream; c.shadowColor = "rgba(10,0,2,0.6)"; c.shadowBlur = 24; c.shadowOffsetY = 6;
    c.fillText(w.w, 0, 0); c.restore();
  },
});
