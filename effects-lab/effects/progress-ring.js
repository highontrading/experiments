// Progress Ring: a glass dial rises, an ivory arc sweeps round to 87% with an ember head, tick marks light
// up as it passes and a serif counter runs in the centre; on arrival a soft pulse ring breathes out.
FX.def("progress-ring", {
  name: "Progress Ring", cat: "data",
  desc: "A glass dial rises over the floor and an ivory arc with a glowing ember head sweeps round to 87%, lighting the tick marks it passes while a serif counter runs in the centre, then breathes out a soft pulse.",
  use: "Percentages, completion, retention or progress beats: any single figure that reads best as 'how full'.",
  needs: [],
  params: { value: 87, label: "RETENTION", sub: "0:42 AVG" },   // value: 0-100
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -17], ["pv-riser", 0.1, -24], ["pv-tick", 0.3, -24], ["pv-tick2", 0.5, -24], ["pv-chime", 0.78, -17], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const R = 158, C = 2 * Math.PI * R, NT = 60;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:330px;top:1168px;width:420px;height:420px;";
    const disc = el("div", "abs glass", root);
    disc.style.cssText += ";inset:0;border-radius:50%;background:radial-gradient(circle at 50% 35%, rgba(30,30,34,.72), rgba(10,10,12,.82));";
    const svgNS = "http://www.w3.org/2000/svg";
    let ticks = "";
    for (let i = 0; i < NT; i++) {
      const a = (i / NT) * Math.PI * 2 - Math.PI / 2, long = i % 5 === 0;
      const r0 = 186, r1 = long ? 200 : 195;
      ticks += `<line x1="${(210 + Math.cos(a) * r0).toFixed(2)}" y1="${(210 + Math.sin(a) * r0).toFixed(2)}" x2="${(210 + Math.cos(a) * r1).toFixed(2)}" y2="${(210 + Math.sin(a) * r1).toFixed(2)}" stroke-width="${long ? 2.4 : 1.6}" stroke-linecap="round"/>`;
    }
    const svg = el("div", "abs", root); svg.style.cssText = "inset:0;";
    svg.innerHTML = `<svg width="420" height="420" viewBox="0 0 420 420" style="overflow:visible">
      <defs><linearGradient id="prg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2EDE3" stop-opacity=".55"/><stop offset="1" stop-color="#F2EDE3"/></linearGradient>
      <filter id="prg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <g class="tk" stroke="#F2EDE3">${ticks}</g>
      <circle cx="210" cy="210" r="${R}" fill="none" stroke="rgba(242,237,227,.12)" stroke-width="10"/>
      <circle class="arc" cx="210" cy="210" r="${R}" fill="none" stroke="#F2EDE3" stroke-width="10" stroke-linecap="round" transform="rotate(-90 210 210)" stroke-dasharray="${C.toFixed(2)} ${C.toFixed(2)}"/>
      <circle class="hg" cx="0" cy="0" r="16" fill="#FF5A1F" filter="url(#prg-glow)" opacity=".9"/>
      <circle class="hd" cx="0" cy="0" r="9" fill="#FF5A1F" stroke="#0A0A0B" stroke-width="2"/>
      <circle class="pl" cx="210" cy="210" r="${R}" fill="none" stroke="#F2EDE3" stroke-width="2"/>
    </svg>`;
    const mid = el("div", "abs", root);
    mid.style.cssText = "left:0;top:0;width:420px;height:420px;display:flex;flex-direction:column;align-items:center;justify-content:center;";
    mid.innerHTML = `<div class="label" style="font-size:20px;letter-spacing:.24em;margin-bottom:6px;white-space:nowrap">${esc(P.label)}</div>
      <div style="display:flex;align-items:flex-start;font-family:var(--serif);color:var(--ivory);line-height:1"><span class="n" style="font-size:132px;letter-spacing:-.02em">0</span><span style="font-size:58px;font-style:italic;margin:16px 0 0 4px;color:var(--bone)">%</span></div>
      <div class="sub label" style="font-size:20px;letter-spacing:.2em;margin-top:10px;color:var(--faint);white-space:nowrap">${esc(P.sub)}</div>`;
    return { R, C, NT, root, disc, arc: svg.querySelector(".arc"), hd: svg.querySelector(".hd"), hg: svg.querySelector(".hg"), pl: svg.querySelector(".pl"),
      ticks: [...svg.querySelectorAll(".tk line")], n: mid.querySelector(".n"), mid,
      V: clamp(+P.value || 0, 0, 100), labs: [...mid.querySelectorAll(".label")], fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, V = s.V;
    if (!s.fit && s.mid.offsetWidth) {   // long label / sub line shrink to fit inside the dial (once fonts are loaded); defaults untouched
      s.fit = 1; s.labs.forEach(e => { const w = e.offsetWidth; if (w > 240) e.style.fontSize = `${(20 * 240 / w).toFixed(1)}px`; });
    }
    const ex = k.out(0.2, iCubic);
    const sp = spring(lt, 0.7, 14);
    fx(s.root, clamp(lt / 0.12) * (1 - ex), (1 - clamp(lt / 0.15)) * 10 + ex * 10,
      `translateY(${((1 - sp) * 110 + ex * 30).toFixed(1)}px) scale(${(0.86 + 0.14 * sp - 0.08 * ex + 0.035 * ioSine(clamp((lt - 0.55) / 0.6))).toFixed(4)})`);
    // fill
    const f = (V / 100) * ioQuint(clamp((lt - 0.1) / 0.66));
    s.arc.setAttribute("stroke-dashoffset", (s.C * (1 - f)).toFixed(2));
    s.arc.style.opacity = f > 0.002 ? 1 : 0;
    const a = f * Math.PI * 2 - Math.PI / 2;
    const hx = 210 + Math.cos(a) * s.R, hy = 210 + Math.sin(a) * s.R;
    for (const c of [s.hd, s.hg]) { c.setAttribute("cx", hx.toFixed(2)); c.setAttribute("cy", hy.toFixed(2)); }
    const ho = clamp((lt - 0.1) / 0.06);
    s.hd.setAttribute("opacity", ho.toFixed(3)); s.hg.setAttribute("opacity", (0.85 * ho).toFixed(3));
    // ticks light as the arc passes; the last lit one glints
    s.ticks.forEach((t, i) => {
      const tp = i / s.NT;
      const lit = tp <= f;
      const near = Math.exp(-Math.pow((f - tp) * 40, 2));
      t.setAttribute("stroke-opacity", (lit ? 0.55 + 0.45 * near : 0.16).toFixed(3));
    });
    txt(s.n, String(Math.round(f * 100)));
    // arrival pulse
    const pp = clamp((lt - 0.77) / 0.4);
    s.pl.setAttribute("r", (s.R + oCubic(pp) * 60).toFixed(2));
    s.pl.setAttribute("stroke-opacity", (pp > 0 && pp < 1 ? 0.5 * (1 - pp) : 0).toFixed(3));
    s.mid.style.transform = `scale(${(1 + 0.04 * Math.sin(clamp((lt - 0.76) / 0.2) * Math.PI)).toFixed(4)})`;
  },
});
