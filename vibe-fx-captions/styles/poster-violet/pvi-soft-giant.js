// Soft Giant: the word being spoken looms behind him as a giant, out-of-focus glowing gradient
// word (shallow depth of field); the line builds crisp and small in italic serif in front.
VFX.style({
  id: "pvi-soft-giant", name: "Soft Giant", bg: "violet", collection: "poster", family: "emphasis",
  fonts: ["Unbounded", "Instrument Serif"],
  desc: "The word being spoken swells behind him as a giant, dreamy out-of-focus gradient word in lavender, pink and tangerine, like a light out of focus, while the full line sets itself crisp and small in italic serif in front.",
  use: "Calm, reflective lines where one word should hang in the air.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const act = U.activeIdx(S.words, S.lt);
    // the giant soft word(s): current fades in, previous fades out
    const giant = (w, a, ph) => {
      if (!w || a <= 0) return;
      const t = w.w.toUpperCase().replace(/[.,!?;:]/g, "");
      const F = s => U.font(s, "Unbounded", 900);
      const sz = U.fit(c, t, 1150, 620, F, 120);
      c.save(); c.font = F(sz); c.textAlign = "center"; c.textBaseline = "middle"; c.letterSpacing = (-0.05 * sz) + "px";
      const y = S.head.cy + 260;
      const g = c.createLinearGradient(0, y - sz * 0.5, 0, y + sz * 0.5);
      if (w.emph) { g.addColorStop(0, "#fbffb0"); g.addColorStop(0.5, C.acid); g.addColorStop(1, C.mint); }
      else { g.addColorStop(0, "#e6dcff"); g.addColorStop(0.5, "#ff8fcf"); g.addColorStop(1, "#ff9a4a"); }
      c.fillStyle = g; c.globalAlpha = a * out;
      const bl = (w.emph ? 10 : 22) + 30 * (1 - U.outCubic(U.clamp(ph / 0.5)));
      c.filter = `blur(${bl}px)`;
      const s = 0.9 + 0.1 * U.outCubic(U.clamp(ph / 0.6));
      c.translate(540, y); c.scale(s, s);
      c.fillText(t, 0, 0);
      c.globalCompositeOperation = "screen"; c.globalAlpha = a * out * 0.5; c.filter = `blur(${bl * 2.5}px)`; c.fillText(t, 0, 0);
      c.restore();
    };
    c.save(); c.fillStyle = "rgba(16,8,48,0.25)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    if (act >= 0) {
      const w = S.words[act], ph = S.lt - w.t0;
      const prev = S.words[act - 1];
      if (prev) giant(prev, 1 - U.clamp(ph / 0.25), ph + 1);
      giant(w, U.clamp(ph / 0.2), ph);
    }
    S.person(c);
    // crisp line in front, lower third, building word by word
    const F = (s, w) => U.font(s, "Instrument Serif", 400, "italic");
    const G = PVI.stack(c, S.words, { id: "sgt", font: F, maxW: 860, maxH: 300, maxSize: 96, lh: 1.02, top: 1170, gap: 0.26, capH: 0.68 });
    c.save(); c.textBaseline = "alphabetic"; c.shadowColor = "rgba(8,3,30,0.7)"; c.shadowBlur = 18;
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.25); if (k <= 0) return;
      c.font = F(w.size); c.globalAlpha = out * k;
      c.fillStyle = w.i === act ? "#ffffff" : (w.emph ? C.acid : "rgba(236,228,255,0.78)");
      c.fillText(w.w, w.x, w.base + (1 - U.outCubic(k)) * 14);
    });
    c.restore();
    // hairline + tiny meta
    c.save(); c.globalAlpha = 0.6 * out; c.strokeStyle = C.lilac; c.lineWidth = 1.5; c.beginPath(); c.moveTo(380, G.top - 34); c.lineTo(700, G.top - 34); c.stroke(); c.restore();
    PVI.grain(c, S, 0.16);
  },
});
