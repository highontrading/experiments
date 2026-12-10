// Pyramid: a dimensional four-tier pyramid stacks itself slab by slab; the champagne-foil top tier lifts and gets the label.
FX.def("pk_pyramid", {
  name: "Pyramid", cat: "data",
  desc: "A dimensional pyramid builds itself slab by slab in front of him, wine, claret and rose tiers dropping onto the stack, then the champagne-foil capstone lifts, catches a sheen and is called out with an ember-dotted serif label.",
  use: "Hierarchies, priorities and 'what matters most' frameworks: whenever one layer sits on top of everything else.",
  needs: [],
  params: { tiers: "FUNDAMENTALS|PRACTICE|CRAFT", top: "Vision" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-thump", 0.1, -17, -0.2], ["pv-thump", 0.2, -18, 0], ["pv-thump", 0.3, -19, 0.2], ["pv-glass", 0.42, -17], ["pv-shimmer", 0.52, -21], ["pv-tick2", 0.6, -22, 0.5], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params, names = P.tiers.split("|");
    const A = [520, 1040], BL = [180, 1500], BR = [790, 1500], BK = [900, 1462];
    const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    // tier bands in t (0 apex .. 1 base), top tier first
    const bands = [[0, 0.25], [0.27, 0.5], [0.52, 0.75], [0.77, 1]];
    const cols = [
      { f: ["#F4DFAF", "#D6AE6C", "#B8894A"], s: ["#B48346", "#8E6330"] },   // champagne foil cap
      { f: ["#D98593", "#C9707F", "#B65C6D"], s: ["#A44B5E", "#8F3D50"] },
      { f: ["#A0304F", "#8E2440", "#7C1E39"], s: ["#6E1A31", "#5A142A"] },
      { f: ["#7E2139", "#6E1A31", "#5C152A"], s: ["#4D1124", "#3E0D1D"] },
    ];
    const pt = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    let defs = "", body = "";
    const shadow = `<ellipse cx="545" cy="1506" rx="400" ry="30" fill="#6E1A31" opacity=".28" filter="url(#py-b)"/>`;
    bands.forEach(([t0, t1], i) => {
      const c = cols[i];
      defs += `<linearGradient id="py-f${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.f[0]}"/><stop offset=".55" stop-color="${c.f[1]}"/><stop offset="1" stop-color="${c.f[2]}"/></linearGradient>
        <linearGradient id="py-s${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.s[0]}"/><stop offset="1" stop-color="${c.s[1]}"/></linearGradient>`;
      const fl0 = at(A, BL, t0), fr0 = at(A, BR, t0), bk0 = at(A, BK, t0), fl1 = at(A, BL, t1), fr1 = at(A, BR, t1), bk1 = at(A, BK, t1);
      const front = i === 0 ? `${pt(A)} ${pt(fr1)} ${pt(fl1)}` : `${pt(fl0)} ${pt(fr0)} ${pt(fr1)} ${pt(fl1)}`;
      const side = i === 0 ? `${pt(A)} ${pt(bk1)} ${pt(fr1)}` : `${pt(fr0)} ${pt(bk0)} ${pt(bk1)} ${pt(fr1)}`;
      const midY = (fl0[1] + fl1[1]) / 2, midX = (fl1[0] + fr1[0]) / 2 + (i === 0 ? 0 : (fl0[0] - fl1[0]) * 0);
      const lab = i === 0 ? "" : `<text x="${((at(A, BL, (t0 + t1) / 2)[0] + at(A, BR, (t0 + t1) / 2)[0]) / 2).toFixed(1)}" y="${(midY + 8).toFixed(1)}" text-anchor="middle"
          style="font:600 22px Mono;letter-spacing:.2em;fill:${i === 1 ? "#FFF7F0" : "#FFF7F0"};opacity:.92">${names[3 - i]}</text>
        <text x="${(at(A, BL, (t0 + t1) / 2)[0] + 30).toFixed(1)}" y="${(midY + 8).toFixed(1)}" style="font:500 20px Mono;fill:#FFF7F0;opacity:.55">0${i + 1}</text>`;
      body += `<g class="tier" data-i="${i}">
        <polygon points="${side}" fill="url(#py-s${i})"/>
        <polygon points="${front}" fill="url(#py-f${i})"/>
        <polyline points="${i === 0 ? `${pt(fl1)} ${pt(A)} ${pt(fr1)}` : `${pt(fl0)} ${pt(fr0)} ${pt(bk0)}`}" fill="none" stroke="#FFF7F0" stroke-opacity="${i === 0 ? .7 : .35}" stroke-width="1.6"/>
        ${lab}
        ${i === 0 ? `<g class="sheen" clip-path="url(#py-c0)"><rect x="-28" y="-90" width="56" height="240" fill="#FFFFFF" opacity=".55"/></g>` : ""}
      </g>`;
      if (i === 0) defs += `<clipPath id="py-c0"><polygon points="${front}"/></clipPath>`;
    });
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><defs>${defs}
      <filter id="py-b" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="16"/></filter></defs>
      <g class="sh">${shadow}</g>${body}
      <path class="lead" d="M600 1112 L 700 1034 H 790" fill="none" stroke="#6E1A31" stroke-width="2" pathLength="1" stroke-dasharray="1 1"/></svg>`;
    const tiers = [...wrap.querySelectorAll(".tier")];
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:800px;top:968px;white-space:nowrap;";
    lab.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--wine)"><span class="dot" style="width:9px;height:9px;margin-right:10px;vertical-align:2px;box-shadow:none"></span>TIER 01</div>
      <div style="font:italic 400 76px/1 var(--serif);color:var(--wine);margin-top:4px">${P.top}</div>`;
    return { wrap, tiers, sheen: wrap.querySelector(".sheen rect"), lead: wrap.querySelector(".lead"), sh: wrap.querySelector(".sh"), lab };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // slabs drop onto the stack, base first
    const drop = [0.36, 0.25, 0.14, 0.03];
    const lift = spring(lt - 0.46, 0.6, 15);
    s.tiers.forEach((g, i) => {
      const a = spring(lt - drop[i], 0.62, 17);
      const vis0 = clamp((lt - drop[i]) / 0.05);
      const exi = clamp(ex * 1.6 - (3 - i) * 0.12);
      const y = (1 - a) * -170 - (i === 0 ? 26 * lift : 0) + exi * 160;
      g.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
      g.setAttribute("opacity", (vis0 * (1 - exi)).toFixed(3));
    });
    s.sh.setAttribute("opacity", (clamp(lt / 0.2) * (1 - ex)).toFixed(3));
    // foil sheen across the capstone
    const sp = ioCubic(clamp((lt - 0.5) / 0.4));
    s.sheen.setAttribute("transform", `translate(${(400 + sp * 260).toFixed(1)} 1090) rotate(24)`);
    // callout
    const lp = oCubic(clamp((lt - 0.52) / 0.24));
    s.lead.setAttribute("stroke-dashoffset", (1 - lp * (1 - ex)).toFixed(4));
    s.lead.setAttribute("transform", `translate(0 ${(-26 * lift).toFixed(1)})`);
    const la = spring(lt - 0.62, 0.75, 16);
    fx(s.lab, clamp((lt - 0.62) / 0.08) * (1 - clamp(ex * 1.6)), (1 - clamp(la * 1.3)) * 5, `translate(${((1 - la) * 40).toFixed(1)}px,${(-26 * lift).toFixed(1)}px)`);
  },
});
