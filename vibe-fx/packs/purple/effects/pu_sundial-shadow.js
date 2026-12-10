// Sundial Shadow: his floor shadow swings around his feet like the gnomon of a sundial while hour numerals rise on the floor.
FX.def("pu_sundial-shadow", {
  name: "Sundial Shadow", cat: "person",
  desc: "Roman hour marks set themselves in a ring on the studio floor and his own long shadow sweeps around his feet like a sundial, a warm light pool crossing the backdrop and a solar clock counting the day.",
  use: "Time, routine, consistency or 'all day' beats: a day-in-the-life, 'every single day', or before/after-time stories.",
  needs: ["cut"],
  pre: 0.02, post: 0.12,
  sfx: [["pv-pad", 0.0, -22, 0], ["pv-tick", 0.08, -23, -0.5], ["pv-tick2", 0.14, -23, -0.3], ["pv-tick", 0.2, -23, 0], ["pv-tick2", 0.26, -23, 0.3], ["pv-tick", 0.32, -23, 0.5],
    ["pv-whoosh", 0.18, -21, -0.4], ["pv-chime", 0.92, -19, 0.4], ["pv-reverse", 1.02, -22, 0]],
  setup(L) {
    const pool = el("div", "abs", L.IB);
    pool.style.cssText = "left:0;top:0;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;" +
      "background:radial-gradient(closest-side, rgba(255,226,180,.22), rgba(245,241,250,.08) 55%, transparent);";
    const pen = el("div", "person", L.IB);   // soft penumbra
    const sh = el("div", "person", L.IB);    // core shadow
    [pen, sh].forEach(d => { d.style.transformOrigin = "0 0"; });
    const H = [["VI", 165], ["VIII", 140], ["X", 115], ["XII", 90], ["II", 65], ["IV", 40], ["VI", 15]];
    const marks = H.map(([t, a]) => { const d = el("div", "abs", L.IB);
      d.style.cssText = "left:0;top:0;white-space:nowrap;font:400 64px/1 var(--serif);color:var(--ivory);transform-origin:50% 50%;";
      d.textContent = t; d.dataset.a = a; return d; });
    const clock = el("div", "abs", L.OV);
    clock.style.cssText = "left:92px;top:1180px;";
    clock.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.24em;color:rgba(245,241,250,.62)">SOLAR TIME</div>
      <div class="t" style="font:400 104px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;margin-top:8px;font-variant-numeric:tabular-nums"></div>`;
    return { pool, pen, sh, marks, clock, ct: clock.querySelector(".t") };
  },
  frame(k, L, s) {
    L.cut(true);
    const FX0 = 560, FY0 = 1834, KZ = 0.5, RX = 476, RY = RX * KZ;
    const ex = k.out(0.22, iCubic);
    const sweep = ioSine(clamp((k.lt - 0.1) / 0.86));
    const thD = lerp(168, 12, sweep), th = thD * Math.PI / 180;
    // shadow: map the cut-out onto the floor plane (gnomon = his body, pivot = his feet)
    const S = 0.4 * (0.82 + 0.18 * Math.abs(Math.cos(th)));           // longer near dawn/dusk
    const Dx = Math.cos(th), Dy = -KZ * Math.sin(th), Wx = Math.sin(th), Wy = KZ * Math.cos(th);
    const a = Wx, b = Wy, c = -S * Dx, d = -S * Dy;
    const e = FX0 - Wx * FX0 + S * Dx * FY0, f = FY0 - Wy * FX0 + S * Dy * FY0;
    const M = `matrix(${a.toFixed(5)},${b.toFixed(5)},${c.toFixed(5)},${d.toFixed(5)},${e.toFixed(2)},${f.toFixed(2)})`;
    const sa = clamp(k.lt / 0.22) * (1 - ex);
    [s.pen, s.sh].forEach((el2, i) => {
      L.person(el2);
      el2.style.transform = M;
      el2.style.filter = i ? "brightness(0) blur(3px)" : "brightness(0) blur(14px)";
      el2.style.opacity = (sa * (i ? 0.55 : 0.34)).toFixed(3);
    });
    // light pool on the backdrop, opposite the shadow
    const lx = 540 - Math.cos(th) * 360, ly = 760 - Math.sin(th) * 140;
    s.pool.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
    s.pool.style.opacity = (sa * 0.95).toFixed(3);
    // dial: dashed ellipse arc + ticks on the cb canvas
    const c2 = L.cb, da = oExpo(clamp(k.lt / 0.4)) * (1 - ex);
    if (da > 0.002) {
      c2.save();
      c2.strokeStyle = `rgba(245,241,250,${0.55 * da})`; c2.lineWidth = 2; c2.setLineDash([2, 9]);
      c2.beginPath(); c2.ellipse(FX0, FY0, RX * (0.8 + 0.2 * da), RY * (0.8 + 0.2 * da), 0, Math.PI + 0.12, Math.PI * 2 - 0.12); c2.stroke();
      c2.setLineDash([]);
      for (let deg = 12; deg <= 168; deg += 6) {
        const t = deg * Math.PI / 180, big = (deg - 15) % 25 === 0, r0 = big ? 0.9 : 0.95;
        const p0 = [FX0 + RX * r0 * Math.cos(t), FY0 - RY * r0 * Math.sin(t)], p1 = [FX0 + RX * Math.cos(t), FY0 - RY * Math.sin(t)];
        const vis2 = clamp(da * 1.6 - (168 - deg) / 156 * 0.6);
        c2.strokeStyle = `rgba(245,241,250,${(big ? 0.8 : 0.35) * vis2})`; c2.lineWidth = big ? 2.5 : 1.5;
        c2.beginPath(); c2.moveTo(p0[0], p0[1]); c2.lineTo(p1[0], p1[1]); c2.stroke();
      }
      // the dial hand: a hairline from his feet to the ring, tipped with the one saffron glint
      const tip = [FX0 + Math.cos(th) * RX * 0.97, FY0 - Math.sin(th) * RY * 0.97];
      const hg = c2.createLinearGradient(FX0, FY0, tip[0], tip[1]);
      hg.addColorStop(0, "rgba(245,241,250,0)"); hg.addColorStop(1, `rgba(245,241,250,${0.85 * da})`);
      c2.strokeStyle = hg; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(FX0, FY0); c2.lineTo(tip[0], tip[1]); c2.stroke();
      const g = c2.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 30);
      g.addColorStop(0, `rgba(255,181,71,${0.95 * da})`); g.addColorStop(0.3, `rgba(255,181,71,${0.45 * da})`); g.addColorStop(1, "rgba(255,181,71,0)");
      c2.fillStyle = g; c2.beginPath(); c2.arc(tip[0], tip[1], 30, 0, 7); c2.fill();
      c2.fillStyle = `rgba(255,236,200,${da})`; c2.beginPath(); c2.ellipse(tip[0], tip[1], 6, 3.5, 0, 0, 7); c2.fill();
      c2.restore();
    }
    // numerals lie on the floor (squashed), rising in one by one
    s.marks.forEach((m, i) => {
      const ang = +m.dataset.a * Math.PI / 180;
      const q = spring(k.lt - 0.06 - i * 0.05, 0.7, 16);
      const x = FX0 + RX * 1.1 * Math.cos(ang), y = FY0 - RY * 1.14 * Math.sin(ang) - 6;
      const near = 1 - clamp(Math.abs(+m.dataset.a - thD) / 22);
      const sc = 0.9 + 0.12 * near;
      m.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${(y + (1 - q) * 24).toFixed(1)}px) scale(${sc.toFixed(3)},${(0.62 * sc).toFixed(3)})`;
      m.style.opacity = (clamp(q * 1.4) * (0.55 + 0.45 * near) * (1 - ex)).toFixed(3);
    });
    // solar clock
    const ca = k.env(0.26, 0.2, oExpo, iCubic);
    fx(s.clock, ca, (1 - ca) * 6, `translateY(${((1 - ca) * 24).toFixed(1)}px)`);
    const mins = Math.round(lerp(6 * 60, 18 * 60, sweep) / 5) * 5;
    txt(s.ct, `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`);
  },
});
