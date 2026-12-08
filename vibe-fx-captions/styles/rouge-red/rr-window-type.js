// Window Type: the frame goes to solid black; the spoken word is cut out of it as giant windows onto the footage.
VFX.style({
  id: "rr-window-type", name: "Window Type", bg: "rouge-red", family: "inverse",
  fonts: ["Anton"],
  desc: "The whole frame floods with near-black and each spoken word becomes a giant stretched cut-out, a set of windows looking back onto the red studio and the speaker.",
  use: "A dramatic hook or reveal line; the most cinematic way to say one word at a time.",
  needs: [],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    const act = U.activeIdx(S.words, lt + 0.02);
    const fill = U.outCubic(U.inv(0.0, 0.3, lt)) * (1 - U.inCubic(S.outP));
    const L = U.layer("rr-window"), g = L.c;
    g.fillStyle = "#0b0204"; g.fillRect(0, 0, S.W, S.H);
    if (act >= 0) {
      const w = S.words[act];
      const tx = w.w.toUpperCase().replace(/[,.;:!?]$/, "");
      const fontFn = s => U.font(s, "Anton", 400);
      const size = U.fit(g, tx, 940, 560, fontFn, 100);
      g.font = fontFn(size);
      const cap = RR.cap(g), sy = Math.min(1.7, 1000 / cap);
      const k = U.outQuint(U.inv(w.t0 - 0.03, w.t0 + 0.2, lt));
      g.save(); g.globalCompositeOperation = "destination-out";
      g.translate(S.W / 2, 930); g.scale(1 + (1 - k) * 0.12, sy * (1 + (1 - k) * 0.12));
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.globalAlpha = U.clamp(k * 1.5);
      g.fillText(tx, 0, cap / 2);
      g.restore();
    }
    // thin cream frame rule
    g.strokeStyle = U.rgba(K.cream, 0.5); g.lineWidth = 2; g.strokeRect(54, 330, S.W - 108, 1150);
    c.globalAlpha = fill; c.drawImage(L.cv, 0, 0);
  },
});
