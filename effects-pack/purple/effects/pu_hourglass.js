// Hourglass: a lacquered glass hourglass floats in beside him, flips over with weight, and saffron sand pours while a timer runs down.
FX.def("pu_hourglass", {
  name: "Hourglass", cat: "data",
  desc: "An elegant glass hourglass with lacquered plum caps floats in beside him, turns over with real weight and pours glowing saffron sand while a serif timer counts down.",
  use: "Deadlines, 'time is running out', limited drops and countdown beats.",
  needs: [],
  params: { label: "Time left", from: 60, to: 12 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -19, -0.5], ["pv-whoosh", 0.18, -18, -0.4], ["pv-thump", 0.5, -14, -0.4], ["tick-tock", 0.58, -24, -0.4], ["pv-reverse", 0.95, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:172px;top:1108px;width:0;";
    rd.innerHTML = `<div style="position:absolute;left:-150px;width:300px;text-align:center;font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(245,241,250,.7)">${P.label}</div>
      <div class="n" style="position:absolute;left:-150px;width:300px;top:28px;text-align:center;font:400 104px/1 var(--serif);letter-spacing:-.02em;color:var(--ivory);text-shadow:0 10px 30px rgba(8,4,28,.45);font-variant-numeric:tabular-nums"></div>`;
    // sand grain texture (pre-rendered once)
    const tex = document.createElement("canvas"); tex.width = tex.height = 128;
    const g = tex.getContext("2d"), r = rng(4242);
    for (let i = 0; i < 900; i++) { const v = r(); g.fillStyle = v < .5 ? `rgba(120,60,10,${(.08 + r() * .14).toFixed(2)})` : `rgba(255,236,190,${(.06 + r() * .14).toFixed(2)})`;
      g.fillRect(Math.floor(r() * 128), Math.floor(r() * 128), 1 + (r() < .2 ? 1 : 0), 1); }
    return { rd, n: rd.querySelector(".n"), pat: L.cf.createPattern(tex, "repeat") };
  },
  frame(k, L, s) {
    const c = L.cf, lt = k.lt, P = this.params;
    const HB = 168, R = 86, N = 6.5;
    const prof = (u) => N + (R - N) * (u < 0.68 ? Math.pow(Math.sin(u / 0.68 * Math.PI / 2), 0.85) : 1 - 0.13 * Math.pow((u - 0.68) / 0.32, 2));
    const bulb = (sgn, inset = 0) => { // sgn +1 = local bottom bulb, -1 = local top bulb
      c.beginPath();
      for (let i = 0; i <= 48; i++) { const u = i / 48; c.lineTo(-(prof(u) - inset), sgn * u * HB); }
      for (let i = 48; i >= 0; i--) { const u = i / 48; c.lineTo(prof(u) - inset, sgn * u * HB); }
      c.closePath(); };
    // timing
    const ent = spring(lt, 0.72, 12), ex = k.out(0.2, iCubic);
    const flip = spring(lt - 0.16, 0.76, 15);            // 0 -> 1 with a weighty overshoot
    const th = Math.PI * flip;
    const fall = iQuad(clamp((lt - 0.47) / 0.09));        // sand drops onto the neck after the turn
    const pour = ioSine(clamp((lt - 0.52) / 0.62));
    const cx = 172, cy = 868 + (1 - ent) * 70 - ex * 30;
    const sc = (0.86 + 0.14 * ent) * (1 - 0.1 * ex);
    const op = clamp(ent * 1.4) * (1 - ex);
    if (op <= 0.001) { s.rd.style.opacity = 0; return; }
    c.save();
    c.globalAlpha = op;
    // soft violet shadow + faint warm glow under the glass
    c.save(); c.translate(cx, cy);
    let gr = c.createRadialGradient(0, 30, 10, 0, 30, 260); gr.addColorStop(0, "rgba(8,4,28,.42)"); gr.addColorStop(1, "rgba(8,4,28,0)");
    c.fillStyle = gr; c.scale(0.75, 1.15); c.beginPath(); c.arc(0, 30, 260, 0, 7); c.fill(); c.restore();
    c.translate(cx, cy); c.scale(sc, sc); c.rotate(th);
    // --- sand (local coords). A = local bottom bulb (holds the sand first), B = local top bulb
    const H0 = 0.6 * HB;
    const hA = H0 * (1 - 0.72 * pour), hB = H0 * 0.72 * pour * 0.92;
    const sandFill = () => { const lg = c.createLinearGradient(-R, 0, R, 0);
      lg.addColorStop(0, "#E0902C"); lg.addColorStop(0.45, "#FFC266"); lg.addColorStop(1, "#D9852A"); return lg; };
    // bulb A
    c.save(); bulb(1, 3.5); c.clip();
    c.beginPath();
    if (fall <= 0) {          // resting in the lower bulb before the turn: a soft mound
      c.moveTo(-R - 4, HB + 2); c.lineTo(R + 4, HB + 2); c.lineTo(R + 4, HB - H0);
      c.quadraticCurveTo(0, HB - H0 - 26, -R - 4, HB - H0);
    } else {                  // after the turn the block drops onto the neck, then drains with a funnel dip
      const lo = lerp(HB - H0, 0, fall), hi = lo + hA, dip = lerp(-13, 16 * Math.min(1, pour * 3), fall);
      c.moveTo(-R - 4, lo - 2); c.lineTo(R + 4, lo - 2); c.lineTo(R + 4, hi);
      c.quadraticCurveTo(0, hi - dip * 2, -R - 4, hi);
    }
    c.closePath();
    c.fillStyle = sandFill(); c.fill(); c.fillStyle = s.pat; c.fill();
    c.restore();
    // bulb B: pile grows from its far end (world bottom after the flip)
    if (hB > 0.5) {
      c.save(); bulb(-1, 3.5); c.clip();
      const sy = -HB + hB, peak = Math.min(34, hB * 1.3);
      c.beginPath(); c.moveTo(-R - 4, -HB - 2); c.lineTo(R + 4, -HB - 2); c.lineTo(R + 4, sy - 2);
      c.quadraticCurveTo(0, sy + peak * 2, -R - 4, sy - 2); c.closePath();
      c.fillStyle = sandFill(); c.fill(); c.fillStyle = s.pat; c.fill();
      c.restore();
    }
    // stream through the neck (local -y = world down after the flip)
    if (fall >= 1 && pour < 0.995) {
      const sEnd = -HB + hB + Math.min(34, hB * 1.3);
      const lg = c.createLinearGradient(0, 4, 0, sEnd);
      lg.addColorStop(0, "rgba(255,200,110,1)"); lg.addColorStop(1, "rgba(255,181,71,.85)");
      c.strokeStyle = lg; c.lineWidth = 3.2; c.lineCap = "round";
      c.shadowColor = "rgba(255,181,71,.7)"; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(0, 2); c.lineTo(0, sEnd); c.stroke(); c.shadowBlur = 0;
      const rr = rng(k.F * 31 + 5); c.fillStyle = "rgba(255,214,150,.9)";
      for (let i = 0; i < 7; i++) { const yy = lerp(2, sEnd, rr()); c.fillRect((rr() - .5) * 5, yy, 1.6, 1.6); }
      // tiny splash on the pile
      c.fillStyle = "rgba(255,190,90,.55)";
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((rr() - .5) * 26, sEnd + rr() * 6, 1.4, 0, 7); c.fill(); }
    }
    // --- glass
    for (const sg of [1, -1]) {
      bulb(sg);
      const gg = c.createLinearGradient(-R, 0, R, 0);
      gg.addColorStop(0, "rgba(245,241,250,.16)"); gg.addColorStop(0.3, "rgba(245,241,250,.04)"); gg.addColorStop(0.75, "rgba(185,168,242,.05)"); gg.addColorStop(1, "rgba(245,241,250,.14)");
      c.fillStyle = gg; c.fill();
      c.strokeStyle = "rgba(245,241,250,.62)"; c.lineWidth = 2; c.stroke();
      // specular streak on the left shoulder of each bulb
      c.beginPath();
      for (let i = 8; i <= 40; i++) { const u = i / 48; c.lineTo(-(prof(u) - 14), sg * u * HB); }
      c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 9; c.lineCap = "round"; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2.2; c.stroke();
      c.beginPath();
      for (let i = 14; i <= 34; i++) { const u = i / 48; c.lineTo(prof(u) - 10, sg * u * HB); }
      c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 2; c.stroke();
    }
    // --- frame: two slim rods and lacquered caps
    for (const sx of [-1, 1]) {
      const x = sx * (R + 22);
      const rg = c.createLinearGradient(x - 5, 0, x + 5, 0);
      rg.addColorStop(0, "#4A3D96"); rg.addColorStop(0.3, "#E9E2FA"); rg.addColorStop(0.55, "#8E7CD6"); rg.addColorStop(1, "#231B52");
      c.fillStyle = rg; c.beginPath(); c.roundRect(x - 3.5, -HB - 6, 7, 2 * HB + 12, 3.5); c.fill();
    }
    for (const sg of [1, -1]) {
      const y = sg * (HB + 13), w = R + 40;
      const cg = c.createLinearGradient(0, y - 13, 0, y + 13);
      cg.addColorStop(0, "#3A2F7E"); cg.addColorStop(0.45, "#221B45"); cg.addColorStop(1, "#0D0A1C");
      c.fillStyle = cg; c.beginPath(); c.roundRect(-w, y - 13, 2 * w, 26, 10); c.fill();
      c.strokeStyle = "rgba(245,241,250,.35)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w + 10, y - 12.4); c.lineTo(w - 10, y - 12.4); c.stroke();
      c.fillStyle = "rgba(245,241,250,.5)"; c.beginPath(); c.arc(0, y, 3, 0, 7); c.fill();
    }
    c.restore();
    // --- timer readout
    const rp = spring(lt - 0.12, 0.75, 13);
    fx(s.rd, clamp(rp * 1.3) * (1 - ex), ex * 6, `translateY(${((1 - rp) * 30 - ex * 20).toFixed(1)}px)`);
    const sec = Math.round(lerp(+P.from, +P.to, ioSine(clamp((lt - 0.5) / 0.6))));
    txt(s.n, `0:${String(sec).padStart(2, "0")}`);
  },
});
