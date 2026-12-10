// Lenticular: the frame lifts into a ridged plastic lenticular card; as the card tilts, the view wipes lens by lens
// from the live colour shot to a bold ink-and-ivory close-up print, and back.
FX.def("rd_lenticular", {
  name: "Lenticular", cat: "frame",
  desc: "The frame lifts off into a ridged plastic lenticular card; as it tilts, a specular sheen rolls across the lenses and the picture wipes strip by strip from the live crimson shot to a bold ink-and-ivory close-up print, then back.",
  use: "Before/after, two moods or two looks of the same person: a tactile collectible-card flip between a colour and a graphic version.",
  needs: ["cut"],
  params: { word: "Noir", pitch: 24 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -18], ["pv-swipe", 0.2, -16, 0.4], ["pv-shimmer", 0.3, -23], ["pv-swipe", 0.62, -17, -0.4], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const P = this.params, PT = P.pitch, n = Math.ceil(1080 / PT);
    // backdrop behind the card: the studio itself, deep and soft
    const back = el("div", "abs", L.OV);
    back.style.cssText = "left:-40px;top:-40px;width:1160px;height:2000px;background-size:100% 100%;";
    const backShade = el("div", "abs", L.OV);
    backShade.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 70% at 50% 48%,rgba(20,0,4,.15),rgba(11,7,8,.72));";
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2400px;";
    const card = el("div", "abs", stage);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;overflow:hidden;background:#0B0708;";
    // VIEW A: the live footage
    const A = el("div", "abs", card);
    A.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    // VIEW B: ink + ivory close-up print
    const B = el("div", "abs", card);
    B.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(70% 46% at 50% 38%,#3A0A12 0%,#1A0509 55%,#0B0708 100%);";
    B.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:300px;text-align:center;font:italic 400 520px/1 var(--serif);letter-spacing:-.03em;color:#F2EDE3;white-space:nowrap">${P.word}</div>
      <div style="position:absolute;left:72px;top:262px;font:500 22px/1 var(--mono);letter-spacing:.3em;color:rgba(242,237,227,.6)">VIEW B · ENCRE</div>
      <div style="position:absolute;right:72px;top:262px;font:500 22px/1 var(--mono);letter-spacing:.3em;color:var(--champagne)">Nº 03</div>`;
    const bp = el("div", "person", B);
    bp.style.cssText += "transform-origin:538px 357px;transform:translate(0px,190px) scale(1.72);";
    const bInk = el("div", "abs", B);       // ink fade at the bottom of the print so the crop feels designed
    bInk.style.cssText = "left:0;top:1120px;width:1080px;height:800px;background:linear-gradient(180deg,rgba(11,7,8,0),rgba(11,7,8,.55) 35%,rgba(11,7,8,.96) 62%);";
    // lenses: grooves + rounded highlight per lens
    const ridge = el("div", "abs", card);
    ridge.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:repeating-linear-gradient(90deg,
      rgba(20,0,4,.42) 0px, rgba(20,0,4,.10) ${PT * 0.12}px, rgba(255,246,236,.10) ${PT * 0.32}px, rgba(255,246,236,0) ${PT * 0.55}px,
      rgba(20,0,4,.12) ${PT * 0.82}px, rgba(20,0,4,.42) ${PT}px);`;
    // specular line inside every lens, travelling with the tilt, strongest inside a moving band
    const spec = el("div", "abs", card);
    spec.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background-image:repeating-linear-gradient(90deg,
      rgba(255,246,236,0) 0px, rgba(255,246,236,0) ${PT * 0.4}px, rgba(255,246,236,.75) ${PT * 0.5}px, rgba(255,246,236,0) ${PT * 0.62}px, rgba(255,246,236,0) ${PT}px);
      -webkit-mask-image:linear-gradient(100deg,rgba(0,0,0,.18) 0%,rgba(0,0,0,.18) 30%,#000 45%,#000 55%,rgba(0,0,0,.18) 70%,rgba(0,0,0,.18) 100%);
      mask-image:linear-gradient(100deg,rgba(0,0,0,.18) 0%,rgba(0,0,0,.18) 30%,#000 45%,#000 55%,rgba(0,0,0,.18) 70%,rgba(0,0,0,.18) 100%);
      -webkit-mask-size:300% 100%;mask-size:300% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;`;
    // broad plastic sheen
    const sheen = el("div", "abs", card);
    sheen.style.cssText = "left:-700px;top:-300px;width:800px;height:2520px;mix-blend-mode:screen;background:linear-gradient(90deg,rgba(246,236,222,0),rgba(246,236,222,.10) 35%,rgba(246,236,222,.30) 50%,rgba(246,236,222,.10) 65%,rgba(246,236,222,0));";
    // printed card furniture (under the plastic) + bevel
    const furn = el("div", "abs", card);
    furn.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    furn.innerHTML = `<div class="ind" style="position:absolute;left:72px;top:1600px;font:500 22px/1 var(--mono);letter-spacing:.28em;color:var(--ivory);display:flex;align-items:center;gap:18px;white-space:nowrap">
        <span class="va">A</span><span style="position:relative;width:120px;height:2px;background:rgba(242,237,227,.3)"><span class="kn" style="position:absolute;top:-6px;left:0;width:14px;height:14px;border-radius:50%;background:var(--champagne);box-shadow:0 0 0 4px rgba(230,207,159,.18)"></span></span><span class="vb">B</span>
        <span style="margin-left:22px;color:rgba(242,237,227,.7)">LENTICULAR · 2 VIEWS</span></div>`;
    const bevel = el("div", "abs", card);
    bevel.style.cssText = "left:0;top:0;width:1080px;height:1920px;border-radius:inherit;box-shadow:inset 0 0 0 3px rgba(242,237,227,.42),inset 0 0 0 9px rgba(20,0,4,.25),inset 0 0 60px rgba(20,0,4,.35);";
    return { back, backShade, card, A, B, bp, ridge, spec, sheen, furn, bevel, n,
      kn: furn.querySelector(".kn"), va: furn.querySelector(".va"), vb: furn.querySelector(".vb") };
  },
  frame(k, L, s) {
    const P = this.params, PT = P.pitch, n = s.n, lt = k.lt;
    // card lift: in 0-0.22 s, back out over the last 0.2 s
    const e = Math.min(oExpo(clamp(lt / 0.24)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.2)) / 0.2)));
    const on = k.t >= k.t0 - 0.001 && e > 0.0005;
    [s.back, s.backShade, s.card].forEach(x => vis(x, on));
    if (!on) return;
    L.video({ hide: true });
    // view: 0 = A (live), 1 = B (print). A -> B -> A, each a tilt of the card.
    const q1 = ioCubic(clamp((lt - 0.18) / 0.26)), q2 = ioCubic(clamp((lt - 0.62) / 0.26));
    const th = q1 - q2;
    const drift = Math.sin(lt * 4.2) * 0.5;
    const rotY = (-8 + 16 * th + drift * 2) * e, rotX = (2.4 * Math.sin(lt * 3.1 + 0.6)) * e;
    const S = lerp(1, 0.8, e), ty = -14 * e;
    s.card.style.transform = `translateY(${ty.toFixed(1)}px) rotateY(${rotY.toFixed(3)}deg) rotateX(${rotX.toFixed(3)}deg) scale(${S.toFixed(4)})`;
    s.card.style.borderRadius = (34 * e / S).toFixed(1) + "px";
    s.card.style.boxShadow = `0 ${(70 * e).toFixed(0)}px ${(140 * e).toFixed(0)}px rgba(20,0,4,${(0.7 * e).toFixed(3)}), 0 ${(16 * e).toFixed(0)}px ${(40 * e).toFixed(0)}px rgba(20,0,4,${(0.5 * e).toFixed(3)})`;
    L.frameEl(s.back);
    fx(s.back, 1, 26 * e);
    s.back.style.filter += ` brightness(${(1 - 0.35 * e).toFixed(3)})`;
    fx(s.backShade, e);
    L.frameEl(s.A);
    L.person(s.bp);
    fx(s.bp, 1);
    s.bp.style.filter = "grayscale(1) sepia(.12) contrast(1.32) brightness(1.06) drop-shadow(0 30px 50px rgba(0,0,0,.6))";
    // lens-by-lens wipe: the flip front travels left -> right (perspective = each lens sees a different angle)
    const spread = 0.7;
    let path = "";
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1);
      const f = clamp(th * (1 + spread) - x * spread);
      const w = f * PT;
      if (w < 0.3) continue;
      const x1 = (i + 1) * PT, x0 = x1 - (f > 0.997 ? PT + 0.6 : w);
      path += `M${x0.toFixed(2)} 0H${x1.toFixed(2)}V1920H${x0.toFixed(2)}Z`;
    }
    vis(s.B, path !== "");
    if (path) s.B.style.clipPath = `path('${path}')`;
    // plastic: ridges, lens speculars, sheen
    const motion = Math.abs(Math.sin(th * Math.PI));
    fx(s.ridge, e * 0.95);
    s.spec.style.backgroundPosition = `${((th * 1.6 + lt * 0.4) * PT).toFixed(2)}px 0`;
    const mp = 100 - (th * 70 + lt * 25);
    s.spec.style.webkitMaskPosition = s.spec.style.maskPosition = `${mp.toFixed(1)}% 0`;
    fx(s.spec, e * (0.4 + 0.6 * motion));
    fx(s.sheen, e * (0.35 + 0.65 * motion), 0, `translateX(${(-200 + (th + lt * 0.5) * 1100).toFixed(1)}px) rotate(12deg)`);
    fx(s.furn, clamp((e - 0.5) * 2));
    fx(s.bevel, e);
    s.kn.style.left = (th * 106).toFixed(1) + "px";
    s.va.style.color = th < 0.5 ? "var(--ivory)" : "rgba(242,237,227,.4)";
    s.vb.style.color = th >= 0.5 ? "var(--champagne)" : "rgba(242,237,227,.4)";
  },
});
