// Flight Arcs: a glass panel with a minimal dotted world map; flight arcs draw city to city and a saffron plane rides one.
FX.def("pu_flight-arcs", {
  name: "Flight Arcs", cat: "data",
  desc: "A frosted panel rises with a fine dotted world map; flight arcs draw themselves city to city while a saffron plane rides the transatlantic arc and the distance counter runs.",
  use: "Travel, global reach, shipping or 'clients in 40 countries' moments: any beat about distance or worldwide scale.",
  needs: [],
  params: { route: "LAX JFK LHR DXB SIN HND", km: 31920 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-shimmer", 0.12, -21], ["pv-whoosh", 0.3, -19, -0.2], ["pv-tick", 0.42, -24], ["pv-tick2", 0.52, -24, 0.3], ["pv-pop3", 0.74, -19, 0.1], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const X0 = 84, Y0 = 1108, CW = 872, CH = 452;          // card
    const MX = 36, MY = 122, MW = 800, LAT0 = 76, LAT1 = -56; // map box inside card
    const MH = (LAT0 - LAT1) * MW / 360;
    const P = (lon, lat) => [MX + (lon + 180) / 360 * MW, MY + (LAT0 - lat) / 360 * MW];
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${X0}px;top:${Y0}px;width:${CW}px;height:${CH}px;border-radius:32px;overflow:hidden;
      background:linear-gradient(180deg,rgba(30,23,66,.70),rgba(16,12,36,.78));border:1px solid rgba(245,241,250,.16);
      backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);
      box-shadow:0 40px 90px rgba(8,4,28,.6),0 10px 26px rgba(8,4,28,.4),inset 0 1px 0 rgba(255,255,255,.08);`;
    card.innerHTML = `
      <div style="position:absolute;left:36px;top:28px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--lilac)">Global routes</div>
      <div class="km serif" style="position:absolute;left:34px;top:54px;font-size:58px;line-height:1;color:var(--ivory);font-variant-numeric:tabular-nums;letter-spacing:-.01em">0 <i style="font-size:40px;color:var(--bone)">km</i></div>
      <div style="position:absolute;right:36px;top:30px;display:flex;gap:10px;align-items:center;font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory)">
        <span class="fl">05</span><span style="color:var(--muted)">FLIGHTS</span></div>
      <div style="position:absolute;right:36px;top:66px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)" class="ut">UTC 14:02</div>`;
    // dotted map (static, drawn once)
    const cv = el("canvas", "", card);
    cv.width = CW; cv.height = CH; cv.style.cssText = `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;`;
    const g = cv.getContext("2d");
    // land as lon ranges per 5° latitude band (coarse, hand-drawn)
    const LAND = {
      75: [[-120, -75], [-60, -20], [55, 60], [95, 110], [140, 150]],
      70: [[-165, -140], [-125, -70], [-55, -22], [18, 30], [45, 180]],
      65: [[-165, -140], [-140, -85], [-80, -65], [-50, -25], [-22, -14], [12, 30], [32, 180]],
      60: [[-160, -95], [-78, -64], [-48, -42], [5, 30], [30, 165]],
      55: [[-132, -92], [-80, -60], [-7, -1], [9, 160]],
      50: [[-127, -56], [-5, 1], [2, 142]],
      45: [[-124, -64], [-1, 30], [40, 47], [55, 135], [141, 145]],
      40: [[-124, -74], [-9, 3], [12, 18], [21, 45], [53, 122], [126, 129], [139, 142]],
      35: [[-121, -77], [-6, 11], [26, 46], [50, 120], [132, 140]],
      30: [[-116, -81], [-10, 33], [35, 49], [51, 122]],
      25: [[-111, -97], [-81, -80], [-15, 35], [38, 56], [62, 91], [92, 120]],
      20: [[-105, -87], [-84, -75], [-16, 38], [42, 57], [71, 87], [94, 110]],
      15: [[-92, -84], [-17, 40], [43, 50], [74, 80], [97, 108], [120, 124]],
      10: [[-85, -62], [-14, 44], [45, 50], [76, 80], [98, 106], [122, 126]],
      5: [[-77, -52], [-9, 42], [100, 104], [110, 118]],
      0: [[-80, -50], [9, 42], [98, 105], [110, 118], [120, 123]],
      "-5": [[-81, -35], [12, 40], [105, 114], [132, 150]],
      "-10": [[-77, -37], [13, 40], [130, 142], [143, 150]],
      "-15": [[-75, -39], [12, 40], [45, 50], [124, 145]],
      "-20": [[-70, -40], [13, 35], [44, 48], [114, 150]],
      "-25": [[-70, -47], [15, 33], [113, 153]],
      "-30": [[-71, -50], [17, 31], [115, 153]],
      "-35": [[-72, -56], [18, 26], [116, 124], [135, 150]],
      "-40": [[-73, -62], [145, 148], [173, 178]],
      "-45": [[-74, -66], [167, 171]],
      "-50": [[-75, -68]],
      "-55": [[-71, -66]],
    };
    const land = (lon, lat) => { const b = Math.max(-55, Math.min(75, Math.round(lat / 5) * 5)); const r = LAND[b] || [];
      return r.some(([a, c]) => lon >= a && lon <= c); };
    const step = 2.5;
    for (let lat = LAT0 - 1; lat >= LAT1; lat -= step) for (let lon = -180 + step / 2; lon < 180; lon += step) {
      const hsh = Math.sin(lon * 12.9898 + lat * 78.233) * 43758.5453, j1 = hsh - Math.floor(hsh);
      const hs2 = Math.sin(lon * 39.346 + lat * 11.135) * 24634.6345, j2 = hs2 - Math.floor(hs2);
      if (!land(lon + (j1 - 0.5) * 4.5, lat + (j2 - 0.5) * 4.5)) continue;   // ragged, natural coastlines
      const [x, y] = P(lon, lat);
      const dx = (x - MX) / MW - 0.5, dy = (y - MY) / MH - 0.5;
      const a = 0.34 + 0.18 * (1 - Math.min(1, Math.hypot(dx, dy) * 1.6));   // soft centre light
      g.fillStyle = `rgba(220,211,240,${a.toFixed(3)})`;
      g.beginPath(); g.arc(x, y, 2.3, 0, Math.PI * 2); g.fill();
    }
    // arcs + cities (svg)
    const CITY = { LAX: [-118.4, 33.9], JFK: [-73.8, 40.6], LHR: [-0.5, 51.5], DXB: [55.4, 25.3], SIN: [103.9, 1.4], HND: [139.8, 35.5] };
    const ORD = ["LAX", "JFK", "LHR", "DXB", "SIN", "HND"];
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", CW); svg.setAttribute("height", CH);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    card.appendChild(svg);
    const arcs = [];
    for (let i = 0; i < ORD.length - 1; i++) {
      const [ax, ay] = P(...CITY[ORD[i]]), [bx, by] = P(...CITY[ORD[i + 1]]);
      const dist = Math.hypot(bx - ax, by - ay);
      const cx = (ax + bx) / 2, cy = (ay + by) / 2 - dist * 0.42;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`);
      path.setAttribute("fill", "none"); path.setAttribute("stroke", "rgba(245,241,250,.85)"); path.setAttribute("stroke-width", "2");
      path.setAttribute("stroke-linecap", "round");
      svg.appendChild(path);
      arcs.push({ path, len: 0, a: [ax, ay], b: [bx, by], c: [cx, cy] });
    }
    // saffron trail on the JFK -> LHR arc
    const trail = document.createElementNS(NS, "path");
    trail.setAttribute("d", arcs[1].path.getAttribute("d")); trail.setAttribute("fill", "none");
    trail.setAttribute("stroke", "#FFB547"); trail.setAttribute("stroke-width", "3"); trail.setAttribute("stroke-linecap", "round");
    svg.appendChild(trail);
    const cities = ORD.map((c, i) => {
      const [x, y] = P(...CITY[c]);
      const gEl = document.createElementNS(NS, "g");
      gEl.innerHTML = `<circle class="halo" cx="${x}" cy="${y}" r="14" fill="none" stroke="rgba(245,241,250,.6)" stroke-width="1.5"/>
        <circle cx="${x}" cy="${y}" r="5.5" fill="#F5F1FA"/>`;
      svg.appendChild(gEl);
      const lab = el("div", "abs", card, c);
      const below = c === "SIN" || c === "DXB", lft = c === "LHR" ? -34 : 0;
      lab.style.cssText = `left:${x - 40 + lft}px;top:${below ? y + 16 : y - 44}px;width:80px;text-align:center;font:500 20px var(--mono);letter-spacing:.14em;color:var(--bone);`;
      return { g: gEl, halo: gEl.querySelector(".halo"), lab, x, y };
    });
    // the plane
    const plane = el("div", "abs", card);
    plane.style.cssText = "left:0;top:0;width:0;height:0;";
    plane.innerHTML = `<svg width="40" height="40" viewBox="-20 -20 40 40" style="position:absolute;left:-20px;top:-20px;overflow:visible;filter:drop-shadow(0 4px 8px rgba(8,4,28,.6)) drop-shadow(0 0 10px rgba(255,181,71,.45))">
      <path d="M17 0 C17 -1.6 15.6 -2.2 14 -2.2 L5 -2.2 L-4 -14 L-7.5 -14 L-2.5 -2.2 L-10 -2.2 L-13.5 -6.5 L-16 -6.5 L-14 0 L-16 6.5 L-13.5 6.5 L-10 2.2 L-2.5 2.2 L-7.5 14 L-4 14 L5 2.2 L14 2.2 C15.6 2.2 17 1.6 17 0 Z" fill="#FFB547"/></svg>`;
    // a few faint graticule lines
    const gr = document.createElementNS(NS, "g");
    gr.innerHTML = [0, 1, 2].map(i => { const y = MY + MH * (i + 1) / 4; return `<line x1="${MX}" x2="${MX + MW}" y1="${y}" y2="${y}" stroke="rgba(245,241,250,.07)" stroke-dasharray="2 8"/>`; }).join("");
    svg.insertBefore(gr, svg.firstChild);
    return { card, cv, svg, arcs, trail, cities, plane, km: card.querySelector(".km"), ut: card.querySelector(".ut"), MX, MW };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.18, iCubic);
    const sp = spring(lt, 0.78, 14);
    fx(s.card, clamp(lt / 0.12) * (1 - ex), (1 - clamp(lt / 0.16)) * 8 + ex * 6,
      `translateY(${((1 - sp) * 130 + ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * Math.min(sp, 1.02)).toFixed(4)})`);
    // map sweeps in left -> right
    const mw = oCubic(clamp((lt - 0.05) / 0.4));
    const edge = mw * 125 - 10;
    s.cv.style.webkitMaskImage = s.cv.style.maskImage = `linear-gradient(90deg,#000 ${edge.toFixed(1)}%,transparent ${(edge + 12).toFixed(1)}%)`;
    // arcs draw in sequence
    const QB = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
    s.arcs.forEach((a, i) => {
      if (!a.len) a.len = a.path.getTotalLength();
      const p = ioCubic(clamp((lt - (0.2 + i * 0.09)) / 0.34));
      a.path.setAttribute("stroke-dasharray", `${(a.len * p).toFixed(1)} ${a.len + 10}`);
      a.path.style.opacity = (p > 0 ? 0.55 + 0.3 * (i === 1 ? 1 : 0) : 0).toFixed(3);
    });
    // plane rides JFK -> LHR with the saffron trail behind it
    const A = s.arcs[1];
    const pp = ioCubic(clamp((lt - 0.3) / 0.62));
    s.trail.setAttribute("stroke-dasharray", `${(A.len * pp).toFixed(1)} ${A.len + 10}`);
    s.trail.style.opacity = (pp > 0 ? 1 : 0).toFixed(2);
    const [x, y] = QB(A.a, A.c, A.b, pp), [x2, y2] = QB(A.a, A.c, A.b, Math.min(1, pp + 0.01));
    const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
    s.plane.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) scale(${(0.9 + 0.25 * Math.sin(pp * Math.PI)).toFixed(3)})`;
    s.plane.style.opacity = (clamp((lt - 0.28) / 0.08) * (1 - clamp((pp - 0.97) / 0.03) * 0.0)).toFixed(3);
    // cities pop as arcs reach them
    s.cities.forEach((c, i) => {
      const t = 0.16 + i * 0.07;
      const q = spring(lt - t, 0.5, 20);
      c.g.style.opacity = clamp((lt - t) / 0.05).toFixed(2);
      c.g.style.transformOrigin = `${c.x}px ${c.y}px`; c.g.style.transform = `scale(${Math.max(0, q).toFixed(3)})`;
      const hp = clamp((lt - t) / 0.5);
      c.halo.setAttribute("r", (6 + 18 * oCubic(hp)).toFixed(1)); c.halo.style.opacity = ((1 - hp) * 0.8).toFixed(3);
      fx(c.lab, clamp((lt - t - 0.03) / 0.12), 0, `translateY(${((1 - oCubic(clamp((lt - t) / 0.2))) * 8).toFixed(1)}px)`);
    });
    // counters
    const kp = oCubic(clamp((lt - 0.2) / 0.75));
    s.km.innerHTML = `${fmt(Math.round(31920 * kp / 10) * 10)} <i style="font-size:40px;color:var(--bone)">km</i>`;
    const mins = 2 + Math.floor(kp * 46);
    txt(s.ut, `UTC 14:${String(mins).padStart(2, "0")}`);
  },
});
