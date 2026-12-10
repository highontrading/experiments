// Pop Art Quad: the frame splits on a hairline cross into four tiles, each a duotone screen-print colourway of him.
FX.def("pu_pop-art-quad", {
  name: "Pop Art Quad", cat: "person",
  desc: "A hairline cross splits the frame and it springs into four screen-print tiles of him, saffron, lilac, plum and pearl duotones with Ben-Day dots, that swap colourways once before folding back into the shot.",
  use: "Fashion and personality beats, 'four sides of me' or outfit drops: anywhere a Warhol-style repeat says icon.",
  needs: ["cut"],
  params: { labels: "SAFFRON, LILAC, PLUM, PEARL" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-glass", 0.02, -18], ["pv-whip", 0.07, -16, 0], ["pv-pop2", 0.12, -20, -0.5], ["pv-pop3", 0.16, -20, 0.5],
        ["pv-pop", 0.2, -21, -0.3], ["pv-pop2", 0.24, -21, 0.3], ["pv-click", 0.62, -16], ["pv-whoosh", 0.98, -17]],
  setup(L) {
    // colourways: field (hot-spot, edge, floor), dots, person duotone (dark -> light), label colour
    const WAYS = [
      { name: "SAFFRON", hot: "#FFC976", edge: "#F0A033", floor: "#E2922A", dot: "rgba(150,70,10,.20)", dk: "#170F33", lt: "#FFF4E2", lab: "#170F33" },
      { name: "LILAC", hot: "#CDBFFA", edge: "#A493EA", floor: "#9584DE", dot: "rgba(60,40,140,.18)", dk: "#21185A", lt: "#FBF8FF", lab: "#21185A" },
      { name: "PLUM", hot: "#2C2260", edge: "#18123A", floor: "#120D2C", dot: "rgba(185,168,242,.10)", dk: "#2D2470", lt: "#E9E1FF", lab: "#DCD3F0" },
      { name: "PEARL", hot: "#FBF8FF", edge: "#E3DBF2", floor: "#D8CEEC", dot: "rgba(110,91,214,.16)", dk: "#0F0B24", lt: "#8F7EEA", lab: "#2A2160" },
    ];
    const hex = (h) => [1, 3, 5].map(i => (parseInt(h.substr(i, 2), 16) / 255).toFixed(3));
    const svgNS = "http://www.w3.org/2000/svg";
    const defs = el("div", "abs", L.OV);
    defs.style.cssText = "width:0;height:0;overflow:hidden;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>${WAYS.map((w, i) => {
      const a = hex(w.dk), b = hex(w.lt);
      // luminance -> contrasty 4-stop ramp between the two inks
      const tv = (j) => `${a[j]} ${a[j]} ${(+a[j] * .55 + +b[j] * .45).toFixed(3)} ${b[j]} ${b[j]}`;
      return `<filter id="puPAQ${i}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix type="matrix" values=".30 .55 .15 0 0  .30 .55 .15 0 0  .30 .55 .15 0 0  0 0 0 1 0"/>
        <feComponentTransfer><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/>
        <feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer></filter>`;
    }).join("")}</defs></svg>`;
    void svgNS;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#120D2A;z-index:0;isolation:isolate;overflow:hidden;";
    const tiles = [0, 1, 2, 3].map(i => {
      const t = el("div", "abs", root);
      t.style.cssText = `z-index:${4 - i};overflow:hidden;left:0;top:0;width:1080px;height:1920px;box-shadow:0 20px 50px rgba(8,4,28,.45);`;
      const sc = el("div", "abs", t);
      sc.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
      const lay = (w) => {
        const g = el("div", "abs", sc);
        g.style.cssText = "inset:0;width:1080px;height:1920px;";
        const field = el("div", "abs", g);
        field.style.cssText = `inset:0;background:radial-gradient(60% 34% at 52% 30%, ${w.hot} 0%, ${w.edge} 100%);`;
        const floor = el("div", "abs", g);
        floor.style.cssText = `left:0;top:1500px;width:1080px;height:420px;background:linear-gradient(180deg, ${w.floor}, ${w.edge});`;
        const seam = el("div", "abs", g);
        seam.style.cssText = `left:0;top:1478px;width:1080px;height:44px;background:linear-gradient(180deg, transparent, rgba(8,4,28,.16) 45%, transparent);`;
        const dots = el("div", "abs", g);
        dots.style.cssText = `inset:0;background-image:radial-gradient(circle, ${w.dot} 2.6px, transparent 3.1px);background-size:13px 13px;`;
        const shadow = el("div", "abs", g);
        shadow.style.cssText = "left:330px;top:1810px;width:420px;height:80px;border-radius:50%;background:radial-gradient(closest-side, rgba(8,4,28,.35), transparent);";
        const p = el("div", "person", g);
        p.style.filter = `url(#puPAQ${WAYS.indexOf(w)}) contrast(1.04)`;
        return { g, p };
      };
      // two colourway layers per tile so the mid-hold swap can crossfade
      const A = lay(WAYS[i]), B = lay(WAYS[(i + 1) % 4]);
      // original footage on top (fades out at entry, back in at exit)
      const orig = el("div", "abs", sc);
      orig.style.cssText = "inset:0;width:1080px;height:1920px;";
      const lab = el("div", "abs", t);
      lab.style.cssText = `font:500 20px var(--mono);letter-spacing:.22em;white-space:nowrap;display:flex;flex-direction:column;gap:2px;align-items:${i % 2 ? "flex-end" : "flex-start"};`;
      lab.innerHTML = `<b style="font:400 46px/1 var(--serif);font-style:italic;letter-spacing:-.01em;font-weight:400">Nº 0${i + 1}</b><span class="n"></span>`;
      const pull = el("div", "abs", t);
      pull.style.cssText = "left:0;width:100%;height:3px;margin-top:-1px;background:linear-gradient(90deg, transparent, rgba(245,241,250,.95) 12%, rgba(245,241,250,.95) 88%, transparent);box-shadow:0 0 22px rgba(245,241,250,.55);";
      return { t, sc, A, B, orig, lab, pull, n: lab.querySelector(".n") };
    });
    const cross = el("div", "abs", L.OV);
    cross.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ch = el("div", "abs", cross), cv = el("div", "abs", cross);
    ch.style.cssText = "left:0;top:959px;width:1080px;height:2px;background:var(--ivory);box-shadow:0 0 18px rgba(245,241,250,.6);";
    cv.style.cssText = "left:539px;top:0;width:2px;height:1920px;background:var(--ivory);box-shadow:0 0 18px rgba(245,241,250,.6);";
    return { WAYS, root, tiles, cross, ch, cv };
  },
  frame(k, L, s) {
    const G = 10, TW = (1080 - G) / 2, TH = (1920 - G) / 2;
    const lt = k.lt, D = k.d;
    // cross: draws out from the centre, then hides under the gutters
    const cp = oExpo(clamp(lt / 0.14)), cfade = 1 - clamp((lt - 0.16) / 0.1);
    vis(s.cross, cfade > 0);
    s.ch.style.transform = `scaleX(${cp.toFixed(4)})`; s.cv.style.transform = `scaleY(${cp.toFixed(4)})`;
    s.cross.style.opacity = cfade.toFixed(3);
    // exit: the four tiles fly out to their corners and the clean shot settles underneath
    const ex = iCubic(clamp((lt - (D - 0.22)) / 0.19));
    s.root.style.background = ex > 0 ? "transparent" : "#120D2A";
    if (ex > 0) L.cam({ s: 1 + 0.06 * (1 - oCubic(ex)) });
    s.tiles.forEach((T, i) => {
      const a = clamp(spring(lt - 0.05 - i * 0.03, 0.72, 17), 0, 1.06);
      const col = i % 2, row = i >> 1;
      const qx = col * (TW + G), qy = row * (TH + G);
      const x = lerp(0, qx, a) + (col ? 1 : -1) * ex * 760, y = lerp(0, qy, a) + (row ? 1 : -1) * ex * 1300;
      const w = lerp(1080, TW, a), h = lerp(1920, TH, a);
      T.t.style.left = x.toFixed(2) + "px"; T.t.style.top = y.toFixed(2) + "px";
      T.t.style.width = w.toFixed(2) + "px"; T.t.style.height = h.toFixed(2) + "px";
      T.t.style.borderRadius = (a * 4).toFixed(2) + "px";
      T.t.style.filter = ex > 0.01 ? `blur(${(ex * 10).toFixed(2)}px)` : "none";
      // scene framing: full frame -> 0.6 crop on him (top row framed a little lower to clear the HUD)
      const push = 0.035 * ioSine(clamp((lt - 0.3) / 0.7)) * (i % 3 ? 1 : -1);
      const sc = lerp(1, 0.6 + push, a);
      const cx = lerp(540, k.head[0] + (col ? -10 : 10), a), cy = lerp(960, row ? 1010 : 790, a);
      const tx = w / 2 - cx * sc, ty = h / 2 - cy * sc;
      T.sc.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(5)})`;
      const vTop = -ty / sc, vBot = (h - ty) / sc;
      // entry: the first colourway is pulled up over the original like a screen-print squeegee
      const cIn = ioCubic(clamp((lt - 0.1 - i * 0.03) / 0.16));
      const e1 = lerp(vBot, vTop, cIn);
      L.frameEl(T.orig, k.ft);
      vis(T.orig, cIn < 0.999);
      T.orig.style.clipPath = `inset(0 0 ${(1920 - e1).toFixed(1)}px 0)`;
      // mid-hold: a second pull swaps to the next colourway
      const sw = ioCubic(clamp((lt - 0.56 - i * 0.04) / 0.16));
      const e2 = lerp(vBot, vTop, sw);
      L.person(T.A.p); L.person(T.B.p);
      vis(T.A.g, sw < 0.999); vis(T.B.g, sw > 0.001);
      T.B.g.style.clipPath = `inset(${e2.toFixed(1)}px 0 0 0)`;
      const pe = cIn > 0.001 && cIn < 0.999 ? e1 : (sw > 0.001 && sw < 0.999 ? e2 : null);
      vis(T.pull, pe !== null);
      if (pe !== null) T.pull.style.top = (pe * sc + ty).toFixed(1) + "px";
      // label in the outer corner
      const way = s.WAYS[sw > 0.5 ? (i + 1) % 4 : i];
      txt(T.n, way.name);
      T.lab.style.color = way.lab;
      const la = clamp((lt - 0.24 - i * 0.04) / 0.18);
      T.lab.style.left = (col ? TW - 28 - 250 : 28) + "px";
      T.lab.style.width = "250px";
      T.lab.style.top = (row ? 28 : TH - 28 - 74) + "px";
      const lp = oQuint(la);
      fx(T.lab, la, (1 - lp) * 6, `translateY(${((1 - lp) * (row ? -14 : 14)).toFixed(1)}px)`);
    });
    if (lt > 0.05) L.hud("min");
  },
});
