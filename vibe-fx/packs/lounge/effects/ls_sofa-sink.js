// Sofa Sink: the velvet seat turns to quicksand. He slowly sinks into the cushion (the surface dimples, a rim of velvet
// bulges and soft rings spread through the nap), then springs back up with an overshoot and settles.
FX.def("ls_sofa-sink", {
  name: "Sofa Sink", cat: "person",
  desc: "The sage velvet seat turns to quicksand: he slowly sinks into the cushion up to his chest while the nap dimples and ripples around him, then he pops back up with a spring and settles as if nothing happened.",
  use: "Comfort-zone jokes, 'I got too comfortable', procrastination, cosy-content moments or any 'sinking feeling' beat.",
  needs: ["cut", "plate"],
  params: { depth: 250 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -22, 0], ["pv-riser", 0.04, -24, 0], ["bubble", 0.4, -24, 0.1], ["pv-whip", 0.7, -18, 0], ["pv-pop3", 0.76, -16, 0], ["pv-thump", 0.84, -18, 0]],
  setup(L) {
    const occ = el("div", "abs", L.IF);
    occ.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    return { occ, cv, g: cv.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, D = this.params.depth;
    // depth curve: slow accelerating sink, a breath at the bottom, spring pop with overshoot, settle by t1
    const sink = ioCubic(clamp((lt - 0.02) / 0.62));
    const wob = lt > 0.6 && lt < 0.74 ? Math.sin((lt - 0.6) * 40) * 6 * (1 - (lt - 0.6) / 0.14) : 0;
    const pop = spring(lt - 0.72, 0.48, 19);
    let dy = D * sink * (1 - pop) + wob * (1 - pop);
    dy *= 1 - clamp((lt - (d - 0.06)) / 0.06);
    const act = lt < d;
    if (!act) { vis(s.occ, false); s.g.clearRect(0, 0, W, H); return; }
    L.plate(true); L.video({ hide: true });
    // squash a touch while pressed down, stretch on the pop
    const st = 1 + 0.025 * clamp(-dy / 40) - 0.012 * clamp(dy / D);
    L.cut(true, { transform: `translateY(${dy.toFixed(1)}px) scaleY(${st.toFixed(4)})` });
    // velvet surface line: base at the seat, dimpled where he goes in, bulging rim either side
    const depth = clamp(dy / D);
    const base = lerp(1940, 1462, ioCubic(clamp(dy / 80)));
    const surf = (x) => {
      const inBody = Math.exp(-Math.pow((x - 650) / 260, 2));
      const rimL = Math.exp(-Math.pow((x - 330) / 70, 2)), rimR = Math.exp(-Math.pow((x - 990) / 80, 2));
      return base + 22 * depth * inBody - 34 * depth * (rimL + rimR);
    };
    const pts = [];
    for (let x = -10; x <= 1090; x += 20) pts.push([x, surf(x)]);
    const occA = dy > 0.5 ? 1 : 0;
    vis(s.occ, occA > 0.001);
    if (occA > 0.001) {
      L.need(L.plateUrl);
      if (!s.occ.dataset.u) { s.occ.style.backgroundImage = `url("${L.plateUrl}")`; s.occ.dataset.u = 1; }
      s.occ.style.clipPath = `polygon(${pts.map(p => `${p[0]}px ${p[1].toFixed(1)}px`).join(",")},1090px 1930px,-10px 1930px)`;
      s.occ.style.opacity = occA.toFixed(3);
      // the bulging rim lifts the velvet a little
      s.occ.style.filter = `brightness(${(1 + 0.05 * depth).toFixed(3)})`;
    }
    // shading: shadow on him just above the surface, a light catch on the rim, rings spreading through the nap
    const g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (occA > 0.001) {
      g.save();
      // contact shadow (sits above the occluder edge, on his body)
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      pts.forEach(p => g.lineTo(p[0], p[1])); pts.slice().reverse().forEach(p => g.lineTo(p[0], p[1] - 46));
      g.closePath();
      const sg = g.createLinearGradient(0, base - 50, 0, base + 4);
      sg.addColorStop(0, "rgba(20,12,6,0)"); sg.addColorStop(1, `rgba(20,12,6,${(0.42 * occA).toFixed(3)})`);
      g.fillStyle = sg; g.fill();
      // rim highlight along the surface
      g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] + 3) : g.moveTo(p[0], p[1] + 3));
      g.strokeStyle = `rgba(214,226,190,${(0.45 * occA * (0.4 + 0.6 * depth)).toFixed(3)})`; g.lineWidth = 5; g.filter = "blur(3px)"; g.stroke();
      g.filter = "none";
      // ripples in the velvet (ellipses in perspective, clipped to below the surface)
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1] + 6); pts.forEach(p => g.lineTo(p[0], p[1] + 6)); g.lineTo(1090, 1930); g.lineTo(-10, 1930); g.closePath(); g.clip();
      for (let i = 0; i < 4; i++) {
        const ph = ((lt * 1.4 + i * 0.25) % 1), rr = 120 + ph * 520;
        const a = Math.sin(Math.PI * ph) * 0.09 * occA * (lt < 0.74 ? 1 : 1 - clamp((lt - 0.74) / 0.2));
        g.beginPath(); g.ellipse(650, base + 20, rr, rr * 0.16, 0, 0, Math.PI * 2);
        g.filter = "blur(4px)"; g.strokeStyle = `rgba(206,220,180,${a.toFixed(3)})`; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.ellipse(650, base + 28, rr, rr * 0.16, 0, 0, Math.PI * 2);
        g.strokeStyle = `rgba(28,36,22,${(a * 1.5).toFixed(3)})`; g.lineWidth = 10; g.stroke(); g.filter = "none";
      }
      g.restore();
    }
  },
});
