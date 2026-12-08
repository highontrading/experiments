// Envelope: a cream laid-paper envelope rises into frame, its wax-sealed flap swings open in 3D to show a claret liner,
// and a wine letterpress card slides out with a champagne-foil word.
FX.def("pk_envelope", {
  name: "Envelope", cat: "decor",
  desc: "A cream laid-paper envelope rises in front of him; the wax-sealed flap swings open in 3D to reveal a patterned claret liner and a wine letterpress card slides out carrying a cream serif word and a champagne-foil line.",
  use: "Invitations, launches, 'you're in', reveals and announcements: any moment that should feel like opening something personal.",
  needs: [],
  params: { label: "ADMIT ONE · SS27", word: "you're <i>in.</i>" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.12, -17], ["pv-click", 0.28, -21], ["paper", 0.32, -16, 0.1], ["pv-swipe", 0.5, -18], ["pv-shimmer", 0.66, -21], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const EW = 680, EH = 440, FH = 262;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${540 - EW / 2}px;top:1118px;width:${EW}px;height:${EH}px;transform-origin:50% 100%;perspective:1800px;`;
    const shadow = el("div", "abs", root);
    shadow.style.cssText = "left:30px;right:30px;top:60px;bottom:-26px;border-radius:30px;background:rgba(110,26,49,.42);filter:blur(30px);";
    const liner = "background:#7A1F38;background-image:repeating-linear-gradient(45deg, rgba(226,193,138,.16) 0 2px, transparent 2px 22px),repeating-linear-gradient(-45deg, rgba(226,193,138,.16) 0 2px, transparent 2px 22px),radial-gradient(120% 90% at 50% 0%, #8E2440, #5A132A);";
    const back = el("div", "abs", root);
    back.style.cssText = `inset:0;border-radius:10px;${liner}box-shadow:inset 0 0 0 1px rgba(255,247,240,.12);`;
    // the card
    const card = el("div", "abs card-wine", root);
    card.style.cssText += `;left:40px;top:26px;width:${EW - 80}px;height:${EH - 60}px;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding-top:44px;
      background:linear-gradient(170deg,#7E2139 0%,#651A30 60%,#521428 100%);box-shadow:0 18px 40px rgba(60,10,24,.35), inset 0 0 0 1px rgba(255,247,240,.1);`;
    card.innerHTML = `
      <div style="position:absolute;inset:16px;border:1.5px solid rgba(226,193,138,.55);border-radius:6px"></div>
      <div style="font:500 22px var(--mono);letter-spacing:.3em;color:#E2C18A;display:flex;align-items:center;gap:14px">${P.label}<span style="width:9px;height:9px;border-radius:50%;background:#FF5A1F"></span></div>
      <div class="wd" style="position:relative;margin-top:14px;font:400 132px/1 var(--serif);color:#FFF7F0;letter-spacing:-.01em;white-space:nowrap">${P.word}
        <div class="gl" style="position:absolute;inset:-10px -40px;background:linear-gradient(100deg,transparent 30%,rgba(255,236,200,.55) 48%,transparent 62%);mix-blend-mode:soft-light"></div></div>
      <div style="width:120px;height:1.5px;margin-top:22px;background:linear-gradient(90deg,transparent,#E2C18A,transparent)"></div>`;
    card.querySelector(".wd i").style.color = "#F3D9B0";
    // front pocket: three facets of laid paper
    const front = el("div", "abs", root);
    front.style.cssText = "inset:0;";
    front.innerHTML = `<svg width="${EW}" height="${EH}" viewBox="0 0 ${EW} ${EH}" style="position:absolute;inset:0;overflow:visible">
      <defs>
        <linearGradient id="ev-l" x1="0" x2="1"><stop offset="0" stop-color="#F6E9E0"/><stop offset="1" stop-color="#FBF2EA"/></linearGradient>
        <linearGradient id="ev-r" x1="1" x2="0"><stop offset="0" stop-color="#F3E3DA"/><stop offset="1" stop-color="#FAF0E8"/></linearGradient>
        <linearGradient id="ev-b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF8F2"/><stop offset="1" stop-color="#FCF3EC"/></linearGradient>
        <pattern id="ev-laid" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="1" fill="rgba(140,80,80,.05)"/></pattern>
        <filter id="ev-fib"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .35  0 0 0 0 .35  0 0 0 .16 0"/></filter>
        <clipPath id="ev-cp"><path d="M0 4 Q0 0 4 0 L ${EW / 2} ${FH - 40} L ${EW - 4} 0 Q ${EW} 0 ${EW} 4 L ${EW} ${EH - 10} Q ${EW} ${EH} ${EW - 10} ${EH} L 10 ${EH} Q 0 ${EH} 0 ${EH - 10} Z"/></clipPath>
      </defs>
      <g clip-path="url(#ev-cp)">
        <path d="M0 0 L ${EW / 2} ${FH + 10} L 0 ${EH} Z" fill="url(#ev-l)"/>
        <path d="M${EW} 0 L ${EW / 2} ${FH + 10} L ${EW} ${EH} Z" fill="url(#ev-r)"/>
        <path d="M0 ${EH} L ${EW / 2} ${FH - 30} L ${EW} ${EH} Z" fill="url(#ev-b)"/>
        <path d="M0 ${EH} L ${EW / 2} ${FH - 30} L ${EW} ${EH}" fill="none" stroke="rgba(110,26,49,.16)" stroke-width="2"/>
        <path d="M0 ${EH} L ${EW / 2} ${FH - 30} L ${EW} ${EH}" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.2" transform="translate(0,2)"/>
        <rect width="${EW}" height="${EH}" fill="url(#ev-laid)"/>
        <rect width="${EW}" height="${EH}" filter="url(#ev-fib)"/>
      </g></svg>`;
    // flap: hinged on the top edge, two faces
    const flap = el("div", "abs", root);
    flap.style.cssText = `left:0;top:0;width:${EW}px;height:${FH}px;transform-origin:50% 0;transform-style:preserve-3d;`;
    const fo = el("div", "abs", flap);
    fo.style.cssText = `inset:0;backface-visibility:hidden;clip-path:path('M0 0 H ${EW} L ${EW / 2 + 22} ${FH - 8} Q ${EW / 2} ${FH + 6} ${EW / 2 - 22} ${FH - 8} Z');background:linear-gradient(180deg,#FBF1EA 0%,#F6E6DD 100%);`;
    fo.innerHTML = `<svg width="${EW}" height="${FH}" style="position:absolute;inset:0"><rect width="100%" height="100%" filter="url(#ev-fib)"/><rect width="100%" height="100%" fill="url(#ev-laid)"/></svg>`;
    const fshade = el("div", "abs", fo); fshade.style.cssText = "inset:0;background:rgba(110,26,49,1);opacity:0;";
    const fi = el("div", "abs", flap);
    fi.style.cssText = `inset:0;backface-visibility:hidden;transform:rotateX(180deg);clip-path:path('M0 ${FH} H ${EW} L ${EW / 2 + 22} 8 Q ${EW / 2} -6 ${EW / 2 - 22} 8 Z');${liner}`;
    const flapEdge = el("div", "abs", root);   // soft shadow cast by the closed flap on the pocket
    flapEdge.style.cssText = `left:0;top:0;width:${EW}px;height:${FH + 20}px;clip-path:path('M0 0 H ${EW} L ${EW / 2} ${FH + 16} Z');background:linear-gradient(180deg,rgba(110,26,49,0),rgba(110,26,49,.16));filter:blur(4px);`;
    // wax seal on the flap tip
    const seal = el("div", "abs", fo);
    seal.style.cssText = `left:${EW / 2 - 54}px;top:${FH - 118}px;width:108px;height:108px;`;
    seal.innerHTML = `<svg width="108" height="108" viewBox="0 0 108 108">
      <defs><radialGradient id="ev-wax" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#B23A55"/><stop offset=".55" stop-color="#8E2440"/><stop offset="1" stop-color="#5A132A"/></radialGradient></defs>
      <path d="M54 4 C68 4 74 10 84 14 C96 20 104 32 104 46 C106 60 100 72 94 82 C86 96 72 104 56 104 C40 106 26 98 16 88 C6 78 4 64 4 52 C4 36 12 24 24 14 C32 8 42 4 54 4Z" fill="url(#ev-wax)"/>
      <circle cx="54" cy="54" r="34" fill="none" stroke="rgba(42,11,20,.35)" stroke-width="3"/>
      <circle cx="54" cy="54" r="34" fill="none" stroke="rgba(255,200,210,.25)" stroke-width="1.4" transform="translate(-1,-1)"/>
      <text x="54" y="67" text-anchor="middle" font-family="Serif" font-style="italic" font-size="40" fill="#E2C18A" opacity=".95">vf</text>
      <ellipse cx="38" cy="30" rx="16" ry="7" fill="rgba(255,255,255,.28)" transform="rotate(-30 38 30)"/></svg>`;
    return { root, shadow, card, front, flap, fo, fi, fshade, flapEdge, gl: card.querySelector(".gl"), EH };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // envelope enters from below on a spring, exits down
    const ein = spring(lt, 0.72, 13), ex = k.out(0.2, iCubic);
    const ty = (1 - ein) * 760 + ex * 900;
    const rot = lerp(-9, -2.5, ein) + ex * 6;
    fx(s.root, clamp(lt / 0.06) * (1 - clamp((ex - 0.5) / 0.5)), ex * 6, `translateY(${ty.toFixed(1)}px) rotate(${rot.toFixed(3)}deg)`);
    // flap opens
    const fp = ioCubic(clamp((lt - 0.26) / 0.28));
    const ang = fp * 180;
    s.flap.style.transform = `rotateX(${(-ang).toFixed(2)}deg)`;
    s.flap.style.zIndex = ang < 90 ? 6 : 1;
    s.fshade.style.opacity = (Math.sin(fp * Math.PI) * 0.18).toFixed(3);
    s.flapEdge.style.opacity = (1 - clamp(fp * 3)).toFixed(3);
    // the card slides out, then settles with a small lift
    const cp = spring(lt - 0.5, 0.74, 12);
    const lift = 330 * cp;
    s.card.style.zIndex = 3; s.front.style.zIndex = 4; s.flapEdge.style.zIndex = 5;
    s.card.style.transform = `translateY(${(-lift).toFixed(1)}px) rotate(${(cp * 1.8 - 0).toFixed(3)}deg)`;
    s.card.style.boxShadow = `0 ${(18 + 20 * clamp(cp)).toFixed(1)}px ${(40 + 30 * clamp(cp)).toFixed(1)}px rgba(60,10,24,.38), inset 0 0 0 1px rgba(255,247,240,.1)`;
    // foil glint across the word
    const gp = ioSine(clamp((lt - 0.68) / 0.4));
    s.gl.style.transform = `translateX(${(-520 + gp * 1040).toFixed(1)}px)`;
    s.gl.style.opacity = (gp > 0 && gp < 1 ? 1 : 0).toString();
  },
});
