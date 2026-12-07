// Bar Chart: a frosted chart card rises, seven bars spring up with counting values and one ember bar overtakes to win.
FX.def("bar-chart", {
  name: "Bar Chart", cat: "data",
  desc: "A frosted glass chart card rises beside him; seven bars spring up in a wave with live-counting values, then one ember bar surges past the rest and takes the crown.",
  use: "Growth, results and comparison beats: any 'look at the numbers' moment with one clear winner.",
  needs: [],
  params: { values: [42, 58, 51, 66, 73, 96, 61], labels: ["M", "T", "W", "T", "F", "S", "S"], win: 5 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-pop", 0.16, -21, -0.6], ["pv-pop2", 0.22, -21, -0.3], ["pv-pop3", 0.28, -21, 0], ["pv-pop", 0.34, -21, 0.3], ["pv-riser", 0.3, -24], ["pv-thump", 0.6, -13, 0.3], ["pv-chime", 0.62, -18, 0.3]],
  setup(L) {
    const vals = [42, 58, 51, 66, 73, 96, 61], labs = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:80px;top:1080px;width:880px;height:490px;border-radius:32px;background:rgba(14,14,16,.62);overflow:hidden;";
    card.innerHTML = `
      <div style="position:absolute;left:44px;top:38px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)">REACH · THIS WEEK</div>
      <div style="position:absolute;left:42px;top:70px;font:400 74px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">Up <i>and</i> up</div>
      <div style="position:absolute;right:44px;top:34px;text-align:right">
        <div class="tot" style="font:400 98px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">0.0M</div>
        <div class="dl" style="font:500 22px var(--mono);letter-spacing:.16em;color:var(--ember);margin-top:6px">▲ +0%</div></div>
      <div class="grid" style="position:absolute;left:44px;right:44px;top:200px;height:250px"></div>`;
    const grid = card.querySelector(".grid");
    // gridlines
    [0, 0.5, 1].forEach(g => { const ln = el("div", "abs", grid);
      ln.style.cssText = `left:0;right:0;top:${(210 - g * 150).toFixed(0)}px;height:1px;background:${g === 0 ? "rgba(242,237,227,.3)" : "rgba(242,237,227,.09)"};`; });
    const n = vals.length, colW = 792 / n, bw = 64;
    const bars = vals.map((v, i) => {
      const b = el("div", "abs", grid);
      b.style.cssText = `left:${(colW * i + (colW - bw) / 2).toFixed(1)}px;top:210px;width:${bw}px;height:200px;transform-origin:50% 100%;margin-top:-200px;border-radius:10px 10px 3px 3px;` +
        (i === 5 ? "background:linear-gradient(180deg,#FF7A45,#FF5A1F 40%,rgba(255,90,31,.55));box-shadow:0 0 40px rgba(255,90,31,.35);"
                 : "background:linear-gradient(180deg,rgba(242,237,227,.95),rgba(242,237,227,.4));");
      const val = el("div", "abs", grid);
      val.style.cssText = `left:${(colW * i).toFixed(1)}px;width:${colW.toFixed(1)}px;text-align:center;font:500 22px var(--mono);letter-spacing:.04em;color:${i === 5 ? "var(--ivory)" : "var(--muted)"};`;
      const lab = el("div", "abs", grid);
      lab.style.cssText = `left:${(colW * i).toFixed(1)}px;width:${colW.toFixed(1)}px;top:222px;text-align:center;font:500 20px var(--mono);letter-spacing:.18em;color:${i === 5 ? "var(--ember)" : "var(--faint)"};`;
      lab.textContent = labs[i];
      return { b, val, lab, v };
    });
    const crown = el("div", "abs", grid);
    crown.style.cssText = "padding:8px 14px;border-radius:999px;background:var(--ivory);color:var(--ink);font:700 20px var(--mono);letter-spacing:.12em;white-space:nowrap;box-shadow:0 10px 24px rgba(0,0,0,.4);";
    crown.textContent = "BEST DAY";
    return { card, bars, crown, tot: card.querySelector(".tot"), dl: card.querySelector(".dl"), colW };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ci = spring(lt, 0.78, 13), out = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(ci * 2.5), 1 - out), out * 8, `translateY(${((1 - ci) * 220 + out * 120).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    const H = 150;
    let sum = 0, wonH = 0;
    s.bars.forEach((o, i) => {
      const win = i === 5;
      let h;
      if (!win) {
        const sp = spring(lt - 0.12 - i * 0.045, 0.55, 17);
        h = (o.v / 100) * sp;
      } else {
        // winner: rises with the pack to ~60, then surges to 96
        const a = spring(lt - 0.12 - i * 0.045, 0.55, 17) * 0.6;
        const b = spring(lt - 0.5, 0.45, 15) * 0.36;
        h = a + b;
        wonH = h;
      }
      o.b.style.transform = `scaleY(${Math.max(0.001, h * H / 200).toFixed(4)})`;
      o.val.style.top = (210 - h * H - 32).toFixed(1) + "px";
      txt(o.val, String(Math.round(Math.max(0, h * 100))) + "K");
      o.val.style.opacity = clamp((lt - 0.14 - i * 0.045) / 0.1).toFixed(3);
      sum += Math.max(0, h * 100);
      // the rest dim slightly once the winner takes it
      if (!win) o.b.style.opacity = (1 - 0.35 * clamp((lt - 0.6) / 0.15)).toFixed(3);
    });
    txt(s.tot, (2.4 * oCubic(clamp((lt - 0.1) / 0.62))).toFixed(1) + "M");
    txt(s.dl, `▲ +${Math.round(clamp((lt - 0.1) / 0.6) * 248)}%`);
    // crown pill pops above the winner
    const cp = spring(lt - 0.66, 0.5, 18);
    const cx = s.colW * 5 + s.colW / 2;
    s.crown.style.left = (cx - 66).toFixed(1) + "px";
    s.crown.style.top = (210 - wonH * H - 64).toFixed(1) + "px";
    s.crown.style.opacity = (lt > 0.66 ? clamp(cp * 2) : 0).toFixed(3);
    s.crown.style.transform = `translateY(${((1 - cp) * 20).toFixed(1)}px) scale(${(0.6 + 0.4 * cp).toFixed(3)})`;
    s.bars[5].val.style.opacity = (lt > 0.66 ? 0 : +s.bars[5].val.style.opacity).toFixed(3);
  },
});
