// RGB split glitch: the line sits with a faint chromatic split; every new word lands in a burst of sliced, channel-separated glitch.
VFX.style({
  id: "vi-rgb-glitch", name: "RGB Glitch", bg: "violet", family: "emphasis",
  fonts: ["Syne", "JetBrains Mono"],
  desc: "Bold grotesk words land in a burst of horizontal slice displacement and cyan / magenta channel split, then settle with a faint chromatic fringe.",
  use: "Tech, gaming and edgy creator content: the spoken word hits like a corrupted signal.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 18 });
    if (!pg) return;
    const F = s => U.font(s, "Syne", 800);
    const b = VI.block(c, pg.words, { font: F, size: 124, maxW: 900, maxLines: 2, lh: 1.0, cy: VI.capY(S, 1230), upper: true });
    const out = 1 - S.outP, sz = b.size;
    const bandY = Math.floor(b.top - 60), bandH = Math.ceil(b.bottom - b.top + 120);
    const ws = VI.allWords(b).filter(w => S.lt >= w.t0 - 0.02);
    const act = U.activeIdx(S.words, S.lt);
    // glitch energy: strongest right at each word onset
    let burst = 0; ws.forEach(w => { burst = Math.max(burst, 1 - U.inv(w.t0 - 0.02, w.t0 + 0.26, S.lt)); });
    const fr = Math.floor(S.lt * 24);
    const paint = (lc, col) => {
      lc.font = F(sz); lc.textBaseline = "alphabetic";
      ws.forEach(w => { lc.fillStyle = col(w); lc.fillText(w.w, w.x, w.y - bandY); });
    };
    const R = U.layer("vi-glitch-r", 1080, bandH), G = U.layer("vi-glitch-g", 1080, bandH), Wt = U.layer("vi-glitch-w", 1080, bandH);
    paint(R.c, () => "#ff2bd6"); paint(G.c, () => "#2bf0ff");
    paint(Wt.c, w => (w.i === act ? "#ffffff" : "#efe9ff"));
    const split = 3 + burst * 22;
    const drawSliced = (cv, dx, amt) => {
      const n = 14, h = bandH / n;
      for (let i = 0; i < n; i++) {
        const r = U.hash(i * 11.7 + fr * 3.3 + S.seed);
        const off = amt > 0.05 && r > 0.55 ? (U.hash(i + fr * 7.1) - 0.5) * 120 * amt : 0;
        c.drawImage(cv, 0, i * h, 1080, h, dx + off, bandY + i * h, 1080, h);
      }
    };
    c.save(); c.globalAlpha = out;
    // soft dark shadow for legibility
    c.save(); c.globalAlpha = out * 0.7; c.filter = "blur(16px) brightness(0)"; c.drawImage(Wt.cv, 0, bandY + 10); c.restore();
    c.globalCompositeOperation = "lighter";
    drawSliced(R.cv, -split, burst); drawSliced(G.cv, split, burst);
    c.globalCompositeOperation = "source-over";
    drawSliced(Wt.cv, 0, burst * 0.6);
    // scanline flecks during burst
    if (burst > 0.1) {
      for (let i = 0; i < 6; i++) {
        const y = bandY + U.hash(i * 5.1 + fr) * bandH, w = 80 + U.hash(i + fr * 1.3) * 400, x = U.hash(i * 2.7 + fr) * (1080 - w);
        c.fillStyle = i % 2 ? `rgba(43,240,255,${0.7 * burst})` : `rgba(255,43,214,${0.7 * burst})`; c.fillRect(x, y, w, 3 + U.hash(i + fr) * 6);
      }
    }
    // tiny mono tag under the active word
    const aw = ws.find(w => w.i === act);
    if (aw) {
      c.font = U.font(24, "JetBrains Mono", 500); c.fillStyle = "rgba(43,240,255,0.85)"; c.textAlign = "left";
      U.spaced(c, "ERR_0x" + (Math.floor(U.hash(act + S.seed) * 65535)).toString(16).toUpperCase().padStart(4, "0"), aw.x, aw.y + sz * 0.32, 2);
    }
    c.restore();
  },
});
