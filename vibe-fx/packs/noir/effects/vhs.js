// VHS: a tasteful tape look. Real line wobble and chroma bleed (an SVG filter on the footage), a rolling tracking band,
// faint scanlines and head-switch noise, with a REC dot and a running tape counter. Bursts of tracking noise in and out.
FX.def("vhs", {
  name: "VHS", cat: "camera",
  desc: "The shot drops onto worn tape: subtle line wobble, red and blue chroma bleed, a rolling tracking band, faint scanlines and a blinking REC counter, all kept restrained.",
  use: "Throwbacks, behind-the-scenes, 'back in the day' or home-video moments; a nostalgic texture change without going cheap.",
  needs: [],
  params: { date: "DEC 07 2026" },
  pre: 0.02, post: 0.08,
  sfx: [["glitch", 0.0, -20], ["pv-click", 0.02, -18], ["pv-tick2", 0.5, -24], ["pv-reverse", 1.0, -22], ["glitch", 1.08, -22]],
  setup(L) {
    const ns = "http://www.w3.org/2000/svg";
    const holder = document.createElementNS(ns, "svg");
    holder.setAttribute("width", "0"); holder.setAttribute("height", "0");
    holder.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;";
    holder.innerHTML = `<filter id="vhsfx-f" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
      <feTurbulence class="tb" type="fractalNoise" baseFrequency="0 0.011" numOctaves="2" seed="3" result="t"/>
      <feColorMatrix in="t" type="matrix" values="1 0 0 0 0  0 0 0 0 .5  0 0 0 0 0  0 0 0 0 1" result="d"/>
      <feDisplacementMap class="dm" in="SourceGraphic" in2="d" scale="10" xChannelSelector="R" yChannelSelector="G" result="w"/>
      <feGaussianBlur in="w" stdDeviation="0.7 0.2" result="wb"/>
      <feColorMatrix in="wb" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feOffset class="or" in="r" dx="5" dy="0" result="ro"/>
      <feColorMatrix in="wb" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
      <feColorMatrix in="wb" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
      <feGaussianBlur in="b" stdDeviation="2.2 0.3" result="bb"/>
      <feOffset class="ob" in="bb" dx="-5" dy="0" result="bo"/>
      <feComposite in="ro" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
      <feComposite in="rg" in2="bo" operator="arithmetic" k2="1" k3="1"/>
    </filter>`;
    document.body.appendChild(holder);
    // tracking band: a slice of the frame torn sideways
    const band = el("div", "abs", L.IF);
    band.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const bandImg = el("div", "abs", band); bandImg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // scanlines + soft bloom of the whole picture
    const scan = el("div", "abs", L.OV);
    scan.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:repeating-linear-gradient(180deg,rgba(0,0,0,.0) 0,rgba(0,0,0,0) 2px,rgba(0,0,0,.55) 3px,rgba(0,0,0,0) 4px);mix-blend-mode:multiply;";
    const glow = el("div", "abs", L.OV);
    glow.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 45%,rgba(255,246,230,.07),rgba(0,0,0,0) 70%);mix-blend-mode:screen;";
    // OSD
    const osd = el("div", "abs", L.OV);
    osd.style.cssText = "left:0;top:0;width:1080px;height:1920px;font:500 34px var(--mono);letter-spacing:.14em;color:#F2EDE3;text-shadow:2px 0 0 rgba(255,60,40,.45),-2px 0 0 rgba(60,140,255,.4);";
    osd.innerHTML = `
      <div style="position:absolute;left:72px;top:392px;display:flex;align-items:center;gap:16px"><span class="rec" style="width:20px;height:20px;border-radius:50%;background:var(--ember);box-shadow:0 0 16px rgba(255,90,31,.8)"></span>REC</div>
      <div style="position:absolute;right:140px;top:392px">SP</div>
      <div style="position:absolute;left:72px;top:1452px;line-height:1.35">
        <div class="ctr">0:06:05:00</div><div style="color:rgba(242,237,227,.75);font-size:28px">${this.params.date}</div></div>
      <div style="position:absolute;right:140px;top:1452px;font-size:34px">▶ PLAY</div>`;
    return { holder, tb: holder.querySelector(".tb"), dm: holder.querySelector(".dm"), or: holder.querySelector(".or"), ob: holder.querySelector(".ob"),
      band, bandImg, scan, glow, osd, rec: osd.querySelector(".rec"), ctr: osd.querySelector(".ctr") };
  },
  frame(k, L, s) {
    const e = k.env(0.08, 0.12, oCubic, iCubic);
    // noise bursts at the edges of the window (tape engaging / ejecting)
    const bIn = 1 - clamp(k.lt / 0.22), bOut = clamp((k.lt - (k.d - 0.16)) / 0.16);
    const burst = Math.max(oCubic(bIn), iCubic(bOut)) * (k.lt >= -0.001 && k.t < k.t1 + 0.04 ? 1 : 0);
    const F = k.F, r = rng(F * 31 + 7);
    // footage through the tape filter (seed changes at ~12 fps, like a real deck)
    s.tb.setAttribute("seed", String(1 + Math.floor(F / 2) % 97));
    s.dm.setAttribute("scale", (e * (9 + 60 * burst)).toFixed(1));
    const ch = e * (4 + 6 * burst);
    s.or.setAttribute("dx", ch.toFixed(1)); s.ob.setAttribute("dx", (-ch).toFixed(1));
    if (e > 0.01) L.video({ filter: `url(#vhsfx-f) contrast(${(1 + 0.08 * e).toFixed(3)}) saturate(${(1 - 0.22 * e).toFixed(3)}) brightness(${(1 + 0.05 * e).toFixed(3)}) sepia(${(0.12 * e).toFixed(3)})` });
    // tiny vertical jitter during bursts
    L.cam({ y: burst * (r() - 0.5) * 24, x: burst * (r() - 0.5) * 8 });
    // rolling tracking band (slowly travels up the frame)
    const by = lerp(1820, 640, ioSine(clamp(k.lt / k.d))), bh = 54 + 30 * burst;
    const m = `linear-gradient(180deg,transparent ${by.toFixed(0)}px,#000 ${(by + 14).toFixed(0)}px,#000 ${(by + bh - 18).toFixed(0)}px,transparent ${(by + bh).toFixed(0)}px)`;
    s.bandImg.style.webkitMaskImage = m; s.bandImg.style.maskImage = m;
    L.frameEl(s.bandImg);
    s.bandImg.style.transform = `translateX(${(16 + 20 * burst).toFixed(1)}px)`;
    s.bandImg.style.filter = "brightness(1.06) contrast(.92) saturate(.7) blur(1.4px)";
    s.band.style.opacity = (e * 0.85).toFixed(3);
    // noise streaks: in the band, at the head-switch zone and all over during bursts
    const c = L.cf;
    c.globalCompositeOperation = "screen";
    const streak = (y, h, a, w) => { c.fillStyle = `rgba(242,237,227,${a.toFixed(3)})`; c.fillRect(r() * 1080 - 100, y, w, h); };
    for (let i = 0; i < 14; i++) streak(by + 8 + r() * (bh - 16), 1 + r() * 1.5, e * (0.06 + r() * 0.16), 60 + r() * 360);
    for (let i = 0; i < 18; i++) streak(1862 + r() * 58, 2 + r() * 3, e * (0.1 + r() * 0.3), 120 + r() * 700);
    const nb = Math.floor(burst * 90);
    for (let i = 0; i < nb; i++) streak(r() * 1920, 1 + r() * 2, 0.08 + r() * 0.3, 40 + r() * 600);
    c.globalCompositeOperation = "source-over";
    if (burst > 0.02) { c.fillStyle = `rgba(242,237,227,${(burst * 0.12).toFixed(3)})`; c.fillRect(0, 0, 1080, 1920); }
    s.scan.style.opacity = (e * 0.22).toFixed(3);
    s.glow.style.opacity = e.toFixed(3);
    // OSD: REC blinks, counter runs
    const oa = clamp((k.lt - 0.06) / 0.06) * (1 - clamp((k.lt - (k.d - 0.1)) / 0.06));
    s.osd.style.opacity = oa.toFixed(3);
    s.osd.style.transform = `translateX(${(burst * (r() - 0.5) * 10).toFixed(1)}px)`;
    s.rec.style.opacity = Math.floor(k.lt * 2.5) % 2 === 0 ? 1 : 0.15;
    const fr = Math.floor((6 * 60 + 5) * 30 + k.lt * 30);
    const hh = Math.floor(fr / 108000), mm = Math.floor(fr / 1800) % 60, ss = Math.floor(fr / 30) % 60, ff = fr % 30;
    txt(s.ctr, `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`);
  },
});
