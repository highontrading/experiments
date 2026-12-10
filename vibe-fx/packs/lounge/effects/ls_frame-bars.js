// Frame Bars: four gallery frames on the wall stretch vertically into the bars of a bar chart on a common baseline,
// values counting in their mats, then shrink back into the original frames.
FX.def("ls_frame-bars", {
  name: "Frame Bars", cat: "data",
  desc: "Four of the real gallery frames behind him slide onto one baseline and stretch upward into the bars of a bar chart, their prints giving way to cream mats where the values count up, the tallest marked in lamp amber, before they shrink back into the wall.",
  use: "Growth, comparisons, year-on-year numbers or rankings, when the data should feel like part of the room rather than a slide.",
  needs: ["cut"],
  params: { values: [46, 100, 75, 67], labels: ["'23", "'24", "'25", "'26"], unit: "%" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22], ["pv-tick", 0.12, -22, -0.5], ["pv-tick2", 0.18, -22, -0.2], ["pv-tick", 0.24, -22, 0.2], ["pv-tick2", 0.3, -22, 0.5], ["pv-riser", 0.14, -25], ["pv-pop", 0.62, -21, -0.2], ["pv-reverse", 0.92, -21]],
  // original frames: [x0, y0, x1, y1, border px, border colour]
  FR: [[105, 510, 222, 660, 8, "#151110"], [253, 395, 476, 697, 11, "#3A2516"], [507, 373, 672, 592, 9, "#14100E"], [698, 392, 811, 545, 9, "#4A301C"]],
  BASE: 704, MAXH: 470,
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.IB); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const axis = el("div", "abs", root);
    axis.style.cssText = `left:84px;top:${this.BASE + 2}px;width:760px;height:2px;background:linear-gradient(90deg,rgba(246,238,223,0),rgba(246,238,223,.75) 8%,rgba(246,238,223,.75) 92%,rgba(246,238,223,0));transform-origin:50% 50%;box-shadow:0 1px 3px rgba(20,10,3,.5)`;
    const bars = this.FR.map((f, i) => {
      const b = el("div", "abs", root);
      b.style.cssText = `left:0;top:0;border:${f[4]}px solid ${f[5]};background:linear-gradient(200deg,#E9DCC4,#F3EADA 40%,#F7EEDD 75%,#FBE3C2);box-shadow:5px 9px 14px rgba(20,10,3,.42),inset 0 0 0 1px rgba(0,0,0,.25),inset 2px 3px 6px rgba(60,30,10,.25);filter:blur(.35px);`;
      b.innerHTML = `<div style="position:absolute;inset:${f[2] - f[0] < 130 ? 12 : 16}px;border:1px solid rgba(255,252,244,.9);box-shadow:inset 1px 1px 0 rgba(90,60,30,.22),inset 0 -40px 60px rgba(111,129,96,.10)"></div><div class="art" style="position:absolute;inset:0;background-repeat:no-repeat"></div>
        <div class="v" style="position:absolute;left:0;right:0;top:30px;text-align:center;font:400 46px/1 var(--serif);color:#2B2219;white-space:nowrap"></div>
        <div class="tick" style="position:absolute;left:50%;top:86px;width:22px;height:3px;margin-left:-11px;border-radius:2px;background:${i === 1 ? "#FF9A3C" : "rgba(43,34,25,.35)"}"></div>`;
      const lab = el("div", "abs", root, P.labels[i]);
      lab.style.cssText = `left:${(f[0] + f[2]) / 2 - 40}px;top:${this.BASE + 14}px;width:80px;text-align:center;font:500 20px var(--mono);letter-spacing:.16em;color:var(--ivory);text-shadow:0 2px 8px rgba(20,10,3,.7)`;
      return { b, art: b.querySelector(".art"), v: b.querySelector(".v"), tick: b.querySelector(".tick"), lab };
    });
    return { root, axis, bars };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, BASE = this.BASE;
    L.cut(true); L.hud("min");
    const mx = Math.max(...P.values);
    const ex = clamp((lt - (d - 0.3)) / 0.28);
    s.bars.forEach((B, i) => {
      const f = this.FR[i], bw = f[4];
      const g = spring(lt - 0.06 - i * 0.05, 0.62, 12) * (1 - ioCubic(clamp((lt - (d - 0.3) - i * 0.02) / 0.26)));
      const th = Math.max(f[3] - f[1], (P.values[i] / mx) * this.MAXH);       // bar height on the shared baseline (always covers the original)
      const y1 = lerp(f[3], BASE, g), y0 = lerp(f[1], BASE - th, g);
      const x0 = f[0], x1 = f[2];
      B.b.style.left = x0 + "px"; B.b.style.top = y0.toFixed(1) + "px";
      B.b.style.width = (x1 - x0) + "px"; B.b.style.height = (y1 - y0).toFixed(1) + "px";
      // the original print, pinned where it was in the footage, fades as the frame becomes a bar
      L.frameEl(B.art, k.ft);
      B.art.style.backgroundSize = "1080px 1920px";
      B.art.style.backgroundPosition = `${-(x0 + bw)}px ${-(y0 + bw)}px`;
      const artA = 1 - clamp(g * 2.2);
      B.art.style.opacity = artA.toFixed(3);
      vis(B.b, g > 0.002); B.b.style.opacity = clamp(g * 6).toFixed(3);
      const vp = clamp((g - 0.35) / 0.65);
      txt(B.v, Math.round(P.values[i] * oCubic(clamp((lt - 0.14 - i * 0.05) / 0.5))) + (i === 1 ? P.unit : ""));
      B.v.style.opacity = vp.toFixed(3); B.tick.style.opacity = vp.toFixed(3);
      B.v.style.fontSize = (x1 - x0 < 130 ? 38 : 50) + "px";
      B.lab.style.opacity = (clamp((g - 0.5) * 3)).toFixed(3);
    });
    const ap = Math.min(oExpo(clamp((lt - 0.12) / 0.4)), 1 - ioCubic(clamp((lt - (d - 0.24)) / 0.2)));
    s.axis.style.transform = `scaleX(${ap.toFixed(3)})`; s.axis.style.opacity = ap.toFixed(3);
  },
});
