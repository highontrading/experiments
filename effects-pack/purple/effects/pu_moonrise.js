// Moonrise: the studio dims to dusk, a huge pearl moon rises from behind the seam bar (warm saffron near the horizon,
// cooling to pearl as it climbs) and settles behind his head, back-lighting him; a few stars blink in.
FX.def("pu_moonrise", {
  name: "Moonrise", cat: "decor",
  desc: "The violet studio dims to dusk as a huge cratered pearl moon rises from behind the floor seam, warm saffron at the horizon and cooling as it climbs, until it halos his head and rim-lights him.",
  use: "Night, dream, calm or 'main character' moments: an elegant reveal that turns the backdrop into a sky.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -16], ["pv-riser", 0.02, -21], ["pv-shimmer", 0.5, -19, 0.2], ["pv-glow", 0.62, -18], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const R = 300, S = R * 2 + 8;
    const mk = (warm) => {
      const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), o = S / 2;
      const base = g.createRadialGradient(o - R * .32, o - R * .36, R * .05, o, o, R);
      if (warm) { base.addColorStop(0, "#FFF3DC"); base.addColorStop(.55, "#FFD796"); base.addColorStop(.9, "#F2A957"); base.addColorStop(1, "#D98B3D"); }
      else { base.addColorStop(0, "#FFFFFF"); base.addColorStop(.5, "#F3EEFA"); base.addColorStop(.86, "#E2DAF4"); base.addColorStop(1, "#C3B6EA"); }
      g.save(); g.beginPath(); g.arc(o, o, R, 0, Math.PI * 2); g.clip();
      g.fillStyle = base; g.fillRect(0, 0, S, S);
      const r = rng(9091);
      // maria: soft broad patches
      for (let i = 0; i < 9; i++) {
        const x = o + (r() - .45) * R * 1.2, y = o + (r() - .5) * R * 1.1, rr = R * (.16 + r() * .26);
        const m = g.createRadialGradient(x, y, 0, x, y, rr);
        m.addColorStop(0, warm ? "rgba(170,95,40,.22)" : "rgba(110,95,170,.20)"); m.addColorStop(1, "rgba(110,95,170,0)");
        g.fillStyle = m; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
      }
      // craters: lit rim + shadowed floor
      for (let i = 0; i < 42; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * .9, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d, cr = 3 + Math.pow(r(), 2.4) * 26;
        g.fillStyle = warm ? "rgba(150,80,30,.16)" : "rgba(90,75,150,.16)"; g.beginPath(); g.arc(x + cr * .12, y + cr * .12, cr, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(1, cr * .12); g.beginPath(); g.arc(x, y, cr, Math.PI * .8, Math.PI * 1.7); g.stroke();
      }
      // terminator-ish limb shade (lower right)
      const sh = g.createRadialGradient(o - R * .5, o - R * .5, R * .6, o - R * .2, o - R * .2, R * 1.45);
      sh.addColorStop(0, "rgba(40,30,90,0)"); sh.addColorStop(1, warm ? "rgba(120,50,20,.35)" : "rgba(40,30,90,.38)");
      g.fillStyle = sh; g.fillRect(0, 0, S, S);
      g.restore();
      return c;
    };
    const stars = []; const r = rng(515);
    for (let i = 0; i < 34; i++) { const x = 60 + r() * 960, y = 360 + r() * 1050; if (x > 280 && x < 840 && y > 340) { i--; continue; } stars.push([x, y, r(), r()]); }
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1428px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap;line-height:1.7";
    return { R, S, cool: mk(false), warm: mk(true), stars, lab };
  },
  frame(k, L, s) {
    const lt = k.lt, c = L.cb, R = s.R;
    L.cut(true);
    const ex = k.out(0.2, iCubic);
    const dusk = k.inn(0.35, ioSine) * (1 - ex);
    const rise = oCubic(clamp((lt - 0.02) / 0.82)) + 0.03 * clamp((lt - 0.84) / 0.4);
    const cx = 712, cyA = 1500 + R + 20, cyB = 652;
    const cy = lerp(cyA, cyB, rise) + ex * 120;
    const alt = clamp((cyA - cy) / (cyA - cyB));
    // dusk: deepen the paper toward night, heavier at the top
    const g0 = c.createLinearGradient(0, 0, 0, 1500);
    g0.addColorStop(0, `rgba(10,7,26,${(0.55 * dusk).toFixed(3)})`); g0.addColorStop(1, `rgba(10,7,26,${(0.22 * dusk).toFixed(3)})`);
    c.fillStyle = g0; c.fillRect(0, 0, W, 1500);
    c.fillStyle = `rgba(10,7,26,${(0.18 * dusk).toFixed(3)})`; c.fillRect(0, 1500, W, 420);
    // stars
    s.stars.forEach(([x, y, a, b], i) => {
      const tw = 0.55 + 0.45 * Math.sin(lt * (5 + b * 7) + a * 6);
      const al = clamp((lt - 0.15 - a * 0.3) / 0.25) * dusk * tw * (0.5 + b * 0.5);
      if (al <= 0.01) return;
      const rr = 1 + b * 1.6;
      const sg = c.createRadialGradient(x, y, 0, x, y, rr * 4);
      sg.addColorStop(0, `rgba(245,241,250,${al.toFixed(3)})`); sg.addColorStop(.3, `rgba(220,211,240,${(al * .5).toFixed(3)})`); sg.addColorStop(1, "rgba(220,211,240,0)");
      c.fillStyle = sg; c.fillRect(x - rr * 4, y - rr * 4, rr * 8, rr * 8);
    });
    const mA = (1 - ex);
    c.save(); c.beginPath(); c.rect(0, 0, W, 1488); c.clip();
    // halo on the paper
    const hg = c.createRadialGradient(cx, cy, R * .9, cx, cy, R * 2.3);
    hg.addColorStop(0, `rgba(245,241,250,${(0.30 * mA).toFixed(3)})`); hg.addColorStop(.35, `rgba(185,168,242,${(0.14 * mA).toFixed(3)})`); hg.addColorStop(1, "rgba(185,168,242,0)");
    c.fillStyle = hg; c.fillRect(0, 0, W, 1488);
    // the moon: warm near the horizon, pearl as it climbs
    c.globalAlpha = mA; c.drawImage(s.cool, cx - s.S / 2, cy - s.S / 2);
    const warm = clamp(1 - alt * 1.25);
    if (warm > 0.003) { c.globalAlpha = mA * warm; c.drawImage(s.warm, cx - s.S / 2, cy - s.S / 2); }
    c.globalAlpha = 1;
    c.restore();
    // horizon glow along the seam while it emerges
    const hz = Math.sin(clamp(alt * 1.6) * Math.PI) * mA;
    if (hz > 0.01) { const zg = c.createRadialGradient(cx, 1490, 0, cx, 1490, 560);
      zg.addColorStop(0, `rgba(255,181,71,${(0.30 * hz).toFixed(3)})`); zg.addColorStop(1, "rgba(255,181,71,0)");
      c.save(); c.translate(cx, 1490); c.scale(1, 0.22); c.translate(-cx, -1490); c.fillStyle = zg; c.fillRect(cx - 560, 1490 - 560, 1120, 1120); c.restore(); }
    // moonlight rim on him
    const rim = clamp((alt - 0.5) / 0.4) * mA;
    L.cut(true, { filter: rim > 0.01 ? `drop-shadow(0 0 2px rgba(245,241,250,${(0.5 * rim).toFixed(3)})) drop-shadow(0 0 7px rgba(220,211,240,${(0.22 * rim).toFixed(3)}))` : "" });
    // label
    const la = k.env(0.3, 0.16);
    s.lab.innerHTML = `<span style="color:var(--muted)">MOONRISE</span>&nbsp;&nbsp;19:${String(28 + Math.round(alt * 14)).padStart(2, "0")}<br><span style="color:var(--muted)">ALTITUDE</span>&nbsp;&nbsp;<span style="color:var(--ivory)">${(alt * 18).toFixed(1)}°</span>&nbsp;·&nbsp;<span style="color:var(--lilac)">WAXING 98%</span>`;
    fx(s.lab, la, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
  },
});
