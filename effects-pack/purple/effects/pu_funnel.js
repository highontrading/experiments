// Funnel: a glass analytics card rises over the leg band; a tapering four-stage funnel fills left to right like
// liquid light while each stage's counter runs, ending on a saffron final stage.
FX.def("pu_funnel", {
  name: "Funnel", cat: "data",
  desc: "A glass analytics card rises beside his legs and a tapering four-stage conversion funnel pours full from left to right, each stage counting up as the light reaches it, ending on a glowing saffron final stage.",
  use: "Growth, sales and creator-stat moments: reach to followers, visitors to buyers, any 'this is how it converts' beat.",
  needs: [],
  params: { stages: [["REACH", 2400000], ["VIEWS", 860000], ["SAVES", 112000], ["FOLLOWS", 18400]], period: "LAST 30 DAYS" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-riser", 0.12, -24], ["pv-tick", 0.24, -21, -0.5], ["pv-tick2", 0.39, -21, -0.15], ["pv-tick", 0.54, -21, 0.15], ["pv-pop2", 0.70, -16, 0.5], ["pv-whoosh", 0.98, -22]],
  setup(L) {
    const P = this.params, CW = 870, CH = 404, X = 105, Y = 1150, PAD = 36, IW = CW - PAD * 2, n = P.stages.length, col = IW / n;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += `;left:${X}px;top:${Y}px;width:${CW}px;height:${CH}px;border-radius:30px;background:linear-gradient(180deg,rgba(40,32,82,.58),rgba(16,12,36,.62));transform-origin:50% 100%;`;
    card.innerHTML = `<div style="position:absolute;left:${PAD}px;right:${PAD}px;top:30px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">
      <span>CONVERSION · ${P.period}</span><span class="cvr" style="color:var(--lilac)">CVR 0.00%</span></div>`;
    const nums = [], labs = [];
    P.stages.forEach(([lab], i) => {
      const n1 = el("div", "abs", card);
      n1.style.cssText = `left:${PAD + i * col + 4}px;top:74px;width:${col}px;font:400 66px/1 var(--serif);letter-spacing:-.01em;color:var(--ivory);white-space:nowrap;`;
      const l1 = el("div", "abs", card);
      l1.style.cssText = `left:${PAD + i * col + 6}px;top:150px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--bone);opacity:.75`;
      l1.textContent = lab; nums.push(n1); labs.push(l1);
    });
    // funnel geometry (svg)
    const FH = 150, FY = 196, hAt = (x) => lerp(FH, 34, Math.pow(x / IW, 0.85));
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", IW); svg.setAttribute("height", FH);
    svg.style.cssText = `position:absolute;left:${PAD}px;top:${FY}px;overflow:visible`;
    svg.innerHTML = `<defs>
      <linearGradient id="pufnA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCD3F0"/><stop offset=".5" stop-color="#B9A8F2"/><stop offset="1" stop-color="#7C68DC"/></linearGradient>
      <linearGradient id="pufnS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD089"/><stop offset=".55" stop-color="#FFB547"/><stop offset="1" stop-color="#D9862A"/></linearGradient>
      <linearGradient id="pufnG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient>
      <clipPath id="pufnC"><rect class="cr" x="0" y="-20" width="0" height="${FH + 40}"/></clipPath></defs>`;
    const gap = 6;
    const poly = (x0, x1) => { const a = hAt(x0), b = hAt(x1), c = FH / 2;
      return `${x0},${(c - a / 2).toFixed(1)} ${x1},${(c - b / 2).toFixed(1)} ${x1},${(c + b / 2).toFixed(1)} ${x0},${(c + a / 2).toFixed(1)}`; };
    let tracks = "", fills = "";
    for (let i = 0; i < n; i++) {
      const x0 = i * col + (i ? gap : 0), x1 = (i + 1) * col - (i < n - 1 ? gap : 0);
      tracks += `<polygon points="${poly(x0, x1)}" fill="rgba(245,241,250,.06)" stroke="rgba(245,241,250,.16)" stroke-width="1"/>`;
      fills += `<polygon points="${poly(x0, x1)}" fill="url(#${i === n - 1 ? "pufnS" : "pufnA"})" opacity="${(1 - i * 0.14).toFixed(2)}"/>`;
    }
    svg.innerHTML += tracks + `<g clip-path="url(#pufnC)">${fills}<rect class="sh" x="0" y="0" width="120" height="${FH}" fill="url(#pufnG)" style="mix-blend-mode:soft-light"/></g>`;
    card.appendChild(svg);
    const glow = el("div", "abs", card);   // final-stage glow
    glow.style.cssText = `left:${PAD + (n - 1) * col + col / 2 - 110}px;top:${FY + FH / 2 - 70}px;width:220px;height:140px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,181,71,.45),rgba(255,181,71,0));`;
    const rates = [];
    for (let i = 1; i < n; i++) {
      const r = el("div", "abs", card);
      r.style.cssText = `left:${PAD + i * col - 46}px;top:${FY + FH + 12}px;width:92px;text-align:center;font:500 20px var(--mono);letter-spacing:.08em;color:var(--lilac);`;
      r.textContent = `↘ ${Math.round(P.stages[i][1] / P.stages[i - 1][1] * 100)}%`;
      rates.push(r);
    }
    return { card, nums, labs, rates, glow, svg, cr: svg.querySelector(".cr"), sh: svg.querySelector(".sh"), cvr: card.querySelector(".cvr"), IW, col, n };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const sp = spring(lt, 0.74, 13), out = k.out(0.18, iCubic);
    fx(s.card, clamp(sp * 1.6) * (1 - out), out * 10, `translateY(${((1 - sp) * 120 + out * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - out * 0.03).toFixed(4)})`);
    // liquid fill
    const fp = ioCubic(clamp((lt - 0.14) / 0.6));
    const fw = fp * s.IW;
    s.cr.setAttribute("width", fw.toFixed(1));
    s.sh.setAttribute("x", (fw - 120).toFixed(1));
    s.sh.style.opacity = (fp > 0 && fp < 1 ? 1 : 0).toFixed(2);
    const fmtN = (v) => v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1e5 ? Math.round(v / 1e3) + "K" : v >= 1e3 ? (v / 1e3).toFixed(1) + "K" : String(Math.round(v));
    P.stages.forEach(([lab, val], i) => {
      const reach = (i + 0.15) * s.col;                     // fill front reaches this stage
      const t0 = 0.14 + 0.6 * clamp(reach / s.IW);
      const cp = oCubic(clamp((lt - (t0 - 0.06)) / 0.3));
      txt(s.nums[i], fmtN(val * cp));
      const a = clamp((lt - (t0 - 0.1)) / 0.14);
      fx(s.nums[i], 0.25 + 0.75 * a, 0, `translateY(${((1 - oCubic(a)) * 14).toFixed(1)}px)`);
      if (i > 0) fx(s.rates[i - 1], clamp((fp * s.IW - i * s.col + 20) / 60), 0);
    });
    const last = P.stages[s.n - 1][1] / P.stages[0][1] * 100;
    txt(s.cvr, `CVR ${(last * oCubic(clamp((lt - 0.5) / 0.3))).toFixed(2)}%`);
    const gl = clamp((lt - 0.68) / 0.12);
    s.glow.style.opacity = (gl * (0.75 + 0.25 * Math.sin(clamp((lt - 0.68) / 0.3) * Math.PI))).toFixed(3);
    s.nums[s.n - 1].style.color = gl > 0.5 ? "var(--saffron)" : "var(--ivory)";
  },
});
