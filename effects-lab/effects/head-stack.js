// Head Stack: copies of his head spring out of the top of his head and stack into a swaying totem, then drop back in.
FX.def("head-stack", {
  name: "Head Stack", cat: "person",
  desc: "Three time-offset copies of their head pop out of the top of their head one by one and balance in a gently swaying totem, then collapse back down into them.",
  use: "Overthinking, 'big brain' or multiple-personality beats: anything that says 'more of me' with a wink.",
  needs: ["cut", "head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.05, -16, 0], ["pv-pop2", 0.13, -16, -0.2], ["pv-pop3", 0.21, -15, 0.2], ["pv-tick2", 0.5, -22], ["pv-reverse", 0.96, -19]],
  setup(L) {
    // DOM order: top copy first so each lower head covers the neck of the one above it
    const heads = [2, 1, 0].map(i => { const d = el("div", "person", L.IB); d.dataset.i = i; return d; }).reverse();
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "width:0;height:0;";
    lab.innerHTML = `<div class="ln" style="position:absolute;left:0;top:0;width:2px;background:var(--hair)"></div>
      <div class="tk" style="position:absolute;left:-7px;width:16px;height:2px;background:var(--hair)"></div>
      <div class="tx" style="position:absolute;left:26px;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:12px"><span class="dot" style="width:9px;height:9px"></span><span class="n">×1</span></div>
      <div class="sb" style="position:absolute;left:26px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap">HEADS STACKED</div>`;
    return { heads, lab, ln: lab.querySelector(".ln"), tk: lab.querySelector(".tk"), tx: lab.querySelector(".tx"), n: lab.querySelector(".n"), sb: lab.querySelector(".sb") };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");
    const [hx, ht, hw, chin] = k.head;
    const H0 = chin - ht;                       // live head height
    const out = k.out(0.22, iCubic);
    const scales = [0.7, 0.55, 0.43], over = 0.3;   // each copy's chin hides behind the head below
    const frames = [Math.max(0, k.ft - 4), Math.min(SN1, 300 + Math.round(k.lt * 14)), Math.max(0, k.ft - 9)];
    const xoff = [-10, 16, -6];
    let baseTop = ht, baseH = H0, baseX = hx;
    let topY = ht, cnt = 1;
    s.heads.forEach((d, i) => {
      const f = frames[i], tr = L.track(f), [cx, top, hwf, chf] = tr.head;
      const hf = chf - top;
      const sc = scales[i] * H0 / hf;
      const tgtH = hf * sc;
      // stacked position (chin tucked under the crown of the head below)
      const sp = spring(k.lt - 0.04 - i * 0.08, 0.5, 16);
      const tgtTop = baseTop - tgtH * (1 - over) + 6;
      // sway grows toward the top
      const sw = Math.sin(k.lt * 5.2 + i * 0.9) * (i + 1) * 5 * clamp((k.lt - 0.25) / 0.3);
      const rot = Math.sin(k.lt * 5.2 + i * 0.9 + 0.6) * (i + 1) * 1.3 * clamp((k.lt - 0.25) / 0.3) + (1 - sp) * (i % 2 ? 9 : -9);
      const tgtX = baseX + xoff[i] + sw;
      // emerge from inside the live head: start at the live head, small
      const p = sp * (1 - out);
      const y = lerp(ht + H0 * 0.25, tgtTop, p), x = lerp(hx, tgtX, p), scl = sc * lerp(0.45, 1, clamp(p));
      d.style.clipPath = `ellipse(${(hwf * 2.1).toFixed(1)}px ${(hf * 0.62).toFixed(1)}px at ${cx.toFixed(1)}px ${(top + hf * 0.45).toFixed(1)}px)`;
      d.style.transformOrigin = `${cx.toFixed(1)}px ${top.toFixed(1)}px`;
      d.style.transform = `translate(${(x - cx).toFixed(1)}px,${(y - top).toFixed(1)}px) rotate(${(rot * (1 - out)).toFixed(2)}deg) scale(${scl.toFixed(4)})`;
      const vis0 = k.lt > 0.04 + i * 0.08;
      d.style.opacity = vis0 ? clamp(p * 2.2).toFixed(3) : "0";
      d.style.filter = `brightness(${(0.97 - i * 0.05).toFixed(2)}) drop-shadow(0 ${(14 - i * 3)}px 16px rgba(0,0,0,.6)) blur(${((1 - clamp(p * 1.6)) * 5 + out * 4).toFixed(2)}px)`;
      L.person(d, f);
      baseTop = tgtTop; baseH = tgtH; baseX = tgtX - sw * 0.4;
      if (vis0) { topY = Math.min(topY, y); cnt++; }
    });
    // measurement bracket on the right of the stack
    const ea = k.env(0.2, 0.18, oExpo, iCubic);
    const lx = hx + hw * 1.7 + 24, yb = chin, yt = Math.max(205, Math.min(ht, topY));
    s.lab.style.transform = `translate(${lx.toFixed(1)}px,0px)`;
    s.ln.style.top = yt.toFixed(1) + "px"; s.ln.style.height = Math.max(0, yb - yt).toFixed(1) + "px";
    s.tk.style.top = yt.toFixed(1) + "px";
    const ym = (yt + yb) / 2;
    s.tx.style.top = (ym - 36).toFixed(1) + "px";
    s.sb.style.top = (ym + 2).toFixed(1) + "px";
    txt(s.n, `×${Math.min(4, cnt)}`);
    fx(s.lab, ea * 0.95, 0, `translate(${(lx + (1 - ea) * 20).toFixed(1)}px,0px)`);
  },
});
