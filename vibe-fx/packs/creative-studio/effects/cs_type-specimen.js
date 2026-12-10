// Type Specimen: a cream specimen sheet tips in beside him; a giant serif "Aa" sets itself and hairline metric lines
// (ascender, cap height, x-height, baseline, descender) draw across it with labels and an x-height bracket.
FX.def("cs_type-specimen", {
  name: "Type Specimen", cat: "text",
  desc: "A cream type-specimen sheet tips in beside him; a giant serif \"Aa\" sets itself letter by letter and hairline metric lines for ascender, cap height, x-height, baseline and descender draw across it with labels, a measured x-height bracket and a vermilion baseline, then the a flips to italic.",
  use: "Design, branding, typography and 'the details matter' moments, or to introduce a font or a name.",
  needs: [],
  params: { glyphs: "Aa", font: "Instrument Serif" },
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.0, -16, 0.4], ["pv-pop", 0.14, -20, 0.4], ["pv-pop2", 0.22, -20, 0.4], ["pv-swipe", 0.3, -22, 0.4], ["pv-tick", 0.4, -24, 0.4], ["pv-tick2", 0.48, -24, 0.4], ["pv-click", 0.72, -19, 0.4], ["pv-swipe", 1.0, -22, 0.4]],
  setup(L) {
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = "left:560px;top:388px;width:440px;height:510px;border-radius:5px;transform-origin:100% 0;" +
      "background:linear-gradient(180deg,#F7F0E4,#EEE4D2);box-shadow:0 30px 70px rgba(24,12,4,.5),0 8px 20px rgba(24,12,4,.35),inset 0 0 0 1px rgba(140,106,72,.18);";
    const fib = el("div", "abs", sheet);
    fib.style.cssText = "inset:0;border-radius:5px;opacity:.5;background:radial-gradient(120% 80% at 90% 10%,rgba(255,255,255,.5),rgba(255,255,255,0) 50%),radial-gradient(100% 70% at 0% 100%,rgba(140,106,72,.18),rgba(140,106,72,0) 60%);";
    const cv = el("canvas", "", sheet); cv.width = 440; cv.height = 510;
    return { sheet, cv, ctx: cv.getContext("2d"), M: null };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.sheet, live); if (!live) return;
    const c = s.ctx;
    const FS = 264, FONT = `400 ${FS}px 'Serif'`, FONTI = `italic 400 ${FS}px 'Serif'`;
    if (!s.M) { c.font = FONT; const A = c.measureText("A"), x = c.measureText("x"), h = c.measureText("h"), p = c.measureText("p");
      s.M = { cap: A.actualBoundingBoxAscent, xh: x.actualBoundingBoxAscent, asc: h.actualBoundingBoxAscent, desc: p.actualBoundingBoxDescent,
        wA: A.width, wa: c.measureText("a").width }; }
    const M = s.M;
    // sheet: tips in from the top-right corner, leaves the same way
    const e = spring(lt, 0.66, 15), out = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.sheet, clamp(e * 3) * (1 - out), 0, `translate(${(out * 60).toFixed(1)}px,${((1 - e) * -40 - out * 30).toFixed(1)}px) rotate(${((1 - e) * 9 + 1.6 + out * 6).toFixed(2)}deg)`);
    c.clearRect(0, 0, 440, 510);
    const BASE = 316, X0 = 30, X1 = 410;
    // header
    c.fillStyle = "#8C6A48"; c.font = "500 20px Mono"; c.textBaseline = "alphabetic";
    c.fillText("Nº 08", X0, 46);
    c.textAlign = "right"; c.fillText("INSTRUMENT SERIF", X1, 46); c.textAlign = "left";
    c.fillStyle = "rgba(23,17,12,.75)"; c.fillRect(X0, 60, X1 - X0, 1.5);
    // metric lines draw left -> right, staggered
    const lines = [["ASCENDER", BASE - M.asc, 0.26], ["X-HEIGHT", BASE - M.xh, 0.33], ["BASELINE", BASE, 0.40], ["DESCENDER", BASE + M.desc, 0.47]];
    lines.forEach(([lab, y, t0], i) => {
      const p = oCubic(clamp((lt - t0) / 0.22));
      if (p <= 0) return;
      const base = lab === "BASELINE";
      c.fillStyle = base ? "#E4572E" : "rgba(140,106,72,.75)";
      c.fillRect(X0, Math.round(y) - (base ? 1 : 0.5), (X1 - X0) * p, base ? 2 : 1);
      const la = clamp((lt - t0 - 0.12) / 0.15);
      if (la > 0) {
        c.globalAlpha = la; c.font = "500 20px Mono"; c.textAlign = "right";
        c.fillStyle = base ? "#C8461F" : "#8C6A48";
        // labels sit on the right, nudged so they don't collide (cap and ascender are close)
        const ly = lab === "BASELINE" || lab === "DESCENDER" ? y + 24 : y - 9;
        c.fillStyle = "rgba(247,240,228,.85)"; const tw = c.measureText(lab).width; c.fillRect(X1 - tw - 6, ly - 18, tw + 8, 24);
        c.fillStyle = base ? "#C8461F" : "#8C6A48"; c.fillText(lab, X1, ly); c.textAlign = "left"; c.globalAlpha = 1;
      }
    });
    // the glyphs: each rises from the baseline with a soft settle
    const italic = clamp((lt - 0.72) / 0.12);
    const gA = spring(lt - 0.12, 0.6, 18), ga = spring(lt - 0.2, 0.6, 18);
    c.save();
    c.beginPath(); c.rect(0, 64, 440, BASE + M.desc + 6 - 64); c.clip();
    c.fillStyle = "#17110C";
    if (lt > 0.12) { c.font = FONT; c.globalAlpha = clamp(gA * 2); c.fillText("A", X0 + 4, BASE + (1 - gA) * 60); }
    if (lt > 0.2) {
      c.globalAlpha = clamp(ga * 2);
      const ax = X0 + 4 + M.wA + 6;
      if (italic < 1) { c.font = FONT; c.globalAlpha = clamp(ga * 2) * (1 - italic); c.fillText("a", ax, BASE + (1 - ga) * 60); }
      if (italic > 0) { c.font = FONTI; c.globalAlpha = italic; c.fillText("a", ax + (1 - italic) * 8, BASE); }
    }
    c.restore(); c.globalAlpha = 1;
    // x-height bracket with measurement
    const bp = oCubic(clamp((lt - 0.5) / 0.2));
    if (bp > 0) {
      const bx = X0 + 4 + M.wA + M.wa + 22, yT = BASE - M.xh, yB = BASE;
      c.strokeStyle = "rgba(23,17,12,.8)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(bx - 6, yB); c.lineTo(bx, yB); c.lineTo(bx, yB - (yB - yT) * bp); c.lineTo(bx - 6, yB - (yB - yT) * bp); c.stroke();
      c.globalAlpha = clamp((lt - 0.6) / 0.15); c.fillStyle = "#17110C"; c.font = "italic 400 30px 'Serif'";
      c.fillText(`x ${(M.xh / M.cap).toFixed(2)}`, bx + 10, yT + (yB - yT) / 2 + 12); c.globalAlpha = 1;
    }
    // footer: alphabet line
    const fa = clamp((lt - 0.58) / 0.2);
    if (fa > 0) {
      c.globalAlpha = fa; c.fillStyle = "rgba(23,17,12,.85)"; c.font = "400 34px 'Serif'";
      c.fillText("Aa Bb Cc Dd Ee Ff Gg", X0, 434);
      c.fillStyle = "#8C6A48"; c.font = "500 20px Mono"; c.fillText(italic > 0.5 ? "REGULAR · ITALIC" : "REGULAR", X0, 474);
      c.globalAlpha = 1;
    }
  },
});
