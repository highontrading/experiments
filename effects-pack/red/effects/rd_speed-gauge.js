// Speed Gauge: an oxblood glass instrument dial lands over the floor band, its scale draws on and the needle whips into the redline.
FX.def("rd_speed-gauge", {
  name: "Speed Gauge", cat: "data",
  desc: "A smoked-oxblood instrument dial lands below him, its ivory scale draws on, and a champagne-tipped needle whips across with a motion trail and shudders in the crimson red zone while the readout races up.",
  use: "Hype, intensity and 'level up' beats: anything running hot, fast or at its limit.",
  needs: [],
  params: { value: 7.3, max: 8, red: 6.4, label: "Intensity", unit: "× 1000 · RPM" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-glass", 0.0, -17], ["pv-tick2", 0.12, -24], ["pv-riser", 0.14, -21], ["pv-whip", 0.2, -15], ["pv-thump", 0.4, -14], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const C = 640, R = 270;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:${540 - C / 2}px;top:${1290 - C / 2}px;width:${C}px;height:${C}px;`;
    const disc = el("div", "abs", wrap);
    disc.style.cssText = `left:${C / 2 - R}px;top:${C / 2 - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;
      background:radial-gradient(circle at 50% 38%, rgba(58,10,18,.78), rgba(22,3,7,.86) 70%, rgba(12,1,4,.92));
      backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);
      box-shadow:0 40px 90px rgba(20,0,4,.6), 0 10px 26px rgba(20,0,4,.45), inset 0 1px 0 rgba(242,237,227,.14), inset 0 -20px 60px rgba(0,0,0,.35);`;
    const cv = el("canvas", "", wrap); cv.width = C * 2; cv.height = C * 2;
    cv.style.cssText = `position:absolute;left:0;top:0;width:${C}px;height:${C}px;`;
    const g = cv.getContext("2d"); g.scale(2, 2);
    const read = el("div", "abs", wrap);
    read.style.cssText = `left:0;width:${C}px;top:${C / 2 + 50}px;text-align:center;`;
    read.innerHTML = `<div class="v" style="font:600 92px/1 'Inter Display',Inter,var(--sans);letter-spacing:-.03em;color:var(--ivory);font-variant-numeric:tabular-nums">0.0</div>
      <div style="margin-top:12px;font:500 20px var(--mono);letter-spacing:.26em;color:rgba(242,237,227,.55);text-transform:uppercase">${P.unit}</div>`;
    const lab = el("div", "abs", wrap);
    lab.style.cssText = `left:0;width:${C}px;top:${C / 2 - 128}px;text-align:center;font:500 21px var(--mono);letter-spacing:.34em;color:rgba(242,237,227,.6);text-transform:uppercase;`;
    lab.textContent = P.label;
    const red = el("div", "abs", wrap);
    red.style.cssText = `left:${C / 2 - 80}px;width:160px;top:${C / 2 + 196}px;text-align:center;padding:7px 0 6px;border-radius:999px;border:1px solid rgba(233,185,181,.55);background:rgba(158,28,42,.35);font:700 17px var(--mono);letter-spacing:.3em;color:#E9B9B5;text-transform:uppercase;white-space:nowrap;`;
    red.textContent = "Redline";
    return { wrap, disc, cv, g, C, R, v: read.querySelector(".v"), read, lab, red };
  },
  frame(k, L, s) {
    const P = this.params, { g, C, R } = s, cx = C / 2, cy = C / 2;
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const a = spring(lt, 0.78, 15);
    fx(s.wrap, Math.min(clamp(lt / 0.12), 1 - ex), (1 - clamp(lt / 0.16)) * 10 + ex * 10,
      `translateY(${((1 - a) * 90 + ex * 40).toFixed(1)}px) scale(${(0.9 + 0.1 * a - 0.06 * ex).toFixed(4)})`);
    // needle value: whip with overshoot, then shudder in the red
    const A0 = Math.PI * 0.75, SW = Math.PI * 1.5;
    const val = (t) => { const sp = spring(t - 0.2, 0.55, 10); let v = P.value * sp;
      if (t > 0.38) v += 0.07 * Math.sin((t - 0.38) * 62) * Math.exp(-(t - 0.38) * 4.5);
      return clamp(v, 0, P.max + 0.04) * (1 - 0.5 * ex); };
    const v = val(lt), vPrev = val(lt - 0.05);
    const ang = (x) => A0 + SW * (x / P.max);
    const draw = clamp((lt - 0.06) / 0.32), dE = oCubic(draw);
    g.clearRect(0, 0, C, C);
    g.lineCap = "round";
    // bezel rings
    g.strokeStyle = "rgba(242,237,227,.22)"; g.lineWidth = 1.2;
    g.beginPath(); g.arc(cx, cy, R - 14, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(242,237,227,.1)";
    g.beginPath(); g.arc(cx, cy, R - 4, 0, Math.PI * 2); g.stroke();
    // red zone band
    const inRed = v >= P.red;
    const rz0 = ang(P.red), rz1 = ang(P.max);
    const rzEnd = Math.min(rz1, A0 + SW * dE);
    if (rzEnd > rz0) {
      const glow = inRed ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(lt * 40)) : 0.55;
      const gr = g.createLinearGradient(cx + Math.cos(rz0) * R, cy + Math.sin(rz0) * R, cx + Math.cos(rz1) * R, cy + Math.sin(rz1) * R);
      gr.addColorStop(0, "rgba(158,28,42,.9)"); gr.addColorStop(1, `rgba(214,62,78,${(0.75 + 0.25 * glow).toFixed(3)})`);
      g.strokeStyle = gr; g.lineWidth = 16; g.lineCap = "butt";
      g.beginPath(); g.arc(cx, cy, R - 46, rz0, rzEnd); g.stroke();
      if (inRed) { g.save(); g.globalAlpha = 0.35 * glow; g.filter = "blur(10px)"; g.lineWidth = 26;
        g.beginPath(); g.arc(cx, cy, R - 46, rz0, rzEnd); g.stroke(); g.restore(); }
      g.lineCap = "round";
    }
    // scale: ticks + numerals, drawn on in sweep order
    const steps = P.max * 5;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; if (u > dE + 1e-6) break;
      const th = A0 + SW * u, major = i % 5 === 0, hot = u * P.max >= P.red - 1e-6;
      const r0 = R - (major ? 68 : 58), r1 = R - 32;
      const lit = clamp((v / P.max - u) * 14 + 1);   // ticks behind the needle brighten
      g.strokeStyle = hot ? `rgba(233,185,181,${major ? .95 : .7})` : `rgba(242,237,227,${((major ? .62 : .32) + lit * .35).toFixed(3)})`;
      g.lineWidth = major ? 3.2 : 1.6;
      g.beginPath(); g.moveTo(cx + Math.cos(th) * r0, cy + Math.sin(th) * r0); g.lineTo(cx + Math.cos(th) * r1, cy + Math.sin(th) * r1); g.stroke();
      if (major) {
        g.fillStyle = hot ? "#E9B9B5" : "rgba(242,237,227,.88)";
        g.font = "500 26px Mono"; g.textAlign = "center"; g.textBaseline = "middle";
        const rn = R - 100; g.fillText(String(i / 5), cx + Math.cos(th) * rn, cy + Math.sin(th) * rn);
      }
    }
    // progress arc (inner hairline) up to the needle
    if (v > 0.01) {
      g.strokeStyle = "rgba(242,237,227,.5)"; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, R - 24, A0, ang(Math.min(v, P.max))); g.stroke();
    }
    // needle trail (motion smear)
    if (lt > 0.18 && ex < 1) {
      const t0a = ang(Math.min(vPrev, v)), t1a = ang(Math.max(vPrev, v));
      if (t1a - t0a > 0.01) {
        const gr = g.createRadialGradient(cx, cy, 20, cx, cy, R - 40);
        gr.addColorStop(0, "rgba(242,237,227,0)"); gr.addColorStop(1, "rgba(242,237,227,.2)");
        g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 40, t0a, t1a); g.closePath(); g.fill();
      }
    }
    // needle
    const th = ang(v);
    g.save(); g.translate(cx, cy); g.rotate(th);
    g.shadowColor = "rgba(10,0,2,.6)"; g.shadowBlur = 14; g.shadowOffsetY = 6;
    g.fillStyle = "#F2EDE3";
    g.beginPath(); g.moveTo(-34, -6); g.lineTo(R - 70, -1.6); g.lineTo(R - 54, 0); g.lineTo(R - 70, 1.6); g.lineTo(-34, 6); g.closePath(); g.fill();
    g.shadowColor = "transparent";
    g.fillStyle = "#E6CF9F";
    g.beginPath(); g.moveTo(R - 112, -2.6); g.lineTo(R - 54, 0); g.lineTo(R - 112, 2.6); g.closePath(); g.fill();
    g.restore();
    // hub
    const hg = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 22);
    hg.addColorStop(0, "#3A1016"); hg.addColorStop(1, "#0B0708");
    g.fillStyle = hg; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#E6CF9F"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#F2EDE3"; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
    // readout + labels
    txt(s.v, fmt(Math.max(0, v), 1));
    s.v.style.color = inRed ? "#F2EDE3" : "rgba(242,237,227,.92)";
    const ra = clamp((lt - 0.4) / 0.14);
    fx(s.red, inRed ? oCubic(ra) * (0.75 + 0.25 * Math.sin(lt * 40)) : 0, 0, `translateY(${((1 - oExpo(ra)) * 10).toFixed(1)}px)`);
    const la = clamp((lt - 0.1) / 0.25);
    fx(s.read, oCubic(la), 0, `translateY(${((1 - oExpo(la)) * 18).toFixed(1)}px)`);
    fx(s.lab, oCubic(la), 0);
    // a small physical kick when the needle slams the red zone
    const kick = Math.exp(-Math.max(0, lt - 0.4) * 9) * (lt > 0.4 ? 1 : 0);
    L.cam({ s: 1 + 0.012 * kick, y: Math.sin(lt * 70) * 3 * kick });
  },
});
