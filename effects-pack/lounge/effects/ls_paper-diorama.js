// Paper Diorama: the scene splits into layered paper cut-outs (wall, sideboard, sofa, him) with white paper edges
// and drop shadows, swaying in parallax like a diorama, then flattens back into the footage.
FX.def("ls_paper-diorama", {
  name: "Paper Diorama", cat: "camera",
  desc: "The shot splits into hand-cut paper layers (wall, sideboard, sofa and him), each with a white paper edge and a soft shadow on the layer behind, and they sway in parallax like a lamp-lit shadow-box diorama before flattening back into the footage.",
  use: "Storytelling, 'behind the scenes', craft or playful explainer moments, and any transition that should add depth to a locked-off shot.",
  needs: ["cut", "plate"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -15], ["pv-whoosh", 0.04, -22], ["paper", 0.12, -20, 0.3], ["pv-pad", 0.2, -25], ["paper", 0.92, -19, -0.3], ["pv-reverse", 0.96, -22]],
  setup(L) {
    const r = rng(616);
    const jag = (pts, amp) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 26)); for (let j = 0; j < n; j++) { const u = j / n;
        out.push([x0 + (x1 - x0) * u + (r() - .5) * amp * 0.6, y0 + (y1 - y0) * u + (r() - .5) * amp]); } }
      out.push(pts[pts.length - 1]); return out; };
    const poly = (edge, dy = 0) => `polygon(-60px 2100px, ${edge.map(p => `${p[0].toFixed(1)}px ${(p[1] + dy).toFixed(1)}px`).join(", ")}, 1140px 2100px)`;
    const mid = jag([[-60, 908], [40, 904], [480, 906], [940, 902], [1000, 880], [1140, 874]], 7);
    const sofa = jag([[-60, 1100], [150, 1094], [290, 1100], [600, 1092], [870, 1086], [960, 1058], [1140, 1030]], 8);
    const root = el("div", "abs", L.BG); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mkLayer = (edge) => {
      const g = el("div", "abs", root); g.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
      const wh = el("div", "abs", g); wh.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:#FBF6EC;clip-path:${poly(edge, -6)};`;
      const im = el("div", "abs", g); im.style.cssText = `left:0;top:0;width:1080px;height:1960px;background:url("${L.plateUrl}") 0 0/1080px 1920px no-repeat,#56664A;clip-path:${poly(edge)};filter:saturate(.9) contrast(1.05);`;
      return { g, wh };
    };
    const back = el("div", "abs", root); back.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/1080px 1920px;filter:saturate(.9) contrast(1.05);`;
    const M = mkLayer(mid), S = mkLayer(sofa);
    // him, as a paper cut-out with a white sticker edge
    const hg = el("div", "abs", root); hg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const per = el("div", "person", hg);
    // matte clean-up: drop the stray seat blob (bottom-left)
    const mc = document.createElement("canvas"); mc.width = 270; mc.height = 480; const mg = mc.getContext("2d");
    mg.fillStyle = "#fff"; mg.fillRect(0, 0, 270, 480); mg.filter = "blur(3px)"; mg.fillStyle = "#000"; mg.fillRect(-20, 436, 210, 80);
    const mu = mc.toDataURL();
    per.style.cssText += `;-webkit-mask-image:url(${mu});mask-image:url(${mu});-webkit-mask-size:100% 100%;mask-size:100% 100%;`;
    // paper fibre texture over everything
    const nc = document.createElement("canvas"); nc.width = nc.height = 256; const ng = nc.getContext("2d"), id = ng.createImageData(256, 256), rr = rng(99);
    for (let i = 0; i < id.data.length; i += 4) { const v = 200 + rr() * 55; id.data[i] = v; id.data[i + 1] = v * 0.97; id.data[i + 2] = v * 0.92; id.data[i + 3] = 255; }
    ng.putImageData(id, 0, 0);
    const tex = el("div", "abs", L.IF); tex.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url(${nc.toDataURL()});mix-blend-mode:multiply;`;
    L.need(L.plateUrl);
    return { root, back, M, S, hg, per, tex };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const e = Math.min(ioCubic(clamp(lt / 0.24)), 1 - ioCubic(clamp((lt - (d - 0.24)) / 0.22)));
    const on = e > 0.001;
    vis(s.root, on); vis(s.tex, on);
    if (!on) return;
    L.video({ hide: true }); L.plate(false); L.cut(false);
    L.person(s.per, k.ft);
    // parallax sway: deeper layers move less
    const ph = lt * 4.6;
    const sw = (amp, sh) => [amp * Math.sin(ph + sh) * e, (amp * 0.25) * Math.cos(ph * 0.8 + sh) * e];
    const m = sw(14, 0.4), so = sw(28, 0.9), h = sw(46, 1.4);
    s.M.g.style.transform = `translate(${m[0].toFixed(2)}px,${Math.max(0, m[1]).toFixed(2)}px)`;
    s.S.g.style.transform = `translate(${so[0].toFixed(2)}px,${Math.max(0, so[1]).toFixed(2)}px) rotate(${(0.25 * Math.sin(ph + 2) * e).toFixed(3)}deg)`;
    s.hg.style.transform = `translate(${h[0].toFixed(2)}px,${(h[1] - 6 * e).toFixed(2)}px) rotate(${(0.5 * Math.sin(ph + 1) * e).toFixed(3)}deg)`;
    s.hg.style.transformOrigin = "560px 1900px";
    const sh = (y, b, a) => `drop-shadow(0 ${(y * e).toFixed(1)}px ${(b * e).toFixed(1)}px rgba(20,10,3,${(a * e).toFixed(3)}))`;
    s.M.g.style.filter = sh(-12, 14, 0.55); s.S.g.style.filter = sh(-18, 20, 0.6);
    s.M.wh.style.opacity = e.toFixed(3); s.S.wh.style.opacity = e.toFixed(3);
    const wE = (5 * e).toFixed(2), wc = `rgba(251,246,236,${Math.min(1, e * 1.4).toFixed(3)})`;
    s.hg.style.filter = `drop-shadow(${wE}px 0 0 ${wc}) drop-shadow(-${wE}px 0 0 ${wc}) drop-shadow(0 ${wE}px 0 ${wc}) drop-shadow(0 -${wE}px 0 ${wc}) ${sh(18, 22, 0.55)}`;
    L.cam({ s: 1 + 0.06 * e, r: 0.6 * Math.sin(ph * 0.7) * e });
    s.tex.style.opacity = (0.35 * e).toFixed(3);
  },
});
