// Font Shuffle: one word slot-machines through typefaces inside a type-specimen frame, decelerating until it lands
// on an Instrument Serif italic with a saffron full stop.
FX.def("pu_font-shuffle", {
  name: "Font Shuffle", cat: "text",
  desc: "One word cycles through eight typefaces like a slot machine inside a designer's specimen frame, slows down, and lands on an elegant serif italic with a saffron full stop.",
  use: "Branding, 'finding your style' or decision moments: any beat about trying options before landing on the one.",
  needs: [],
  params: { word: "Velvet" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-tick", 0.1, -22, -0.2], ["pv-tick2", 0.16, -23, 0.2], ["pv-tick", 0.22, -23, -0.1], ["pv-tick2", 0.29, -23, 0.1], ["pv-tick", 0.36, -22], ["pv-tick2", 0.44, -22], ["pv-tick", 0.53, -21], ["pv-thump", 0.64, -14], ["pv-glow", 0.66, -20], ["pv-whoosh", 0.98, -24]],
  setup(L) {
    const word = "Velvet";
    const FONTS = [
      { f: "Condensed", w: 400, st: "normal", up: 1, ls: ".02em", n: "ANTON" },
      { f: "Hand", w: 400, st: "normal", up: 0, ls: "0", n: "CAVEAT" },
      { f: "Mono", w: 700, st: "normal", up: 1, ls: "-.02em", n: "PLEX MONO BOLD" },
      { f: "DMSerif", w: 400, st: "normal", up: 0, ls: "-.01em", n: "DM SERIF DISPLAY" },
      { f: "'Inter Display', Inter", w: 800, st: "normal", up: 1, ls: "-.03em", n: "INTER DISPLAY 800" },
      { f: "Fraunces", w: 400, st: "italic", up: 0, ls: "-.01em", n: "FRAUNCES ITALIC" },
      { f: "SpaceMono", w: 700, st: "normal", up: 0, ls: "-.03em", n: "SPACE MONO" },
      { f: "Serif", w: 400, st: "normal", up: 1, ls: ".04em", n: "INSTRUMENT SERIF" },
      { f: "Serif", w: 400, st: "italic", up: 0, ls: "-.02em", n: "INSTRUMENT SERIF ITALIC" },
    ];
    // a soft ink pool so the word reads over his trousers and the paper alike
    const pool = el("div", "abs", L.OV);
    pool.style.cssText = "left:40px;top:1070px;width:1000px;height:480px;border-radius:50%;background:radial-gradient(closest-side,rgba(13,10,28,.55),rgba(13,10,28,0));";
    const frame = el("div", "abs", L.OV);
    frame.style.cssText = "left:96px;top:1126px;width:888px;height:360px;";
    const cm = (x, y, sx, sy) => `<div class="cm" style="position:absolute;left:${x}px;top:${y}px;width:34px;height:34px;border-${sy}:2px solid rgba(245,241,250,.7);border-${sx}:2px solid rgba(245,241,250,.7);"></div>`;
    frame.innerHTML = cm(0, 0, "left", "top") + cm(854, 0, "right", "top") + cm(0, 326, "left", "bottom") + cm(854, 326, "right", "bottom") +
      `<div class="lt" style="position:absolute;left:52px;top:18px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted)">SPECIMEN</div>
       <div class="ct" style="position:absolute;right:52px;top:18px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted)">01 / 09</div>
       <div style="position:absolute;left:52px;right:52px;top:58px;height:1px;background:var(--hair)"></div>
       <div style="position:absolute;left:52px;right:52px;bottom:58px;height:1px;background:var(--hair)"></div>
       <div class="fn" style="position:absolute;left:52px;bottom:18px;display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap"><span class="d" style="width:9px;height:9px;border-radius:50%;background:var(--lilac)"></span><span class="nm"></span></div>
       <div class="pt" style="position:absolute;right:52px;bottom:18px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">Aa · 240 PT</div>`;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:1186px;width:1080px;height:240px;display:flex;align-items:center;justify-content:center;";
    const w = el("div", "", stage);
    w.style.cssText = "white-space:nowrap;color:var(--ivory);line-height:1;transform-origin:50% 55%;text-shadow:0 18px 50px rgba(8,4,28,.45);";
    const wt = el("span", "", w), stop = el("span", "", w, ".");
    stop.style.cssText = "color:var(--saffron);";
    return { FONTS, word, pool, frame, stage, w, wt, stop, cms: [...frame.querySelectorAll(".cm")], ct: frame.querySelector(".ct"),
      nm: frame.querySelector(".nm"), d: frame.querySelector(".d"), pt: frame.querySelector(".pt") };
  },
  frame(k, L, s) {
    const iv = [0.06, 0.06, 0.07, 0.07, 0.08, 0.09, 0.1, 0.11];   // decelerating swaps
    const st = [0.1]; iv.forEach(d => st.push(st[st.length - 1] + d));    // st[8] = landing time (~0.74)
    let i = 0; for (let j = 0; j < st.length; j++) if (k.lt >= st[j]) i = j;
    const F = s.FONTS[i], land = st[8], landed = k.lt >= land;
    s.w.style.fontFamily = F.f; s.w.style.fontWeight = F.w; s.w.style.fontStyle = F.st; s.w.style.letterSpacing = F.ls;
    txt(s.wt, F.up ? s.word.toUpperCase() : s.word);
    s.stop.style.display = landed ? "inline" : "none";
    // normalise every face to the same optical width so it reads as one word changing clothes
    s.w.style.fontSize = "200px";
    const tw = landed ? 700 : 640, sz = 200 * tw / Math.max(1, s.wt.offsetWidth);
    s.w.style.fontSize = Math.min(sz, 300).toFixed(1) + "px";
    // per-swap micro motion: the new face drops in from above with a hint of blur
    const q = clamp((k.lt - st[i]) / 0.05);
    const ent = k.inn(0.14, oExpo), out = k.out(0.2, iCubic);
    const ls = landed ? spring(k.lt - land, 0.45, 20) : 0;
    const scl = landed ? 1.1 - 0.1 * ls : 1;
    const y = (1 - oCubic(q)) * -16 * (i > 0 ? 1 : 0) + (1 - ent) * 60 - out * 70;
    fx(s.w, Math.min(ent, 1 - out), (1 - q) * 2.5 * (i > 0 && !landed ? 1 : 0) + out * 10 + (1 - ent) * 8,
      `translateY(${y.toFixed(1)}px) scale(${scl.toFixed(4)})`);
    // specimen frame
    const fe = k.env(0.2, 0.2, oExpo);
    fx(s.frame, fe, 0, `scale(${(1.04 - 0.04 * fe).toFixed(4)})`);
    s.frame.style.transformOrigin = "50% 50%";
    fx(s.pool, fe * 0.9);
    // corner marks snap inward when it lands
    const snap = landed ? oBack(clamp((k.lt - land) / 0.2), 2) : 0;
    const dirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    s.cms.forEach((c, j) => { c.style.transform = `translate(${(dirs[j][0] * 14 * snap).toFixed(1)}px,${(dirs[j][1] * 10 * snap).toFixed(1)}px)`;
      c.style.borderColor = landed ? "var(--ivory)" : "rgba(245,241,250,.6)"; });
    txt(s.ct, `${String(i + 1).padStart(2, "0")} / 09`);
    txt(s.nm, F.n);
    s.d.style.background = landed ? "var(--saffron)" : "var(--lilac)";
    s.d.style.boxShadow = landed ? "0 0 14px rgba(255,181,71,.6)" : "none";
    txt(s.pt, `Aa · ${Math.round(parseFloat(s.w.style.fontSize))} PT`);
  },
});
