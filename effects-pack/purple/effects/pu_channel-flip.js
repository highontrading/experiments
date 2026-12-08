// Channel Flip: a TV channel change. The picture rolls vertically through PINK, RED and back to PURPLE
// (the same man on each backdrop), with a crisp on-screen channel display.
FX.def("pu_channel-flip", {
  name: "Channel Flip", cat: "frame",
  desc: "Like zapping a TV, the picture rolls with a sync bar onto the PINK backdrop, then RED, then back to PURPLE, the same man on every channel, with a clean mono channel display and colour chip.",
  use: "Outfit, mood or colourway options and 'which one?' moments: show the same shot in three worlds in a second.",
  needs: ["multi-bg"],
  params: { order: "pink, red, purple" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.05, -15], ["glitch", 0.06, -24], ["pv-click", 0.39, -15], ["glitch", 0.4, -25], ["pv-click", 0.73, -15], ["pv-whip", 0.74, -20], ["pv-tick2", 0.95, -22]],
  setup(L) {
    const scr = el("div", "abs", L.OV);
    scr.style.cssText = "inset:0;overflow:hidden;";
    const mkPic = () => { const d = el("div", "abs", scr); d.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
      const bar = el("div", "abs", d); bar.style.cssText = "left:0;right:0;top:-70px;height:70px;background:linear-gradient(180deg, rgba(13,10,28,0), #0D0A1C 30%, #0D0A1C 70%, rgba(13,10,28,0));";
      const ln = el("div", "abs", bar); ln.style.cssText = "left:0;right:0;top:34px;height:2px;background:rgba(245,241,250,.55);";
      return d; };
    const A = mkPic(), B = mkPic();
    const scan = el("div", "abs", L.OV);
    scan.style.cssText = "inset:0;background:repeating-linear-gradient(180deg, rgba(13,10,28,.16) 0 2px, transparent 2px 5px);" +
      "box-shadow:inset 0 0 220px rgba(9,5,30,.55);";
    const osd = el("div", "abs", L.OV);
    osd.style.cssText = "left:692px;top:384px;width:316px;white-space:nowrap;text-align:right;padding:26px 28px 24px;border-radius:30px;" +
      "background:rgba(13,10,28,.38);border:1px solid var(--hair);backdrop-filter:blur(20px) saturate(1.2);-webkit-backdrop-filter:blur(20px) saturate(1.2);box-shadow:var(--shadow);";
    osd.innerHTML = `<div class="label" style="color:var(--bone);font-size:21px;letter-spacing:.24em"><span class="dot" style="width:9px;height:9px;margin-right:12px;vertical-align:middle;box-shadow:none"></span>Channel</div>
      <div class="ch" style="font:700 120px var(--mono);line-height:1;color:var(--ivory);letter-spacing:-.02em;margin-top:8px;text-shadow:0 6px 30px rgba(8,4,28,.45)">02</div>
      <div style="display:inline-flex;align-items:center;gap:14px;margin-top:16px;padding:10px 18px 10px 12px;border-radius:999px;background:rgba(245,241,250,.08);border:1px solid var(--hair)">
        <span class="sw" style="width:26px;height:26px;border-radius:50%;border:1.5px solid rgba(245,241,250,.7)"></span>
        <span class="nm" style="font:500 22px var(--mono);letter-spacing:.2em;color:var(--ivory)">PINK</span></div>
      <div class="ticks" style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px"></div>`;
    const ticks = osd.querySelector(".ticks");
    const tk = [0, 1, 2].map(() => { const t = el("i", "", ticks); t.style.cssText = "display:block;width:46px;height:4px;border-radius:2px;background:rgba(245,241,250,.22)"; return t; });
    return { scr, A, B, scan, osd, ch: osd.querySelector(".ch"), sw: osd.querySelector(".sw"), nm: osd.querySelector(".nm"), tk };
  },
  frame(k, L, s) {
    const lt = k.lt, f = clamp(Math.round(k.ft), 0, 357);
    const SEG = [[-9, "purple"], [0.06, "pink"], [0.4, "red"], [0.74, "purple"]];
    const META = { pink: ["02", "PINK", "#D99A9C"], red: ["03", "RED", "#7A1628"], purple: ["01", "PURPLE", "#3A3478"] };
    const D = 0.12;
    let i = 0; SEG.forEach((g, j) => { if (lt >= g[0]) i = j; });
    const q = i > 0 ? clamp((lt - SEG[i][0]) / D) : 1;
    const rolling = i > 0 && q < 1;
    const cur = SEG[i][1], prev = SEG[Math.max(0, i - 1)][1];
    const done = i === SEG.length - 1 && !rolling;      // back on purple = the real footage
    const active = lt >= SEG[1][0] && !done;
    vis(s.scr, active);
    const setBg = (d, bg) => { const u = L.altUrl(bg, f); L.need(u); const v = `url("${u}")`; if (d.dataset.u !== u) { d.style.backgroundImage = v; d.dataset.u = u; } };
    if (active) {
      setBg(s.A, rolling ? prev : cur);
      vis(s.B, rolling);
      const e = oCubic(q);
      if (rolling) {
        setBg(s.B, cur);
        s.A.style.transform = `translateY(${(e * 1990).toFixed(1)}px)`;
        s.B.style.transform = `translateY(${((e - 1) * 1990).toFixed(1)}px)`;
        const fl = Math.sin(q * Math.PI);
        s.scr.style.filter = `brightness(${(1 + 0.22 * fl).toFixed(3)}) contrast(${(1 + 0.1 * fl).toFixed(3)})`;
      } else { s.A.style.transform = "none"; s.scr.style.filter = "none"; }
    }
    // a tiny camera kick on every flip
    const kick = SEG.slice(1).reduce((a, g) => a + Math.max(0, Math.sin(clamp((lt - g[0]) / 0.14) * Math.PI)), 0);
    if (lt < SEG[3][0] + 0.16) L.cam({ s: 1 + 0.012 * kick, ox: 540, oy: 960 });
    // scanlines over the whole picture while we are "on TV"
    const sc = Math.min(clamp((lt - 0.04) / 0.08), 1 - k.out(0.2));
    s.scan.style.opacity = (sc * 0.75).toFixed(3);
    // OSD: re-strikes on every channel change
    const m = META[cur];
    txt(s.ch, m[0]); txt(s.nm, m[1]); s.sw.style.background = m[2];
    s.tk.forEach((t, j) => { t.style.background = j === +m[0] - 1 ? "var(--ivory)" : "rgba(245,241,250,.22)"; });
    const since = i > 0 ? lt - SEG[i][0] : -1;
    const blink = since < 0 ? 0 : since < 0.03 ? 0.35 : 1;
    const oa = Math.min(blink, 1 - k.out(0.16));
    fx(s.osd, oa, 0, `translateY(${(since >= 0 ? (1 - oExpo(clamp(since / 0.2))) * 14 : 0).toFixed(1)}px)`);
  },
});
