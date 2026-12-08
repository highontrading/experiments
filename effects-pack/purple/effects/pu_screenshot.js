// Screenshot: a pearl shutter flash freezes the frame, which shrinks on a spring into a corner thumbnail,
// gets a "saved" toolbar, then is flicked away.
FX.def("pu_screenshot", {
  name: "Screenshot", cat: "ui",
  desc: "A soft pearl shutter flash freezes the shot, which springs down into a framed corner thumbnail with a glass 'Saved' toolbar and a saffron markup loop scribbled around him, then flicks off screen while the live shot carries on.",
  use: "'Save this', 'screenshot this' and tip moments: whenever you want the viewer to keep what they just saw.",
  needs: [],
  params: { label: "Saved to Photos" },
  pre: 0.0, post: 0.1,
  sfx: [["shutter", 0.03, -13], ["pv-whoosh", 0.12, -19, -0.4], ["pv-pop", 0.46, -18, -0.2], ["paper", 0.52, -22, -0.4], ["pv-swipe", 0.9, -16, -0.6]],
  setup(L) {
    const shot = el("div", "abs", L.OV);
    shot.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;border-radius:88px;overflow:hidden;" +
      "box-shadow:0 70px 170px rgba(8,4,28,.62), 0 20px 50px rgba(8,4,28,.42);";
    const img = el("div", "abs", shot); img.style.cssText = "inset:0;background-size:100% 100%;";
    const rim = el("div", "abs", shot);
    rim.style.cssText = "inset:0;border-radius:88px;border:26px solid #F5F1FA;box-shadow:inset 0 0 0 2px rgba(13,10,28,.12);";
    const mk = el("div", "abs", shot); mk.style.cssText = "inset:0;";
    mk.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">
      <path class="m" d="M705 300 C 640 205, 420 210, 360 330 C 300 450, 390 590, 545 600 C 700 610, 770 480, 735 360 C 715 300, 660 262, 600 250"
        fill="none" stroke="#FFB547" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "inset:0;background:radial-gradient(90% 70% at 50% 45%, #FFFFFF 0%, #F5F1FA 55%, #DCD3F0 100%);";
    const bar = el("div", "abs glass", L.OV);
    bar.style.cssText += ";left:0;top:0;height:112px;border-radius:999px;display:flex;align-items:center;gap:20px;padding:0 30px 0 22px;" +
      "background:rgba(22,16,52,.6);white-space:nowrap;";
    bar.innerHTML = `<div style="width:68px;height:68px;border-radius:50%;background:rgba(245,241,250,.12);display:flex;align-items:center;justify-content:center">
        <svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#F5F1FA" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div><div style="font:600 32px var(--sans);color:var(--ivory);letter-spacing:-.005em">Saved to Photos</div>
        <div class="label" style="font-size:19px;margin-top:4px;color:var(--bone)">1080 × 1920 · PNG</div></div>
      <div style="width:1px;height:56px;background:var(--hair);margin:0 4px"></div>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F5F1FA" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F5F1FA" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>`;
    const m = mk.querySelector('.m'); const ml = m.getTotalLength ? 1500 : 1500; m.setAttribute('stroke-dasharray', '1500 1500');
    return { shot, img, rim, flash, bar, m, pen: bar.querySelectorAll('svg')[1] };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const fShot = clamp(Math.floor((k.t0 + 0.05) * 24), 0, 357);
    const on = lt >= 0.03;
    // shutter flash and a tiny camera flinch
    const fl = lt < 0.03 ? 0 : Math.exp(-(lt - 0.03) / 0.055);
    vis(s.flash, fl > 0.01); s.flash.style.opacity = (fl * 0.92).toFixed(3);
    L.cam({ s: 1 - 0.018 * Math.sin(clamp((lt - 0.02) / 0.2) * Math.PI), ox: 540, oy: 960 });
    // frozen frame shrinks into the corner
    vis(s.shot, on);
    L.frameEl(s.img, fShot);
    const sp = spring(lt - 0.09, 0.74, 12.5);
    const S = lerp(1, 0.3, sp);
    const X1 = 66, Y1 = 1560 - 1920 * 0.3;
    const fly = k.out(0.24, iCubic);
    const x = lerp(0, X1, sp) - fly * 470, y = lerp(0, Y1, sp) + fly * 40;
    const tap = 1 - 0.035 * Math.sin(clamp((lt - 0.62) / 0.16) * Math.PI);
    s.shot.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-fly * 8).toFixed(2)}deg) scale(${(S * tap).toFixed(4)})`;
    // the pearl rim only appears as it becomes a thumbnail
    s.rim.style.opacity = clamp(sp * 1.6).toFixed(3);
    s.shot.style.borderRadius = s.rim.style.borderRadius = `${lerp(0, 88, clamp(sp * 1.5)).toFixed(1)}px`;
    // toolbar
    const bp = spring(lt - 0.42, 0.72, 15);
    const bo = Math.min(clamp(bp * 1.8), 1 - k.out(0.2));
    const bx = 66 + 324 + 26, by = 1560 - 112 - 4;
    fx(s.bar, bo, (1 - clamp(bp * 1.4)) * 6, `translate(${(bx - (1 - bp) * 60 - fly * 60).toFixed(1)}px,${by.toFixed(1)}px) scale(${(0.9 + 0.1 * bp).toFixed(3)})`);
    s.bar.style.transformOrigin = "0 50%";
    // markup: a hand-drawn saffron loop around his head on the thumbnail
    const dr = ioCubic(clamp((lt - 0.5) / 0.3));
    s.m.setAttribute("stroke-dashoffset", (1500 * (1 - dr)).toFixed(1));
    s.m.style.opacity = dr > 0 ? 1 : 0;
    s.pen.style.background = "transparent";
    s.pen.style.transform = `scale(${(1 + 0.25 * Math.sin(clamp((lt - 0.46) / 0.14) * Math.PI)).toFixed(3)})`;
  },
});
