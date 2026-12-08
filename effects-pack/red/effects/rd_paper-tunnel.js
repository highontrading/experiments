// Paper Tunnel: layered crimson paper-cut arches stack in behind him and recede into a deep oxblood corridor.
FX.def("rd_paper-tunnel", {
  name: "Paper Tunnel", cat: "decor",
  desc: "Layer after layer of hand-cut crimson paper arches slides in behind him, each casting a soft shadow on the next, forming a corridor that recedes into deep oxblood with a faint champagne glow at its end, then folds away past the camera.",
  use: "Dreamy intros, portals, 'step inside' and fashion-set moments: instant handmade set design behind any cut-out.",
  needs: ["cut"],
  params: { layers: 9 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.05, -18, -0.3], ["paper", 0.15, -20, 0.3], ["pv-pad", 0.2, -22], ["pv-reverse", 0.96, -19]],
  setup(L) { return {}; },
  frame(k, L, s) {
    L.cut(true);
    const cb = L.cb;
    const N = this.params.layers;
    const VX = 540, VY = 1560;                 // arches stand on the paper seam and converge toward it
    const SEAM = 1572;
    const ex = k.out(0.26, iCubic);
    const drift = 1 + 0.05 * ioSine(k.p);      // slow push into the corridor
    // tonal reds: nearest layer matches the wall, deepest is oxblood
    const col = (i) => { const u = i / (N - 1); const a = [142, 28, 40], b = [36, 5, 10];
      return `rgb(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))})`; };
    // the void at the end of the corridor (only where the arches will be)
    const first = clamp(k.lt / 0.12);
    if (first <= 0) return;
    cb.save();
    cb.beginPath(); cb.rect(0, 0, 1080, SEAM); cb.clip();
    // draw from the deepest layer to the nearest
    for (let i = N - 1; i >= 0; i--) {
      // entrance: nearest layers arrive first, from beyond the camera (big) down to their place
      const a = spring(k.lt - 0.02 - (N - 1 - i) * 0.0 - i * 0.035, 0.78, 15);
      const o = clamp((ex * 1.25) - (N - 1 - i) * 0.03);              // exit: deepest first, flying out past camera
      if (a <= 0.001) continue;
      const sc0 = Math.pow(0.8, i) * drift;
      const sc = sc0 * (1 + (1 - a) * 1.4) * (1 + iCubic(o) * 2.5);
      const op = clamp(a * 2.2) * (1 - clamp(o * 1.6));
      if (op <= 0.003) continue;
      // arch hole (in layer space: width 940, legs from the seam up to y = VY - 1080, semicircle top)
      const hw = 470 * sc, top = VY - 900 * sc, cx = VX;
      cb.save();
      cb.globalAlpha = op;
      cb.beginPath();
      cb.rect(0, 0, 1080, SEAM + 40);
      cb.moveTo(cx - hw, VY + 40);
      cb.lineTo(cx - hw, top + hw);
      cb.arc(cx, top + hw, hw, Math.PI, 0, false);
      cb.lineTo(cx + hw, VY + 40);
      cb.closePath();
      cb.shadowColor = "rgba(18,0,4,.62)"; cb.shadowBlur = 38; cb.shadowOffsetX = 0; cb.shadowOffsetY = 14;
      cb.fillStyle = col(i);
      cb.fill("evenodd");
      cb.shadowColor = "transparent";
      // paper grain: a soft light falloff across the sheet (lit from top-left)
      const g = cb.createLinearGradient(0, 0, 1080, 1560);
      g.addColorStop(0, "rgba(255,230,220,.08)"); g.addColorStop(1, "rgba(20,0,4,.12)");
      cb.fillStyle = g; cb.fill("evenodd");
      // cut edge highlight: a hairline on the inner edge
      cb.beginPath();
      cb.moveTo(cx - hw, VY + 40); cb.lineTo(cx - hw, top + hw); cb.arc(cx, top + hw, hw, Math.PI, 0, false); cb.lineTo(cx + hw, VY + 40);
      cb.lineWidth = 1.6;
      cb.strokeStyle = i === N - 1 ? `rgba(230,207,159,${(0.85).toFixed(3)})` : "rgba(255,226,214,.22)";
      cb.stroke();
      cb.restore();
      // the deepest arch: a faint champagne glow inside it
      if (i === N - 1) {
        const rg = cb.createRadialGradient(cx, top + hw * 1.4, 0, cx, top + hw * 1.4, hw * 2.2);
        rg.addColorStop(0, `rgba(230,207,159,${(0.32 * op).toFixed(3)})`); rg.addColorStop(1, "rgba(230,207,159,0)");
        cb.fillStyle = rg; cb.fillRect(cx - hw * 2.2, top - hw, hw * 4.4, VY - top + hw * 2);
      }
    }
    cb.restore();
    // the corridor's inner floor shadow along the seam
    const fa = k.env(0.25, 0.22);
    const sg = cb.createLinearGradient(0, SEAM - 40, 0, SEAM + 30);
    sg.addColorStop(0, "rgba(18,0,4,0)"); sg.addColorStop(0.6, `rgba(18,0,4,${(0.4 * fa).toFixed(3)})`); sg.addColorStop(1, "rgba(18,0,4,0)");
    cb.fillStyle = sg; cb.fillRect(0, SEAM - 40, 1080, 70);
  },
});
