// Polaroid: a flash freezes the moment into an instant photo that drops onto the shot, develops, and gets a handwritten caption.
FX.def("polaroid", {
  name: "Polaroid", cat: "frame",
  desc: "A camera flash freezes the moment into an instant photo that drops onto the live shot, spins and settles with a real shadow, develops from milky white to full colour and signs itself with a handwritten caption.",
  use: "Memories, behind-the-scenes and 'this moment' beats: whenever a shot deserves to be kept.",
  needs: [],
  params: { caption: "the quiet one — dec '26" },
  pre: 0.02, post: 0.1,
  sfx: [["camera-flash", 0.0, -14], ["shutter", 0.01, -16], ["pv-whoosh", 0.05, -20], ["paper", 0.24, -15], ["pv-thump", 0.25, -20], ["pv-shimmer", 0.5, -24]],
  setup(L) {
    const P = this.params;
    const PW = 620, PH = 748, PH0 = 556;   // card, photo size
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${540 - PW / 2}px;top:${960 - PH / 2}px;width:${PW}px;height:${PH}px;`;
    const shadow = el("div", "abs", card);
    shadow.style.cssText = "left:10px;right:10px;top:24px;bottom:-10px;border-radius:8px;background:rgba(0,0,0,.75);";
    const paper = el("div", "abs", card);
    paper.style.cssText = "inset:0;border-radius:6px;overflow:hidden;background:linear-gradient(170deg,#F5F1E8 0%,#EEE8DC 55%,#E6DFD1 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5), inset 0 -40px 60px rgba(120,100,70,.06);";
    paper.innerHTML = `<svg width="${PW}" height="${PH}" style="position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply">
      <filter id="pl-fib"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .42  0 0 0 .35 0"/></filter>
      <rect width="100%" height="100%" filter="url(#pl-fib)"/></svg>`;
    const win = el("div", "abs", paper);
    win.style.cssText = `left:32px;top:32px;width:${PH0}px;height:${PH0}px;overflow:hidden;background:#111;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25);`;
    const crop = 720, sc = PH0 / crop;
    const photo = el("div", "abs", win);
    photo.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:translate(${-180 * sc}px,${-300 * sc}px) scale(${sc});background-size:100% 100%;`;
    const dev = el("div", "abs", win);   // undeveloped emulsion
    dev.style.cssText = "inset:0;background:radial-gradient(120% 100% at 50% 40%, #CFCBC2 0%, #B9B4AA 70%, #A9A397 100%);";
    const gloss = el("div", "abs", win);
    gloss.style.cssText = "left:-60%;top:-60%;width:80%;height:220%;background:linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.22) 45%, rgba(255,255,255,.05) 60%, rgba(255,255,255,0) 100%);mix-blend-mode:screen;";
    const inner = el("div", "abs", win);
    inner.style.cssText = "inset:0;box-shadow:inset 0 0 40px rgba(0,0,0,.35), inset 0 0 0 1px rgba(0,0,0,.3);";
    const cap = el("div", "abs", paper);
    cap.style.cssText = `left:46px;top:${32 + PH0 + 40}px;width:${PW - 92}px;height:90px;overflow:hidden;white-space:nowrap;font:400 58px/90px Hand;color:#1C1B22;transform:rotate(-1.2deg);`;
    cap.innerHTML = `<span class="w" style="display:inline-block">${P.caption}</span>`;
    const stamp = el("div", "abs", paper);
    stamp.style.cssText = `right:34px;top:${32 + PH0 + 14}px;font:500 16px var(--mono);letter-spacing:.2em;color:rgba(28,27,34,.45);`;
    stamp.innerHTML = `<span style="color:#FF5A1F">●</span> VIBE FX · 600`;
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "inset:0;background:#FFFDF8;";
    return { card, shadow, paper, photo, dev, gloss, cap, w: cap.querySelector(".w"), flash };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // freeze the frame that was on screen at t0
    const f0 = Math.min(359, Math.floor(k.t0 * 24 + 1e-6));
    L.frameEl(s.photo, f0);
    // flash: hard on, soft decay
    const fl = lt < 0 ? 0 : lt < 0.03 ? 0.85 : 0.85 * Math.exp(-(lt - 0.03) * 16);
    s.flash.style.opacity = fl.toFixed(3);
    // live shot behind falls back a little (eased back to neutral by t1)
    const bg = k.env(0.18, 0.22, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.32 * bg).toFixed(3)})`, blur: 7 * bg });
    // the drop: from above the lens onto the table, spinning, settling on a spring
    const D = 0.04, sp = spring(lt - D, 0.62, 13);
    const ex = k.out(0.2, iCubic);
    const scl = lerp(1.55, 1, sp) * (1 - 0.06 * ex);
    const rot = lerp(-17, -4, sp) + ex * 14;
    const ty = lerp(-90, 0, sp) + ex * 1500, tx = ex * 200;
    const vis0 = clamp((lt - D) / 0.06);
    s.card.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(3)}deg) scale(${scl.toFixed(4)})`;
    s.card.style.opacity = (vis0 * (1 - clamp((ex - 0.55) / 0.45))).toFixed(3);
    s.card.style.filter = (1 - clamp(sp * 1.4)) * 6 + ex * 4 > 0.05 ? `blur(${((1 - clamp(sp * 1.4)) * 6 + ex * 4).toFixed(2)}px)` : "none";
    // shadow: high and soft while in the air, tight once it lands
    const air = clamp(scl - 1, 0, 0.6) / 0.6;
    s.shadow.style.transform = `translate(${(10 + 40 * air).toFixed(1)}px,${(14 + 70 * air).toFixed(1)}px)`;
    s.shadow.style.filter = `blur(${(22 + 40 * air).toFixed(1)}px)`;
    s.shadow.style.opacity = (0.9 - 0.45 * air).toFixed(3);
    // develop: milky emulsion clears, contrast and colour come up
    const dv = ioSine(clamp((lt - 0.12) / 0.62));
    s.dev.style.opacity = (1 - dv).toFixed(3);
    s.photo.style.filter = `contrast(${lerp(0.7, 1.04, dv).toFixed(3)}) saturate(${lerp(0.3, 0.95, dv).toFixed(3)}) sepia(${lerp(0.35, 0.06, dv).toFixed(3)}) brightness(${lerp(1.25, 1, dv).toFixed(3)})`;
    // gloss: a light sweep across the print during the hold
    const gp = ioCubic(clamp((lt - 0.3) / 0.6));
    s.gloss.style.transform = `translateX(${(gp * 1150).toFixed(1)}px) rotate(18deg)`;
    // handwritten caption writes on left to right
    const wp = ioSine(clamp((lt - 0.36) / 0.5));
    s.cap.style.width = `${(8 + wp * 520).toFixed(1)}px`;
    s.cap.style.opacity = (wp > 0 ? 1 : 0).toFixed(0);
  },
});
