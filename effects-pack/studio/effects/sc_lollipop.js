// Lollipop Chart: thin graphite stems rise out of the studio floor behind him to dots of different heights (with
// contact shadows), the tallest turns copper and gets a value tag; then the stems sink back into the floor.
FX.def("sc_lollipop", {
  name: "Lollipop Chart", cat: "data",
  desc: "Thin graphite stems rise out of the studio floor behind him like real objects, each topped by a dot with a soft contact shadow; the tallest dot turns copper and a value tag pops above it before the stems sink back into the floor.",
  use: "Comparing a handful of values with one clear winner: best week, top product, peak month, most-used tool.",
  needs: ["cut"],
  params: { values: [38, 55, 47, 72, 96, 81], label: "96K", title: "Saves per week", sub: "W1 — W6" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -21, -0.4], ["pv-pop3", 0.08, -22, -0.5], ["pv-pop3", 0.18, -22, -0.4], ["pv-pop3", 0.28, -22, -0.3], ["pv-pop2", 0.4, -20, -0.3], ["pv-chime", 0.62, -18, -0.3], ["pv-reverse", 0.98, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const ttl = el("div", "abs", L.OV);
    ttl.style.cssText = "left:72px;top:392px";
    ttl.innerHTML = `<div class="serif" style="font-size:62px;line-height:1;color:var(--ink)">${P.title.split(" ")[0]} <i>${P.title.split(" ").slice(1).join(" ")}</i></div>
      <div style="font:500 21px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.72);margin-top:12px">${P.sub}</div>`;
    const tag = el("div", "glass-dark abs", L.IB);
    tag.style.cssText += "padding:10px 18px;border-radius:14px;display:flex;align-items:baseline;gap:10px;transform-origin:50% 100%";
    tag.innerHTML = `<span class="serif" style="font-size:46px;line-height:1;color:var(--ivory)">${P.label}</span><span style="font:500 18px var(--mono);letter-spacing:.16em;color:rgba(245,247,246,.72)">PEAK</span>`;
    return { ttl, tag };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, d = k.d;
    L.cut(true);
    const BASE = 1452, X = (i) => 96 + i * 60, Y = (v) => BASE - v * 8.4;
    const top = P.values.indexOf(Math.max(...P.values));
    const ex = clamp((lt - (d - 0.2)) / 0.18);
    const c = L.cb;
    c.save();
    // baseline hairline on the floor (where the cove meets the floor), drawn left to right
    const bl = oExpo(clamp(lt / 0.3)) * (1 - iCubic(ex));
    c.strokeStyle = "rgba(18,24,32,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(72, BASE); c.lineTo(72 + (X(P.values.length - 1) + 40 - 72) * bl, BASE); c.stroke();
    P.values.forEach((v, i) => {
      const g = oQuint(clamp((lt - 0.06 - i * 0.05) / 0.36)) * (1 - iCubic(clamp((ex - i * 0.03) / 0.7)));
      if (g <= 0.002) return;
      const x = X(i), yT = lerp(BASE, Y(v), g);
      // contact shadow at the base + soft cast shadow of the dot on the backdrop (light from screen-left)
      const sg = c.createRadialGradient(x + 6, BASE + 2, 1, x + 6, BASE + 2, 26);
      sg.addColorStop(0, "rgba(38,56,70,.32)"); sg.addColorStop(1, "rgba(38,56,70,0)");
      c.fillStyle = sg; c.beginPath(); c.ellipse(x + 6, BASE + 2, 26, 7, 0, 0, 7); c.fill();
      c.save(); c.filter = "blur(6px)"; c.fillStyle = "rgba(38,56,70,.16)"; c.beginPath(); c.arc(x + 26, yT + 30, 15, 0, 7); c.fill(); c.restore();
      // stem
      const st = c.createLinearGradient(x - 2, 0, x + 2, 0); st.addColorStop(0, "#3C4B57"); st.addColorStop(1, "#1B232C");
      c.fillStyle = st; c.fillRect(x - 2, yT, 4, BASE - yT);
      // dot (springs when the stem lands)
      const land = spring(lt - 0.06 - i * 0.05 - 0.3, 0.45, 26);
      const r = 17 * (0.7 + 0.3 * clamp(land, 0, 1.3)) * (g < 1 ? 1 : 1);
      const isTop = i === top && lt > 0.62;
      const dg = c.createRadialGradient(x - r * 0.4, yT - r * 0.4, 1, x, yT, r);
      if (isTop) { dg.addColorStop(0, "#DDA071"); dg.addColorStop(.5, "#B8703F"); dg.addColorStop(1, "#8A5129"); }
      else { dg.addColorStop(0, "#6F8492"); dg.addColorStop(.45, "#27323C"); dg.addColorStop(1, "#121820"); }
      c.fillStyle = dg; c.beginPath(); c.arc(x, yT, r, 0, 7); c.fill();
      if (isTop) { const q = clamp((lt - 0.62) / 0.4); c.strokeStyle = `rgba(184,112,63,${(0.6 * (1 - q)).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, yT, r + 6 + q * 22, 0, 7); c.stroke(); }
    });
    c.restore();
    // value tag above the tallest
    const tp = spring(lt - 0.66, 0.55, 18), to = clamp((lt - (d - 0.24)) / 0.12);
    const x = X(top), y = Y(P.values[top]);
    s.tag.style.left = (x - 70) + "px"; s.tag.style.top = (y - 100) + "px";
    fx(s.tag, clamp(tp * 1.5) * (1 - to), 0, `translateY(${((1 - tp) * 16).toFixed(1)}px) scale(${(0.8 + 0.2 * clamp(tp, 0, 1.2)).toFixed(3)})`);
    const ta = k.env(0.24, 0.18, oExpo);
    fx(s.ttl, ta, (1 - ta) * 5, `translateY(${((1 - ta) * 14).toFixed(1)}px)`);
  },
});
