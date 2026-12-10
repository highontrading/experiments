// Glissando Wipe: a giant ivory-and-ebony keyboard rises key by key across the frame, a glissando ripples down it, then the keys
// dip away into the screen one after another (left to right), uncovering the shot.
FX.def("cs_glissando-wipe", {
  name: "Glissando Wipe", cat: "frame",
  desc: "Giant lacquered ivory and ebony piano keys rise one after another across the whole frame, a glissando ripples down them, then they dip away into the screen key by key like fingers running down the keyboard, uncovering the shot.",
  use: "Musical transitions and section changes: piano, rhythm or 'run-through' moments, or any cut that should feel like a flourish.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.06,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-shimmer", 0.12, -20, 0], ["pv-glow", 0.4, -19, 0.2], ["pv-whoosh", 0.62, -18, 0.4], ["pv-thump", 0.98, -20, 0.4]],
  setup(L) {
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1700px;perspective-origin:540px 600px;overflow:hidden;";
    const NW = 9, KW = 120;
    const keys = [];
    for (let i = 0; i < NW; i++) {
      const k = el("div", "abs", stage);
      k.style.cssText = `left:${i * KW}px;top:-10px;width:${KW}px;height:1940px;transform-origin:50% 0;backface-visibility:hidden;`;
      k.innerHTML = `<div style="position:absolute;inset:0 2px 0 2px;border-radius:0 0 14px 14px;
          background:linear-gradient(90deg, #DCCDB5 0%, #F3EADB 14%, #F6EEE1 70%, #FFF8EC 90%, #E4D6BF 100%);
          box-shadow:inset 0 -46px 0 -2px rgba(186,164,130,.55), inset 0 -48px 0 -1px rgba(255,248,236,.6), 0 0 0 1.5px rgba(40,26,14,.55);"></div>
        <div style="position:absolute;left:2px;right:2px;top:0;height:100%;border-radius:0 0 14px 14px;
          background:linear-gradient(180deg, rgba(60,36,18,.22), rgba(60,36,18,0) 22%, rgba(255,246,230,0) 70%, rgba(60,36,18,.08));"></div>
        <div class="sh" style="position:absolute;inset:0 2px;border-radius:0 0 14px 14px;background:#140C06;opacity:0"></div>`;
      keys.push({ el: k, sh: k.querySelector(".sh"), x: i * KW + KW / 2, black: false, i });
    }
    // ebony keys at the 2-3 pattern boundaries
    const B = [1, 2, 4, 5, 6, 8];
    B.forEach((b, j) => {
      const off = [-10, 10, -12, 0, 12][j % 5] || 0;
      const x = b * KW - 37 + off;
      const k = el("div", "abs", stage);
      k.style.cssText = `left:${x}px;top:-10px;width:74px;height:1190px;transform-origin:50% 0;backface-visibility:hidden;`;
      k.innerHTML = `<div style="position:absolute;inset:0;border-radius:0 0 10px 10px;
          background:linear-gradient(90deg, #0F0905 0%, #241A12 18%, #2B2017 60%, #5A4636 84%, #1A120C 100%);
          box-shadow:0 18px 30px rgba(20,10,4,.55), -8px 10px 24px rgba(20,10,4,.35), inset 0 -26px 0 -4px rgba(0,0,0,.35), inset 0 -28px 0 -2px rgba(140,106,72,.35);"></div>
        <div style="position:absolute;left:52px;top:0;width:6px;height:1140px;border-radius:3px;background:linear-gradient(180deg, rgba(255,236,210,0), rgba(255,236,210,.3) 40%, rgba(255,236,210,.08));"></div>
        <div class="sh" style="position:absolute;inset:0;border-radius:0 0 10px 10px;background:#0A0603;opacity:0"></div>`;
      keys.push({ el: k, sh: k.querySelector(".sh"), x: x + 37, black: true });
    });
    // the vermilion felt strip at the back of the keys (the one accent), sitting just under the HUD
    const felt = el("div", "abs", stage);
    felt.style.cssText = "left:0;top:374px;width:1080px;height:14px;background:linear-gradient(180deg,#B8401F,#E4572E 45%,#9C3416);box-shadow:0 6px 14px rgba(20,10,4,.5);transform-origin:0 50%;";
    // shadow cast by the keyboard edge over the revealed shot
    const edge = el("div", "abs", L.OV);
    edge.style.cssText = "left:0;top:0;width:1080px;height:1920px;pointer-events:none;";
    L.OV.insertBefore(edge, stage);
    return { stage, keys, felt, edge };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    let maxCover = 0;
    s.keys.forEach((K) => {
      const u = K.x / 1080;                          // 0 at the left, 1 at the right
      // rise: the key swings up from inside the screen to flat (released), staggered left to right
      const tIn = 0.0 + u * 0.22 + (K.black ? 0.05 : 0);
      const rin = clamp((lt - tIn) / 0.17);
      const rise = rin <= 0 ? 0 : spring(lt - tIn, 0.6, 20);
      // glissando: a quick press-and-release ripple runs left to right over the keyboard
      const gt = (lt - 0.36 - u * 0.2) / 0.12;
      const press = gt > 0 && gt < 1 ? Math.sin(gt * Math.PI) : 0;
      // dip away: the key falls into the screen, left to right
      const tOut = 0.62 + u * 0.3 + (K.black ? -0.03 : 0);
      const dip = iCubic(clamp((lt - tOut) / 0.16));
      const ang = -90 * (1 - rise) - 7 * press - 90 * dip;     // negative = front edge away from camera
      const vis = rin > 0 && dip < 1;
      K.el.style.display = vis ? "block" : "none";
      if (!vis) return;
      K.el.style.transform = `rotateX(${ang.toFixed(2)}deg)`;
      // turning away from the window light darkens the key
      const turn = clamp(Math.abs(ang) / 90);
      K.sh.style.opacity = (Math.min(0.85, turn * 0.95) + press * 0.12).toFixed(3);
      maxCover = Math.max(maxCover, 1 - turn);
    });
    // felt strip draws across with the rise and leaves with the dip
    const fin = oExpo(clamp(lt / 0.3)), fout = ioCubic(clamp((lt - 0.66) / 0.34));
    s.felt.style.transform = `translateX(${(fout * 1080).toFixed(1)}px) scaleX(${fin.toFixed(4)})`;
    s.felt.style.opacity = fin > 0.01 && fout < 1 ? 1 : 0;
    // the room darkens slightly under the keyboard while it is passing
    const dim = Math.min(clamp(lt / 0.2), 1 - clamp((lt - 0.7) / 0.35));
    s.edge.style.background = `rgba(20,10,4,${(0.35 * dim).toFixed(3)})`;
  },
});
