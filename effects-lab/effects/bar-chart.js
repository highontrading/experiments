// Bar Chart: a frosted chart card rises, seven bars spring up with counting values and one ember bar overtakes to win.
FX.def("bar-chart", {
  name: "Bar Chart", cat: "data",
  desc: "A frosted glass chart card rises beside them; seven bars spring up in a wave with live-counting values, then one ember bar surges past the rest and takes the crown.",
  use: "Growth, results and comparison beats: any 'look at the numbers' moment with one clear winner.",
  needs: [],
  // values: any count (about 3-12 bars), the largest fills the chart; labels: one per value; win: index of the ember bar;
  // title: *…* is set in italic; total: counts up from 0 (number with optional prefix/suffix); delta: % shown under the total
  params: { values: [42, 58, 51, 66, 73, 96, 61], labels: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"], win: 5, unit: "K",
    kicker: "REACH · THIS WEEK", title: "Up *and* up", total: "2.4M", delta: 248, crown: "BEST DAY" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-pop", 0.16, -21, -0.6], ["pv-pop2", 0.22, -21, -0.3], ["pv-pop3", 0.28, -21, 0], ["pv-pop", 0.34, -21, 0.3], ["pv-riser", 0.3, -24], ["pv-thump", 0.6, -13, 0.3], ["pv-chime", 0.62, -18, 0.3]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const vals = P.values.map(Number), labs = P.labels, win = Math.max(0, Math.min(vals.length - 1, Math.round(P.win)));
    const vmax = Math.max(...vals), SC = vmax > 0 ? vmax * 100 / 96 : 100;   // value at full chart height (100 for the defaults)
    const vdec = Math.max(0, ...vals.map(v => (String(v).split(".")[1] || "").length));   // decimals shown on the bar values
    const title = String(P.title).split("*").map((t, i) => i % 2 ? `<i>${esc(t)}</i>` : esc(t)).join("");
    const tm = String(P.total).match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/) || ["", String(P.total), "", ""];
    const tot = { pre: tm[1], n: +tm[2].replace(/,/g, "") || 0, dec: (tm[2].split(".")[1] || "").length, suf: tm[3], comma: tm[2].includes(",") };
    const totS = (v) => tot.pre + (tot.comma ? fmt(v, tot.dec) : v.toFixed(tot.dec)) + tot.suf;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:80px;top:1080px;width:880px;height:490px;border-radius:32px;background:rgba(14,14,16,.62);overflow:hidden;";
    card.innerHTML = `
      <div class="kick" style="position:absolute;left:44px;top:38px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)">${esc(P.kicker)}</div>
      <div class="ttl" style="position:absolute;left:42px;top:70px;font:400 74px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">${title}</div>
      <div style="position:absolute;right:44px;top:34px;text-align:right">
        <div class="tot" style="font:400 98px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">0.0M</div>
        <div class="dl" style="font:500 22px var(--mono);letter-spacing:.16em;color:var(--ember);margin-top:6px">▲ +0%</div></div>
      <div class="grid" style="position:absolute;left:44px;right:44px;top:200px;height:250px"></div>`;
    const grid = card.querySelector(".grid");
    // gridlines
    [0, 0.5, 1].forEach(g => { const ln = el("div", "abs", grid);
      ln.style.cssText = `left:0;right:0;top:${(210 - g * 150).toFixed(0)}px;height:1px;background:${g === 0 ? "rgba(242,237,227,.3)" : "rgba(242,237,227,.09)"};`; });
    const n = vals.length, colW = 792 / n, bw = Math.min(64, colW * 0.8);
    const bars = vals.map((v, i) => {
      const b = el("div", "abs", grid);
      b.style.cssText = `left:${(colW * i + (colW - bw) / 2).toFixed(1)}px;top:210px;width:${bw}px;height:200px;transform-origin:50% 100%;margin-top:-200px;border-radius:10px 10px 3px 3px;` +
        (i === win ? "background:linear-gradient(180deg,#FF7A45,#FF5A1F 40%,rgba(255,90,31,.55));box-shadow:0 0 40px rgba(255,90,31,.35);"
                 : "background:linear-gradient(180deg,rgba(242,237,227,.95),rgba(242,237,227,.4));");
      const val = el("div", "abs", grid);
      val.style.cssText = `left:${(colW * i).toFixed(1)}px;width:${colW.toFixed(1)}px;text-align:center;font:500 22px var(--mono);letter-spacing:.04em;color:${i === win ? "var(--ivory)" : "var(--muted)"};`;
      const lab = el("div", "abs", grid);
      lab.style.cssText = `left:${(colW * i).toFixed(1)}px;width:${colW.toFixed(1)}px;top:222px;text-align:center;font:500 20px var(--mono);letter-spacing:.18em;color:${i === win ? "var(--ember)" : "var(--faint)"};white-space:nowrap;`;
      lab.textContent = labs[i] == null ? "" : String(labs[i]);
      return { b, val, lab, v };
    });
    const crown = el("div", "abs", grid);
    crown.style.cssText = "padding:8px 14px;border-radius:999px;background:var(--ivory);color:var(--ink);font:700 20px var(--mono);letter-spacing:.12em;white-space:nowrap;box-shadow:0 10px 24px rgba(0,0,0,.4);";
    crown.textContent = String(P.crown);
    // longer texts shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const ttw = (t) => t.split("*").reduce((a, p, i) => a + tw((i % 2 ? "italic " : "") + "400 74px Serif", p, -0.74), 0);
    const fit = (e, base, w, wDef, maxW) => { const lim = Math.max(maxW, wDef); e.style.fontSize = w <= lim ? base + "px" : (base * lim / w).toFixed(2) + "px"; };
    const kick = card.querySelector(".kick"), ttl = card.querySelector(".ttl"), totE = card.querySelector(".tot");
    const fitAll = () => {
      fit(kick, 22, tw("500 22px Mono", String(P.kicker), 4.4), tw("500 22px Mono", "REACH · THIS WEEK", 4.4), 480);
      fit(ttl, 74, ttw(String(P.title)), ttw("Up *and* up"), 470);
      fit(totE, 98, tw("400 98px Serif", totS(tot.n), -1.96), tw("400 98px Serif", "2.4M", -1.96), 280);
      if (String(P.crown) !== "BEST DAY") { const cw = tw("700 20px Mono", String(P.crown), 2.4) + 28; s0.crownHalf = cw / 2; }
    };
    const s0 = { card, bars, crown, tot: totE, dl: card.querySelector(".dl"), colW, win, SC, totS, totF: tot, unit: String(P.unit), vdec, delta: +P.delta, crownHalf: 66, fitAll };
    return s0;
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const ci = spring(lt, 0.78, 13), out = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(ci * 2.5), 1 - out), out * 8, `translateY(${((1 - ci) * 220 + out * 120).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    const H = 150;
    let sum = 0, wonH = 0;
    s.bars.forEach((o, i) => {
      const win = i === s.win;
      let h;
      if (!win) {
        const sp = spring(lt - 0.12 - i * 0.045, 0.55, 17);
        h = (o.v / s.SC) * sp;
      } else {
        // winner: rises with the pack to 62.5% of its value, then surges to its full value (60 -> 96 by default)
        const hw = o.v / s.SC;
        const a = spring(lt - 0.12 - i * 0.045, 0.55, 17) * (hw * 0.625);
        const b = spring(lt - 0.5, 0.45, 15) * (hw * 0.375);
        h = a + b;
        wonH = h;
      }
      o.b.style.transform = `scaleY(${Math.max(0.001, h * H / 200).toFixed(4)})`;
      o.val.style.top = (210 - h * H - 32).toFixed(1) + "px";
      const vv = Math.max(0, h * s.SC);
      txt(o.val, (s.vdec ? vv.toFixed(s.vdec) : String(Math.round(vv))) + s.unit);
      o.val.style.opacity = clamp((lt - 0.14 - i * 0.045) / 0.1).toFixed(3);
      sum += Math.max(0, h * s.SC);
      // the rest dim slightly once the winner takes it
      if (!win) o.b.style.opacity = (1 - 0.35 * clamp((lt - 0.6) / 0.15)).toFixed(3);
    });
    const T = s.totF;
    txt(s.tot, s.totS(T.n * oCubic(clamp((lt - 0.1) / 0.62))));
    txt(s.dl, `▲ +${Math.round(clamp((lt - 0.1) / 0.6) * s.delta)}%`);
    // crown pill pops above the winner
    const cp = spring(lt - 0.66, 0.5, 18);
    const cx = s.colW * s.win + s.colW / 2;
    s.crown.style.left = clamp(cx - s.crownHalf, -20, 812 - 2 * s.crownHalf).toFixed(1) + "px";
    s.crown.style.top = (210 - wonH * H - 64).toFixed(1) + "px";
    s.crown.style.opacity = (lt > 0.66 ? clamp(cp * 2) : 0).toFixed(3);
    s.crown.style.transform = `translateY(${((1 - cp) * 20).toFixed(1)}px) scale(${(0.6 + 0.4 * cp).toFixed(3)})`;
    s.bars[s.win].val.style.opacity = (lt > 0.66 ? 0 : +s.bars[5].val.style.opacity).toFixed(3);
  },
});
