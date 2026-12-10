// Film Gate: the frame closes into a 16 mm film gate (rounded corners, soft gate edge) on black, with perforations,
// edge-print and a running frame counter in the margins; the picture weaves and flickers like projected film,
// a few dust specks pass, then the gate opens back to clean digital.
FX.def("sc_film-gate", {
  name: "Film Gate", cat: "frame",
  desc: "The frame closes into a 16 mm film gate with rounded corners and soft gate edges on black, perforations and edge-print running in the margins; the picture weaves, flickers and catches dust like projected film, then the gate opens back to digital.",
  use: "Nostalgia, 'shot on film' looks, memories, or to give a moment an analogue cinematic texture.",
  needs: [],
  params: { stock: "VIBE 7219" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -16, 0], ["record-stop", 0.02, -26, 0], ["pv-typing", 0.12, -26, 0], ["pv-tick2", 0.3, -24, 0], ["pv-tick2", 0.55, -24, 0], ["pv-reverse", 0.96, -20, 0]],
  setup(L) {
    const P = this.params;
    const hole = el("div", "abs", L.OV);
    hole.style.cssText = "left:0;top:0;width:1080px;height:1920px;border-radius:0;box-shadow:0 0 0 2400px #0D1115,inset 0 0 22px 6px rgba(13,17,21,.75),inset 0 0 3px 1px rgba(13,17,21,.9);";
    const mar = el("div", "abs", L.OV);
    mar.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    let perfs = "";
    for (let i = -1; i < 14; i++) perfs += `<rect x="1033" y="${i * 150}" width="32" height="50" rx="8" fill="#C9D0D3" opacity=".82"/>`;
    mar.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">
      <g class="pf">${perfs}</g>
      <g transform="translate(36 1200) rotate(-90)" font-family="Mono" font-size="20" letter-spacing="4" fill="rgba(245,247,246,.62)">
        <text class="ek" x="0" y="0">${P.stock}  ◆  16  ▸</text><text class="fc" x="380" y="0" fill="rgba(245,247,246,.85)">0000</text></g>
      <path d="M 22 300 l 9 -8 l 9 8 z" fill="var(--copper)"/></svg>`;
    const dust = el("div", "abs", L.OV);
    dust.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    dust.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><g class="ds" fill="rgba(18,22,26,.55)" stroke="rgba(18,22,26,.5)" stroke-width="1.6" stroke-linecap="round"></g></svg>`;
    return { hole, mar, pf: mar.querySelector(".pf"), fc: mar.querySelector(".fc"), dust, ds: dust.querySelector(".ds") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F;
    const gin = oExpo(clamp(lt / 0.28)), gout = ioCubic(clamp((lt - (d - 0.22)) / 0.2));
    const g = gin * (1 - gout);
    const on = g > 0.002;
    [s.hole, s.mar, s.dust].forEach(e => vis(e, on));
    if (!on) return;
    // gate rect (16 mm-ish rounded window), from full frame
    const G = [62, 108, 1018, 1590];
    const x0 = lerp(-40, G[0], g), y0 = lerp(-40, G[1], g), x1 = lerp(1120, G[2], g), y1 = lerp(1960, G[3], g);
    Object.assign(s.hole.style, { left: x0.toFixed(1) + "px", top: y0.toFixed(1) + "px", width: (x1 - x0).toFixed(1) + "px", height: (y1 - y0).toFixed(1) + "px", borderRadius: (44 * g).toFixed(1) + "px" });
    s.mar.style.opacity = clamp((g - 0.5) * 2).toFixed(3);
    L.wm(g > 0.5);
    // gate weave + flicker (pure function of the frame number)
    const r = rng(F * 7 + 3), wx = (Math.sin(k.t * 7.3) * 1.6 + (r() - 0.5) * 1.4) * g, wy = (Math.sin(k.t * 5.1 + 1) * 2.2 + (r() - 0.5) * 1.6) * g;
    L.cam({ s: 1 + 0.02 * g, x: wx, y: wy, ox: 540, oy: 960 });
    const fl = 1 + (r() - 0.5) * 0.06 * g;
    L.video({ filter: `brightness(${fl.toFixed(3)}) contrast(${(1 + 0.06 * g).toFixed(3)}) saturate(${(1 - 0.12 * g).toFixed(3)})` });
    L.grade({ grain: 1 + 1.4 * g, vignette: 1 + 0.6 * g });
    // perforations: intermittent pull-down (one pitch per projected frame) with a short blur-free step
    const fr = Math.floor(k.t * 24), ph = (k.t * 24) % 1, step = ph < 0.25 ? oCubic(ph / 0.25) : 1;
    s.pf.setAttribute("transform", `translate(0 ${(((fr + step) * 150) % 150 + wy).toFixed(1)})`);
    txt(s.fc, String(412 + fr - Math.floor(k.t0 * 24)).padStart(4, "0"));
    // dust: a few specks / a hair on some frames
    const rd = rng(F * 131 + 17); let h = "";
    if (lt > 0.2 && lt < d - 0.2) {
      const n = Math.floor(rd() * 3);
      for (let i = 0; i < n; i++) { const x = G[0] + 40 + rd() * 820, y = G[1] + 260 + rd() * 1100, rr = 1.5 + rd() * 3;
        h += rd() < 0.75 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}"/>` : `<path fill="none" d="M ${x.toFixed(0)} ${y.toFixed(0)} q ${(rd() * 30 - 15).toFixed(0)} ${(10 + rd() * 20).toFixed(0)} ${(rd() * 40 - 20).toFixed(0)} ${(30 + rd() * 30).toFixed(0)}"/>`; }
    }
    if (s.ds.dataset.h !== h) { s.ds.innerHTML = h; s.ds.dataset.h = h; }
  },
});
