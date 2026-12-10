// Keynote gradient: launch-event typography: big left-aligned words blur up into focus, filled with one sweeping violet-pink-amber gradient.
VFX.style({
  id: "vi-keynote", name: "Keynote Gradient", bg: "violet", family: "layout",
  fonts: ["Geist"],
  desc: "Product-keynote typography: big, tightly set left-aligned words blur up into focus one by one, all filled with a single slow-sweeping violet-to-pink-to-amber gradient.",
  use: "Product launches, feature announcements and 'introducing' moments.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 5, chars: 22 });
    if (!pg) return;
    const F = s => U.font(s, "Geist", 700);
    const b = VI.block(c, pg.words, { font: F, size: 124, maxW: 880, maxLines: 3, lh: 1.0, cx: 92, cy: VI.capY(S, 1230), align: "left", track: -0.04, gap: 0.24 });
    const sz = b.size, out = 1 - S.outP;
    const T = U.layer("vi-key");
    const tc = T.c; tc.font = F(sz); tc.letterSpacing = (-0.04 * sz) + "px"; tc.textBaseline = "alphabetic";
    VI.allWords(b).forEach(w => {
      const k = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.4, S.lt)); if (k <= 0) return;
      tc.save(); tc.globalAlpha = k; const bl = (1 - k) * 18; tc.filter = bl > 0.3 ? `blur(${bl.toFixed(1)}px)` : "none";
      tc.fillStyle = "#fff"; tc.fillText(w.w, w.x, w.y + (1 - k) * sz * 0.3); tc.restore();
    });
    tc.globalCompositeOperation = "source-in";
    const sh = Math.sin(S.t * 0.4) * 300;
    const g = tc.createLinearGradient(60 + sh, b.top, 1000 + sh, b.bottom + 80);
    g.addColorStop(0, "#b9a4ff"); g.addColorStop(0.35, "#e79bff"); g.addColorStop(0.65, "#ff7ab6"); g.addColorStop(1, "#ffc27a");
    tc.fillStyle = g; tc.fillRect(0, 0, 1080, 1920); tc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out;
    c.save(); c.filter = "blur(22px) brightness(0)"; c.globalAlpha = out * 0.55; c.drawImage(T.cv, 0, 10); c.restore();
    c.drawImage(T.cv, 0, 0);
    c.restore();
  },
});
