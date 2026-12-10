// Floor Plan: a smoked-glass drafting card tilts up and a top-down architectural plan of this lounge draws itself in
// thin parchment lines (walls, sideboard, lamps, sofa, rug, camera cone), then an amber "you are here" pin drops on the sofa.
FX.def("ls_floor-plan", {
  name: "Floor Plan", cat: "data",
  desc: "An architectural floor plan of the lounge draws itself line by line on a smoked-glass card: hatched walls, the sideboard with both lamps, the sofa and rug, the camera's view cone and dimensions, then an amber 'you are here' pin drops onto his seat.",
  use: "Explaining where things are, setting the scene, 'let me map it out' moments, or any structure or layout breakdown.",
  needs: [],
  params: { title: "The Lounge", sub: "Ground floor\nScale 1:50", here: "You are here" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-typing", 0.08, -24, -0.2], ["pv-tick", 0.3, -22, 0.2], ["pv-tick2", 0.46, -22, -0.1], ["pv-pop", 0.66, -17, -0.1], ["pv-chime", 0.72, -22, 0], ["pv-whoosh", 0.98, -20, 0]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:96px;top:1036px;width:848px;height:468px;perspective:1600px;";
    const card = el("div", "abs glass", wrap);
    card.style.cssText = "left:0;top:0;width:848px;height:468px;transform-origin:50% 100%;overflow:hidden;background:linear-gradient(160deg,rgba(43,34,25,.78),rgba(22,16,11,.86));";
    const C = "rgba(246,238,223,.82)", Cf = "rgba(246,238,223,.38)";
    // groups: [delay, duration, svg]
    const ln = (d, w = 1.6, col = C, extra = "") => `<path pathLength="1" d="${d}" stroke="${col}" stroke-width="${w}" fill="none" ${extra}/>`;
    const rect = (x0, y0, x1, y1) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
    const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
    const G = [
      [0.04, 0.32, // walls (double line) with the doorway gap on the right wall
        ln(`M600 96V50H40V420H600V214`, 2.2) + ln(`M588 96V62H52V408H588V214`, 1.2) +
        ln(`M600 96H588 M600 214H588`, 1.2) + ln(`M588 96A118 118 0 0 0 470 214`, 1, Cf, 'data-dash="1"') + ln(`M588 96V214`, 1, Cf)],
      [0.2, 0.28, // sideboard + objects on it
        ln(rect(92, 64, 524, 104), 1.4) + ln(`M200 64V104 M310 64V104 M418 64V104`, 1, Cf) +
        ln(rect(104, 70, 176, 98), 1, Cf) + ln(circ(140, 84, 17), 1.4) + ln(circ(140, 84, 5), 1) +
        ln(rect(304, 70, 384, 100), 1, Cf) + ln(circ(344, 85, 11), 1, Cf) +
        ln(circ(404, 84, 12), 1, Cf) + ln(`M404 84l-14 -12 M404 84l15 -10 M404 84l4 16`, 1, Cf) +
        ln(circ(476, 84, 19), 1.4) + ln(circ(476, 84, 7), 1)],
      [0.3, 0.3, // rug + sofa
        ln(`M118 176H574V396H118Z`, 1, Cf, 'data-dash="1"') +
        ln(rect(132, 196, 560, 304), 1.6) + ln(`M168 228H524`, 1.2) + ln(`M168 196V304 M524 196V304`, 1.2) +
        ln(`M286 228V304 M405 228V304`, 1, Cf) + ln(rect(176, 204, 214, 226), 1, Cf) + ln(rect(478, 204, 516, 226), 1, Cf)],
      [0.36, 0.3, // doorway plants + camera cone
        ln(circ(560, 138, 14), 1, Cf) + ln(circ(572, 174, 10), 1, Cf) + ln(circ(548, 168, 8), 1, Cf) +
        ln(`M330 404L118 108 M330 404L542 108`, 1, "rgba(246,238,223,.3)", 'data-dash="1"') +
        ln(rect(316, 398, 344, 416), 1.4) + ln(`M344 402l10 -5v20l-10 -5`, 1.2)],
      [0.44, 0.26, // dimension lines
        ln(`M40 30H600 M40 24V36 M600 24V36`, 1, Cf) + ln(`M20 50V420 M14 50H26 M14 420H26`, 1, Cf)],
      [0.56, 0.22, // scale bar + north arrow (title block)
        ln(`M650 360H810 M650 354V366 M690 356V364 M730 354V366 M770 356V364 M810 354V366`, 1.2, Cf) +
        ln(`M780 150V96 M780 96l-10 22h20z`, 1.4) + ln(circ(780, 126, 26), 1, Cf)],
    ];
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "848"); svg.setAttribute("height", "468"); svg.setAttribute("viewBox", "0 0 848 468");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<defs><pattern id="lsFpH" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="rgba(246,238,223,.32)" stroke-width="1.2"/></pattern>
      <pattern id="lsFpG" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="rgba(246,238,223,.05)" stroke-width="1"/></pattern></defs>
      <rect class="grid" x="0" y="0" width="848" height="468" fill="url(#lsFpG)"/>
      <path class="hatch" d="M40 50H600V96H588V62H52V408H588V214H600V420H40Z" fill="url(#lsFpH)" fill-rule="evenodd"/>
      <rect class="sofaf" x="132" y="196" width="428" height="108" fill="rgba(180,194,156,.16)"/>
      ${G.map((g, i) => `<g class="g${i}">${g[2]}</g>`).join("")}
      <g class="pin" font-family="Mono">
        <circle class="r1" cx="300" cy="262" r="10" fill="none" stroke="#FF9A3C" stroke-width="2"/>
        <circle class="r2" cx="300" cy="262" r="10" fill="none" stroke="#FF9A3C" stroke-width="1.5"/>
        <circle cx="300" cy="262" r="9" fill="#FF9A3C"/><circle cx="300" cy="262" r="3.4" fill="#120D09"/>
      </g>`;
    card.appendChild(svg);
    const lab = (x, y, t, st = "") => { const e = el("div", "abs", card); e.style.cssText = `left:${x}px;top:${y}px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.62);white-space:nowrap;${st}`; e.textContent = t; return e; };
    const labs = [lab(268, 12, "4.80 M", "background:rgba(30,22,15,.9);padding:0 10px;"), lab(-6, 222, "3.60 M", "transform:rotate(-90deg);transform-origin:50% 50%;"),
      lab(250, 130, "SIDEBOARD", "font-size:18px;letter-spacing:.24em;"), lab(304, 312, "SOFA", "font-size:18px;letter-spacing:.24em;")];
    const title = el("div", "abs", card);
    title.style.cssText = "left:648px;top:186px;width:180px;";
    title.innerHTML = `<div style="font:400 50px/1 var(--serif);color:#F6EEDF;letter-spacing:-.01em">${P.title.split(" ").slice(0, -1).join(" ")} <i>${P.title.split(" ").slice(-1)[0]}</i></div>
      <div style="font:500 17px/1.5 var(--mono);letter-spacing:.14em;color:rgba(246,238,223,.6);margin-top:12px;text-transform:uppercase;white-space:pre-line">${P.sub}</div>`;
    const nlab = lab(772, 160, "N", "font-size:18px;");
    const scl = lab(650, 378, "0 · 1 · 2 M", "font-size:16px;letter-spacing:.3em;color:rgba(246,238,223,.5)");
    const here = el("div", "abs", card);
    here.style.cssText = "left:226px;top:236px;transform-origin:100% 50%;";
    here.innerHTML = `<div style="display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:rgba(18,13,9,.82);border:1px solid rgba(255,154,60,.55);font:700 17px var(--mono);letter-spacing:.2em;color:#FF9A3C;white-space:nowrap;text-transform:uppercase">${P.here}</div>`;
    here.style.left = "322px"; here.style.top = "243px"; here.style.transformOrigin = "0 50%";
    const q = (c) => svg.querySelector(c);
    const groups = G.map((g, i) => ({ d0: g[0], dur: g[1], paths: [...q(`.g${i}`).querySelectorAll("path")] }));
    return { wrap, card, groups, hatch: q(".hatch"), sofaf: q(".sofaf"), grid: q(".grid"), pin: q(".pin"), r1: q(".r1"), r2: q(".r2"), labs, title, nlab, scl, here };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const cin = spring(lt, 0.8, 13), cout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.card.style.transform = `translateY(${((1 - cin) * 80 + cout * 60).toFixed(1)}px) rotateX(${((1 - cin) * 38 + cout * -20).toFixed(2)}deg)`;
    s.card.style.opacity = (clamp(lt / 0.1) * (1 - cout)).toFixed(3);
    s.card.style.filter = cout > 0.02 ? `blur(${(cout * 8).toFixed(2)}px)` : "none";
    // draw-on: dash offset per group, each path slightly staggered
    s.groups.forEach(g => g.paths.forEach((p, j) => {
      const a = ioCubic(clamp((lt - g.d0 - j * 0.012) / g.dur));
      if (p.dataset.dash) { p.style.strokeDasharray = "0.012 0.01"; p.style.strokeDashoffset = (0.044 * (1 - a)).toFixed(4); p.style.opacity = a.toFixed(3); }
      else { p.style.strokeDasharray = "1 1"; p.style.strokeDashoffset = (1 - a).toFixed(4); }
    }));
    s.grid.style.opacity = clamp(lt / 0.3).toFixed(3);
    s.hatch.style.opacity = oCubic(clamp((lt - 0.3) / 0.25)).toFixed(3);
    s.sofaf.style.opacity = oCubic(clamp((lt - 0.5) / 0.2)).toFixed(3);
    const la = (t0) => oCubic(clamp((lt - t0) / 0.18));
    s.labs.forEach((e, i) => { const a = la(0.48 + i * 0.05); e.style.opacity = (a * 0.95).toFixed(3); e.style.translate = `0 ${((1 - a) * 8).toFixed(1)}px`; });
    const ta = la(0.5); s.title.style.opacity = ta.toFixed(3); s.title.style.transform = `translateY(${((1 - ta) * 14).toFixed(1)}px)`;
    s.nlab.style.opacity = (la(0.66) * 0.9).toFixed(3); s.scl.style.opacity = la(0.7).toFixed(3);
    // pin drops onto his seat, rings pulse out, label slides from the pin
    const pt = lt - 0.64;
    const drop = pt < 0 ? 0 : spring(pt, 0.45, 20);
    s.pin.style.opacity = pt < 0 ? "0" : clamp(pt / 0.05).toFixed(3);
    s.pin.style.transform = `translate(0px,${((1 - drop) * -40).toFixed(1)}px)`;
    [s.r1, s.r2].forEach((r, i) => { const rp = clamp((pt - 0.04 - i * 0.14) / 0.4);
      r.setAttribute("r", (10 + 26 * oCubic(rp)).toFixed(2)); r.setAttribute("opacity", (rp > 0 ? (1 - rp) * 0.9 : 0).toFixed(3)); });
    const hp = oExpo(clamp((pt - 0.06) / 0.25));
    s.here.style.opacity = hp.toFixed(3); s.here.style.transform = `translate(${((1 - hp) * -16).toFixed(1)}px,0) scale(${(0.9 + 0.1 * hp).toFixed(3)})`;
  },
});
