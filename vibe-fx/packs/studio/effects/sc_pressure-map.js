// Pressure Map: a banded heat map glows on where he meets the chair (seat, thighs, backrest), from cool steel to
// warm copper, masked to the man+chair cut-out; a vertical scale bar slides in beside the chair and the peak reading counts up.
FX.def("sc_pressure-map", {
  name: "Pressure Map", cat: "data",
  desc: "A banded pressure heat map glows on where he meets the chair, seat, thighs and backrest, from cool steel to warm copper in soft contour bands, while a slim scale bar slides in beside the chair and the peak reading counts up.",
  use: "Ergonomics, comfort, product or sports-science content, or a playful 'where the pressure is' data moment.",
  needs: ["cut"],
  params: { peak: 38, unit: "kPa" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -16, 0.2], ["pv-riser", 0.04, -22, 0.2], ["pv-swipe", 0.2, -20, 0.5], ["pv-tick", 0.6, -21, 0.5], ["pv-pop2", 0.72, -18, 0.5], ["pv-reverse", 0.98, -20, 0]],
  setup(L) {
    const RW = 270, RH = 480;     // heat field resolution (x4 = full frame)
    const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:100% 100%;mask-size:100% 100%;";
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;image-rendering:auto;";
    wrap.appendChild(cv);
    // colour ramp: transparent -> mist -> steel -> slate-copper -> copper -> pale copper (banded)
    const stops = [[0, [169, 188, 200, 0]], [0.12, [169, 188, 200, 120]], [0.3, [111, 132, 146, 190]], [0.5, [92, 96, 104, 205]],
      [0.68, [150, 98, 64, 215]], [0.84, [184, 112, 63, 230]], [1, [236, 196, 160, 240]]];
    const ramp = (v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [a, A] = stops[i - 1], [b, B] = stops[i], t = (v - a) / (b - a);
      return A.map((x, j) => x + (B[j] - x) * t); } return stops[stops.length - 1][1]; };
    const scale = el("div", "abs", L.OV);
    scale.style.cssText = "left:872px;top:820px;width:88px;";
    scale.innerHTML = `<div class="label" style="font-size:20px;color:rgba(18,24,32,.75);letter-spacing:.12em;margin-bottom:12px">${this.params.unit}</div>
      <div style="display:flex;gap:10px">
        <div class="bar" style="width:18px;height:340px;border-radius:9px;background:linear-gradient(0deg,#A9BCC8,#6F8492 30%,#5C6068 50%,#96623F 68%,#B8703F 84%,#ECC4A0);
          box-shadow:0 10px 24px rgba(38,56,70,.25),inset 0 0 0 1px rgba(255,255,255,.4);transform-origin:50% 100%"></div>
        <div style="position:relative;width:56px;height:340px;font:500 20px var(--mono);color:rgba(18,24,32,.78)">
          ${[40, 30, 20, 10, 0].map((v, i) => `<div style="position:absolute;left:0;top:${i * 85 - 12}px">${v}</div>`).join("")}</div></div>
      <div class="pk" style="position:absolute;left:-6px;top:0;width:30px;height:4px;border-radius:2px;background:var(--ink)"></div>`;
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:600px;top:1300px;";
    read.innerHTML = `<div class="pill" style="padding:12px 22px;gap:12px"><span style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.7)">PEAK</span>
      <span class="v" style="font:700 26px var(--mono);color:var(--ink)">0</span><span style="font:500 20px var(--mono);color:rgba(18,24,32,.7)">${this.params.unit}</span></div>`;
    return { cv, g: cv.getContext("2d"), img: null, wrap, ramp, RW, RH, scale, bar: scale.querySelector(".bar"), pk: scale.querySelector(".pk"), read, v: read.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    // mask the heat field to the cut-out of this frame
    const mu = `url("${L.cutUrl(k.ft)}")`; L.need(L.cutUrl(k.ft));
    if (s.wrap.dataset.m !== mu) { s.wrap.style.webkitMaskImage = mu; s.wrap.style.maskImage = mu; s.wrap.dataset.m = mu; }
    // contact blobs (world px): seat under him, thighs, backrest; they glow on in sequence and breathe
    const [hx] = k.head, dx = hx - 652;
    const B = [[735 + dx * 0.3, 1172, 140, 52, 1.0, 0.0], [600, 1156, 150, 44, 0.66, 0.06], [805, 1204, 70, 26, 0.72, 0.04], [796 + dx * 0.5, 1010, 50, 130, 0.82, 0.16], [480, 1116, 90, 42, 0.42, 0.12]];
    const g = s.g, im = g.createImageData(s.RW, s.RH), D = im.data;
    const amp = B.map(b => oCubic(clamp((lt - b[5]) / 0.36)) * (1 + 0.05 * Math.sin(lt * 9 + b[0])) * (1 - ex));
    const y0 = 210, y1 = 330, x0 = 70, x1 = 245, N = 7;     // only compute around the chair (field px)
    const sst = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const wx = x * 4 + 2, wy = y * 4 + 2;
      let v = 0;
      B.forEach((b, i) => { const ux = (wx - b[0]) / b[2], uy = (wy - b[1]) / b[3]; v += b[4] * amp[i] * Math.exp(-(ux * ux + uy * uy)); });
      v = clamp(v);
      if (v < 0.02) continue;
      // soft-banded value + thin isolines at band edges
      const f = v * N, fi = Math.floor(f), fr = f - fi;
      const q = (fi + sst(0.82, 1, fr)) / N;
      const c = s.ramp(q), o = (y * s.RW + x) * 4;
      const iso = 0;
      D[o] = lerp(c[0], 245, iso); D[o + 1] = lerp(c[1], 247, iso); D[o + 2] = lerp(c[2], 246, iso); D[o + 3] = c[3];
    }
    g.putImageData(im, 0, 0);
    s.wrap.style.opacity = "0.84";
    // sensor view: the man+chair cool and desaturate slightly so the heat reads
    const sv = oCubic(clamp(lt / 0.3)) * (1 - ex);
    if (sv > 0.01) L.cut(true, { filter: `saturate(${(1 - 0.55 * sv).toFixed(3)}) brightness(${(1 - 0.04 * sv).toFixed(3)})` });
    // scale bar + peak readout
    const si = oQuint(clamp((lt - 0.16) / 0.3)), so = iCubic(clamp((lt - (d - 0.2)) / 0.18));
    fx(s.scale, si * (1 - so), so * 6, `translateX(${((1 - si) * 40).toFixed(1)}px)`);
    s.bar.style.transform = `scaleY(${oCubic(clamp((lt - 0.2) / 0.3)).toFixed(3)})`;
    const pv = P.peak * oCubic(clamp((lt - 0.3) / 0.45)) * (1 + 0.03 * Math.sin(lt * 9));
    s.pk.style.top = (34 + 340 * (1 - pv / 40)).toFixed(1) + "px";
    s.pk.style.opacity = clamp((lt - 0.3) / 0.1).toFixed(3);
    txt(s.v, String(Math.round(pv)));
    const ri = oBack(clamp((lt - 0.5) / 0.24), 1.8);
    fx(s.read, clamp(ri) * (1 - so), 0, `translateY(${((1 - ri) * 20).toFixed(1)}px)`);
  },
});
