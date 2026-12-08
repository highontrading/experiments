// Recipe Card: a lined index card slides in beside him with a handwritten recipe; the 'ingredients' are the steps of the
// idea, written out in ink, and each one is ticked off in order by a pencil, the last tick in amber.
FX.def("ls_recipe-card", {
  name: "Recipe Card", cat: "text",
  desc: "A worn, lined recipe card slides onto the scene with 'Recipe for…' handwritten across the top; the ingredients are the steps of the idea, and a pencil ticks them off one by one until the last box lands in amber.",
  use: "Step-by-step tips, formulas, 'here's the recipe for…' moments, checklists and how-to breakdowns.",
  needs: [],
  params: { title: "a great hook", meta: "SERVES 1 · READY IN 3 SEC", items: ["1 bold claim", "2 pinches of curiosity", "a dash of proof", "serve fast, no intro"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["paper", 0.04, -18, -0.4], ["pv-typing", 0.16, -25, -0.4], ["pv-tick", 0.4, -19, -0.4], ["pv-tick2", 0.52, -19, -0.4], ["pv-tick", 0.64, -19, -0.4], ["pv-pop2", 0.76, -17, -0.4], ["pv-whoosh", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:88px;top:1040px;width:620px;height:450px;transform-origin:30% 100%;border-radius:4px;color:#2B2219;
      background:linear-gradient(180deg,transparent 0 92px,rgba(255,154,60,.75) 92px 94.5px,transparent 94.5px),
        repeating-linear-gradient(180deg,transparent 0 51px,rgba(111,129,96,.38) 51px 52.5px),
        radial-gradient(90% 70% at 85% 90%,rgba(170,130,70,.16),rgba(170,130,70,0) 60%),
        radial-gradient(60% 50% at 10% 10%,rgba(255,255,255,.4),rgba(255,255,255,0) 70%),
        linear-gradient(170deg,#F7EFDF,#EDE0C6);
      background-position:0 0,0 108px,0 0,0 0,0 0;background-repeat:no-repeat,repeat-y,no-repeat,no-repeat,no-repeat;background-size:100% 100%,100% 100%,100% 100%,100% 100%,100% 100%;
      box-shadow:0 34px 60px rgba(20,10,3,.5),0 8px 18px rgba(20,10,3,.3),inset 0 0 0 1px rgba(43,34,25,.08),inset 0 0 40px rgba(170,130,70,.12);`;
    card.innerHTML = `<div style="position:absolute;left:44px;top:0;bottom:0;width:1.5px;background:rgba(255,154,60,.35)"></div>
      <div class="t" style="position:absolute;left:62px;top:22px;white-space:nowrap;font:400 54px/1 Hand;color:#2B2219">
        <span style="font:500 15px var(--mono);letter-spacing:.24em;color:rgba(43,34,25,.55);vertical-align:middle;margin-right:12px">RECIPE FOR</span>${P.title}</div>
      <div class="m" style="position:absolute;right:28px;top:100px;font:500 13px var(--mono);letter-spacing:.2em;color:rgba(43,34,25,.5)">${P.meta}</div>
      ${P.items.map((t, i) => `<div class="it" style="position:absolute;left:62px;top:${132 + i * 70}px;display:flex;align-items:flex-end;gap:18px">
          <svg width="40" height="40" viewBox="0 0 40 40" style="overflow:visible;flex:none"><path d="M4 6.5C11 5 24 4.6 33.5 5.4C34.6 13 34.4 25 33.6 33.8C24 34.6 13 34.8 5 34C4.2 25 4 14 4.6 6.4" fill="none" stroke="rgba(43,34,25,.7)" stroke-width="2" stroke-linecap="round"/>
            <path class="tk" d="M9 20.5C12 23 15 27 17 30.5C21 21 27 12 38 1" fill="none" stroke="${i === P.items.length - 1 ? "#FF9A3C" : "#3A4A2F"}" stroke-width="${i === P.items.length - 1 ? 4.2 : 3.4}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></svg>
          <span class="tx" style="font:400 46px/1 Hand;white-space:nowrap;color:#2B2219;padding-bottom:2px">${t}</span></div>`).join("")}`;
    const pencil = el("div", "abs", L.OV);
    pencil.style.cssText = "left:0;top:0;width:220px;height:16px;transform-origin:0 50%;";
    pencil.innerHTML = `<svg width="230" height="18" viewBox="0 0 230 18"><path d="M0 9L26 2.5V15.5Z" fill="#E7C9A0"/><path d="M0 9L8 7V11Z" fill="#3A2C22"/>
      <rect x="26" y="2.5" width="170" height="13" fill="#6F8160"/><rect x="26" y="2.5" width="170" height="4" fill="#8FA073"/><rect x="196" y="2" width="16" height="14" fill="#D9BC86"/><rect x="212" y="2" width="16" height="14" rx="3" fill="#B98A6A"/></svg>`;
    pencil.style.filter = "drop-shadow(6px 10px 6px rgba(20,10,3,.4))";
    const its = [...card.querySelectorAll(".it")].map(e => ({ e, tk: e.querySelector(".tk"), tx: e.querySelector(".tx") }));
    return { card, t: card.querySelector(".t"), m: card.querySelector(".m"), its, pencil };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const cin = spring(lt, 0.7, 13), cout = iCubic(clamp((lt - (d - 0.19)) / 0.19));
    const cx = (1 - cin) * -700 - cout * 760, cr = -3 + (1 - cin) * -9 - cout * 6;
    s.card.style.transform = `translate(${cx.toFixed(1)}px,${((1 - cin) * 50).toFixed(1)}px) rotate(${cr.toFixed(2)}deg)`;
    s.card.style.opacity = (clamp(lt / 0.06) * (1 - cout)).toFixed(3);
    // handwriting: each line is 'written' left to right (soft-edged reveal)
    const write = (e, t0, dur) => { const p = clamp((lt - t0) / dur);
      e.style.clipPath = `inset(-20px ${((1 - ioSine(p)) * 100).toFixed(2)}% -20px -20px)`; e.style.opacity = p > 0 ? "1" : "0"; };
    write(s.t, 0.1, 0.26);
    s.m.style.opacity = oCubic(clamp((lt - 0.3) / 0.15)).toFixed(3);
    const TK = [0.42, 0.54, 0.66, 0.78];
    s.its.forEach((it, i) => {
      write(it.tx, 0.16 + i * 0.06, 0.22);
      const p = clamp((lt - TK[i]) / 0.1);
      it.tk.style.strokeDashoffset = (1 - oCubic(p)).toFixed(4);
      it.tx.style.color = p >= 1 ? "rgba(43,34,25,.55)" : "#2B2219";
    });
    // pencil travels to each box as it ticks
    let px = 0, py = 0, pa = 0;
    const cardRot = cr * Math.PI / 180;
    const local = (x, y) => [88 + cx + (x - 186) * Math.cos(cardRot) - (y - 450) * Math.sin(cardRot) + 186, 1040 + (1 - cin) * 50 + (x - 186) * Math.sin(cardRot) + (y - 450) * Math.cos(cardRot) + 450];
    const tickPos = (i, p) => { const pts = [[9, 20.5], [17, 30.5], [38, 1]]; const a = p < 0.35 ? p / 0.35 : (p - 0.35) / 0.65, seg = p < 0.35 ? 0 : 1;
      return [62 + lerp(pts[seg][0], pts[seg + 1][0], a), 132 + i * 70 + lerp(pts[seg][1], pts[seg + 1][1], a)]; };
    let lx = 0, ly = 0;
    TK.forEach((t0, i) => { if (lt >= t0 - 0.06) { const p = clamp((lt - t0) / 0.1); const [x, y] = tickPos(i, p);
      if (lt < t0) { const [x0, y0] = i ? tickPos(i - 1, 1) : [x + 120, y + 60]; const m = ioCubic(clamp((lt - t0 + 0.06) / 0.06)); lx = lerp(x0, x, m); ly = lerp(y0, y, m); }
      else { lx = x; ly = y; } } });
    pa = clamp((lt - 0.34) / 0.06) * (1 - clamp((lt - 0.9) / 0.08)) * (1 - cout);
    if (lt < 0.36) { const [x, y] = tickPos(0, 0); lx = x + 120; ly = y + 60; }
    const [wx, wy] = local(lx, ly);
    s.pencil.style.transform = `translate(${wx.toFixed(1)}px,${(wy - 8).toFixed(1)}px) rotate(-38deg)`;
    s.pencil.style.opacity = pa.toFixed(3);
  },
});
