// Plane Window: the shot is seen from a cabin seat, through a rounded aeroplane window whose blind slides up, then we fly through it.
FX.def("pk_plane-window", {
  name: "Plane Window", cat: "frame",
  desc: "A cream cabin wall closes around the shot with a deep rounded aeroplane window; the ribbed blind glides up to reveal him on the blush set, the glass catches a sheen, then the camera pushes straight through the window back to full frame.",
  use: "Openers, travel and 'next destination' beats: any moment that should feel like a view arriving.",
  needs: [],
  params: { seat: "07A", label: "WINDOW · BLUSH AIR" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -22], ["pv-swipe", 0.16, -15], ["pv-click", 0.6, -18, 0.1], ["pv-whoosh", 0.96, -15]],
  setup(L) {
    const P = this.params;
    const WX = 250, WY = 430, WW = 580, WH = 1120, R = 270;   // window opening
    const rig = el("div", "abs", L.OV);
    rig.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 990px;";
    const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    const B = 46;                                               // bezel depth
    rig.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">
      <defs>
        <linearGradient id="pw-wall" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#FBF4EE"/><stop offset=".55" stop-color="#F3E7E0"/><stop offset="1" stop-color="#E6D3CB"/></linearGradient>
        <radialGradient id="pw-ao" cx="540" cy="990" r="560" gradientUnits="userSpaceOnUse" gradientTransform="translate(540 990) scale(1 1.55) translate(-540 -990)">
          <stop offset=".62" stop-color="#8E2440" stop-opacity=".16"/><stop offset="1" stop-color="#8E2440" stop-opacity="0"/></radialGradient>
        <linearGradient id="pw-bz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9C3BA"/><stop offset=".18" stop-color="#EADBD3"/><stop offset=".85" stop-color="#FBF5F0"/><stop offset="1" stop-color="#FFFAF6"/></linearGradient>
        <linearGradient id="pw-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E1A31" stop-opacity=".55"/><stop offset="1" stop-color="#6E1A31" stop-opacity=".22"/></linearGradient>
        <mask id="pw-m"><rect width="1080" height="1920" fill="#fff"/><path d="${rr(WX, WY, WW, WH, R)}" fill="#000"/></mask>
        <mask id="pw-m2"><rect width="1080" height="1920" fill="#fff"/><path d="${rr(WX - B, WY - B, WW + 2 * B, WH + 2 * B, R + B)}" fill="#000"/></mask>
        <filter id="pw-bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
        <filter id="pw-fib"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .43  0 0 0 0 .1  0 0 0 0 .19  0 0 0 .05 0"/></filter>
      </defs>
      <g mask="url(#pw-m)">
        <rect width="1080" height="1920" fill="url(#pw-wall)"/>
        <rect width="1080" height="1920" filter="url(#pw-fib)"/>
        <rect width="1080" height="1920" fill="url(#pw-ao)" mask="url(#pw-m2)"/>
        <!-- recess shadow cast on the wall just outside the bezel -->
        <path d="${rr(WX - B - 6, WY - B + 4, WW + 2 * B + 12, WH + 2 * B + 10, R + B + 6)}" fill="none" stroke="#8E2440" stroke-opacity=".22" stroke-width="16" filter="url(#pw-bl)" mask="url(#pw-m2)"/>
        <!-- the moulded bezel -->
        <path d="${rr(WX - B, WY - B, WW + 2 * B, WH + 2 * B, R + B)}" fill="url(#pw-bz)"/>
        <path d="${rr(WX - B + 1, WY - B + 1, WW + 2 * B - 2, WH + 2 * B - 2, R + B - 1)}" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="2"/>
        <path d="${rr(WX - 10, WY - 10, WW + 20, WH + 20, R + 10)}" fill="none" stroke="#C9A9A3" stroke-opacity=".55" stroke-width="3"/>
      </g>
      <path d="${rr(WX, WY, WW, WH, R)}" fill="none" stroke="url(#pw-rim)" stroke-width="5"/>
      <!-- top-left sheen on the bezel lip -->
      <path d="M${WX - 22} ${WY + 330} V${WY + R}A${R + 22} ${R + 22} 0 0 1 ${WX + R} ${WY - 22}H${WX + 360}" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
    // inner glass: soft inner shadow + travelling sheen
    const glass = el("div", "abs", rig);
    glass.style.cssText = `left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;border-radius:${R}px;overflow:hidden;box-shadow:inset 0 22px 50px rgba(110,26,49,.28), inset 0 -10px 30px rgba(255,247,240,.25);`;
    const sheen = el("div", "abs", glass);
    sheen.style.cssText = "left:-300px;top:-200px;width:260px;height:1600px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.22) 40%,rgba(255,255,255,.06) 62%,rgba(255,255,255,0));transform-origin:50% 50%;";
    // ribbed pull-down blind
    const blind = el("div", "abs", glass);
    blind.style.cssText = `left:0;top:0;width:${WW}px;height:${WH + 40}px;`;
    blind.innerHTML = `<div style="position:absolute;inset:0 0 40px 0;background:repeating-linear-gradient(180deg,#F7EEE8 0px,#F7EEE8 22px,#EADBD3 23px,#FBF5F1 25px),linear-gradient(180deg,#F8F0EA,#EEE0D8);background-blend-mode:multiply"></div>
      <div style="position:absolute;left:0;right:0;bottom:40px;height:44px;background:linear-gradient(180deg,#FFF9F4,#E9D8CF 70%,#D9C3BA);box-shadow:0 10px 18px rgba(110,26,49,.25)"></div>
      <div style="position:absolute;left:${WW / 2 - 46}px;bottom:${40 + 14}px;width:92px;height:14px;border-radius:7px;background:linear-gradient(180deg,#8E2440,#6E1A31);box-shadow:inset 0 2px 2px rgba(255,255,255,.25)"></div>`;
    // seat placard on the wall
    const plac = el("div", "abs", rig);
    plac.style.cssText = "left:66px;top:1290px;width:150px;color:var(--ink);";
    plac.innerHTML = `<div style="font:400 96px/1 var(--serif);letter-spacing:-.02em;color:var(--wine)">${P.seat.slice(0, 2)}<i>${P.seat.slice(2)}</i></div>
      <div style="height:1px;background:var(--gold);opacity:.7;margin:14px 0 14px"></div>
      <div style="font:500 20px/1.5 var(--mono);letter-spacing:.2em;color:var(--muted)"><span class="dot" style="width:9px;height:9px;margin-right:10px;vertical-align:2px;box-shadow:none"></span>${P.label.split(" · ")[0]}<br>${P.label.split(" · ")[1]}</div>`;
    return { rig, blind, sheen, plac, WH };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.28, iCubic);                           // push through the window
    const zin = k.inn(0.22, oCubic);
    const drift = ioSine(clamp(lt / k.d));
    // camera: pulled back so he sits inside the opening, returns to 1 as we fly through
    const camS = lerp(0.8 + 0.015 * drift, 1, ex);
    L.cam({ s: camS, ox: 540, oy: 990, x: lerp(-10 + 20 * drift, 0, ex) });
    const rs = lerp(1.06, 1, zin) * (1 + 3.2 * ex * ex);
    s.rig.style.transform = `scale(${rs.toFixed(4)})`;
    const bl = ex * 8;
    s.rig.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    s.rig.style.opacity = (1 - clamp((ex - 0.6) / 0.4)).toFixed(3);
    // blind: rises with weight, slight settle at the top
    const bp = lt < 0.16 ? 0 : spring(lt - 0.16, 0.82, 9.5);
    s.blind.style.transform = `translateY(${(-bp * (s.WH + 60)).toFixed(1)}px)`;
    // sheen passes once the blind is up
    const sp = ioCubic(clamp((lt - 0.5) / 0.5));
    s.sheen.style.transform = `translate(${(sp * 1000).toFixed(1)}px,0) rotate(22deg)`;
    // placard
    fx(s.plac, clamp((lt - 0.2) / 0.25) * (1 - ex), 0, `translateY(${((1 - clamp((lt - 0.2) / 0.3, 0, 1)) * 20).toFixed(1)}px)`);
  },
});
