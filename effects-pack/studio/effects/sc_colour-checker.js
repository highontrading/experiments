// Colour Checker: a graphite 24-patch calibration card tips in beside him; a small crosshair ticks across the set
// (backdrop, ivory tee, walnut chair) and each pick throws a chip of that colour into the card, where a patch flips
// over to the sampled scene colour with its hex beneath. The walnut patch gets the one copper outline.
FX.def("sc_colour-checker", {
  name: "Colour Checker", cat: "decor",
  desc: "A graphite 24-patch colour-checker card tips in beside him; a crosshair ticks across the set and throws chips of the backdrop, his ivory tee and the walnut chair into the card, where three patches flip over to the sampled colours with their hex codes.",
  use: "Colour-grading, palette and styling content, or any moment that breaks down the look and tones of a shot.",
  needs: [],
  params: { samples: [["Backdrop", "#B4C4C8", [884, 520]], ["Ivory tee", "#F1EFEA", [652, 884]], ["Walnut", "#6B4530", [642, 1226]]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-glass", 0.06, -23, -0.4], ["pv-click", 0.3, -18, 0.4], ["pv-pop3", 0.42, -21, -0.3], ["pv-click", 0.5, -18, 0.2], ["pv-pop3", 0.62, -21, -0.3], ["pv-click", 0.7, -17, 0.3], ["pv-pop2", 0.82, -19, -0.3], ["pv-whip", 1.02, -20, -0.3]],
  setup(L) {
    const P = this.params, PS = 54, G = 9, X0 = 24, Y0 = 70;
    const base = [["#6E5649", "#B89383", "#6A7E98", "#5E6B4E", "#857F9E", "#6FA79A"], ["#B9824F", "#5B6593", "#A9605E", "#5A4B66", "#97A15A", "#C9A253"],
      ["#44528A", "#5F8A58", "#9C4A47", "#CDB654", "#A65A87", "#4A84A0"], ["#F3F3F0", "#C8C9C7", "#A0A1A0", "#7A7B7B", "#545555", "#2F3031"]];
    const mute = (h, a) => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), g = [138, 143, 146];
      return "#" + c.map((v, i) => Math.round(v + (g[i] - v) * a).toString(16).padStart(2, "0")).join(""); };
    const slots = [[2, 3], [2, 4], [2, 5]];
    const w = el("div", "abs", L.OV);
    w.style.cssText = `left:66px;top:428px;width:${X0 * 2 + PS * 6 + G * 5}px;height:444px;transform-origin:50% 100%;`;
    let cells = "";
    base.forEach((row, r) => row.forEach((c, i) => {
      const si = slots.findIndex(([a, b]) => a === r && b === i);
      const x = X0 + i * (PS + G), y = Y0 + r * (PS + G);
      cells += si < 0 ? `<div style="position:absolute;left:${x}px;top:${y}px;width:${PS}px;height:${PS}px;border-radius:9px;background:${r === 3 ? c : mute(c, 0.3)};box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -2px 4px rgba(0,0,0,.18)"></div>`
        : `<div class="sl" style="position:absolute;left:${x}px;top:${y}px;width:${PS}px;height:${PS}px;perspective:400px">
            <div class="fa" style="position:absolute;inset:0;border-radius:9px;background:${mute(c, 0.3)};backface-visibility:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -2px 4px rgba(0,0,0,.18)"></div>
            <div class="fb" style="position:absolute;inset:0;border-radius:9px;background:${P.samples[si][1]};backface-visibility:hidden;transform:rotateY(180deg);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -2px 4px rgba(0,0,0,.14)${si === 2 ? ",0 0 0 3px #1B232C,0 0 0 5px var(--copper)" : ""}"></div></div>`;
    }));
    w.innerHTML = `<div style="position:absolute;inset:0;border-radius:24px;background:linear-gradient(180deg,#26313B,#161C23);border:1px solid rgba(245,247,246,.12);
        box-shadow:0 34px 80px rgba(38,56,70,.34),0 8px 22px rgba(38,56,70,.24),inset 0 1px 0 rgba(255,255,255,.1)"></div>
      <div style="position:absolute;left:${X0}px;right:${X0}px;top:24px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:500 20px var(--mono);letter-spacing:.18em;color:rgba(245,247,246,.82)">COLOUR CHECKER</div>
        <div style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(245,247,246,.5)">24 · D65</div></div>
      ${cells}
      <div style="position:absolute;left:${X0}px;right:${X0}px;top:${Y0 + 4 * (PS + G) + 8}px;height:1px;background:rgba(245,247,246,.14)"></div>
      <div style="position:absolute;left:${X0}px;right:${X0}px;top:${Y0 + 4 * (PS + G) + 22}px;display:flex;justify-content:space-between">
        ${P.samples.map((sm, i) => `<div class="hx" style="width:116px">
          <div style="font:600 20px var(--sans);color:var(--ivory);white-space:nowrap">${sm[0]}</div>
          <div style="font:500 20px var(--mono);letter-spacing:.06em;color:${i === 2 ? "#E0A57C" : "rgba(245,247,246,.72)"};margin-top:4px">${sm[1]}</div></div>`).join("")}</div>`;
    // crosshair (no magnifier): ink ring with a white keyline so it reads on light and dark
    const ch = el("div", "abs", L.OV);
    ch.style.cssText = "left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;";
    ch.innerHTML = `<svg width="60" height="60" viewBox="-30 -30 60 60" style="overflow:visible">
      <g stroke="#F5F7F6" stroke-width="5" fill="none" stroke-linecap="round"><circle r="15"/><path d="M0 -27 V-19 M0 19 V27 M-27 0 H-19 M19 0 H27"/></g>
      <g stroke="#121820" stroke-width="2.2" fill="none" stroke-linecap="round"><circle r="15"/><path d="M0 -27 V-19 M0 19 V27 M-27 0 H-19 M19 0 H27"/></g>
      <circle r="2.6" fill="#121820"/></svg>`;
    const chips = P.samples.map((sm) => { const c = el("div", "abs", L.OV);
      c.style.cssText = `left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:7px;background:${sm[1]};box-shadow:0 0 0 2px #F5F7F6,0 8px 16px rgba(38,56,70,.3)`; return c; });
    const sl = [...w.querySelectorAll(".sl")];
    const slotXY = slots.map(([r, i]) => [66 + X0 + i * (PS + G) + PS / 2, 428 + Y0 + r * (PS + G) + PS / 2]);
    return { w, ch, chips, slotXY, fa: sl.map(e => e.querySelector(".fa")), fb: sl.map(e => e.querySelector(".fb")), hx: [...w.querySelectorAll(".hx")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    // card tips up from its bottom edge, exits dropping with blur
    const cin = spring(lt, 0.66, 14), cout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - cout), cout * 8, `perspective(1200px) translateY(${((1 - cin) * 50 + cout * 40).toFixed(1)}px) rotateX(${((1 - cin) * 40).toFixed(2)}deg)`);
    // crosshair path between picks
    const pts = P.samples.map(sm => sm[2]), picks = [0.3, 0.5, 0.7];
    const seg = (a, b, t0, t1) => { const p = ioCubic(clamp((lt - t0) / (t1 - t0))); return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]; };
    const [x, y] = lt < 0.4 ? seg([960, 430], pts[0], 0.1, 0.28) : lt < 0.6 ? seg(pts[0], pts[1], 0.36, 0.48) : seg(pts[1], pts[2], 0.56, 0.68);
    const cin2 = oBack(clamp((lt - 0.1) / 0.16), 2), cout2 = iCubic(clamp((lt - 0.84) / 0.12));
    const press = picks.reduce((m, t) => Math.max(m, Math.sin(Math.PI * clamp((lt - t) / 0.1))), 0);
    s.ch.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(Math.max(0, cin2) * (1 - cout2) * (1 - 0.22 * press)).toFixed(3)}) rotate(${(press * 45).toFixed(1)}deg)`;
    s.ch.style.opacity = clamp(cin2 * 2 * (1 - cout2)).toFixed(3);
    // chips fly on an arc from the pick to their patch; the patch flips when the chip lands
    picks.forEach((t, i) => {
      const f = clamp((lt - t - 0.02) / 0.13), fe = ioCubic(f);
      const [ax, ay] = pts[i], [bx, by] = s.slotXY[i];
      const cx = lerp(ax, bx, fe), cy = lerp(ay, by, fe) - Math.sin(Math.PI * fe) * 90;
      const on = f > 0 && f < 1;
      vis(s.chips[i], on);
      if (on) s.chips[i].style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${(1 - 0.3 * fe).toFixed(3)}) rotate(${(fe * 180).toFixed(1)}deg)`;
      const fl = clamp((lt - t - 0.13) / 0.2), ang = 180 * oBack(fl, 1.4);
      s.fa[i].style.transform = `rotateY(${ang.toFixed(2)}deg)`;
      s.fb[i].style.transform = `rotateY(${(180 + ang).toFixed(2)}deg)`;
      const h = oCubic(clamp((lt - t - 0.2) / 0.2));
      s.hx[i].style.opacity = (0.25 + 0.75 * h).toFixed(3);
      s.hx[i].style.transform = `translateY(${((1 - h) * 8).toFixed(1)}px)`;
    });
  },
});
