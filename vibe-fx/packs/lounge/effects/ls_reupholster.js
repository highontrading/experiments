// Reupholster: the sofa is recovered in three velvet colourways (rust, navy, ochre), each wiping across the cushions
// behind him like fabric being pulled taut, with a swatch card tracking the active colour, then it returns to sage.
// Recolour = the live frame inside an isolated group with a 'color' blend layer, masked by a baked sofa mask.
FX.def("ls_reupholster", {
  name: "Reupholster", cat: "decor",
  desc: "The sage velvet sofa he sits on is recovered on the spot: rust, then navy, then ochre velvet wipe across the cushions with a glint at the seam, while a swatch card marks each colourway, before it sweeps back to sage.",
  use: "Options and variations, 'imagine it in…', makeovers, rebrands, A/B choices or showing range in a product line.",
  needs: [],
  params: { ways: [["Rust", "#A04A26", 0.92], ["Navy", "#2C3650", 0.7], ["Ochre", "#C08C2A", 1.04]], base: "Sage" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.08, -17, -0.3], ["pv-tick", 0.3, -22, 0], ["pv-swipe", 0.32, -18, 0.1], ["pv-tick2", 0.5, -22, 0], ["pv-swipe", 0.52, -18, 0.3], ["pv-chime", 0.6, -24, 0], ["pv-whoosh", 0.84, -18, -0.2]],
  setup(L) {
    const P = this.params, MASK = "data:image/png;base64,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";
    L.need(MASK);
    // where the person mask swallows velvet near his body during this window (right back cushion, a seat patch under his leg),
    // baked from the mask x colour of these footage frames: the over-the-cut-out pass is limited to it
    const BITS = "data:image/png;base64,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"; L.need(BITS);
    // recolour = one SVG colour matrix per colourway: RGB from the pixel's luminance x the velvet colour (keeps the nap and
    // shading), alpha keyed on 'sage-ness' (green above red), so his olive shirt, skin and the matte spill stay untouched
    const NS = "http://www.w3.org/2000/svg", defs = document.createElementNS(NS, "svg");
    defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.cssText = "position:absolute";
    const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    defs.innerHTML = P.ways.map(([, col, br], i) => { const [r, g, b] = hex(col).map(v => v / 0.36 * br);
      const row = (c) => `${(0.3 * c).toFixed(4)} ${(0.59 * c).toFixed(4)} ${(0.11 * c).toFixed(4)} 0 0`;
      return `<filter id="lsRu${i}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="${row(r)} ${row(g)} ${row(b)} 0 0 0 0 1" result="col"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="sm"/>
        <feColorMatrix in="sm" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -230 230 0 0 0.42" result="key"/>
        <feGaussianBlur in="key" stdDeviation="1.5" result="key2"/>
        <feComposite in="col" in2="key2" operator="in"/></filter>
      <filter id="lsRuS${i}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="${row(r)} ${row(g)} ${row(b)} 0 0 0 0 1" result="col"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="sm"/>
        <feColorMatrix in="sm" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -34 34 0 0 -0.62" result="key"/>
        <feComposite in="col" in2="key" operator="in"/></filter>`; }).join("");
    L.IF.appendChild(defs);
    // two passes: behind the live cut-out a permissive sage key recolours all the velvet (he is drawn on top, so no body
    // mask is needed); over the cut-out the same key runs only inside the baked BITS mask (velvet the person mask swallowed),
    // so his olive shirt edges, skin and tee stay untouched
    const mkWrap = (parent, fid, bits) => {
      const wrap = el("div", "abs", parent);
      const mi = bits ? `url("${MASK}"),url("${BITS}")` : `url("${MASK}")`;
      wrap.style.cssText = `left:0;top:0;width:1080px;height:1920px;-webkit-mask-image:${mi};mask-image:${mi};-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;` +
        (bits ? "-webkit-mask-composite:source-in;mask-composite:intersect;" : "");
      const layers = P.ways.map((w, i) => {
        const g = el("div", "abs", wrap);
        g.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
        const f = el("div", "abs", g); f.style.cssText = `left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;filter:url(#${fid}${i});`;
        return { g, f };
      });
      return { wrap, layers };
    };
    const passes = [mkWrap(L.IB, "lsRu", false), mkWrap(L.IF, "lsRu", true)];
    const card = el("div", "abs glass", L.OV);
    card.style.cssText = "left:110px;top:1336px;width:840px;height:170px;padding:0;";
    const sw = [...P.ways.map(w => [w[0], w[1]]), [P.base, "#7E9068"]];
    card.innerHTML = `<div style="position:absolute;left:30px;top:18px;font:500 17px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.6)">VELVET · COLOURWAY</div>
      <div class="nm" style="position:absolute;right:30px;top:10px;font:italic 400 34px/1 var(--serif);color:#F6EEDF"></div>
      ${sw.map(([n, c], i) => `<div class="sw" style="position:absolute;left:${30 + i * 198}px;top:58px;width:180px;height:72px;border-radius:14px;
        background:radial-gradient(120% 140% at 25% 15%,rgba(255,240,215,.38),rgba(255,240,215,0) 45%),linear-gradient(160deg,${c},${c} 55%,rgba(10,6,3,.55) 140%),${c};
        box-shadow:inset 0 0 0 1px rgba(246,238,223,.18),0 8px 18px rgba(10,5,2,.35)">
        <span style="position:absolute;left:14px;bottom:10px;font:500 15px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.85);text-transform:uppercase;text-shadow:0 1px 4px rgba(10,5,2,.5)">${n}</span></div>`).join("")}
      <div class="bar" style="position:absolute;left:30px;top:142px;width:180px;height:3px;border-radius:2px;background:#FF9A3C;box-shadow:0 0 12px rgba(255,154,60,.6)"></div>`;
    return { passes, card, sws: [...card.querySelectorAll(".sw")], bar: card.querySelector(".bar"), nm: card.querySelector(".nm"), sw, MASK, BITS };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.need(s.MASK);
    const W0 = [0.08, 0.3, 0.5], WD = 0.22;
    const live = lt < 1.06; if (live) L.cut(true);
    L.need(s.MASK); L.need(s.BITS);
    const back = ioCubic(clamp((lt - 0.82) / 0.22));
    s.passes.forEach((ps) => {
      ps.layers.forEach((ly, i) => {
        const p = ioCubic(clamp((lt - W0[i]) / WD));
        vis(ly.g, p > 0 && back < 1);
        if (p <= 0) return;
        L.frameEl(ly.f);
        ly.g.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;
      });
      ps.wrap.style.clipPath = back > 0 ? `inset(0 0 0 ${(back * 100).toFixed(2)}%)` : "none";
      vis(ps.wrap, back < 1);
    });
    // glint along the moving seam
    const seams = W0.map(t0 => clamp((lt - t0) / WD)).filter(p => p > 0 && p < 1).map(p => ioCubic(p) * 1080);
    if (back > 0 && back < 1) seams.push(back * 1080);
    const c = L.cb;
    seams.forEach(x => {
      const g = c.createLinearGradient(x - 40, 0, x + 40, 0);
      g.addColorStop(0, "rgba(255,226,180,0)"); g.addColorStop(0.5, "rgba(255,226,180,.32)"); g.addColorStop(1, "rgba(255,226,180,0)");
      const v = c.createLinearGradient(0, 1040, 0, 1920);
      c.save(); c.fillStyle = g; c.globalAlpha = 1; c.fillRect(x - 40, 1110, 80, 810); c.restore();
    });
    // active colourway index
    let act = -1; W0.forEach((t0, i) => { if (lt > t0 + 0.04) act = i; }); if (lt > 0.86) act = 3;
    const cin = spring(lt, 0.8, 13), cout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    s.card.style.transform = `translateY(${((1 - cin) * 60 + cout * 50).toFixed(1)}px)`;
    s.card.style.opacity = (clamp(lt / 0.08) * (1 - cout)).toFixed(3);
    s.sws.forEach((e, i) => { const on = i === act; const a = clamp((lt - 0.04 - i * 0.04) / 0.16);
      e.style.transform = `translateY(${((on ? -8 : 0) + (1 - oCubic(a)) * 16).toFixed(1)}px) scale(${on ? 1.03 : 1})`; e.style.opacity = (a * (on || act < 0 ? 1 : 0.62)).toFixed(3); });
    // bar slides to the active swatch
    const pos = (i) => 30 + Math.max(0, i) * 198;
    let bx = pos(0); W0.forEach((t0, i) => { const m = ioCubic(clamp((lt - t0 - 0.02) / 0.14)); if (i > 0) bx = lerp(bx, pos(i), m); });
    bx = lerp(bx, pos(3), ioCubic(clamp((lt - 0.84) / 0.14)));
    s.bar.style.left = bx.toFixed(1) + "px"; s.bar.style.opacity = clamp((lt - 0.1) / 0.08).toFixed(3);
    txt(s.nm, act >= 0 ? s.sw[act][0] : "");
  },
});
