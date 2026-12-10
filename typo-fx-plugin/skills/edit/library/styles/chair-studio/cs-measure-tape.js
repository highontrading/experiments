// Measure tape: words ride a scrolling ruler strip above the head; the spoken word stops at an orange needle.
VFX.style({
  id: "cs-measure-tape", name: "Measure Tape", bg: "chair-studio", family: "kinetic",
  fonts: ["Inter", "IBM Plex Mono"],
  desc: "A millimetre ruler slides sideways across the top of the frame and each spoken word lands under a fixed orange needle, past words drifting off.",
  use: "Step-by-step or progress content; anything about measuring, comparing or getting it exact.",
  needs: [],
  render(c, S) {
    const head = CS.head(S), ex = CS.exit(S);
    const size = 66, gap = 64;
    c.font = U.font(size, "Inter", 500);
    // word positions along the tape (in tape units = px)
    let x = 0; const pos = S.words.map(w => { c.font = U.font(size, "Inter", w.emph ? 700 : 500); const wd = c.measureText(w.w).width; const p = { w, x, wd }; x += wd + gap; return p; });
    const act = Math.max(0, CS.act(S));
    const needle = 540;
    // tape offset: active word centre at needle, eased transitions
    let off = pos[0].x + pos[0].wd / 2;
    for (let i = 1; i <= act; i++) { const m = U.inOut(U.inv(pos[i].w.t0 - 0.12, pos[i].w.t0 + 0.16, S.lt)); off = U.lerp(off, pos[i].x + pos[i].wd / 2, m); }
    const base = U.clamp(head.y0 - 110, 430, 520);
    const ty = base + 26;   // tape top
    const a0 = U.smooth(0, 0.35, S.lt) * ex;
    c.save(); c.globalAlpha = a0;
    // tape body
    c.fillStyle = "rgba(245,243,239,0.72)"; c.fillRect(0, ty, S.W, 54);
    c.fillStyle = CS.ink; c.fillRect(0, ty, S.W, 1.5); c.fillRect(0, ty + 54, S.W, 1);
    // ticks: 1 unit = 6px
    const unit = 6, start = Math.floor((off - needle) / unit) - 1;
    for (let u = start; u < start + S.W / unit + 2; u++) {
      const sx = needle + u * unit - off; const big = u % 10 === 0, mid = u % 5 === 0;
      c.fillRect(sx, ty, 1.2, big ? 26 : mid ? 17 : 9);
      if (big) { c.font = U.font(14, "IBM Plex Mono", 500); c.fillText(String(u / 10), sx + 4, ty + 46); }
    }
    c.restore();
    // words
    c.textBaseline = "alphabetic";
    pos.forEach((p, i) => {
      if (!CS.seen(p.w, S, 0.05)) return;
      const sx = needle + p.x - off;
      if (sx > S.W || sx + p.wd < 0) return;
      const a = U.outCubic(U.inv(p.w.t0 - 0.05, p.w.t0 + 0.15, S.lt));
      const fade = U.clamp(1 - Math.abs(sx + p.wd / 2 - needle) / 700);
      c.globalAlpha = a * ex * (0.25 + 0.75 * fade);
      c.font = U.font(size, "Inter", p.w.emph ? 700 : 500); c.fillStyle = p.w.emph ? CS.walnut : CS.ink;
      c.fillText(p.w.w, sx, base);
    });
    // needle
    c.globalAlpha = a0; c.fillStyle = CS.orange;
    c.fillRect(needle - 1.5, ty - 6, 3, 66);
    c.beginPath(); c.moveTo(needle - 9, ty - 14); c.lineTo(needle + 9, ty - 14); c.lineTo(needle, ty - 3); c.fill();
    if (S.matte) S.person(c);
  },
});
