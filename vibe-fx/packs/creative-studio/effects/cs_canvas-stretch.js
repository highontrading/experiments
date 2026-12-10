// Canvas Stretch: the shot pulls back and turns into a stretched painter's canvas: linen weave appears in the image,
// the canvas turns to show its edge wrapped around a pine stretcher bar, staples punch in down the side one by one
// (each tugging the cloth tight), then it releases and springs back up into the live frame.
FX.def("cs_canvas-stretch", {
  name: "Canvas Stretch", cat: "frame",
  desc: "The shot pulls back into a stretched painter's canvas: linen weave shows through the image, the canvas turns to reveal its edge wrapped round a pine stretcher bar, staples punch in down the side one by one, each tugging the cloth tight, then it releases and springs back into the live frame.",
  use: "Art, craft and making-of moments, 'framing' an idea, or a tactile transition between sections.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.32, -16, 0.4], ["pv-thump", 0.4, -17, 0.4], ["pv-thump", 0.48, -17, 0.4], ["pv-thump", 0.56, -18, 0.4], ["pv-thump", 0.64, -18, 0.4], ["pv-whip", 0.9, -17]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;";
    const wall = el("div", "abs", root);
    wall.style.cssText = "inset:0;background:radial-gradient(70% 55% at 78% 40%,#4A3828 0%,#2B2016 45%,#17110C 100%);";
    const wallGrain = el("div", "abs", wall);
    wallGrain.style.cssText = "inset:0;opacity:.35;background:repeating-linear-gradient(90deg,rgba(255,240,220,.03) 0 2px,rgba(0,0,0,.03) 2px 5px);";
    const stage = el("div", "abs", root); stage.style.cssText = "inset:0;perspective:2600px;perspective-origin:540px 960px;";
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:rgba(10,6,3,.75);filter:blur(40px);transform-origin:540px 960px;";
    const box = el("div", "abs", stage); box.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const T = 96;   // canvas depth (stretcher bar)
    const front = el("div", "abs", box); front.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#D6C5A6;";
    const img = el("div", "abs", front); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    // linen weave + bevel where the cloth turns over the bar
    const weave = el("div", "abs", front);
    weave.style.cssText = "inset:0;mix-blend-mode:multiply;background:" +
      "repeating-linear-gradient(0deg,rgba(90,64,40,.20) 0 1px,rgba(255,250,240,0) 1px 3px)," +
      "repeating-linear-gradient(90deg,rgba(90,64,40,.18) 0 1px,rgba(255,250,240,0) 1px 3px);";
    const bevel = el("div", "abs", front);
    bevel.style.cssText = "inset:0;box-shadow:inset 0 0 0 2px rgba(255,240,220,.18), inset -14px 0 18px -10px rgba(255,236,206,.35), inset 14px 0 22px -12px rgba(20,10,4,.6), inset 0 -16px 20px -12px rgba(20,10,4,.5);";
    // right side: the image wraps round the edge, then raw linen + pine bar shows on the back half
    const side = el("div", "abs", box);
    side.style.cssText = `left:1080px;top:0;width:${T}px;height:1920px;transform-origin:0 0;transform:rotateY(90deg);overflow:hidden;`;
    const sideImg = el("div", "abs", side); sideImg.style.cssText = `left:0;top:0;width:${T}px;height:1920px;background:linear-gradient(90deg,#BFAE8E,#A8946F 60%,#8E7A58);`;
    const bar = el("div", "abs", side); bar.style.cssText = `left:${T - 24}px;top:0;width:24px;height:1920px;background:repeating-linear-gradient(0deg,#C9A06A 0 9px,#B88E58 9px 13px,#D2AB76 13px 26px);box-shadow:inset 3px 0 4px rgba(40,24,10,.45);`;
    const sideWeave = el("div", "abs", side);
    sideWeave.style.cssText = "inset:0;mix-blend-mode:multiply;background:repeating-linear-gradient(0deg,rgba(60,40,22,.3) 0 1px,rgba(0,0,0,0) 1px 3px),linear-gradient(90deg,rgba(20,10,4,.1),rgba(20,10,4,.45));";
    const bottom = el("div", "abs", box);
    bottom.style.cssText = `left:0;top:1920px;width:1080px;height:${T}px;transform-origin:0 0;transform:rotateX(-90deg);overflow:hidden;background:#D9C9AE;`;
    const botImg = el("div", "abs", bottom); botImg.style.cssText = `left:0;top:0;width:1080px;height:${T}px;background:linear-gradient(180deg,#8E7A58,#6E5C40);`;
    // staples punched round the raw linen margin (clockwise from top-left)
    const staples = [];
    const M = 34, pts = [];
    [0.2, 0.5, 0.8].forEach(u => pts.push([u * 1080, M / 2, 0]));
    [0.12, 0.31, 0.5, 0.69, 0.88].forEach(u => pts.push([1080 - M / 2, u * 1920, 90]));
    [0.8, 0.5, 0.2].forEach(u => pts.push([u * 1080, 1920 - M / 2, 0]));
    [0.88, 0.69, 0.5, 0.31, 0.12].forEach(u => pts.push([M / 2, u * 1920, 90]));
    pts.forEach(([x, y, r]) => {
      const dim = el("div", "abs", front);
      dim.style.cssText = `left:${x - 34}px;top:${y - 16}px;width:68px;height:32px;border-radius:50%;background:radial-gradient(closest-side,rgba(60,36,16,.5),rgba(60,36,16,0));transform:rotate(${r}deg);`;
      const st = el("div", "abs", front);
      st.style.cssText = `left:${x - 30}px;top:${y - 6}px;width:60px;height:12px;border-radius:3px;transform:rotate(${r}deg);
        background:linear-gradient(180deg,#F4EEE4,#8E857A 45%,#3E372F);box-shadow:-3px 4px 4px rgba(30,16,6,.6), inset 0 0 0 1px rgba(40,28,16,.25);`;
      staples.push([st, dim, r]);
    });
    return { root, wall, stage, shadow, box, img, sideImg, botImg, weave, bevel, staples, T, M };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d;
    vis(s.root, live); if (!live) return;
    L.hud("min");
    const pin = ioCubic(clamp(lt / 0.3)), pout = oBack(clamp((lt - (d - 0.24)) / 0.24), 1.2);
    const p = clamp(pin * (1 - pout), -0.06, 1);
    // pose: shrink, turn to show the right edge; a slow drift while stapling
    const drift = ioSine(clamp((lt - 0.3) / 0.5));
    const S = lerp(1, 0.72, p), RY = lerp(0, -(26 + 8 * drift), p), RX = lerp(0, -2, p), TX = lerp(0, -60, p);
    // each staple tugs the cloth: a tiny jolt
    let jolt = 0;
    const tS = (i) => 0.28 + i * 0.027;
    s.staples.forEach(([st, dim, r], i) => {
      const a = lt - tS(i);
      const on = a > 0 && p > 0.5;
      st.style.display = dim.style.display = on ? "block" : "none";
      if (!on) return;
      const q = clamp(a / 0.05);
      st.style.transform = `rotate(${s.staples[i][2]}deg) scale(${lerp(2.2, 1, oCubic(q)).toFixed(3)})`;
      st.style.opacity = clamp(q * 2).toFixed(3);
      dim.style.opacity = oCubic(q).toFixed(3);
      jolt += Math.exp(-a * 30) * Math.sin(a * 60) * 1.6;
    });
    s.box.style.transform = `translateX(${(TX + jolt).toFixed(2)}px) scale(${S.toFixed(4)}) rotateX(${RX.toFixed(3)}deg) rotateY(${RY.toFixed(3)}deg)`;
    s.shadow.style.transform = `translate(${(TX - 50 * p).toFixed(1)}px,${(40 * p).toFixed(1)}px) scale(${(S * 0.98).toFixed(4)})`;
    s.shadow.style.opacity = (0.9 * clamp(p)).toFixed(3);
    s.wall.style.opacity = clamp(p * 1.4).toFixed(3);
    s.weave.style.opacity = clamp(p * 1.2).toFixed(3);
    s.bevel.style.opacity = clamp(p).toFixed(3);
    L.frameEl(s.img);
    const mg = s.M * clamp(p);
    s.img.style.transform = `scale(${((1080 - 2 * mg) / 1080).toFixed(4)},${((1920 - 2 * mg) / 1920).toFixed(4)})`;
    // the live footage underneath is replaced by our canvas while it's off-axis
    L.video({ opacity: p > 0.002 ? 0 : 1 });
  },
});
