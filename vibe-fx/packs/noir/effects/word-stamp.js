// Word Stamp: one heavy word slams onto the frame like a rubber ink stamp, then a round seal lands on its corner.
FX.def("word-stamp", {
  name: "Word Stamp", cat: "text",
  desc: "A heavy condensed word slams down like a rubber ink stamp in ember ink, with a press shadow, ink-grain texture and a camera jolt, then a round ivory seal stamps its corner.",
  use: "Verdict and label moments: 'iconic', 'approved', 'sold out': any one-word judgement that should feel final.",
  needs: [],
  params: { word: "ICONIC", top: "CERTIFIED", bottom: "No. 003 · VIBE FX", seal: "VIBE FX · VOL.01 · EST. 2026 · " },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22], ["pv-thump", 0.1, -10], ["paper", 0.1, -22], ["pv-thump", 0.4, -16, 0.35], ["pv-tick", 0.42, -22, 0.35]],
  setup(L) {
    const P = this.params;
    // ink texture: procedural speckle that eats holes in the ink + roughens the edges (deterministic SVG filter)
    const defs = el("div", "abs", L.OV);
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="ws-ink" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.6" result="holes"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="3" result="m"/>
        <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.55" result="blot"/>
        <feComposite in="holes" in2="blot" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="tex"/>
        <feTurbulence type="turbulence" baseFrequency="0.06" numOctaves="1" seed="11" result="d"/>
        <feDisplacementMap in="SourceGraphic" in2="d" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough"/>
        <feComposite in="rough" in2="tex" operator="in"/>
      </filter></defs></svg>`;
    // shadow of the stamp block before it lands
    const shd = el("div", "abs", L.OV);
    shd.style.cssText = "left:160px;top:860px;width:760px;height:400px;border-radius:30px;background:rgba(0,0,0,.55);filter:blur(40px);";
    // main stamp
    const st = el("div", "abs", L.OV);
    st.style.cssText = "left:540px;top:1060px;width:0;height:0;";
    const ink = el("div", "abs", st);
    ink.style.cssText = `left:-370px;top:-190px;width:740px;height:380px;filter:url(#ws-ink);color:#FF5A1F;`;
    ink.innerHTML = `<div style="position:absolute;inset:0;border:9px solid currentColor;border-radius:26px"></div>
      <div style="position:absolute;inset:20px;border:3px solid currentColor;border-radius:14px"></div>
      <div style="position:absolute;left:0;right:0;top:40px;text-align:center;font:700 30px var(--mono);letter-spacing:.42em;text-indent:.42em">— ${P.top} —</div>
      <div style="position:absolute;left:0;right:0;top:76px;text-align:center;font:400 196px/1 Condensed;letter-spacing:.06em;text-indent:.06em">${P.word}</div>
      <div style="position:absolute;left:0;right:0;bottom:38px;text-align:center;font:700 28px var(--mono);letter-spacing:.3em;text-indent:.3em">${P.bottom}</div>`;
    // ink bleed ghost at impact
    const bleed = ink.cloneNode(true); bleed.style.filter = "url(#ws-ink) blur(6px)"; st.insertBefore(bleed, ink);
    // round seal
    const sl = el("div", "abs", L.OV);
    sl.style.cssText = "left:850px;top:1270px;width:0;height:0;";
    const seal = el("div", "abs", sl);
    seal.style.cssText = "left:-120px;top:-120px;width:240px;height:240px;filter:url(#ws-ink);";
    seal.innerHTML = `<svg width="240" height="240" viewBox="0 0 240 240">
      <defs><path id="ws-arc" d="M120,120 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0"/></defs>
      <circle cx="120" cy="120" r="114" fill="none" stroke="#F2EDE3" stroke-width="6"/>
      <circle cx="120" cy="120" r="102" fill="none" stroke="#F2EDE3" stroke-width="2"/>
      <circle cx="120" cy="120" r="62" fill="none" stroke="#F2EDE3" stroke-width="2"/>
      <text font-family="Mono" font-weight="700" font-size="19" fill="#F2EDE3"><textPath href="#ws-arc" textLength="522" lengthAdjust="spacing">${P.seal}</textPath></text>
      <text x="120" y="114" text-anchor="middle" font-family="Serif" font-style="italic" font-size="42" fill="#F2EDE3">No.</text>
      <text x="120" y="152" text-anchor="middle" font-family="Condensed" font-size="36" letter-spacing="2" fill="#F2EDE3">003</text></svg>`;
    return { shd, st, ink, bleed, sl, seal };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.18, iCubic);
    // --- main stamp: falls (accelerating) to impact at 0.1 s, squashes, springs to rest
    const IMP = 0.1;
    let sc, op, bl;
    if (lt < IMP) { const a = iCubic(clamp(lt / IMP)); sc = lerp(1.75, 1, a); op = clamp(lt / 0.05) * lerp(0.5, 1, a); bl = (1 - a) * 7; }
    else { const r = lt - IMP; sc = 1 - 0.05 * Math.exp(-r * 18) * Math.cos(r * 34); op = 1; bl = 0; }
    sc *= 1 + 0.06 * ex; op *= 1 - ex; bl += ex * 10;
    const rot = -6.5 + (lt < IMP ? (1 - lt / IMP) * -5 : 0);
    s.st.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    s.st.style.opacity = op.toFixed(3);
    s.ink.style.filter = bl > 0.05 ? `url(#ws-ink) blur(${bl.toFixed(2)}px)` : "url(#ws-ink)";
    // ink bleed: a soft halo that blooms out from the impact and evaporates
    const bp = clamp((lt - IMP) / 0.35);
    s.bleed.style.opacity = lt < IMP ? "0" : ((1 - oCubic(bp)) * 0.55 * (1 - ex)).toFixed(3);
    s.bleed.style.transform = `scale(${(1 + 0.05 * oExpo(bp)).toFixed(4)})`;
    // press shadow: grows darker and tighter as the stamp comes down
    const sh = lt < IMP ? clamp(lt / IMP) : 1 - clamp((lt - IMP) / 0.12);
    s.shd.style.opacity = (sh * 0.85).toFixed(3);
    s.shd.style.transform = `rotate(-6.5deg) scale(${lerp(1.5, 1.0, clamp(lt / IMP)).toFixed(3)})`;
    // --- seal stamp: lands at 0.4 s
    const S2 = 0.4, l2 = lt - (S2 - 0.08);
    let sc2 = 0, op2 = 0;
    if (l2 > 0) {
      if (lt < S2) { const a = iCubic(clamp(l2 / 0.08)); sc2 = lerp(2.0, 1, a); op2 = clamp(l2 / 0.04); }
      else { const r = lt - S2; sc2 = 1 - 0.06 * Math.exp(-r * 20) * Math.cos(r * 36); op2 = 1; }
    }
    sc2 *= 1 + 0.06 * ex; op2 *= 1 - ex;
    const spin = 14 - (l2 > 0 ? oExpo(clamp(l2 / 0.3)) * 6 : 0);
    s.sl.style.transform = `rotate(${spin.toFixed(2)}deg) scale(${sc2.toFixed(4)})`;
    s.sl.style.opacity = (op2 * 0.95).toFixed(3);
    s.seal.style.filter = ex > 0.01 ? `url(#ws-ink) blur(${(ex * 8).toFixed(2)}px)` : "url(#ws-ink)";
    // --- camera jolt at each impact (decaying, eased back to rest well before t1)
    const jolt = (t, a) => t <= 0 ? 0 : a * Math.exp(-t * 16) * Math.sin(t * 60);
    const j1 = jolt(lt - IMP, 1), j2 = jolt(lt - S2, 0.45);
    const push = (lt < IMP ? 0 : Math.exp(-(lt - IMP) * 9) * 0.018) + 0.035 * ioSine(clamp(lt / k.d)) * (1 - k.out(0.2, ioCubic));
    L.cam({ s: 1 + push, x: (j1 * 7 + j2 * 5), y: (j1 * 10 - j2 * 4), r: j1 * 0.35 - j2 * 0.2, ox: 540, oy: 1060 });
  },
});
