// Darkroom: the room drops to an amber safelight; in a developer tray in front of him a blank sheet of photo paper
// slowly develops his portrait under rippling liquid, then the print is lifted out, dripping, and the lights come back.
FX.def("ls_darkroom", {
  name: "Darkroom", cat: "person",
  desc: "The lounge drops to amber safelight and, in a developer tray in front of him, a blank sheet of photo paper slowly develops his portrait under rippling liquid before the print is lifted out, dripping.",
  use: "Reveals, 'it's developing', memories, photography or film topics, and any idea that takes shape slowly.",
  needs: [],
  params: { label: "DEVELOPER · 20°C" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -20, 0], ["pv-glow", 0.06, -21, 0], ["bubble", 0.2, -27, 0.1], ["pv-shimmer", 0.42, -24, 0], ["pv-swipe", 0.66, -21, 0], ["bubble-pop", 0.84, -28, 0.1], ["pv-reverse", 0.98, -22, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="lsDrRip" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence class="tb" type="turbulence" baseFrequency="0.016 0.024" numOctaves="2" seed="4" result="t"/>
      <feDisplacementMap class="dm" in="SourceGraphic" in2="t" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    L.OV.appendChild(svg);
    const amb = el("div", "abs", L.OV);
    amb.style.cssText = "inset:0;background:radial-gradient(90% 60% at 50% 30%,#FF9A48,#E0702A 60%,#B9561C);mix-blend-mode:multiply;";
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "inset:0;perspective:1700px;perspective-origin:540px 760px;";
    const TX = 150, TY = 1000, TW = 780, TH = 600, TILT = 56;
    const tray = el("div", "abs", stage);
    tray.style.cssText = `left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;transform:rotateX(${TILT}deg);border-radius:30px;
      background:linear-gradient(180deg,#3A2A1E,#140D08);box-shadow:inset 0 0 0 3px rgba(255,200,140,.28),inset 0 0 0 10px rgba(20,12,6,.6),0 0 0 2px rgba(255,190,120,.32),0 60px 80px rgba(10,4,0,.7);`;
    const bath = el("div", "abs", tray);
    bath.style.cssText = `left:24px;top:24px;right:24px;bottom:24px;border-radius:16px;overflow:hidden;
      background:radial-gradient(80% 70% at 50% 45%,#3E220E,#1A0D05);box-shadow:inset 0 10px 24px rgba(0,0,0,.7);`;
    const rings = [0, 1, 2, 3].map(() => { const r = el("div", "abs", bath);
      r.style.cssText = "left:0;top:0;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:2px solid rgba(255,200,140,.4);"; return r; });
    const sheen = el("div", "abs", bath);
    sheen.style.cssText = "left:-40%;top:0;width:60%;height:100%;background:linear-gradient(90deg,rgba(255,190,120,0),rgba(255,190,120,.14),rgba(255,190,120,0));transform:skewX(-20deg);";
    // paper (separate 3D container so it can be lifted out of the tray)
    const pc = el("div", "abs", stage);
    pc.style.cssText = `left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;transform-origin:50% 50%;`;
    const PW = 500, PH = 380;
    const paper = el("div", "abs", pc);
    paper.style.cssText = `left:${(TW - PW) / 2}px;top:${(TH - PH) / 2}px;width:${PW}px;height:${PH}px;background:#F4EEE4;overflow:hidden;
      box-shadow:0 3px 10px rgba(0,0,0,.45);`;
    const img = el("div", "abs", paper);
    img.style.cssText = `left:18px;top:18px;width:${PW - 36}px;height:${PH - 36}px;background-repeat:no-repeat;filter:url(#lsDrRip);`;
    const blank = el("div", "abs", paper);
    blank.style.cssText = "inset:0;background:radial-gradient(90% 80% at 50% 50%,rgba(250,246,238,0) 0%,rgba(250,246,238,0) 100%);";
    const wash = el("div", "abs", paper);   // safelight cast on the paper
    wash.style.cssText = "inset:0;background:linear-gradient(160deg,#FFB070,#E07A28);mix-blend-mode:multiply;opacity:.6;";
    const wet = el("div", "abs", paper);
    wet.style.cssText = "inset:0;background:linear-gradient(175deg,rgba(255,220,180,.35),rgba(255,220,180,0) 30%,rgba(255,220,180,0) 70%,rgba(255,220,180,.25));mix-blend-mode:screen;";
    const liq = el("div", "abs", paper);    // liquid film over the paper while submerged
    liq.style.cssText = "inset:0;background:rgba(70,34,10,.32);";
    // drips + labels
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:170px;top:1072px;display:flex;gap:22px;align-items:center;white-space:nowrap;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(255,200,150,.8)`;
    lab.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--amber);box-shadow:0 0 12px var(--amber)"></span><span>${this.params.label}</span><span class="tm" style="color:var(--ivory)"></span>`;
    const glow = el("div", "abs", L.OV);
    glow.style.cssText = "left:140px;top:-200px;width:800px;height:700px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,140,50,.28),rgba(255,140,50,0));mix-blend-mode:screen;";
    return { amb, stage, tray, rings, sheen, pc, paper, img, wash, wet, liq, cv, g: cv.getContext("2d"), lab, tm: lab.querySelector(".tm"), glow,
      dm: svg.querySelector(".dm"), tb: svg.querySelector(".tb"), TILT, TX, TY, TW, TH, PW, PH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const g = k.env(0.2, 0.2, oCubic, ioCubic);
    L.video({ filter: `grayscale(${(0.9 * g).toFixed(3)}) brightness(${(1 - 0.42 * g).toFixed(3)}) contrast(${(1 + 0.18 * g).toFixed(3)})` });
    s.amb.style.opacity = (0.92 * g).toFixed(3);
    s.glow.style.opacity = g.toFixed(3);
    // tray rises in, sinks out
    const ein = oQuint(clamp((lt - 0.02) / 0.32)), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.stage, Math.min(1, ein * 1.6) * (1 - ex), 0, `translateY(${((1 - ein) * 300 + ex * 260).toFixed(1)}px)`);
    fx(s.lab, oCubic(clamp((lt - 0.12) / 0.2)) * (1 - clamp((lt - 0.6) / 0.12)), 0, `translateY(${((1 - ein) * 300 + ex * 260).toFixed(1)}px)`);
    txt(s.tm, `0:${String(28 + Math.floor(clamp(lt / 0.75) * 32)).padStart(2, "0")}`);
    // development curve: highlights first, then blacks deepen
    const dev = ioSine(clamp((lt - 0.14) / 0.56));
    const url = L.srcUrl(k.ft); L.need(url);
    if (s.img.dataset.u !== url) { s.img.style.backgroundImage = `url("${url}")`; s.img.dataset.u = url; }
    const iw = s.PW - 36, sc = iw / 640;
    s.img.style.backgroundSize = `${(1080 * sc).toFixed(1)}px ${(1920 * sc).toFixed(1)}px`;
    s.img.style.backgroundPosition = `${(-232 * sc).toFixed(1)}px ${(-650 * sc).toFixed(1)}px`;
    s.img.style.opacity = clamp(dev * 1.4).toFixed(3);
    const lift = ioCubic(clamp((lt - 0.64) / 0.3));
    const sub = 1 - lift;
    s.img.style.filter = `${sub > 0.02 ? "url(#lsDrRip) " : ""}grayscale(1) contrast(${lerp(0.3, 1.32, dev).toFixed(3)}) brightness(${lerp(1.7, 0.98, dev).toFixed(3)})`;
    s.dm.setAttribute("scale", (9 * sub).toFixed(2));
    s.tb.setAttribute("baseFrequency", `${(0.016 + 0.002 * Math.sin(lt * 5)).toFixed(4)} ${(0.024 + 0.003 * Math.cos(lt * 4)).toFixed(4)}`);
    s.liq.style.opacity = sub.toFixed(3);
    s.wet.style.opacity = (0.4 + 0.6 * lift).toFixed(3);
    // ripples from an agitation point
    s.rings.forEach((r, i) => {
      const t = (lt - 0.1 - i * 0.16);
      const u = t > 0 ? (t % 0.64) / 0.64 : -1;
      if (u < 0 || t > 0.9) { r.style.opacity = 0; return; }
      r.style.left = "70%"; r.style.top = "30%";
      r.style.transform = `scale(${(0.2 + u * 3.2).toFixed(3)})`;
      r.style.opacity = ((1 - u) * 0.8).toFixed(3);
    });
    s.sheen.style.left = lerp(-60, 110, ioSine(clamp(lt / d))).toFixed(1) + "%";
    // lift the print out toward camera
    s.pc.style.transform = `translateY(${(-130 * lift).toFixed(1)}px) translateZ(${(90 * lift).toFixed(1)}px) rotateX(${(s.TILT * (1 - lift)).toFixed(2)}deg) rotateZ(${(-3 * (1 - lift) + 1.5 * lift).toFixed(2)}deg)`;
    s.paper.style.boxShadow = `0 ${(3 + 40 * lift).toFixed(1)}px ${(10 + 50 * lift).toFixed(1)}px rgba(0,0,0,${(0.45 + 0.1 * lift).toFixed(2)})`;
    // drips off the bottom edge once lifted
    const c = s.g; c.clearRect(0, 0, 1080, 1920);
    if (lift > 0.6) {
      const ey = (1 - ex) * 0 + ex * 260;
      const by = 1000 + 300 - 130 + 190 * 1.05 + ey, r = rng(17);
      for (let i = 0; i < 9; i++) {
        const x = 300 + r() * 480, ph = r() * 0.3, per = 0.24 + r() * 0.12;
        const t = lt - 0.8 - ph; if (t < 0) continue;
        const u = (t % per) / per, y = by + 0.5 * 5200 * Math.pow(u * per, 2);
        const a = (1 - u) * (1 - ex);
        c.fillStyle = `rgba(255,190,120,${(0.75 * a).toFixed(3)})`;
        c.beginPath(); c.ellipse(x, y, 3, 6 + 10 * u, 0, 0, 7); c.fill();
        c.fillStyle = `rgba(255,240,220,${(0.8 * a).toFixed(3)})`;
        c.beginPath(); c.arc(x - 1, y - 2, 1.2, 0, 7); c.fill();
        // bead hanging on the edge
        c.fillStyle = `rgba(255,190,120,${(0.6 * (1 - ex)).toFixed(3)})`;
        c.beginPath(); c.ellipse(x, by - 2, 4, 3 + 3 * Math.sin(Math.PI * u), 0, 0, 7); c.fill();
      }
    }
  },
});
