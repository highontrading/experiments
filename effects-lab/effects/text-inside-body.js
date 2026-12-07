// Text Inside Body: his silhouette becomes a typographic portrait. Lines of serif and condensed type,
// scrolling in alternating directions, fill only the cut-out; the room stays real around him.
FX.def("text-inside-body", {
  name: "Text Inside Body", cat: "person",
  desc: "The speaker's silhouette fills with drifting lines of serif and condensed type, a living typographic portrait cut exactly to his body while the room stays real.",
  use: "Manifesto lines, brand words or a name: any beat where the person should literally be the message.",
  needs: ["cut", "head"],
  params: { words: "CREATE · DIRECT · EDIT · REPEAT", accent: "Vision" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.02, -17], ["pv-whoosh", 0.05, -20, 0.2], ["pv-glass", 0.3, -21], ["pv-reverse", 0.98, -20]],
  setup(L) {
    // masked group: everything inside shows only where the person cut-out is opaque
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;";
    const fill = el("div", "abs", wrap);
    fill.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#121214 0%,#0A0A0B 60%,#060607 100%);";
    const words = ["CREATE", "DIRECT", "EDIT", "REPEAT"];
    const lines = [];
    const specs = [
      // [kind, size, y]
      ["mono", 26, 380], ["serif", 150, 420], ["cond", 132, 560], ["serif-i", 150, 690], ["mono", 26, 860],
      ["cond", 132, 900], ["serif", 150, 1030], ["cond", 132, 1180], ["serif-i", 150, 1310], ["mono", 26, 1480],
      ["cond", 132, 1520], ["serif", 150, 1650], ["cond", 132, 1800],
    ];
    specs.forEach(([kind, size, y], i) => {
      const ln = el("div", "abs", wrap);
      let font, col, html, ls;
      if (kind === "mono") { font = `500 ${size}px var(--mono)`; col = "var(--muted)"; ls = ".32em";
        html = Array(10).fill("VIBE FX · TYPOGRAPHIC PORTRAIT · 1080 × 1920 · ").join(""); }
      else if (kind === "cond") { font = `400 ${size}px Condensed`; col = "var(--ivory)"; ls = ".01em";
        html = Array(8).fill(0).map((_, j) => words[(i + j) % 4]).join("<span style='color:rgba(242,237,227,.22);padding:0 .25em'>/</span>"); }
      else { font = `${kind === "serif-i" ? "italic " : ""}400 ${size}px var(--serif)`; col = "var(--bone)"; ls = "-.02em";
        html = Array(6).fill(0).map((_, j) => (i * 3 + j) % 5 === 2 ? `<span class="acc" style="color:var(--ember);font-style:italic">Vision</span>` : (kind === "serif-i" ? "<i>be the work</i>" : "the work")).join("<span style='opacity:.35;padding:0 .3em'>—</span>"); }
      ln.style.cssText = `left:0;top:${y}px;white-space:nowrap;font:${font};letter-spacing:${ls};color:${col};line-height:1;will-change:transform;`;
      ln.innerHTML = html;
      lines.push({ ln, kind, y, i });
    });
    // only keep one ember accent visible: hide the others
    const accs = [...wrap.querySelectorAll(".acc")];
    accs.forEach((a, j) => { if (j !== 3) { a.style.color = "var(--bone)"; } });
    // soft top light inside the body (gives it volume)
    const sheen = el("div", "abs", wrap);
    sheen.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(60% 40% at 50% 30%,rgba(242,237,227,.10),transparent 70%);";
    // scan line that reveals / hides the type
    const scan = el("div", "abs", L.IF);
    scan.style.cssText = "left:0;width:1080px;height:2px;top:0;background:linear-gradient(90deg,transparent,rgba(242,237,227,.0) 18%,rgba(242,237,227,.9) 50%,rgba(242,237,227,0) 82%,transparent);box-shadow:0 0 24px rgba(242,237,227,.5);";
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1470px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot" style="margin-right:14px;vertical-align:2px"></span>TYPE · MASKED TO SUBJECT`;
    return { wrap, fill, lines, scan, sheen, lab };
  },
  frame(k, L, s) {
    const url = L.cutUrl(k.ft); L.need(url);
    const m = `url("${url}")`;
    if (s.wrap.dataset.m !== m) { s.wrap.style.webkitMaskImage = m; s.wrap.style.maskImage = m; s.wrap.dataset.m = m; }
    // reveal: a horizontal wipe from the head down, exit: wipe back up
    const top = 330, bot = 1940;
    const rin = ioCubic(clamp(k.lt / 0.34));
    const rout = iCubic(clamp((k.lt - (k.d - 0.22)) / 0.22));
    const yIn = lerp(top, bot, rin), yOut = lerp(top, bot, rout);
    // visible band = [yOut, yIn]
    const clip = `inset(${Math.max(0, yOut).toFixed(1)}px 0 ${Math.max(0, 1920 - yIn).toFixed(1)}px 0)`;
    s.wrap.style.clipPath = clip;
    vis(s.wrap, yIn > yOut + 1);
    // lines drift in alternating directions, with a slight ease so it feels alive, not linear
    const drift = k.lt * 1.0 + 0.25 * oCubic(clamp(k.lt / 0.6));
    s.lines.forEach(({ ln, kind, i }) => {
      const dir = i % 2 ? 1 : -1, sp = kind === "mono" ? 120 : kind === "cond" ? 210 : 170;
      const x = -600 + dir * drift * sp - (i * 137) % 400;
      ln.style.transform = `translateX(${x.toFixed(1)}px)`;
    });
    // scan line rides the reveal / hide edge
    const scanY = k.lt < k.d - 0.24 ? yIn : yOut;
    const scanA = k.lt < k.d - 0.24 ? (1 - clamp((rin - 0.85) / 0.15)) * clamp(k.lt / 0.04) : clamp(rout * 8) * (1 - clamp((rout - 0.85) / 0.15));
    s.scan.style.transform = `translateY(${scanY.toFixed(1)}px)`;
    s.scan.style.opacity = scanA.toFixed(3);
    // a subtle push-in for weight
    const cz = Math.min(oCubic(clamp(k.lt / 0.5)), 1 - ioCubic(clamp((k.lt - (k.d - 0.25)) / 0.25)));
    L.cam({ s: 1 + 0.025 * cz });
    const lp = k.env(0.3, 0.2);
    fx(s.lab, lp * 0.95, 0, `translateY(${((1 - lp) * 16).toFixed(1)}px)`);
  },
});
