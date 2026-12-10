// Frame Hop: he blinks out of the sofa as a sliver of lamp light, the light arcs up into the big gallery frame (C) and he
// reappears there as a living, print-toned portrait behind the mat and glass, then hops back to his seat.
FX.def("ls_frame-hop", {
  name: "Frame Hop", cat: "person",
  desc: "He blinks out of the sofa as a sliver of warm light, the light arcs up into the big gallery frame behind him and he reappears there as a living, print-toned portrait behind mat and glass, then hops back to his seat.",
  use: "Openers, 'step into the picture' or 'this belongs on the wall' moments; any beat about art, memories or being framed.",
  needs: ["cut", "plate", "head"],
  params: { frame: "C (x306-427, y462-635 art window)" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whip", 0.06, -19, 0.0], ["pv-shimmer", 0.16, -21, -0.3], ["pv-glass", 0.34, -17, -0.35], ["pv-reverse", 0.78, -21, -0.3], ["pv-pop2", 0.98, -16, 0.05]],
  setup(L) {
    const WIN = { x: 306, y: 462, w: 121, h: 173 };          // art window of frame C, inside the cream mat
    // crop of the cut-out used for the portrait (a seated bust, same aspect as the window)
    const CROP = { x: 302, w: 500 }; CROP.h = CROP.w * WIN.h / WIN.w; CROP.y = 664;
    // warm wash on the mat while he is "inside" (light from within the print)
    const glow = el("div", "abs", L.IB);
    glow.style.cssText = `left:${WIN.x - 70}px;top:${WIN.y - 80}px;width:${WIN.w + 140}px;height:${WIN.h + 160}px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(255,214,160,.28),rgba(255,180,110,.10) 60%,rgba(255,180,110,0));mix-blend-mode:screen;`;
    const win = el("div", "abs", L.IB);
    win.style.cssText = `left:${WIN.x}px;top:${WIN.y}px;width:${WIN.w}px;height:${WIN.h}px;overflow:hidden;filter:blur(.45px);`;
    const inner = el("div", "abs", win);
    inner.style.cssText = `left:0;top:0;width:${WIN.w}px;height:${WIN.h}px;overflow:hidden;transform-origin:50% 50%;`;
    // studio backdrop of a printed portrait: warm umber, lit from the lamp side
    const bd = el("div", "abs", inner);
    bd.style.cssText = `inset:0;background:radial-gradient(90% 70% at 38% 34%,#5B4634 0%,#3A2C20 48%,#1E1610 100%);`;
    const s = WIN.w / CROP.w;
    const per = el("div", "person", inner);
    per.style.transformOrigin = "0 0";
    per.style.transform = `translate(${(-CROP.x * s).toFixed(2)}px,${(-CROP.y * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
    per.style.filter = "sepia(.42) saturate(.7) contrast(1.1) brightness(.96)";
    // print finish: vignette + grain-ish tone + glass glare + bevel shadow from the mat
    const fin = el("div", "abs", inner);
    fin.style.cssText = `inset:0;background:radial-gradient(120% 90% at 50% 40%,rgba(0,0,0,0) 55%,rgba(20,10,3,.45) 100%);`;
    const flash = el("div", "abs", inner);
    flash.style.cssText = `inset:0;background:#FFE9C8;mix-blend-mode:screen;opacity:0;`;
    const glare = el("div", "abs", win);
    glare.style.cssText = `left:-140px;top:-40px;width:90px;height:${WIN.h + 80}px;transform:rotate(22deg);
      background:linear-gradient(90deg,rgba(255,244,226,0),rgba(255,244,226,.38),rgba(255,244,226,0));mix-blend-mode:screen;`;
    const glassTint = el("div", "abs", win);
    glassTint.style.cssText = `inset:0;background:linear-gradient(160deg,rgba(255,240,220,.16),rgba(255,240,220,0) 40%,rgba(255,240,220,.06) 80%);
      box-shadow:inset 3px 4px 6px rgba(20,10,3,.55),inset -1px -1px 0 rgba(255,240,220,.25);`;
    // the travelling light (between sofa and frame)
    const mote = el("div", "abs", L.IF);
    mote.style.cssText = `left:0;top:0;width:190px;height:190px;margin:-95px 0 0 -95px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(255,250,240,1) 0%,rgba(255,226,180,.85) 14%,rgba(255,154,60,.42) 34%,rgba(255,154,60,0) 100%);mix-blend-mode:screen;`;
    // the sliver of light he collapses into
    const slit = el("div", "abs", L.IF);
    slit.style.cssText = `left:0;top:0;width:10px;height:900px;margin:0 0 0 -5px;border-radius:6px;
      background:linear-gradient(180deg,rgba(255,226,180,0),rgba(255,246,232,.95) 22%,#fff 50%,rgba(255,246,232,.95) 78%,rgba(255,226,180,0));
      box-shadow:0 0 26px 8px rgba(255,154,60,.45);mix-blend-mode:screen;transform-origin:50% 50%;`;
    const slit2 = slit.cloneNode(); L.IB.appendChild(slit2);
    slit2.style.height = WIN.h + 30 + "px";
    // hole filler: the person mask has holes in his dark shorts; a blurred, darkened copy of the cut-out sits behind the
    // real cut-out (lower body only) so the empty-sofa plate never shows through them while the footage is hidden
    const fill = el("div", "person", L.IB);
    fill.style.cssText += "clip-path:inset(1180px 0 0 0);filter:blur(7px) brightness(.32) saturate(.6);";
    // for the first squeezed frames the mask also misses the edge of his shorts: a patch of the real footage there
    // (behind the cut-out) bridges it until the squeeze is obvious, then fades
    const patch = el("div", "abs", L.IB);
    patch.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;-webkit-mask-image:radial-gradient(ellipse 300px 270px at 430px 1580px,#000 50%,transparent 100%);mask-image:radial-gradient(ellipse 300px 270px at 430px 1580px,#000 50%,transparent 100%);";
    return { patch, fill, WIN, glow, win, inner, per, flash, glare, mote, slit, slit2 };
  },
  frame(k, L, s) {
    const lt = k.lt, W0 = s.WIN;
    const B = k.body, H = k.head;
    const scx = H[0] + 30, scy = 1260;                        // his visual centre on the sofa
    const fcx = W0.x + W0.w / 2, fcy = W0.y + W0.h / 2;       // frame window centre
    // ---- timeline (seconds)
    const OUT0 = 0.05, OUT1 = 0.19;      // collapse on the sofa
    const GO0 = 0.17, GO1 = 0.36;        // light travels up
    const IN0 = 0.33, IN1 = 0.47;        // opens in the frame
    const BK0 = 0.74, BK1 = 0.86;        // closes in the frame
    const RT0 = 0.84, RT1 = 1.0;         // light travels back
    const SB0 = 0.97, SB1 = 1.13;        // opens on the sofa
    const away = lt > OUT1 - 0.005 && lt < SB0 + 0.005;
    const sofaCollapse = lt < OUT0 ? 0 : lt < OUT1 ? iCubic(clamp((lt - OUT0) / (OUT1 - OUT0))) : lt < SB0 ? 1 : 1 - oBack(clamp((lt - SB0) / (SB1 - SB0)), 1.6);
    const sofaOn = sofaCollapse > 0.0005 || away;
    // ---- him on the sofa: the cut-out squeezes into a vertical sliver of light over the empty plate
    vis(s.fill, false); vis(s.patch, false);
    if (sofaOn && lt < SB1 + 0.02) {
      // footage off from the very first squeezed frame: the cut-out (exactly aligned at scale 1) takes over, so there is no
      // ghost of the un-squeezed footage behind the narrowing figure
      L.plate(true); L.video({ opacity: 0 });
      const sx = Math.max(0, 1 - sofaCollapse), bright = 1 + 0.6 * Math.sin(Math.PI * clamp(sofaCollapse));
      const tf = `translate(${scx - 540}px,${scy - 960}px) scale(${sx.toFixed(4)},${(1 + 0.04 * sofaCollapse).toFixed(4)}) translate(${540 - scx}px,${960 - scy}px)`;
      vis(s.fill, sx > 0.004);
      if (sx > 0.004) { L.cut(true, { transform: tf, filter: `brightness(${bright.toFixed(3)}) sepia(${(0.4 * sofaCollapse).toFixed(3)})` });
        L.person(s.fill, k.ft); s.fill.style.transform = tf; s.fill.style.opacity = clamp(sx * 1.5).toFixed(3);
        const pa = clamp((sx - 0.55) / 0.35); vis(s.patch, pa > 0.01); if (pa > 0.01) { L.frameEl(s.patch); s.patch.style.opacity = pa.toFixed(3); s.patch.style.transform = tf; } }
      else L.cut(false);
    }
    // sofa sliver: peaks while collapsing / expanding
    const slA = Math.max(Math.sin(Math.PI * clamp((lt - OUT0 - 0.04) / (OUT1 - OUT0 + 0.08))), Math.sin(Math.PI * clamp((lt - SB0 + 0.05) / 0.13)));
    const slTall = 0.75 + 0.25 * slA;
    vis(s.slit, slA > 0.01);
    if (slA > 0.01) { s.slit.style.opacity = slA.toFixed(3);
      s.slit.style.transform = `translate(${scx}px,${(scy - 450).toFixed(1)}px) scaleY(${slTall.toFixed(3)})`; }
    // ---- the travelling light: a quadratic arc between the two centres
    const arc = (p) => { const cx = (scx + fcx) / 2 - 120, cy = Math.min(scy, fcy) - 260;
      const a = 1 - p; return [a * a * scx + 2 * a * p * cx + p * p * fcx, a * a * (scy - 120) + 2 * a * p * cy + p * p * fcy]; };
    const g1 = clamp((lt - GO0) / (GO1 - GO0)), g2 = clamp((lt - RT0) / (RT1 - RT0));
    const goP = lt < RT0 ? ioCubic(g1) : 1 - ioCubic(g2);
    const moving = (g1 > 0 && g1 < 1) || (g2 > 0 && g2 < 1);
    vis(s.mote, moving);
    const c = L.cf;
    if (moving) {
      const [mx, my] = arc(goP);
      const sz = 0.55 + 0.45 * Math.sin(Math.PI * (lt < RT0 ? g1 : g2));
      s.mote.style.transform = `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px) scale(${sz.toFixed(3)})`;
      s.mote.style.opacity = "1";
      // trail of light behind the mote
      c.save(); c.globalCompositeOperation = "lighter";
      for (let i = 1; i <= 14; i++) {
        const back = i * 0.022, pp = lt < RT0 ? ioCubic(clamp(g1 - back)) : 1 - ioCubic(clamp(g2 - back));
        const [x, y] = arc(pp), a = (1 - i / 15) * 0.32 * sz, r = 16 * (1 - i / 18);
        const gr = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
        gr.addColorStop(0, `rgba(255,214,160,${a.toFixed(3)})`); gr.addColorStop(1, "rgba(255,154,60,0)");
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 2.2, 0, 7); c.fill();
      }
      c.restore();
    }
    // ---- the portrait in the frame
    const fOpen = lt < IN0 ? 0 : lt < BK0 ? oBack(clamp((lt - IN0) / (IN1 - IN0)), 1.4) : 1 - iCubic(clamp((lt - BK0) / (BK1 - BK0)));
    const fOn = fOpen > 0.003;
    vis(s.win, fOn); vis(s.glow, fOn);
    if (fOn) {
      L.person(s.per, k.ft);
      s.inner.style.transform = `scaleX(${clamp(fOpen, 0, 1.08).toFixed(4)})`;
      const fl = Math.max(1 - clamp((lt - IN0) / 0.2), lt > BK0 ? clamp((lt - BK0) / (BK1 - BK0)) : 0);
      s.flash.style.opacity = (0.75 * fl).toFixed(3);
      const gp = ioCubic(clamp((lt - IN1 + 0.02) / 0.38));
      s.glare.style.left = lerp(-140, W0.w + 60, gp).toFixed(1) + "px";
      s.glow.style.opacity = (Math.min(1, fOpen) * (0.6 + 0.4 * Math.sin(Math.PI * clamp((lt - IN0) / 0.5)))).toFixed(3);
      L.cut(false);
    }
    const sl2 = Math.max(Math.sin(Math.PI * clamp((lt - IN0 + 0.04) / (IN1 - IN0 + 0.02))), Math.sin(Math.PI * clamp((lt - BK0 + 0.02) / (BK1 - BK0 + 0.06))));
    vis(s.slit2, sl2 > 0.01);
    if (sl2 > 0.01) { s.slit2.style.opacity = sl2.toFixed(3); s.slit2.style.transform = `translate(${fcx}px,${(W0.y - 15)}px) scaleX(.7)`; }
    if (!sofaOn) { /* footage untouched */ }
  },
});
