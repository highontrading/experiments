// Fitting Room: the camera pulls back to reveal the shot is the centre panel of a gilt three-way mirror; the side wings swing open and reflect him.
FX.def("pk_fitting-room", {
  name: "Fitting Room", cat: "frame",
  desc: "The camera pulls back and the shot becomes the centre glass of a gilt three-way fitting-room mirror on a blush atelier wall; the angled wings swing open on their hinges, each reflecting him, then fold shut as we push back in.",
  use: "Outfit checks, styling and 'every angle' moments: fashion content where the look deserves a second and third view.",
  needs: [],
  params: { plaque: "ATELIER · FITTING Nº 07" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-glass", 0.2, -17, -0.5], ["pv-glass", 0.26, -18, 0.5], ["pv-thump", 0.36, -20], ["pv-shimmer", 0.5, -23], ["pv-reverse", 0.88, -20]],
  setup(L) {
    const P = this.params;
    const room = el("div", "abs", L.OV);
    room.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const wall = el("div", "abs", room);
    wall.style.cssText = `left:-400px;top:-400px;width:1880px;height:2720px;transform-origin:940px 1360px;
      background:radial-gradient(40% 30% at 50% 36%, rgba(255,236,232,.55) 0%, rgba(255,236,232,0) 100%),
        linear-gradient(180deg,#E7AAB3 0%,#DC98A3 58%,#C98290 60.2%,#E3AEB5 60.6%,#E8B7BD 100%);`;
    // the triptych, scaled around the centre glass
    const trip = el("div", "abs", room);
    trip.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    const gold = "linear-gradient(135deg,#F3DDAE 0%,#C9A061 30%,#F1D9A6 52%,#A97B3F 78%,#E2C18A 100%)";
    const shadow = el("div", "abs", trip);
    shadow.style.cssText = "left:150px;top:1428px;width:780px;height:60px;border-radius:50%;background:rgba(110,26,49,.34);filter:blur(22px);";
    const frameBox = (x, w, origin) => {
      const f = el("div", "abs", trip);
      f.style.cssText = `left:${x - 10}px;top:${480 - 10}px;width:${w + 20}px;height:${960 + 20}px;border-radius:12px;padding:10px;background:${gold};
        box-shadow:0 30px 60px rgba(110,26,49,.32), inset 0 0 0 1px rgba(255,255,255,.4);transform-origin:${origin};backface-visibility:hidden;`;
      const g = el("div", "abs", f);
      g.style.cssText = `left:10px;top:10px;width:${w}px;height:960px;overflow:hidden;border-radius:4px;background:#E6A3AC;box-shadow:inset 0 0 0 1px rgba(110,26,49,.35);`;
      return { f, g };
    };
    const C = frameBox(270, 540, "50% 50%");
    const img = el("div", "abs", C.g); img.style.cssText = "left:0;top:0;width:540px;height:960px;background-size:100% 100%;";
    const SW = 260;
    const Lm = frameBox(270 - 14 - SW, SW, "100% 50%"), Rm = frameBox(810 + 14, SW, "0% 50%");
    const side = (m) => { const im = el("div", "abs", m.g);
      im.style.cssText = "left:-140px;top:0;width:540px;height:960px;background-size:100% 100%;transform:scaleX(-1);filter:brightness(.94) saturate(.92);";
      const tint = el("div", "abs", m.g);
      tint.style.cssText = "inset:0;background:linear-gradient(100deg,rgba(110,26,49,.16),rgba(255,247,240,.08) 50%,rgba(110,26,49,.2));";
      const sh = el("div", "abs", m.g);
      sh.style.cssText = "left:-200px;top:-100px;width:120px;height:1300px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.3),rgba(255,255,255,0));";
      return { im, sh }; };
    const sl = side(Lm), sr = side(Rm);
    const csh = el("div", "abs", C.g);
    csh.style.cssText = "left:-260px;top:-100px;width:140px;height:1300px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.22),rgba(255,255,255,0));";
    // brass plaque
    const plaq = el("div", "abs", trip);
    plaq.style.cssText = `left:360px;top:1460px;width:360px;height:44px;border-radius:4px;background:${gold};display:flex;align-items:center;justify-content:center;gap:10px;
      font:600 20px var(--mono);letter-spacing:.14em;color:#4A2A10;box-shadow:0 6px 14px rgba(110,26,49,.25);white-space:nowrap;`;
    plaq.innerHTML = `<span class="dot" style="width:8px;height:8px;box-shadow:none"></span>${P.plaque}`;
    return { room, wall, trip, img, Lm, Rm, sl, sr, csh, plaq, C };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // open: pull back from the centre glass; close: push back in to it
    const op = ioCubic(clamp(lt / 0.42)), cl = ioCubic(clamp((lt - (k.d - 0.34)) / 0.34));
    const open = op * (1 - cl);
    const drift = 1 + 0.025 * ioSine(clamp((lt - 0.3) / (k.d - 0.6)));
    const sc = lerp(2, 0.9, open) * lerp(1, drift, open);
    s.trip.style.transform = `scale(${sc.toFixed(4)})`;
    s.wall.style.transform = `scale(${lerp(1.6, 1, open).toFixed(4)})`;
    // live footage into all three glasses
    L.frameEl(s.img); L.frameEl(s.sl.im); L.frameEl(s.sr.im);
    // wings swing open with a little weight
    const wo = spring(lt - 0.12, 0.62, 11) * (1 - cl);
    const ang = lerp(89, 40, clamp(wo, 0, 1.1));
    s.Lm.f.style.transform = `perspective(1900px) rotateY(${ang.toFixed(2)}deg)`;
    s.Rm.f.style.transform = `perspective(1900px) rotateY(${(-ang).toFixed(2)}deg)`;
    const wv = clamp((89 - ang) / 6).toFixed(3); s.Lm.f.style.opacity = wv; s.Rm.f.style.opacity = wv;
    const sp = ioCubic(clamp((lt - 0.45) / 0.55));
    s.sl.sh.style.transform = `translateX(${(sp * 640).toFixed(1)}px) rotate(16deg)`;
    s.sr.sh.style.transform = `translateX(${(sp * 640).toFixed(1)}px) rotate(16deg)`;
    s.csh.style.transform = `translateX(${(sp * 900).toFixed(1)}px) rotate(16deg)`;
    fx(s.plaq, clamp((open - 0.6) / 0.4), 0);
    // hide the overlay on its very first/last frame so the hand-off to the live shot is exact
    s.room.style.visibility = open < 0.012 ? "hidden" : "visible";
  },
});
