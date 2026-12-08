// Dream Sky: the studio wall dissolves into a pastel daydream sky with puffy clouds; the opening
// words float in the sky behind his head and the rest drift in front of him in soft serif.
VFX.style({
  id: "pbp-dream-sky", name: "Dream Sky", bg: "blush-pink", family: "layout", collection: "poster",
  fonts: ["Instrument Serif", "Inter"],
  desc: "The pink studio wall melts into a pastel daydream sky with puffy clouds; the first words float huge in the sky behind his head and the rest drift in front of him in a soft lilac italic serif.",
  use: "Dreams, goals, manifesting and calm, aspirational lines.",
  needs: ["cut"],
  assets: ["assets/tex/poster-blush-pink/fbm.png"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const mix = U.outCubic(U.inv(0, 0.6, lt)) * out;
    // sky (wall only: the person is put back on top)
    const L = U.layer("pbp-sky"), g = L.c;
    const sg = g.createLinearGradient(0, 0, 0, 1920); sg.addColorStop(0, "#9fc4f5"); sg.addColorStop(0.45, "#d9c6f2"); sg.addColorStop(0.75, "#ffc9d8"); sg.addColorStop(1, "#ffe6d6");
    g.fillStyle = sg; g.fillRect(0, 0, 1080, 1920);
    const sun = g.createRadialGradient(780, 700, 20, 780, 700, 520); sun.addColorStop(0, "rgba(255,250,230,0.9)"); sun.addColorStop(1, "rgba(255,250,230,0)"); g.fillStyle = sun; g.fillRect(0, 0, 1080, 1920);
    const cl = P.cache("sky-clouds", () => {
      const cv = P.canvas(1400, 1920), d = cv.getContext("2d"); d.fillStyle = "#fff";
      [[160, 520, 1], [880, 380, 0.8], [300, 1120, 1.2], [1000, 1000, 1], [600, 1500, 1.4], [80, 1600, 1]].forEach(([x, y, s], k) => {
        for (let i = 0; i < 9; i++) { d.beginPath(); d.arc(x + (i - 4) * 46 * s + U.hash(k * 9 + i) * 20, y - Math.sin(i / 8 * Math.PI) * 70 * s + U.hash(k + i * 3) * 20, (50 + 40 * Math.sin(i / 8 * Math.PI)) * s, 0, Math.PI * 2); d.fill(); }
        d.fillRect(x - 200 * s, y, 400 * s, 50 * s);
      });
      return { cv, ox: 0, oy: 0, w: 1400, h: 1920 };
    });
    const fbm = P.texData(S, "fbm.png");
    const puffs = P.lit("sky-cl", cl, { blur: 40, depth: 30, profile: "soft", fluff: fbm && { data: fbm, sc: 0.8, amp: 0.5, thr: 0.4, soft: 0.12 }, bump: fbm && { data: fbm, sc: 1.6, amp: 0.4 }, base: [255, 250, 255], amb: 0.78, dif: 0.32, spec: 0, spec2: 0, rim: [214, 196, 240], rimK: 0.8 });
    g.drawImage(puffs.cv, puffs.ox - 160 + (S.t * 12) % 160, puffs.oy);
    c.save(); c.globalAlpha = mix; c.drawImage(L.cv, 0, 0); c.restore();
    const o = { font: s => U.font(s, "Instrument Serif", 400, "italic"), max: 300, min: 60, lh: 0.95, gap: 0.2 };
    const lay = P.cache(`ds-lay|${P.key(S)}`, () => P.split(c, S.words, { ...o, top: 300, maxH: 290, maxW: 1030, maxLines: 2, valign: "middle" }, { ...o, top: 640, maxH: 820, maxW: 960, valign: "middle" }, 1.25));
    const draw = (w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.5)); if (k <= 0) return;
      c.save(); c.globalAlpha = out * k; c.font = o.font(w.size);
      if (k < 1) c.filter = `blur(${((1 - k) * 8).toFixed(1)}px)`;
      c.translate(0, (1 - k) * 30 + Math.sin(S.t * 1.2 + i) * 4);
      const front = i >= lay.n;
      c.fillStyle = front ? "rgba(255,255,255,0.7)" : "rgba(120,90,170,0.3)"; c.fillText(w.txt, w.x + 3, w.y + 6);
      c.fillStyle = w.emph ? "#ff4f8f" : front ? "#5a3a96" : "#ffffff"; c.fillText(w.txt, w.x, w.y);
      c.restore();
    };
    lay.items.forEach((w, i) => { if (i < lay.n) draw(w, i); });
    S.person(c);
    lay.items.forEach((w, i) => { if (i >= lay.n) draw(w, i); });
    const a = U.outCubic(U.inv(0.4, 0.9, lt)) * out;
    c.globalAlpha = a; P.meta(c, "HEAD IN THE CLOUDS — DAYDREAM EDITION", 540, 1495, 18, "#ffffff", "center", 5); c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
