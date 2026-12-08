// Record Sleeve: the live shot shrinks into the photo of a 12-inch jazz record sleeve with a typeset band; the vinyl
// slides out of the sleeve and turns, then slips back and the sleeve zooms back up into the live frame.
FX.def("cs_record-sleeve", {
  name: "Record Sleeve", cat: "frame",
  desc: "The live shot shrinks into the photo of a 12-inch jazz LP sleeve with a typeset cream band and catalogue details; the black vinyl with a vermilion label slides out of the sleeve and turns, then slips back in as the sleeve zooms back up into the live frame.",
  use: "Music moments, 'this is my era', album-style intros, chapter openers and any retro or vinyl-themed beat.",
  needs: [],
  params: { title: "Vibe", sub: "Studio Sessions" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["paper", 0.24, -18, 0.2], ["pv-swipe", 0.34, -18, 0.4], ["pv-thump", 0.6, -20, 0.3], ["pv-reverse", 0.84, -18, 0.2], ["pv-whip", 0.94, -17]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;";
    // vinyl (behind the sleeve)
    const vinyl = el("div", "abs", root);
    vinyl.style.cssText = "left:0;top:0;width:760px;height:760px;border-radius:50%;";
    vinyl.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:50%;box-shadow:0 34px 80px rgba(24,12,4,.6),0 8px 20px rgba(24,12,4,.4)"></div>
      <div class="rot" style="position:absolute;inset:0;border-radius:50%;
        background:repeating-radial-gradient(circle at 50% 50%, #0F0B09 0px, #1C1714 1px, #0D0A08 2px, #14100D 3px),#120D0A;">
        <div style="position:absolute;left:250px;top:250px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle at 60% 35%,#EF6A41,#E4572E 55%,#C2441F);box-shadow:inset 0 0 0 3px rgba(23,17,12,.25)">
          <div style="position:absolute;left:0;right:0;top:46px;text-align:center;font:400 64px/1 var(--serif);font-style:italic;color:#F4EBDD">Vibe</div>
          <div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:700 20px var(--mono);letter-spacing:.24em;color:#F4EBDD">SIDE A</div>
          <div style="position:absolute;left:0;right:0;top:186px;text-align:center;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(244,235,221,.8)">33⅓ RPM</div>
          <div style="position:absolute;left:122px;top:122px;width:16px;height:16px;border-radius:50%;background:#17110C;box-shadow:inset 0 2px 3px rgba(0,0,0,.8)"></div>
        </div>
      </div>
      <div style="position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 10px rgba(30,24,20,.9), inset 0 0 0 12px rgba(255,236,210,.12)"></div>
      <div style="position:absolute;left:232px;top:232px;width:296px;height:296px;border-radius:50%;background:radial-gradient(circle,transparent 128px,#17120F 129px,#17120F 146px,transparent 147px)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 40deg, rgba(255,236,210,0) 0deg, rgba(255,236,210,.10) 12deg, rgba(255,240,220,.55) 24deg, rgba(255,236,210,.10) 36deg, rgba(255,236,210,0) 50deg, rgba(255,236,210,0) 180deg, rgba(255,236,210,.08) 192deg, rgba(255,240,220,.42) 204deg, rgba(255,236,210,.08) 216deg, rgba(255,236,210,0) 230deg);mix-blend-mode:screen;-webkit-mask:radial-gradient(circle,transparent 150px,#000 156px)"></div>
      <div style="display:none;position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg, rgba(255,236,210,0) 0deg, rgba(255,236,210,.22) 28deg, rgba(255,236,210,0) 62deg, rgba(255,236,210,0) 200deg, rgba(255,236,210,.16) 228deg, rgba(255,236,210,0) 262deg);-webkit-mask:radial-gradient(circle,transparent 130px,#000 134px)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:linear-gradient(115deg,rgba(255,240,220,0) 40%,rgba(255,240,220,.12) 58%,rgba(255,240,220,0) 70%)"></div>`;
    // sleeve: photo container + type band
    const sleeve = el("div", "abs", root);
    sleeve.style.cssText = "left:0;top:0;overflow:hidden;background:#F4EBDD;";
    const photo = el("div", "abs", sleeve); photo.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const band = el("div", "abs", sleeve);
    band.style.cssText = "left:0;top:0;width:720px;height:200px;background:linear-gradient(180deg,#F6EEE1,#EDE2CF);transform-origin:0 0;";
    band.innerHTML = `
      <div style="position:absolute;left:40px;top:6px;font:400 164px/1 var(--serif);font-style:italic;letter-spacing:-.03em;color:#17110C" class="tt">Vibe</div>
      <div style="position:absolute;right:40px;top:40px;text-align:right;font:700 24px/1.5 var(--mono);letter-spacing:.2em;color:#17110C">THE QUARTET<br><span style="font-weight:500;color:#8C6A48" class="sb">STUDIO SESSIONS</span><br><span style="font-weight:500;color:#8C6A48">VOL. 7 · 1959</span></div>
      <div style="position:absolute;left:40px;right:40px;bottom:0;height:3px;background:#17110C"></div>`;
    const footBg = el("div", "abs", sleeve); footBg.style.cssText = "left:0;right:0;bottom:0;height:110px;background:linear-gradient(180deg,rgba(23,17,12,0),rgba(23,17,12,.6));";
    const foot = el("div", "abs", sleeve);
    foot.style.cssText = "left:0;top:0;width:720px;transform-origin:0 0;";
    foot.innerHTML = `<div style="position:absolute;left:40px;top:0;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(244,235,221,.92);text-shadow:0 1px 6px rgba(23,17,12,.6)">VFX 4007 · STEREO</div>
      <div style="position:absolute;right:40px;top:0;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(244,235,221,.92);text-shadow:0 1px 6px rgba(23,17,12,.6)">33⅓ LONG PLAYING</div>`;
    // card-stock edge + wear
    const edge = el("div", "abs", sleeve);
    edge.style.cssText = "inset:0;pointer-events:none;box-shadow:inset 0 0 0 2px rgba(244,235,221,.45), inset -3px 0 0 rgba(255,244,226,.55), inset 0 0 40px rgba(60,38,18,.3);" +
      "background:radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 44%, rgba(40,26,14,.10) 45.5%, rgba(40,26,14,.10) 46.5%, rgba(0,0,0,0) 48%)," +
      "repeating-linear-gradient(0deg,rgba(255,240,220,.025) 0 1px,rgba(0,0,0,.025) 1px 3px)," +
      "radial-gradient(18px 18px at 0 0,rgba(244,235,221,.35),rgba(0,0,0,0)),radial-gradient(18px 18px at 100% 100%,rgba(244,235,221,.35),rgba(0,0,0,0)),radial-gradient(18px 18px at 0 100%,rgba(244,235,221,.3),rgba(0,0,0,0));";
    // the open edge the record slides out of
    const slot = el("div", "abs", sleeve); slot.style.cssText = "right:0;top:3%;width:5px;height:94%;background:linear-gradient(90deg,rgba(10,6,3,0),rgba(10,6,3,.85));";
    const shadow = el("div", "abs", root);
    shadow.style.cssText = "left:0;top:0;background:rgba(14,7,2,.75);filter:blur(34px);";
    root.insertBefore(shadow, vinyl);
    return { footBg, slot, root, vinyl, rot: vinyl.querySelector(".rot"), sleeve, photo, band, foot, edge, shadow, tt: band.querySelector(".tt"), sb: band.querySelector(".sb") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d;
    vis(s.root, live); if (!live) return;
    L.hud("min");
    // shrink in (0..0.3), hold, zoom back (last 0.26 s)
    const pin = ioQuint(clamp(lt / 0.32)), pout = ioQuint(clamp((lt - (d - 0.26)) / 0.26));
    const p = pin * (1 - pout);
    // sleeve rect: shifts left while the record is out
    const outV = Math.min(oCubic(clamp((lt - 0.3) / 0.36)), 1 - ioCubic(clamp((lt - (d - 0.36)) / 0.14)));
    const SZ = 720, SX = 180 - 150 * outV, SY = 600;
    const x0 = lerp(0, SX, p), y0 = lerp(0, SY, p), w = lerp(1080, SZ, p), h = lerp(1920, SZ, p);
    Object.assign(s.sleeve.style, { left: x0.toFixed(1) + "px", top: y0.toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", borderRadius: (4 * p).toFixed(1) + "px" });
    // photo: full frame at p=0, a square crop around him at p=1
    L.frameEl(s.photo);
    const kz = lerp(1, SZ / 860, p), fxp = lerp(540, 520, p), fyp = lerp(960, 872, p);
    s.photo.style.transform = `translate(${(w / 2 - fxp * kz).toFixed(1)}px,${(h / 2 - fyp * kz).toFixed(1)}px) scale(${kz.toFixed(4)})`;
    s.photo.style.filter = `sepia(${(0.22 * p).toFixed(3)}) contrast(${(1 + 0.12 * p).toFixed(3)}) saturate(${(1 - 0.22 * p).toFixed(3)})`;
    // type band and catalogue line (typeset in with the shrink)
    const ty = oCubic(clamp((lt - 0.2) / 0.2)) * (1 - clamp((lt - (d - 0.3)) / 0.1));
    s.band.style.transform = `translateY(${((1 - ty) * -200).toFixed(1)}px) scale(${(w / SZ).toFixed(4)})`;
    s.band.style.opacity = clamp(ty * 1.5).toFixed(3);
    s.foot.style.transform = `translate(0px,${(h - 52).toFixed(1)}px) scale(${(w / SZ).toFixed(4)})`;
    s.foot.style.opacity = ty.toFixed(3);
    s.edge.style.opacity = p.toFixed(3); s.footBg.style.opacity = p.toFixed(3); s.slot.style.opacity = p.toFixed(3);
    Object.assign(s.shadow.style, { left: (x0 - 30 * p).toFixed(1) + "px", top: (y0 + 44 * p).toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", opacity: (0.9 * p).toFixed(3) });
    // the room behind falls away into a soft dark blur
    L.video({ blur: 22 * p, filter: `brightness(${(1 - 0.55 * p).toFixed(3)}) saturate(${(1 - 0.2 * p).toFixed(3)})` });
    // vinyl slides out to the right and turns
    const vx = SX + SZ / 2 - 380 + 330 * outV, vy = SY + SZ / 2 - 380;
    vis(s.vinyl, outV > 0.001 && p > 0.9);
    s.vinyl.style.transform = `translate(${vx.toFixed(1)}px,${vy.toFixed(1)}px) scale(0.9)`;
    s.rot.style.transform = `rotate(${(outV * 120 + lt * 60).toFixed(2)}deg)`;
  },
});
