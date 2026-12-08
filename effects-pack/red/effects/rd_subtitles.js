// Subtitles: film subtitles in serif; the same line switches language, track by track, while a CC selector tracks it.
FX.def("rd_subtitles", {
  name: "Subtitles", cat: "text",
  desc: "Cinema subtitles in a fine serif appear under him and the same line switches language, English to French to Italian, while a small CC track selector slides its champagne marker along.",
  use: "International audiences, 'in every language' jokes and fashion-film moods: makes any line feel like a foreign film.",
  needs: [],
  params: { lines: [["EN", "I was never here for <i>the view.</i>"], ["FR", "Je n’étais jamais là pour <i>la vue.</i>"], ["IT", "Non sono mai stato qui per <i>la vista.</i>"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.04, -20], ["pv-tick", 0.36, -19, -0.2], ["pv-tick", 0.66, -19, 0.2], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const shade = el("div", "abs", L.OV);
    shade.style.cssText = "left:0;top:1180px;width:1080px;height:520px;background:linear-gradient(180deg,rgba(20,0,4,0),rgba(20,0,4,.42) 45%,rgba(20,0,4,.5) 70%,rgba(20,0,4,0));";
    // cinema letterbox, top and bottom (top bar stays above the HUD)
    const lbT = el("div", "abs", L.OV), lbB = el("div", "abs", L.OV);
    lbT.style.cssText = "left:0;top:0;width:1080px;height:104px;background:#0B0708;transform-origin:50% 0";
    lbB.style.cssText = "left:0;top:1716px;width:1080px;height:204px;background:#0B0708;transform-origin:50% 100%";
    const sel = el("div", "abs", L.OV);
    sel.style.cssText = "left:0;width:1080px;top:1336px;display:flex;justify-content:center;";
    sel.innerHTML = `<div style="position:relative;display:flex;align-items:center;gap:26px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted)">
      <span style="border:1.5px solid var(--muted);border-radius:5px;padding:3px 7px 2px 9px;font-size:18px;color:var(--ivory)">CC</span>
      ${P.lines.map(l => `<span class="lg">${l[0]}</span>`).join("")}
      <span class="bar" style="position:absolute;bottom:-10px;left:0;width:30px;height:2px;background:var(--champagne)"></span></div>`;
    const lines = P.lines.map(l => { const d = el("div", "abs", L.OV);
      d.style.cssText = "left:0;width:1080px;top:1392px;text-align:center;white-space:nowrap;font:400 66px/1.2 var(--serif);letter-spacing:-.005em;color:var(--ivory);text-shadow:0 2px 18px rgba(20,0,4,.55)";
      d.innerHTML = l[1]; return d; });
    return { shade, lbT, lbB, sel, lines, lgs: [...sel.querySelectorAll(".lg")], bar: sel.querySelector(".bar") };
  },
  frame(k, L, s) {
    const n = s.lines.length;
    const starts = [0.04, 0.36, 0.66], hold = 0.3;
    const ea = k.env(0.2, 0.18);
    fx(s.shade, ea);
    const lb = k.env(0.24, 0.2, oExpo, ioCubic);
    s.lbT.style.transform = `scaleY(${lb.toFixed(4)})`; s.lbB.style.transform = `scaleY(${lb.toFixed(4)})`;
    fx(s.sel, ea, 0, `translateY(${((1 - k.inn(0.3, oExpo)) * 16).toFixed(1)}px)`);
    // which track is active, and a smooth position for the marker
    let act = 0; starts.forEach((t, i) => { if (k.lt >= t - 0.02) act = i; });
    let pos = 0; starts.forEach((t, i) => { if (i) pos += ioCubic(clamp((k.lt - (t - 0.04)) / 0.12)); });
    s.lgs.forEach((g, i) => { g.style.color = i === act ? "var(--ivory)" : "var(--muted)"; });
    const xs = s.lgs.map(g => g.offsetLeft), ws = s.lgs.map(g => g.offsetWidth);
    const i0 = Math.min(n - 1, Math.floor(pos)), i1 = Math.min(n - 1, i0 + 1), f = pos - Math.floor(pos);
    s.bar.style.left = lerp(xs[i0], xs[i1], f).toFixed(1) + "px";
    s.bar.style.width = (lerp(ws[i0], ws[i1], f) - 6).toFixed(1) + "px";
    // lines: each rolls up into place, then rolls up and out as the next arrives
    s.lines.forEach((d, i) => {
      const a = oQuint(clamp((k.lt - starts[i] - (i ? 0.05 : 0)) / 0.16));
      const end = i < n - 1 ? starts[i + 1] : k.d - 0.16;
      const b = iCubic(clamp((k.lt - end) / (i < n - 1 ? 0.08 : 0.16)));
      const y = (1 - a) * 26 - b * 18;
      const bl = (1 - a) * 8 + b * 6;
      fx(d, a * (1 - b), bl, `translateY(${y.toFixed(1)}px)`);
      vis(d, a * (1 - b) > 0.002);
    });
    // a quiet cinema crop: the image settles a little lower and tighter
    L.cam({ s: 1 + 0.02 * ioSine(ea), ox: 540, oy: 760 });
    L.video({ filter: `contrast(${(1 + 0.05 * ea).toFixed(3)}) saturate(${(1 - 0.06 * ea).toFixed(3)})` });
  },
});
