// 3D Print: a laser scan reduces him to a lilac slicer preview, then a gantry print head rebuilds him layer by layer from the feet up.
FX.def("pu_3d-print", {
  name: "3D Print", cat: "person",
  desc: "A laser line sweeps down and leaves only a lilac slicer preview of him; then a gantry print head with a saffron-hot nozzle zig-zags upward from the floor, laying him back down in glowing, cooling layers with a live layer counter.",
  use: "Builds, launches and 'made from scratch' moments, product or outfit reveals, or a strong closing beat where he is re-assembled.",
  needs: ["cut", "plate"],
  params: { layers: 480 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-reverse", 0.0, -18], ["pv-glass", 0.2, -20], ["pv-riser", 0.24, -20], ["pv-typing", 0.3, -24], ["pv-tick", 0.55, -26], ["pv-tick2", 0.8, -26],
        ["pv-chime", 1.12, -15], ["pv-thump", 1.14, -16]],
  setup(L) {
    const tile = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><path d="M0 22L22 0M-4 4L4 -4M18 26L26 18" stroke="#B9A8F2" stroke-width="1.2" stroke-opacity=".55"/><path d="M0 0L22 22" stroke="#B9A8F2" stroke-width="1.2" stroke-opacity=".3"/></svg>`);
    const defs = el("div", "abs", L.IB);
    defs.style.cssText = "width:0;height:0;overflow:hidden;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="puTPghost" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
        <feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="3" intercept="-1.2"/></feComponentTransfer>
        <feMorphology in="a" operator="dilate" radius="2.5" result="d"/>
        <feComposite in="d" in2="a" operator="out" result="edge"/>
        <feFlood flood-color="#D9CEFF" flood-opacity="1"/><feComposite in2="edge" operator="in" result="edgeC"/>
        <feImage href="data:image/svg+xml;utf8,${tile}" x="0" y="0" width="22" height="22" result="t"/><feTile in="t" result="pat"/>
        <feComposite in="pat" in2="a" operator="in" result="inf"/>
        <feFlood flood-color="#6E5BD6" flood-opacity=".17"/><feComposite in2="a" operator="in" result="fill"/>
        <feMerge><feMergeNode in="fill"/><feMergeNode in="inf"/><feMergeNode in="edgeC"/></feMerge>
      </filter>
      <filter id="puTPhot" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values=".4 0 0 0 .58  0 .4 0 0 .54  0 0 .4 0 .62  0 0 0 1 0"/>
      </filter></defs></svg>`;
    const ghost = el("div", "person", L.IB); ghost.style.filter = "url(#puTPghost)";
    const pr = el("div", "person", L.IB);
    const slices = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const d = el("div", "person", L.IB); d.style.filter = "url(#puTPhot)"; return d; });
    // build plate
    const bed = el("div", "abs", L.IB);
    bed.style.cssText = "left:200px;top:1852px;width:680px;height:26px;border-radius:50%;background:radial-gradient(closest-side, rgba(217,206,255,.55), rgba(110,91,214,.18) 60%, transparent);";
    // gantry (in front of him)
    const gan = el("div", "abs", L.IF);
    gan.style.cssText = "left:0;top:0;width:1080px;height:0;";
    const rail = el("div", "abs", gan);
    rail.style.cssText = "height:10px;border-radius:5px;background:linear-gradient(180deg, #FFFFFF 0%, #CFC3F0 35%, #6E5BD6 75%, #3A2D93 100%);box-shadow:0 10px 24px rgba(8,4,28,.5);";
    const endL = el("div", "abs", gan), endR = el("div", "abs", gan);
    [endL, endR].forEach(e => e.style.cssText = "width:30px;height:58px;border-radius:9px;background:linear-gradient(180deg, rgba(48,38,98,.95), rgba(18,13,42,.95));border:1px solid rgba(245,241,250,.25);box-shadow:0 14px 30px rgba(8,4,28,.5), inset 0 1px 0 rgba(255,255,255,.15);");
    const car = el("div", "abs", gan);
    car.innerHTML = `<svg width="78" height="74" viewBox="0 0 78 74" style="overflow:visible;filter:drop-shadow(0 10px 16px rgba(8,4,28,.55))">
      <defs><linearGradient id="puTPc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2E86"/><stop offset="1" stop-color="#140F30"/></linearGradient>
      <linearGradient id="puTPn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C8BE8"/><stop offset=".5" stop-color="#F5F1FA"/><stop offset="1" stop-color="#6E5BD6"/></linearGradient></defs>
      <rect x="2" y="0" width="74" height="44" rx="10" fill="url(#puTPc)" stroke="rgba(245,241,250,.3)"/>
      <rect x="12" y="10" width="22" height="4" rx="2" fill="#B9A8F2" opacity=".8"/><circle cx="62" cy="14" r="4" fill="#F5F1FA" opacity=".55"/>
      <path d="M28 44 L50 44 L44 62 L34 62 Z" fill="url(#puTPn)"/><path d="M36 62 L42 62 L40 70 L38 70 Z" fill="#E9CB8F"/></svg>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;white-space:nowrap;";
    lab.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">LAYER</div>
      <div style="font:700 34px var(--mono);letter-spacing:.06em;color:var(--ivory);margin-top:2px"><span class="ly">000</span><span style="color:var(--faint);font-weight:500;font-size:22px"> / 480</span></div>
      <div style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--lilac);margin-top:6px"><span class="pc">0</span>% · 0.20 MM</div>`;
    const done = el("div", "abs", L.OV);
    done.style.cssText = "left:0;width:1080px;top:1420px;text-align:center;font:500 22px var(--mono);letter-spacing:.24em;color:var(--ivory);white-space:nowrap;";
    done.innerHTML = `PRINT COMPLETE&nbsp;&nbsp;<span style="color:var(--lilac)">· 480 LAYERS · 00:58</span>`;
    return { ghost, pr, slices, bed, gan, rail, endL, endR, car, lab, ly: lab.querySelector(".ly"), pc: lab.querySelector(".pc"), done };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const [bx0, , bx1] = k.body;
    const TOPY = Math.min(k.head[1], k.body[1]) - 24, BOT = 1880;
    // phase A: a scan line sweeps down and leaves the slicer preview; phase B: the head prints him back from the feet up
    const a = oQuint(clamp((lt - 0.02) / 0.2));
    const b = clamp((lt - 0.26) / 0.86);
    const bE = 1 - Math.pow(1 - b, 1.6) * (1 - b * 0.0);   // fast at the feet, careful at the head
    const printing = lt >= 0.24;
    const Y = printing ? lerp(BOT, TOPY, bE) : lerp(TOPY - 40, BOT, a);
    const complete = b >= 1;
    const ex = k.out(0.16, iCubic);
    if (!complete) {
      L.video({ hide: true }); L.plate(true);
      // printed part: below Y while printing, above Y during the scan-down
      vis(s.pr, true); vis(s.ghost, true);
      L.person(s.pr); L.person(s.ghost);
      // above the line: slicer preview; below it: him (scanned down first, then printed back up)
      s.pr.style.clipPath = `inset(${Y.toFixed(1)}px 0 0 0)`;
      s.ghost.style.clipPath = `inset(0 0 ${(1920 - Y).toFixed(1)}px 0)`;
      s.ghost.style.opacity = (printing ? 1 : clamp(a * 3)).toFixed(3);
      // fresh, still-hot layers just under the head, cooling downward (2 px seams read as layer lines)
      s.slices.forEach((d, j) => {
        const on = printing && b > 0.01;
        vis(d, on); if (!on) return;
        L.person(d);
        const y0 = Y + j * 11, y1 = y0 + 9;
        d.style.clipPath = `inset(${y0.toFixed(1)}px 0 ${(1920 - y1).toFixed(1)}px 0)`;
        d.style.opacity = (0.92 * Math.pow(1 - j / 8, 1.6)).toFixed(3);
      });
    } else {
      vis(s.pr, false); vis(s.ghost, false); s.slices.forEach(d => vis(d, false));
    }
    // laser line + nozzle glow on the front canvas
    const g = L.cf;
    const gx0 = bx0 - 70, gx1 = bx1 + 70;
    const la = complete ? 1 - clamp((lt - 1.12) / 0.1) : clamp(lt / 0.04);
    if (la > 0) {
      g.save(); g.globalCompositeOperation = "lighter";
      const lg = g.createLinearGradient(gx0, 0, gx1, 0);
      lg.addColorStop(0, "rgba(185,168,242,0)"); lg.addColorStop(.15, `rgba(217,206,255,${0.85 * la})`); lg.addColorStop(.85, `rgba(217,206,255,${0.85 * la})`); lg.addColorStop(1, "rgba(185,168,242,0)");
      g.fillStyle = lg; g.shadowColor = "rgba(185,168,242,.9)"; g.shadowBlur = 18;
      g.fillRect(gx0, Y - 1.5, gx1 - gx0, 3);
      const hz = g.createLinearGradient(0, Y - 40, 0, Y + 40);
      hz.addColorStop(0, "rgba(110,91,214,0)"); hz.addColorStop(.5, `rgba(185,168,242,${0.22 * la})`); hz.addColorStop(1, "rgba(110,91,214,0)");
      g.shadowBlur = 0; g.fillStyle = hz; g.fillRect(gx0 + 40, Y - 40, gx1 - gx0 - 80, 80);
      g.restore();
    }
    // gantry: drops in at the floor, rides up with the print line, parks and fades
    const gIn = printing ? oExpo(clamp((lt - 0.24) / 0.14)) : 0;
    const gOut = clamp((lt - 1.1) / 0.1);
    const ga = gIn * (1 - gOut) * oCubic(clamp((Y - 430) / 150));   // fades before it reaches the title area
    vis(s.gan, ga > 0.001);
    if (ga > 0.001) {
      const ry = Y - 74 - (1 - gIn) * 40 - gOut * 20;
      s.gan.style.opacity = ga.toFixed(3);
      Object.assign(s.rail.style, { left: gx0.toFixed(1) + "px", top: ry.toFixed(1) + "px", width: (gx1 - gx0).toFixed(1) + "px" });
      s.endL.style.left = (gx0 - 30).toFixed(1) + "px"; s.endR.style.left = gx1.toFixed(1) + "px";
      s.endL.style.top = s.endR.style.top = (ry - 24).toFixed(1) + "px";
      // carriage zig-zags across the layer (triangle wave, eased at the turns)
      const ph = (lt - 0.24) * 3.4, tri = Math.abs(((ph % 2) + 2) % 2 - 1);
      const cxp = lerp(gx0 + 50, gx1 - 50, ioSine(tri));
      s.car.style.transform = `translate(${(cxp - 39).toFixed(1)}px,${(ry - 14).toFixed(1)}px)`;
      // saffron-hot nozzle tip
      const tipX = cxp, tipY = ry - 14 + 70;
      g.save(); g.globalCompositeOperation = "lighter";
      const ng = g.createRadialGradient(tipX, tipY, 0, tipX, tipY, 46);
      ng.addColorStop(0, `rgba(255,246,222,${ga})`); ng.addColorStop(.18, `rgba(255,181,71,${0.85 * ga})`); ng.addColorStop(1, "rgba(255,181,71,0)");
      g.fillStyle = ng; g.fillRect(tipX - 46, tipY - 46, 92, 92);
      g.restore();
    }
    // build plate glow
    const bedA = clamp((lt - 0.2) / 0.1) * (1 - clamp((lt - 1.1) / 0.2));
    s.bed.style.opacity = bedA.toFixed(3);
    // layer readout follows the print line on the left
    const prog = printing ? bE : 0;
    const laA = oQuint(clamp((lt - 0.26) / 0.16)) * clamp((Y - 560) / 90);
    vis(s.lab, laA > 0.001);
    s.lab.style.top = (Y - 52).toFixed(1) + "px";
    fx(s.lab, laA, (1 - laA) * 4);
    txt(s.ly, String(Math.round(480 * prog)).padStart(3, "0"));
    txt(s.pc, String(Math.round(100 * prog)));
    // completion line
    const dn = oQuint(clamp((lt - 1.12) / 0.14)) * (1 - ex);
    vis(s.done, dn > 0.001);
    fx(s.done, dn, (1 - dn) * 5, `translateY(${((1 - dn) * 16).toFixed(1)}px)`);
    void D;
  },
});
