// Split Screen: the shot cracks down the middle into two floating panels: a live close-up and a wide replay from earlier, then rejoins.
FX.def("split-screen", {
  name: "Split Screen", cat: "camera",
  desc: "A hairline cracks the shot down the middle and the two halves slide apart into floating panels: a live 85 mm close-up on one side and a wide replay from 1.5 s earlier on the other, before they glide back into one frame.",
  use: "Before/after, two angles of one moment, or 'watch this again' beats.",
  needs: ["head"],
  params: { offset: 1.5, labelA: "85 MM · LIVE", labelB: "WIDE" },   // offset: seconds the wide replay lags (0.25..3)
  pre: 0.02, post: 0.08,
  sfx: [["pv-glass", 0.0, -19], ["pv-swipe", 0.06, -15, 0], ["pv-thump", 0.3, -17], ["pv-tick2", 0.5, -24, 0.4], ["pv-reverse", 0.8, -19], ["pv-click", 1.1, -18]],
  setup(L) {
    const P = this.params;
    const off = clamp(+P.offset || 0, 0.25, 3);
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const mk = (side) => {
      const p = el("div", "abs", L.OV);
      p.style.cssText = `top:0;height:1920px;overflow:hidden;background:#0A0A0B;transform-origin:${side ? "0%" : "100%"} 50%;`;
      const inner = el("div", "abs", p);
      inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%";
      const lab = el("div", "abs", p);
      lab.style.cssText = "left:36px;bottom:400px;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:999px;background:rgba(10,10,11,.55);border:1px solid var(--hair);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font:500 20px var(--mono);letter-spacing:.16em;color:var(--ivory);white-space:nowrap";
      lab.innerHTML = side ? `<span style="color:var(--muted)">B</span>${esc(P.labelB)} · −${+off.toFixed(2)} S`
        : `<span style="width:9px;height:9px;border-radius:50%;background:var(--ember);box-shadow:0 0 12px var(--ember)"></span>A&nbsp;·&nbsp;${esc(P.labelA)}`;
      return { p, inner, lab };
    };
    const A = mk(0), B = mk(1);
    const crack = el("div", "abs", L.OV);
    crack.style.cssText = "left:539px;top:0;width:2px;height:1920px;background:linear-gradient(180deg,transparent,rgba(242,237,227,.95) 30%,rgba(242,237,227,.95) 70%,transparent);box-shadow:0 0 18px rgba(242,237,227,.5);transform-origin:50% 50%";
    // pill labels: shrink the type only when wider than the panel allows (default copy is untouched).
    // Measured on the first frame: the mono web font is not loaded yet during setup
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d"); g.font = '500 20px "Mono"';
      [[A.lab, `A · ${P.labelA}`, 21], [B.lab, `B${P.labelB} · −${+off.toFixed(2)} S`, 0]].forEach(([lab, t, extra]) => {
        const w = g.measureText(t).width + 3.2 * t.length + extra;
        if (w > 380) lab.style.fontSize = (20 * 380 / w).toFixed(1) + "px"; });
    };
    return { fit, A, B, crack, offF: off * SF };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    // open amount: spring out, glide back
    const open = clamp(spring(lt - 0.06, 0.72, 13), 0, 1.15) * (1 - ioQuint(clamp((lt - 0.8) / 0.36)));
    const a = clamp(open, 0, 1.15);
    const on = lt > 0.03 && a > 0.0005 || (lt > 0.03 && lt < 0.1);
    vis(s.A.p, on); vis(s.B.p, on);
    // crack line: draws open from the centre just before the split
    const cr = clamp((lt - 0.0) / 0.08);
    vis(s.crack, lt < 0.2);
    s.crack.style.transform = `scaleY(${oExpo(cr).toFixed(3)})`;
    s.crack.style.opacity = (cr * (1 - clamp((lt - 0.1) / 0.1))).toFixed(3);
    if (!on) return;
    L.video({ hide: true });
    const g = 22 * a;                                     // gap
    const [hx, ht, , chin] = k.head;
    const faceY = (ht + chin) / 2;
    // panel A (left): live close-up
    const wA = 540 - g / 2, wB = 540 - g / 2;
    const A = s.A, B = s.B;
    A.p.style.left = "0px"; A.p.style.width = wA.toFixed(1) + "px";
    B.p.style.left = (540 + g / 2).toFixed(1) + "px"; B.p.style.width = wB.toFixed(1) + "px";
    const sc = 1 - 0.07 * a, rad = 30 * clamp(a);
    [A, B].forEach((P, i) => {
      P.p.style.borderRadius = rad.toFixed(1) + "px";
      P.p.style.boxShadow = a > 0.02 ? `0 30px 80px rgba(0,0,0,${(0.6 * clamp(a)).toFixed(2)}), inset 0 0 0 1px rgba(242,237,227,${(0.16 * clamp(a)).toFixed(3)})` : "none";
      P.p.style.transform = `translateY(${((i ? 1 : -1) * 46 * a).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    });
    // A content: zoom onto the face, keep it centred in the panel
    const ZA = 1 + 0.8 * a;
    const pAx = lerp(hx, wA / 2, clamp(a)), pAy = lerp(faceY, 760, clamp(a));
    L.frameEl(A.inner, k.ft);
    A.inner.style.transform = `translate(${(pAx - ZA * hx).toFixed(2)}px,${(pAy - ZA * faceY).toFixed(2)}px) scale(${ZA.toFixed(4)})`;
    // B content: wide replay from earlier (catches up as the panels rejoin), pulled back to show the full figure
    const off = Math.round(s.offF * ioSine(clamp((a - 0.35) / 0.65)));
    const fB = clamp(k.ft - off, 0, SN1);
    L.frameEl(B.inner, fB);
    const ZB = 1 + 0.04 * a, bx = 560, by = 980;
    const pBx = lerp(bx - 540, wB / 2, clamp(a)), pBy = lerp(by, by + 30, clamp(a));
    B.inner.style.transform = `translate(${(pBx - ZB * bx).toFixed(2)}px,${(pBy - ZB * by).toFixed(2)}px) scale(${ZB.toFixed(4)})`;
    // labels
    const la = clamp((a - 0.6) / 0.4) * (1 - k.out(0.4, iCubic));
    fx(A.lab, la, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
    fx(B.lab, la, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
  },
});
