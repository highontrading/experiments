// Wayfinder: two suspended airport sign blades unfurl behind him, arrows pointing in at him like he is the gate.
FX.def("pu_wayfinder", {
  name: "Wayfinder", cat: "text",
  desc: "Two airport wayfinding blades hung on thin cables unfurl behind him from either side, their arrow tiles nudging inward so every sign points at him.",
  use: "Openers and 'this way' moments: direct the viewer's attention to the speaker, a product or the next section.",
  needs: ["cut"],
  params: { left: "Gate V", leftSub: "BOARDING", right: "Style", rightSub: "THIS WAY" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["pv-swipe", 0.09, -18, 0.4], ["pv-click", 0.2, -20, -0.3], ["pv-tick2", 0.3, -21, 0.3],
        ["pv-chime", 0.36, -21], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const arrow = (dir, col) => `<svg width="52" height="52" viewBox="0 0 52 52" style="display:block;transform:rotate(${dir}deg)">
      <path d="M8 26 H40 M27 12 L42 26 L27 40" fill="none" stroke="${col}" stroke-width="7.5" stroke-linecap="square" stroke-linejoin="miter"/></svg>`;
    const mk = (side, top, x0, x1, label, sub, tileBg, tileFg, dir) => {
      const g = el("div", "abs", L.IB);
      g.style.cssText = `left:${x0}px;top:${top}px;width:${x1 - x0}px;height:132px;`;
      // suspension cables (run up to the grid above frame)
      const cab = (side === "L" ? [0.07] : [0.8]).map(u => { const c = el("div", "abs", g);
        c.style.cssText = `left:${(u * (x1 - x0)).toFixed(0)}px;bottom:126px;width:2px;height:${top + 40}px;transform-origin:50% 100%;
          background:linear-gradient(180deg,rgba(245,241,250,0) 0%,rgba(245,241,250,0) 52%,rgba(220,211,240,.5) 80%,rgba(220,211,240,.75));`; return c; });
      const clip = el("div", "abs", g); clip.style.cssText = "inset:0;overflow:hidden;border-radius:12px;";
      const pan = el("div", "abs", clip);
      pan.style.cssText = `inset:0;border-radius:12px;background:linear-gradient(180deg,#241C4A 0%,#17112F 55%,#120D27 100%);
        box-shadow:inset 0 1px 0 rgba(245,241,250,.22), inset 0 -2px 0 rgba(8,4,28,.6), inset 0 0 0 1px rgba(185,168,242,.14);`;
      // lit top rail (sign housing)
      const rail = el("div", "abs", pan); rail.style.cssText = "left:0;right:0;top:0;height:10px;background:linear-gradient(180deg,rgba(245,241,250,.16),rgba(245,241,250,0));";
      const row = el("div", "abs", pan);
      const tile = `<div class="tile" style="width:96px;height:96px;border-radius:12px;background:${tileBg};display:flex;align-items:center;justify-content:center;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.5), 0 6px 16px rgba(8,4,28,.35);flex:none">${arrow(dir, tileFg)}</div>`;
      const words = `<div class="w" style="display:flex;flex-direction:column;gap:6px;white-space:nowrap">
        <div style="font:700 52px var(--sans);letter-spacing:-.01em;color:var(--ivory);line-height:1">${label}</div>
        <div class="sub" style="font:500 20px var(--mono);letter-spacing:.24em;color:var(--lilac);line-height:1">${sub}</div></div>`;
      row.style.cssText = `top:18px;height:96px;display:flex;align-items:center;gap:22px;${side === "L" ? "left:28px" : "left:" + (728 - x0) + "px"}`;
      row.innerHTML = side === "L" ? words + tile : tile + words;
      const shadow = el("div", "abs", L.IB);
      shadow.style.cssText = `left:${x0 + 20}px;top:${top + 70}px;width:${x1 - x0 - 40}px;height:90px;border-radius:50%;
        background:radial-gradient(closest-side,rgba(8,4,28,.42),rgba(8,4,28,0));filter:blur(14px);`;
      L.IB.insertBefore(shadow, g);
      return { g, clip, pan, row, cab, shadow, svg: row.querySelector("svg"), sub: row.querySelector(".sub"), side, w: x1 - x0 };
    };
    const A = mk("L", 1286, 40, 650, P.left, P.leftSub, "linear-gradient(180deg,#FFFFFF,#E7E0F6)", "#0D0A1C", 0);
    const B = mk("R", 1150, 430, 1040, P.right, P.rightSub, "linear-gradient(180deg,#FFC66E,#FFB547)", "#0D0A1C", 180);
    return { A, B };
  },
  frame(k, L, s) {
    L.cut(true);
    const ex = k.out(0.2, iCubic);
    [[s.A, 0.0], [s.B, 0.08]].forEach(([b, dl]) => {
      const lt = k.lt - dl;
      const op = oExpo(clamp(lt / 0.34));                   // blade unfurls from its outer edge
      const cs = oQuint(clamp(lt / 0.3));                    // cables drop in
      const w = b.w * Math.max(0, op - ex * 1.02);
      const fromL = b.side === "L";
      b.clip.style.width = Math.max(0, w).toFixed(1) + "px";
      b.clip.style.left = fromL ? "0px" : (b.w - Math.max(0, w)).toFixed(1) + "px";
      b.pan.style.left = fromL ? "0px" : (-(b.w - Math.max(0, w))).toFixed(1) + "px";
      b.pan.style.width = b.w + "px"; b.pan.style.right = "auto";
      // content lags the panel slightly and settles
      const cl = spring(lt - 0.08, 0.72, 15);
      const dx = (1 - cl) * (fromL ? -90 : 90);
      b.row.style.transform = `translateX(${dx.toFixed(1)}px)`;
      b.row.style.opacity = clamp(cl * 1.6).toFixed(3);
      // arrow nudges inward twice (toward him)
      const nud = Math.max(0, Math.sin(clamp((lt - 0.36) / 0.5) * Math.PI * 2)) * 9 * (1 - ex);
      b.svg.style.marginLeft = ((fromL ? 1 : -1) * nud).toFixed(1) + "px";
      b.cab.forEach(c => { c.style.transform = `scaleY(${(cs * (1 - ex)).toFixed(3)})`; c.style.opacity = (cs * (1 - ex)).toFixed(3); });
      const sw = 1 - spring(lt, 0.45, 11);
      b.g.style.transformOrigin = fromL ? "0% -400%" : "100% -400%";
      b.g.style.transform = `translateY(${(sw * -26 + ex * -10).toFixed(1)}px) rotate(${((fromL ? -1 : 1) * sw * 2.2).toFixed(3)}deg)`;
      b.shadow.style.opacity = (Math.max(0, op - ex) * 0.9).toFixed(3);
      // the sub line ticks on like a departures board
      if (!b.sub.dataset.full) { b.sub.dataset.full = b.sub.textContent; b.sub.dataset.len = b.sub.textContent.length; }
      const full = b.sub.dataset.full;
      txt(b.sub, full.slice(0, Math.round(clamp((lt - 0.22) / 0.3) * full.length)) || " ");
    });
  },
});
