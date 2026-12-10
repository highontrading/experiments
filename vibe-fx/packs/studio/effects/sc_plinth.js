// Plinth: a tall white gallery plinth rises out of the floor behind his raised foot, then a small abstract sculpture lands on
// it (a bone arch, then a copper sphere that rolls to rest inside it), with contact shadows and a museum placard.
FX.def("sc_plinth", {
  name: "Plinth", cat: "decor",
  desc: "A tall white gallery plinth rises out of the floor beside the chair with soft side light and shadow, then a bone arch sculpture lands on top and a little copper sphere drops in and rolls to rest, like a museum piece.",
  use: "Showcasing a product or idea as 'a work of art', gallery and design content, premium launches, or a witty 'masterpiece' moment.",
  needs: ["cut"],
  params: { placard: "Nº 05 — Untitled" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22, -0.6], ["pv-thump", 0.3, -14, -0.6], ["pv-pop2", 0.5, -18, -0.6], ["pv-pop", 0.66, -18, -0.6], ["pv-tick", 0.76, -23, -0.6], ["pv-reverse", 0.95, -20, -0.6]],
  setup(L) {
    const P = this.params, X = 84, TOP = 960, BASE = 1410, W = 136, SIDE = 22;
    const root = el("div", "abs", L.IB);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const shF = el("div", "abs", root);   // floor contact shadow
    shF.style.cssText = `left:${X - 20}px;top:${BASE - 14}px;width:${W + SIDE + 70}px;height:30px;border-radius:50%;background:rgba(38,56,70,.38);filter:blur(12px);`;
    const clip = el("div", "abs", root);  // the floor line hides the plinth below it as it rises
    clip.style.cssText = `left:${X - 40}px;top:0;width:${W + SIDE + 140}px;height:${BASE + 2}px;overflow:hidden;`;
    const pl = el("div", "abs", clip);
    pl.style.cssText = `left:40px;top:${TOP}px;width:${W + SIDE}px;height:${BASE - TOP}px;`;
    pl.innerHTML = `
      <div style="position:absolute;left:30px;top:20px;width:${W + 40}px;height:${BASE - TOP}px;background:rgba(38,56,70,.22);filter:blur(18px)"></div>
      <div style="position:absolute;left:0;top:0;width:${W}px;height:100%;background:linear-gradient(90deg,#FAFAF8,#ECEFEF 70%,#E1E6E8);box-shadow:inset 0 1px 0 #fff"></div>
      <div style="position:absolute;left:${W}px;top:0;width:${SIDE}px;height:100%;background:linear-gradient(90deg,#C2CBD0,#AEB9BF);clip-path:polygon(0 0,100% 12px,100% calc(100% - 7px),0 100%)"></div>
      <div style="position:absolute;left:0;bottom:0;width:${W}px;height:60px;background:linear-gradient(180deg,rgba(120,140,150,0),rgba(120,140,150,.16))"></div>
      <div style="position:absolute;left:0;top:0;width:${W}px;height:3px;background:linear-gradient(90deg,#fff,rgba(255,255,255,.4))"></div>
      <div style="position:absolute;left:14px;top:300px;width:${W - 28}px;padding:8px 8px 7px;background:#FDFDFB;box-shadow:0 2px 6px rgba(38,56,70,.18);font:500 20px var(--mono);letter-spacing:.04em;line-height:1.15;color:var(--ink)">${P.placard.replace(" — ", "<br>")}</div>`;
    // sculpture
    const arch = el("div", "abs", root);
    arch.style.cssText = `left:${X + 18}px;top:${TOP - 92}px;width:100px;height:92px;transform-origin:50% 100%;`;
    arch.innerHTML = `
      <div style="position:absolute;left:-6px;right:-6px;bottom:-4px;height:10px;border-radius:50%;background:rgba(30,40,50,.35);filter:blur(3px)"></div>
      <div style="position:absolute;inset:0;border-radius:50px 50px 4px 4px;background:radial-gradient(90% 90% at 30% 25%,#FBFAF6,#E3E2DB 55%,#B9BDBA);
        -webkit-mask:radial-gradient(28px 38px at 50% 100%,transparent 98%,#000 100%);mask:radial-gradient(28px 38px at 50% 100%,transparent 98%,#000 100%)"></div>`;
    const ball = el("div", "abs", root);
    ball.style.cssText = `left:${X + 54}px;top:${TOP - 28}px;width:28px;height:28px;border-radius:50%;background:radial-gradient(60% 60% at 34% 30%,#F2C29A,#B8703F 48%,#6E4126);box-shadow:0 3px 4px rgba(30,20,14,.3);`;
    return { root, pl, shF, arch, ball, TOP, BASE };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const r = spring(lt, 0.66, 13);
    const rise = (1 - r) * (s.BASE - s.TOP + 30) + ex * (s.BASE - s.TOP + 30);
    s.pl.style.transform = `translateY(${rise.toFixed(1)}px)`;
    s.shF.style.opacity = (clamp(r * 1.2) * (1 - ex)).toFixed(3);
    const ap = lt > 0.4 ? spring(lt - 0.4, 0.42, 20) : 0;
    const aSq = lt > 0.48 ? 1 - 0.07 * Math.exp(-(lt - 0.48) * 12) * Math.abs(Math.sin((lt - 0.48) * 28)) : 1;
    fx(s.arch, (lt > 0.4 ? clamp((lt - 0.4) / 0.05) : 0) * (1 - ex), 0, `translateY(${((1 - ap) * -260 + rise).toFixed(1)}px) scale(${(2 - aSq).toFixed(3)},${aSq.toFixed(3)})`);
    const bp = lt > 0.58 ? spring(lt - 0.58, 0.4, 22) : 0;
    const roll = lt > 0.64 ? 26 * Math.exp(-(lt - 0.64) * 7) * Math.cos((lt - 0.64) * 16) : 26;
    fx(s.ball, (lt > 0.58 ? clamp((lt - 0.58) / 0.05) : 0) * (1 - ex), 0, `translate(${roll.toFixed(1)}px,${(Math.min(0, (1 - bp) * -240) + rise).toFixed(1)}px) rotate(${(roll * 4).toFixed(1)}deg)`);
  },
});
