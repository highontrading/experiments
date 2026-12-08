// Brew Ratio: a walnut pour-over ratio card slides in; a scale readout weighs the coffee (18 g) then the water (288 g)
// while two bars fill on the same scale, the water bar ticking through 16 equal parts, and the ratio lands on 1 : 16.
FX.def("cs_brew-ratio", {
  name: "Brew Ratio", cat: "data",
  desc: "A walnut pour-over card slides in beside him: a scale readout weighs 18 g of coffee, then 288 g of water as two bars fill on the same scale, the water bar ticking through sixteen equal parts, and the ratio lands on 1 : 16.",
  use: "Recipes, proportions, 'the formula', part-to-whole or 'one part X to N parts Y' explanations.",
  needs: [],
  params: { coffee: 18, ratio: 16, method: "V60 · 1 CUP" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0.5], ["pv-click", 0.14, -20, 0.4], ["pv-tick", 0.3, -22, 0.4], ["bubble", 0.38, -26, 0.4], ["pv-tick2", 0.62, -23, 0.4], ["pv-pop", 0.86, -16, 0.4], ["pv-whoosh", 1.0, -22, 0.6]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:596px;top:384px;width:380px;height:416px;border-radius:28px;overflow:hidden;
      background:linear-gradient(170deg,#33261B 0%,#241A12 55%,#1C140D 100%);border:1px solid rgba(244,235,221,.18);
      box-shadow:0 34px 80px rgba(24,12,4,.6),0 10px 24px rgba(24,12,4,.4),inset 0 1px 0 rgba(255,240,220,.12);`;
    // walnut grain
    const gc = document.createElement("canvas"); gc.width = 380; gc.height = 416; const gg = gc.getContext("2d"), r = rng(330);
    for (let i = 0; i < 70; i++) { const y = r() * 440; gg.strokeStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,220,170"},${(0.03 + r() * 0.04).toFixed(3)})`; gg.lineWidth = 0.6 + r() * 1.6;
      gg.beginPath(); gg.moveTo(0, y); for (let x = 0; x <= 436; x += 20) gg.lineTo(x, y + Math.sin(x * 0.012 + i) * 6 + Math.sin(x * 0.05 + i * 3) * 1.5); gg.stroke(); }
    const segs = Array.from({ length: P.ratio }, (_, i) => `<i style="position:absolute;top:0;bottom:0;left:${(i / P.ratio * 100).toFixed(3)}%;width:1px;background:rgba(23,17,12,.35)"></i>`).join("");
    card.innerHTML = `<div style="position:absolute;inset:0;background:url(${gc.toDataURL()});opacity:.9"></div>
      <div style="position:absolute;left:36px;right:36px;top:32px;display:flex;justify-content:space-between;align-items:center;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted)">
        <span>${P.method}</span><span class="st" style="color:var(--tan)">WEIGHING</span></div>
      <div style="position:absolute;left:36px;right:36px;top:70px;height:1px;background:rgba(244,235,221,.14)"></div>
      <div style="position:absolute;left:34px;top:90px;font:400 136px/1 var(--serif);letter-spacing:-.02em;color:var(--cream);white-space:nowrap">
        <span class="ra">1</span><span style="display:inline-block;color:var(--tan);padding:0 16px 0 14px">:</span><span class="rb">—</span></div>
      <div class="ul" style="position:absolute;left:36px;top:232px;height:3px;width:120px;border-radius:2px;background:var(--vermilion);transform-origin:0 50%"></div>
      <div style="position:absolute;left:36px;right:36px;top:262px">
        <div style="display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted)"><span>COFFEE</span><span class="cg" style="color:var(--cream)">0.0 g</span></div>
        <div style="position:relative;margin-top:10px;height:16px;border-radius:8px;background:rgba(244,235,221,.08);box-shadow:inset 0 1px 2px rgba(0,0,0,.4)">
          <div class="cb" style="position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(180deg,#A07A50,#7C5A38);box-shadow:inset 0 1px 0 rgba(255,230,190,.3)"></div></div>
        <div style="margin-top:22px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted)"><span>WATER</span><span class="wg" style="color:var(--cream)">0 g</span></div>
        <div style="position:relative;margin-top:10px;height:16px;border-radius:8px;background:rgba(244,235,221,.08);box-shadow:inset 0 1px 2px rgba(0,0,0,.4);overflow:hidden">
          <div class="wb" style="position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(180deg,#F7EFE2,#D9C7A8);box-shadow:inset 0 1px 0 rgba(255,255,255,.6)">
            <div class="sheen" style="position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.6),rgba(255,255,255,0))"></div></div>
          <div style="position:absolute;inset:0">${segs}</div></div>
      </div>`;
    const q = (c) => card.querySelector(c);
    return { card, ra: q(".ra"), rb: q(".rb"), ul: q(".ul"), cg: q(".cg"), cb: q(".cb"), wg: q(".wg"), wb: q(".wb"), st: q(".st"), sheen: q(".sheen") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const inP = spring(lt, 0.72, 15), outP = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const x = (1 - inP) * 300 + outP * 260;
    fx(s.card, clamp(lt / 0.1) * (1 - outP), (1 - clamp(inP)) * 6 + outP * 6,
      `translateX(${x.toFixed(1)}px) rotate(${((1 - inP) * 4 - outP * 2).toFixed(2)}deg)`);
    // coffee weighs 0.14..0.42, water pours 0.40..0.86
    const cp = Math.abs(ioCubic(clamp((lt - 0.14) / 0.28))), wp = Math.abs(ioSine(clamp((lt - 0.4) / 0.46)));
    const coffee = Math.abs(P.coffee * cp), water = Math.abs(P.coffee * P.ratio * wp);
    txt(s.cg, fmt(coffee, 1) + " g"); txt(s.wg, fmt(Math.round(water), 0) + " g");
    s.cb.style.width = (cp / P.ratio * 100).toFixed(3) + "%";
    s.wb.style.width = (wp * 100).toFixed(3) + "%";
    s.sheen.style.left = `calc(${(clamp((lt - 0.4) / 0.6) * 120 - 20).toFixed(1)}% - 30px)`;
    const ratio = wp > 0 ? water / P.coffee : 0;
    const landed = lt >= 0.86;
    txt(s.rb, wp <= 0 ? "—" : landed ? String(P.ratio) : fmt(ratio, ratio < 10 ? 1 : 0));
    txt(s.st, landed ? "READY" : wp > 0 ? "POURING" : "WEIGHING");
    s.st.style.color = landed ? "var(--cream)" : "var(--tan)";
    const bump = landed ? 1 + 0.06 * Math.exp(-(lt - 0.86) * 9) * Math.cos((lt - 0.86) * 22) : 1;
    s.rb.style.display = "inline-block"; s.rb.style.transformOrigin = "0 80%"; s.rb.style.transform = `scale(${bump.toFixed(4)})`;
    s.ul.style.transform = `scaleX(${oExpo(clamp((lt - 0.86) / 0.2)).toFixed(4)})`;
    s.ul.style.width = landed ? "236px" : "236px";
  },
});
