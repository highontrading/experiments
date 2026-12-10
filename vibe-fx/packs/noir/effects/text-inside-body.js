// Text Inside Body: his silhouette becomes a typographic portrait. Dense lines of condensed and serif type,
// drifting in alternating directions, fill only the cut-out; the letters are windows onto his own image.
FX.def("text-inside-body", {
  name: "Text Inside Body", cat: "person",
  desc: "The speaker turns into a typographic portrait: drifting lines of condensed and serif type fill only their silhouette, each letter a window onto their own image, while the room stays real.",
  use: "Manifesto lines, brand words or a name: any beat where the person should literally become the message.",
  needs: ["cut", "head"],
  // words: the condensed caps lines (space-separated); italicLines / serifLines: phrases for the serif lines (joined with " · ");
  // accent: the one ember word that crosses his chest
  params: { words: "CREATE DIRECT EDIT REPEAT", accent: "vision", italicLines: ["be the work", "make it yours", "frame by frame"], serifLines: ["the work", "the edit", "the cut"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.02, -17], ["pv-whoosh", 0.04, -21, 0.2], ["pv-glass", 0.34, -22], ["pv-reverse", 0.96, -20]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const words = String(P.words).trim().split(/\s+/).map(esc);
    const phI = P.italicLines.map(esc), phS = P.serifLines.map(esc);
    // repeat enough copies that every line still spans the drifting width with shorter copy (14 / 9 for the defaults)
    const avg = (a, sep) => a.reduce((t, w) => t + w.length + sep, 0) / a.length;
    const nCond = Math.max(14, Math.ceil(91 / avg(words, 1) - 1e-6)), nI = Math.max(9, Math.ceil(141 / avg(phI, 3) - 1e-6)), nS = Math.max(9, Math.ceil(96 / avg(phS, 3) - 1e-6));
    const specs = [];   // [kind, size, y]
    let y = 300;
    for (let i = 0; y < 1940; i++) {
      const kind = i % 4 === 1 ? "serif-i" : i % 4 === 3 ? "serif" : "cond";
      const small = y < 600;   // finer type over the head so the face still reads through the letters
      const size = kind === "cond" ? (small ? 50 : 84) : (small ? 54 : 92);
      specs.push([kind, size, y]); y += Math.round(size * (kind === "cond" ? 0.98 : 0.94));
    }
    const ACC = specs.findIndex(([kd, sz, yy]) => kd === "serif-i" && yy > 780);
    const lineHTML = (kind, i, layer) => {
      if (kind === "cond") return Array(nCond).fill(0).map((_, j) => words[(i + j) % words.length]).join(" ");
      const ph = kind === "serif-i" ? phI : phS;
      return Array(kind === "serif-i" ? nI : nS).fill(0).map((_, j) => {
        if (i === ACC && j === 3) return `<span class="acc" style="${layer ? "color:var(--ember)" : ""}">${esc(P.accent)}</span>`;
        return ph[(i + j) % ph.length];
      }).join(" · ");
    };
    const mkLayer = (parent, layer) => specs.map(([kind, size, yy], i) => {
      const ln = el("div", "abs", parent);
      const font = kind === "cond" ? `400 ${size}px Condensed` : `${kind === "serif-i" ? "italic " : ""}400 ${size}px var(--serif)`;
      ln.style.cssText = `left:0;top:${yy}px;white-space:nowrap;font:${font};letter-spacing:${kind === "cond" ? ".005em" : "-.015em"};line-height:1;` +
        `color:${layer ? "rgba(242,237,227,.15)" : "#F2EDE3"};`;
      ln.innerHTML = lineHTML(kind, i, layer);
      return { ln, kind, i, acc: ln.querySelector(".acc") };
    });
    // masked group: everything inside shows only where the person cut-out is opaque
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:100% 100%;-webkit-mask-repeat:no-repeat;isolation:isolate;";
    const fill = el("div", "abs", wrap);
    fill.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#09090A;";
    const A = mkLayer(wrap, 0);
    const img = el("div", "abs", wrap);
    img.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:multiply;filter:brightness(1.55) contrast(1.08) saturate(.85);";
    const B = mkLayer(wrap, 1);
    // scan line that reveals / hides the type
    const scan = el("div", "abs", L.IF);
    scan.style.cssText = "left:0;width:1080px;height:2px;top:0;background:linear-gradient(90deg,transparent 15%,rgba(242,237,227,.85) 50%,transparent 85%);box-shadow:0 0 22px rgba(242,237,227,.45);";
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1470px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot" style="margin-right:14px;vertical-align:2px"></span>TYPE MASK`;
    return { wrap, img, lines: A.concat(B), scan, lab };
  },
  frame(k, L, s) {
    const url = L.cutUrl(k.ft); L.need(url);
    const m = `url("${url}")`;
    if (s.wrap.dataset.m !== m) { s.wrap.style.webkitMaskImage = m; s.wrap.dataset.m = m; }
    L.frameEl(s.img);
    const dim = k.env(0.3, 0.2);
    L.video({ filter: `brightness(${(1 - 0.22 * dim).toFixed(3)})` });
    // reveal: a wipe from the crown down; exit: wipe back up from the crown
    const top = 330, bot = 1930;
    const rin = oQuart(clamp(k.lt / 0.3));
    const rout = ioCubic(clamp((k.lt - (k.d - 0.2)) / 0.2));
    const yIn = lerp(top, bot, rin), yOut = lerp(top, bot, rout);
    s.wrap.style.clipPath = `inset(${Math.max(0, yOut).toFixed(1)}px 0 ${Math.max(0, 1920 - yIn).toFixed(1)}px 0)`;
    vis(s.wrap, yIn > yOut + 1);
    // lines drift in alternating directions (eased start so it feels alive)
    const drift = k.lt + 0.35 * oCubic(clamp(k.lt / 0.5));
    s.lines.forEach(({ ln, kind, i, acc }) => {
      const dir = i % 2 ? 1 : -1, sp = kind === "cond" ? 150 : 110;
      let x = -700 + dir * drift * sp - (i * 173) % 360;
      if (acc) x = 545 - acc.offsetLeft - acc.offsetWidth / 2 + dir * (drift - 0.7) * sp;   // accent word crosses the chest

      ln.style.transform = `translateX(${x.toFixed(1)}px)`;
    });
    // scan line rides the moving edge
    const exiting = k.lt > k.d - 0.2;
    const scanY = exiting ? yOut : yIn;
    const scanA = exiting ? clamp(rout * 10) * (1 - clamp((rout - 0.8) / 0.2)) : clamp(k.lt / 0.03) * (1 - clamp((rin - 0.8) / 0.2));
    s.scan.style.transform = `translateY(${scanY.toFixed(1)}px)`;
    s.scan.style.opacity = scanA.toFixed(3);
    // a gentle push-in for weight, back to rest by t1
    const cz = Math.min(oCubic(clamp(k.lt / 0.5)), 1 - ioCubic(clamp((k.lt - (k.d - 0.24)) / 0.24)));
    L.cam({ s: 1 + 0.03 * cz });
    const lp = k.env(0.3, 0.2);
    fx(s.lab, lp * 0.95, 0, `translateY(${((1 - lp) * 16).toFixed(1)}px)`);
  },
});
