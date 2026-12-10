// Outfit Callouts: editorial leader lines pin the shades, the tee and the chain, each with a mono index and a serif name.
FX.def("rd_outfit-callouts", {
  name: "Outfit Callouts", cat: "data",
  desc: "Fashion-editorial callouts: champagne pins land on the shades, the tee and the chain, hairline leaders draw out to the wall and each piece is named in mono and serif italic.",
  use: "Outfit breakdowns, 'what I'm wearing', product tagging and lookbook beats.",
  needs: ["head"],
  params: { items: [["01 · Eyewear", "Acetate"], ["02 · 280 g", "Ecru tee"], ["03 · 925 Silver", "Sterling"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -19, 0.4], ["pv-tick2", 0.08, -22, 0.4], ["pv-pop", 0.16, -19, -0.4], ["pv-tick2", 0.22, -22, -0.4], ["pv-pop", 0.3, -19, -0.2], ["pv-tick2", 0.36, -22, -0.2], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    // [anchor x, y, side (+1 label right / -1 left), line end x, follows head]
    const spec = [[562, 474, 1, 706, true], [432, 880, -1, 300, false], [662, 1318, -1, 330, false]];
    const C = spec.map((sp, i) => {
      const [ax, ay, side, lx] = sp;
      const dot = el("div", "abs", L.OV);
      dot.style.cssText = "width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--ember);box-shadow:0 0 0 3px rgba(11,7,8,.55),0 6px 14px rgba(20,0,4,.6);";
      const ring = el("div", "abs", L.OV);
      ring.style.cssText = "width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:1.5px solid var(--ivory);";
      const line = el("div", "abs", L.OV);
      line.style.cssText = `height:2px;margin-top:-1px;background:var(--ivory);box-shadow:0 1px 3px rgba(20,0,4,.6);transform-origin:${side > 0 ? "0" : "100%"} 50%;`;
      const tick = el("div", "abs", L.OV);   // small end tick
      tick.style.cssText = "width:2px;height:16px;margin:-8px 0 0 -1px;background:var(--ivory);";
      const lab = el("div", "abs", L.OV);
      lab.style.cssText = `white-space:nowrap;${side > 0 ? "text-align:left" : "text-align:right"};`;
      lab.innerHTML = `<div style="overflow:hidden"><div class="a" style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--ivory);text-transform:uppercase;opacity:.82">${P.items[i][0]}</div></div>
        <div style="overflow:hidden;padding-bottom:6px"><div class="b" style="font:italic 400 58px/1.05 var(--serif);color:var(--ivory);letter-spacing:-.01em;text-shadow:0 2px 12px rgba(20,0,4,.35)">${P.items[i][1]}</div></div>`;
      return { sp, dot, ring, line, tick, lab, a: lab.querySelector(".a"), b: lab.querySelector(".b") };
    });
    return { C };
  },
  frame(k, L, s) {
    const ex = clamp((k.lt - (k.d - 0.24)) / 0.24);
    s.C.forEach((c, i) => {
      const [ax0, ay0, side, lx] = c.sp;
      const hx = c.sp[4] ? k.head[0] - 545 : 0;
      const ax = ax0 + hx, ay = ay0;
      const t = k.lt - i * 0.14;
      const e = clamp(ex * 1.25 - (2 - i) * 0.1);   // exit in reverse order
      const pd = spring(t, 0.5, 20) * (1 - oCubic(clamp(e * 2 - 0.6)));
      fx(c.dot, clamp(t / 0.05) * (1 - clamp(e * 2 - 0.6)), 0, `translate(${ax.toFixed(1)}px,${ay}px) scale(${Math.max(0, pd).toFixed(3)})`);
      const rp = clamp(t / 0.45);
      vis(c.ring, rp > 0 && rp < 1);
      c.ring.style.transform = `translate(${ax.toFixed(1)}px,${ay}px) scale(${(0.3 + oExpo(rp) * 0.9).toFixed(3)})`; c.ring.style.opacity = ((1 - rp) * 0.8).toFixed(3);
      // leader
      const lp = oExpo(clamp((t - 0.06) / 0.3)) * (1 - iCubic(clamp(e * 1.6)));
      const x0 = Math.min(ax + side * 14, lx), x1 = Math.max(ax + side * 14, lx);
      c.line.style.left = x0.toFixed(1) + "px"; c.line.style.top = ay + "px"; c.line.style.width = (x1 - x0).toFixed(1) + "px";
      c.line.style.transform = `scaleX(${lp.toFixed(4)})`;
      vis(c.line, lp > 0.001);
      const tx = ax + side * 14 + (lx - ax - side * 14) * lp;
      vis(c.tick, lp > 0.02);
      c.tick.style.transform = `translate(${tx.toFixed(1)}px,${ay}px)`;
      // label: masked rise
      const la = oExpo(clamp((t - 0.2) / 0.36)), lb = oExpo(clamp((t - 0.25) / 0.36));
      const lo = 1 - iCubic(clamp(e * 1.6));
      if (side > 0) { c.lab.style.left = (lx + 18) + "px"; c.lab.style.right = ""; }
      else { c.lab.style.right = (1080 - lx + 18) + "px"; c.lab.style.left = ""; }
      c.lab.style.top = (ay - 44) + "px";
      c.lab.style.opacity = lo.toFixed(3);
      c.a.style.transform = `translateY(${((1 - la) * 30).toFixed(1)}px)`;
      c.b.style.transform = `translateY(${((1 - lb) * 70).toFixed(1)}px)`;
    });
    // the set dims a touch so the ivory type reads as print
    L.video({ filter: `brightness(${(1 - 0.1 * k.env(0.3, 0.25)).toFixed(3)})` });
  },
});
