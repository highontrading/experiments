// Photo Booth: four flashes capture him; a pearl paper strip with four violet-silver portraits prints out of a slot beside him.
FX.def("pu_photo-booth", {
  name: "Photo Booth", cat: "frame",
  desc: "Four quick booth flashes capture his pose; with each one a pearl paper strip feeds out of a sleek slot beside him, its frames developing from dark into violet-silver portraits, then the finished strip swings gently and drops away.",
  use: "Fun personal moments, outfit or pose sequences, 'memories' and behind-the-scenes beats: anything that should feel like a keepsake.",
  needs: [],
  params: { caption: "Vibe FX", date: "08 · 12 · 26" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20], ["camera-flash", 0.06, -17], ["shutter", 0.2, -18], ["camera-flash", 0.34, -18], ["shutter", 0.48, -17],
        ["paper", 0.54, -18], ["pv-whoosh", 1.0, -20]],
  setup(L) {
    const SX = 62, SY = 396, SW = 220, PW = 196, PH = 244, PAD = 12, GAP = 10, CAP = 86;
    const SH = CAP + 4 * PH + 3 * GAP + PAD;
    const defs = el("div", "abs", L.OV);
    defs.style.cssText = "width:0;height:0;overflow:hidden;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="puPBsilver" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values=".3 .56 .14 0 0  .3 .56 .14 0 0  .3 .56 .14 0 0  0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="table" tableValues=".07 .16 .62 .97"/><feFuncG type="table" tableValues=".05 .12 .56 .95"/><feFuncB type="table" tableValues=".16 .32 .82 1"/></feComponentTransfer></filter></svg>`;
    const clip = el("div", "abs", L.OV);
    clip.style.cssText = `left:${SX - 40}px;top:${SY}px;width:${SW + 120}px;height:${SH + 60}px;overflow:hidden;`;
    const strip = el("div", "abs", clip);
    strip.style.cssText = `left:40px;top:0;width:${SW}px;height:${SH}px;border-radius:4px;background:linear-gradient(180deg,#FBF8FE,#EEE8F6);box-shadow:0 26px 60px rgba(8,4,28,.5), 0 6px 16px rgba(8,4,28,.3);transform-origin:50% 0;`;
    const photos = [0, 1, 2, 3].map(i => {
      const f = el("div", "abs", strip);
      f.style.cssText = `left:${PAD}px;top:${CAP + (3 - i) * (PH + GAP)}px;width:${PW}px;height:${PH}px;background:#120D2A;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(13,10,28,.25);`;
      const im = el("div", "abs", f);
      im.style.cssText = `inset:0;width:${PW}px;height:${PH}px;background-repeat:no-repeat;filter:url(#puPBsilver);`;
      const sheen = el("div", "abs", f);
      sheen.style.cssText = "inset:0;background:linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,0) 40%), radial-gradient(120% 90% at 50% 40%, transparent 60%, rgba(13,10,28,.35));";
      return { f, im };
    });
    const cap = el("div", "abs", strip);
    cap.style.cssText = `left:0;width:${SW}px;top:12px;text-align:center;color:#2A2160;`;
    cap.innerHTML = `<div style="font:400 36px/1 var(--serif);font-style:italic">Vibe FX</div><div style="font:500 16px var(--mono);letter-spacing:.24em;margin-top:6px;opacity:.7">08 · 12 · 26</div>`;
    // the slot it prints from
    const slot = el("div", "abs", L.OV);
    slot.style.cssText = `left:${SX - 26}px;top:${SY - 34}px;width:${SW + 52}px;height:40px;border-radius:14px;background:linear-gradient(180deg, rgba(48,38,98,.92), rgba(18,13,42,.95));border:1px solid rgba(245,241,250,.2);box-shadow:0 18px 40px rgba(8,4,28,.55), inset 0 1px 0 rgba(255,255,255,.12);`;
    slot.innerHTML = `<div style="position:absolute;left:22px;right:22px;top:24px;height:6px;border-radius:3px;background:#07051A;box-shadow:inset 0 2px 3px rgba(0,0,0,.6)"></div>
      <div class="led" style="position:absolute;right:16px;top:9px;width:9px;height:9px;border-radius:50%;background:var(--saffron)"></div>
      <div style="position:absolute;left:18px;top:7px;font:500 13px var(--mono);letter-spacing:.3em;color:rgba(245,241,250,.55)">PHOTO·BOOTH</div>`;
    const count = el("div", "abs", L.OV);
    count.style.cssText = `left:${SX + SW + 44}px;top:${SY - 30}px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;`;
    count.innerHTML = `SHOT <b class="c" style="color:var(--ivory);font-weight:700">1</b> / 4`;
    const flash = el("div", "abs", L.OV);
    flash.style.cssText = "inset:0;width:1080px;height:1920px;background:radial-gradient(90% 70% at 30% 30%, rgba(250,247,255,1), rgba(222,212,255,.85));";
    return { SH, PH, GAP, PAD, CAP, strip, photos, slot, led: slot.querySelector(".led"), count, c: count.querySelector(".c"), flash };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const FL = [0.06, 0.2, 0.34, 0.48];
    const ea = k.env(0.16, 0.2, oExpo, iCubic);
    // flashes
    let fl = 0; FL.forEach(t => { const d = lt - t; if (d >= 0) fl = Math.max(fl, Math.exp(-d * 26)); });
    s.flash.style.opacity = (fl * 0.5).toFixed(3);
    vis(s.flash, fl > 0.01);
    if (fl > 0.01) L.video({ filter: `brightness(${(1 + 0.35 * fl).toFixed(3)})` });
    s.led.style.opacity = (0.35 + 0.65 * fl).toFixed(3);
    s.led.style.boxShadow = `0 0 ${(6 + 20 * fl).toFixed(1)}px rgba(255,181,71,${(0.4 + 0.6 * fl).toFixed(2)})`;
    const shots = FL.filter(t => lt >= t).length;
    txt(s.c, String(Math.max(1, shots)));
    // slot + counter
    fx(s.slot, ea, 0, `translateY(${((1 - ea) * -30).toFixed(1)}px)`);
    fx(s.count, ea * (shots > 0 ? 1 : 0.6), 0, `translateY(${((1 - ea) * -16).toFixed(1)}px)`);
    // print feed: one frame per flash, then the caption
    const cell = s.PH + s.GAP;
    let P = 0;
    FL.forEach((t, i) => { P += (i === 0 ? s.PAD + s.PH : cell) * oQuint(clamp((lt - t - 0.01) / 0.12)); });
    P += (s.SH - (s.PAD + 4 * s.PH + 3 * s.GAP)) * oQuint(clamp((lt - 0.6) / 0.14));
    // after printing it hangs and swings a little, then drops away
    const sw = clamp(lt - 0.62) > 0 ? Math.sin((lt - 0.62) * 9) * Math.exp(-(lt - 0.62) * 3) * 2.2 : 0;
    const drop = iCubic(clamp((lt - (D - 0.2)) / 0.2));
    s.strip.style.transform = `translateY(${(P - s.SH + drop * 1300).toFixed(1)}px) rotate(${(sw + drop * -6).toFixed(3)}deg)`;
    s.strip.style.opacity = (1 - drop * 0.6).toFixed(3);
    // photos: captured frame of each flash, developing from dark
    s.photos.forEach((p, i) => {
      const t = FL[i], f24 = clamp(Math.floor((k.t0 + t) * 24), 0, 357);
      L.frameEl(p.im, f24);
      const sc = [0.5, 0.56, 0.46, 0.53][i], cx = k.head[0] + [0, 12, -8, 6][i], cy = [540, 500, 590, 520][i];
      p.im.style.backgroundSize = `${(1080 * sc).toFixed(1)}px ${(1920 * sc).toFixed(1)}px`;
      p.im.style.backgroundPosition = `${(98 - cx * sc).toFixed(1)}px ${(122 - cy * sc).toFixed(1)}px`;
      const dev = clamp((lt - t - 0.03) / 0.3);
      p.im.style.opacity = oCubic(dev).toFixed(3);
    });
  },
});
