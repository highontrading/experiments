// Punch Card: a cream café loyalty card flicks up in front of his legs; five real holes get punched in rhythm (chads
// tumble out, the shot shows through), then the sixth slot fills with an ember "free" seal.
FX.def("pk_punch-card", {
  name: "Punch Card", cat: "ui",
  desc: "A cream letterpress café loyalty card flicks up in front of him and gets punched five times in rhythm: real holes open through the card to the shot behind, paper chads tumble away, and the sixth slot springs in as an ember 'free' seal.",
  use: "Loyalty, rewards, streaks, 'fifth time's the charm' and freebie announcements: any count-up that ends in a payoff.",
  needs: [],
  params: { brand: "Maison <i>Blush</i>", sub: "CAFÉ · LOYALTY CARD", line: "Buy five, the sixth is on us." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.06, -18], ["click", 0.28, -15, -0.4], ["click", 0.38, -15, -0.2], ["click", 0.48, -15, 0], ["click", 0.58, -15, 0.2], ["click", 0.68, -14, 0.4],
    ["pv-pop", 0.82, -15, 0.5], ["pv-shimmer", 0.86, -22, 0.5], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const CW = 800, CH = 430, CX = 540 - CW / 2, CY = 1118;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${CX}px;top:${CY}px;width:${CW}px;height:${CH}px;transform-origin:50% 100%;`;
    const shadow = el("div", "abs", root);
    shadow.style.cssText = "left:20px;right:20px;top:40px;bottom:-24px;border-radius:30px;background:rgba(110,26,49,.38);filter:blur(28px);";
    const card = el("div", "abs", root);
    const SX = [96, 218, 340, 462, 584, 706], SY = 238, R = 40;
    card.style.cssText = `inset:0;border-radius:24px;overflow:hidden;background:linear-gradient(165deg,#FFFAF5 0%,#FBF0E8 60%,#F4E4DA 100%);box-shadow:inset 0 1px 0 #fff, inset 0 0 0 1px rgba(110,26,49,.08);
      -webkit-mask-composite:source-in;mask-composite:intersect;`;
    card.innerHTML = `
      <svg width="${CW}" height="${CH}" style="position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply"><filter id="pc-fib"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .42  0 0 0 0 .42  0 0 0 .22 0"/></filter><rect width="100%" height="100%" filter="url(#pc-fib)"/></svg>
      <div style="position:absolute;left:18px;top:18px;right:18px;bottom:18px;border:1.5px solid rgba(110,26,49,.18);border-radius:14px"></div>
      <div style="position:absolute;left:58px;top:46px;font:400 64px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">${P.brand}</div>
      <div style="position:absolute;left:62px;top:122px;font:500 20px var(--mono);letter-spacing:.26em;color:var(--muted)">${P.sub}</div>
      <div style="position:absolute;right:58px;top:46px;width:96px;height:96px;border-radius:50%;border:1.5px solid rgba(184,137,74,.8);display:flex;align-items:center;justify-content:center;flex-direction:column;font:500 15px var(--mono);letter-spacing:.18em;color:#9A7038">
        <div style="font:italic 400 34px/1 var(--serif);letter-spacing:0;color:#9A7038">Nº</div>027</div>
      ${SX.map((x, i) => `<div style="position:absolute;left:${x - R}px;top:${SY - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;border:2px dashed rgba(201,112,127,.75)"></div>
        <div style="position:absolute;left:${x - 30}px;width:60px;top:${SY + R + 14}px;text-align:center;font:500 18px var(--mono);letter-spacing:.18em;color:var(--faint)">0${i + 1}</div>`).join("")}
      <div style="position:absolute;left:58px;right:58px;top:${CH - 74}px;height:1px;background:rgba(110,26,49,.16)"></div>
      <div style="position:absolute;left:58px;top:${CH - 60}px;font:italic 400 32px/1 var(--serif);color:var(--wine)">${P.line}</div>`;
    // hole rims (paper thickness) and chads
    const rims = SX.slice(0, 5).map(x => { const r = el("div", "abs", root);
      r.style.cssText = `left:${x - R}px;top:${SY - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;box-shadow:inset 0 3px 4px rgba(110,26,49,.35), 0 0 0 1.5px rgba(110,26,49,.12);opacity:0;`; return r; });
    const rr = rng(2718);
    const chads = SX.slice(0, 5).map(x => { const c = el("div", "abs", L.OV);
      c.style.cssText = `left:${CX + x - R}px;top:${CY + SY - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#FFFBF7,#F1DFD4);box-shadow:0 10px 18px rgba(110,26,49,.3);display:none;`;
      return { c, vx: (rr() - .5) * 260, rot: (rr() - .5) * 720, sq: 0.3 + rr() * 0.5 }; });
    // the free seal
    const free = el("div", "abs", root);
    free.style.cssText = `left:${SX[5] - 44}px;top:${SY - 44}px;width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FF8A55,#FF5A1F 60%,#E2470F);box-shadow:0 10px 22px rgba(255,90,31,.38), inset 0 1px 0 rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font:700 22px var(--mono);letter-spacing:.14em;color:#FFF7F0;transform:scale(0);`;
    free.textContent = "FREE";
    const burst = el("div", "abs", root);
    burst.style.cssText = `left:${SX[5] - 60}px;top:${SY - 60}px;width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,90,31,.8);opacity:0;`;
    return { root, shadow, card, rims, chads, free, burst, SX, SY, R, CX, CY };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ein = spring(lt, 0.7, 13), ex = k.out(0.2, iCubic);
    const T = [0.28, 0.38, 0.48, 0.58, 0.68];
    // a small dip on every punch
    let dip = 0; T.forEach(t => { const u = (lt - t) / 0.1; if (u > 0 && u < 1) dip = Math.max(dip, Math.sin(u * Math.PI) * (1 - u)); });
    const rot = lerp(-10, -2.5, ein) + ex * 8 + dip * 0.6;
    fx(s.root, clamp(lt / 0.05) * (1 - clamp((ex - 0.4) / 0.6)), ex * 5,
      `translateY(${((1 - ein) * 820 + ex * 900 + dip * 6).toFixed(1)}px) rotate(${rot.toFixed(3)}deg) scale(${(1 - dip * 0.012).toFixed(4)})`);
    // holes: punched through the card
    const masks = [], R = s.R;
    T.forEach((t, i) => {
      const u = clamp((lt - t) / 0.035), r = u * R;
      if (r > 0.3) masks.push(`radial-gradient(circle at ${s.SX[i]}px ${s.SY}px, transparent ${r.toFixed(2)}px, #000 ${(r + 0.8).toFixed(2)}px)`);
      s.rims[i].style.opacity = u.toFixed(3);
      // the chad falls out and tumbles away
      const ct = lt - t, ch = s.chads[i];
      const on = ct > 0.01 && ct < 0.6;
      ch.c.style.display = on ? "block" : "none";
      if (on) {
        const a = clamp((ct - 0.01) / 0.5);
        const x = ch.vx * ct, y = 60 * ct + 0.5 * 3400 * ct * ct;
        ch.c.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(rot + ch.rot * ct).toFixed(1)}deg) scale(${(1 - 0.1 * a).toFixed(3)},${(1 - ch.sq * Math.abs(Math.sin(ct * 12))).toFixed(3)})`;
        ch.c.style.opacity = (1 - clamp((ct - 0.4) / 0.2)).toFixed(3);
      }
    });
    const m = masks.length ? masks.join(",") : "none";
    s.card.style.webkitMaskImage = m; s.card.style.maskImage = m;
    // the sixth slot: ember seal
    const fp = spring(lt - 0.82, 0.42, 20);
    s.free.style.transform = `scale(${Math.max(0, fp).toFixed(4)}) rotate(${((1 - fp) * -40).toFixed(2)}deg)`;
    const bp = clamp((lt - 0.83) / 0.3);
    s.burst.style.opacity = (bp > 0 && bp < 1 ? (1 - bp) * 0.9 : 0).toFixed(3);
    s.burst.style.transform = `scale(${(0.7 + oCubic(bp) * 0.8).toFixed(3)})`;
  },
});
