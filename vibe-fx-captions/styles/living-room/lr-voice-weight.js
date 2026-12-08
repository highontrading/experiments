// Voice Weight: each word's typeface weight follows how loudly it was said: soft words stay hairline, loud ones go black.
VFX.style({
  id: "lr-voice-weight", name: "Voice Weight", bg: "living-room", family: "voice",
  fonts: ["Fraunces"],
  desc: "A variable serif whose weight is driven by the voice: the word being spoken swells with loudness in real time and keeps the weight it peaked at, so loud words stay bold.",
  use: "Emotional or emphatic speech where how you say it matters as much as what you say.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 5, chars: 24 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const Fw = (s, wt, it) => U.font(s, "Fraunces", Math.round(wt), it ? "italic" : "normal");
    // lay out at the heaviest weight so nothing collides as weights change
    const L = LR.layout(c, pg.words, 900, 124, (s, w) => Fw(s, 900, w && w.emph), 2, 60);
    const lh = L.size * 1.08, cy = 1270, y0 = cy - (L.lines.length - 1) * lh / 2 + L.size * 0.34;
    c.globalAlpha = out * U.smooth(0, 0.35, S.lt);
    LR.glow(c, 540, cy, 640, "14,9,5", 0.55, "source-over");
    c.globalAlpha = 1;
    const act = U.activeIdx(S.words, S.lt);
    L.lines.forEach((ln, li) => {
      const x0 = 540 - ln.width / 2, y = y0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.12, S.lt); if (k <= 0) return;
        const live = S.lt <= w.t1 + 0.05;
        const pk = LR.wordPeak(S, w, S.lt);
        const a = live ? Math.max(S.amp(), pk * 0.8) : pk;
        const wt = 120 + 780 * U.smooth(0.3, 0.95, a);
        const sc = live ? 1 + 0.06 * S.amp() : 1;
        c.save(); c.font = Fw(L.size, wt, w.emph); c.textAlign = "center"; c.globalAlpha = out * k;
        c.translate(x0 + w.x + w.width / 2, y); c.scale(sc, sc);
        LR.shadow(c, 18, 0.6, 2);
        c.fillStyle = w.i === act ? "#fffaf0" : (w.emph ? "#ffc77d" : "rgba(255,244,227,0.9)");
        c.fillText(w.w, 0, 0);
        c.restore();
        // loudness meter under the live word
        if (w.i === act && live) { c.fillStyle = U.rgba(LR.C.amber, out * 0.9); const mw = w.width * U.clamp(S.amp() * 1.2); c.fillRect(x0 + w.x + w.width / 2 - mw / 2, y + 22, mw, 4); }
      });
    });
  },
});
