// Rotary Dial: a vintage rotary phone dial spins number by number in front of the frame, dialling a code.
FX.def("ls_rotary-dial", {
  name: "Rotary Dial", cat: "decor",
  desc: "A vintage espresso-bakelite rotary dial with a brass finger stop tilts into view and spins digit by digit, each pull whirring back on its governor, while the dialled code types into its parchment centre label.",
  use: "Codes, phone numbers, 'call me', nostalgia or retro moments, and any three- or four-digit number worth spelling out.",
  needs: [],
  params: { code: "312", label: "Lounge · Ext." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop3", 0.0, -19], ["pv-whoosh", 0.04, -24], ["pv-click", 0.18, -19], ["tick-tock", 0.32, -24], ["pv-click", 0.46, -19], ["tick-tock", 0.58, -24], ["pv-click", 0.72, -19], ["tick-tock", 0.86, -24], ["pv-whip", 1.0, -20]],
  CX: 540, CY: 1290, R: 205,
  setup(L) {
    const { R } = this, P = this.params;
    const D = R * 2 + 40;
    const holes = [];
    for (let dgt = 1; dgt <= 10; dgt++) { const a = (60 - 30 * dgt) * Math.PI / 180; holes.push([Math.cos(a) * (R - 58), Math.sin(a) * (R - 58), dgt % 10]); }
    const w = el("div", "abs", L.OV);
    w.style.cssText = `left:${this.CX - D / 2}px;top:${this.CY - D / 2}px;width:${D}px;height:${D}px;`;
    const c = D / 2;
    const LET = ["", "ABC", "DEF", "GHI", "JKL", "MNO", "PRS", "TUV", "WXY", "OPER"];
    // thickness: the dial is a moulded puck; stacked offset discs form its lit side wall under the perspective tilt
    const side = [...Array(14)].map((_, i) => `<circle cx="0" cy="${(i * 1.6 + 1).toFixed(1)}" r="${R + 14}" fill="${i > 11 ? "#070403" : "#1A110B"}"/>`).join("");
    w.innerHTML = `<svg width="${D}" height="${D}" viewBox="${-c} ${-c} ${D} ${D}" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <radialGradient id="ls_rd_b" cx="-70" cy="-90" r="${R * 1.5}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5A4130"/><stop offset=".38" stop-color="#2A1B12"/><stop offset=".8" stop-color="#140D08"/><stop offset="1" stop-color="#0B0705"/></radialGradient>
        <linearGradient id="ls_rd_rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6A4E"/><stop offset=".25" stop-color="#3A2819"/><stop offset=".7" stop-color="#120B07"/><stop offset="1" stop-color="#4A3424"/></linearGradient>
        <radialGradient id="ls_rd_p" cx="-40" cy="-60" r="${R * 1.1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FBF4E6"/><stop offset=".7" stop-color="#EBDDC2"/><stop offset="1" stop-color="#D6C3A0"/></radialGradient>
        <linearGradient id="ls_rd_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".35" stop-color="#E3C48E"/><stop offset=".7" stop-color="#9A6E36"/><stop offset="1" stop-color="#F3D9A4"/></linearGradient>
        <radialGradient id="ls_rd_hole"><stop offset=".62" stop-color="rgba(20,10,3,0)"/><stop offset=".86" stop-color="rgba(20,10,3,.38)"/><stop offset="1" stop-color="rgba(20,10,3,.7)"/></radialGradient>
        <radialGradient id="ls_rd_amb" cx="-150" cy="-170" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="rgba(255,154,60,.55)"/><stop offset="1" stop-color="rgba(255,154,60,0)"/></radialGradient>
        <filter id="ls_rd_n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .15  0 0 0 .22 0"/></filter>
        <mask id="ls_rd_m"><circle r="${R - 6}" fill="#fff"/>${holes.map(h => `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="29" fill="#000"/>`).join("")}<circle r="${R - 112}" fill="#000"/></mask>
        <clipPath id="ls_rd_c"><circle r="${R + 14}"/></clipPath>
      </defs>
      <ellipse cx="18" cy="44" rx="${R + 20}" ry="${R + 6}" fill="rgba(20,10,3,.55)" style="filter:blur(22px)"/>
      ${side}
      <circle r="${R + 14}" fill="url(#ls_rd_rim)"/>
      <circle r="${R + 7}" fill="url(#ls_rd_b)"/>
      <circle r="${R + 14}" fill="none" stroke="rgba(255,236,205,.3)" stroke-width="1.2"/>
      <circle r="${R + 7}" fill="none" stroke="rgba(10,5,2,.7)" stroke-width="2"/>
      <circle r="${R - 4}" fill="url(#ls_rd_p)"/>
      <circle r="${R - 4}" fill="#000" filter="url(#ls_rd_n)" opacity=".5" style="mix-blend-mode:multiply"/>
      <circle r="${R - 84}" fill="none" stroke="rgba(43,34,25,.25)" stroke-width="1"/>
      ${holes.map(h => `<g transform="translate(${h[0].toFixed(1)} ${h[1].toFixed(1)})">
        <text y="7" text-anchor="middle" font-family="'Serif'" font-size="31" fill="#2B2219">${h[2]}</text>
        <text y="21" text-anchor="middle" font-family="'Mono'" font-size="8.5" letter-spacing="1.5" fill="rgba(43,34,25,.62)">${LET[h[2] === 0 ? 9 : h[2] - 1] || ""}</text></g>`).join("")}
      <g class="wheel">
        <circle r="${R - 6}" fill="url(#ls_rd_b)" mask="url(#ls_rd_m)"/>
        ${holes.map(h => `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="29" fill="url(#ls_rd_hole)"/>
          <circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="29.5" fill="none" stroke="rgba(255,236,205,.32)" stroke-width="1.3"/>`).join("")}
        <circle r="${R - 6}" fill="none" stroke="rgba(255,236,205,.4)" stroke-width="1.4" mask="url(#ls_rd_m)"/>
      </g>
      <g clip-path="url(#ls_rd_c)" style="mix-blend-mode:screen">
        <circle r="${R + 14}" fill="url(#ls_rd_amb)"/>
        <path d="M ${-(R - 14)} -30 A ${R - 14} ${R - 14} 0 0 1 -30 ${-(R - 14)}" fill="none" stroke="rgba(255,226,186,.42)" stroke-width="7" stroke-linecap="round" style="filter:blur(2.5px)"/>
        <path d="M ${(R - 2) * 0.72} ${-(R - 2) * 0.62} A ${R - 2} ${R - 2} 0 0 1 ${(R - 2) * 0.93} ${-(R - 2) * 0.2}" fill="none" stroke="rgba(255,240,215,.55)" stroke-width="4" stroke-linecap="round" style="filter:blur(1.5px)"/>
      </g>
      <circle r="${R - 108}" fill="url(#ls_rd_g)"/>
      <circle r="${R - 113}" fill="url(#ls_rd_p)"/>
      <circle r="${R - 113}" fill="none" stroke="rgba(80,50,20,.45)" stroke-width="1"/>
      <g transform="rotate(75)"><path d="M ${R - 30} -10 L ${R + 22} -7 Q ${R + 32} 0 ${R + 22} 7 L ${R - 30} 10 Z" fill="url(#ls_rd_g)" stroke="rgba(80,50,20,.7)" stroke-width="1" style="filter:drop-shadow(2px 4px 3px rgba(20,10,3,.6))"/>
        <path d="M ${R - 26} -6 L ${R + 18} -4" stroke="rgba(255,246,226,.8)" stroke-width="1.5" stroke-linecap="round"/></g>
      <circle class="hot" r="31" fill="none" stroke="#FF9A3C" stroke-width="3" opacity="0" style="filter:drop-shadow(0 0 6px rgba(255,154,60,.8))"/>
    </svg>
    <div style="position:absolute;left:${c - 90}px;top:${c - 60}px;width:180px;text-align:center;color:#2B2219">
      <div style="font:500 13px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(43,34,25,.6);margin-top:20px">${P.label}</div>
      <div class="cd" style="font:400 50px/1 var(--serif);letter-spacing:.08em;margin-top:6px;height:52px">&nbsp;</div>
    </div>`;
    return { w, wheel: w.querySelector(".wheel"), hot: w.querySelector(".hot"), cd: w.querySelector(".cd"), holes };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, code = this.params.code;
    const ex = clamp((lt - (d - 0.18)) / 0.18), exE = iCubic(ex);
    const pin = spring(lt, 0.62, 14);
    fx(s.w, clamp(pin * 1.8) * (1 - exE), exE * 6,
      `perspective(1400px) rotateX(${((1 - pin) * 50 + 14).toFixed(2)}deg) rotateZ(${((1 - pin) * -40 - 3 + exE * 20).toFixed(2)}deg) scale(${(0.75 + 0.25 * pin - 0.15 * exE).toFixed(3)})`);
    // each digit: pull clockwise to the stop, brief hold, governed return
    let rot = 0, typed = 0, active = -1;
    [...code].forEach((ch, i) => { const dg = ch === "0" ? 10 : +ch, full = 15 + 30 * dg, t0 = 0.16 + i * 0.27;
      const u = lt - t0; if (u < 0) return;
      const fwd = ioCubic(clamp(u / 0.11)), back = clamp((u - 0.14) / 0.12);
      if (u < 0.26) { rot = full * fwd * (1 - ioSine(back)); active = dg; }
      if (u >= 0.12) typed = i + 1; });
    s.wheel.setAttribute("transform", `rotate(${rot.toFixed(2)})`);
    if (active > 0 && rot > 0.5) { const h = s.holes[active - 1], a = rot * Math.PI / 180;
      s.hot.setAttribute("cx", (h[0] * Math.cos(a) - h[1] * Math.sin(a)).toFixed(1)); s.hot.setAttribute("cy", (h[0] * Math.sin(a) + h[1] * Math.cos(a)).toFixed(1));
      s.hot.setAttribute("opacity", "1"); } else s.hot.setAttribute("opacity", "0");
    s.cd.innerHTML = typed ? code.slice(0, typed).split("").join(" ") : "&nbsp;";
  },
});
