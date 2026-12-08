// Candle Timer: a tall parchment taper in a brass holder stands on the sofa beside him; it lights with a little flare
// and burns down like a progress bar past numerals scored into the wax, a serif countdown ticking beside it, then the
// flame is snuffed in a curl of smoke.
FX.def("ls_candle-timer", {
  name: "Candle Timer", cat: "data",
  desc: "A tall parchment taper in a brass holder stands on the velvet beside him; it lights with a little flare and burns down like a progress bar past hour marks scored into the wax while a serif countdown ticks, then the flame is snuffed in a curl of smoke.",
  use: "Time left, deadlines, 'this takes 30 minutes', slow-living and ritual content, or any countdown that should feel warm rather than techy.",
  needs: [],
  params: { from: 60, to: 15, label: "MIN LEFT" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -21, -0.5], ["pv-glow", 0.1, -20, -0.5], ["pv-tick", 0.3, -24, -0.5], ["pv-tick2", 0.5, -24, -0.5], ["pv-tick", 0.7, -24, -0.5], ["pv-reverse", 0.92, -22, -0.4]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const sv = document.createElementNS(NS, "svg");
    sv.setAttribute("width", 1080); sv.setAttribute("height", 1920); sv.setAttribute("viewBox", "0 0 1080 1920");
    sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
    const CX = 178;
    sv.innerHTML = `<defs>
        <linearGradient id="lsCtWax" x1="0" x2="1"><stop offset="0" stop-color="#B9A684"/><stop offset=".28" stop-color="#F6EEDF"/><stop offset=".55" stop-color="#E9DCC4"/><stop offset="1" stop-color="#8E7C5E"/></linearGradient>
        <linearGradient id="lsCtBr" x1="0" x2="1"><stop offset="0" stop-color="#4A3216"/><stop offset=".25" stop-color="#F3D9A4"/><stop offset=".5" stop-color="#C9A15E"/><stop offset="1" stop-color="#3B2812"/></linearGradient>
        <radialGradient id="lsCtFl" cx=".5" cy=".72" r=".6"><stop offset="0" stop-color="#FFFBEF"/><stop offset=".3" stop-color="#FFE3A8"/><stop offset=".7" stop-color="#FF9A3C"/><stop offset="1" stop-color="#FF7A1E" stop-opacity="0"/></radialGradient>
        <radialGradient id="lsCtGl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFB060" stop-opacity=".7"/><stop offset=".35" stop-color="#FF9A3C" stop-opacity=".26"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient>
        <filter id="lsCtB2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
        <filter id="lsCtB8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        <clipPath id="lsCtClip"><rect class="clip" x="${CX - 40}" y="900" width="80" height="600"/></clipPath>
      </defs>
      <g class="all">
        <ellipse cx="${CX + 14}" cy="1484" rx="96" ry="18" fill="rgba(20,12,6,.55)" filter="url(#lsCtB8)"/>
        <ellipse class="gl" cx="${CX}" cy="1060" rx="260" ry="260" fill="url(#lsCtGl)" style="mix-blend-mode:screen"/>
        <g clip-path="url(#lsCtClip)">
          <rect x="${CX - 27}" y="900" width="54" height="520" fill="url(#lsCtWax)"/>
          <g class="marks" stroke="rgba(110,90,60,.55)" stroke-width="1.6" fill="rgba(110,90,60,.6)" font-family="Serif" font-size="22" text-anchor="middle"></g>
          <path class="dr1" fill="#F2E8D6" stroke="rgba(150,130,100,.35)" stroke-width="1"/>
          <path class="dr2" fill="#EFE4D0" stroke="rgba(150,130,100,.35)" stroke-width="1"/>
        </g>
        <ellipse class="pool" cx="${CX}" rx="27" ry="6" fill="#FFF4DE"/>
        <ellipse class="pool2" cx="${CX}" rx="20" ry="3.5" fill="#FFE2B0" opacity=".8"/>
        <path d="M${CX - 36},1420 C${CX - 36},1440 ${CX + 36},1440 ${CX + 36},1420 L${CX + 32},1404 L${CX - 32},1404 Z" fill="url(#lsCtBr)"/>
        <rect x="${CX - 34}" y="1398" width="68" height="10" rx="3" fill="url(#lsCtBr)"/>
        <rect x="${CX - 8}" y="1434" width="16" height="22" fill="url(#lsCtBr)"/>
        <ellipse cx="${CX}" cy="1468" rx="78" ry="15" fill="url(#lsCtBr)"/>
        <ellipse cx="${CX}" cy="1464" rx="70" ry="10" fill="#E3C48E" opacity=".45"/>
        <path d="M${CX + 76},1466 c18,0 24,-14 12,-20" fill="none" stroke="url(#lsCtBr)" stroke-width="6" stroke-linecap="round"/>
        <line class="wick" x1="${CX}" x2="${CX + 1}" stroke="#2A1A0C" stroke-width="2.5" stroke-linecap="round"/>
        <g class="fl"><ellipse class="halo" cx="0" cy="-26" rx="26" ry="40" fill="#FF9A3C" opacity=".35" filter="url(#lsCtB8)"/>
          <path d="M0,0 C-13,-4 -14,-22 -8,-34 C-4,-44 -1,-52 0,-62 C2,-50 5,-44 9,-34 C14,-22 13,-4 0,0 Z" fill="url(#lsCtFl)" filter="url(#lsCtB2)"/>
          <path d="M0,-4 C-5,-6 -6,-14 -3,-20 C-1,-25 0,-29 0,-32 C1,-28 3,-24 4,-20 C6,-14 5,-6 0,-4 Z" fill="#FFFDF5"/></g>
        <g class="sm" fill="none" stroke="rgba(230,220,205,.5)" stroke-width="5" stroke-linecap="round" filter="url(#lsCtB2)"><path class="s1"/><path class="s2"/></g>
      </g>`;
    L.IF.appendChild(sv);
    const marks = sv.querySelector(".marks"), MK = [];
    ["I", "II", "III", "IV"].forEach((n, i) => { const y = 1080 + i * 80;
      const g = document.createElementNS(NS, "g"); g.innerHTML = `<line x1="${CX - 27}" x2="${CX + 27}" y1="${y}" y2="${y}"/><text x="${CX + 2}" y="${y + 28}" stroke="none">${n}</text>`;
      marks.appendChild(g); MK.push({ g, y }); });
    const ro = el("div", "abs", L.IF);
    ro.style.cssText = "left:252px;top:1236px;text-shadow:0 2px 18px rgba(20,10,3,.75),0 1px 3px rgba(20,10,3,.6);";
    ro.innerHTML = `<div style="font:500 18px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.75)">CANDLE · CLOCK</div>
      <div style="display:flex;align-items:baseline;gap:12px;margin-top:6px"><span class="nm" style="font:400 104px/1 var(--serif);color:#F6EEDF;letter-spacing:-.02em">60</span>
      <span style="font:500 20px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.75)">${this.params.label}</span></div>`;
    const q = (c) => sv.querySelector(c);
    return { sv, CX, MK, ro, nm: ro.querySelector(".nm"), all: q(".all"), clip: q(".clip"), pool: q(".pool"), pool2: q(".pool2"), wick: q(".wick"), fl: q(".fl"),
      gl: q(".gl"), dr1: q(".dr1"), dr2: q(".dr2"), s1: q(".s1"), s2: q(".s2"), sm: q(".sm"), halo: q(".halo") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, CX = s.CX, P = this.params;
    const ap = spring(lt, 0.72, 15), ex = ioCubic(clamp((lt - (d - 0.16)) / 0.14));
    s.sv.style.opacity = (clamp(lt / 0.08) * (1 - ex)).toFixed(3);
    s.all.setAttribute("transform", `translate(0 ${((1 - ap) * 60 + ex * 30).toFixed(1)})`);
    // burn: top of the wax goes down like a progress bar
    const bp = ioSine(clamp((lt - 0.16) / 0.72));
    const top = lerp(1012, 1262, bp);
    s.clip.setAttribute("y", top.toFixed(1)); s.clip.setAttribute("height", (1420 - top).toFixed(1));
    s.pool.setAttribute("cy", top.toFixed(1)); s.pool2.setAttribute("cy", (top + 1).toFixed(1));
    s.wick.setAttribute("y1", (top + 2).toFixed(1)); s.wick.setAttribute("y2", (top - 12).toFixed(1));
    s.MK.forEach(m => { const a = clamp((m.y - top - 4) / 10); m.g.style.opacity = a.toFixed(3); });
    // drips crawl down as it burns
    const dr = (x, len, w) => `M${x - w},${top - 1} L${x + w},${top - 1} L${x + w},${top + len - w} a${w},${w} 0 0 1 ${-2 * w},0 Z`;
    s.dr1.setAttribute("d", dr(CX - 20, 18 + 70 * bp, 4.5));
    s.dr2.setAttribute("d", dr(CX + 17, 10 + 40 * clamp(bp * 1.4 - 0.2), 3.5));
    // flame: ignites with a flare, flickers, snuffed at the end
    const ig = spring(lt - 0.1, 0.45, 18), snuff = ioCubic(clamp((lt - (d - 0.3)) / 0.12));
    const fs = ig * (1 - snuff);
    const fk = 1 + 0.07 * Math.sin(lt * 41) + 0.04 * Math.sin(lt * 67 + 1);
    const sk = 4 * Math.sin(lt * 23);
    s.fl.setAttribute("transform", `translate(${CX} ${top - 10}) skewX(${sk.toFixed(2)}) scale(${(1.45 * fs * (0.95 + 0.05 * fk)).toFixed(3)} ${(1.45 * fs * fk).toFixed(3)})`);
    s.gl.setAttribute("cy", (top - 30).toFixed(1));
    s.gl.style.opacity = (fs * (0.85 + 0.15 * fk)).toFixed(3);
    s.halo.setAttribute("opacity", (0.35 * (1 + 0.6 * Math.max(0, 1 - lt / 0.25))).toFixed(3));
    // smoke after the snuff
    const sp = clamp((lt - (d - 0.2)) / 0.24);
    s.sm.style.opacity = (Math.sin(Math.PI * sp) * 0.9).toFixed(3);
    const y0 = top - 14;
    const wisp = (o) => `M${CX},${y0} C${CX + 14 + o},${y0 - 30 * sp - 10} ${CX - 16 - o},${y0 - 70 * sp - 10} ${CX + 6 + o},${y0 - 120 * sp - 14}`;
    s.s1.setAttribute("d", wisp(0)); s.s2.setAttribute("d", wisp(8)); s.s2.setAttribute("opacity", ".5");
    // readout
    const rin = oCubic(clamp((lt - 0.12) / 0.2));
    fx(s.ro, rin * (1 - ex), 0, `translateY(${((1 - rin) * 20).toFixed(1)}px)`);
    txt(s.nm, String(Math.round(lerp(P.from, P.to, bp))));
  },
});
