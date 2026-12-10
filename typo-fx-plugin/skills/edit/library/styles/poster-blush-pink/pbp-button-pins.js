// Button Pins: the line is printed on a cluster of glossy pinback badges pinned onto the speaker's
// tee, each one clicking on with a tilt, a curved metal rim and a real drop shadow.
VFX.style({
  id: "pbp-button-pins", name: "Button Pins", bg: "blush-pink", family: "person", collection: "poster",
  fonts: ["Lilita One", "Yellowtail", "Inter"],
  desc: "Phrases are printed on glossy pinback buttons in cherry, butter, mint and lilac that click onto the speaker's tee one after another, each with a curled metal rim, a glare and a soft drop shadow.",
  use: "Opinions, hot takes, badges of honour and merch or community shout-outs.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const B = S.body, H = S.head;
    const n = pages.length;
    const COL = [["#e8203f", "#fff4e4"], ["#ffd45e", "#4b2516"], ["#a6e6cb", "#4b2516"], ["#cbb5f5", "#3b0f22"], ["#ff8cc0", "#fff"], ["#fff4e4", "#d3112e"]];
    const cx = B.cx, cy = H.y1 + (B.y1 - H.y1) * 0.3;
    const R = n <= 2 ? 210 : n <= 4 ? 185 : 160;
    pages.forEach((pg, i) => {
      const t = lt - pg.t0 + 0.06; if (t <= 0) return;
      const SL = [[-0.42, 0.16], [0.4, 0.3], [-0.3, 0.56], [0.36, 0.72], [-0.4, 0.95], [0.3, 1.1]];
      const sl = SL[i % SL.length], bw = Math.max(420, B.w);
      const x = U.clamp(cx + sl[0] * bw, R + 30, 1050 - R), y = U.clamp(H.y1 + R * 0.9 + sl[1] * (1440 - H.y1 - R * 1.8) / 1.1, H.y1 + R * 0.8, 1460 - R);
      const r = R * (0.88 + 0.24 * U.hash(i * 3.3 + S.seed));
      const tilt = (U.hash(i * 5.1) - 0.5) * 0.5;
      const k = U.clamp(t / 0.18), sq = k < 1 ? 1.25 - 0.25 * k : 1 + Math.sin((t - 0.18) * 30) * Math.exp(-(t - 0.18) * 12) * 0.04;
      const [bg, ink] = pg.words.some(w => w.emph) ? COL[0] : COL[(i + 1 + S.seed) % COL.length];
      c.save(); c.globalAlpha = out * U.clamp(k * 3); c.translate(x, y); c.rotate(tilt); c.scale(sq, sq);
      // shadow on the tee
      c.fillStyle = "rgba(60,30,30,0.32)"; c.filter = "blur(10px)"; c.beginPath(); c.ellipse(10, 16, r, r * 0.98, 0, 0, Math.PI * 2); c.fill(); c.filter = "none";
      // rim
      const rg = c.createLinearGradient(-r, -r, r, r); rg.addColorStop(0, "#f2f2f5"); rg.addColorStop(0.5, "#9a9aa6"); rg.addColorStop(1, "#5d5d68");
      c.fillStyle = rg; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = bg; c.beginPath(); c.arc(0, 0, r * 0.94, 0, Math.PI * 2); c.fill();
      // printed ring + text
      c.strokeStyle = U.rgba(ink.length === 7 ? ink : "#ffffff", 0.5); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * 0.8, 0, Math.PI * 2); c.stroke();
      const lines = (() => { c.font = U.font(r * 0.34, "Lilita One", 400); return U.lines(c, pg.words.map(w => ({ ...w, w: w.w.toUpperCase() })), r * 1.3); })();
      const fs = Math.min(r * 0.42, r * 1.5 / Math.max(1, lines.length * 1.05));
      lines.forEach((ln, li) => {
        const txt = ln.words.map(w => w.w).join(" ");
        const s2 = U.fit(c, txt, r * 1.4, fs, s => U.font(s, "Lilita One", 400), 18);
        c.font = U.font(s2, "Lilita One", 400); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = ink;
        const yy = (li - (lines.length - 1) / 2) * fs * 1.0;
        ln.words.forEach(() => {});
        const vis = ln.words.filter(w => lt >= w.t0 - 0.05).map(w => w.w).join(" ");
        c.fillText(vis, -(c.measureText(txt).width - c.measureText(vis).width) / 2, yy);
      });
      // glare
      const gg = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.05, -r * 0.3, -r * 0.4, r * 0.9);
      gg.addColorStop(0, "rgba(255,255,255,0.55)"); gg.addColorStop(0.5, "rgba(255,255,255,0.08)"); gg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = gg; c.beginPath(); c.arc(0, 0, r * 0.94, 0, Math.PI * 2); c.fill();
      c.restore();
    });
    P.grain(c, S, 0.05);
  },
});
