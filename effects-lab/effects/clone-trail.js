// Clone Trail: he dashes left, sweeps right and springs back to his mark, leaving a trail of time-delayed echo clones
// (fading, softening, the last one burning ember) that catch up with him and fold away.
FX.def("clone-trail", {
  name: "Clone Trail", cat: "person",
  desc: "The speaker dashes across the frame and back, leaving a trail of fading, time-delayed echo clones (the last one glowing ember) that snap back into them as they land on their mark.",
  use: "Speed, energy and 'moving fast' beats, transitions between ideas, or a stylish closer.",
  needs: ["cut", "plate"],
  params: { echoes: 6, label: "TRAIL" },   // echoes: number of clones, 1-12
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.04, -15, -0.5], ["pv-whoosh", 0.52, -16, 0.5], ["pv-whip", 1.06, -17, 0], ["pv-thump", 1.32, -16]],
  setup(L) {
    const P = this.params;
    const N = Math.max(1, Math.min(12, Math.round(+P.echoes) || 6));
    const ns = "http://www.w3.org/2000/svg";
    const holder = document.createElementNS(ns, "svg");
    holder.setAttribute("width", "0"); holder.setAttribute("height", "0");
    holder.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;";
    holder.innerHTML = `<filter id="clonetrail-ember" color-interpolation-filters="sRGB">
      <feFlood flood-color="#FF5A1F" result="f"/><feComposite in="f" in2="SourceAlpha" operator="in"/></filter>`;
    document.body.appendChild(holder);
    const clones = [];
    for (let j = N; j >= 1; j--) { const d = el("div", "person", L.IB); d.dataset.j = j; clones.push(d); }
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1470px;display:flex;align-items:center;gap:14px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot"></span><span class="nm" style="color:var(--ivory)"></span><span>· ${String(N).padStart(2, "0")} ECHO${N === 1 ? "" : "ES"} · 45 MS</span>`;
    lab.querySelector(".nm").textContent = String(P.label);
    return { clones, N, lab };
  },
  frame(k, L, s) {
    // the path: dash left, sweep right, spring home
    const X = (t) => {
      if (t <= 0.06) return 0;
      if (t < 0.5) return -300 * ioQuint(clamp((t - 0.06) / 0.38));
      if (t < 1.02) return lerp(-300, 240, ioQuint(clamp((t - 0.52) / 0.44)));
      return 240 * (1 - spring(t - 1.02, 0.62, 13));
    };
    const lt = k.lt, x = X(lt);
    // swap the live footage for plate + cut-out only while he is displaced (cross-fades at both ends)
    const pres = clamp(lt / 0.06) * (1 - clamp((lt - 1.5) / 0.2));
    L.plate(pres > 0.001);
    L.video({ opacity: 1 - pres });
    L.cut(pres > 0.001, { transform: `translateX(${x.toFixed(1)}px)` });
    const dt = 0.045;
    for (const d of s.clones) {
      const j = +d.dataset.j, xj = X(lt - j * dt), sep = Math.abs(x - xj);
      const a = (j === s.N ? 0.26 : (1 - (j - 1) / s.N) * 0.62) * clamp(sep / 60) * pres;
      d.style.opacity = a.toFixed(3);
      if (a < 0.005) continue;
      d.style.transform = `translateX(${xj.toFixed(1)}px)`;
      L.person(d, Math.max(0, k.ft - j));
      d.style.filter = j === s.N ? "url(#clonetrail-ember) blur(1.5px)"
        : `brightness(${(1 - 0.09 * j).toFixed(2)}) contrast(1.05) blur(${(0.4 + j * 0.45).toFixed(2)}px)`;
    }
    const la = k.env(0.3, 0.25);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
