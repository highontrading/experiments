// Hairline Border: a thin graphite hairline draws itself clockwise around the picture like a magazine plate, crop
// marks snap onto the corners, an editorial caption sets in, then the line retracts the way it came.
FX.def("sc_hairline-border", {
  name: "Hairline Border", cat: "frame",
  desc: "A thin graphite hairline draws itself clockwise around the picture like a magazine plate, crop marks snap onto each corner, an italic editorial caption and folio set in, then the line retracts the way it came.",
  use: "Closers, quotes and 'this is the shot' moments: whenever the frame should feel like a printed editorial page.",
  needs: [],
  params: { fig: "Fig. 10", caption: "Seated study in walnut & linen", folio: "PL. 10 / 10" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, -0.3], ["pv-tick", 0.12, -22, 0.4], ["pv-tick2", 0.24, -22, 0.4], ["pv-tick", 0.36, -22, -0.4], ["pv-tick2", 0.46, -22, -0.4], ["pv-typing", 0.5, -24, 0.2], ["pv-chime", 0.86, -21, 0.1], ["pv-reverse", 1.18, -20, 0]],
  setup(L) {
    const P = this.params;
    const X0 = 72, Y0 = 386, X1 = 1008, Y1 = 1572;
    const per = 2 * ((X1 - X0) + (Y1 - Y0));
    const w = el("div", "abs", L.OV); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // classic crop marks: the border lines continued outside each corner, with a gap
    const cm = (x, y, dx, dy) => `<path class="cm" d="M${x + dx * 10} ${y} h${dx * 24} M${x} ${y + dy * 10} v${dy * (dy > 0 ? 18 : 16)}" />`;
    w.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
        <path class="hl" d="M${X0} ${Y0} H${X1} V${Y1} H${X0} Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5" transform="translate(1,1)"/>
        <path class="ln" d="M${X0} ${Y0} H${X1} V${Y1} H${X0} Z" fill="none" stroke="#27323C" stroke-width="2"/>
        <g class="cms" fill="none" stroke="#121820" stroke-width="2" stroke-linecap="square">
          <g class="c0">${cm(X0, Y0, -1, -1)}</g><g class="c1">${cm(X1, Y0, 1, -1)}</g>
          <g class="c2">${cm(X1, Y1, 1, 1)}</g><g class="c3">${cm(X0, Y1, -1, 1)}</g></g>
      </svg>
      <div class="fo" style="position:absolute;right:${1080 - X1 + 22}px;top:${Y0 + 20}px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.72)">${P.folio}</div>
      <div class="cp" style="position:absolute;left:${X0 + 24}px;top:${Y0 + 54}px">
        <div style="display:flex;align-items:center;gap:14px"><span class="ru" style="display:block;width:46px;height:2px;background:var(--copper)"></span>
          <span class="serif cpt" style="font-size:40px;line-height:1.1;color:var(--ink);white-space:pre"></span></div>
      </div>`;
    const cpt = w.querySelector(".cpt");
    const chars = splitChars(cpt, `${P.fig} — ${P.caption}`);
    // italic figure number
    chars.slice(0, P.fig.length).forEach(c => c.style.fontStyle = "italic");
    return { w, per, ln: w.querySelector(".ln"), hl: w.querySelector(".hl"), cs: [0, 1, 2, 3].map(i => w.querySelector(".c" + i)),
      fo: w.querySelector(".fo"), ru: w.querySelector(".ru"), chars, X0, Y0, X1, Y1 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, per = s.per;
    const W0 = s.X1 - s.X0, H0 = s.Y1 - s.Y0;
    // draw clockwise from top-left, retract (reverse) at the end
    const din = ioCubic(clamp(lt / 0.5)), dout = ioCubic(clamp((lt - (d - 0.3)) / 0.28));
    const len = per * din * (1 - dout);
    [s.ln, s.hl].forEach(p => { p.style.strokeDasharray = `${len.toFixed(1)} ${per}`; p.style.strokeDashoffset = "0"; });
    // corners are reached at these fractions of the perimeter
    const corners = [0, W0 / per, (W0 + H0) / per, (2 * W0 + H0) / per];
    s.cs.forEach((g, i) => {
      const reach = corners[i] * per;
      const on = len >= reach - 1 && din > 0.001 ? 1 : 0;
      // pop at the moment the line passes (time when din*per crosses reach)
      const tp = invIo(clamp(reach / per)) * 0.5;
      const sp = on ? spring(lt - tp, 0.5, 26) : 0;
      const sc = clamp(sp, 0, 1.3);
      g.style.transformBox = "fill-box"; g.style.transformOrigin = "center";
      g.style.transform = `scale(${(0.4 + 0.6 * sc).toFixed(3)})`;
      g.style.opacity = (on * clamp(sp * 2) * (1 - dout)).toFixed(3);
    });
    // folio + caption
    const fa = clamp((lt - 0.2) / 0.2) * (1 - clamp((lt - (d - 0.32)) / 0.12));
    fx(s.fo, fa, 0, `translateY(${((1 - oCubic(clamp((lt - 0.2) / 0.3))) * -10).toFixed(1)}px)`);
    s.ru.style.transformOrigin = "0 50%";
    s.ru.style.transform = `scaleX(${(oExpo(clamp((lt - 0.48) / 0.3)) * (1 - iCubic(clamp((lt - (d - 0.34)) / 0.14)))).toFixed(3)})`;
    const n = s.chars.length;
    s.chars.forEach((c, i) => {
      const a = clamp((lt - 0.5 - i * 0.012) / 0.1), b = clamp((lt - (d - 0.34) - (n - i) * 0.003) / 0.1);
      c.style.opacity = (oCubic(a) * (1 - b)).toFixed(3);
      c.style.transform = `translateY(${((1 - oCubic(a)) * 12).toFixed(1)}px)`;
    });
    function invIo(y) { return y < .5 ? Math.cbrt(y / 4) : 1 - Math.cbrt((1 - y) * 2) / 2; }
  },
});
