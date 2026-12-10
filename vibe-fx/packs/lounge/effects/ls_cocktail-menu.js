// Cocktail Menu: a letterpress lounge menu card swings in beside him and lists three points like drinks, each with a
// dotted leader drawing out to its price and a tasting note, while an amber marker steps down the list.
FX.def("ls_cocktail-menu", {
  name: "Cocktail Menu", cat: "text",
  desc: "A cream letterpress cocktail menu swings in beside him; three points are served like drinks, each name setting in with a dotted leader running out to its price and a little tasting note, an amber marker stepping down the list.",
  use: "Three-part lists, options or pricing tiers, 'tonight's specials', a menu of ideas or any ranked set of picks.",
  needs: [],
  params: { house: "Lamp Hour", title: "Cocktails", note: "served after dark",
    items: [["The Hook", "12", "bitter open, sweet finish"], ["Slow Build", "14", "stirred, never rushed"], ["Big Finish", "16", "smoked, with a twist"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, -0.5], ["paper", 0.06, -19, -0.5], ["pv-tick", 0.3, -21, -0.4], ["pv-glass", 0.32, -24, -0.4], ["pv-tick", 0.46, -21, -0.4], ["pv-glass", 0.48, -24, -0.4], ["pv-tick2", 0.62, -20, -0.4], ["pv-chime", 0.66, -24, -0.4], ["pv-whoosh", 0.99, -19, -0.5]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:66px;top:392px;width:384px;height:790px;border-radius:5px;transform-origin:20% 100%;color:#2A1D12;
      background:radial-gradient(120% 70% at 10% 0%,rgba(255,250,240,.6),rgba(255,250,240,0) 60%),repeating-linear-gradient(90deg,rgba(120,90,50,.03) 0 1px,transparent 1px 3px),repeating-linear-gradient(0deg,rgba(120,90,50,.025) 0 1px,transparent 1px 4px),linear-gradient(180deg,#F5EDDD,#EADDC5);
      box-shadow:0 40px 70px rgba(20,10,3,.5),0 10px 22px rgba(20,10,3,.32),inset 0 0 0 1px rgba(42,29,18,.1),inset -30px -40px 80px rgba(120,80,40,.16);`;
    const lp = "text-shadow:0 1px 0 rgba(255,255,255,.55),0 -.5px 0 rgba(42,29,18,.25);";
    card.innerHTML = `<div style="position:absolute;inset:16px;border:1.5px solid rgba(42,29,18,.55);border-radius:3px"></div>
      <div style="position:absolute;inset:22px;border:.6px solid rgba(42,29,18,.3);border-radius:2px"></div>
      <div class="hd" style="position:absolute;left:0;right:0;top:52px;text-align:center">
        <div style="font:500 15px var(--mono);letter-spacing:.42em;color:rgba(42,29,18,.7);${lp}">${P.house.toUpperCase()}</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 6px">
          <i style="width:54px;height:1px;background:rgba(42,29,18,.45)"></i><i style="width:7px;height:7px;transform:rotate(45deg);border:1px solid rgba(42,29,18,.6)"></i><i style="width:54px;height:1px;background:rgba(42,29,18,.45)"></i></div>
        <div style="font:italic 400 82px/1 var(--serif);letter-spacing:-.015em;${lp}">${P.title}</div>
        <div style="font:500 14px var(--mono);letter-spacing:.32em;color:rgba(42,29,18,.55);margin-top:10px;text-transform:uppercase">${P.note}</div>
      </div>
      <div class="mk" style="position:absolute;left:30px;top:0;width:10px;height:10px;transform:rotate(45deg);background:#FF9A3C;box-shadow:0 0 10px rgba(255,154,60,.5)"></div>
      ${P.items.map((it, i) => `<div class="it" style="position:absolute;left:52px;right:44px;top:${266 + i * 166}px">
          <div style="display:flex;align-items:baseline;gap:10px">
            <span class="nm" style="font:400 44px/1 var(--serif);white-space:nowrap;letter-spacing:-.01em;${lp}">${it[0]}</span>
            <span class="ld" style="flex:1;height:2px;margin-bottom:8px;background:radial-gradient(circle,rgba(42,29,18,.55) 1px,transparent 1.4px) 0 0/8px 2px repeat-x;transform-origin:0 50%"></span>
            <span class="pr" style="font:400 40px/1 var(--serif);${lp}">${it[1]}</span></div>
          <div class="ds" style="font:italic 400 24px/1.2 var(--serif);color:rgba(42,29,18,.68);margin-top:10px">${it[2]}</div>
        </div>`).join("")}
      <div class="ft" style="position:absolute;left:0;right:0;bottom:46px;text-align:center;font:500 13px var(--mono);letter-spacing:.34em;color:rgba(42,29,18,.5)">EST. 1972 · NO. 07</div>`;
    const items = [...card.querySelectorAll(".it")].map(e => ({ e, nm: e.querySelector(".nm"), ld: e.querySelector(".ld"), pr: e.querySelector(".pr"), ds: e.querySelector(".ds") }));
    return { card, hd: card.querySelector(".hd"), mk: card.querySelector(".mk"), ft: card.querySelector(".ft"), items };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const cin = spring(lt, 0.66, 13), cout = iCubic(clamp((lt - (d - 0.19)) / 0.19));
    const x = (1 - cin) * -480 - cout * 520, r = (1 - cin) * -14 - 2 - cout * 10;
    s.card.style.transform = `translate(${x.toFixed(1)}px,${((1 - cin) * 40).toFixed(1)}px) rotate(${r.toFixed(2)}deg)`;
    s.card.style.opacity = (clamp(lt / 0.06) * (1 - cout)).toFixed(3);
    s.card.style.filter = cout > 0.02 ? `blur(${(cout * 6).toFixed(2)}px)` : "none";
    const ha = oCubic(clamp((lt - 0.1) / 0.22));
    s.hd.style.opacity = ha.toFixed(3); s.hd.style.transform = `translateY(${((1 - ha) * 14).toFixed(1)}px)`;
    s.ft.style.opacity = (oCubic(clamp((lt - 0.7) / 0.2)) * 0.9).toFixed(3);
    let mkY = 266 + 16, mkA = 0;
    s.items.forEach((it, i) => {
      const t0 = 0.28 + i * 0.16;
      const a = oCubic(clamp((lt - t0) / 0.18));
      it.nm.style.opacity = a.toFixed(3); it.nm.style.transform = `translateY(${((1 - oExpo(clamp((lt - t0) / 0.24))) * 18).toFixed(1)}px)`;
      it.ld.style.transform = `scaleX(${ioCubic(clamp((lt - t0 - 0.05) / 0.16)).toFixed(4)})`;
      const pa = clamp((lt - t0 - 0.16) / 0.1);
      it.pr.style.opacity = pa.toFixed(3); it.pr.style.transform = `translateY(${((1 - oBack(pa, 2)) * 10).toFixed(1)}px)`;
      const da = oCubic(clamp((lt - t0 - 0.1) / 0.18));
      it.ds.style.opacity = da.toFixed(3);
      if (lt > t0 - 0.04) { const m = ioCubic(clamp((lt - t0 + 0.04) / 0.12)); mkY = lerp(i ? 266 + (i - 1) * 166 + 16 : mkY, 266 + i * 166 + 16, m); mkA = 1; }
    });
    s.mk.style.top = mkY.toFixed(1) + "px";
    s.mk.style.opacity = (mkA * clamp((lt - 0.24) / 0.06)).toFixed(3);
  },
});
