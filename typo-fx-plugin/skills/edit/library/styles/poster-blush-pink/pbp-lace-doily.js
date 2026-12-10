// Lace Doily: a cream paper lace doily spins in like a valentine and the line is set on it as a
// love-note lockup: tiny tracked caps, flowing script and a cherry serif.
VFX.style({
  id: "pbp-lace-doily", name: "Lace Doily", bg: "blush-pink", family: "format", collection: "poster",
  fonts: ["Pinyon Script", "Bodoni Moda", "Inter"],
  desc: "A die-cut cream paper lace doily spins in over the frame like a vintage valentine, and the line is set on it as a love-note lockup in flowing script, tracked caps and a cherry Bodoni key word.",
  use: "Romantic, vintage, wedding and 'dear diary' messages.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const R = 470, cx = 540, cy = Math.max(S.head.y1 + R * 0.75, 1000);
    const doily = P.cache("doily", () => {
      const n = R * 2 + 40, cv = P.canvas(n, n), g = cv.getContext("2d"), o = n / 2;
      g.translate(o, o);
      // scalloped outer edge
      g.beginPath(); const sc = 48;
      for (let i = 0; i <= sc; i++) { const a = i / sc * Math.PI * 2; g.arc(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18), 2 * Math.PI * R / sc * 0.55, a - Math.PI / 2, a + Math.PI / 2); }
      g.closePath(); g.fillStyle = "#fff8ef"; g.fill();
      g.globalCompositeOperation = "destination-out";
      // rings of cut-outs
      const ring = (r, k, sz, shape) => { for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2; g.save(); g.rotate(a); g.translate(r, 0); g.beginPath(); if (shape === "petal") g.ellipse(0, 0, sz * 1.6, sz * 0.6, 0, 0, Math.PI * 2); else if (shape === "heart") { g.rotate(Math.PI / 2); P.heartPath(g, 0, 0, sz); } else g.arc(0, 0, sz, 0, Math.PI * 2); g.fill(); g.restore(); } };
      ring(R - 40, 48, 6, "dot"); ring(R - 75, 36, 12, "petal"); ring(R - 112, 30, 9, "heart"); ring(R - 140, 60, 3.5, "dot");
      g.globalCompositeOperation = "source-over";
      g.strokeStyle = "rgba(200,160,150,0.5)"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R - 158, 0, Math.PI * 2); g.stroke();
      return cv;
    });
    const sp = U.outCubic(U.inv(0, 0.55, lt));
    c.save(); c.globalAlpha = out * sp; c.translate(cx, cy); c.rotate((1 - sp) * -1.2 + Math.sin(S.t * 0.4) * 0.02); c.scale(0.7 + 0.3 * sp, 0.7 + 0.3 * sp);
    c.shadowColor = "rgba(110,30,50,0.35)"; c.shadowBlur = 26; c.shadowOffsetY = 14;
    c.drawImage(doily, -doily.width / 2, -doily.height / 2); c.restore();
    // love-note lockup in the doily centre
    const role = w => w.emph ? "b" : /^(a|an|the|is|of|to|in|on|and|or|for|at|it|my|your|you|be|so|i|we)$/i.test(P.bare(w.w)) ? "c" : "s";
    const font = (s, w) => { const r = role(w); return r === "b" ? U.font(s, "Bodoni Moda", 800, "italic") : r === "c" ? U.font(s, "Inter", 700) : U.font(s, "Pinyon Script", 400); };
    const lay = P.cache(`ld-lay|${P.key(S)}`, () => P.layout(c, S.words, { font, txt: w => role(w) === "c" ? (P.bare(w.w) || w.w).toUpperCase() : w.w, maxW: 600, maxH: 580, max: 130, min: 30, lh: 1.05, gap: 0.22, cy, scale: w => ({ b: 1.05, c: 0.32, s: 1 })[role(w)] }));
    lay.items.forEach(w => {
      const k = U.outCubic(P.k(w, lt, 0.3)); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = font(w.size, w);
      if (role(w) === "c") { c.letterSpacing = "4px"; c.fillStyle = "#7a5a52"; c.fillText(w.txt, w.x, w.y - lay.lines[w.line].h * 0.25); }
      else { c.fillStyle = role(w) === "b" ? C.cherry : "#3b1a24"; c.fillText(w.txt, w.x, w.y + (1 - k) * 10); }
      c.restore();
    });
    P.grain(c, S, 0.05);
  },
});
