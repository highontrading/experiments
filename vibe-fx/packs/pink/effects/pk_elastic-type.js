// Elastic Type: a big wine serif word lands across his torso, an ember handle grabs its last letter and pulls it long,
// then lets go: the word snaps back with a real spring, the wave travelling letter to letter, before it squashes away.
FX.def("pk_elastic-type", {
  name: "Elastic Type", cat: "text",
  desc: "A big wine serif word lands across his torso, an ember handle pulls its last letter until the whole word stretches thin, then lets go and the letters snap back with spring physics, overshooting in a wave before settling.",
  use: "Words about flexibility, tension, 'stretch goals', limits or bouncing back: any beat that wants type with a physical personality.",
  needs: [],
  params: { word: "stretch" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -18], ["pv-tick2", 0.22, -22, 0.6], ["pv-riser", 0.18, -24, 0.4], ["pv-whip", 0.52, -15, -0.3], ["pv-thump", 0.56, -16], ["pv-pop3", 1.04, -20]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:drop-shadow(0 18px 30px rgba(110,26,49,.28)) drop-shadow(0 3px 6px rgba(110,26,49,.18));";
    const row = el("div", "abs", wrap);
    row.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const letters = [...P.word].map(c => { const sp = el("span", "abs", row, c);
      sp.style.cssText = "top:850px;white-space:pre;font:italic 400 250px/1 var(--serif);letter-spacing:-.01em;transform-origin:0 78%;" +
        "background:linear-gradient(180deg,#8E2440 0%,#6E1A31 55%,#4E1022 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 6px 0 0;";
      return sp; });
    // the ember handle that pulls the last letter
    const handle = el("div", "abs", L.IF);
    handle.style.cssText = "left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF8A5C,#FF5A1F 55%,#D9430F);box-shadow:0 10px 22px rgba(160,40,20,.35),inset 0 1px 0 rgba(255,255,255,.4);";
    const ring = el("div", "abs", L.IF);
    ring.style.cssText = "left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;border:2px solid rgba(255,90,31,.55);";
    const tether = el("div", "abs", L.IF);
    tether.style.cssText = "left:0;top:-1px;height:2px;background:linear-gradient(90deg,rgba(110,26,49,0),rgba(110,26,49,.55));transform-origin:0 50%;";
    // instrument labels in the side columns
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:716px;font:500 21px/1.55 var(--mono);letter-spacing:.18em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `ELASTIC<br><span style="color:var(--muted)">K · 180 N/M</span>`;
    const read = el("div", "abs", L.OV);
    read.style.cssText = "right:96px;top:716px;text-align:right;font:500 21px/1.55 var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap;";
    read.innerHTML = `TENSION<br><b style="font-weight:700;color:var(--ink)" class="v">+0%</b>`;
    return { wrap, letters, handle, ring, tether, lab, read, v: read.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, n = s.letters.length;
    const widths = s.letters.map(e => e.offsetWidth - 6);
    const total = widths.reduce((a, b) => a + b, 0);
    const x0 = 540 - total / 2 - 170 * 0;
    const X0 = Math.min(x0, 150);
    // global stretch S(t): pull (eased, resisting) then release into a damped spring
    const PULL0 = 0.16, REL = 0.52, AMT = 0.5;
    const pull = (tt) => tt < PULL0 ? 0 : tt < REL ? AMT * oCubic(clamp((tt - PULL0) / (REL - PULL0))) * (1 + 0.04 * Math.sin((tt - PULL0) * 40) * (1 - clamp((tt - PULL0) / 0.2))) :
      AMT * Math.exp(-5.2 * (tt - REL)) * Math.cos(24 * (tt - REL));
    const ex = k.out(0.22, ioCubic);
    let x = X0;
    const handleX = [], sxs = [];
    s.letters.forEach((e, i) => {
      // release wave travels from the handle (last letter) back to the first
      const lag = lt < REL ? 0 : (n - 1 - i) * 0.022;
      const w8 = 0.35 + 0.9 * Math.pow(i / (n - 1), 1.4);
      const st = pull(lt - lag) * w8;
      const inn = spring(lt - 0.02 - i * 0.025, 0.55, 17);
      const sx = (1 + st) * (1 + 0.35 * ex);
      const sy = (1 / Math.sqrt(Math.max(0.4, 1 + st))) * lerp(0.2, 1, clamp(inn)) * (1 - 0.94 * ex) + (inn > 1 ? 0 : 0);
      const yOff = (1 - clamp(inn)) * 70 + (inn - 1) * -40;
      e.style.left = x.toFixed(1) + "px";
      e.style.transform = `translateY(${yOff.toFixed(1)}px) scale(${sx.toFixed(4)}, ${Math.max(0.01, sy).toFixed(4)})`;
      e.style.opacity = (clamp(inn * 3) * (1 - clamp((ex - 0.7) / 0.3))).toFixed(3);
      x += widths[i] * sx;
      sxs.push(sx);
    });
    const endX = x - 10;
    // handle: appears just before the pull, rides the right edge, lets go at release
    const hIn = oBack(clamp((lt - 0.1) / 0.14), 2.2), hOut = iCubic(clamp((lt - REL) / 0.14));
    const hy = 1010;
    const ha = clamp(hIn) * (1 - hOut);
    const hx = lt < REL ? endX + 22 : lerp(endX + 22, endX + 120, oCubic(clamp((lt - REL) / 0.25)));
    fx(s.handle, ha, 0, `translate(${hx.toFixed(1)}px, ${hy}px) scale(${(hIn * (1 - 0.4 * hOut)).toFixed(3)})`);
    const rp = clamp((lt - 0.12) / 0.4);
    fx(s.ring, ha * (1 - rp), 0, `translate(${hx.toFixed(1)}px, ${hy}px) scale(${(0.6 + rp * 1.2).toFixed(3)})`);
    // tether: a fine line from the word's settled end to the handle, shows the stretch distance
    const rest = X0 + total + 12;
    const tl = Math.max(0, hx - rest);
    s.tether.style.width = "1px";
    fx(s.tether, ha * clamp(tl / 30) * 0.9, 0, `translate(${rest.toFixed(1)}px, ${hy}px) scaleX(${tl.toFixed(1)})`);
    // labels
    const la = k.env(0.26, 0.18, oExpo);
    fx(s.lab, la, 0, `translateX(${((1 - la) * -24).toFixed(1)}px)`);
    fx(s.read, la, 0, `translateX(${((1 - la) * 24).toFixed(1)}px)`);
    const pct = Math.round(((endX + 10 - X0) / total / (1 + 0.35 * ex) - 1) * 100);
    txt(s.v, `${pct >= 0 ? "+" : "−"}${Math.abs(pct)}%`);
    s.v.style.color = pct > 20 ? "var(--claret)" : "var(--ink)";
  },
});
