// Podcast Lower Third: a cosy podcast lower third with a round avatar ring and a live waveform driven by the voice.
VFX.style({
  id: "lr-podcast-wave", name: "Podcast Lower Third", bg: "living-room", family: "voice",
  fonts: ["Fraunces", "DM Sans"],
  desc: "A warm podcast lower third: a round portrait whose amber ring breathes with the voice, a scrolling live waveform, and the spoken words in a soft serif.",
  use: "Podcast and interview clips, long-form excerpts and at-home conversations.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const ap = U.outCubic(U.inv(0, 0.45, S.lt));
    const X = 70, Y = 1150, W = 940, H = 300;
    const amp = S.amp();
    c.save(); c.globalAlpha = out * ap; c.translate((1 - ap) * -120, 0);
    // card
    LR.shadow(c, 40, 0.5, 16);
    c.fillStyle = "rgba(28,20,13,0.86)"; U.rr(c, X, Y, W, H, 40); c.fill(); LR.noShadow(c);
    c.save(); U.rr(c, X, Y, W, H, 40); c.clip();
    const g = c.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, "rgba(255,170,80,0.16)"); g.addColorStop(1, "rgba(120,150,110,0.10)");
    c.fillStyle = g; c.fillRect(X, Y, W, H); c.restore();
    c.strokeStyle = "rgba(255,230,200,0.14)"; c.lineWidth = 2; U.rr(c, X, Y, W, H, 40); c.stroke();
    // avatar: live crop of his head
    const ax = X + 100, ay = Y + 110, ar = 62;
    c.save(); c.beginPath(); c.arc(ax, ay, ar, 0, 7); c.clip();
    const hb = S.head, side = Math.max(hb.w, hb.h) * 1.35;
    c.drawImage(S.footage, hb.cx - side / 2, hb.cy - side / 2, side, side, ax - ar, ay - ar, ar * 2, ar * 2);
    c.restore();
    // voice ring
    c.strokeStyle = LR.C.amber; c.lineWidth = 4 + amp * 6;
    c.beginPath(); c.arc(ax, ay, ar + 8 + amp * 10, 0, 7); c.stroke();
    c.strokeStyle = U.rgba(LR.C.amber, 0.25 * amp); c.lineWidth = 2;
    c.beginPath(); c.arc(ax, ay, ar + 26 + amp * 22, 0, 7); c.stroke();
    // live dot + show name
    const tx = X + 210;
    c.fillStyle = "#ff6a3d"; c.globalAlpha = out * ap * (0.6 + 0.4 * Math.sin(S.t * 5)); c.beginPath(); c.arc(tx + 6, Y + 52, 6, 0, 7); c.fill();
    c.globalAlpha = out * ap; c.fillStyle = "rgba(255,244,227,0.7)"; c.font = U.font(20, "DM Sans", 700);
    U.spaced(c, "ON AIR  ·  THE SOFA SESSIONS", tx + 22, Y + 59, 4);
    // words
    const pages = LR.pages(S.words, { max: 6, chars: 26 });
    const pg = LR.pageAt(pages, S.lt);
    if (pg) {
      const F = (s, w) => U.font(s, "Fraunces", w && w.emph ? 700 : 500, w && w.emph ? "italic" : "normal");
      const L = LR.layout(c, pg.words, W - 250, 60, F, 2, 34);
      const lh = L.size * 1.1, y0 = Y + 128 - (L.lines.length - 1) * lh * 0.35;
      L.lines.forEach((ln, li) => ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.16, S.lt); if (k <= 0) return;
        c.globalAlpha = out * ap * k; c.font = F(L.size, w); c.fillStyle = w.emph ? "#ffc17a" : "#fff4e3";
        c.fillText(w.w, tx + w.x, y0 + li * lh + (1 - k) * 8);
      }));
    }
    // scrolling waveform from the real voice envelope (past 2.4 s, newest on the right)
    c.globalAlpha = out * ap;
    const wx0 = X + 40, wx1 = X + W - 40, wy = Y + H - 52, n = 64, bw = (wx1 - wx0) / n;
    for (let i = 0; i < n; i++) {
      const tt = S.t - (n - 1 - i) * 0.04;
      const a = tt < S.t - S.lt ? 0 : S.amp(tt);
      const h = 4 + a * 46;
      c.fillStyle = i > n - 4 ? LR.C.amber : `rgba(255,214,160,${0.35 + 0.5 * (i / n)})`;
      U.rr(c, wx0 + i * bw + 1.5, wy - h / 2, bw - 3, h, 2); c.fill();
    }
    c.restore();
  },
});
