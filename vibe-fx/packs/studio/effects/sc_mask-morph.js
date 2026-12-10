// Mask Morph: a paper matte closes in around the shot and its window morphs smoothly from a rounded square to a circle to
// an arch, then opens back out to the full frame.
FX.def("sc_mask-morph", {
  name: "Mask Morph", cat: "frame",
  desc: "A soft paper matte closes in around him and the window morphs fluidly from a rounded square to a circle to a gallery arch, casting a soft shadow into the shot, with a small shape caption, before opening back to full frame.",
  use: "Section changes, mood shifts and editorial intros: reframe the speaker in elegant shapes without cutting away.",
  needs: [],
  params: { labels: ["SQUARE", "CIRCLE", "ARCH"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-glass", 0.34, -21, -0.2], ["pv-glass", 0.62, -21, 0.2], ["pv-whoosh", 0.92, -20, 0]],
  setup(L) {
    const N = 240;
    const dense = (fn, n = 1600) => { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; };
    const resample = (pts) => {           // pts must start at top centre and run clockwise
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const tot = cum[cum.length - 1], out = []; let j = 0;
      for (let i = 0; i < N; i++) { const t = tot * i / N; while (cum[j + 1] < t) j++; const f = (t - cum[j]) / (cum[j + 1] - cum[j] || 1);
        out.push([lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]); }
      return out;
    };
    // rounded rect, clockwise from top centre
    const rrect = (x0, y0, x1, y1, r) => {
      const segs = [], cx = (x0 + x1) / 2, arc = (ax, ay, a0, a1) => { for (let i = 0; i <= 24; i++) { const a = lerp(a0, a1, i / 24); segs.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); } };
      segs.push([cx, y0]); segs.push([x1 - r, y0]); arc(x1 - r, y0 + r, -Math.PI / 2, 0); segs.push([x1, y1 - r]); arc(x1 - r, y1 - r, 0, Math.PI / 2);
      segs.push([x0 + r, y1]); arc(x0 + r, y1 - r, Math.PI / 2, Math.PI); segs.push([x0, y0 + r]); arc(x0 + r, y0 + r, Math.PI, Math.PI * 1.5); segs.push([cx, y0]);
      const d = []; for (let i = 1; i < segs.length; i++) { const a = segs[i - 1], b = segs[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) d.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
      d.push(segs[segs.length - 1]); return d;
    };
    const CX = 540, CY = 960;
    const S = {
      full: resample(rrect(-40, -40, 1120, 1960, 0.01)),
      square: resample(rrect(130, 470, 950, 1290, 110)),
      circle: resample(dense(t => [CX + Math.sin(t * Math.PI * 2) * 420, 900 - Math.cos(t * Math.PI * 2) * 420 + 0])),
      arch: resample((() => { const x0 = 190, x1 = 890, r = (x1 - x0) / 2, top = 470, bot = 1500, cx = (x0 + x1) / 2, cy = top + r, d = [];
        for (let i = 0; i <= 200; i++) { const a = -Math.PI / 2 + (i / 200) * Math.PI / 2; d.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
        for (let y = cy; y <= bot; y += 4) d.push([x1, y]); for (let x = x1; x >= x0; x -= 4) d.push([x, bot]); for (let y = bot; y >= cy; y -= 4) d.push([x0, y]);
        for (let i = 0; i <= 200; i++) { const a = Math.PI + (i / 200) * Math.PI / 2; d.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
        return d; })()),
    };
    const ov = el("div", "abs", L.OV); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    ov.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;filter:drop-shadow(0 14px 30px rgba(38,56,70,.32)) drop-shadow(0 3px 6px rgba(38,56,70,.18))">
        <defs><linearGradient id="mmP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3F5F5"/><stop offset="1" stop-color="#E1E7EA"/></linearGradient></defs>
        <path class="mt" fill="url(#mmP)" fill-rule="evenodd"/></svg>
      <svg width="1080" height="1920" style="position:absolute;left:0;top:0"><path class="hr" fill="none" stroke="rgba(18,24,32,.55)" stroke-width="1.5"/></svg>
      <div class="lb" style="position:absolute;left:0;width:1080px;top:1520px;display:flex;justify-content:center;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--ink)">
        <span class="dot"></span><span class="lt"></span><span class="ln" style="color:var(--steel)"></span></div>`;
    return { N, S, ov, mt: ov.querySelector(".mt"), hr: ov.querySelector(".hr"), lb: ov.querySelector(".lb"), lt: ov.querySelector(".lt"), ln: ov.querySelector(".ln"), labels: this.params.labels };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, S = s.S;
    // key timeline: full -> square -> circle -> arch -> full
    const keys = [[0, "full"], [0.24, "square"], [0.36, "square"], [0.56, "circle"], [0.64, "circle"], [0.84, "arch"], [0.92, "arch"], [d - 0.05, "full"]];
    let a = keys[0], b = keys[0];
    for (let i = 0; i < keys.length - 1; i++) if (lt >= keys[i][0]) { a = keys[i]; b = keys[i + 1]; }
    if (lt >= keys[keys.length - 1][0]) { a = b = keys[keys.length - 1]; }
    let f = b[0] > a[0] ? clamp((lt - a[0]) / (b[0] - a[0])) : 1;
    f = a[1] === "full" ? oExpo(f) : b[1] === "full" ? iCubic(f) * 0.25 + ioCubic(f) * 0.75 : ioCubic(f);
    const A = S[a[1]], B = S[b[1]];
    let p = "";
    for (let i = 0; i < s.N; i++) { const x = lerp(A[i][0], B[i][0], f), y = lerp(A[i][1], B[i][1], f); p += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    p += "Z";
    const closed = !(a[1] === "full" && b[1] === "full");
    s.ov.style.display = closed ? "block" : "none";
    s.mt.setAttribute("d", "M-60 -60H1140V1980H-60Z " + p);
    s.hr.setAttribute("d", p);
    // gentle push-in inside the window
    const zin = Math.sin(Math.PI * clamp(lt / (d - 0.05)));
    L.cam({ s: 1 + 0.035 * zin, ox: 540, oy: 960 });
    // caption follows the current shape
    const cur = lt < 0.46 ? 0 : lt < 0.74 ? 1 : 2;
    txt(s.lt, s.labels[cur]); txt(s.ln, `0${cur + 1} / 03`);
    const la = clamp((lt - 0.12) / 0.12) * (1 - clamp((lt - (d - 0.32)) / 0.12));
    const sw = (t) => { const q = Math.abs(lt - t); return q < 0.06 ? q / 0.06 : 1; };
    fx(s.lb, la * Math.min(sw(0.46), sw(0.74)), 0);
  },
});
