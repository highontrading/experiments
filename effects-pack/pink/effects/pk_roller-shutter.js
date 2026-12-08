// Roller Shutter: a cream corrugated shop shutter rolls down over the frame, the enamel sign flips from CLOSED to OPEN, and it rolls back up.
FX.def("pk_roller-shutter", {
  name: "Roller Shutter", cat: "frame",
  desc: "A cream corrugated shop shutter with painted atelier lettering rattles down from its housing and bounces shut on a claret rail; a little enamel sign flips from Closed to Open and the shutter rolls back up to reveal the shot.",
  use: "Openings, launches and 'we're open' moments, or as a playful transition between two looks.",
  needs: [],
  params: { line1: "EST. 2026 — PARIS", word: "Atelier", line3: "SHOWROOM · BY APPOINTMENT" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-riser", 0.02, -26], ["impact", 0.3, -15], ["pv-thump", 0.31, -14], ["pv-click", 0.58, -16], ["pv-swipe", 0.74, -17], ["pv-whoosh", 0.8, -19]],
  setup(L) {
    const P = this.params;
    const sh = el("div", "abs", L.OV);
    sh.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const body = el("div", "abs", sh);
    // corrugated slats: a 54px profile (lit lip, flat face, shaded groove)
    body.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:
      repeating-linear-gradient(180deg, #FFFBF6 0px, #FBF1E9 6px, #F6E8DF 26px, #EEDBD1 42px, #D9B9B2 49px, #C9A09F 51px, #FFF7F0 54px);`;
    // fibre grain
    body.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;opacity:.26;mix-blend-mode:multiply"><filter id="rs-g"><feTurbulence type="fractalNoise" baseFrequency=".8 .06" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .32  0 0 0 0 .36  0 0 0 .32 0"/></filter><rect width="100%" height="100%" filter="url(#rs-g)"/></svg>`;
    // painted lettering (multiplied so the corrugations show through)
    const paint = el("div", "abs", body);
    paint.style.cssText = "left:0;top:690px;width:1080px;text-align:center;mix-blend-mode:multiply;";
    paint.innerHTML = `<div style="font:500 24px/1 var(--mono);letter-spacing:.42em;color:#8E2440;margin-left:.42em">${P.line1}</div>
      <div style="font:italic 400 250px/1 var(--serif);color:#6E1A31;letter-spacing:-.02em;margin-top:26px">${P.word}</div>
      <div style="width:520px;height:2px;margin:34px auto 0;background:#B8894A"></div>
      <div style="font:500 22px/1 var(--mono);letter-spacing:.36em;color:#8E2440;margin-top:30px;margin-left:.36em">${P.line3}</div>`;
    // light: soft daylight falloff + a sheen that travels during the hold
    const shade = el("div", "abs", body);
    shade.style.cssText = "inset:0;background:linear-gradient(180deg, rgba(110,26,49,.10) 0%, rgba(110,26,49,0) 30%, rgba(110,26,49,0) 70%, rgba(110,26,49,.14) 100%), linear-gradient(90deg, rgba(110,26,49,.10), rgba(110,26,49,0) 22%, rgba(110,26,49,0) 78%, rgba(110,26,49,.12));";
    const sheen = el("div", "abs", body);
    sheen.style.cssText = "left:-700px;top:-200px;width:520px;height:2400px;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.38) 50%, rgba(255,255,255,0));transform-origin:50% 50%;mix-blend-mode:screen;";
    // enamel sign hanging on the shutter
    const sign = el("div", "abs", body);
    sign.style.cssText = "left:390px;top:1210px;width:300px;height:110px;perspective:600px;";
    const plate = el("div", "abs", sign);
    plate.style.cssText = "inset:0;border-radius:18px;background:linear-gradient(180deg,#7A1F38,#561328);box-shadow:0 16px 34px rgba(110,26,49,.38), inset 0 1px 0 rgba(255,247,240,.25), inset 0 0 0 5px rgba(226,193,138,.55), inset 0 0 0 6px rgba(110,26,49,.6);display:flex;align-items:center;justify-content:center;gap:18px;font:700 30px/1 var(--mono);letter-spacing:.32em;color:var(--cream);transform-origin:50% 50%;";
    const lamp = el("span", "", plate); lamp.style.cssText = "display:inline-block;width:14px;height:14px;border-radius:50%;";
    const word = el("span", "", plate, "CLOSED");
    const hook = el("div", "abs", body);
    hook.style.cssText = "left:536px;top:1172px;width:8px;height:44px;border-radius:4px;background:linear-gradient(90deg,#B8894A,#E2C18A,#8C6534);";
    // bottom rail: lacquered claret bar with a champagne pull handle
    const rail = el("div", "abs", sh);
    rail.style.cssText = "left:0;top:1850px;width:1080px;height:70px;background:linear-gradient(180deg,#8E2440 0%,#6E1A31 45%,#4E1024 100%);box-shadow:inset 0 2px 0 rgba(255,247,240,.25), inset 0 -2px 0 rgba(0,0,0,.08);";
    rail.innerHTML = `<div style="position:absolute;left:470px;top:18px;width:140px;height:24px;border-radius:12px;background:linear-gradient(180deg,#F0D6A6,#B8894A 60%,#8C6534);box-shadow:0 6px 12px rgba(42,11,20,.35)"></div>`;
    // the claret shadow the rail throws onto the shot below it
    const cast = el("div", "abs", sh);
    cast.style.cssText = "left:0;top:1920px;width:1080px;height:160px;background:linear-gradient(180deg, rgba(110,26,49,.38), rgba(110,26,49,0));";
    // housing box at the top
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:104px;background:linear-gradient(180deg,#FFF7F0 0%,#F3E4DC 70%,#E3C9C0 100%);box-shadow:0 18px 30px rgba(110,26,49,.22), inset 0 -2px 0 rgba(110,26,49,.18);";
    box.innerHTML = `<div style="position:absolute;left:0;right:0;bottom:12px;height:2px;background:rgba(184,137,74,.7)"></div>`;
    return { sh, sheen, plate, lamp, word, box };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // down: accelerate like a falling shutter, hit, small bounce
    const DN = 0.3;
    let y;
    if (lt < DN) { const p = clamp(lt / DN); y = lerp(0, 1920, p * p * (1.2 - 0.2 * p)); }
    else { const b = lt - DN; y = 1920 - 34 * Math.exp(-b * 14) * Math.abs(Math.sin(b * 22)); }
    // up: a short tug, then rolls up fast and eases into the housing
    const UP0 = 0.72, up = clamp((lt - UP0) / 0.4);
    if (lt > UP0) { const tug = Math.sin(clamp((lt - UP0) / 0.08) * Math.PI) * 18 * (1 - up);
      y = 1920 * (1 - ioCubic(up)) + tug * (up < 0.2 ? 1 : 0); }
    if (lt < 0) y = 0;
    s.sh.style.transform = `translateY(${(y - 1920).toFixed(1)}px)`;
    vis(s.sh, y > 0.5);
    // the housing slides down a little at start and back up at the end
    const hb = Math.min(oExpo(clamp(lt / 0.12)), 1 - clamp((lt - 1.04) / 0.12));
    fx(s.box, hb, 0, `translateY(${((1 - hb) * -110).toFixed(1)}px)`);
    // impact: camera nudge
    const hit = lt > DN ? Math.exp(-(lt - DN) * 18) * Math.sin((lt - DN) * 60) : 0;
    L.cam({ y: hit * 6, s: 1 + Math.max(0, hit) * 0.004 });
    // footage dims as it's covered (behind the shutter: only visible at the bottom edge)
    // sheen across the slats during the hold
    const sp = ioCubic(clamp((lt - 0.32) / 0.6));
    s.sheen.style.transform = `translateX(${(sp * 1900).toFixed(1)}px) rotate(14deg)`;
    // sign flips CLOSED -> OPEN
    const fp = clamp((lt - 0.5) / 0.16);
    const ang = ioCubic(fp) * 180;
    const open = ang > 90;
    txt(s.word, open ? "OPEN" : "CLOSED");
    s.lamp.style.background = open ? "var(--ember)" : "rgba(255,247,240,.35)";
    s.lamp.style.boxShadow = open ? "0 0 14px rgba(255,90,31,.8)" : "none";
    const swing = lt > 0.66 ? Math.sin((lt - 0.66) * 16) * Math.exp(-(lt - 0.66) * 5) * 5 : 0;
    s.plate.style.transform = `rotateX(${(open ? ang - 180 : ang).toFixed(2)}deg) rotate(${swing.toFixed(2)}deg)`;
  },
});
