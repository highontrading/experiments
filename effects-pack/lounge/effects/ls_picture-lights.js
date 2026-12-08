// Picture Lights: brass picture lights appear above three gallery frames and click on one by one; each warm wash of
// light reveals one word of a short phrase printed inside the frame. Then the lights go out and the art returns.
FX.def("ls_picture-lights", {
  name: "Picture Lights", cat: "text",
  desc: "Brass gallery picture lights click on above three frames one after another; each warm wash of light reveals one word of a short phrase printed behind the glass, then the lamps dim and the art returns.",
  use: "Three-word mottos, hooks and taglines ('Less is more'), or any phrase you want to land beat by beat in a premium, room-aware way.",
  needs: ["cut"],
  params: { words: ["Less", "is", "more."] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glow", 0.0, -24, 0], ["pv-click", 0.14, -15, -0.4], ["pv-click", 0.32, -15, 0.05], ["pv-click", 0.5, -15, 0.4], ["pv-shimmer", 0.56, -24, 0.3], ["pv-reverse", 0.94, -22, 0]],
  setup(L) {
    const P = this.params;
    // frames C, D, F: outer TL, TR, BR, BL (world px) and inner mat boxes
    const F = [
      { q: [[254, 396], [472, 407], [472, 697], [256, 694]], ins: 12, fs: 96, w: P.words[0], n: "I" },
      { q: [[505, 375], [672, 385], [670, 595], [504, 590]], ins: 11, fs: 88, w: P.words[1], n: "II" },
      { q: [[700, 395], [811, 400], [807, 542], [700, 537]], ins: 10, fs: 40, w: P.words[2], n: "III", it: 1 }];
    const NS = "http://www.w3.org/2000/svg";
    F.forEach((f, i) => {
      const [TL, TR, , BL] = f.q;
      const x = TL[0] + f.ins, y = TL[1] + f.ins, wd = TR[0] - TL[0] - 2 * f.ins, ht = BL[1] - TL[1] - 2 * f.ins;
      const sk = Math.atan2(TR[1] - TL[1], TR[0] - TL[0]) * 180 / Math.PI;
      // the printed word
      const pr = el("div", "abs", L.IB);
      pr.style.cssText = `left:${x}px;top:${y}px;width:${wd}px;height:${ht}px;transform-origin:0 0;transform:skewY(${sk.toFixed(3)}deg);overflow:hidden;filter:blur(.3px);`;
      const m = Math.round(wd * 0.12);
      pr.innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(130% 100% at 50% 0%, #FBF3E2 0%, #EFE3CB 60%, #DCCBAE 100%)"></div>
        <div style="position:absolute;left:${m}px;right:${m}px;top:${m}px;bottom:${Math.round(m * 1.6)}px;background:#F4ECDD;box-shadow:inset 1px 1px 0 rgba(120,90,60,.35), inset -1px -1px 0 rgba(255,255,255,.7)"></div>
        <div style="position:absolute;left:0;right:0;top:${Math.round(ht * 0.43 - f.fs * 0.55)}px;text-align:center;font:${f.it ? "italic " : ""}400 ${f.fs}px/1 var(--serif);color:#1E1610;letter-spacing:-.01em">${f.w.replace(/\.$/, '<span style="color:#FF9A3C">.</span>')}</div>
        <div style="position:absolute;left:0;right:0;bottom:${Math.round(m * 0.45)}px;text-align:center;font:500 ${Math.max(7, Math.round(f.fs * 0.11))}px var(--mono);letter-spacing:.3em;color:rgba(30,22,16,.5)">${f.n}</div>`;
      // light wash over frame + wall
      const lw = el("div", "abs", L.IB);
      const cx = (TL[0] + TR[0]) / 2, ty = (TL[1] + TR[1]) / 2, fw = TR[0] - TL[0];
      lw.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(${(fw * 0.85).toFixed(0)}px ${(ht * 0.95).toFixed(0)}px at ${cx}px ${ty - 6}px, rgba(255,214,160,.42) 0%, rgba(255,196,130,.18) 40%, rgba(255,190,120,0) 100%);`;
      const lw2 = el("div", "abs", L.IB);
      lw2.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:soft-light;background:radial-gradient(${(fw * 0.9).toFixed(0)}px ${(ht * 1.1).toFixed(0)}px at ${cx}px ${ty}px, rgba(255,230,190,1) 0%, rgba(255,210,150,.5) 50%, rgba(255,190,120,0) 100%);`;
      // the brass lamp: wall plate, arm, hood with a glowing slot
      const bw = Math.max(70, fw * 0.62), sc = bw / 140;
      const sv = document.createElementNS(NS, "svg");
      sv.setAttribute("width", 220); sv.setAttribute("height", 120); sv.setAttribute("viewBox", "-110 -80 220 120");
      sv.style.cssText = `position:absolute;left:${cx - 110}px;top:${ty - 34 - 80}px;overflow:visible;transform-origin:110px 80px;transform:scale(${sc.toFixed(3)});`;
      sv.innerHTML = `<defs>
          <linearGradient id="lsPlBr${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6DDA8"/><stop offset=".22" stop-color="#C99F5C"/><stop offset=".6" stop-color="#7A5627"/><stop offset="1" stop-color="#2E1E0C"/></linearGradient>
          <filter id="lsPlSh${i}" x="-50%" y="-50%" width="200%" height="300%"><feGaussianBlur stdDeviation="4"/></filter></defs>
        <g class="sh" opacity=".5" filter="url(#lsPlSh${i})" transform="translate(6 10)"><rect x="-70" y="-2" width="140" height="20" rx="10" fill="#140A03"/><path d="M0,0 C0,-30 6,-50 8,-62" stroke="#140A03" stroke-width="6" fill="none"/></g>
        <rect x="-9" y="-72" width="18" height="16" rx="4" fill="url(#lsPlBr${i})"/>
        <path d="M0,-58 C2,-40 0,-20 0,-2" stroke="url(#lsPlBr${i})" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect x="-70" y="-4" width="140" height="20" rx="10" fill="url(#lsPlBr${i})"/>
        <rect x="-62" y="-1" width="124" height="2.5" rx="1.2" fill="rgba(255,244,220,.75)"/>
        <rect x="-64" y="12" width="128" height="5" rx="2.5" class="slot" fill="#3A2610"/>
        <ellipse class="glow" cx="0" cy="16" rx="80" ry="10" fill="#FFD9A0" opacity="0" filter="url(#lsPlSh${i})"/>`;
      f.pr = pr; f.lw = lw; f.lw2 = lw2; f.sv = sv; f.slot = sv.querySelector(".slot"); f.glow = sv.querySelector(".glow"); f.sc = sc;
    });
    F.forEach(f => L.IB.appendChild(f.sv));
    return { F };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const off = ioCubic(clamp((lt - (d - 0.26)) / 0.16));
    const gone = iCubic(clamp((lt - (d - 0.14)) / 0.12));
    s.F.forEach((f, i) => {
      const ap = spring(lt - i * 0.03, 0.7, 18);
      fx(f.sv, clamp(ap * 1.5) * (1 - gone), 0, `translateY(${((1 - ap) * -18 + gone * -10).toFixed(1)}px) scale(${f.sc.toFixed(3)})`);
      // click on with a quick filament flicker
      const tOn = 0.14 + i * 0.18, u = lt - tOn;
      let on = u < 0 ? 0 : u < 0.03 ? 0.7 : u < 0.05 ? 0.25 : oCubic(clamp((u - 0.05) / 0.1));
      on *= 1 - off;
      fx(f.lw, on * 0.95); fx(f.lw2, on * 0.85);
      f.glow.setAttribute("opacity", (on * 0.95).toFixed(3));
      f.slot.setAttribute("fill", on > 0.05 ? `rgb(${Math.round(lerp(58, 255, on))},${Math.round(lerp(38, 226, on))},${Math.round(lerp(16, 170, on))})` : "#3A2610");
      // the word is revealed by the light
      const wv = oCubic(clamp((u - 0.03) / 0.16)) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.14)));
      fx(f.pr, wv, (1 - wv) * 3 + 0.3);
    });
  },
});
