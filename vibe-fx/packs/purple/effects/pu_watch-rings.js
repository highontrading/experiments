// Watch Rings: a round ink-glass watch face blooms beside his head; three activity rings (pearl, lilac, saffron)
// sweep closed on staggered springs around a counting step stat, each closing with a lapping cap and a pulse.
FX.def("pu_watch-rings", {
  name: "Watch Rings", cat: "ui",
  desc: "A round ink-glass watch face blooms beside his head and three activity rings in pearl, lilac and saffron sweep closed on staggered springs around a step count that races up, each ring lapping its own start with a soft shadowed cap.",
  use: "Fitness, habits, goals and 'daily routine' moments: any stat that should feel achieved and closed.",
  needs: [],
  params: { stat: 12480, unit: "STEPS", rows: [["MOVE", "640/600", "KCAL"], ["EXERCISE", "42/30", "MIN"], ["STAND", "12/12", "HR"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -18], ["pv-riser", 0.06, -24], ["pv-tick2", 0.5, -19, -0.5], ["pv-tick", 0.6, -19, -0.5], ["pv-chime", 0.7, -15, -0.5], ["pv-whoosh", 1.0, -22, -0.4]],
  setup(L) {
    const P = this.params, CX = 222, CY = 548, RD = 172;
    const NS = "http://www.w3.org/2000/svg";
    const face = el("div", "abs", L.OV);
    face.style.cssText = `left:${CX - RD}px;top:${CY - RD}px;width:${RD * 2}px;height:${RD * 2}px;border-radius:50%;
      background:radial-gradient(120% 120% at 30% 20%,rgba(46,37,92,.78),rgba(13,10,28,.82) 70%);border:1px solid rgba(245,241,250,.18);
      box-shadow:0 30px 70px rgba(8,4,28,.55),0 8px 20px rgba(8,4,28,.35),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(16px);`;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", RD * 2); svg.setAttribute("height", RD * 2); svg.setAttribute("viewBox", `0 0 ${RD * 2} ${RD * 2}`);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    const cols = ["#F5F1FA", "#B9A8F2", "#FFB547"], rad = [144, 119, 94], SW = 17;
    let h = "";
    rad.forEach((r, i) => {
      h += `<circle cx="${RD}" cy="${RD}" r="${r}" fill="none" stroke="${cols[i]}" stroke-opacity=".16" stroke-width="${SW}"/>
        <circle class="a${i}" cx="${RD}" cy="${RD}" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="${SW}" stroke-linecap="round" transform="rotate(-90 ${RD} ${RD})"/>
        <circle class="b${i}" cx="${RD}" cy="${RD}" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="${SW}" stroke-linecap="round" transform="rotate(-90 ${RD} ${RD})" style="filter:drop-shadow(2px 0 3px rgba(8,4,28,.6))"/>`;
    });
    svg.innerHTML = h; face.appendChild(svg);
    const mid = el("div", "abs", face);
    mid.style.cssText = `left:0;top:${RD - 44}px;width:${RD * 2}px;text-align:center;`;
    mid.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">${P.unit}</div><div class="n" style="font:400 50px/1.05 var(--serif);color:var(--ivory);margin-top:4px">0</div>`;
    const leg = el("div", "abs", L.OV);
    leg.style.cssText = `left:66px;top:${CY + RD + 30}px;width:252px;`;
    leg.innerHTML = P.rows.map(([a, b, c], i) => `<div class="rw" style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid rgba(245,241,250,.12);white-space:nowrap">
      <i style="width:10px;height:10px;border-radius:50%;background:${cols[i]};display:inline-block;flex:none"></i>
      <span style="font:500 20px var(--mono);letter-spacing:.1em;color:var(--bone);flex:1">${a}</span>
      <span style="font:600 21px var(--sans);color:var(--ivory)">${b}</span></div>`).join("");
    return { face, rad, arcs: rad.map((r, i) => [svg.querySelector(".a" + i), svg.querySelector(".b" + i), 2 * Math.PI * r]), n: mid.querySelector(".n"), rows: [...leg.querySelectorAll(".rw")], leg, svg };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const bl = spring(lt, 0.66, 15), out = k.out(0.18, iCubic);
    fx(s.face, clamp(bl * 1.8) * (1 - out), out * 8 + (1 - clamp(bl * 2)) * 6, `scale(${(0.72 + 0.28 * bl - 0.1 * out).toFixed(4)}) rotate(${((1 - bl) * -24).toFixed(2)}deg)`);
    s.arcs.forEach(([a, b, C], i) => {
      const p = Math.max(0, spring(lt - 0.12 - i * 0.1, 0.62, 8.5)) * 1.0;
      const main = Math.min(p, 1), lap = Math.max(0, p - 1);
      a.setAttribute("stroke-dasharray", `${(main * C).toFixed(2)} ${C.toFixed(2)}`);
      a.style.opacity = p > 0.003 ? 1 : 0;
      // overshoot lap: a short cap past the start with a contact shadow
      const lp = lap;
      b.setAttribute("stroke-dasharray", `${(lp * C).toFixed(2)} ${C.toFixed(2)}`);
      b.style.opacity = lap > 0.002 ? 1 : 0;
      const close = lt - (0.12 + i * 0.1 + 0.42);
      const pw = close > 0 ? Math.sin(clamp(close / 0.22) * Math.PI) : 0;
      a.setAttribute("stroke-width", (17 + 4 * pw).toFixed(2)); b.setAttribute("stroke-width", (17 + 4 * pw).toFixed(2));
    });
    const cnt = oCubic(clamp((lt - 0.1) / 0.62));
    txt(s.n, fmt(Math.round(P.stat * cnt / 10) * 10));
    s.svg.style.filter = lt > 0.72 ? `drop-shadow(0 0 ${(14 * Math.sin(clamp((lt - 0.72) / 0.35) * Math.PI)).toFixed(1)}px rgba(255,181,71,.35))` : "none";
    s.rows.forEach((r, i) => { const a = spring(lt - 0.18 - i * 0.07, 0.8, 16);
      fx(r, clamp(a * 1.4) * (1 - clamp((k.t - (k.t1 - 0.2) - (2 - i) * 0.03) / 0.14)), 0, `translateX(${((1 - a) * -30).toFixed(1)}px)`); });
  },
});
