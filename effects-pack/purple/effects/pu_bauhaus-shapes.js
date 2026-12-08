// Bauhaus Shapes: flat geometric forms slide in from the edges and lock into a poster composition on the backdrop behind him.
FX.def("pu_bauhaus-shapes", {
  name: "Bauhaus Shapes", cat: "decor",
  desc: "A saffron sun, an ink dome, a pearl slab, a lilac quarter-disc and a violet wedge slide in from the edges and lock into a Bauhaus poster composition behind him, with registration marks and a hairline grid.",
  use: "Fashion, design and art-direction beats: turn the frame into a graphic poster for a statement line.",
  needs: ["cut"],
  params: { word: "FORM", caption: "N°04 — COMPOSITION" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.08, -14], ["pv-pop", 0.16, -19, -0.5], ["pv-pop2", 0.22, -19, 0.5],
        ["pv-pop3", 0.3, -20, -0.3], ["pv-click", 0.46, -18, 0.3], ["pv-tick2", 0.52, -21], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:600px;top:1506px;width:360px;text-align:right;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(245,241,250,.8);white-space:nowrap;";
    cap.innerHTML = P.caption;
    return { cap, word: P.word };
  },
  frame(k, L, s) {
    L.cut(true);
    const g = L.cb, lt = k.lt, D = k.d;
    // per-shape progress: spring in with stagger, decisive exit in reverse order
    const pin = (d, z = 0.62, w = 14) => spring(lt - d * 0.7, z, w * 1.35);
    const fl = (i) => Math.sin(lt * 3.1 + i * 1.7) * 5 * oCubic(clamp((lt - 0.3) / 0.3));   // slow float once locked
    const pout = (d) => iCubic(clamp((lt - (D - 0.2) - d * 0.5) / 0.15));
    const sh = (fn) => { g.save(); g.shadowColor = "rgba(8,4,28,.45)"; g.shadowBlur = 40; g.shadowOffsetX = 14; g.shadowOffsetY = 18; fn(); g.restore(); };
    const BASE = 1478;
    // hairline construction grid (fades in first, gives the "design system" feel)
    const gr = k.env(0.25, 0.2);
    g.save(); g.strokeStyle = `rgba(245,241,250,${(0.13 * gr).toFixed(3)})`; g.lineWidth = 1.5;
    [140, 340, 540, 740, 940].forEach((x, i) => { const p = oExpo(clamp((lt - i * 0.02) / 0.4)); g.beginPath(); g.moveTo(x, 380); g.lineTo(x, 380 + (BASE - 380) * p); g.stroke(); });
    [560, 960, 1180].forEach((y, i) => { const p = oExpo(clamp((lt - 0.05 - i * 0.03) / 0.4)); g.beginPath(); g.moveTo(60, y); g.lineTo(60 + 960 * p, y); g.stroke(); });
    g.restore();

    // 1. ink dome rising out of the seam (bottom left)
    { const p = pin(0.04, 0.7, 13), o = pout(0.06); const y = BASE + (1 - p) * 520 + o * 520 + fl(0) * 0.6;
      g.save(); g.beginPath(); g.rect(0, 0, 1080, BASE); g.clip();
      sh(() => { g.fillStyle = "rgba(13,10,28,.9)"; g.beginPath(); g.arc(250, y, 240, Math.PI, 0); g.closePath(); g.fill(); });
      // concentric pearl hairline arc inside the dome
      g.strokeStyle = "rgba(245,241,250,.35)"; g.lineWidth = 2; g.beginPath(); g.arc(250, y, 150, Math.PI, 0); g.stroke();
      g.restore(); }
    // 2. pearl slab sliding in from the right edge
    { const p = pin(0.1, 0.6, 14), o = pout(0.04); const x0 = 812 + (1 - p) * 420 + o * 420, y0 = 640 + fl(1);
      sh(() => { g.fillStyle = "#F2EEF8"; g.fillRect(x0, y0, 128, 690); });
      // the word runs up the slab
      g.save(); g.translate(x0 + 64, y0 + 640); g.rotate(-Math.PI / 2); g.fillStyle = "rgba(13,10,28,.92)";
      g.font = "800 92px 'Inter Display', Inter, sans-serif"; g.textBaseline = "middle"; g.fillText(s.word, 0, 4); g.restore(); }
    // 3. violet wedge sliding in from the right
    { const p = pin(0.16, 0.62, 14), o = pout(0.0); const dx = (1 - p) * 520 + o * 520 + fl(2);
      sh(() => { g.fillStyle = "#6E5BD6"; g.beginPath(); g.moveTo(1080 + dx, BASE); g.lineTo(700 + dx, BASE); g.lineTo(1080 + dx, 1110); g.closePath(); g.fill(); }); }
    // 4. lilac quarter disc sweeping open from the top-left corner
    { const p = pin(0.2, 0.66, 13), o = pout(0.1); const a = (Math.PI / 2) * clamp(p - o, 0, 1.08);
      if (a > 0.01) sh(() => { g.fillStyle = "#B9A8F2"; g.beginPath(); g.moveTo(60, 380); g.arc(60, 380, 250, 0, a); g.closePath(); g.fill(); }); }
    // 5. saffron sun behind his head (the accent), last to land
    { const p = pin(0.26, 0.5, 15), o = pout(0.12); const r = 196 * Math.max(0, p - o * 1.05);
      if (r > 0.5) { g.save(); g.shadowColor = "rgba(255,181,71,.35)"; g.shadowBlur = 60; g.fillStyle = "#FFB547"; g.beginPath(); g.arc(548, 580 + fl(3), r, 0, Math.PI * 2); g.fill(); g.restore();
        g.save(); g.strokeStyle = "rgba(13,10,28,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(548, 580 + fl(3), r + 28, -0.4 + lt * 0.9, 1.2 + lt * 0.9); g.stroke(); g.restore(); } }
    // 6. ink bar + dot matrix
    { const p = oExpo(clamp((lt - 0.3) / 0.3)) * (1 - pout(0.08));
      g.fillStyle = "rgba(13,10,28,.88)"; g.fillRect(60, 1090, 300 * p, 16);
      const q = (i) => spring(lt - 0.34 - i * 0.025, 0.55, 18) * (1 - pout(0.02));
      for (let i = 0; i < 9; i++) { const r = 9 * q(i); if (r <= 0.2) continue; g.fillStyle = "rgba(13,10,28,.85)";
        g.beginPath(); g.arc(880 + (i % 3) * 40, 430 + Math.floor(i / 3) * 40, r, 0, Math.PI * 2); g.fill(); } }
    // registration marks snap on when the composition locks
    { const p = spring(lt - 0.46, 0.5, 20) * (1 - pout(0.0)); if (p > 0.02) {
      g.save(); g.strokeStyle = `rgba(245,241,250,${(0.85 * clamp(p)).toFixed(3)})`; g.lineWidth = 2;
      [[60, 380], [1020, BASE], [60, BASE]].forEach(([x, y]) => { const r = 22 * p;
        g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
        g.beginPath(); g.arc(x, y, r * 0.5, 0, Math.PI * 2); g.stroke(); });
      g.restore(); } }
    const ce = k.env(0.35, 0.18);
    fx(s.cap, ce, 0, `translateY(${((1 - ce) * 14).toFixed(1)}px)`);
  },
});
