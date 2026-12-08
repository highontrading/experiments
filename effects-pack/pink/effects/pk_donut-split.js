// Donut Split: a cream data card rises; a donut chart sweeps on, then its segments pull apart on springs while the
// centre percentage counts up and the legend fills in. The ember segment pops furthest.
FX.def("pk_donut-split", {
  name: "Donut Split", cat: "data",
  desc: "A cream data card rises with a donut chart that sweeps on and then splits: each segment springs outward, the ember slice pops furthest, the centre percentage counts up and the legend bars fill.",
  use: "Breakdowns, splits and 'where it goes' beats: budgets, time, wardrobe, audience mix.",
  needs: [],
  params: { title: "Wardrobe", data: [["Neutrals", 42], ["Tailoring", 26], ["Denim", 18], ["Statement", 14]] },
  pre: 0.04, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-riser", 0.04, -24], ["pv-pop", 0.4, -17, -0.2], ["pv-pop2", 0.45, -18, 0], ["pv-pop3", 0.5, -18, 0.2], ["pv-tick2", 0.62, -20, 0.3]],
  setup(L) {
    const P = this.params, cols = ["#6E1A31", "#C9707F", "#B8894A", "#FF5A1F"];
    const card = el("div", "abs card", L.OV);
    card.style.cssText += ";left:90px;top:1112px;width:900px;height:420px;border-radius:40px;overflow:hidden;";
    card.innerHTML = `<svg width="900" height="420" style="position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply"><filter id="ds-n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .6 0 0 0 0 .45 0 0 0 0 .45 0 0 0 .18 0"/></filter><rect width="100%" height="100%" filter="url(#ds-n)"/></svg>`;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 380); svg.setAttribute("height", 420);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible"; card.appendChild(svg);
    const track = document.createElementNS(NS, "circle"); track.setAttribute("cx", 196); track.setAttribute("cy", 210); track.setAttribute("r", 124);
    track.setAttribute("fill", "none"); track.setAttribute("stroke", "rgba(42,11,20,.06)"); track.setAttribute("stroke-width", 54); svg.appendChild(track);
    const segs = P.data.map((d, i) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", cols[i]); svg.appendChild(p); return p; });
    const ctr = el("div", "abs", card);
    ctr.style.cssText = "left:96px;width:200px;top:150px;text-align:center;";
    ctr.innerHTML = `<div class="v serif" style="font-size:92px;line-height:1;color:var(--ink)">0<span style="font-size:48px">%</span></div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);margin-top:6px">${P.data[0][0].toUpperCase()}</div>`;
    const head = el("div", "abs", card);
    head.style.cssText = "left:420px;top:40px;right:48px;display:flex;justify-content:space-between;align-items:baseline;";
    head.innerHTML = `<div class="serif" style="font-size:56px;line-height:1;color:var(--ink)">${P.title} <i style="color:var(--wine)">split</i></div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">SS27</div>`;
    const rows = P.data.map((d, i) => {
      const r = el("div", "abs", card);
      r.style.cssText = `left:420px;right:48px;top:${128 + i * 66}px;height:56px;`;
      r.innerHTML = `<div style="display:flex;align-items:center;gap:16px;height:40px">
          <span style="width:16px;height:16px;border-radius:5px;background:${cols[i]}"></span>
          <span style="flex:1;font:600 30px var(--sans);color:var(--ink);letter-spacing:-.01em">${d[0]}</span>
          <span class="pc" style="font:500 24px var(--mono);letter-spacing:.06em;color:${i === 3 ? "var(--ember)" : "var(--muted)"}">0%</span></div>
        <div style="position:relative;height:4px;border-radius:2px;background:rgba(42,11,20,.08);margin-top:6px">
          <div class="bar" style="position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:2px;background:${cols[i]};transform-origin:0 50%;transform:scaleX(0)"></div></div>`;
      return { r, pc: r.querySelector(".pc"), bar: r.querySelector(".bar") };
    });
    return { card, track, segs, val: ctr.querySelector(".v"), ctr, rows, data: P.data };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.18, iCubic);
    const sp = spring(lt + 0.02, 0.74, 15);
    fx(s.card, clamp(lt / 0.1) * (1 - ex), (1 - clamp(sp * 1.3)) * 8 + ex * 6,
      `translateY(${((1 - sp) * 180 + ex * 120).toFixed(1)}px) scale(${(0.96 + 0.04 * sp).toFixed(4)})`);
    const sweep = ioCubic(clamp((lt - 0.06) / 0.34));
    const tot = s.data.reduce((a, d) => a + d[1], 0);
    const cx = 196, cy = 210, R0 = 97, R1 = 151, GAP = 0.035;
    let a0 = -Math.PI / 2;
    const P2 = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    s.data.forEach((d, i) => {
      const span = (d[1] / tot) * Math.PI * 2;
      let b0 = a0, b1 = a0 + span;
      // sweep-on: clip to the swept angle
      const lim = -Math.PI / 2 + sweep * Math.PI * 2;
      b1 = Math.min(b1, lim);
      // split: segments push outward on springs, gaps open
      const spl = spring(lt - 0.4 - i * 0.05, 0.5, 16);
      const g = GAP * clamp(sweep * 4) + 0.03 * spl;
      const mid = a0 + span / 2;
      const push = spl * (i === 3 ? 17 : 8);
      const grow = i === 3 ? spl * 6 : 0;
      const p = s.segs[i];
      if (b1 - b0 - g <= 0.002) { p.setAttribute("d", ""); }
      else {
        const s0 = b0 + g / 2, s1 = b1 - g / 2, large = s1 - s0 > Math.PI ? 1 : 0;
        const r0 = R0, r1 = R1 + grow;
        p.setAttribute("d", `M${P2(r1, s0)} A${r1} ${r1} 0 ${large} 1 ${P2(r1, s1)} L${P2(r0, s1)} A${r0} ${r0} 0 ${large} 0 ${P2(r0, s0)}Z`);
      }
      p.setAttribute("transform", `translate(${(Math.cos(mid) * push).toFixed(2)} ${(Math.sin(mid) * push).toFixed(2)})`);
      p.style.filter = i === 3 && spl > 0.05 ? `drop-shadow(0 ${(8 * spl).toFixed(1)}px ${(12 * spl).toFixed(1)}px rgba(142,36,64,.3))` : "none";
      a0 += span;
      // legend
      const rp = oCubic(clamp((lt - 0.16 - i * 0.07) / 0.3));
      fx(s.rows[i].r, rp, 0, `translateX(${((1 - rp) * 30).toFixed(1)}px)`);
      const bp = ioCubic(clamp((lt - 0.3 - i * 0.07) / 0.45));
      s.rows[i].bar.style.transform = `scaleX(${(bp * d[1] / 42).toFixed(4)})`;
      txt(s.rows[i].pc, `${Math.round(d[1] * bp)}%`);
    });
    s.track.style.opacity = (1 - clamp((lt - 0.3) / 0.2)).toFixed(3);
    const cv = oCubic(clamp((lt - 0.12) / 0.55));
    s.val.innerHTML = `${Math.round(s.data[0][1] * cv)}<span style="font-size:48px">%</span>`;
    s.ctr.style.opacity = clamp((lt - 0.08) / 0.15).toFixed(3);
  },
});
