// Fingerprint: a frosted wine glass scanner lands on his chest, a champagne scan line reveals the ridges of a
// fingerprint while the ring fills to 100%, then it unlocks with an ember tick.
FX.def("pk_fingerprint", {
  name: "Fingerprint", cat: "ui",
  desc: "A frosted wine-glass biometric scanner lands on his chest: a champagne scan line sweeps the fingerprint and lights its ridges as the gold ring fills and a mono counter runs to 100%, then the print dissolves into an ember tick and a padlock pill clicks open.",
  use: "Access, exclusivity and 'unlocked' moments: members-only drops, secret tips, verified identity, level-ups.",
  needs: [],
  params: { label: "Touch to unlock", done: "Unlocked" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-glass", 0.0, -18], ["pv-pop", 0.06, -22], ["pv-riser", 0.18, -24], ["pv-tick2", 0.3, -26], ["pv-tick2", 0.46, -26], ["pv-tick2", 0.62, -26], ["success", 0.78, -18], ["pv-click", 0.86, -18], ["pv-whoosh", 1.0, -24]],
  setup(L) {
    const P = this.params;
    const CX = 540, CY = 840, RD = 188;
    const R = rng(909);
    let ridges = "";
    for (let i = 0; i < 19; i++) {
      // whorl: concentric, slightly drifting rings with natural breaks
      const rx = 7 + i * 7.4 + (R() - 0.5) * 2, ry = 10 + i * 8.6 + (R() - 0.5) * 2, ox = Math.sin(i * 0.7) * 4, oy = 10 - i * 0.9;
      const k = 0.5523, d = `M${(ox - rx).toFixed(1)},${oy.toFixed(1)} C${(ox - rx).toFixed(1)},${(oy - ry * k).toFixed(1)} ${(ox - rx * k).toFixed(1)},${(oy - ry).toFixed(1)} ${ox.toFixed(1)},${(oy - ry).toFixed(1)} C${(ox + rx * k).toFixed(1)},${(oy - ry).toFixed(1)} ${(ox + rx * 1.02).toFixed(1)},${(oy - ry * k).toFixed(1)} ${(ox + rx * 1.02).toFixed(1)},${(oy + 4).toFixed(1)} C${(ox + rx * 1.04).toFixed(1)},${(oy + ry * k * 1.1).toFixed(1)} ${(ox + rx * k).toFixed(1)},${(oy + ry * 1.05).toFixed(1)} ${(ox + 2).toFixed(1)},${(oy + ry * 1.05).toFixed(1)} C${(ox - rx * k).toFixed(1)},${(oy + ry * 1.05).toFixed(1)} ${(ox - rx).toFixed(1)},${(oy + ry * k).toFixed(1)} ${(ox - rx).toFixed(1)},${(oy + 2).toFixed(1)}`;
      const a = 30 + R() * 90, b = 5 + R() * 6, c = 40 + R() * 120;
      ridges += `<path d="${d}" stroke-dasharray="${i < 1 ? "none" : `${a.toFixed(0)} ${b.toFixed(1)} ${c.toFixed(0)} ${(b * 1.4).toFixed(1)}`}" stroke-dashoffset="${(R() * 200).toFixed(0)}"/>`;
    }
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${CX - 260}px;top:${CY - 260}px;width:520px;height:620px;transform-origin:260px 260px;`;
    root.innerHTML = `
      <div style="position:absolute;left:${260 - RD - 26}px;top:${260 - RD - 26}px;width:${2 * RD + 52}px;height:${2 * RD + 52}px;border-radius:50%;background:radial-gradient(circle at 50% 35%,rgba(122,31,56,.86),rgba(58,12,28,.92));
        box-shadow:0 40px 90px rgba(110,26,49,.45),0 12px 30px rgba(110,26,49,.3), inset 0 2px 0 rgba(255,247,240,.25), inset 0 -20px 40px rgba(20,4,10,.35);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)" class="disc"></div>
      <svg width="520" height="520" viewBox="-260 -260 520 520" style="position:absolute;left:0;top:0;overflow:visible">
        <defs>
          <clipPath id="fp-oval"><ellipse cx="0" cy="8" rx="104" ry="134"/></clipPath>
          <clipPath id="fp-scan"><rect class="scanr" x="-140" y="-160" width="280" height="0"/></clipPath>
          <linearGradient id="fp-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4DDAE"/><stop offset=".5" stop-color="#E2C18A"/><stop offset="1" stop-color="#B8894A"/></linearGradient>
          <linearGradient id="fp-line" x1="0" x2="1"><stop offset="0" stop-color="#E2C18A" stop-opacity="0"/><stop offset=".5" stop-color="#FFF1D6"/><stop offset="1" stop-color="#E2C18A" stop-opacity="0"/></linearGradient>
        </defs>
        <circle r="${RD}" fill="none" stroke="rgba(255,247,240,.14)" stroke-width="6"/>
        <circle class="arc" r="${RD}" fill="none" stroke="url(#fp-gold)" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90)"/>
        <g class="ticks">${Array.from({ length: 60 }, (_, i) => `<line x1="0" y1="${-RD + 16}" x2="0" y2="${-RD + (i % 5 ? 24 : 30)}" stroke="rgba(255,247,240,${i % 5 ? .18 : .4})" stroke-width="2" transform="rotate(${i * 6})"/>`).join("")}</g>
        <g class="print" transform="rotate(-6)">
          <g clip-path="url(#fp-oval)" fill="none" stroke="rgba(255,247,240,.22)" stroke-width="4.2" stroke-linecap="round">${ridges}</g>
          <g clip-path="url(#fp-scan)"><g clip-path="url(#fp-oval)" fill="none" stroke="#FFF1D6" stroke-width="4.2" stroke-linecap="round">${ridges}</g></g>
        </g>
        <rect class="sline" x="-130" y="-1.5" width="260" height="3" fill="url(#fp-line)"/>
        <rect class="sglow" x="-130" y="-16" width="260" height="32" fill="url(#fp-line)" opacity=".25" style="filter:blur(6px)"/>
        <g class="ok" opacity="0"><circle r="70" fill="#FF5A1F"/><circle r="70" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
          <path class="tk" d="M-30 2 L-9 23 L32 -20" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></g>
        <circle class="pulse" r="${RD}" fill="none" stroke="#E2C18A" stroke-width="3" opacity="0"/>
      </svg>
      <div class="pill" style="position:absolute;left:50%;top:${260 + RD + 52}px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;white-space:nowrap;padding:16px 30px 16px 22px;border-radius:999px;background:rgba(58,12,28,.9);box-shadow:var(--shadow-sm);color:var(--cream)">
        <svg width="30" height="34" viewBox="0 0 30 34"><path class="shk" d="M8 15 V10 a7 7 0 0 1 14 0 V15" fill="none" stroke="#E2C18A" stroke-width="3" stroke-linecap="round"/><rect x="3" y="15" width="24" height="17" rx="5" fill="#E2C18A"/><circle cx="15" cy="23.5" r="2.6" fill="#3A0C1C"/></svg>
        <span style="position:relative;display:inline-block;width:250px;height:30px;overflow:hidden">
          <span class="l1" style="position:absolute;left:0;top:0;font:500 22px/30px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(255,247,240,.78)">SCANNING <b class="pc" style="color:#fff">0</b>%</span>
          <span class="l2" style="position:absolute;left:0;top:0;font:700 22px/30px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:#fff;opacity:0">${P.done}</span></span>
      </div>`;
    const q = (c) => root.querySelector("." + c);
    return { root, arc: q("arc"), scanr: q("scanr"), sline: q("sline"), sglow: q("sglow"), print: q("print"), ok: q("ok"), tk: q("tk"), pulse: q("pulse"), pill: q("pill"), shk: q("shk"), l1: q("l1"), l2: q("l2"), pc: q("pc") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const sp = spring(lt, 0.62, 15);
    fx(s.root, clamp(lt / 0.06) * (1 - clamp((ex - 0.4) / 0.6)), (1 - clamp(sp * 1.5)) * 6 + ex * 6, `scale(${(lerp(0.7, 1, sp) * (1 - 0.15 * ex)).toFixed(4)}) translateY(${(ex * 60).toFixed(1)}px)`);
    // scan: two sweeps (down, up) while the ring fills
    const S0 = 0.16, S1 = 0.78, sc = clamp((lt - S0) / (S1 - S0));
    const ring = ioCubic(sc);
    s.arc.setAttribute("stroke-dashoffset", (1 - ring).toFixed(4));
    txt(s.pc, String(Math.round(ring * 100)));
    const sw = sc < 0.55 ? ioSine(sc / 0.55) : 1 - ioSine((sc - 0.55) / 0.45);
    const yy = -150 + 310 * sw;
    const reveal = sc < 0.55 ? yy + 150 : 310;
    s.scanr.setAttribute("height", Math.max(0, reveal).toFixed(1));
    const lineOn = sc > 0 && sc < 1 ? 1 : 0;
    s.sline.setAttribute("transform", `translate(0 ${yy.toFixed(1)})`); s.sglow.setAttribute("transform", `translate(0 ${yy.toFixed(1)})`);
    s.sline.setAttribute("opacity", lineOn); s.sglow.setAttribute("opacity", (0.3 * lineOn).toFixed(2));
    // unlock
    const u = clamp((lt - S1) / 0.2);
    s.print.setAttribute("opacity", (1 - oCubic(u)).toFixed(3));
    s.print.setAttribute("transform", `rotate(-6) scale(${(1 - 0.25 * oCubic(u)).toFixed(3)})`);
    const okp = oBack(u, 2.2);
    s.ok.setAttribute("opacity", clamp(u * 4).toFixed(3));
    s.ok.setAttribute("transform", `scale(${Math.max(0, okp).toFixed(3)})`);
    s.tk.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((lt - S1 - 0.06) / 0.16))).toFixed(3));
    const pu = clamp((lt - S1) / 0.35);
    s.pulse.setAttribute("opacity", (pu > 0 ? 0.8 * (1 - pu) : 0).toFixed(3));
    s.pulse.setAttribute("transform", `scale(${(1 + 0.18 * oCubic(pu)).toFixed(3)})`);
    // pill: lock shackle opens, label flips
    const pp = spring(lt - 0.1, 0.7, 15);
    fx(s.pill, clamp(pp * 2), 0, `translateX(-50%) translateY(${((1 - pp) * 30).toFixed(1)}px)`);
    const lk = oBack(clamp((lt - S1 - 0.06) / 0.16), 2);
    s.shk.setAttribute("transform", `translate(${(lk * 7).toFixed(2)} ${(-lk * 5).toFixed(2)}) rotate(${(lk * 24).toFixed(1)} 22 15)`);
    const fl = oCubic(clamp((lt - S1) / 0.14));
    fx(s.l1, 1 - fl, 0, `translateY(${(-fl * 30).toFixed(1)}px)`);
    fx(s.l2, fl, 0, `translateY(${((1 - fl) * 30).toFixed(1)}px)`);
  },
});
