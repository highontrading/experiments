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
    w.innerHTML = `<svg width="${D}" height="${D}" viewBox="${-c} ${-c} ${D} ${D}" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <radialGradient id="ls_rd_b" cx="-60" cy="-80" r="${R * 1.6}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4A3524"/><stop offset=".45" stop-color="#24170F"/><stop offset="1" stop-color="#0E0906"/></radialGradient>
        <radialGradient id="ls_rd_p" cx="-40" cy="-50" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FBF4E6"/><stop offset="1" stop-color="#E2D2B4"/></radialGradient>
        <linearGradient id="ls_rd_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".4" stop-color="#E3C48E"/><stop offset=".75" stop-color="#A87A3E"/><stop offset="1" stop-color="#F3D9A4"/></linearGradient>
        <mask id="ls_rd_m"><circle r="${R - 6}" fill="#fff"/>${holes.map(h => `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="29" fill="#000"/>`).join("")}<circle r="${R - 112}" fill="#000"/></mask>
      </defs>
      <ellipse cx="14" cy="26" rx="${R + 12}" ry="${R + 8}" fill="rgba(20,10,3,.5)" style="filter:blur(18px)"/>
      <circle r="${R + 14}" fill="url(#ls_rd_b)"/>
      <circle r="${R + 14}" fill="none" stroke="rgba(255,236,205,.22)" stroke-width="1.5"/>
      <circle r="${R - 4}" fill="url(#ls_rd_p)"/>
      ${holes.map(h => `<text x="${h[0].toFixed(1)}" y="${(h[1] + 12).toFixed(1)}" text-anchor="middle" font-family="Serif" font-size="34" fill="#2B2219">${h[2]}</text>`).join("")}
      <g class="wheel">
        <circle r="${R - 6}" fill="url(#ls_rd_b)" mask="url(#ls_rd_m)"/>
        ${holes.map(h => `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="29" fill="none" stroke="rgba(255,236,205,.28)" stroke-width="1.5"/>`).join("")}
        <circle r="${R - 6}" fill="none" stroke="rgba(255,236,205,.35)" stroke-width="1.5" mask="url(#ls_rd_m)"/>
        <path d="M ${-(R - 20)} -40 A ${R - 20} ${R - 20} 0 0 1 -40 ${-(R - 20)}" fill="none" stroke="rgba(255,240,215,.18)" stroke-width="10" stroke-linecap="round"/>
      </g>
      <circle r="${R - 112}" fill="url(#ls_rd_p)" stroke="url(#ls_rd_g)" stroke-width="4"/>
      <g transform="rotate(75)"><path d="M ${R - 30} -9 L ${R + 22} -6 Q ${R + 30} 0 ${R + 22} 6 L ${R - 30} 9 Z" fill="url(#ls_rd_g)" stroke="rgba(80,50,20,.6)" stroke-width="1"/></g>
      <circle class="hot" r="31" fill="none" stroke="#FF9A3C" stroke-width="3" opacity="0" style="filter:drop-shadow(0 0 6px rgba(255,154,60,.8))"/>
    </svg>
    <div style="position:absolute;left:${c - 90}px;top:${c - 60}px;width:180px;text-align:center;color:#2B2219">
      <div style="font:500 14px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(43,34,25,.6);margin-top:18px">${P.label}</div>
      <div class="cd" style="font:400 50px/1 var(--serif);letter-spacing:.08em;margin-top:8px;height:52px">&nbsp;</div>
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
