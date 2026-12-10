// X-Ray Scan: an ember scan line sweeps down his body; inside the band he turns into an edge-detected, inverted x-ray over a dark grid.
FX.def("xray-scan", {
  name: "X-Ray Scan", cat: "person",
  desc: "A glass scanning band led by an ember laser line sweeps head to toe; inside it the speaker becomes a luminous edge-detected x-ray (inverted, ivory on ink) over a fine measurement grid, with live depth readouts riding the band.",
  use: "Breakdowns and 'what's underneath' moments: fabric, fit, tech specs, or any reveal of what something is made of.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -16], ["pv-riser", 0.08, -22], ["pv-tick", 0.3, -24], ["pv-tick", 0.5, -24], ["pv-tick", 0.7, -24], ["pv-glass", 0.96, -17]],
  setup(L) {
    const svg = el("div", "", L.IF);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="xrF" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b"/>
      <feColorMatrix in="b" type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0" result="g"/>
      <feConvolveMatrix in="g" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e"/>
      <feComponentTransfer in="e" result="e2"><feFuncR type="linear" slope="7" intercept="-0.12"/><feFuncG type="linear" slope="7" intercept="-0.12"/><feFuncB type="linear" slope="7" intercept="-0.12"/></feComponentTransfer>
      <feColorMatrix in="g" type="matrix" values="-.12 0 0 0 .12  0 -.12 0 0 .115  0 0 -.12 0 .11  0 0 0 1 0" result="inv0"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="14" result="core"/><feGaussianBlur in="core" stdDeviation="22" result="coreB"/>
      <feFlood flood-color="#F2EDE3" flood-opacity=".2" result="dc"/><feComposite in="dc" in2="coreB" operator="in" result="dens"/>
      <feBlend in="dens" in2="inv0" mode="screen" result="inv"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="2" result="er"/>
      <feComposite in="SourceAlpha" in2="er" operator="out" result="rimA"/>
      <feFlood flood-color="#F2EDE3" result="iv"/><feComposite in="iv" in2="rimA" operator="in" result="rim"/>
      <feBlend in="e2" in2="inv" mode="screen" result="m"/>
      <feBlend in="rim" in2="m" mode="screen" result="m2"/>
      <feColorMatrix in="m2" type="matrix" values="1 0 0 0 0  0 .97 0 0 0  0 0 .92 0 0  0 0 0 1 0"/>
    </filter></svg>`;
    const back = el("div", "abs", L.IF);
    back.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-color:rgba(6,7,9,.9);" +
      "background-image:linear-gradient(rgba(242,237,227,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(242,237,227,.07) 1px,transparent 1px);background-size:40px 40px;";
    const xr = el("div", "person", L.IF); xr.style.filter = "url(#xrF)";
    const lines = el("canvas", "", L.IF); lines.width = W; lines.height = H;
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:72px;top:0;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);white-space:nowrap;line-height:1.6";
    read.innerHTML = `<div style="color:var(--ember)">● X-RAY</div><div class="a" style="color:var(--muted)">DEPTH 0.00</div><div class="b" style="color:var(--muted)">SCAN 000%</div>`;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "right:132px;top:0;font:500 22px var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap;text-align:right";
    return { back, xr, g: lines.getContext("2d"), read, a: read.querySelector(".a"), b: read.querySelector(".b"), tag };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // band: opens at the head, sweeps to the knees, collapses
    const open = oExpo(clamp(lt / 0.2));
    const sweep = ioSine(clamp((lt - 0.06) / (k.d - 0.12)));
    const close = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.2));
    const cy = lerp(440, 1540, sweep);
    const hh = (170 * open + 2 * clamp(lt * 60)) * (1 - close);
    const y0 = cy - hh, y1 = cy + hh;
    const on = hh > 1.5;
    const clip = `inset(${y0.toFixed(1)}px 0 ${(H - y1).toFixed(1)}px 0)`;
    vis(s.back, on); vis(s.xr, on);
    if (on) { s.back.style.clipPath = clip; s.xr.style.clipPath = clip; L.person(s.xr); }
    // scan lines + corner brackets
    const g = s.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (on) {
      const a = 1 - close;
      // leading ember laser (moving down) with glow
      g.globalAlpha = a;
      const lead = y1;
      let gr = g.createLinearGradient(0, lead - 70, 0, lead);
      gr.addColorStop(0, "rgba(255,90,31,0)"); gr.addColorStop(1, "rgba(255,90,31,.32)");
      g.fillStyle = gr; g.fillRect(0, lead - 70, W, 70);
      g.fillStyle = "#FF5A1F"; g.shadowColor = "rgba(255,90,31,.9)"; g.shadowBlur = 22; g.fillRect(0, lead - 1.5, W, 3); g.shadowBlur = 0;
      // trailing ivory hairline
      g.fillStyle = "rgba(242,237,227,.55)"; g.fillRect(0, y0, W, 1.5);
      // brackets hugging his silhouette width
      const bx0 = k.body[0] - 50, bx1 = k.body[2] + 50, L2 = 34;
      g.strokeStyle = "rgba(242,237,227,.85)"; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx0, y0 + 10 + L2); g.lineTo(bx0, y0 + 10); g.lineTo(bx0 + L2, y0 + 10);
      g.moveTo(bx1 - L2, y0 + 10); g.lineTo(bx1, y0 + 10); g.lineTo(bx1, y0 + 10 + L2);
      g.moveTo(bx0, y1 - 10 - L2); g.lineTo(bx0, y1 - 10); g.lineTo(bx0 + L2, y1 - 10);
      g.moveTo(bx1 - L2, y1 - 10); g.lineTo(bx1, y1 - 10); g.lineTo(bx1, y1 - 10 - L2);
      if (hh > 40) g.stroke();
      // fine tick ruler on the right edge of the band
      g.fillStyle = "rgba(242,237,227,.35)";
      for (let y = Math.ceil(y0 / 20) * 20; y < y1; y += 20) g.fillRect(bx1 + 14, y, (y % 100) ? 8 : 18, 1.5);
      g.globalAlpha = 1;
    }
    // readouts ride with the band
    const ra = Math.min(oCubic(clamp((lt - 0.1) / 0.2)), 1 - close);
    fx(s.read, ra, 0, `translateY(${(cy - 44).toFixed(1)}px)`);
    txt(s.a, `DEPTH ${(0.12 + sweep * 1.46).toFixed(2)} M`);
    txt(s.b, `SCAN ${String(Math.round(sweep * 100)).padStart(3, "0")}%`);
    const zone = cy < 600 ? "HEAD" : cy < 1180 ? "TORSO · 240 GSM" : "LEGS · WOOL";
    txt(s.tag, zone);
    fx(s.tag, ra * 0.95, 0, `translateY(${(y1 + 14).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.02 * open * (1 - close) });
  },
});
