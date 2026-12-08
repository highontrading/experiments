// Opening Credits: two widely tracked film credit cards dissolve in and out over the shot while the picture
// settles into a quieter, filmic grade and the camera creeps in.
FX.def("rd_opening-credits", {
  name: "Opening Credits", cat: "text",
  desc: "Two widely spaced film credit cards (a studio presents, then a film by) dissolve in from soft focus over the shot, their tracking slowly drawing in while the picture settles into a quiet filmic grade.",
  use: "Openers, intros and 'main character' moments: makes any clip feel like the first minute of a feature film.",
  needs: [],
  params: { studio: "Rouge Noir Pictures", presents: "presents", by: "a film by", name: "Léon Valois" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-pad", 0.0, -20], ["pv-glow", 0.04, -21], ["pv-shimmer", 0.56, -21]],
  setup(L) {
    const P = this.params;
    const shade = el("div", "abs", L.OV);
    shade.style.cssText = "left:0;top:1000px;width:1080px;height:920px;background:linear-gradient(180deg,rgba(14,0,3,0) 0%,rgba(14,0,3,.42) 45%,rgba(14,0,3,.55) 100%);";
    const mk = (html) => { const d = el("div", "abs", L.OV);
      d.style.cssText = "left:0;width:1080px;top:1356px;text-align:center;white-space:nowrap;color:var(--ivory);"; d.innerHTML = html; return d; };
    const c1 = mk(`<div class="tr" style="font:400 46px/1 var(--serif);text-transform:uppercase;"></div>
      <div style="font:italic 400 40px/1 var(--serif);color:var(--bone);margin-top:26px">${P.presents}</div>`);
    c1.querySelector(".tr").textContent = P.studio;
    const c2 = mk(`<div style="font:italic 400 38px/1 var(--serif);color:var(--bone);margin-bottom:26px">${P.by}</div>
      <div class="tr" style="font:400 74px/1 var(--serif);text-transform:uppercase;"></div>`);
    c2.querySelector(".tr").textContent = P.name;
    c2.style.top = "1318px";
    return { shade, c1, c2, t1: c1.querySelector(".tr"), t2: c2.querySelector(".tr") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // card 1: 0.02 -> 0.58, card 2: 0.52 -> end
    const card = (e, tr, a0, a1, b0, b1, sp0, sp1) => {
      const a = ioSine(clamp((lt - a0) / (a1 - a0))), b = ioCubic(clamp((lt - b0) / (b1 - b0)));
      const o = a * (1 - b);
      const drift = clamp((lt - a0) / (b1 - a0));
      fx(e, o, (1 - a) * 10 + b * 8, `translateY(${((1 - a) * 8 - b * 6).toFixed(1)}px)`);
      tr.style.letterSpacing = `${lerp(sp0, sp1, oCubic(drift)).toFixed(4)}em`;
      tr.style.marginLeft = tr.style.letterSpacing;      // keep tracked caps optically centred
      vis(e, o > 0.002);
    };
    card(s.c1, s.t1, 0.0, 0.2, 0.46, 0.62, 0.62, 0.44);
    card(s.c2, s.t2, 0.56, 0.78, d - 0.16, d, 0.48, 0.34);
    // filmic grade: a touch darker and quieter, a stronger vignette; the camera creeps in
    const e = k.env(0.3, 0.24, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.16 * e).toFixed(3)}) saturate(${(1 - 0.18 * e).toFixed(3)}) contrast(${(1 + 0.05 * e).toFixed(3)})` });
    s.shade.style.opacity = e.toFixed(3);
    L.grade({ vignette: 1 + 0.5 * e, grain: 1 + 0.6 * e });
    L.cam({ s: 1 + 0.035 * ioSine(clamp(lt / d)) * (1 - k.out(0.2, ioCubic)), oy: 1000, ox: 540 });
  },
});
