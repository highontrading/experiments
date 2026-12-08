// Carousel Slide: the shot swipes left like a social carousel to a tighter live crop (slides dip and round their corners as
// they travel), the pagination dots update, then it swipes back to the wide.
FX.def("sc_carousel-slide", {
  name: "Carousel Slide", cat: "frame",
  desc: "The shot swipes left like a carousel post: the slide dips back with rounded corners, a tighter live crop of him glides in, the pagination dots and 2/3 counter update, then it swipes back to the wide shot.",
  use: "Before/after, 'swipe for more', multi-angle reveals or a close-up beat without a hard cut.",
  needs: ["head"],
  params: { zoom: 1.6, pages: 3 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.04, -16, 0.4], ["pv-tick", 0.4, -22, 0], ["pv-swipe", 0.72, -17, -0.4], ["pv-tick2", 1.1, -23, 0]],
  setup(L) {
    const P = this.params;
    const st = el("div", "abs", L.OV); st.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#E9EEF0,#D9E1E5);overflow:hidden";
    const mk = () => { const d = el("div", "abs", st); d.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;transform-origin:50% 50%;box-shadow:0 40px 90px rgba(38,56,70,.32)";
      const im = el("div", "abs", d); im.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-repeat:no-repeat"; return [d, im]; };
    const [A, Ai] = mk(), [B, Bi] = mk();
    const ui = el("div", "abs", L.OV); ui.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    ui.innerHTML = `<div class="ct" style="position:absolute;right:96px;top:398px;padding:10px 18px;border-radius:999px;background:rgba(22,30,38,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font:600 21px var(--mono);letter-spacing:.14em;color:var(--ivory)"><span class="cn">1</span> / ${P.pages}</div>
      <div class="dt" style="position:absolute;left:50%;top:1510px;transform:translateX(-50%);display:flex;justify-content:center;gap:12px;padding:14px 18px;border-radius:999px;background:rgba(248,250,251,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 24px rgba(38,56,70,.2)">${Array.from({ length: P.pages }, () => `<i style="display:block;height:12px;border-radius:6px;background:rgba(18,24,32,.32)"></i>`).join("")}</div>`;
    return { P, st, A, Ai, B, Bi, ui, cn: ui.querySelector(".cn"), ct: ui.querySelector(".ct"), dots: [...ui.querySelectorAll(".dt i")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Z = s.P.zoom;
    L.frameEl(s.Ai, k.ft); L.frameEl(s.Bi, k.ft);
    const [hx, ht, hw, hc] = k.head;
    const push = 1 + 0.04 * clamp((lt - 0.4) / 0.4);
    const z = Z * push, cx = hx - 30, cy = (ht + hc) / 2 + 225;
    s.Bi.style.backgroundSize = `${(1080 * z).toFixed(1)}px ${(1920 * z).toFixed(1)}px`;
    s.Bi.style.backgroundPosition = `${(540 - cx * z).toFixed(1)}px ${(960 - cy * z).toFixed(1)}px`;
    // swipe there (0.04 -> 0.42) and back (0.74 -> d)
    const go = ioCubic(clamp((lt - 0.04) / 0.38)), bk = ioCubic(clamp((lt - 0.72) / (d - 0.8)));
    const p = go - bk;                                     // 0 = slide A, 1 = slide B
    const mv = go < 1 ? clamp((lt - 0.04) / 0.38) : clamp((lt - 0.72) / (d - 0.8));
    const dip = (go > 0 && go < 1) || (bk > 0 && bk < 1) ? Math.sin(Math.PI * mv) : 0;
    const sc = 1 - 0.1 * dip, rad = 54 * dip, GAP = 60;
    const X = -p * (1080 + GAP) * sc;
    [[s.A, 0], [s.B, 1]].forEach(([e, i]) => { e.style.transform = `translateX(${(X + i * (1080 + GAP) * sc).toFixed(1)}px) scale(${sc.toFixed(4)})`; e.style.borderRadius = rad.toFixed(1) + "px"; });
    const on = lt > 0.02 && lt < d + 0.02;
    s.st.style.display = on ? "block" : "none";
    // pagination
    const ua = clamp((lt - 0.04) / 0.1) * (1 - clamp((lt - (d - 0.02)) / 0.1));
    s.ui.style.opacity = ua.toFixed(3);
    s.dots.forEach((dt, i) => { const act = i === 0 ? 1 - p : i === 1 ? p : 0;
      dt.style.width = (12 + 26 * act).toFixed(1) + "px";
      dt.style.background = act > 0.5 ? `rgba(184,112,63,${(0.5 + 0.5 * act).toFixed(3)})` : `rgba(18,24,32,${(0.32 + 0.4 * act).toFixed(3)})`; });
    txt(s.cn, p > 0.5 ? "2" : "1");
  },
});
