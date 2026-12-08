// Split the Bill: a bill-splitting card divides a total between three avatars with sliding amounts and a settled tick.
FX.def("ls_split-the-bill", {
  name: "Split the Bill", cat: "ui",
  desc: "A smoked-glass bill card slides up over his knee with the evening's total; three avatars pop in, the total bar splits into three sliding shares while each amount counts up, and an amber 'Settled' tick lands.",
  use: "Money, splitting costs, sharing credit or 'everyone pays their part' moments, and any point about dividing something fairly.",
  needs: [],
  params: { place: "Dinner at Lamp Hour", total: 186.40, people: ["AV", "MK", "JR"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19], ["pv-pop", 0.22, -21, -0.3], ["pv-pop2", 0.28, -21], ["pv-pop3", 0.34, -21, 0.3], ["pv-tick2", 0.5, -24], ["cash", 0.92, -22], ["pv-chime", 0.96, -20], ["pv-whip", 1.25, -20]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:108px;top:1118px;width:844px;height:368px;";
    const AV = [["#B4C29C", "#2B2219"], ["#E4D5BC", "#2B2219"], ["#6F8160", "#F6EEDF"]];
    w.innerHTML = `
      <div class="pl glass" style="position:absolute;inset:0;border-radius:32px;background:rgba(26,19,13,.66)"></div>
      <div style="position:absolute;left:40px;top:34px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)">Split the bill</div>
      <div class="pc" style="position:absolute;left:40px;top:64px;font:400 46px/1.1 var(--serif);color:var(--ivory)">${P.place.replace(/(\S+)$/, "<i>$1</i>")}</div>
      <div style="position:absolute;right:40px;top:34px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">TOTAL</div>
      <div class="tt" style="position:absolute;right:40px;top:60px;font:400 58px/1 var(--serif);color:var(--ivory)">$0.00</div>
      <div class="bar" style="position:absolute;left:40px;top:150px;width:764px;height:14px"></div>
      <div class="avs" style="position:absolute;left:40px;top:196px;width:764px;height:110px"></div>
      <div class="ok" style="position:absolute;right:40px;bottom:28px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--ivory)">
        <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="16" fill="#FF9A3C"/><path class="tk" d="M10 17.5 L15 22.5 L24.5 12" fill="none" stroke="#2B2219" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24" stroke-dashoffset="24"/></svg>Settled</div>`;
    const bar = w.querySelector(".bar"), avs = w.querySelector(".avs");
    const segs = [0, 1, 2].map(i => { const b = el("div", "abs", bar);
      b.style.cssText = `left:0;top:0;height:14px;border-radius:7px;background:${["#B4C29C", "#E4D5BC", "#6F8160"][i]};box-shadow:0 0 0 1px rgba(20,10,3,.25)`; return b; });
    const people = P.people.map((n, i) => { const c = el("div", "abs", avs);
      c.style.cssText = `left:${i * 254.7}px;top:0;width:254px;height:110px;display:flex;align-items:center;gap:18px;`;
      c.innerHTML = `<div class="a" style="width:76px;height:76px;border-radius:50%;flex:none;background:${AV[i][0]};color:${AV[i][1]};display:flex;align-items:center;justify-content:center;
          font:600 26px var(--sans);letter-spacing:.04em;box-shadow:0 0 0 3px rgba(26,19,13,.9),0 0 0 4px rgba(246,238,223,.25),0 10px 20px rgba(20,10,3,.45)">${n}</div>
        <div><div class="v" style="font:400 44px/1 var(--serif);color:var(--ivory)">$0</div>
        <div style="font:500 18px var(--mono);letter-spacing:.18em;color:var(--sage);margin-top:8px">1 / 3</div></div>`;
      return { c, a: c.querySelector(".a"), v: c.querySelector(".v") }; });
    return { w, pl: w.querySelector(".pl"), tt: w.querySelector(".tt"), segs, people, ok: w.querySelector(".ok"), tk: w.querySelector(".tk") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = clamp((lt - (d - 0.22)) / 0.22), exE = iCubic(ex);
    const cin = spring(lt, 0.72, 14);
    fx(s.w, clamp(cin * 1.5) * (1 - exE), exE * 6, `translateY(${((1 - cin) * 120 + exE * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * cin).toFixed(3)})`);
    // total counts up fast
    const tp = oCubic(clamp((lt - 0.06) / 0.3));
    txt(s.tt, "$" + fmt(P.total * tp, 2));
    // bar: one full bar, then splits into three shares with gaps sliding open
    const sp = ioCubic(clamp((lt - 0.4) / 0.36)), gap = 14 * sp, W = 764, seg = (W - 2 * gap) / 3;
    const grow = oExpo(clamp((lt - 0.12) / 0.3));
    s.segs.forEach((b, i) => { const x = sp > 0 ? i * (seg + gap) : i * W / 3, wd = sp > 0 ? seg : W / 3 + 1;
      b.style.left = (x * grow).toFixed(1) + "px"; b.style.width = (wd * grow).toFixed(1) + "px";
      b.style.borderRadius = sp > 0.02 ? "7px" : (i === 0 ? "7px 0 0 7px" : i === 2 ? "0 7px 7px 0" : "0"); });
    // avatars pop, amounts count to their share
    const share = P.total / 3;
    s.people.forEach((p, i) => { const a = spring(lt - 0.22 - i * 0.06, 0.5, 18);
      p.a.style.transform = `scale(${Math.max(0, a).toFixed(3)})`; p.c.style.opacity = clamp(a * 2).toFixed(3);
      const vp = oCubic(clamp((lt - 0.42 - i * 0.04) / 0.42));
      txt(p.v, "$" + fmt(share * vp, 2)); });
    // settled
    const op = clamp((lt - 0.9) / 0.12);
    s.ok.style.opacity = op.toFixed(3); s.ok.style.transform = `translateX(${((1 - oCubic(op)) * 16).toFixed(1)}px)`;
    s.tk.setAttribute("stroke-dashoffset", (24 * (1 - oCubic(clamp((lt - 0.94) / 0.16)))).toFixed(1));
  },
});
