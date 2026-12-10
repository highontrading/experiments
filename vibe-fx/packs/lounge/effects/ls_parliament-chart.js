// Parliament Chart: a smoked-glass card where a 101-seat semicircle fills dot by dot from left to right in party
// colours (amber, sage, parchment); the amber bloc sweeps past the dashed majority line and the count lands.
FX.def("ls_parliament-chart", {
  name: "Parliament Chart", cat: "data",
  desc: "A hemicycle of 101 seats fills dot by dot across a smoked-glass card in amber, sage and parchment; the amber bloc sweeps past the dashed majority line, its count climbs to a winning number and the motion carries.",
  use: "Votes, polls, shares of opinion, 'most people think…' stats, or any majority-versus-minority comparison.",
  needs: [],
  params: { title: "The vote", total: 101, parties: [["For", 56, "#FF9A3C"], ["Undecided", 31, "#B4C29C"], ["Against", 14, "#E4D5BC"]], verdict: "Motion carried" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-typing", 0.18, -22, -0.2], ["pv-tick", 0.3, -24, -0.3], ["pv-tick2", 0.45, -24, 0], ["pv-tick", 0.6, -24, 0.3], ["pv-chime", 0.56, -19, 0], ["pv-pop2", 0.9, -19, 0.1], ["pv-whoosh", 1.2, -20, 0]],
  setup(L) {
    const P = this.params, NS = "http://www.w3.org/2000/svg";
    const card = el("div", "abs glass", L.OV);
    card.style.cssText = "left:96px;top:1052px;width:852px;height:452px;overflow:hidden;background:linear-gradient(160deg,rgba(43,34,25,.8),rgba(22,16,11,.88));";
    // seat layout: 6 rows, seats per row proportional to radius, then sorted by angle (left -> right)
    const CX = 320, CY = 404, rows = 6, R0 = 142, R1 = 292, N = P.total;
    const radii = [...Array(rows)].map((_, i) => lerp(R0, R1, i / (rows - 1)));
    const sum = radii.reduce((a, b) => a + b, 0);
    let per = radii.map(r => Math.round(N * r / sum)); per[rows - 1] += N - per.reduce((a, b) => a + b, 0);
    const seats = [];
    per.forEach((n, i) => { for (let j = 0; j < n; j++) { const a = Math.PI - (n === 1 ? 0.5 : j / (n - 1)) * Math.PI;
      seats.push({ x: CX + radii[i] * Math.cos(a), y: CY - radii[i] * Math.sin(a), a }); } });
    seats.sort((p, q) => q.a - p.a || p.y - q.y);
    let k = 0; P.parties.forEach(([, n, col], pi) => { for (let j = 0; j < n; j++, k++) { seats[k].col = col; seats[k].pi = pi; seats[k].rank = j; } });
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "852"); svg.setAttribute("height", "452"); svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<path d="M${CX - R1 - 22} ${CY + 14}H${CX + R1 + 22}" stroke="rgba(246,238,223,.22)" stroke-width="1"/>
      <path class="maj" d="M${CX} ${CY - R0 + 26}V${CY - R1 - 40}" stroke="rgba(246,238,223,.6)" stroke-width="1.6" stroke-dasharray="5 6" fill="none"/>
      <g class="seats">${seats.map(s => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="0" fill="${s.col}"/>`).join("")}</g>`;
    card.appendChild(svg);
    const title = el("div", "abs", card);
    title.style.cssText = "left:640px;top:36px;font:500 19px/1.5 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(246,238,223,.62);white-space:nowrap;";
    title.innerHTML = `${P.title}<br>${P.total} seats`;
    const maj = el("div", "abs", card);
    maj.style.cssText = `left:${CX}px;top:${CY - R1 - 70}px;transform:translateX(-50%);font:700 17px var(--mono);letter-spacing:.22em;color:rgba(246,238,223,.75);white-space:nowrap;`;
    maj.textContent = `MAJORITY ${Math.floor(N / 2) + 1}`;
    const big = el("div", "abs", card);
    big.style.cssText = `left:${CX - 120}px;top:${CY - 86}px;width:240px;text-align:center;`;
    big.innerHTML = `<div class="n" style="font:400 92px/1 var(--serif);color:#FF9A3C;letter-spacing:-.02em">0</div>
      <div style="font:500 16px var(--mono);letter-spacing:.26em;color:rgba(246,238,223,.55);margin-top:-2px">SEATS · ${P.parties[0][0].toUpperCase()}</div>`;
    const leg = el("div", "abs", card);
    leg.style.cssText = "left:640px;top:130px;width:184px;";
    leg.innerHTML = P.parties.map(([nm, n, col]) => `<div class="row" style="display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid rgba(246,238,223,.12)">
      <i style="width:14px;height:14px;border-radius:50%;background:${col};display:inline-block;flex:none"></i>
      <span style="font:500 17px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:rgba(246,238,223,.72);flex:1">${nm}</span>
      <b class="v" style="font:400 34px/1 var(--serif);font-weight:400;color:#F6EEDF">0</b></div>`).join("");
    const pill = el("div", "abs", card);
    pill.style.cssText = "left:640px;top:360px;display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,154,60,.55);background:rgba(255,154,60,.08);font:700 13px var(--mono);letter-spacing:.14em;color:#FF9A3C;white-space:nowrap;text-transform:uppercase;";
    pill.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16"><path class="tk" d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#FF9A3C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></svg>${P.verdict}`;
    return { card, seats, dots: [...svg.querySelectorAll(".seats circle")], majL: svg.querySelector(".maj"), maj, title, n: big.querySelector(".n"), big, rows: [...leg.querySelectorAll(".row")], vals: [...leg.querySelectorAll(".v")], pill, tk: pill.querySelector(".tk") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, N = P.total;
    const cin = spring(lt, 0.8, 13), cout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.card.style.transform = `translateY(${((1 - cin) * 70 + cout * 50).toFixed(1)}px) scale(${(0.97 + 0.03 * cin - 0.03 * cout).toFixed(4)})`;
    s.card.style.opacity = (clamp(lt / 0.1) * (1 - cout)).toFixed(3);
    s.card.style.filter = cout > 0.02 ? `blur(${(cout * 7).toFixed(2)}px)` : "none";
    const T0 = 0.2, TD = 0.66;
    const filled = (t) => N * ioSine(clamp((t - T0) / TD));
    const nF = filled(lt);
    s.dots.forEach((c, i) => {
      const ti = T0 + TD * Math.acos(1 - 2 * clamp((i + 0.5) / N)) / Math.PI;   // inverse of the ioSine fill curve
      const a = lt - ti;
      const r = a <= 0 ? 0 : 10 * spring(a, 0.45, 26) * (1 - cout * 0.6);
      c.setAttribute("r", Math.max(0, r).toFixed(2));
    });
    // counts per party
    const counts = P.parties.map((_, pi) => s.seats.filter((st, i) => st.pi === pi && i + 0.5 < nF).length);
    txt(s.n, String(counts[0]));
    s.vals.forEach((v, i) => txt(v, String(counts[i])));
    s.rows.forEach((r, i) => { const a = oCubic(clamp((lt - 0.12 - i * 0.05) / 0.2)); r.style.opacity = a.toFixed(3); r.style.transform = `translateX(${((1 - a) * 16).toFixed(1)}px)`; });
    const ta = oCubic(clamp((lt - 0.06) / 0.2)); s.title.style.opacity = ta.toFixed(3);
    s.big.style.opacity = oCubic(clamp((lt - 0.2) / 0.15)).toFixed(3);
    // majority line draws, then lights amber once the amber bloc passes it
    const ml = ioCubic(clamp((lt - 0.08) / 0.3));
    s.majL.style.opacity = ml.toFixed(3);
    const passed = counts[0] >= Math.floor(N / 2) + 1;
    s.majL.setAttribute("stroke", passed ? "#FF9A3C" : "rgba(246,238,223,.6)");
    s.maj.style.opacity = ml.toFixed(3); s.maj.style.color = passed ? "#FF9A3C" : "rgba(246,238,223,.75)";
    const pt = clamp((lt - 0.9) / 0.22);
    s.pill.style.opacity = oCubic(pt).toFixed(3);
    s.pill.style.transform = `translateY(${((1 - oExpo(pt)) * 14).toFixed(1)}px)`;
    s.tk.style.strokeDashoffset = (1 - ioCubic(clamp((lt - 0.96) / 0.2))).toFixed(3);
  },
});
