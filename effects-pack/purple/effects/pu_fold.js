// Fold: the whole frame lifts off like a printed card, folds in half along a crease (showing its pearl paper back) and unfolds flat again.
FX.def("pu_fold", {
  name: "Fold", cat: "frame",
  desc: "The shot lifts off the table like a printed card, the bottom half folds up over the top in real 3D to reveal a pearl paper back with a printed fold mark, then swings open and lies flat again.",
  use: "Transitions between ideas, 'flip the script' moments, chapter breaks, or anything about print, paper and fashion editorial.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.06, -14, 0], ["pv-swipe", 0.12, -18, 0], ["pv-thump", 0.44, -16, 0], ["paper", 0.62, -16, 0], ["pv-whoosh", 0.64, -20, 0], ["pv-pop", 0.96, -22, 0]],
  setup(L) {
    const bg = el("div", "abs", L.OV);
    bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 50% at 50% 46%, #2A2160 0%, #161130 55%, #0D0A1C 100%);";
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:50% 50%;";
    const card = el("div", "abs", stage);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const shadow = el("div", "abs", card);
    shadow.style.cssText = "left:0;top:0;width:1080px;height:1920px;border-radius:30px;box-shadow:0 60px 140px rgba(8,4,28,.7), 0 18px 40px rgba(8,4,28,.45);";
    const top = el("div", "abs", card);   // the static half (bottom of the frame)
    top.style.cssText = "left:0;top:960px;width:1080px;height:960px;overflow:hidden;background-repeat:no-repeat;";
    const topShade = el("div", "abs", top);
    topShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(180deg, rgba(8,4,28,.85), rgba(8,4,28,.25) 70%, rgba(8,4,28,.1));";
    const bot = el("div", "abs", card);   // the flap (top of the frame) that folds down toward the lens
    bot.style.cssText = "left:0;top:0;width:1080px;height:960px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const front = el("div", "abs", bot);
    front.style.cssText = "left:0;top:0;width:1080px;height:960px;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-repeat:no-repeat;overflow:hidden;";
    const frontShade = el("div", "abs", front);
    frontShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(0deg, rgba(8,4,28,.2), rgba(8,4,28,.75));";
    const back = el("div", "abs", bot);
    back.style.cssText = "left:0;top:0;width:1080px;height:960px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg);overflow:hidden;" +
      "background:linear-gradient(170deg,#F6F2FC 0%,#E8E1F6 55%,#D6CCEE 100%);";
    back.innerHTML = `
      <div style="position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(90deg, rgba(110,91,214,.05) 0 1px, transparent 1px 7px), repeating-linear-gradient(0deg, rgba(13,10,28,.025) 0 1px, transparent 1px 5px)"></div>
      <div style="position:absolute;left:60px;right:60px;top:34px;height:0;border-top:2px dashed rgba(13,10,28,.35)"></div>
      <div style="position:absolute;left:60px;top:58px;font:500 20px var(--mono);letter-spacing:.3em;color:rgba(13,10,28,.45)">✂ — — FOLD LINE</div>
      <div style="position:absolute;left:84px;top:250px;font:500 22px var(--mono);letter-spacing:.3em;color:rgba(13,10,28,.55)">VIBE FX · VOL.05</div>
      <div style="position:absolute;left:78px;top:292px;font:400 210px/1 var(--serif);color:#0D0A1C;letter-spacing:-.03em">Fold <i style="color:#6E5BD6">here.</i></div>
      <div style="position:absolute;left:84px;top:530px;font:500 22px var(--mono);letter-spacing:.3em;color:rgba(13,10,28,.55)">N° 07 — FRAMES &amp; TRANSITIONS</div>
      <div style="position:absolute;right:84px;top:248px;width:22px;height:22px;border-radius:50%;background:var(--saffron);box-shadow:0 0 0 6px rgba(255,181,71,.2)"></div>`;
    const backShade = el("div", "abs", back);
    backShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(180deg, rgba(110,91,214,.0), rgba(40,28,90,.55));";
    const crease = el("div", "abs", card);
    crease.style.cssText = "left:0;top:957px;width:1080px;height:6px;background:linear-gradient(180deg, rgba(8,4,28,.0), rgba(245,241,250,.55), rgba(8,4,28,.0));";
    return { bg, card, shadow, top, topShade, bot, front, frontShade, back, backShade, crease };
  },
  frame(k, L, s) {
    L.video({ hide: true });
    // whole card lifts (scale down) and lands
    const lift = Math.min(oExpo(clamp(k.lt / 0.22)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.22)) / 0.2)));
    const sc = 1 - 0.14 * lift, rad = 30 * lift;
    const fin = ioCubic(clamp((k.lt - 0.08) / 0.38));
    const fo = clamp((k.lt - 0.58) / 0.38);
    const fout = fo <= 0 ? 0 : oBack(fo, 1.1);
    const th = 180 * fin * (1 - fout) - 0.0;     // degrees, bottom half swings toward the lens and over
    // the card tilts a touch while folding (weight)
    const tilt = -Math.sin(fin * Math.PI) * 5 * (1 - fout) + Math.sin(clamp(fo) * Math.PI) * 3;
    s.card.style.transform = `translateY(${(-10 * lift).toFixed(1)}px) scale(${sc.toFixed(4)}) rotateX(${tilt.toFixed(2)}deg)`;
    s.shadow.style.opacity = lift.toFixed(3);
    s.shadow.style.borderRadius = `${rad.toFixed(1)}px`;
    // the folded card is half as tall: its drop shadow follows the paper
    const folded = clamp(th / 180);
    const sh = 960 * Math.pow(folded, 1.5);
    s.shadow.style.top = `${sh.toFixed(0)}px`; s.shadow.style.height = `${(1920 - sh).toFixed(0)}px`;
    s.top.style.borderRadius = `0 0 ${rad.toFixed(1)}px ${rad.toFixed(1)}px`;
    s.front.style.borderRadius = `${rad.toFixed(1)}px ${rad.toFixed(1)}px 0 0`;
    s.back.style.borderRadius = `0 0 ${rad.toFixed(1)}px ${rad.toFixed(1)}px`;
    L.frameEl(s.top); L.frameEl(s.front);
    s.top.style.backgroundSize = s.front.style.backgroundSize = "1080px 1920px";
    s.top.style.backgroundPosition = "0 -960px"; s.front.style.backgroundPosition = "0 0";
    s.bot.style.transform = `rotateX(${(-th).toFixed(2)}deg)`;
    // light: the swinging half darkens as it turns away from the key light; the top half catches its shadow
    const a = clamp(th, 0, 180) * Math.PI / 180;
    s.frontShade.style.opacity = clamp(Math.sin(a) * 1.1).toFixed(3);
    s.backShade.style.opacity = clamp(1 - (1 - Math.cos(a)) / 2 * 1.2 + 0.05).toFixed(3);
    s.topShade.style.opacity = clamp(Math.sin(a) * 0.9 * (th > 90 ? 1 : th / 90)).toFixed(3);
    s.crease.style.opacity = clamp(Math.sin(a) * 0.9 + 0.12 * lift * (1 - folded)).toFixed(3);
    fx(s.bg, Math.max(lift, clamp(th / 30)), 0);
    s.card.style.transformOrigin = "540px 960px";
  },
});
