// Caffeine Meter: as he sips, a tall apothecary glass vial standing on the piano's music ledge fills with espresso (a thin pour
// from above, a crema head, a sloshing meniscus) while a milligram counter beside it ticks up.
FX.def("cs_caffeine-meter", {
  name: "Caffeine Meter", cat: "data",
  desc: "While he sips, a tall graduated glass vial on the piano ledge fills with glossy espresso from a thin pour, crema riding on a sloshing meniscus past the tick marks, as a serif milligram counter beside it ticks up to the dose.",
  use: "Coffee, energy and fuel beats: morning routines, productivity, 'how much did that take' moments or any level that rises while someone acts.",
  needs: [],
  params: { value: 95, unit: "mg", label: "Caffeine" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-glass", 0.02, -16, -0.5], ["bubble", 0.16, -21, -0.5], ["pv-riser", 0.18, -22, -0.4], ["pv-tick", 0.4, -23, -0.4], ["pv-tick", 0.55, -23, -0.4], ["pv-chime", 0.72, -18, -0.4], ["pv-reverse", 1.0, -22, -0.4]],
  setup(L) {
    const P = this.params;
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const card = el("div", "abs", L.IF);
    card.style.cssText = "left:200px;top:560px;width:150px;padding:18px 0 18px 18px;border-radius:22px;background:rgba(30,20,12,.55);" +
      "border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(16px) saturate(1.2);-webkit-backdrop-filter:blur(16px) saturate(1.2);box-shadow:0 18px 40px rgba(24,12,4,.5), inset 0 1px 0 rgba(255,240,220,.1);";
    card.innerHTML = `<div style="font:500 20px/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--bone)">${P.label}</div>
      <div class="n" style="font:400 92px/0.9 var(--serif);color:var(--cream);letter-spacing:-.02em;margin-top:12px;font-variant-numeric:tabular-nums">0</div>
      <div style="font:500 22px/1 var(--mono);letter-spacing:.2em;color:var(--tan);margin-top:6px">${P.unit.toUpperCase()}</div>`;
    return { cv, g: cv.getContext("2d"), card, n: card.querySelector(".n"), V: P.value };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    // entry: the vial springs up onto the ledge; exit: it sinks and fades
    const ein = spring(lt - 0.0, 0.62, 16), ex = k.out(0.18, iCubic);
    const op = clamp(lt / 0.06) * (1 - ex);
    if (op <= 0.001) { s.card.style.opacity = 0; return; }
    const X = 122, BASE = 906, Wd = 96, Ht = 368, TOP = BASE - Ht;
    const dy = (1 - ein) * 60 + ex * 30;
    // fill level 0..1 (eases toward 0.82 of the vial), with slosh
    const fillP = ioCubic(clamp((lt - 0.12) / 0.8));
    const FULL = 6.6, lvl = (s.V / 20) / FULL * fillP;
    const slosh = (6 * Math.exp(-Math.max(0, lt - 0.9) * 5) * (fillP > 0 ? 1 : 0)) * Math.sin(lt * 17);
    g.save(); g.globalAlpha = op; g.translate(0, dy);
    const x0 = X - Wd / 2, x1 = X + Wd / 2, rB = 20;
    const body = (inset) => { const a = x0 + inset, b = x1 - inset, t = TOP + 18, bot = BASE - inset;
      g.beginPath(); g.moveTo(a, t); g.lineTo(a, bot - rB); g.quadraticCurveTo(a, bot, a + rB, bot); g.lineTo(b - rB, bot); g.quadraticCurveTo(b, bot, b, bot - rB); g.lineTo(b, t); };
    // contact shadow on the ledge (falls left, away from the window)
    g.save(); g.filter = "blur(7px)"; g.fillStyle = "rgba(24,12,4,.6)"; g.beginPath(); g.ellipse(X - 14, BASE + 3, Wd * 0.62, 9, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // glass body tint
    body(0); g.closePath(); g.fillStyle = "rgba(40,24,12,.22)"; g.fill(); g.save(); body(0); g.closePath(); g.clip(); g.filter = "blur(6px)"; g.fillStyle = "rgba(255,238,215,.10)"; g.fillRect(x0 + 6, TOP, Wd - 12, Ht); g.restore();
    // liquid
    const innerB = BASE - 7, innerT = TOP + 24, H = innerB - innerT;
    const ly = innerB - H * lvl;
    if (lvl > 0.003) {
      g.save(); body(7); g.closePath(); g.clip();
      const lg = g.createLinearGradient(x0, 0, x1, 0);
      lg.addColorStop(0, "#0E0603"); lg.addColorStop(0.35, "#1C0D05"); lg.addColorStop(0.72, "#30170A"); lg.addColorStop(0.88, "#4A2410"); lg.addColorStop(1, "#120803");
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(x0, 2000); g.lineTo(x0, ly - slosh); g.quadraticCurveTo(X, ly + 6, x1, ly + slosh); g.lineTo(x1, 2000); g.closePath(); g.fill();
      // crema head
      const cg = g.createLinearGradient(0, ly - 8, 0, ly + 20);
      cg.addColorStop(0, "rgba(226,178,116,1)"); cg.addColorStop(0.45, "rgba(184,118,60,.95)"); cg.addColorStop(1, "rgba(110,60,26,0)");
      g.fillStyle = cg;
      g.beginPath(); g.moveTo(x0, ly - slosh - 2); g.quadraticCurveTo(X, ly + 4, x1, ly + slosh - 2); g.lineTo(x1, ly + 22); g.lineTo(x0, ly + 22); g.closePath(); g.fill();
      // fine bubbles in the crema
      const r = rng(17);
      for (let i = 0; i < 16; i++) { const bx = x0 + 10 + r() * (Wd - 20), by = ly + 2 + r() * 9 + (bx - X) / Wd * slosh * 2;
        g.fillStyle = `rgba(240,214,170,${(0.35 + r() * 0.4).toFixed(2)})`; g.beginPath(); g.arc(bx, by, 1 + r() * 1.6, 0, 7); g.fill(); }
      // glossy reflection of the window running down the liquid's right side
      const rg = g.createLinearGradient(x1 - 26, 0, x1 - 8, 0);
      rg.addColorStop(0, "rgba(255,226,190,0)"); rg.addColorStop(0.6, "rgba(255,226,190,.28)"); rg.addColorStop(1, "rgba(255,226,190,0)");
      g.fillStyle = rg; g.fillRect(x1 - 26, ly + 14, 18, innerB - ly);
      g.restore();
    }
    // the pour: a thin, glossy stream from above while filling
    const pour = clamp((lt - 0.08) / 0.06) * (1 - clamp((lt - 0.86) / 0.08));
    if (pour > 0.01 && lvl < 0.9) {
      const st = TOP - 70, w = 5.5 * pour;
      g.save(); g.globalAlpha = op * Math.min(1, pour * 1.4);
      const sg = g.createLinearGradient(X - 6, 0, X + 6, 0);
      sg.addColorStop(0, "#1A0C05"); sg.addColorStop(0.6, "#5A2C12"); sg.addColorStop(0.8, "rgba(255,214,170,.8)"); sg.addColorStop(1, "#2A1408");
      g.fillStyle = sg;
      g.beginPath(); g.moveTo(X - w / 2 + 2, st); for (let y = st; y <= ly; y += 8) g.lineTo(X - w / 2 + Math.sin(y * 0.05 + lt * 30) * 1.2, y);
      for (let y = ly; y >= st; y -= 8) g.lineTo(X + w / 2 + Math.sin(y * 0.05 + lt * 30) * 1.2, y); g.closePath();
      const fade = g.createLinearGradient(0, st, 0, st + 60);
      g.fill();
      // fade the stream's top so it reads as coming from above frame-of-interest
      g.globalCompositeOperation = "destination-out"; fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fade; g.fillRect(X - 10, st - 2, 20, 62);
      g.restore();
    }
    // graduation marks (left side of the glass)
    g.font = "500 20px Mono"; g.textBaseline = "middle";
    for (let i = 1; i <= 6; i++) { const y = innerB - H * (i / FULL); const major = i % 2 === 0;
      g.fillStyle = "rgba(244,235,221,.72)"; g.fillRect(x0 + 8, y - 1, major ? 22 : 12, 2);
      if (major) { g.fillStyle = "rgba(244,235,221,.66)"; g.fillText(String(i * 20), x0 + 34, y + 1); } }
    // the vermilion level marker that rides the meniscus
    if (lvl > 0.02) { g.fillStyle = "#E4572E"; g.beginPath(); g.moveTo(x1 + 8, ly); g.lineTo(x1 + 20, ly - 7); g.lineTo(x1 + 20, ly + 7); g.closePath(); g.fill(); }
    // glass: rims, edge darkening and window speculars on the right
    body(0); g.strokeStyle = "rgba(244,235,221,.68)"; g.lineWidth = 2.6; g.stroke();
    const eg = g.createLinearGradient(x0, 0, x1, 0);
    eg.addColorStop(0, "rgba(24,12,4,.28)"); eg.addColorStop(0.12, "rgba(255,240,220,0)"); eg.addColorStop(0.18, "rgba(255,240,220,.1)"); eg.addColorStop(0.24, "rgba(255,240,220,0)");
    eg.addColorStop(0.78, "rgba(255,240,220,0)"); eg.addColorStop(0.86, "rgba(255,246,232,.55)"); eg.addColorStop(0.9, "rgba(255,246,232,.08)"); eg.addColorStop(1, "rgba(255,240,220,.3)");
    body(0); g.closePath(); g.fillStyle = eg; g.fill();
    // lip
    g.strokeStyle = "rgba(244,235,221,.75)"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, TOP + 18, Wd / 2 + 4, 8, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,246,232,.9)"; g.lineWidth = 2; g.beginPath(); g.ellipse(X, TOP + 18, Wd / 2 + 4, 8, 0, -0.6, 0.5); g.stroke();
    // halation on the bright speculars
    g.restore();
    // readout
    const v = Math.round(s.V * fillP);
    txt(s.n, String(v));
    const cin = oExpo(clamp((lt - 0.06) / 0.3));
    fx(s.card, op * clamp((lt - 0.06) / 0.08), 0, `translate(${((1 - cin) * -24).toFixed(1)}px, ${(dy * 0.6).toFixed(1)}px)`);
  },
});
