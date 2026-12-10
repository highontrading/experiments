// Spirograph: a gear rolls inside a fixed ring behind him and its pen draws a 21-lobe champagne-gold rosette,
// with a finer lilac rosette underneath; the pen tip glows saffron, the gear fades, the pattern blooms and dissolves.
FX.def("pu_spirograph", {
  name: "Spirograph", cat: "decor",
  desc: "Behind him, a hairline gear rolls inside a fixed ring and its saffron pen tip draws a dense champagne-gold rosette (with a finer lilac one beneath) that slowly turns, blooms and dissolves.",
  use: "Elegant, hypnotic or 'it all comes together' beats; a luxe halo behind a reveal, a product or a big statement.",
  needs: ["cut", "head"],
  params: { R: 105, r: 40, d: 32 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pad", 0.0, -22], ["pv-shimmer", 0.06, -20], ["pv-typing", 0.12, -30], ["pv-glow", 0.78, -18], ["pv-reverse", 0.92, -24]],
  setup(L) {
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:84px;top:1236px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    cap.innerHTML = `<span style="color:var(--ivory)">HYPOTROCHOID</span><br>R 105 · r 40 · d 32`;
    const cap2 = el("div", "abs", L.OV);
    cap2.style.cssText = "right:96px;top:1236px;text-align:right;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    cap2.innerHTML = `<span class="lo" style="color:var(--ivory)">00</span> / 21<br>LOBES`;
    return { cap, cap2, lo: cap2.querySelector(".lo") };
  },
  frame(k, L, s) {
    L.cut(true);
    const c = L.cb, lt = k.lt;
    const CX = 540, CY = 750, S = 4.1;
    const out = k.out(0.22, iCubic);
    const rot = -Math.PI / 2 + 0.16 * ioSine(clamp(lt / k.d));
    const bloom = 1 + 0.12 * out;
    const curve = (R, r, d, T) => { const pts = []; const n = Math.ceil(T / 0.012);
      for (let i = 0; i <= n; i++) { const t = i / n * T, q = (R - r) / r;
        pts.push([(R - r) * Math.cos(t) + d * Math.cos(q * t), (R - r) * Math.sin(t) - d * Math.sin(q * t)]); } return pts; };
    const tf = (p) => { const x = p[0] * S * bloom, y = p[1] * S * bloom, cr = Math.cos(rot), sr = Math.sin(rot);
      return [CX + x * cr - y * sr, CY + x * sr + y * cr]; };
    const stroke = (pts, frac, style, w, a) => {
      const n = Math.max(1, Math.floor((pts.length - 1) * frac)); if (frac <= 0) return;
      c.beginPath(); let p = tf(pts[0]); c.moveTo(p[0], p[1]);
      for (let i = 1; i <= n; i++) { p = tf(pts[i]); c.lineTo(p[0], p[1]); }
      c.strokeStyle = style; c.lineWidth = w; c.globalAlpha = a; c.lineJoin = "round"; c.stroke(); };
    // lilac under-rosette (7 lobes)
    const lil = curve(105, 45, 40, Math.PI * 2 * 3);
    const fl = ioCubic(clamp((lt - 0.16) / 0.66));
    stroke(lil, fl, "rgba(185,168,242,1)", 1.5, 0.6 * (1 - out));
    // gold rosette (21 lobes)
    const T = Math.PI * 2 * 8, gold = curve(105, 40, 32, T);
    const fg = ioCubic(clamp((lt - 0.06) / 0.72));
    const gg = c.createLinearGradient(CX - 420, CY - 420, CX + 420, CY + 420);
    gg.addColorStop(0, "#FFF1CF"); gg.addColorStop(0.38, "#E9CB8F"); gg.addColorStop(0.7, "#B98A45"); gg.addColorStop(1, "#F6DFA8");
    stroke(gold, fg, "rgba(255,214,150,1)", 7, 0.08 * (1 - out));   // soft glow pass
    stroke(gold, fg, gg, 2.4, 0.95 * (1 - out));
    // the machine: fixed ring, rolling gear, arm and saffron pen tip
    const ga = clamp((lt - 0.02) / 0.12) * (1 - clamp((lt - 0.8) / 0.16));
    if (ga > 0.001 && fg < 1.001) {
      const t = fg * T, R = 105, r = 40, d = 32;
      const gc = tf([(R - r) * Math.cos(t), (R - r) * Math.sin(t)]);
      const pen = tf(gold[Math.floor((gold.length - 1) * fg)]);
      c.globalAlpha = 0.3 * ga; c.strokeStyle = "rgba(245,241,250,1)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(CX, CY, R * S * bloom, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 0.55 * ga; c.lineWidth = 1.5;
      c.beginPath(); c.arc(gc[0], gc[1], r * S * bloom, 0, Math.PI * 2); c.stroke();
      // gear teeth ticks
      c.globalAlpha = 0.35 * ga;
      const spin = -t * (R - r) / r;
      for (let i = 0; i < 24; i++) { const a = spin + i / 24 * Math.PI * 2 + rot, r0 = r * S * bloom;
        c.beginPath(); c.moveTo(gc[0] + Math.cos(a) * (r0 - 10), gc[1] + Math.sin(a) * (r0 - 10)); c.lineTo(gc[0] + Math.cos(a) * r0, gc[1] + Math.sin(a) * r0); c.stroke(); }
      c.globalAlpha = 0.6 * ga; c.beginPath(); c.moveTo(gc[0], gc[1]); c.lineTo(pen[0], pen[1]); c.stroke();
      c.fillStyle = "rgba(245,241,250,1)"; c.beginPath(); c.arc(gc[0], gc[1], 4, 0, Math.PI * 2); c.fill();
      // pen tip glow
      c.globalAlpha = ga;
      const pg = c.createRadialGradient(pen[0], pen[1], 0, pen[0], pen[1], 26);
      pg.addColorStop(0, "rgba(255,181,71,.95)"); pg.addColorStop(0.35, "rgba(255,181,71,.35)"); pg.addColorStop(1, "rgba(255,181,71,0)");
      c.fillStyle = pg; c.beginPath(); c.arc(pen[0], pen[1], 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#FFF4DF"; c.beginPath(); c.arc(pen[0], pen[1], 4.5, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    // completion: soft bloom of light at the centre behind him
    const done = clamp((lt - 0.78) / 0.2) * (1 - out);
    if (done > 0) { const rg = c.createRadialGradient(CX, CY, 0, CX, CY, 420);
      rg.addColorStop(0, `rgba(233,203,143,${(0.16 * done).toFixed(3)})`); rg.addColorStop(1, "rgba(233,203,143,0)");
      c.fillStyle = rg; c.fillRect(CX - 420, CY - 420, 840, 840); }
    const ce = k.env(0.3, 0.2, oExpo);
    fx(s.cap, ce, 0, `translateY(${((1 - ce) * 16).toFixed(1)}px)`);
    fx(s.cap2, ce, 0, `translateY(${((1 - ce) * 16).toFixed(1)}px)`);
    txt(s.lo, String(Math.min(21, Math.floor(fg * 21 + 0.001))).padStart(2, "0"));
  },
});
