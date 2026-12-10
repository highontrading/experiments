// Triptych: ink gutters slice the shot into three tall gallery panels; each panel then reframes on its own spring
// (face close-up, full figure, detail) a few frames apart in time, with mono captions, before they fuse back.
FX.def("triptych", {
  name: "Triptych", cat: "camera",
  desc: "Ink gutters slice the shot into three tall gallery panels that each reframe on their own spring (face close-up, full figure, detail), a few frames apart in time, then fuse back into one shot.",
  use: "Fashion, product or portrait beats: show the look, the face and the detail at once, like an editorial spread.",
  needs: ["head"],
  params: { labels: ["Face", "Figure", "Detail"] },   // captions under the 3 panels (numbered I, II, III)
  pre: 0.0, post: 0.0,
  sfx: [["pv-whip", 0.0, -17], ["pv-click", 0.05, -19, -0.4], ["pv-click", 0.09, -19, 0.4], ["pv-pop2", 0.24, -21, -0.5], ["pv-pop3", 0.32, -21, 0.5], ["pv-thump", 0.4, -19], ["pv-reverse", 0.92, -19]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const labs = (Array.isArray(P.labels) ? P.labels : String(P.labels).split(",")).map(t => String(t).trim().toUpperCase());
    const panels = [0, 1, 2].map(i => {
      const p = el("div", "abs", L.OV);
      p.style.cssText = "left:0;top:0;overflow:hidden;background:#000;";
      const inner = el("div", "abs", p);
      inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
      const lab = el("div", "abs label", L.OV);
      lab.style.cssText += ";white-space:nowrap;font-size:20px;letter-spacing:.24em;";
      lab.innerHTML = [`I · ${esc(labs[0] ?? "")}`, `<span class="dot" style="margin-right:10px;vertical-align:2px;width:8px;height:8px"></span>II · ${esc(labs[1] ?? "")}`, `III · ${esc(labs[2] ?? "")}`][i];
      return { p, inner, lab };
    });
    // long captions shrink to the panel width (~300 px; measured on the first frame, once the mono web font is loaded)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d"); g.font = '500 20px "Mono"';
      panels.forEach(({ lab }, i) => { const t = ["I · ", "II · ", "III · "][i] + (labs[i] ?? "");
        const w = g.measureText(t).width + 4.8 * t.length + (i === 1 ? 18 : 0);
        if (w > 300) lab.style.fontSize = (20 * 300 / w).toFixed(1) + "px"; });
    };
    return { fit, panels };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt, d = k.d;
    L.video({ hide: true });
    // geometry: gutters and margins open fast, close at the end
    const open = oExpo(clamp(lt / 0.28));
    const close = ioCubic(clamp((lt - (d - 0.27)) / 0.24));
    const g = open * (1 - close);
    const M = 52 * g, G = 18 * g, top = 400 * g, bot = 1920 - 420 * g;
    const w = (1080 - 2 * M - 2 * G) / 3, h = bot - top;
    const [hx, ht, , chin] = k.head;
    const targets = [
      { z: 2.7, fx: hx, fy: (ht + chin) / 2 + 12, f: -6 },
      { z: h / 1920 * 1.02, fx: 540, fy: 960, f: 0 },
      { z: 2.3, fx: 650, fy: 1290, f: -14 },
    ];
    s.panels.forEach(({ p, inner, lab }, i) => {
      const x = M + i * (w + G);
      p.style.left = x.toFixed(2) + "px"; p.style.top = top.toFixed(2) + "px";
      p.style.width = (w + (g < 0.001 ? 0.5 : 0)).toFixed(2) + "px"; p.style.height = h.toFixed(2) + "px";
      // A = this panel's slice of the full frame, B = its own reframe
      const sp = spring(lt - 0.18 - i * 0.07, 0.68, 13) * (1 - close);
      const T = targets[i];
      const zA = 1, txA = -x, tyA = -top;
      // slow editorial drift during the hold: outer panels push in, the centre pulls back slightly
      const dr = ioSine(clamp((lt - 0.3) / (d - 0.55)));
      const zB = T.z * (1 + [0.09, -0.04, 0.1][i] * dr), txB = w / 2 - T.fx * zB + [0, 0, -14][i] * dr, tyB = h / 2 - T.fy * zB + [10, 0, -30][i] * dr;
      const z = lerp(zA, zB, sp), tx = lerp(txA, txB, sp), ty = lerp(tyA, tyB, sp);
      inner.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${z.toFixed(4)})`;
      L.frameEl(inner, clamp(k.ft + Math.round(T.f * clamp(sp * 1.5)), 0, SN1));
      p.style.boxShadow = g > 0.01 ? `0 30px 80px rgba(0,0,0,${(0.55 * g).toFixed(3)})` : "none";
      p.style.borderRadius = (6 * g).toFixed(2) + "px";
      const la = clamp((lt - 0.3 - i * 0.06) / 0.2) * (1 - clamp(close * 3));
      fx(lab, oCubic(la) * 0.95, 0, `translate(${(x + 4).toFixed(1)}px,${(bot + 26 + (1 - oCubic(la)) * 14).toFixed(1)}px)`);
      lab.style.color = i === 1 ? "var(--ivory)" : "var(--muted)";
    });
  },
});
