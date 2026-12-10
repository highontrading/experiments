// Battery: a tall glass battery beside him charges from low to full with a liquid fill, rising bubbles and a saffron bolt.
FX.def("pu_battery", {
  name: "Battery", cat: "ui",
  desc: "A tall violet-glass battery springs in beside him and charges from 8% to full: a pearl liquid fill rises with a rolling surface and bubbles, the saffron bolt pulses and the readout counts up to Fully charged.",
  use: "Energy, motivation, 'recharged' or progress beats, and anything about getting to 100%.",
  needs: [],
  params: { from: 8, to: 100 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.5], ["pv-riser", 0.16, -22, -0.4], ["pv-typing", 0.25, -26, -0.4], ["pv-chime", 0.8, -14, -0.4], ["pv-whoosh", 1.0, -21, -0.4]],
  setup(L) {
    const g = el("div", "abs", L.OV);
    g.style.cssText = "left:46px;top:660px;width:270px;height:760px;";
    const W0 = 220, H0 = 440, X0 = 25, Y0 = 40;
    g.innerHTML = `
      <div class="halo" style="position:absolute;left:-60px;top:-40px;width:390px;height:620px;border-radius:50%;background:radial-gradient(closest-side, rgba(185,168,242,.35), rgba(185,168,242,0));"></div>
      <svg width="270" height="540" viewBox="0 0 270 540" style="position:absolute;left:0;top:0;overflow:visible">
        <defs>
          <clipPath id="btClip"><rect x="${X0 + 14}" y="${Y0 + 14}" width="${W0 - 28}" height="${H0 - 28}" rx="38"/></clipPath>
          <linearGradient id="btFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5F1FA"/><stop offset=".45" stop-color="#DCD3F0"/><stop offset="1" stop-color="#B9A8F2"/></linearGradient>
          <linearGradient id="btGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".16"/><stop offset=".25" stop-color="#FFFFFF" stop-opacity=".04"/><stop offset=".8" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".1"/></linearGradient>
          <linearGradient id="btSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
          <filter id="btShadow" x="-40%" y="-20%" width="180%" height="150%"><feDropShadow dx="0" dy="26" stdDeviation="24" flood-color="#08041C" flood-opacity=".5"/></filter>
        </defs>
        <g filter="url(#btShadow)">
          <rect x="${X0 + 70}" y="${Y0 - 22}" width="${W0 - 140}" height="30" rx="12" fill="rgba(245,241,250,.85)"/>
          <rect x="${X0}" y="${Y0}" width="${W0}" height="${H0}" rx="52" fill="rgba(22,16,52,.62)" stroke="rgba(245,241,250,.9)" stroke-width="4"/>
        </g>
        <g clip-path="url(#btClip)">
          <rect x="${X0}" y="${Y0}" width="${W0}" height="${H0}" fill="rgba(13,10,28,.35)"/>
          ${[1, 2, 3, 4].map(i => `<line x1="${X0 + 14}" x2="${X0 + W0 - 14}" y1="${Y0 + 14 + i * (H0 - 28) / 5}" y2="${Y0 + 14 + i * (H0 - 28) / 5}" stroke="rgba(245,241,250,.1)" stroke-width="2"/>`).join("")}
          <path class="liq" fill="url(#btFill)"/>
          <path class="liq2" fill="rgba(255,255,255,.35)"/>
          <g class="bub"></g>
          <rect class="sheen" x="${X0 + 34}" y="${Y0 + 14}" width="26" height="${H0 - 28}" rx="13" fill="url(#btSheen)" opacity=".5"/>
        </g>
        <rect x="${X0}" y="${Y0}" width="${W0}" height="${H0}" rx="52" fill="url(#btGlass)"/>
        <g class="bolt" transform="translate(${X0 + W0 / 2},${Y0 + H0 / 2})">
          <path d="M10 -78 L-38 8 L-4 8 L-14 78 L38 -12 L4 -12 Z" fill="#FFB547" stroke="#161130" stroke-width="4" stroke-linejoin="round"/>
        </g>
      </svg>
      <div style="position:absolute;left:4px;top:520px;white-space:nowrap"><span class="pct" style="font:400 124px/1 var(--serif);color:var(--ivory);letter-spacing:-.03em">8</span><span style="font:italic 400 64px/1 var(--serif);color:var(--lilac);margin-left:4px">%</span></div>
      <div class="st" style="position:absolute;left:8px;top:664px;font:500 21px var(--mono);letter-spacing:.22em;color:var(--bone);white-space:nowrap">CHARGING</div>`;
    const bub = g.querySelector(".bub");
    const r = rng(4242);
    const bubs = [...Array(9)].map(() => { const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("fill", "rgba(255,255,255,.75)"); bub.appendChild(c); return { c, x: X0 + 30 + r() * (W0 - 60), sp: 0.6 + r() * 0.8, ph: r(), rad: 3 + r() * 5 }; });
    return { g, liq: g.querySelector(".liq"), liq2: g.querySelector(".liq2"), bubs, bolt: g.querySelector(".bolt"), pct: g.querySelector(".pct"),
      st: g.querySelector(".st"), halo: g.querySelector(".halo"), X0, Y0, W0, H0 };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, { X0, Y0, W0, H0 } = s;
    const sp = spring(lt, 0.66, 13), ex = k.out(0.2, iCubic);
    fx(s.g, clamp(lt / 0.08) * (1 - ex), ex * 10, `translate(${((1 - sp) * -120 - ex * 60).toFixed(1)}px, ${((1 - sp) * 40).toFixed(1)}px) rotate(${((1 - sp) * -8).toFixed(2)}deg) scale(${(0.9 * (1 - ex * 0.08)).toFixed(3)})`);
    s.g.style.transformOrigin = "0px 480px";
    // charge curve
    const cp = ioCubic(clamp((lt - 0.2) / 0.6));
    const lvl = lerp(P.from, P.to, cp);
    const inner = H0 - 28, top = Y0 + 14 + inner * (1 - lvl / 100);
    const amp = 9 * (1 - clamp((lvl - 92) / 8)) + 1.5, ph = lt * 9;
    const wave = (o, a) => { let d = `M${X0} ${Y0 + H0}`; for (let x = 0; x <= W0; x += 10) d += ` L${X0 + x} ${(top + Math.sin(x / 32 + ph + o) * a).toFixed(2)}`; return d + ` L${X0 + W0} ${Y0 + H0} Z`; };
    s.liq.setAttribute("d", wave(0, amp));
    s.liq2.setAttribute("d", wave(2.1, amp * 0.8).replace(/L(\d+(\.\d+)?) (\d+(\.\d+)?)/g, (m, x, _, y) => `L${x} ${(+y - 6).toFixed(2)}`));
    s.liq2.style.opacity = "0.35";
    // bubbles rise through the liquid
    s.bubs.forEach(b => { const u = ((lt * b.sp + b.ph) % 1); const y = lerp(Y0 + H0 - 20, top + 10, u);
      b.c.setAttribute("cx", (b.x + Math.sin(u * 9 + b.ph * 6) * 5).toFixed(1)); b.c.setAttribute("cy", y.toFixed(1));
      b.c.setAttribute("r", (b.rad * (0.5 + 0.5 * u)).toFixed(2)); b.c.setAttribute("opacity", (y > top + 6 && lt > 0.22 ? 0.8 * Math.sin(Math.PI * u) : 0).toFixed(2)); });
    // bolt pulses while charging, pops when full
    const full = lt > 0.8;
    const pop = full ? spring(lt - 0.8, 0.4, 20) : 0;
    const bs = full ? 0.9 + 0.25 * Math.sin(clamp((lt - 0.8) / 0.18) * Math.PI) : 0.92 + 0.06 * Math.sin(lt * 16);
    s.bolt.setAttribute("transform", `translate(${X0 + W0 / 2},${Y0 + H0 / 2}) scale(${(bs * clamp(spring(lt - 0.08, 0.5, 16))).toFixed(3)})`);
    txt(s.pct, String(Math.round(lvl)));
    txt(s.st, full ? "FULLY CHARGED" : "CHARGING · 2.4 W");
    s.st.style.color = full ? "var(--saffron)" : "var(--bone)";
    s.halo.style.opacity = (0.35 + 0.65 * (full ? Math.max(0.4, 1 - (lt - 0.8) * 1.5) : cp * 0.4)).toFixed(3);
    s.halo.style.transform = `scale(${(1 + 0.1 * (full ? Math.sin(clamp((lt - 0.8) / 0.3) * Math.PI) : 0)).toFixed(3)})`;
  },
});
