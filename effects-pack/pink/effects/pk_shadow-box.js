// Shadow Box: the camera dollies back and the whole shot becomes the back panel of a deep claret-lacquered shadow box
// hung on a blush wall, with shaded inner walls, a brass plaque and a gallery "sold" dot.
FX.def("pk_shadow-box", {
  name: "Shadow Box", cat: "frame",
  desc: "The camera dollies back to reveal he is standing inside a deep claret-lacquered shadow box on a blush gallery wall: shaded inner walls, a soft shadow falling onto the back panel, a brass plaque and an ember 'sold' dot.",
  use: "Collector, archive and 'one of one' moments: present the look as an object worth framing.",
  needs: [],
  params: { plaque: "Nº 07 · Study in Blush" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.3, -15], ["pv-glass", 0.34, -22], ["pv-pop3", 0.62, -20, 0.6], ["pv-reverse", 0.94, -19]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    // geometry (final layout, scaled about 540,940): opening, back panel and moulding rects
    const O = [156, 396, 924, 1548], B = [238, 482, 842, 1500], M = 36, F = [O[0] - M, O[1] - M, O[2] + M, O[3] + M];
    const rect = (r) => `M${r[0]} ${r[1]}H${r[2]}V${r[3]}H${r[0]}Z`;
    const poly = (pts) => pts.map(p => p.join(",")).join(" ");
    box.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="sb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C3C8"/><stop offset=".55" stop-color="#E9AEB6"/><stop offset="1" stop-color="#DE9EA7"/></linearGradient>
        <linearGradient id="sb-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9707C"/><stop offset="1" stop-color="#CF8C96"/></linearGradient>
        <linearGradient id="sb-left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E7A9B1"/><stop offset="1" stop-color="#F0BCC2"/></linearGradient>
        <linearGradient id="sb-right" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#C27C87"/><stop offset="1" stop-color="#D6959E"/></linearGradient>
        <linearGradient id="sb-floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F4CACE"/><stop offset="1" stop-color="#E7AEB5"/></linearGradient>
        <linearGradient id="sb-lac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A2C4A"/><stop offset=".45" stop-color="#7A1F38"/><stop offset="1" stop-color="#4E1024"/></linearGradient>
        <linearGradient id="sb-sh-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A0E20" stop-opacity=".5"/><stop offset="1" stop-color="#4A0E20" stop-opacity="0"/></linearGradient>
        <linearGradient id="sb-sh-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A0E20" stop-opacity=".28"/><stop offset="1" stop-color="#4A0E20" stop-opacity="0"/></linearGradient>
        <linearGradient id="sb-sh-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#4A0E20" stop-opacity=".22"/><stop offset="1" stop-color="#4A0E20" stop-opacity="0"/></linearGradient>
        <linearGradient id="sb-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DDB0"/><stop offset=".4" stop-color="#D3AE72"/><stop offset=".7" stop-color="#E9CB93"/><stop offset="1" stop-color="#A8803F"/></linearGradient>
        <filter id="sb-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
        <filter id="sb-blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <path d="M-1600 -1600H2700V3500H-1600Z ${rect(F)}" fill="url(#sb-wall)" fill-rule="evenodd"/>
      <rect x="${F[0] + 16}" y="${F[1] + 40}" width="${F[2] - F[0] - 8}" height="${F[3] - F[1]}" rx="6" fill="#6E1A31" opacity=".34" filter="url(#sb-blur)"/>
      <rect x="${B[0]}" y="${B[1]}" width="${B[2] - B[0]}" height="110" fill="url(#sb-sh-t)"/>
      <rect x="${B[0]}" y="${B[1]}" width="70" height="${B[3] - B[1]}" fill="url(#sb-sh-l)"/>
      <rect x="${B[2] - 50}" y="${B[1]}" width="50" height="${B[3] - B[1]}" fill="url(#sb-sh-r)"/>
      <polygon points="${poly([[O[0], O[1]], [O[2], O[1]], [B[2], B[1]], [B[0], B[1]]])}" fill="url(#sb-top)"/>
      <polygon points="${poly([[O[0], O[1]], [B[0], B[1]], [B[0], B[3]], [O[0], O[3]]])}" fill="url(#sb-left)"/>
      <polygon points="${poly([[O[2], O[1]], [O[2], O[3]], [B[2], B[3]], [B[2], B[1]]])}" fill="url(#sb-right)"/>
      <polygon points="${poly([[O[0], O[3]], [O[2], O[3]], [B[2], B[3]], [B[0], B[3]]])}" fill="url(#sb-floor)"/>
      <polygon points="${poly([[O[0], O[1]], [O[2], O[1]], [O[2] - 40, O[1] + 46], [O[0] + 40, O[1] + 46]])}" fill="#4A0E20" opacity=".22" filter="url(#sb-blur2)"/>
      <path d="${rect(F)} ${rect(O)}" fill="url(#sb-lac)" fill-rule="evenodd"/>
      <path d="${rect([F[0] + 3, F[1] + 3, F[2] - 3, F[3] - 3])}" fill="none" stroke="rgba(255,220,226,.35)" stroke-width="2"/>
      <path d="${rect([O[0] - 4, O[1] - 4, O[2] + 4, O[3] + 4])}" fill="none" stroke="url(#sb-brass)" stroke-width="5"/>
    </svg>`;
    // brass plaque on the bottom rail
    const plaque = el("div", "abs", box);
    plaque.style.cssText = `left:540px;top:${O[3] + 7}px;transform:translateX(-50%);height:26px;padding:0 18px;border-radius:3px;display:flex;align-items:center;white-space:nowrap;` +
      `background:linear-gradient(135deg,#F3DDB0,#D3AE72 45%,#E9CB93 70%,#A8803F);box-shadow:0 2px 4px rgba(40,6,16,.35), inset 0 1px 0 rgba(255,250,235,.7);` +
      `font:500 15px/1 var(--mono);letter-spacing:.22em;text-transform:uppercase;color:#4A2E10;`;
    plaque.textContent = P.plaque;
    // the gallery's red dot, in ember
    const dot = el("div", "abs", box);
    dot.style.cssText = `left:${F[2] - 66}px;top:${O[3] + 8}px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF8A5A,#FF5A1F 55%,#D8430F);box-shadow:0 3px 6px rgba(110,26,49,.3);`;
    const sheen = el("div", "abs", box);
    sheen.style.cssText = `left:${O[0]}px;top:${O[1]}px;width:${O[2] - O[0]}px;height:${O[3] - O[1]}px;overflow:hidden;`;
    sheen.innerHTML = `<div style="position:absolute;left:-300px;top:-200px;width:220px;height:1600px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.16),rgba(255,255,255,0))"></div>`;
    return { box, plaque, dot, glass: sheen.firstChild, SF: 0.6, OY: 940, CY: 940 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // push in fast (hides the cut into the box), dolly back to reveal it, then push through it again and cut at t1
    const S0 = 1.26, push = oCubic(clamp(lt / 0.1));
    const back = ioCubic(clamp((lt - 0.1) / 0.42)), thru = ioCubic(clamp((k.t - (k.t1 - 0.3)) / 0.3));
    const inBox = lt >= 0.1 && k.t < k.t1;
    let sc = lt < 0.1 ? lerp(1, S0, push) : lerp(lerp(S0, s.SF, back), S0, thru);
    if (k.t >= k.t1) sc = 1;
    const blur = lt < 0.1 ? 5 * Math.sin(Math.PI * push) : 4 * Math.sin(Math.PI * clamp(thru * 1.0)) * (thru > 0.5 ? 1 : thru * 2);
    if (sc !== 1 || blur > 0.05) L.cam({ s: sc, ox: 540, oy: s.OY, blur });
    const g = sc / s.SF;
    s.box.style.transform = `translate(540px,${s.OY}px) scale(${g.toFixed(5)}) translate(-540px,${-s.CY}px)`;
    s.box.style.opacity = inBox ? "1" : "0";
    const out = thru;
    // slow settle during the hold: a touch more push-out, like a camera on a slider
    const pd = clamp((lt - 0.3) / 0.6);
    // gallery details
    const dp = oBack(clamp((lt - 0.58) / 0.22), 2.4);
    s.dot.style.transform = `scale(${(dp * (1 - out)).toFixed(4)})`;
    const pl = clamp((lt - 0.4) / 0.25);
    s.plaque.style.opacity = (oCubic(pl) * (1 - out)).toFixed(3);
    // glass reflection drifts across the opening
    s.glass.style.transform = `translateX(${(ioSine(pd) * 1200).toFixed(1)}px) rotate(14deg)`;
  },
});
