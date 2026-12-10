// Keyhole: the camera pulls back through an ornate keyhole: the shot shrinks into a champagne-gold escutcheon set in a
// cream lacquered door, we peek at him through it for a beat, then push back through the keyhole into the full frame.
FX.def("pk_keyhole", {
  name: "Keyhole", cat: "frame",
  desc: "The camera pulls back through an ornate keyhole: the shot shrinks into a champagne-gold escutcheon set in a cream lacquered door, we peek at him through it for a beat, then push back through the keyhole into the full frame.",
  use: "Secrets, sneak peeks, behind-closed-doors and 'exclusive access' moments: whenever the viewer should feel let in on something.",
  needs: ["head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.34, -15], ["pv-tick2", 0.4, -21], ["pv-reverse", 0.84, -19], ["pv-whoosh", 0.96, -18]],
  setup(L) {
    const CX = 540, CY = 610, PS = 0.9;
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:drop-shadow(0 16px 26px rgba(90,18,40,.42));";
    // keyhole aperture in local coords (centre of the round part at 0,0)
    const hole = "M -48 110 A 120 120 0 1 1 48 110 L 94 430 Q 0 444 -94 430 Z";
    const plate = "M 0 -300 C 34 -300 52 -268 76 -252 C 136 -228 160 -178 156 -116 L 150 330 C 160 396 128 440 84 456 C 56 466 34 500 0 512 C -34 500 -56 466 -84 456 C -128 440 -160 396 -150 330 L -156 -116 C -160 -178 -136 -228 -76 -252 C -52 -268 -34 -300 0 -300 Z";
    const panel = (x, w, y = 150, h = 1640) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#pkkh-pan)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3" transform="translate(-2,-2)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="rgba(150,70,90,.32)" stroke-width="3" transform="translate(2,2)"/>
      <rect x="${x + 26}" y="${y + 26}" width="${w - 52}" height="${h - 52}" rx="3" fill="none" stroke="rgba(150,70,90,.22)" stroke-width="2"/>
      <rect x="${x + 28}" y="${y + 28}" width="${w - 52}" height="${h - 52}" rx="3" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"/>`;
    box.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="pkkh-door" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF9F4"/><stop offset=".55" stop-color="#F8EAE3"/><stop offset="1" stop-color="#EDD6CE"/></linearGradient>
        <linearGradient id="pkkh-pan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4E2DA"/><stop offset=".5" stop-color="#FBF0EA"/><stop offset="1" stop-color="#F2DED6"/></linearGradient>
        <linearGradient id="pkkh-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E7CB"/><stop offset=".35" stop-color="#E2C590"/><stop offset=".7" stop-color="#C49E66"/><stop offset="1" stop-color="#9C7646"/></linearGradient>
        <linearGradient id="pkkh-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#FFF6E6" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <mask id="pkkh-m" maskUnits="userSpaceOnUse" x="-40000" y="-40000" width="80000" height="80000">
          <rect x="-40000" y="-40000" width="80000" height="80000" fill="#fff"/>
          <path d="${hole}" fill="#000" transform="translate(${CX},${CY}) scale(${PS})"/></mask>
        <clipPath id="pkkh-pc"><path d="${plate}"/></clipPath>
      </defs>
      <g class="z">
        <g mask="url(#pkkh-m)">
          <rect x="-40000" y="-40000" width="80000" height="80000" fill="#F8EAE3"/>
          <rect x="0" y="0" width="1080" height="1920" fill="url(#pkkh-door)"/>
          ${panel(70, 230)}${panel(780, 230)}${panel(350, 380, 1240, 550)}
          <g transform="translate(${CX},${CY}) scale(${PS})">
            <path d="${plate}" fill="url(#pkkh-gold)"/>
            <g clip-path="url(#pkkh-pc)"><rect class="sh" x="-120" y="-320" width="110" height="860" fill="url(#pkkh-sheen)" transform="rotate(14)"/></g>
            <path d="${plate}" fill="none" stroke="rgba(255,242,214,.85)" stroke-width="2.5" transform="scale(.93)"/>
            <path d="${plate}" fill="none" stroke="rgba(110,70,30,.45)" stroke-width="2" transform="scale(.9)"/>
            <path d="${plate}" fill="none" stroke="rgba(110,70,30,.5)" stroke-width="2"/>
            ${[[-112, -150], [112, -150], [-108, 380], [108, 380]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="url(#pkkh-gold)" stroke="rgba(110,70,30,.55)" stroke-width="1.5"/><path d="M ${x - 7} ${y} H ${x + 7}" stroke="rgba(90,55,20,.6)" stroke-width="2"/>`).join("")}
            <rect x="-120" y="560" width="240" height="60" rx="8" fill="url(#pkkh-gold)" stroke="rgba(110,70,30,.5)" stroke-width="2"/>
            <rect x="-112" y="568" width="224" height="44" rx="5" fill="none" stroke="rgba(255,242,214,.8)" stroke-width="1.5"/>
            <circle cx="-78" cy="590" r="6" fill="#FF5A1F"/>
            <text x="12" y="597" text-anchor="middle" font-family="Mono" font-weight="700" font-size="21" letter-spacing="5" fill="rgba(90,55,20,.9)">ATELIER</text>
            <path d="${hole}" fill="none" stroke="#6E4A22" stroke-width="10"/>
            <path d="${hole}" fill="none" stroke="rgba(255,236,200,.8)" stroke-width="2.5" transform="translate(0,3) scale(1.07)"/>
          </g>
        </g>
      </g></svg>`;
    return { box, z: box.querySelector(".z"), sh: box.querySelector(".sh"), CX, CY };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // log-space zoom so the pull-back feels like a constant-speed dolly
    const SMAX = 14;
    const pin = ioCubic(clamp(lt / 0.42));
    const pout = ioCubic(clamp((lt - (d - 0.3)) / 0.3));
    const breathe = 1 + 0.04 * ioSine(clamp((lt - 0.4) / (d - 0.7)));
    const S = Math.exp(Math.log(SMAX) * (1 - pin + pout)) * breathe;
    const on = S < SMAX * 0.98;
    vis(s.box, on);
    if (!on) return;
    s.z.setAttribute("transform", `translate(${s.CX} ${s.CY}) scale(${S.toFixed(5)}) translate(${-s.CX} ${-s.CY})`);
    // a slow glint across the brass
    s.sh.setAttribute("x", (-260 + 520 * ioSine(clamp((lt - 0.3) / 0.6))).toFixed(1));
    // depth: the room behind the keyhole sits further away, so it zooms a little against the door
    const depth = Math.min(pin, 1 - pout);
    // and the shot is re-framed so his head sits in the round of the keyhole wherever he looks
    const [hx, ht, , chin] = k.head, hy = (ht + chin) / 2 + 40;
    L.cam({ s: 1 + 0.16 * depth, ox: hx, oy: hy, x: (s.CX - hx) * depth, y: (s.CY - hy) * depth });
    L.video({ filter: `brightness(${(1 - 0.06 * depth).toFixed(3)})` });
    L.grade({ vignette: 1 + 0.6 * depth });
  },
});
