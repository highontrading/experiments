// Retro TV: the shot shrinks into the curved screen of a CRT set standing in the empty studio; scanlines, glass glare,
// a static burst and channel flip to black-and-white, then the camera pushes back through the glass.
FX.def("retro-tv", {
  name: "Retro TV", cat: "frame",
  desc: "The whole shot shrinks into the curved glass of a vintage CRT set standing in the empty studio, with scanlines, phosphor glow and glare; a static burst flips the channel to black-and-white before we push back through the screen.",
  use: "Throwbacks, 'as seen on TV', nostalgia or 'meanwhile' beats: any time the footage should feel broadcast or archival.",
  needs: ["plate", "head"],
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.3, -15], ["glitch", 0.6, -22], ["pv-click", 0.6, -17], ["pv-reverse", 0.92, -18]],
  setup(L) {
    const S1 = { x: 166, y: 990, w: 576, h: 432 };
    // TV body (behind the screen)
    const body = el("div", "abs", L.OV);
    body.style.cssText = "left:108px;top:932px;width:852px;height:550px;border-radius:46px;transform-origin:430px 280px;" +
      "background:linear-gradient(165deg,#3D352E 0%,#241F1B 45%,#13110F 100%);box-shadow:0 60px 90px rgba(0,0,0,.65),0 18px 30px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,236,210,.16),inset 0 -6px 18px rgba(0,0,0,.6);";
    body.innerHTML = `
      <div style="position:absolute;left:38px;top:38px;width:608px;height:474px;border-radius:40px;background:linear-gradient(180deg,#0B0A09,#171513);box-shadow:inset 0 4px 14px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.06)"></div>
      <div style="position:absolute;left:684px;top:48px;width:132px;height:454px;border-radius:18px;background:linear-gradient(180deg,#1E1C1A,#141311);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)">
        ${[0, 1].map(i => `<div style="position:absolute;left:24px;top:${30 + i * 120}px;width:84px;height:84px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4A4540,#1E1C1A 60%,#0E0D0C);box-shadow:0 6px 14px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12)">
          <div class="kn" style="position:absolute;left:39px;top:8px;width:6px;height:26px;border-radius:3px;background:var(--bone);transform-origin:3px 34px;transform:rotate(${i ? 40 : -20}deg)"></div></div>`).join("")}
        ${[0, 1, 2, 3, 4, 5, 6].map(i => `<div style="position:absolute;left:22px;top:${276 + i * 18}px;width:88px;height:6px;border-radius:3px;background:#0A0908;box-shadow:0 1px 0 rgba(255,255,255,.05)"></div>`).join("")}
        <div class="led" style="position:absolute;left:24px;top:414px;width:10px;height:10px;border-radius:50%;background:var(--ember);box-shadow:0 0 12px var(--ember)"></div>
        <div style="position:absolute;left:44px;top:409px;font:500 18px var(--mono);letter-spacing:.16em;color:var(--muted)">VFX·03</div>
      </div>
      <div style="position:absolute;left:120px;bottom:-34px;width:40px;height:36px;border-radius:0 0 8px 8px;background:#0F0E0D"></div>
      <div style="position:absolute;right:120px;bottom:-34px;width:40px;height:36px;border-radius:0 0 8px 8px;background:#0F0E0D"></div>`;
    const shadow = el("div", "abs", L.OV);
    shadow.style.cssText = "left:90px;top:1478px;width:900px;height:90px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,0));";
    // the screen: a clip window holding the footage
    const scr = el("div", "abs", L.OV);
    scr.style.cssText = "left:0;top:0;overflow:hidden;background:#000;";
    const inner = el("div", "abs", scr); inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const noise = el("canvas", "", scr); noise.width = 192; noise.height = 144;
    noise.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;";
    const scan = el("div", "abs", scr);
    scan.style.cssText = "inset:0;background:repeating-linear-gradient(180deg,rgba(0,0,0,.34) 0px,rgba(0,0,0,.34) 2px,rgba(0,0,0,0) 2px,rgba(0,0,0,0) 5px);mix-blend-mode:multiply;";
    const roll = el("div", "abs", scr);
    roll.style.cssText = "left:0;width:100%;height:28%;background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.07),rgba(255,255,255,0));";
    const vig = el("div", "abs", scr);
    vig.style.cssText = "inset:0;box-shadow:inset 0 0 70px 18px rgba(0,0,0,.85),inset 0 0 160px rgba(0,0,0,.5);";
    const glare = el("div", "abs", scr);
    glare.style.cssText = "inset:0;background:radial-gradient(120% 70% at 28% 8%,rgba(255,255,255,.2),rgba(255,255,255,0) 45%),linear-gradient(115deg,rgba(255,255,255,0) 58%,rgba(255,255,255,.07) 62%,rgba(255,255,255,0) 70%);";
    const osd = el("div", "abs", scr);
    osd.style.cssText = "right:42px;top:30px;font:700 34px var(--mono);letter-spacing:.12em;color:#F2EDE3;text-shadow:0 0 10px rgba(242,237,227,.7);";
    return { S1, body, shadow, scr, inner, noise, nctx: noise.getContext("2d"), scan, roll, vig, glare, osd, knob: body.querySelectorAll(".kn")[0] };
  },
  frame(k, L, s) {
    const lt = k.lt, S1 = s.S1, [hx] = k.head;
    // m: 0 = full frame, 1 = inside the TV
    const mIn = oExpo(clamp((lt - 0.02) / 0.34)), mOut = ioCubic(clamp((lt - (k.d - 0.24)) / 0.24));
    const m = mIn * (1 - mOut);
    L.video({ hide: true });
    L.plate(true, `brightness(${(0.62).toFixed(2)})`);
    // screen window and content
    const sx = lerp(0, S1.x, m), sy = lerp(0, S1.y, m), sw = lerp(1080, S1.w, m), sh = lerp(1920, S1.h, m);
    const sig = lerp(1, S1.w / 1000, m);
    const cx = lerp(540, hx, m), cy = lerp(960, 735, m);
    s.scr.style.left = sx.toFixed(2) + "px"; s.scr.style.top = sy.toFixed(2) + "px";
    s.scr.style.width = sw.toFixed(2) + "px"; s.scr.style.height = sh.toFixed(2) + "px";
    s.scr.style.borderRadius = `${(m * 44).toFixed(1)}px / ${(m * 52).toFixed(1)}px`;
    L.frameEl(s.inner);
    s.inner.style.transform = `translate(${(sw / 2 - cx * sig).toFixed(2)}px,${(sh / 2 - cy * sig).toFixed(2)}px) scale(${sig.toFixed(5)})`;
    // channel flip at 0.6 s: static burst, then black-and-white
    const flip = lt > 0.6 ? 1 : 0;
    const stat = lt > 0.58 && lt < 0.7;
    const flick = 1 + 0.04 * Math.sin(lt * 90) * m;
    const bw = flip * m;
    s.inner.style.filter = `grayscale(${bw.toFixed(3)}) sepia(${(0.18 * m * (1 - bw)).toFixed(3)}) contrast(${(1 + 0.18 * m).toFixed(3)}) brightness(${(flick * (1 + 0.06 * m)).toFixed(3)}) saturate(${(1 - 0.15 * m).toFixed(3)})`;
    vis(s.noise, stat && m > 0.5);
    if (stat && m > 0.5) { const g = s.nctx, im = g.createImageData(192, 144), r = rng(k.F * 31 + 5);
      for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); s.noise.style.opacity = (0.92 - 0.6 * clamp((lt - 0.64) / 0.06)).toFixed(3); }
    [s.scan, s.vig, s.glare].forEach(e => e.style.opacity = clamp(m * 1.3).toFixed(3));
    s.roll.style.top = `${(((lt * 0.9) % 1) * 128 - 28).toFixed(1)}%`; s.roll.style.opacity = m.toFixed(3);
    s.osd.innerHTML = flip ? "CH 04" : "CH 03";
    s.osd.style.opacity = (clamp((m - 0.85) / 0.15) * (lt > 0.18 ? 1 : 0)).toFixed(3);
    // body materialises around the shrinking screen
    const bp = clamp((m - 0.35) / 0.65);
    fx(s.body, oCubic(bp), (1 - bp) * 10, `scale(${(1 + 0.18 * (1 - oCubic(bp))).toFixed(4)})`);
    fx(s.shadow, oCubic(bp) * 0.9, 0);
    s.knob.style.transform = `rotate(${(-20 + (lt > 0.6 ? 60 : 0) * ioCubic(clamp((lt - 0.56) / 0.08))).toFixed(1)}deg)`;
  },
});
