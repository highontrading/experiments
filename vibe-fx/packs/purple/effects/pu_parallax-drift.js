// Parallax Drift: the shot comes apart into three depth panes (backdrop, him, light), the stack drifts in 2.5D, then collapses flat.
FX.def("pu_parallax-drift", {
  name: "Parallax Drift", cat: "camera",
  desc: "The frame separates into three floating glass panes, the backdrop, him and a layer of light, that swing in 2.5D so the depth slides apart in parallax, then snap back into one flat shot.",
  use: "Depth and 'behind the scenes' beats, reveals, or any moment that should feel dimensional.",
  needs: ["cut", "plate"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -15, -0.3], ["pv-glass", 0.16, -19, 0.2], ["pv-pad", 0.24, -24], ["pv-swipe", 0.5, -21, 0.4], ["pv-thump", 1.02, -15]],
  setup(L) {
    const root = el("div", "abs", L.OV);
    root.style.cssText = "inset:0;overflow:hidden;perspective:2300px;perspective-origin:540px 880px;";
    const vd = el("div", "abs", root);
    vd.style.cssText = `inset:-120px;background:url("${L.plateUrl}") center/1080px 1920px no-repeat;filter:blur(40px) brightness(.5) saturate(1.15);`;
    const vig = el("div", "abs", root);
    vig.style.cssText = "inset:0;background:radial-gradient(70% 55% at 50% 45%,rgba(13,10,28,0),rgba(13,10,28,.55));";
    const stage = el("div", "abs", root);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 940px;";
    const pane = (cls = "abs") => { const d = el("div", cls, stage);
      d.style.cssText += ";left:0;top:0;width:1080px;height:1920px;transform-origin:540px 940px;overflow:hidden;"; return d; };
    const back = pane(); back.style.background = `url("${L.plateUrl}") 0 0/1080px 1920px`;
    const backF = el("div", "abs", back); backF.style.cssText = "inset:0;";
    const mid = pane(); mid.style.overflow = "visible";
    const midG = el("div", "abs", mid); midG.style.cssText = "inset:0;border:1.5px solid rgba(245,241,250,.0);";
    const fig = el("div", "person", mid);
    const front = pane();
    const r = rng(77);
    let bok = "";
    for (let i = 0; i < 9; i++) {
      const x = 80 + r() * 920, y = 300 + r() * 1300, sz = 90 + r() * 150, sf = i === 4;
      bok += `<div style="position:absolute;left:${x - sz / 2}px;top:${y - sz / 2}px;width:${sz}px;height:${sz}px;border-radius:50%;
        background:radial-gradient(circle at 50% 50%,${sf ? "rgba(255,181,71,.55)" : "rgba(245,241,250,.16)"} 0%,${sf ? "rgba(255,181,71,.18)" : "rgba(220,211,240,.07)"} 50%,rgba(245,241,250,0) 72%);
        box-shadow:inset 0 0 0 1px ${sf ? "rgba(255,200,120,.25)" : "rgba(245,241,250,.10)"}"></div>`;
    }
    front.innerHTML = `<div class="g" style="position:absolute;inset:0;background:linear-gradient(135deg,rgba(245,241,250,.10),rgba(185,168,242,.03) 40%,rgba(245,241,250,.07));"></div>${bok}`;
    const tags = ["01 · Backdrop", "02 · Subject", "03 · Light"].map((t, i) => {
      const d = el("div", "abs", [back, mid, front][i]);
      d.style.cssText = `${["right:60px;top:290px", "left:70px;top:1130px", "right:70px;top:1560px"][i]};display:flex;align-items:center;gap:14px;padding:16px 28px 16px 22px;border-radius:999px;white-space:nowrap;
        background:rgba(22,16,52,.62);border:1px solid rgba(245,241,250,.22);font:500 30px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--ivory);box-shadow:0 14px 34px rgba(8,4,28,.45)`;
      d.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:${i === 1 ? "var(--ivory)" : "var(--lilac)"}"></span>${t}<span style="color:var(--lilac);margin-left:6px">Z ${["−2", "0", "+2"][i]}</span>`;
      return d; });
    return { root, stage, back, backF, mid, midG, fig, front, tags };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const e = Math.min(spring(lt - 0.02, 0.74, 10.5), 1 - ioCubic(clamp((lt - (k.d - 0.3)) / 0.3)));  // explode amount
    const ee = clamp(e);
    const dr = ioSine(clamp((lt - 0.1) / (k.d - 0.25)));                // drift across the hold
    const on = lt < k.d + 0.001 && e > 0.0005;
    vis(s.root, on);
    if (!on) return;
    L.video({ hide: true });
    L.frameEl(s.backF); L.person(s.fig);
    s.backF.style.opacity = (1 - clamp(ee * 6)).toFixed(3);          // footage -> clean plate as the panes part
    const ry = e * lerp(-30, 22, dr), rx = e * lerp(9, 5, dr), tx = e * lerp(-30, 30, dr);
    s.stage.style.transform = `translateX(${tx.toFixed(1)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    const S = 1 - 0.22 * e, Z = 380 * e;
    const R = (34 * ee).toFixed(1);
    s.back.style.transform = `translateZ(${(-Z).toFixed(1)}px) scale(${S.toFixed(4)})`;
    s.back.style.borderRadius = R + "px";
    s.back.style.boxShadow = `0 ${(60 * ee).toFixed(0)}px ${(120 * ee).toFixed(0)}px rgba(8,4,28,${(0.6 * ee).toFixed(3)}), inset 0 0 0 ${(1.5 * ee).toFixed(2)}px rgba(245,241,250,${(0.3 * ee).toFixed(3)})`;
    s.mid.style.transform = `translateZ(0px) scale(${S.toFixed(4)})`;
    s.midG.style.borderRadius = R + "px";
    s.midG.style.borderColor = `rgba(245,241,250,${(0.32 * ee).toFixed(3)})`;
    s.midG.style.background = `linear-gradient(160deg,rgba(245,241,250,${(0.07 * ee).toFixed(3)}),rgba(110,91,214,${(0.05 * ee).toFixed(3)}))`;
    s.fig.style.filter = ee > 0.02 ? `drop-shadow(0 ${(50 * ee).toFixed(0)}px ${(46 * ee).toFixed(0)}px rgba(8,4,28,${(0.55 * ee).toFixed(3)}))` : "none";
    s.front.style.transform = `translateZ(${Z.toFixed(1)}px) scale(${S.toFixed(4)})`;
    s.front.style.borderRadius = R + "px";
    s.front.style.boxShadow = `inset 0 0 0 ${(1.5 * ee).toFixed(2)}px rgba(245,241,250,${(0.4 * ee).toFixed(3)})`;
    s.front.style.opacity = clamp(ee * 1.6).toFixed(3);
    s.tags.forEach((t, i) => { const tp = clamp((e - 0.55 - i * 0.08) / 0.3);
      t.style.opacity = oCubic(tp).toFixed(3); t.style.transform = `translateY(${((1 - oCubic(tp)) * 20).toFixed(1)}px)`; });
  },
});
