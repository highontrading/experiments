// Wax Seal: a glossy claret wax seal drops onto his chest, squashes and spreads on impact, a signet presses a "VF"
// monogram into it, champagne satin ribbons slide out from beneath and a raking light rolls over the wax.
FX.def("pk_wax-seal", {
  name: "Wax Seal", cat: "decor",
  desc: "A glossy claret wax seal drops onto his chest, squashes and spreads on impact, a signet presses an embossed 'VF' monogram into it, champagne satin ribbons slide out from beneath and a raking light rolls across the wax.",
  use: "Finales, approvals, 'official', limited editions, invitations and signature moments: the luxurious way to say 'sealed'.",
  needs: ["head"],
  params: { mono: "VF", ring: "VIBE FX · BLUSH ATELIER · EST. 2026 · ", caption: "SEALED|Nº 01 / 100" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-thump", 0.23, -12], ["paper", 0.24, -20], ["pv-glass", 0.4, -20], ["pv-swipe", 0.46, -22, 0.2], ["pv-shimmer", 0.7, -23], ["pv-reverse", 1.3, -20]],
  setup(L) {
    const P = this.params;
    const N = 500, C = 250, R = 172;
    // irregular poured-wax outline
    const blob = (() => { const pts = []; const r = rng(77);
      const ph = [r() * 6, r() * 6, r() * 6];
      for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2;
        const rr = R * (1 + 0.035 * Math.sin(5 * a + ph[0]) + 0.025 * Math.sin(9 * a + ph[1]) + 0.018 * Math.sin(17 * a + ph[2]));
        pts.push(`${(C + Math.cos(a) * rr).toFixed(1)},${(C + Math.sin(a) * rr).toFixed(1)}`); }
      return "M" + pts.join(" L") + " Z"; })();
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = `left:${540 - C}px;top:${870 - C}px;width:${N}px;height:${N}px;`;
    // ribbons (behind the seal)
    const ribbons = [-1, 1].map(sgn => { const d = el("div", "abs", wrap);
      d.style.cssText = `left:${C - 32}px;top:${C}px;width:64px;height:330px;transform-origin:32px 0;`;
      d.innerHTML = `<svg width="64" height="330" viewBox="0 0 80 420" preserveAspectRatio="none"><defs><linearGradient id="pkws-rb${sgn}" x1="0" x2="1">
        <stop offset="0" stop-color="#C9A066"/><stop offset=".3" stop-color="#F3E1BE"/><stop offset=".55" stop-color="#E2C18A"/><stop offset="1" stop-color="#A98250"/></linearGradient></defs>
        <path d="M 6 0 H 74 V 420 L 40 380 L 6 420 Z" fill="url(#pkws-rb${sgn})"/>
        <path d="M 14 0 V 404 M 66 0 V 404" stroke="rgba(255,248,232,.5)" stroke-width="1.5"/></svg>`;
      d.style.filter = "drop-shadow(0 10px 16px rgba(110,26,49,.28))";
      d.dataset.s = sgn; return d; });
    const shadow = el("div", "abs", wrap);
    shadow.style.cssText = `left:${C - R}px;top:${C - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;background:rgba(90,18,40,.55);`;
    const seal = el("div", "abs", wrap);
    seal.style.cssText = `left:0;top:0;width:${N}px;height:${N}px;transform-origin:${C}px ${C}px;`;
    const ringPath = `M ${C} ${C} m -104 0 a 104 104 0 1 1 208 0 a 104 104 0 1 1 -208 0`;
    seal.innerHTML = `<svg width="${N}" height="${N}" viewBox="0 0 ${N} ${N}" style="overflow:visible">
      <defs>
        <radialGradient id="pkws-wax" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#93294A"/><stop offset=".55" stop-color="#6E1A31"/><stop offset="1" stop-color="#43091B"/></radialGradient>
        <radialGradient id="pkws-in" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#66162D"/><stop offset=".85" stop-color="#701B33"/><stop offset="1" stop-color="#4E0F22"/></radialGradient>
        <filter id="pkws-gl" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b"/>
          <feSpecularLighting in="b" surfaceScale="7" specularConstant=".9" specularExponent="26" lighting-color="#FFE9E2" result="s">
            <fePointLight class="lt" x="120" y="80" z="260"/></feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
          <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0"/></filter>
        <path id="pkws-ring" d="${ringPath}"/>
      </defs>
      <g filter="url(#pkws-gl)">
        <path class="bl" d="${blob}" fill="url(#pkws-wax)" style="transform-origin:${C}px ${C}px"/>
      </g>
      <g class="imp" style="transform-origin:${C}px ${C}px">
        <circle cx="${C}" cy="${C}" r="134" fill="url(#pkws-in)"/>
        <circle cx="${C}" cy="${C}" r="134" fill="none" stroke="rgba(40,4,14,.55)" stroke-width="5" transform="translate(-2,-2)"/>
        <circle cx="${C}" cy="${C}" r="134" fill="none" stroke="rgba(255,210,220,.38)" stroke-width="3" transform="translate(2.5,2.5)"/>
        <circle cx="${C}" cy="${C}" r="86" fill="none" stroke="rgba(40,4,14,.4)" stroke-width="2" transform="translate(-1,-1)"/>
        <circle cx="${C}" cy="${C}" r="86" fill="none" stroke="rgba(255,210,220,.3)" stroke-width="2" transform="translate(1,1)"/>
        <g font-family="Mono" font-weight="700" font-size="20" letter-spacing="4.2">
          <text fill="rgba(40,4,14,.5)" transform="translate(-1.2,-1.2)"><textPath href="#pkws-ring" textLength="648" lengthAdjust="spacing">${P.ring}</textPath></text>
          <text fill="rgba(255,214,222,.45)" transform="translate(1.2,1.2)"><textPath href="#pkws-ring" textLength="648" lengthAdjust="spacing">${P.ring}</textPath></text>
          <text fill="#6A182F"><textPath href="#pkws-ring" textLength="648" lengthAdjust="spacing">${P.ring}</textPath></text></g>
        <g font-family="Serif" font-style="italic" font-size="124" text-anchor="middle">
          <text x="${C - 2}" y="${C + 40}" fill="rgba(40,4,14,.6)" transform="translate(-2.5,-2.5)">${P.mono}</text>
          <text x="${C - 2}" y="${C + 40}" fill="rgba(255,214,222,.5)" transform="translate(2.5,2.5)">${P.mono}</text>
          <text x="${C - 2}" y="${C + 40}" fill="#66162D">${P.mono}</text></g>
      </g></svg>`;
    // caption, left column
    const cap = el("div", "abs", L.OV);
    const [c1, c2] = P.caption.split("|");
    cap.style.cssText = "left:72px;top:1180px;font:500 21px/1.6 var(--mono);letter-spacing:.2em;color:var(--wine);white-space:nowrap;";
    cap.innerHTML = `<div style="display:flex;align-items:center;gap:12px;color:var(--ink);font-weight:700"><span style="width:10px;height:10px;border-radius:50%;background:var(--ember)"></span>${c1}</div><div style="color:var(--muted)">${c2}</div>`;
    const q = (c) => seal.querySelector(c);
    return { wrap, seal, shadow, ribbons, bl: q(".bl"), imp: q(".imp"), lt: q(".lt"), cap, C };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx] = k.head;
    const HIT = 0.22;
    const ex = k.out(0.26, ioCubic);
    // follow his body a little
    s.wrap.style.transform = `translateX(${(hx - 538).toFixed(1)}px) scale(.86)`;
    // drop
    const fall = clamp(lt / HIT);
    const fe = fall * fall;                                  // accelerating fall
    const air = 1 - fe;
    // impact squash + wax spreading
    const it = lt - HIT;
    const sq = it > 0 ? Math.exp(-7 * it) * Math.sin(it * 30) : 0;
    const spread = it > 0 ? lerp(0.84, 1, spring(it, 0.5, 18)) : 0.84;
    const sc = lerp(2.1, 1, fe) * (1 + 0.25 * ex);
    const sx = sc * (1 + 0.12 * sq), sy = sc * (1 - 0.12 * sq);
    const rot = lerp(-24, -7, fe) + 2 * ioSine(clamp((lt - 0.4) / 0.9));
    const ty = -70 * air;
    const blur = 9 * air + ex * 10;
    fx(s.seal, clamp(lt / 0.1) * (1 - ex), blur, `translateY(${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`);
    s.bl.style.transform = `scale(${spread.toFixed(4)})`;
    // contact shadow: wide and soft in the air, tight on impact
    s.shadow.style.transform = `translate(${(14 + 50 * air).toFixed(1)}px, ${(22 + 90 * air).toFixed(1)}px) scale(${(spread * (1 + 0.25 * air)).toFixed(3)})`;
    s.shadow.style.filter = `blur(${(16 + 40 * air).toFixed(1)}px)`;
    s.shadow.style.opacity = (clamp(lt / 0.1) * (0.55 - 0.3 * air) * (1 - ex)).toFixed(3);
    // signet impression: the monogram emerges sharp as the stamp lifts away
    const ip = oCubic(clamp((lt - (HIT + 0.08)) / 0.3));
    s.imp.style.opacity = (it > 0.06 ? clamp(ip * 1.4) : 0).toFixed(3);
    s.imp.style.transform = `scale(${lerp(1.05, 1, ip).toFixed(4)})`;
    // light rolls across the wax
    const lp = ioSine(clamp((lt - 0.4) / 0.9));
    s.lt.setAttribute("x", (90 + 320 * lp).toFixed(1));
    s.lt.setAttribute("y", (70 + 160 * lp).toFixed(1));
    // ribbons slide out from beneath
    s.ribbons.forEach((r, i) => {
      const sgn = +r.dataset.s;
      const rp = spring(lt - HIT - 0.1 - i * 0.04, 0.7, 13);
      r.style.transform = `rotate(${(sgn * 30 + (1 - rp) * sgn * -10).toFixed(2)}deg) scaleY(${clamp(rp, 0, 1.1).toFixed(4)})`;
      r.style.opacity = (clamp(rp * 3) * (1 - ex)).toFixed(3);
    });
    // a small camera bump on impact
    const bump = it > 0 ? Math.exp(-14 * it) * Math.sin(it * 48) : 0;
    L.cam({ s: 1 + 0.012 * bump, y: 7 * bump });
    // caption
    const ca = oCubic(clamp((lt - 0.5) / 0.3)) * (1 - k.out(0.2, iCubic));
    fx(s.cap, ca, (1 - ca) * 4, `translateY(${((1 - ca) * 14).toFixed(1)}px)`);
  },
});
