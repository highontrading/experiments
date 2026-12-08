// Focal Length: a lens-barrel dial turns from 24 mm to 85 mm; the shot punches in from full body to a portrait while
// the backdrop compresses (grows and melts into bokeh) behind him, a crop-preview frame opens to the screen edges,
// then the lens snaps back to 24 mm.
FX.def("pu_focal-length", {
  name: "Focal Length", cat: "camera",
  desc: "A knurled lens barrel turns from 24 mm to 85 mm: a crop-preview frame opens to the screen edges as the shot pushes from full body to a portrait, the backdrop compresses and melts into creamy bokeh, then the lens snaps back.",
  use: "Photography and 'look closer' beats, or a stylish push-in finale where the subject should pop off the background.",
  needs: ["cut", "plate", "head"],
  params: { from: 24, to: 85 },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -18], ["pv-riser", 0.1, -24], ["pv-tick", 0.22, -21, -0.2], ["pv-tick2", 0.36, -21, -0.1], ["pv-tick", 0.5, -21, 0], ["pv-tick2", 0.63, -21, 0.1], ["pv-tick", 0.76, -21, 0.2], ["pv-thump", 0.86, -13], ["pv-whip", 1.2, -16]],
  setup(L) {
    const bgp = el("img", "abs", L.BG); bgp.src = L.plateUrl;
    bgp.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // crop-preview corner marks (world space)
    const crop = el("div", "abs", L.IF);
    crop.innerHTML = [0, 1, 2, 3].map(i => `<div class="cc" style="position:absolute;width:64px;height:64px;border-color:#F5F1FA;border-style:solid;border-width:0;"></div>`).join("") +
      `<div class="cl" style="position:absolute;font:500 20px var(--mono);letter-spacing:.2em;color:#F5F1FA;white-space:nowrap;transform-origin:0 0">85 MM FRAME</div>`;
    const ccs = [...crop.querySelectorAll(".cc")];
    // camera card: readout + lens barrel
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:110px;top:1196px;width:860px;height:330px;border-radius:34px;background:linear-gradient(180deg,rgba(30,24,62,.9),rgba(15,11,32,.92));";
    card.innerHTML = `
      <div style="position:absolute;left:36px;top:22px;display:flex;align-items:baseline;gap:10px;white-space:nowrap">
        <span class="fl" style="font:400 128px/1 var(--serif);letter-spacing:-.02em;color:var(--ivory)">24</span>
        <span style="font:italic 400 64px/1 var(--serif);color:var(--bone)">mm</span></div>
      <div style="position:absolute;right:36px;top:34px;text-align:right;font:500 21px/1.75 var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap">
        <div><span class="lk" style="color:var(--ivory)">WIDE</span></div><div>F/1.4 · 1/250</div><div>ISO 100</div></div>
      <div class="bar" style="position:absolute;left:28px;right:28px;top:176px;height:126px;border-radius:22px;overflow:hidden;
        background:linear-gradient(180deg,#0B0818 0%,#2A2352 22%,#3A3170 46%,#241D4A 74%,#0B0818 100%);box-shadow:inset 0 0 0 1px rgba(245,241,250,.12)">
        <div class="kn" style="position:absolute;left:0;right:0;top:10px;height:46px;background:repeating-linear-gradient(90deg,rgba(8,4,28,.75) 0 4px,rgba(245,241,250,.16) 4px 6px,rgba(8,4,28,0) 6px 13px);"></div>
        <div style="position:absolute;left:0;right:0;top:62px;height:1px;background:rgba(245,241,250,.16)"></div>
        <div class="nums" style="position:absolute;left:0;right:0;top:66px;height:56px"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,4,28,.85),rgba(8,4,28,0) 22%,rgba(8,4,28,0) 78%,rgba(8,4,28,.85));pointer-events:none"></div></div>
      <div style="position:absolute;left:424px;top:160px;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:15px solid var(--saffron);filter:drop-shadow(0 0 8px rgba(255,181,71,.5))"></div>
      <div style="position:absolute;left:435px;top:176px;width:2px;height:126px;background:linear-gradient(180deg,var(--saffron),rgba(255,181,71,0))"></div>`;
    const marks = [24, 28, 35, 50, 70, 85];
    const nums = card.querySelector(".nums");
    const nm = marks.map(m => { const d = el("div", "abs", nums, String(m));
      d.style.cssText = "top:6px;width:80px;margin-left:-40px;text-align:center;font:700 30px var(--mono);letter-spacing:.02em;color:var(--ivory);"; return { d, m }; });
    return { bgp, crop, ccs, cl: crop.querySelector(".cl"), card, fl: card.querySelector(".fl"), lk: card.querySelector(".lk"), kn: card.querySelector(".kn"), nm };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const zin = ioCubic(clamp((lt - 0.12) / 0.74));
    const zback = ioCubic(clamp((lt - (D - 0.24)) / 0.22));
    const z = zin * (1 - zback);                        // 0 = 24 mm, 1 = 85 mm
    const lf = Math.log(24) + (Math.log(85) - Math.log(24)) * z, f = Math.exp(lf);
    const S = Math.pow(f / 24, 0.62);                    // framing scale
    const ox = 545, oy = 230;
    L.cam({ s: S, ox, oy, blur: Math.sin(zback * Math.PI) * 6 });
    // telephoto compression: the backdrop grows faster than he does and falls out of focus
    const on = z > 0.002;
    if (on) {
      L.video({ hide: true }); L.cut(true);
      L.need(L.plateUrl);
      s.bgp.style.display = "block";
      s.bgp.style.transformOrigin = `${ox}px 520px`;
      s.bgp.style.transform = `scale(${(1 + 0.32 * z).toFixed(4)})`;
      s.bgp.style.filter = `blur(${(z * 13).toFixed(2)}px) brightness(${(1 - 0.1 * z).toFixed(3)})`;
    } else s.bgp.style.display = "none";
    // crop preview marks: the 85 mm frame in world space, opening to the screen edges
    const Se = Math.pow(85 / 24, 0.62);
    const x0 = ox - ox / Se, x1 = ox + (1080 - ox) / Se, y0 = oy - oy / Se, y1 = oy + (1920 - oy) / Se;
    const inset = 40 / Se;
    const ca = clamp((lt - 0.04) / 0.12) * (1 - clamp((zin - 0.55) / 0.35));
    const lw = (2 / S).toFixed(3) + "px", L0 = (64 / S).toFixed(2) + "px";
    [[x0 + inset, y0 + inset, "top", "left"], [x1 - inset, y0 + inset, "top", "right"], [x0 + inset, y1 - inset, "bottom", "left"], [x1 - inset, y1 - inset, "bottom", "right"]]
      .forEach(([x, y, v, h], i) => { const c = s.ccs[i];
        c.style.width = L0; c.style.height = L0; c.style.borderWidth = "0";
        c.style[`border${v[0].toUpperCase() + v.slice(1)}Width`] = lw; c.style[`border${h[0].toUpperCase() + h.slice(1)}Width`] = lw;
        c.style.left = (h === "left" ? x : x - 64 / S).toFixed(1) + "px"; c.style.top = (v === "top" ? y : y - 64 / S).toFixed(1) + "px"; });
    s.cl.style.left = (x0 + inset).toFixed(1) + "px"; s.cl.style.top = (y1 - inset + 14 / S).toFixed(1) + "px";
    s.cl.style.transform = `scale(${(1 / S).toFixed(4)})`;
    fx(s.crop, ca);
    // card + dial
    const ce = spring(lt, 0.72, 15), cout = k.out(0.16, iCubic);
    fx(s.card, Math.min(clamp(lt / 0.08), 1 - cout), (1 - clamp(ce * 1.3)) * 8 + cout * 10, `translateY(${((1 - ce) * 130 + cout * 90).toFixed(1)}px)`);
    txt(s.fl, String(Math.round(f)));
    const locked = zin > 0.995 && zback < 0.01;
    txt(s.lk, locked ? "PORTRAIT · LOCKED" : z > 0.02 ? "ZOOMING" : "WIDE");
    s.lk.style.color = locked ? "var(--ivory)" : "var(--muted)";
    // barrel rotation: marks sit on a cylinder, angle proportional to log focal length
    const ang = (m) => (Math.log(m) - Math.log(24)) / (Math.log(85) - Math.log(24)) * 2.1;
    const phi = ang(f), Rc = 380, CXb = 402;
    s.nm.forEach(o => { const a = ang(o.m) - phi; const vis1 = Math.cos(a);
      o.d.style.left = (CXb + Rc * Math.sin(a)).toFixed(1) + "px";
      o.d.style.opacity = clamp(vis1 * 1.4).toFixed(3);
      o.d.style.transform = `scaleX(${clamp(vis1, 0.05, 1).toFixed(3)})`;
      o.d.style.color = Math.abs(a) < 0.08 ? "var(--ivory)" : "rgba(245,241,250,.55)"; });
    s.kn.style.backgroundPosition = `${(-phi * Rc).toFixed(1)}px 0`;
  },
});
