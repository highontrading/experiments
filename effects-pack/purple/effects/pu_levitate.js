// Levitate: he lifts off the studio floor and hovers with a slow bob; his contact shadow shrinks, softens and fades,
// a pearl ripple rings out across the floor at take-off, motes drift up, and he lands softly by the end.
FX.def("pu_levitate", {
  name: "Levitate", cat: "person",
  desc: "He lifts gently off the studio floor and hovers with a slow weightless bob while his floor shadow shrinks and softens, a pearl ripple rings out across the floor and fine motes drift up beneath him, before he settles back down.",
  use: "Calm, confidence, 'feeling light' or surreal moments: when the person should seem above it all.",
  needs: ["cut", "plate"],
  params: { height: 150 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-riser", 0.0, -21], ["pv-glow", 0.08, -17], ["pv-shimmer", 0.3, -20, 0.2], ["pv-pad", 0.36, -23], ["pv-thump", 1.1, -18]],
  setup(L) {
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1360px;white-space:nowrap;";
    lab.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)"><i style="width:10px;height:10px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8);display:inline-block"></i>ALTITUDE</div>
      <div class="v" style="font:400 92px/1 var(--serif);color:var(--ivory);margin-top:10px;letter-spacing:-.01em"></div>`;
    const r = rng(808), motes = [];
    for (let i = 0; i < 22; i++) motes.push([r() * 2 - 1, r(), r(), r()]);
    return { lab, v: lab.querySelector(".v"), motes };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Hh = this.params.height;
    if (lt >= d) return;
    // lift curve: rise, hover with bob, land by d - 0.03
    const rise = ioCubic(clamp((lt - 0.04) / 0.42));
    const land = ioCubic(clamp((lt - (d - 0.33)) / 0.3));
    const bob = Math.sin((lt - 0.3) * 7.5) * 9 * clamp((lt - 0.3) / 0.2) * (1 - land);
    const up = Math.max(0, Hh * rise * (1 - land) + bob * rise);
    const u = up / Hh;
    L.video({ hide: true }); L.plate(true); L.hud("min");   // his head rises into the title band
    L.cut(true, { transform: `translateY(${(-up).toFixed(2)}px) rotate(${(Math.sin(lt * 3.2) * 0.5 * u).toFixed(3)}deg)` });
    const c = L.cb;
    const [bx0, , bx1] = k.body;
    const fx0 = (bx0 + bx1) / 2 + 6, fy = 1856;
    // uplight on the floor
    const ul = u * 0.9;
    if (ul > 0.01) { const g = c.createRadialGradient(fx0, fy, 0, fx0, fy, 420);
      g.addColorStop(0, `rgba(185,168,242,${(0.26 * ul).toFixed(3)})`); g.addColorStop(1, "rgba(185,168,242,0)");
      c.save(); c.translate(fx0, fy); c.scale(1, 0.2); c.translate(-fx0, -fy); c.fillStyle = g; c.fillRect(fx0 - 420, fy - 420, 840, 840); c.restore(); }
    // contact shadow: tight and dark on the ground; smaller, softer and lighter in the air
    const sw = 260 * (1 - 0.38 * u), sa = 0.7 * (1 - 0.42 * u);
    c.save(); c.filter = `blur(${(6 + 22 * u).toFixed(1)}px)`;
    c.translate(fx0, fy); c.scale(1, 0.15);
    const sg = c.createRadialGradient(0, 0, 0, 0, 0, sw);
    sg.addColorStop(0, `rgba(8,4,28,${sa.toFixed(3)})`); sg.addColorStop(.6, `rgba(8,4,28,${(sa * .55).toFixed(3)})`); sg.addColorStop(1, "rgba(8,4,28,0)");
    c.fillStyle = sg; c.beginPath(); c.arc(0, 0, sw, 0, Math.PI * 2); c.fill();
    c.restore(); c.filter = "none";
    // take-off ripple
    [0.1, 0.22].forEach((t0, i) => {
      const rp = clamp((lt - t0) / 0.6); if (rp <= 0 || rp >= 1) return;
      const R = 120 + oCubic(rp) * 520;
      c.save(); c.translate(fx0, fy); c.scale(1, 0.16);
      c.strokeStyle = `rgba(245,241,250,${(0.55 * (1 - rp) * (i ? .6 : 1)).toFixed(3)})`; c.lineWidth = 10;
      c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke(); c.restore();
    });
    // motes drifting up from under him (front canvas)
    const f = L.cf;
    s.motes.forEach(([dx, a, b, cc]) => {
      const tt = lt - 0.12 - a * 0.4; if (tt <= 0) return;
      const y = fy - 20 - tt * (160 + b * 260), x = fx0 + dx * 200 + Math.sin(tt * 5 + cc * 6) * 14;
      const al = clamp(tt / 0.15) * (1 - clamp(tt / 0.9)) * (0.35 + 0.5 * b) * (1 - land);
      if (al <= 0.01) return;
      const r = 1.5 + cc * 2.5;
      const g = f.createRadialGradient(x, y, 0, x, y, r * 3);
      g.addColorStop(0, `rgba(245,241,250,${al.toFixed(3)})`); g.addColorStop(1, "rgba(220,211,240,0)");
      f.fillStyle = g; f.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    });
    // readout
    const la = k.env(0.22, 0.16);
    s.v.innerHTML = `+${(up / 360).toFixed(2)}<span style="font-size:48px;color:var(--bone)"> m</span>`;
    fx(s.lab, la, 0, `translateY(${((1 - la) * 18).toFixed(1)}px)`);
  },
});
