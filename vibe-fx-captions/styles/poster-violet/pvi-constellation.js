// Constellation: the wall becomes a night sky with a faint nebula; each word is traced as a star
// chart, dotted outline strokes drawing on between twinkling stars, behind his head.
VFX.style({
  id: "pvi-constellation", name: "Constellation", bg: "violet", collection: "poster", family: "reveal",
  fonts: ["Gloock", "Space Mono"],
  desc: "The studio wall dissolves into a starry night with a soft nebula, and each word is drawn as a constellation: thin star-chart lines trace its serif outline between twinkling stars, hanging in the sky behind him.",
  use: "Big-dream, destiny and 'written in the stars' lines; calm, cinematic intros.",
  needs: ["cut"], assets: PVI.A("nebula.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), neb = S.img(PVI.T + "nebula.jpg");
    const k0 = U.outCubic(U.inv(0, 0.5, S.lt));
    // night sky
    c.save(); c.globalAlpha = 0.78 * k0; c.fillStyle = "#07041a"; c.fillRect(0, 0, 1080, 1920);
    if (neb) { c.globalAlpha = 0.75 * k0; c.globalCompositeOperation = "screen"; c.drawImage(neb, -200 + Math.sin(S.t * 0.05) * 20, 0, 1480, 1480); c.drawImage(neb, 1080, 1300, -1300, 800); }
    c.restore();
    // rim light on him from the sky
    const F = s => U.font(s, "Gloock", 400);
    const G = PVI.stack(c, S.words, { id: "cst", font: F, maxW: 960, maxH: 780, maxSize: 250, lh: 1.0, top: 310, gap: 0.24, capH: 0.7, upper: true, ls: 0.04 });
    const chart = (w) => PVI.memo("cst|" + w.t + "|" + Math.round(w.size), () => {
      const size = w.size, pad = 10, cw = Math.ceil(w.width + pad * 2), ch = Math.ceil(size * 1.1 + pad * 2);
      const m = document.createElement("canvas"); m.width = cw; m.height = ch; const mc = m.getContext("2d");
      mc.font = F(size); mc.letterSpacing = (0.04 * size) + "px"; mc.fillText(w.t, pad, pad + size * 0.85);
      const d = mc.getImageData(0, 0, cw, ch).data, A = (x, y) => (x < 0 || y < 0 || x >= cw || y >= ch) ? 0 : d[(y * cw + x) * 4 + 3];
      const step = Math.max(6, Math.round(size * 0.055)), pts = [];
      for (let y = 0; y < ch; y += step) for (let x = 0; x < cw; x += step) {
        if (A(x, y) < 128) continue;
        if (A(x - step, y) < 128 || A(x + step, y) < 128 || A(x, y - step) < 128 || A(x, y + step) < 128) pts.push([x - pad, y - pad - size * 0.85]);
      }
      // greedy chain into polylines
      const used = new Uint8Array(pts.length), lines = [];
      for (let s0 = 0; s0 < pts.length; s0++) {
        if (used[s0]) continue; used[s0] = 1; let cur = s0; const L = [pts[cur]];
        for (;;) {
          let bi = -1, bd = step * 1.6;
          for (let j = 0; j < pts.length; j++) if (!used[j]) { const dd = Math.hypot(pts[j][0] - pts[cur][0], pts[j][1] - pts[cur][1]); if (dd < bd) { bd = dd; bi = j; } }
          if (bi < 0) break; used[bi] = 1; L.push(pts[bi]); cur = bi;
        }
        if (L.length > 2) lines.push(L);
      }
      return { lines, pts };
    });
    G.all.forEach((w, wi) => {
      const k = PVI.k(w, S.lt, 0.55, 0.06); if (k <= 0) return;
      const ch = chart(w);
      c.save(); c.translate(w.x, w.base); c.globalAlpha = out;
      // faint glow fill of the glyph
      c.font = F(w.size); c.letterSpacing = (0.04 * w.size) + "px";
      c.fillStyle = `rgba(205,185,255,${0.34 * k})`; c.fillText(w.t, 0, 0);
      c.strokeStyle = w.emph ? "rgba(230,255,90,0.85)" : "rgba(220,210,255,0.75)"; c.lineWidth = 3.2; c.lineCap = "round";
      ch.lines.forEach((L, li) => P_draw(c, L, U.clamp(k * 1.3 - li * 0.02)));
      // stars at every third point
      c.fillStyle = w.emph ? C.acid : "#ffffff";
      ch.lines.forEach((L, li) => L.forEach((p, j) => {
        if (j % 3) return;
        const a = U.clamp(k * 1.5 - j / L.length * 0.5); if (a <= 0) return;
        const tw = 0.6 + 0.4 * Math.sin(S.t * 4 + p[0] * 0.3 + p[1] * 0.2);
        const r = (1.8 + 2.2 * U.hash(p[0] * 0.7 + p[1])) * tw;
        c.globalAlpha = out * a; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill();
        if (U.hash(p[0] + p[1] * 3.3 + wi) > 0.9) { c.globalAlpha = out * a * 0.9; PVI.sparkleStart(c, p[0], p[1], 14 * tw); }
      }));
      c.restore();
    });
    function P_draw(cc, L, p) { PVI.drawOn(cc, L, p); }
    // tiny chart meta
    c.save(); c.globalAlpha = 0.55 * out * k0; c.fillStyle = C.lav; c.font = U.font(20, "Space Mono", 400); c.letterSpacing = "3px";
    c.fillText("RA 05h 35m  /  DEC -05° 23'", 72, 1470); c.restore();
    S.person(c);
    PVI.grain(c, S, 0.1);
  },
});
