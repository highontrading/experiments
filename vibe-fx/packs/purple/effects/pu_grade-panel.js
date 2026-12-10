// Grade Panel: a glass colour-grading panel with three wheels; a cursor drags the Gain puck toward saffron and the footage warms live.
FX.def("pu_grade-panel", {
  name: "Grade Panel", cat: "ui",
  desc: "A glass colour-grading panel with Lift, Gamma and Gain wheels rises over his legs; a cursor drags the Gain puck toward saffron and the whole shot warms live, readouts ticking, before the grade settles back.",
  use: "Talking about colour, editing or 'the look', or any before/after moment where the grade itself is the point.",
  needs: [],
  params: { wheels: ["Lift", "Gamma", "Gain"] },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -17], ["pv-pop", 0.12, -22, -0.3], ["pv-pop2", 0.17, -22, 0.0], ["pv-pop3", 0.22, -22, 0.3], ["pv-click", 0.36, -15, 0.3], ["pv-shimmer", 0.44, -21, 0.2], ["pv-tick2", 0.78, -19, 0.3], ["pv-whoosh", 0.96, -20]],
  setup(L) {
    const P = this.params;
    const svgFilt = el("div", "abs", L.OV);
    svgFilt.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="puGrade" color-interpolation-filters="sRGB">
      <feColorMatrix class="m" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter></svg>`;
    const pn = el("div", "abs", L.OV);
    pn.style.cssText = "left:76px;top:1170px;width:884px;height:400px;border-radius:32px;background:linear-gradient(180deg,rgba(30,22,68,.80),rgba(18,13,42,.86));border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(24px) saturate(1.3);-webkit-backdrop-filter:blur(24px) saturate(1.3);box-shadow:0 40px 90px rgba(8,4,28,.55),0 10px 28px rgba(8,4,28,.35),inset 0 1px 0 rgba(255,255,255,.09);";
    const wheelsHtml = P.wheels.map((n, i) => `
      <div class="wh" style="position:absolute;left:${147 + i * 295 - 104}px;top:78px;width:208px;height:208px;">
        <div style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from -45deg,#FFB547,#F2C9A8 50deg,#DCD3F0 110deg,#B9A8F2 170deg,#6E5BD6 235deg,#9A78DE 300deg,#FFB547);opacity:.9"></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(20,14,46,.96) 0%,rgba(20,14,46,.82) 30%,rgba(20,14,46,.35) 64%,rgba(20,14,46,.05) 86%,rgba(20,14,46,0) 100%)"></div>
        <div style="position:absolute;inset:-7px;border-radius:50%;border:1px solid rgba(245,241,250,.2)"></div>
        <div style="position:absolute;left:103px;top:22px;width:1px;height:164px;background:rgba(245,241,250,.12)"></div>
        <div style="position:absolute;top:103px;left:22px;height:1px;width:164px;background:rgba(245,241,250,.12)"></div>
        <div style="position:absolute;left:84px;top:84px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(245,241,250,.10)"></div>
        <div class="pk" style="position:absolute;left:104px;top:104px;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:2.5px solid var(--ivory);background:rgba(13,10,28,.6);box-shadow:0 4px 12px rgba(8,4,28,.6)"></div>
      </div>
      <div class="lb" style="position:absolute;left:${147 + i * 295 - 130}px;width:260px;top:304px;text-align:center;">
        <div style="font:500 21px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--bone)">${n}</div>
        <div class="vl" style="margin-top:10px;display:flex;justify-content:center;font:500 20px var(--mono);letter-spacing:.02em;color:var(--muted)"><span style="width:78px">0.00</span><span style="width:78px">0.00</span><span style="width:78px">0.00</span></div>
      </div>`).join("");
    pn.innerHTML = `
      <div style="position:absolute;left:34px;top:26px;font:500 21px var(--mono);letter-spacing:.22em;color:var(--bone)">PRIMARIES <span style="color:var(--faint)">·</span> WHEELS</div>
      <div style="position:absolute;right:30px;top:20px;display:flex;align-items:center;gap:10px;padding:7px 14px;border-radius:999px;border:1px solid rgba(245,241,250,.16);font:500 19px var(--mono);letter-spacing:.2em;color:var(--ivory)"><span class="lv" style="width:8px;height:8px;border-radius:50%;background:var(--ivory)"></span>LIVE</div>
      ${wheelsHtml}`;
    const cur = el("div", "abs", L.OV);
    cur.innerHTML = `<svg width="46" height="54" viewBox="0 0 27 31" style="filter:drop-shadow(0 8px 12px rgba(8,4,28,.6))">
      <path d="M2 2 L2 24 L8 18.5 L12.2 28 L16.2 26.3 L12.1 17 L20 17 Z" fill="#0D0A1C" stroke="#F5F1FA" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:2px solid var(--saffron);";
    return { m: svgFilt.querySelector(".m"), pn, wh: [...pn.querySelectorAll(".wh")], pk: [...pn.querySelectorAll(".pk")],
      lb: [...pn.querySelectorAll(".lb")], vl: [...pn.querySelectorAll(".vl")], lv: pn.querySelector(".lv"), cur, ring };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // panel: spring up, fall away with a soft blur
    const pin = spring(lt, 0.72, 15), pex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.pn, clamp(lt / 0.12) * (1 - pex), pex * 10, `translateY(${((1 - pin) * 110 + pex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    s.wh.forEach((w, i) => { const a = spring(lt - 0.08 - i * 0.05, 0.6, 16);
      w.style.transform = `scale(${(0.7 + 0.3 * a).toFixed(4)}) rotate(${((1 - a) * -40).toFixed(2)}deg)`; w.style.opacity = clamp(a * 1.4).toFixed(3); });
    // the drag: gain puck travels to the saffron rim (top-right), gamma follows a little
    const drag = ioCubic(clamp((lt - 0.38) / 0.42));
    const reset = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const g = drag * (1 - reset);
    const ang = -45 * Math.PI / 180 - Math.PI / 2 + 0.08;   // saffron sits at the top-right of the wheel
    const R = 62;
    const offs = [[-0.22, 0.32], [0.34, 0.45], [1, 1]];     // lift goes slightly cool, gamma and gain warm
    s.pk.forEach((p, i) => {
      const [a0, m] = offs[i], an = i === 0 ? ang + Math.PI * 0.95 : ang;
      const r = R * g * m * (i === 0 ? 0.6 : 1), x = Math.cos(an) * r, y = Math.sin(an) * r;
      p.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if (i === 2) { p.style.background = g > 0.04 ? "var(--saffron)" : "rgba(13,10,28,.6)"; p.style.borderColor = g > 0.04 ? "#FFE2B0" : "var(--ivory)";
        p.style.boxShadow = g > 0.04 ? `0 0 ${(24 * g).toFixed(1)}px rgba(255,181,71,.7),0 4px 12px rgba(8,4,28,.6)` : "0 4px 12px rgba(8,4,28,.6)"; }
    });
    const vals = [[-0.02, 0.01, 0.05], [0.04, 0.01, -0.03], [0.14, 0.05, -0.1]];
    s.vl.forEach((v, i) => {
      [...v.children].forEach((sp, j) => { const n = vals[i][j] * g; txt(sp, (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(2)); });
      v.style.color = i === 2 && g > 0.05 ? "var(--ivory)" : "var(--muted)"; });
    s.lv.style.opacity = (0.45 + 0.55 * (0.5 + 0.5 * Math.cos(lt * 12))).toFixed(3);
    // live grade on the footage (warm highlights, slightly cooler lifted shadows)
    const r = 1 + 0.2 * g, gg = 1 + 0.06 * g, b = 1 - 0.16 * g;
    s.m.setAttribute("values", `${r.toFixed(4)} ${(0.03 * g).toFixed(4)} 0 0 ${(0.005 * g).toFixed(4)}  0 ${gg.toFixed(4)} 0 0 ${(0.004 * g).toFixed(4)}  0 0 ${b.toFixed(4)} 0 ${(0.035 * g).toFixed(4)}  0 0 0 1 0`);
    if (g > 0.002) L.video({ filter: `url(#puGrade) saturate(${(1 + 0.12 * g).toFixed(4)}) contrast(${(1 + 0.05 * g).toFixed(4)})` });
    // cursor: glides in, grabs the gain puck, drags, releases and leaves
    const px = 76 + 147 + 2 * 295, py = 1170 + 78 + 104;   // gain wheel centre (screen)
    const tx = px + Math.cos(ang) * R * drag, ty = py + Math.sin(ang) * R * drag;
    const ci = oExpo(clamp((lt - 0.1) / 0.28)), co = iCubic(clamp((lt - 0.86) / 0.22));
    const cx = lerp(980, px, ci) + (lt > 0.38 ? tx - px : 0) + co * 160, cy = lerp(1700, py, ci) - Math.sin(ci * Math.PI) * 60 + (lt > 0.38 ? ty - py : 0) + co * 220;
    const press = lt > 0.36 && lt < 0.82;
    fx(s.cur, clamp((lt - 0.1) / 0.08) * (1 - co), 0, `translate(${(cx - 4).toFixed(1)}px,${(cy - 4).toFixed(1)}px) scale(${press ? 0.9 : 1})`);
    const rp = clamp((lt - 0.36) / 0.3);
    fx(s.ring, (1 - rp) * (lt > 0.36 ? 1 : 0), 0, `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${(0.4 + 1.2 * oCubic(rp)).toFixed(3)})`);
  },
});
