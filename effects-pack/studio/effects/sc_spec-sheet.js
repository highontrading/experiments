// Spec Sheet: a furniture spec card for the walnut chair lands beside him while dimension lines draw and snap onto
// the real chair (seat height, overall height, seat depth) with endpoint ticks and labels.
FX.def("sc_spec-sheet", {
  name: "Spec Sheet", cat: "ui",
  desc: "A furniture-catalogue spec card for the walnut side chair lands beside him while architectural dimension lines draw out and snap onto the real chair (overall height, seat height, seat depth) with endpoint ticks and measured labels.",
  use: "Product breakdowns, interiors and furniture, 'the details matter' moments, or any object in shot that deserves its measurements.",
  needs: [],
  params: { name: "Side Chair", model: "MODEL 01 · WALNUT", rows: [["Seat height", "45 cm"], ["Width", "48 cm"], ["Depth", "52 cm"], ["Height", "81 cm"]], material: "Solid American walnut, oiled" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, -0.4], ["pv-tick", 0.22, -21, 0.4], ["pv-tick2", 0.32, -21, 0.5], ["pv-tick", 0.42, -21, 0.2], ["pv-pop3", 0.5, -22, 0.4], ["pv-glass", 0.6, -22, 0], ["pv-swipe", 1.0, -22, -0.3]],
  setup(L) {
    const P = this.params;
    const card = el("div", "glass abs", L.OV);
    card.style.cssText += "left:72px;top:388px;width:440px;padding:28px 30px 26px;transform-origin:0 100%;";
    card.innerHTML = `<div class="label" style="color:rgba(18,24,32,.68)">${P.model}</div>
      <div class="serif" style="font-size:62px;line-height:1.02;margin:10px 0 18px">${P.name.split(" ")[0]} <i>${P.name.split(" ").slice(1).join(" ")}</i></div>
      ${P.rows.map(([a, b], i) => `<div class="rw" style="display:flex;justify-content:space-between;align-items:baseline;padding:11px 0;border-top:1px solid rgba(18,24,32,.13)">
        <span style="font:600 23px var(--sans);color:rgba(18,24,32,.74)">${a}</span><span style="font:500 24px var(--mono);letter-spacing:.04em;color:var(--ink)">${b}</span></div>`).join("")}
      <div class="rw" style="display:flex;align-items:center;gap:12px;padding:14px 0 0;border-top:1px solid rgba(18,24,32,.13)">
        <i style="width:22px;height:22px;border-radius:6px;background:linear-gradient(135deg,#C98250,#B8703F 50%,#8A5129);display:block"></i>
        <span style="font:600 21px var(--sans);color:rgba(18,24,32,.78)">${P.material}</span></div>`;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920"); svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    // dimensions: [x1,y1,x2,y2, label, labelX, labelY, extension side]
    const D = [
      { a: [922, 930], b: [922, 1505], lab: "H 81", lx: 922, ly: 1040, ext: [[832, 930], [834, 1505]] },
      { a: [872, 1204], b: [872, 1505], lab: "SH 45", lx: 872, ly: 1400, ext: [[836, 1204]] },
      { a: [426, 1318], b: [834, 1318], lab: "D 52", lx: 630, ly: 1318, ext: [[426, 1228], [834, 1215]] },
    ];
    let html = "";
    D.forEach((m, i) => {
      html += `<g class="dm" data-i="${i}">
        ${m.ext.map(([x, y]) => { const tx = m.a[0] === m.b[0] ? m.a[0] : x, ty = m.a[0] === m.b[0] ? y : m.a[1];
          return `<line class="ex" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="rgba(18,24,32,.5)" stroke-width="1.5" stroke-dasharray="4 5"/>`; }).join("")}
        <line class="hl" x1="${m.a[0]}" y1="${m.a[1]}" x2="${m.b[0]}" y2="${m.b[1]}" stroke="rgba(255,255,255,.7)" stroke-width="5" stroke-linecap="round"/>
        <line class="ln" x1="${m.a[0]}" y1="${m.a[1]}" x2="${m.b[0]}" y2="${m.b[1]}" stroke="#121820" stroke-width="2.5"/>
        <g class="tk"><line x1="${m.a[0] - (m.a[0] === m.b[0] ? 12 : 0)}" y1="${m.a[1] - (m.a[0] === m.b[0] ? 0 : 12)}" x2="${m.a[0] + (m.a[0] === m.b[0] ? 12 : 0)}" y2="${m.a[1] + (m.a[0] === m.b[0] ? 0 : 12)}" stroke="#121820" stroke-width="2.5"/>
          <line x1="${m.b[0] - (m.a[0] === m.b[0] ? 12 : 0)}" y1="${m.b[1] - (m.a[0] === m.b[0] ? 0 : 12)}" x2="${m.b[0] + (m.a[0] === m.b[0] ? 12 : 0)}" y2="${m.b[1] + (m.a[0] === m.b[0] ? 0 : 12)}" stroke="#121820" stroke-width="2.5"/></g>
        <circle class="c1" cx="${m.a[0]}" cy="${m.a[1]}" r="5" fill="#121820"/><circle class="c2" cx="${m.b[0]}" cy="${m.b[1]}" r="5" fill="#121820"/>
      </g>`;
    });
    svg.innerHTML = html;
    L.IF.appendChild(svg);
    const labs = D.map(m => { const t = el("div", "abs", L.IF);
      t.style.cssText = `left:${m.lx}px;top:${m.ly}px;padding:7px 12px;border-radius:10px;background:#1B232C;color:#F5F7F6;font:500 22px var(--mono);letter-spacing:.08em;white-space:nowrap;transform-origin:50% 50%`;
      t.textContent = m.lab; return t; });
    return { card, rows: [...card.querySelectorAll(".rw")], D, g: [...svg.querySelectorAll(".dm")], labs };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const a = spring(lt, 0.8, 15), ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.card, clamp(lt / 0.1) * (1 - ex), (1 - clamp(a * 1.3)) * 8 + ex * 5, `translateY(${((1 - a) * 60 + ex * 30).toFixed(1)}px)`);
    s.rows.forEach((r, i) => { const p = clamp((lt - 0.16 - i * 0.05) / 0.18); fx(r, oCubic(p), 0, `translateX(${((1 - oCubic(p)) * -14).toFixed(1)}px)`); });
    s.g.forEach((g, i) => {
      const m = s.D[i], t0 = 0.2 + i * 0.1;
      const p = oExpo(clamp((lt - t0) / 0.3)), o = clamp((lt - (d - 0.22)) / 0.16);
      const vis = p * (1 - o);
      const len = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
      g.querySelectorAll(".ln,.hl").forEach(l => { l.style.strokeDasharray = `${(len * p).toFixed(1)} ${len}`; });
      // the line grows from its midpoint outward: offset half
      g.querySelectorAll(".ln,.hl").forEach(l => { l.style.strokeDashoffset = (-(len * (1 - p)) / 2).toFixed(1); });
      g.style.opacity = (1 - o).toFixed(3);
      const snap = spring(lt - t0 - 0.24, 0.45, 28);
      g.querySelectorAll(".c1,.c2").forEach(c => { c.setAttribute("r", (5 * clamp(snap, 0, 1.4)).toFixed(2)); });
      g.querySelector(".tk").style.opacity = clamp(snap * 2).toFixed(3);
      g.querySelectorAll(".ex").forEach(e => e.style.opacity = clamp((lt - t0) / 0.15).toFixed(3));
      const lp = spring(lt - t0 - 0.3, 0.55, 20);
      fx(s.labs[i], clamp(lp * 1.5) * (1 - o), 0, `translate(-50%,-50%) scale(${(0.7 + 0.3 * clamp(lp, 0, 1.2)).toFixed(3)})`);
      if (vis <= 0) g.style.opacity = "0";
    });
  },
});
