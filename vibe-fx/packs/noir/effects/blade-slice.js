// Blade Slice: a blade of light cuts the frame on a diagonal; the two halves shear apart on a spring, revealing an
// ink gap with a molten ember core and a sliding ticker, then slam back together and the seam cools to nothing.
FX.def("blade-slice", {
  name: "Blade Slice", cat: "camera",
  desc: "A single blade of light slices the shot diagonally; the halves shear apart to reveal a black gap with a molten ember core and a running ticker, then slam shut and the seam cools away.",
  use: "Hard transitions, before/after splits, 'cut the noise' or end-card moments that need a decisive hit.",
  needs: [],
  params: { ticker: "FINAL CUT — VIBE FX VOL.02 — " },   // repeated along the seam (" — " is appended if it doesn't end in a space)
  pre: 0.02, post: 0.0,
  sfx: [["pv-whip", 0.0, -13], ["pv-thump", 0.16, -12], ["pv-glow", 0.3, -20], ["pv-reverse", 1.08, -18], ["impact", 1.36, -13], ["pv-shimmer", 1.4, -21]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const ink = el("div", "abs", root); ink.style.cssText = "inset:0;background:#0A0A0B;";
    const gcv = el("canvas", "", root); gcv.width = 1080; gcv.height = 1920;
    const tick = el("div", "abs", root);
    tick.style.cssText = "left:0;top:0;width:4000px;height:40px;margin:-20px 0 0 -2000px;font:500 26px/40px var(--mono);letter-spacing:.34em;color:var(--ivory);white-space:nowrap;text-align:center;transform-origin:2000px 20px;";
    let tk = String(P.ticker); if (!/\s$/.test(tk)) tk += " — ";
    tick.textContent = tk.repeat(Math.max(10, Math.ceil(290 / Math.max(1, [...tk].length))));   // enough repeats to span the seam
    const half = () => { const w = el("div", "abs", root); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:drop-shadow(0 0 40px rgba(0,0,0,.85));";
      const f = el("div", "abs", w); f.style.cssText = "left:0;top:0;width:1080px;height:1920px;"; return { w, f }; };
    const A = half(), B = half();
    const top = el("canvas", "", root); top.width = 1080; top.height = 1920;
    return { root, gcv, tick, A, B, top };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const th = -27 * Math.PI / 180, dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx;   // d along cut, n across (down-right)
    const Cx = 540, Cy = 1010, BIG = 3200;
    const open = spring(lt - 0.14, 0.62, 11);
    const close = clamp((lt - 1.14) / 0.24);
    const shut = close >= 1;
    const sep = open * (1 - iCubic(close));
    const gap = 170 * sep, slide = 25 * sep;
    const on = lt >= 0.02 && lt < 1.38;     // halves + gap exist only while cut is open
    vis(s.root, lt >= 0 && lt < k.d);
    const g2 = s.top.getContext("2d"); g2.clearRect(0, 0, 1080, 1920);
    // halves
    const poly = (sgn) => { const p = [[Cx - dx * BIG, Cy - dy * BIG], [Cx + dx * BIG, Cy + dy * BIG], [Cx + dx * BIG + sgn * nx * BIG, Cy + dy * BIG + sgn * ny * BIG], [Cx - dx * BIG + sgn * nx * BIG, Cy - dy * BIG + sgn * ny * BIG]];
      return `polygon(${p.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(",")})`; };
    const showHalves = on && sep > 0.001;
    vis(s.A.w, showHalves); vis(s.B.w, showHalves); vis(s.gcv, showHalves); vis(s.tick, showHalves);
    s.root.querySelector("div").style.display = showHalves ? "block" : "none";
    if (showHalves) {
      L.video({ hide: true });
      L.frameEl(s.A.f); L.frameEl(s.B.f);
      s.A.f.style.clipPath = poly(-1); s.B.f.style.clipPath = poly(1);
      const ax = -nx * gap / 2 + dx * slide, ay = -ny * gap / 2 + dy * slide;
      s.A.w.style.transform = `translate(${ax.toFixed(2)}px,${ay.toFixed(2)}px) rotate(${(-0.4 * sep).toFixed(3)}deg) scale(${(1 + 0.12 * sep).toFixed(4)})`;
      s.B.w.style.transform = `translate(${(-ax).toFixed(2)}px,${(-ay).toFixed(2)}px) rotate(${(0.4 * sep).toFixed(3)}deg) scale(${(1 + 0.12 * sep).toFixed(4)})`;
      // molten core in the gap
      const g = s.gcv.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
      g.save(); g.translate(Cx, Cy); g.rotate(th);
      const gw = gap * 0.32;
      let gr = g.createLinearGradient(0, -gw, 0, gw);
      gr.addColorStop(0, "rgba(255,90,31,0)"); gr.addColorStop(0.5, `rgba(255,90,31,${(0.2 * sep).toFixed(3)})`); gr.addColorStop(1, "rgba(255,90,31,0)");
      g.fillStyle = gr; g.fillRect(-1600, -gw, 3200, gw * 2);
      g.fillStyle = `rgba(255,120,60,${(0.95 * sep).toFixed(3)})`; g.fillRect(-1600, -1.5, 3200, 3);
      g.restore();
      // ticker rides along the seam, offset below the core
      const off = gap * 0.28;
      s.tick.style.transform = `translate(${(Cx + nx * off).toFixed(1)}px,${(Cy + ny * off).toFixed(1)}px) rotate(${(th * 180 / Math.PI).toFixed(3)}deg) translateX(${(-lt * 160).toFixed(1)}px)`;
      s.tick.style.opacity = clamp((sep - 0.5) * 3).toFixed(3);
      // polished cut edges
      g2.save(); g2.strokeStyle = `rgba(242,237,227,${(0.7 * sep).toFixed(3)})`; g2.lineWidth = 2;
      [[ax, ay], [-ax, -ay]].forEach(([ox, oy]) => { g2.beginPath(); g2.moveTo(Cx - dx * 1600 + ox, Cy - dy * 1600 + oy); g2.lineTo(Cx + dx * 1600 + ox, Cy + dy * 1600 + oy); g2.stroke(); });
      g2.restore();
    }
    // the blade: a streak of light crossing the frame
    const bp = ioCubic(clamp(lt / 0.16));
    const bf = 1 - clamp((lt - 0.14) / 0.14);
    if (bf > 0 && lt >= 0) {
      const L0 = -1300, L1 = lerp(-1300, 1300, bp);
      g2.save(); g2.translate(Cx, Cy); g2.rotate(th);
      const gr2 = g2.createLinearGradient(L1 - 700, 0, L1, 0);
      gr2.addColorStop(0, "rgba(242,237,227,0)"); gr2.addColorStop(1, `rgba(255,252,245,${bf.toFixed(3)})`);
      g2.strokeStyle = gr2; g2.lineWidth = 3; g2.shadowColor = "rgba(255,240,220,.9)"; g2.shadowBlur = 16;
      g2.beginPath(); g2.moveTo(L0, 0); g2.lineTo(L1, 0); g2.stroke();
      g2.fillStyle = `rgba(255,255,255,${bf.toFixed(3)})`; g2.beginPath(); g2.arc(L1, 0, 7, 0, 7); g2.fill();
      g2.restore();
    }
    // reseal: an ember flash along the seam that cools away
    const fl = lt - 1.38;
    if (fl >= 0 && fl < 0.3) {
      const a = Math.exp(-fl * 10);
      g2.save(); g2.translate(Cx, Cy); g2.rotate(th);
      g2.strokeStyle = `rgba(255,90,31,${a.toFixed(3)})`; g2.lineWidth = 2 + 4 * a; g2.shadowColor = "rgba(255,90,31,.9)"; g2.shadowBlur = 30 * a;
      g2.beginPath(); g2.moveTo(-1300, 0); g2.lineTo(1300, 0); g2.stroke(); g2.restore();
    }
    // impact shake on the slam, back to rest quickly
    if (fl >= 0 && fl < 0.25) L.cam({ x: Math.sin(fl * 90) * 10 * Math.exp(-fl * 16), y: Math.cos(fl * 70) * 6 * Math.exp(-fl * 16), s: 1 + 0.02 * Math.exp(-fl * 14) });
  },
});
