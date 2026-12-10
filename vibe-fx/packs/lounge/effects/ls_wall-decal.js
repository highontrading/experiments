// Wall Decal: a sheet of milky transfer tape carrying vinyl lettering is laid on the wall above him, a squeegee with an
// amber felt edge presses it down left to right (bubbly letters turn crisp behind it), then the transfer paper peels away
// diagonally from the top-right corner and leaves a crisp matte parchment decal.
FX.def("ls_wall-decal", {
  name: "Wall Decal", cat: "text",
  desc: "Vinyl lettering on milky transfer tape is laid on the wall behind him, a felt-edged squeegee presses it down so the bubbly letters turn crisp, then the transfer paper peels away corner-first to leave a crisp matte decal.",
  use: "Mottos, values and slogans that should feel 'on the wall': brand lines, home or studio content, manifesto moments.",
  needs: ["cut"],
  params: { word: "stay curious" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -19, 0], ["pv-swipe", 0.12, -18, -0.4], ["pv-swipe", 0.3, -21, 0.3], ["paper", 0.56, -18, 0.4], ["pv-reverse", 0.62, -24, 0.3], ["pv-pop2", 0.84, -22, 0], ["pv-whip", 0.98, -23, 0]],
  setup(L) {
    const P = this.params, X = 130, Y = 372, Wd = 820, Ht = 228;
    const txtCss = `position:absolute;left:0;top:0;width:${Wd}px;height:${Ht}px;display:flex;align-items:center;justify-content:center;
      font:italic 400 156px/1 var(--serif);letter-spacing:-.02em;white-space:nowrap;`;
    const w = el("div", "abs", L.IB);
    w.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;`;
    w.innerHTML = `
      <div class="crisp" style="${txtCss}color:#F4EBDA;filter:drop-shadow(0 1px 0 rgba(20,10,3,.35)) drop-shadow(2px 3px 2px rgba(20,10,3,.25))">${P.word}</div>
      <div class="bub" style="${txtCss}color:rgba(244,235,218,.62);filter:blur(1.2px)">${P.word}</div>
      <div class="sheet" style="position:absolute;inset:0">
        <div style="position:absolute;inset:0;border-radius:6px;background:linear-gradient(170deg,rgba(255,252,244,.5),rgba(240,232,214,.4));
          box-shadow:0 0 0 1px rgba(255,255,255,.25),0 8px 22px rgba(20,10,3,.18);
          background-image:repeating-linear-gradient(0deg,rgba(90,70,40,.2) 0 1px,transparent 1px 31px),repeating-linear-gradient(90deg,rgba(90,70,40,.2) 0 1px,transparent 1px 31px)"></div>
        <div style="position:absolute;left:14px;top:10px;font:500 12px var(--mono);letter-spacing:.26em;color:rgba(70,50,25,.5)">TRANSFER TAPE · MED TACK</div>
      </div>
      <div class="curl" style="position:absolute;left:0;top:0;width:0;height:0"></div>
      <div class="sq" style="position:absolute;left:0;top:-30px;width:46px;height:${Ht + 60}px;transform-origin:50% 50%">
        <div style="position:absolute;inset:0;border-radius:14px;background:linear-gradient(90deg,#3A2E22,#5A4834 45%,#2B2219);box-shadow:8px 10px 22px rgba(20,10,3,.45),inset 0 1px 0 rgba(255,255,255,.18)"></div>
        <div style="position:absolute;right:-5px;top:6px;bottom:6px;width:9px;border-radius:5px;background:linear-gradient(90deg,#FFB061,#E07F25)"></div>
        <div style="position:absolute;left:14px;top:50%;transform:translateY(-50%) rotate(-90deg);font:700 11px var(--mono);letter-spacing:.3em;color:rgba(246,238,223,.5);white-space:nowrap">PRESS</div></div>`;
    const q = (c) => w.querySelector(c);
    return { w, Wd, Ht, crisp: q(".crisp"), bub: q(".bub"), sheet: q(".sheet"), curl: q(".curl"), sq: q(".sq") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Wd = s.Wd, Ht = s.Ht;
    L.cut(true);
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    // tape is laid on
    const lay = oCubic(clamp(lt / 0.12));
    s.w.style.opacity = (lay * (1 - ex)).toFixed(3);
    s.w.style.transform = `scale(${(lerp(1.04, 1, lay) + ex * 0.02).toFixed(4)}) translateY(${(-ex * 14).toFixed(1)}px)`;
    // squeegee pass 0.12 .. 0.5
    const sp = ioCubic(clamp((lt - 0.12) / 0.38)), sx = lerp(-60, Wd + 20, sp);
    const sqOn = lt > 0.06 && lt < 0.62;
    s.sq.style.display = sqOn ? "block" : "none";
    if (sqOn) { const a = Math.min(clamp((lt - 0.06) / 0.08), 1 - clamp((lt - 0.52) / 0.1));
      s.sq.style.opacity = a.toFixed(3); s.sq.style.transform = `translateX(${(sx - 23).toFixed(1)}px) rotate(${(8 - sp * 4).toFixed(2)}deg) translateY(${((1 - a) * -30).toFixed(1)}px)`; }
    const pressed = lt < 0.12 ? -100 : sx;
    s.crisp.style.clipPath = `inset(0 ${Math.max(0, Wd - pressed).toFixed(1)}px 0 0)`;
    s.bub.style.clipPath = `inset(0 0 0 ${Math.max(0, pressed).toFixed(1)}px)`;
    // peel: the remaining tape is the region below/left of a diagonal line that travels from the top-right corner
    const pp = ioCubic(clamp((lt - 0.56) / 0.3));
    const D = (Wd + Ht) * pp;  // the line x + (Ht - y) = Wd + Ht - D  ->  points with x - y < Wd - D survive
    const c = Wd - D;
    const poly = [[0, 0], [Math.max(0, Math.min(Wd, c)), 0], [Math.max(0, Math.min(Wd, c + Ht)), Ht], [0, Ht]];
    if (c + Ht <= 0) { s.sheet.style.display = "none"; } else {
      s.sheet.style.display = "block";
      s.sheet.style.clipPath = `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
    }
    // the curled lip riding the peel line
    const lip = pp > 0 && pp < 1;
    s.curl.style.display = lip ? "block" : "none";
    if (lip) {
      const x0 = Math.max(0, c), y0 = x0 - c, x1 = Math.min(Wd, c + Ht), y1 = x1 - c;
      const len = Math.hypot(x1 - x0, y1 - y0);
      s.curl.style.cssText = `position:absolute;left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;width:${len.toFixed(1)}px;height:38px;transform-origin:0 0;
        transform:rotate(45deg) translateY(-38px);border-radius:0 0 20px 20px;
        background:linear-gradient(180deg,rgba(255,252,244,.0),rgba(255,252,244,.55) 55%,rgba(220,205,178,.75));box-shadow:0 10px 18px rgba(20,10,3,.25);`;
    }
  },
});
