// Float Card: the whole frame lifts off the backdrop like a floating card: it shrinks, tilts in 3D with rounded corners, a
// glass sheen and a soft cool shadow on the empty studio behind it, drifts for a beat, then lands flat and seamless again.
FX.def("sc_float-card", {
  name: "Float Card", cat: "frame",
  desc: "The entire shot lifts off the studio like a floating card: it shrinks, tilts in 3D with rounded corners, a soft cool shadow and a glass sheen sliding across it, drifts for a beat, then settles back flat and seamless.",
  use: "Transitions, 'step back and look at this' moments, showcasing a clip as an object, portfolio and app-preview vibes.",
  needs: ["plate"],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -18, 0], ["pv-glass", 0.1, -20, 0.2], ["pv-pad", 0.2, -25, 0], ["pv-shimmer", 0.5, -23, -0.2], ["pv-thump", 0.98, -15, 0]],
  setup(L) {
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:50% 45%;overflow:hidden;";
    const bg = el("img", "abs", root);
    bg.src = L.plateUrl; L.need(L.plateUrl);
    bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:brightness(.74) saturate(.9) contrast(1.05) blur(10px);transform:scale(1.04);";
    const sh = el("div", "abs", root);
    sh.style.cssText = "left:90px;top:200px;width:900px;height:1600px;border-radius:60px;background:rgba(20,32,42,.62);filter:blur(56px);";
    const card = el("div", "abs", root);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:50% 50%;overflow:hidden;transform-style:preserve-3d;";
    const img = el("div", "abs", card);
    img.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const sheen = el("div", "abs", card);
    sheen.style.cssText = "left:-600px;top:-200px;width:500px;height:2400px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.22),rgba(255,255,255,0));transform:rotate(18deg);";
    const rim = el("div", "abs", card);
    rim.style.cssText = "left:0;top:0;width:1080px;height:1920px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.6),inset 0 2px 0 rgba(255,255,255,.8);";
    return { root, bg, sh, card, img, sheen, rim };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.need(L.plateUrl);
    L.frameEl(s.img);
    const up = spring(lt, 0.72, 11), down = clamp((lt - (d - 0.32)) / 0.32);
    const dn = down <= 0 ? 0 : spring(down * 0.32 * 1.25, 0.55, 14);   // land with a small settle
    const lift = up * (1 - dn);
    const drift = Math.sin(clamp(lt / d) * Math.PI);
    const sc = 1 - 0.2 * lift;
    const rx = 9 * lift, ry = (-15 + 7 * drift) * lift, rz = 2.2 * lift;
    const ty = -30 * lift;
    s.card.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    s.card.style.borderRadius = (56 * clamp(lift * 1.3)).toFixed(1) + "px";
    s.rim.style.borderRadius = s.card.style.borderRadius;
    s.rim.style.opacity = clamp(lift * 1.5).toFixed(3);
    s.sh.style.opacity = (clamp(lift) * 0.95).toFixed(3);
    s.sh.style.transform = `translate(${(50 * lift).toFixed(1)}px,${(80 * lift).toFixed(1)}px) scale(${(0.8 + 0.06 * lift).toFixed(3)})`;
    const sp = ioCubic(clamp((lt - 0.3) / 0.55));
    s.sheen.style.left = lerp(-700, 1300, sp).toFixed(1) + "px";
    s.sheen.style.opacity = (lift * Math.sin(Math.PI * sp)).toFixed(3);
    s.root.style.display = lift > 0.0005 ? "block" : "none";
  },
});
