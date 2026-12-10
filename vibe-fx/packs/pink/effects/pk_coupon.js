// Coupon: a letterpress "20% off" voucher on blush paper; gilded scissors snip along the dashed line, the coupon pops free and gets an ember stamp.
FX.def("pk_coupon", {
  name: "Coupon", cat: "decor",
  desc: "A cream letterpress voucher printed on blush paper slides up; champagne-gold scissors with claret handles snip along the dashed cut line, the offcut curls away, the coupon pops free of the sheet and an ember 'Claimed' stamp thumps onto it.",
  use: "Offers, discounts, drops and promo codes: any 'here's a deal' moment that should feel boutique, not bargain-bin.",
  needs: [],
  params: { amount: "20%", code: "BLUSH20" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18], ["paper", 0.14, -18], ["pv-tick2", 0.24, -20, -0.5], ["pv-tick2", 0.36, -20, -0.2], ["pv-tick2", 0.48, -20, 0.1], ["pv-tick2", 0.6, -20, 0.4], ["pv-pop", 0.78, -15], ["pv-thump", 0.88, -13]],
  setup(L) {
    const SX = 100, SY = 1060, SW = 880, SH = 420, DY = 1092;   // backing sheet + cut line y
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = `left:${SX}px;top:${SY}px;width:${SW}px;height:${SH}px;border-radius:6px;background:linear-gradient(180deg,#FBE3E6,#F6D3D8);box-shadow:var(--shadow);`;
    sheet.innerHTML = `<svg width="${SW}" height="${SH}" style="position:absolute;inset:0;opacity:.4;mix-blend-mode:multiply"><filter id="cp-f"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .8 0 0 0 0 .5 0 0 0 0 .55 0 0 0 .22 0"/></filter><rect width="100%" height="100%" filter="url(#cp-f)"/></svg>
      <svg width="${SW}" height="${SH}" style="position:absolute;inset:0"><rect x="22" y="${DY - SY}" width="${SW - 44}" height="${SH - 2 * (DY - SY)}" rx="18" fill="none" stroke="#8E2440" stroke-width="2.5" stroke-dasharray="14 10" opacity=".7"/></svg>
      <div style="position:absolute;left:40px;top:${SH - 26}px;font:500 16px var(--mono);letter-spacing:.3em;color:rgba(110,26,49,.55)">CUT ALONG THE LINE</div>`;
    // offcut strip above the cut line (curls away behind the scissors)
    const strip = el("div", "abs", L.OV);
    strip.style.cssText = `left:${SX}px;top:${SY}px;width:${SW}px;height:${DY - SY}px;border-radius:6px 6px 0 0;background:linear-gradient(180deg,#FBE3E6,#F8DADF);transform-origin:0 100%;box-shadow:0 -6px 14px rgba(110,26,49,.18);`;
    // the coupon itself
    const CX = SX + 34, CY = DY + 12, CW = SW - 68, CH = SH - 2 * (DY - SY) - 24;
    const cp = el("div", "abs", L.OV);
    cp.style.cssText = `left:${CX}px;top:${CY}px;width:${CW}px;height:${CH}px;border-radius:14px;background:linear-gradient(180deg,#FFFBF7,#FBEFE8);box-shadow:0 2px 0 rgba(255,255,255,.8) inset;`;
    const bars = [...Array(26)].map((_, i) => `<div style="width:${[2, 4, 2, 6, 3][i % 5]}px;height:56px;background:#2A0B14;margin-right:${[3, 2, 4, 2, 3][(i * 3) % 5]}px"></div>`).join("");
    cp.innerHTML = `<div style="position:absolute;inset:12px;border-radius:9px;border:1.5px solid rgba(110,26,49,.55)"></div>
      <div style="position:absolute;inset:18px;border-radius:6px;border:1px solid rgba(110,26,49,.25)"></div>
      <div style="position:absolute;left:46px;top:40px;font:500 20px var(--mono);letter-spacing:.3em;color:var(--muted)">MEMBERS' VOUCHER · NO. 0920</div>
      <div style="position:absolute;left:40px;top:74px;display:flex;align-items:baseline;gap:14px;color:var(--wine)">
        <div style="font:400 196px/1 var(--serif);letter-spacing:-.03em">20%</div><div style="font:italic 400 84px/1 var(--serif);color:#8E2440">off</div></div>
      <div style="position:absolute;left:46px;bottom:36px;font:italic 400 30px/1 var(--serif);color:var(--muted)">the blush edit, in store &amp; online</div>
      <div style="position:absolute;left:${CW - 262}px;top:26px;bottom:26px;border-left:2.5px dashed rgba(110,26,49,.35)"></div>
      <div style="position:absolute;left:${CW - 230}px;top:44px;width:200px">
        <div style="font:500 18px var(--mono);letter-spacing:.3em;color:var(--muted)">CODE</div>
        <div style="font:800 40px var(--sans);letter-spacing:.04em;color:var(--ink);margin-top:6px">BLUSH20</div>
        <div style="display:flex;margin-top:22px">${bars}</div>
        <div style="font:500 16px var(--mono);letter-spacing:.24em;color:var(--muted);margin-top:12px">VALID 24 HRS</div></div>`;
    const stamp = el("div", "abs", cp);
    stamp.style.cssText = `left:${CW - 400}px;top:${CH - 162}px;width:150px;height:150px;border-radius:50%;border:4px solid #FF5A1F;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#FF5A1F;mix-blend-mode:multiply;`;
    stamp.innerHTML = `<div style="position:absolute;inset:8px;border-radius:50%;border:1.5px solid #FF5A1F"></div><div style="font:700 22px var(--mono);letter-spacing:.2em">CLAIMED</div><div style="font:italic 400 30px/1 var(--serif);margin-top:2px">today</div>`;
    // scissors
    const sc = el("div", "abs", L.OV);
    sc.style.cssText = "left:0;top:0;width:0;height:0;";
    const blade = (up) => { const m = (y) => up ? y : 140 - y;
      return `<g class="${up ? "bu" : "bl"}">
        <path d="M112 ${m(66)} C 170 ${m(50)}, 240 ${m(52)}, 296 ${m(68)} C 240 ${m(70)}, 180 ${m(76)}, 116 ${m(80)} Z" fill="url(#cp-st)" stroke="#7A5526" stroke-width="1.2"/>
        <path d="M126 ${m(64)} C 180 ${m(54)}, 238 ${m(56)}, 288 ${m(67)}" fill="none" stroke="rgba(255,248,230,.85)" stroke-width="2"/>
        <path d="M122 ${m(72)} C 100 ${m(64)}, 84 ${m(46)}, 70 ${m(38)}" stroke="url(#cp-cl)" stroke-width="16" fill="none" stroke-linecap="round"/>
        <ellipse cx="44" cy="${m(32)}" rx="32" ry="23" fill="none" stroke="url(#cp-cl)" stroke-width="13"/>
        <ellipse cx="44" cy="${m(32)}" rx="32" ry="23" fill="none" stroke="rgba(255,214,222,.35)" stroke-width="2" transform="translate(-1 -2)"/></g>`; };
    sc.innerHTML = `<svg width="300" height="140" viewBox="0 0 300 140" style="position:absolute;left:-150px;top:-70px;overflow:visible;filter:drop-shadow(0 12px 14px rgba(110,26,49,.35))">
      <defs><linearGradient id="cp-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBEBC6"/><stop offset=".45" stop-color="#D2AE70"/><stop offset="1" stop-color="#8A6430"/></linearGradient>
      <linearGradient id="cp-cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A8324F"/><stop offset="1" stop-color="#5A132A"/></linearGradient></defs>
      ${blade(false)}${blade(true)}<circle cx="120" cy="70" r="9" fill="#F4DDAE" stroke="#7A5526" stroke-width="1.5"/><circle cx="120" cy="70" r="3" fill="#6E1A31"/></svg>`;
    return { sheet, strip, cp, stamp, sc, bu: sc.querySelector(".bu"), bl: sc.querySelector(".bl"), SX, SW, DY };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ent = spring(lt, 0.78, 14), ex = k.out(0.2, iCubic);
    const up = (1 - ent) * 220;
    // backing sheet stays until the coupon pops free, then drops away
    const free = clamp((lt - 0.76) / 0.18), fe = oCubic(free);
    fx(s.sheet, Math.min(clamp(lt / 0.08), 1 - fe), 0, `translateY(${(up + fe * 60).toFixed(1)}px)`);
    // scissors travel along the cut line
    const cutP = ioSine(clamp((lt - 0.16) / 0.6));
    const sx = lt < 0.16 ? lerp(-140, s.SX + 10, oCubic(clamp(lt / 0.16))) : lerp(s.SX + 10, s.SX + s.SW + 10, cutP) + oCubic(clamp((lt - 0.76) / 0.2)) * 260;
    const sy = s.DY + up;
    const open = lt > 0.16 && lt < 0.76 ? 9 * Math.abs(Math.sin((lt - 0.16) * 26)) : 6;
    s.bu.setAttribute("transform", `rotate(${(-open).toFixed(2)} 120 70)`);
    s.bl.setAttribute("transform", `rotate(${(open).toFixed(2)} 120 70)`);
    fx(s.sc, Math.min(clamp(lt / 0.06), 1 - clamp((lt - 0.8) / 0.14)), 0, `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${(-3 + 2 * Math.sin(lt * 9)).toFixed(2)}deg)`);
    // offcut: the part already cut lifts and curls back, the rest stays flat
    const cutX = clamp(sx - s.SX - 14, 0, s.SW);
    s.strip.style.clipPath = `inset(-60px ${(s.SW - Math.max(cutX, 0)).toFixed(1)}px 0 0)`;
    const lift = clamp(cutX / s.SW);
    fx(s.strip, Math.min(clamp(lt / 0.08), 1 - fe) * (cutX > 1 ? 1 : 0), 0, `translateY(${(up - 8 * lift).toFixed(1)}px) rotate(${(-4 * lift).toFixed(2)}deg)`);
    // flat (uncut) part of the strip is just the sheet; coupon pops free
    const pop = spring(lt - 0.78, 0.45, 16);
    const cs = 1 + 0.045 * (lt > 0.78 ? pop : 0);
    const cr = lt > 0.78 ? -2.2 * pop : 0;
    s.cp.style.boxShadow = `0 2px 0 rgba(255,255,255,.8) inset, 0 ${(4 + 30 * fe).toFixed(1)}px ${(10 + 50 * fe).toFixed(1)}px rgba(110,26,49,${(0.12 + 0.18 * fe).toFixed(3)})`;
    fx(s.cp, Math.min(clamp(lt / 0.08), 1 - clamp((ex - 0.4) / 0.6)), ex * 3, `translateY(${(up - 24 * fe + ex * 260).toFixed(1)}px) rotate(${cr.toFixed(2)}deg) scale(${cs.toFixed(4)})`);
    // stamp thumps on
    const st = lt - 0.88;
    const ss = st < 0 ? 0 : lerp(1.6, 1, oBack(clamp(st / 0.12), 2));
    s.stamp.style.opacity = st < 0 ? 0 : clamp(st / 0.05).toFixed(3);
    s.stamp.style.transform = `rotate(-14deg) scale(${ss.toFixed(3)})`;
  },
});
