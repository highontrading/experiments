// Blueprint: a scan line redraws the shot as an architect's drawing: him in pearl line-work on an indigo grid, dimensioned and annotated.
FX.def("pu_blueprint", {
  name: "Blueprint", cat: "person",
  desc: "A scan line sweeps down and redraws him as a pearl line drawing on an indigo drafting grid, with a centre line, a measured height, labelled callouts and a title block.",
  use: "Breakdowns, 'how it's made', outfit specs or any 'let me show you the details' beat.",
  needs: ["cut", "head"],
  params: { height: "1 860", title: "VF—04 / LOOK 07" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -24], ["pv-swipe", 0.02, -17, 0], ["pv-tick", 0.3, -22, -0.5], ["pv-tick2", 0.4, -22, -0.5], ["pv-tick", 0.5, -22, -0.5], ["pv-click", 0.6, -19, 0.4], ["pv-reverse", 0.92, -19]],
  setup(L) {
    const svgNS = "http://www.w3.org/2000/svg";
    const defs = document.createElementNS(svgNS, "svg");
    defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.position = "absolute";
    defs.innerHTML = `<filter id="puBpEdge" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="dil"/>
      <feComposite in="dil" in2="SourceAlpha" operator="out" result="ring"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="2.5" result="er"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1" result="gray"/>
      <feGaussianBlur in="gray" stdDeviation="1.3" result="gb"/>
      <feConvolveMatrix in="gb" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="lapA"/>
      <feConvolveMatrix in="gb" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="lapB"/>
      <feColorMatrix in="lapA" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.93  0 0 0 0 1  5.5 0 0 0 -0.17" result="eA"/>
      <feColorMatrix in="lapB" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.93  0 0 0 0 1  5.5 0 0 0 -0.17" result="eB"/>
      <feComposite in="eA" in2="er" operator="in" result="iA"/>
      <feComposite in="eB" in2="er" operator="in" result="iB"/>
      <feFlood flood-color="#F2EEFF" result="w"/>
      <feComposite in="w" in2="ring" operator="in" result="ringW"/>
      <feFlood flood-color="#B9A8F2" flood-opacity="0.10" result="tint"/>
      <feComposite in="tint" in2="SourceAlpha" operator="in" result="fill"/>
      <feMerge><feMergeNode in="fill"/><feMergeNode in="iB"/><feMergeNode in="iA"/><feMergeNode in="ringW"/></feMerge>
    </filter>`;
    L.IF.appendChild(defs);
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const bg = el("div", "abs", wrap);
    bg.style.cssText = `inset:0;background:
      repeating-linear-gradient(0deg, rgba(185,168,242,.20) 0 1.5px, transparent 1.5px 200px),
      repeating-linear-gradient(90deg, rgba(185,168,242,.20) 0 1.5px, transparent 1.5px 200px),
      repeating-linear-gradient(0deg, rgba(185,168,242,.08) 0 1px, transparent 1px 40px),
      repeating-linear-gradient(90deg, rgba(185,168,242,.08) 0 1px, transparent 1px 40px),
      radial-gradient(90% 60% at 50% 32%, #2E2580 0%, #211A63 55%, #150F42 100%);background-position:20px 7px,20px 7px,20px 7px,20px 7px,0 0;`;
    const fig = el("div", "person", wrap); fig.style.filter = "url(#puBpEdge)";
    const cv = el("canvas", "", wrap); cv.width = 1080; cv.height = 1920;
    const scan = el("div", "abs", L.IF);
    scan.style.cssText = "left:0;width:1080px;top:0;height:0;";
    scan.innerHTML = `<div style="position:absolute;left:0;right:0;top:-70px;height:70px;background:linear-gradient(180deg,rgba(185,168,242,0),rgba(185,168,242,.22))"></div>
      <div style="position:absolute;left:0;right:0;top:-1.5px;height:3px;background:#F5F1FA;box-shadow:0 0 18px 3px rgba(185,168,242,.9),0 0 50px 8px rgba(110,91,214,.6)"></div>`;
    return { wrap, fig, cv, ctx: cv.getContext("2d"), scan };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const rin = oQuart(clamp(lt / 0.36));
    const rout = k.out(0.2, iCubic);
    const edge = rin < 1 ? rin * 1960 - 20 : (1 - rout) * 1960 - 20;  // reveal edge (y)
    const on = edge > -19;
    vis(s.wrap, on); vis(s.scan, on && (rin < 1 || rout > 0));
    if (!on) return;
    s.wrap.style.clipPath = `inset(0 0 ${Math.max(0, 1920 - edge).toFixed(1)}px 0)`;
    s.scan.style.transform = `translateY(${edge.toFixed(1)}px) scaleY(${rout > 0 ? -1 : 1})`;
    L.person(s.fig);
    // ---------------- annotations
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const [hx, ht, , chin] = k.head;
    const PE = "rgba(242,238,255,", LI = "rgba(185,168,242,";
    const dr = (t0, d = 0.22) => oCubic(clamp((lt - t0) / d));
    const line = (x0, y0, x1, y1, p, col, w = 1.6, dash) => { if (p <= 0) return; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); c.stroke(); c.setLineDash([]); };
    const tick = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-9, 9); c.lineTo(9, -9); c.stroke(); c.restore(); };
    const label = (x, y, t1, t2, a, align = "left") => { if (a <= 0) return; c.globalAlpha = a; c.textAlign = align;
      c.font = "500 22px Mono"; c.fillStyle = PE + ".95)"; c.letterSpacing = "3px"; c.fillText(t1, x, y);
      if (t2) { c.font = "500 19px Mono"; c.fillStyle = LI + ".9)"; c.fillText(t2, x, y + 28); } c.globalAlpha = 1; c.letterSpacing = "0px"; };
    // centre line (dash-dot) and finished floor line
    line(hx, 300, hx, 1880, dr(0.16, 0.4), LI + ".55)", 1.4, [34, 8, 4, 8]);
    line(40, 1505, 1040, 1505, dr(0.2, 0.36), PE + ".55)", 1.4, [14, 10]);
    label(1000, 1490, "FFL ±0.00", "", dr(0.4), "right");
    // height dimension on the right
    const dx = 880, top = ht, bot = 1860, hp = dr(0.26, 0.34);
    c.strokeStyle = PE + ".7)"; c.lineWidth = 1.4;
    line(hx + 90, top, dx + 22, top, dr(0.24, 0.18), PE + ".5)", 1.2, [6, 6]);
    line(dx, (top + bot) / 2, dx, top, hp, PE + ".85)", 1.6);
    line(dx, (top + bot) / 2, dx, bot, hp, PE + ".85)", 1.6);
    if (hp > 0.98) { c.strokeStyle = PE + ".9)"; c.lineWidth = 1.8; tick(dx, top, 0); tick(dx, bot, 0); }
    const la = dr(0.44, 0.2);
    if (la > 0) {
      c.save(); c.translate(dx, (top + bot) / 2 - 80); c.rotate(-Math.PI / 2); c.globalAlpha = la;
      c.fillStyle = "rgba(36,29,104,.92)"; c.fillRect(-150, -24, 300, 48);
      c.font = "500 30px Mono"; c.textAlign = "center"; c.letterSpacing = "4px"; c.fillStyle = "#FFB547"; c.fillText(P.height + " MM", 0, 11);
      c.restore(); c.letterSpacing = "0px";
    }
    // shoulder width dimension
    const wy = 600, wx0 = 304, wx1 = 812, wp = dr(0.34, 0.26);
    line(wx0, 680, wx0, wy - 16, dr(0.3, 0.16), PE + ".45)", 1.2, [6, 6]);
    line(wx1, 680, wx1, wy - 16, dr(0.3, 0.16), PE + ".45)", 1.2, [6, 6]);
    line((wx0 + wx1) / 2, wy, wx0, wy, wp, PE + ".85)", 1.6); line((wx0 + wx1) / 2, wy, wx1, wy, wp, PE + ".85)", 1.6);
    if (wp > 0.98) { c.strokeStyle = PE + ".9)"; c.lineWidth = 1.8; tick(wx0, wy, 0); tick(wx1, wy, 0); }
    const wa = dr(0.52, 0.2);
    if (wa > 0) { c.globalAlpha = wa; c.fillStyle = "rgba(40,32,112,.92)"; c.fillRect(hx + 60, wy - 21, 156, 40); c.globalAlpha = 1;
      label(hx + 138, wy + 8, "540 MM", "", wa, "center"); }
    // callouts on the left with leader lines
    const co = [["A", "EYEWEAR", "ACETATE 52□20", hx - 58, (ht + chin) / 2 + 12, 470],
                ["B", "TEE", "COTTON 240 GSM", 462, 930, 840],
                ["C", "TROUSER", "WIDE · PLEATED", 452, 1270, 1210]];
    co.forEach(([id, t1, t2, px, py, ly], i) => {
      const t0 = 0.36 + i * 0.09, p = dr(t0, 0.2);
      if (p <= 0) return;
      const lx = 250;
      c.fillStyle = PE + ".95)"; c.beginPath(); c.arc(px, py, 5 * p, 0, 7); c.fill();
      c.strokeStyle = PE + ".75)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py);
      const mx = lerp(px, lx, p), my = lerp(py, ly, p); c.lineTo(mx, my); if (p > 0.99) c.lineTo(lx - 175, ly); c.stroke();
      const ta = dr(t0 + 0.1, 0.2);
      if (ta > 0) {
        c.globalAlpha = ta; c.strokeStyle = PE + ".9)"; c.lineWidth = 1.4; c.beginPath(); c.arc(lx - 158, ly - 32, 17, 0, 7); c.stroke();
        c.font = "500 20px Mono"; c.textAlign = "center"; c.fillStyle = PE + "1)"; c.fillText(id, lx - 158, ly - 25); c.globalAlpha = 1;
        label(lx - 128, ly - 25, t1, "", ta); label(lx - 182, ly + 30, t2, "", ta * 0.8);
      }
    });
    // title block, bottom left
    const tb = dr(0.5, 0.26);
    if (tb > 0) {
      c.globalAlpha = tb; const X = 64, Y = 1418, Wd = 316, Hd = 150;
      c.fillStyle = "rgba(21,15,66,.72)"; c.fillRect(X, Y, Wd, Hd);
      c.strokeStyle = PE + ".8)"; c.lineWidth = 1.6; c.strokeRect(X, Y, Wd, Hd);
      c.lineWidth = 1; c.strokeStyle = PE + ".4)"; c.beginPath(); c.moveTo(X, Y + 62); c.lineTo(X + Wd, Y + 62); c.moveTo(X, Y + 106); c.lineTo(X + Wd, Y + 106); c.moveTo(X + 160, Y + 62); c.lineTo(X + 160, Y + Hd); c.stroke();
      c.font = "400 40px Serif"; c.textAlign = "left"; c.fillStyle = PE + "1)"; c.fillText("Look", X + 18, Y + 44);
      c.font = "italic 400 40px Serif"; c.fillText("07", X + 98, Y + 44);
      c.globalAlpha = 1;
      label(X + 18, Y + 92, "SCALE 1:10", "", tb * 0.9); label(X + 176, Y + 92, "REV A", "", tb * 0.9);
      label(X + 18, Y + 136, "SHEET 03", "", tb * 0.9); label(X + 176, Y + 136, "VIBE FX", "", tb * 0.9);
    }
  },
});
