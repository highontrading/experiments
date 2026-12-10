// Slice Type: a towering condensed word slams in behind his head, a champagne blade cuts it clean through the
// middle, and the two halves slide apart around him, top to the left, bottom to the right, before flying out.
FX.def("rd_slice-type", {
  name: "Slice Type", cat: "text",
  desc: "A towering condensed word slams in behind his head, a champagne blade cuts it clean through the middle, and the halves slide apart around him, top half left and bottom half right, then fly out of frame.",
  use: "Punchy one-word statements, brand names and hard-hitting beats where the type itself should feel cut, sharp and edited.",
  needs: ["cut", "head"],
  params: { word: "ROUGE" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-thump", 0.02, -13], ["pv-whip", 0.3, -15, -0.4], ["pv-swipe", 0.42, -17, 0.3], ["pv-tick2", 0.5, -23], ["pv-whoosh", 1.28, -17]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mk = () => {
      const h = el("div", "abs", wrap);
      h.style.cssText = "left:-200px;width:1480px;top:342px;height:340px;text-align:center;white-space:nowrap;font:400 344px/340px Condensed, var(--sans);letter-spacing:.015em;color:var(--ivory);" +
        "background:linear-gradient(180deg,#F7F2E9 0%,#EFE8DB 55%,#DCD3C3 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;";
      h.textContent = P.word;
      return h;
    };
    const top = mk(), bot = mk();
    // cut-edge glints that ride along each half
    const eT = el("div", "abs", wrap), eB = el("div", "abs", wrap);
    [eT, eB].forEach(e => e.style.cssText = "left:0;top:0;height:2px;width:900px;background:linear-gradient(90deg,rgba(230,207,159,0),rgba(230,207,159,.95) 20%,rgba(230,207,159,.95) 80%,rgba(230,207,159,0));");
    const blade = el("div", "abs", wrap);
    blade.style.cssText = "left:0;top:0;height:3px;width:1080px;transform-origin:0 50%;background:linear-gradient(90deg,rgba(230,207,159,0),#F3E3C0 70%,#fff 100%);box-shadow:0 0 18px rgba(230,207,159,.65);";
    return { wrap, top, bot, eT, eB, blade };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    const CUT = 342 + 170;                       // y of the cut through the word (its optical middle)
    // slam in: scale down onto the wall with a blur that clears
    const sl = spring(lt, 0.7, 16);
    const sc = 1 + 0.35 * (1 - clamp(sl, 0, 1.1));
    const bl = (1 - clamp(sl * 1.3)) * 14;
    const ia = clamp(lt / 0.08);
    // split: halves part on a spring, keep drifting, then fly out
    const sp = spring(lt - 0.42, 0.62, 13);
    const drift = ioSine(clamp((lt - 0.8) / 0.5));
    const fly = iExpo(clamp((lt - (k.d - 0.26)) / 0.26));
    const dx = 96 * sp + 30 * drift + 1200 * fly;
    const dy = 8 * clamp(sp);
    const mb = fly * 18;
    const tf = (x, y) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    [s.top, s.bot].forEach(e => { e.style.transformOrigin = `740px ${CUT - 342}px`; });
    fx(s.top, ia, bl + mb, tf(-dx, -dy));
    fx(s.bot, ia, bl + mb, tf(dx, dy));
    // clip: before the cut the two copies tile the full word exactly; after it they are halves
    s.top.style.clipPath = `inset(0 0 ${340 - (CUT - 342)}px 0)`;
    s.bot.style.clipPath = `inset(${CUT - 342}px 0 0 0)`;
    // the blade: draws across left to right, then its light runs off
    const bp = oExpo(clamp((lt - 0.3) / 0.16));
    const bo = 1 - clamp((lt - 0.46) / 0.14);
    vis(s.blade, lt > 0.3 && bo > 0);
    s.blade.style.transform = `translate(0px, ${(CUT - 1.5).toFixed(1)}px) scaleX(${bp.toFixed(4)})`;
    s.blade.style.opacity = bo.toFixed(3);
    // glints on the cut edges, fading as the halves settle
    const ga = clamp((lt - 0.42) / 0.06) * (1 - clamp((lt - 0.6) / 0.45)) * (1 - fly);
    s.eT.style.opacity = s.eB.style.opacity = ga.toFixed(3);
    s.eT.style.transform = `translate(${(90 - dx).toFixed(1)}px, ${(CUT - 2 - dy).toFixed(1)}px)`;
    s.eB.style.transform = `translate(${(90 + dx).toFixed(1)}px, ${(CUT + dy).toFixed(1)}px)`;
    // a tiny camera kick on the slam and on the cut, back at rest well before t1
    const kick = Math.exp(-lt * 18) * 0.02 + Math.exp(-Math.max(0, lt - 0.42) * 16) * (lt > 0.42 ? 0.012 : 0);
    L.cam({ s: 1 + kick });
  },
});
