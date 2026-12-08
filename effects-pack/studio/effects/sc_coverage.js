// Coverage: three hard cuts like an editor cutting camera coverage (wide, medium, close-up), each with monitor frame
// lines, a shot label, lens and running timecode, then a cut back to the wide.
FX.def("sc_coverage", {
  name: "Coverage", cat: "camera",
  desc: "Three crisp hard cuts walk through camera coverage (wide, medium, close-up) under monitor frame lines with WS / MS / CU slates, lens readouts and running timecode, then cut back to the wide.",
  use: "Film-making and editing content, 'how a scene is covered', or simply to punch into a key line with three decisive beats.",
  needs: ["head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-click", 0.0, -16, 0], ["pv-thump", 0.3, -15, 0], ["pv-thump", 0.6, -13, 0], ["pv-tick2", 0.62, -22, 0], ["pv-whip", 0.9, -18, 0]],
  setup(L) {
    const w = el("div", "abs", L.OV); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const C = "rgba(18,24,32,.62)";
    const br = (x, y, sx, sy) => `<div style="position:absolute;left:${x}px;top:${y}px;width:46px;height:46px;border-${sy}:2px solid ${C};border-${sx}:2px solid ${C};
      box-shadow:${sx === "left" ? "-1px" : "1px"} ${sy === "top" ? "-1px" : "1px"} 0 rgba(255,255,255,.35)"></div>`;
    w.innerHTML = `<div class="fr" style="position:absolute;left:0;top:0;width:1080px;height:1920px">
        ${br(72, 380, "left", "top")}${br(962, 380, "right", "top")}${br(72, 1534, "left", "bottom")}${br(962, 1534, "right", "bottom")}
        <div style="position:absolute;left:530px;top:${380 + 597 - 1}px;width:20px;height:2px;background:${C}"></div>
        <div style="position:absolute;left:539px;top:${380 + 597 - 10}px;width:2px;height:20px;background:${C}"></div>
        <div style="position:absolute;left:72px;top:380px;width:936px;height:1200px;border:1px dashed rgba(18,24,32,.22)"></div>
      </div>
      <div class="sl glass-dark" style="position:absolute;left:96px;top:404px;display:flex;align-items:center;gap:20px;padding:14px 24px 14px 18px;border-radius:18px">
        <div class="ab" style="font:700 46px/1 var(--mono);letter-spacing:.04em;color:var(--ivory);min-width:66px;text-align:center">WS</div>
        <div style="width:1px;height:44px;background:rgba(245,247,246,.22)"></div>
        <div><div class="nm" style="font:600 24px/1.1 var(--sans);color:var(--ivory)">Wide shot</div>
          <div class="ln" style="font:500 20px/1.2 var(--mono);letter-spacing:.16em;color:rgba(245,247,246,.7);margin-top:4px">24MM · SHOT 1/3</div></div></div>
      <div class="rc glass-dark" style="position:absolute;right:96px;top:404px;display:flex;align-items:center;gap:12px;padding:14px 20px;border-radius:999px;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory)">
        <span class="rd" style="width:12px;height:12px;border-radius:50%;background:var(--copper)"></span>A CAM</div>
      <div class="tc glass-dark" style="position:absolute;left:96px;top:1484px;padding:12px 20px;border-radius:14px;font:500 24px var(--mono);letter-spacing:.12em;color:var(--ivory);font-variant-numeric:tabular-nums">00:00:05:21</div>`;
    const q = (c) => w.querySelector(c);
    return { w, fr: q(".fr"), sl: q(".sl"), ab: q(".ab"), nm: q(".nm"), ln: q(".ln"), rc: q(".rc"), rd: q(".rd"), tc: q(".tc") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const CUTS = [0, 0.3, 0.6, 0.9];
    let i = 0; CUTS.forEach((c, j) => { if (lt >= c) i = j; });
    const loc = lt - CUTS[i];
    const [cx, top, hw, chin] = k.head;
    const SH = [
      { ab: "WS", nm: "Wide shot", ln: "24MM · SHOT 1/3", s: 1, ox: 540, oy: 960, y: 0 },
      { ab: "MS", nm: "Medium shot", ln: "50MM · SHOT 2/3", s: 1.7, ox: cx - 20, oy: 800, y: 170 },
      { ab: "CU", nm: "Close-up", ln: "85MM · SHOT 3/3", s: 2.7, ox: cx - 10, oy: (top + chin) / 2, y: 860 - (top + chin) / 2 },
      { ab: "WS", nm: "Wide shot", ln: "24MM · BACK TO 1", s: 1, ox: 540, oy: 960, y: 0 },
    ][i];
    // each shot breathes with a slow push; the last wide settles to exactly 1 by t1
    const push = i === 3 ? 0.02 * (1 - oCubic(clamp(loc / 0.2))) : 0.025 * clamp(loc / 0.3);
    const sc = SH.s * (1 + push);
    if (sc !== 1) L.cam({ s: sc, ox: SH.ox, oy: SH.oy, y: SH.y });
    // overlay: in quickly, out on exit
    const a = k.inn(0.12, oExpo), o = k.out(0.16, iCubic), v = a * (1 - o);
    fx(s.fr, v, 0, `scale(${(1.03 - 0.03 * a + o * 0.02).toFixed(4)})`); s.fr.style.transformOrigin = "540px 980px";
    txt(s.ab, SH.ab); txt(s.nm, SH.nm); txt(s.ln, SH.ln);
    // slate pops on every cut
    const pop = spring(loc, 0.5, 26);
    fx(s.sl, v, 0, `translateY(${((1 - pop) * -10).toFixed(1)}px) scale(${(0.94 + 0.06 * pop).toFixed(4)})`);
    s.sl.style.transformOrigin = "0 50%";
    fx(s.rc, v, 0, `translateX(${((1 - a) * 30).toFixed(1)}px)`);
    s.rd.style.opacity = (Math.floor(lt * 4) % 2 ? 0.35 : 1).toFixed(2);
    // timecode runs at 24 fps from the footage position
    const f = Math.floor(k.t * 24);
    const tc = `00:00:${String(Math.floor(f / 24) % 60).padStart(2, "0")}:${String(f % 24).padStart(2, "0")}`;
    txt(s.tc, tc);
    fx(s.tc, v, 0, `translateY(${((1 - a) * 20).toFixed(1)}px)`);
    // a one-frame exposure blip sells each hard cut
    if (i > 0 && loc < 1 / 30) L.video({ filter: "brightness(1.06)" });
  },
});
