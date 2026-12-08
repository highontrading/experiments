// Duotone Print: a print roller passes down the frame and turns him into a two-ink violet and saffron riso poster, the plates slide into register, then a second pass returns the footage.
FX.def("pu_duotone", {
  name: "Duotone Print", cat: "person",
  desc: "A print roller sweeps down the frame and re-inks the shot as a two-colour riso poster, deep violet shadows and saffron highlights on pearl paper; the two plates slide into register under crop marks, then a second pass prints the footage back.",
  use: "Poster, merch and editorial moments, or any beat that should freeze into a graphic, printed look.",
  needs: [],
  params: { label: "2-COLOUR RISO  ·  VIOLET 0731 / SAFFRON 0812", proof: "PROOF 01 / 50" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, 0.0], ["paper", 0.04, -18], ["pv-thump", 0.34, -16], ["pv-tick", 0.56, -22, -0.3], ["pv-tick2", 0.7, -22, 0.3], ["pv-click", 0.86, -19], ["pv-swipe", 1.22, -17], ["paper", 1.24, -20]],
  setup(L) {
    const P = this.params;
    const hex = (h) => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
    const ramp = ["#120A34", "#2A1C70", "#5340B0", "#FFB547", "#FFE7C2", "#FFF6EA"].map(hex);
    const tv = (c) => ramp.map(v => v[c].toFixed(3)).join(" ");
    const sv = el("div", "abs", L.IF);
    sv.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="puDuo" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values=".30 .58 .12 0 0  .30 .58 .12 0 0  .30 .58 .12 0 0  0 0 0 1 0"/>
        <feComponentTransfer><feFuncR type="linear" slope="1.45" intercept="-.16"/><feFuncG type="linear" slope="1.45" intercept="-.16"/><feFuncB type="linear" slope="1.45" intercept="-.16"/></feComponentTransfer>
        <feComponentTransfer><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/><feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer>
      </filter>
      <filter id="puDuoSaf" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values=".30 .58 .12 0 0  .30 .58 .12 0 0  .30 .58 .12 0 0  0 0 0 1 0"/>
        <feComponentTransfer><feFuncR type="table" tableValues="0 0 1 1"/><feFuncG type="table" tableValues="0 0 .71 .9"/><feFuncB type="table" tableValues="0 0 .28 .8"/><feFuncA type="discrete" tableValues="1"/></feComponentTransfer>
      </filter></defs></svg>`;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const base = el("div", "abs", wrap); base.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#puDuo);";
    const ghost = el("div", "abs", wrap); ghost.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#puDuoSaf);mix-blend-mode:screen;opacity:.55;";
    // riso texture: paper speckle + ink drop-outs (deterministic)
    const tc = document.createElement("canvas"); tc.width = 540; tc.height = 960; const tg = tc.getContext("2d"), r = rng(5150);
    for (let i = 0; i < 9000; i++) { const x = r() * 540, y = r() * 960, a = r();
      tg.fillStyle = a < 0.6 ? `rgba(255,246,234,${(0.05 + r() * 0.12).toFixed(3)})` : `rgba(26,16,70,${(0.05 + r() * 0.14).toFixed(3)})`;
      tg.fillRect(x, y, 0.6 + r() * 1.2, 0.6 + r() * 1.2); }
    const tex = el("div", "abs", wrap);
    tex.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url(${tc.toDataURL()}) 0 0/1080px 1920px;opacity:.9;`;
    // roller bar at the wipe edge
    const roll = el("div", "abs", L.OV);
    roll.style.cssText = "left:-20px;width:1120px;height:44px;margin-top:-22px;border-radius:22px;background:linear-gradient(180deg,rgba(245,241,250,0) 0%,rgba(245,241,250,.55) 42%,rgba(255,255,255,.9) 50%,rgba(185,168,242,.45) 60%,rgba(13,10,28,0) 100%);box-shadow:0 18px 40px rgba(8,4,28,.45);";
    // print chrome: registration marks + crop marks + labels
    const ch = el("div", "abs", L.OV); ch.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const reg = (x, y) => `<g transform="translate(${x} ${y})"><circle r="16" fill="none" stroke="#F5F1FA" stroke-width="1.6"/><path d="M-26 0 H26 M0 -26 V26" stroke="#F5F1FA" stroke-width="1.6"/><circle r="6" fill="#F5F1FA"/></g>`;
    const crop = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 18} V${y + sy * 62} M${x + sx * 18} ${y} H${x + sx * 62}" stroke="#F5F1FA" stroke-width="1.6"/>`;
    ch.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">
      ${crop(48, 380, 1, 1)}${crop(1032, 380, -1, 1)}${crop(48, 1560, 1, -1)}${crop(1032, 1560, -1, -1)}
      ${reg(100, 980)}${reg(980, 980)}</svg>
      <div class="lb" style="position:absolute;left:72px;top:1500px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap">${P.label}</div>
      <div class="pf" style="position:absolute;right:120px;top:404px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory)"><span style="width:14px;height:14px;background:#FFB547;display:inline-block"></span><span style="width:14px;height:14px;background:#3B2A93;display:inline-block;border:1px solid rgba(245,241,250,.5)"></span>${P.proof}</div>`;
    return { wrap, base, ghost, roll, ch, lb: ch.querySelector(".lb"), pf: ch.querySelector(".pf") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.frameEl(s.base); L.frameEl(s.ghost);
    // first pass prints the poster top->bottom, second pass (exit) prints the footage back
    const a = ioCubic(clamp((lt - 0.0) / 0.4)), b = ioCubic(clamp((lt - (d - 0.36)) / 0.36));
    const top = b * 100, bot = (1 - a) * 100;
    s.wrap.style.clipPath = `inset(${top.toFixed(2)}% 0 ${bot.toFixed(2)}% 0)`;
    s.wrap.style.display = a > 0 && b < 1 ? "block" : "none";
    const rollY = (a < 1 ? a : b) * 1920, rollOn = (a > 0 && a < 1) || (b > 0 && b < 1);
    s.roll.style.display = rollOn ? "block" : "none";
    s.roll.style.top = rollY.toFixed(1) + "px";
    s.roll.style.opacity = Math.sqrt(Math.sin(Math.PI * (a < 1 ? a : b))).toFixed(3);
    // plates slide into register: the saffron plate starts offset and settles
    const regP = spring(lt - 0.36, 0.55, 9);
    const off = (1 - clamp(regP, 0, 1.3)) * 22;
    s.ghost.style.transform = `translate(${(off * 0.9).toFixed(2)}px,${(-off * 0.5).toFixed(2)}px)`;
    // the press "lands": a tiny settle on the camera
    const land = Math.sin(Math.PI * clamp((lt - 0.34) / 0.2)) * (1 - b);
    if (lt < d) L.cam({ s: 1 + 0.012 * land });
    // chrome
    const ca = Math.min(clamp((lt - 0.38) / 0.16), 1 - clamp((lt - (d - 0.4)) / 0.14));
    fx(s.ch, ca, 0, `scale(${(1.03 - 0.03 * oExpo(clamp((lt - 0.38) / 0.4))).toFixed(4)})`);
    s.ch.style.transformOrigin = "540px 960px";
  },
});
