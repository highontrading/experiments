// Loud Type: ultra-condensed words whose height is set by how loud each one was said.
VFX.style({
  id: "prr-loud-type", name: "Loud Type", bg: "rouge-red", family: "voice", collection: "poster",
  fonts: ["Six Caps", "Inter"],
  desc: "Every word is set in ultra-condensed poster type standing on a shared baseline, and its height is driven by the voice: it grows while spoken and freezes at its loudest, so the line ends as a skyline of how it was said.",
  use: "Rants, chants and passionate delivery: when the emphasis in your voice should be visible.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const base0 = S.t - S.lt;
    const fontFn = s => U.font(s, "Six Caps", 400);
    const words = PRR.up(S.words);
    // peak loudness per word, sampled deterministically from the voice envelope
    const peak = w => { let m = 0; const t1 = Math.min(lt, w.t1 + 0.05); for (let t = w.t0; t <= t1; t += 0.03) m = Math.max(m, S.amp(base0 + t)); return m; };
    const BASE = 210;
    c.font = fontFn(100);
    const wid = w => c.measureText(w.w).width / 100 * BASE * 0.95;
    // rows of words fitting 960 at base height
    const rows = []; let cur = [], cw = 0;
    words.forEach(w => { const ww = wid(w); if (cur.length && cw + 44 + ww > 960) { rows.push({ ws: cur, w: cw }); cur = []; cw = 0; } cur.push({ w, x: cur.length ? cw + 44 : 0, ww }); cw = (cur.length > 1 ? cw + 44 : 0) + ww; });
    if (cur.length) rows.push({ ws: cur, w: cw });
    const rowH = 330, bottom = 1470, top = bottom - rows.length * rowH;
    c.save(); c.globalAlpha = out;
    // meter ticks
    c.fillStyle = "rgba(247,239,223,0.5)";
    rows.forEach((r, ri) => { const yb = top + (ri + 1) * rowH - 20; for (let i = 0; i < 12; i++) c.fillRect(56, yb - i * 24, i % 4 ? 10 : 22, 2); });
    c.font = U.font(18, "Inter", 800); c.letterSpacing = "5px"; c.fillText("dB", 56, top - 6); c.letterSpacing = "0px";
    rows.forEach((r, ri) => {
      const yb = top + (ri + 1) * rowH - 20, x0 = S.W / 2 - r.w / 2 + 20;
      r.ws.forEach(({ w, x, ww }) => {
        if (!PRR.on(w, lt)) return;
        const k = U.outCubic(PRR.k(w, lt, 0.15));
        const live = lt <= w.t1 + 0.05 ? S.amp() : 0;
        const pk = Math.max(peak(w), live);
        const h = U.lerp(0.45, 1.25, U.clamp(pk)) * k;   // vertical scale
        c.save(); c.translate(x0 + x, yb); c.scale(1, h);
        c.font = fontFn(BASE);
        c.lineJoin = "round"; c.lineWidth = 10 / Math.max(0.4, h); c.strokeStyle = "rgba(10,2,4,0.85)"; c.strokeText(w.w, 0, 0); c.fillStyle = "rgba(10,2,4,0.6)"; c.fillText(w.w, 6, 5);
        c.fillStyle = w.emph ? K.acid : K.bone; c.fillText(w.w, 0, 0);
        c.restore();
      });
      c.fillStyle = "rgba(247,239,223,0.6)"; c.fillRect(70, yb + 6, 940, 3);
    });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
