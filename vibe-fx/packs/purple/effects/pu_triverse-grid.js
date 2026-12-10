// Triverse Grid: the frame splits into three vertical tiles, the same man on crimson, violet and blush backdrops
// (L.altUrl), each tile lands with a punch and a swatch label, then the side tiles slide away and it merges back.
FX.def("pu_triverse-grid", {
  name: "Triverse Grid", cat: "frame",
  desc: "The frame splits into three vertical tiles showing him live on crimson, violet and blush backdrops at once; each tile punches in with a swatch label, then the side tiles slide away and the shot merges back into one.",
  use: "Colourway, mood or 'pick your version' moments, or any beat about the same thing in parallel worlds.",
  needs: ["multi-bg"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16], ["pv-thump", 0.12, -15], ["pv-tick2", 0.42, -20, -0.6], ["pv-tick2", 0.5, -20, 0], ["pv-tick2", 0.58, -20, 0.6], ["pv-reverse", 0.88, -19]],
  setup(L) {
    const TW = 360;
    const defs = [{ bg: "red", nm: "CRIMSON", sw: "#8C1E2C", from: -1 }, { bg: "purple", nm: "VIOLET", sw: "#4A3F99", from: 0 }, { bg: "pink", nm: "BLUSH", sw: "#E8A3B2", from: 1 }];
    const tiles = defs.map((d, i) => {
      const t = el("div", "abs", L.OV);
      t.style.cssText = `left:${i * TW}px;top:0;width:${TW}px;height:1920px;overflow:hidden;`;
      const im = el("div", "abs", t);
      im.style.cssText = `left:${-TW}px;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:540px 760px;`;
      const sh = el("div", "abs", t);   // edge shading so each tile reads as a separate panel
      sh.style.cssText = "inset:0;background:linear-gradient(90deg,rgba(8,4,28,.28),rgba(8,4,28,0) 12%,rgba(8,4,28,0) 88%,rgba(8,4,28,.28));";
      const lab = el("div", "abs", t);
      lab.style.cssText = `left:0;width:${TW}px;top:1436px;display:flex;justify-content:center;`;
      lab.innerHTML = `<div style="display:flex;align-items:center;gap:12px;padding:12px 20px 12px 14px;border-radius:999px;background:rgba(13,10,28,.55);border:1px solid var(--hair);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 12px 30px rgba(8,4,28,.4)">
        <span style="width:26px;height:26px;border-radius:50%;background:${d.sw};box-shadow:inset 0 0 0 1px rgba(245,241,250,.5)"></span>
        <span style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--ivory)">${d.nm}</span>
        <span style="font:500 20px var(--mono);letter-spacing:.1em;color:${d.bg === "purple" ? "var(--saffron)" : "var(--muted)"}">0${i + 1}</span></div>`;
      return { t, im, lab, d, i };
    });
    const gut = [1, 2].map(i => { const g = el("div", "abs", L.OV);
      g.style.cssText = `left:${i * TW - 4}px;top:0;width:8px;height:1920px;background:linear-gradient(90deg,#120D2A,#1C1540 50%,#120D2A);box-shadow:0 0 30px rgba(8,4,28,.6);transform-origin:50% 50%;`;
      return g; });
    return { tiles, gut, TW };
  },
  frame(k, L, s) {
    const lt = k.lt, TW = s.TW;
    const merge = iCubic(clamp((lt - (k.d - 0.24)) / 0.24));
    s.tiles.forEach(o => {
      const url = L.altUrl(o.d.bg, k.ft); L.need(url);
      if (o.im.dataset.u !== url) { o.im.style.backgroundImage = `url("${url}")`; o.im.dataset.u = url; }
      const side = o.d.from;
      // entry: side tiles slide in from their edge (staggered), centre is already the live frame
      const ein = side === 0 ? 1 : oExpo(clamp((lt - (side < 0 ? 0 : 0.05)) / 0.34));
      const x = side * TW * ((1 - ein) + merge * 1.1);
      // per-tile punch in sequence, and a slow parallax drift
      const pt = 0.42 + o.i * 0.08, pu = lt > pt ? Math.exp(-(lt - pt) * 9) * Math.sin(clamp((lt - pt) / 0.08) * Math.PI / 2) : 0;
      const drift = (o.i - 1) * -14 * ioSine(clamp(lt / k.d));
      o.t.style.transform = `translateX(${x.toFixed(1)}px)`;
      o.t.style.filter = merge > 0.01 && side !== 0 ? `blur(${(merge * 10).toFixed(1)}px)` : "none";
      o.t.style.opacity = side === 0 ? (1 - merge).toFixed(3) : "1";
      o.im.style.transform = `translateY(${drift.toFixed(1)}px) scale(${(1.02 + 0.05 * pu + (side === 0 ? 0 : 0.03 * (1 - ein))).toFixed(4)})`;
      const la = oExpo(clamp((lt - 0.22 - o.i * 0.06) / 0.3)), lo = 1 - iCubic(clamp((lt - (k.d - 0.3)) / 0.14));
      fx(o.lab, la * lo, 0, `translateY(${((1 - la) * 30).toFixed(1)}px)`);
    });
    s.gut.forEach((g, j) => {
      const a = oExpo(clamp((lt - 0.04 - j * 0.05) / 0.3));
      const side = j === 0 ? -1 : 1;
      g.style.transform = `translateX(${(side * TW * merge).toFixed(1)}px) scaleY(${a.toFixed(4)})`;
      g.style.opacity = (1 - merge).toFixed(3);
    });
  },
});
