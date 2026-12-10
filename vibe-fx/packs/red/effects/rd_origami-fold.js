// Origami Fold: the whole frame lifts off as a sheet of paper, folds in half along a crease, then opens flat again.
FX.def("rd_origami-fold", {
  name: "Origami Fold", cat: "frame",
  desc: "The whole frame lifts off as a sheet of paper over an oxblood void, its top half folds down along a crisp crease to show an ivory printed back, then it opens flat again and settles back to full frame with a faint crease left in it.",
  use: "Chapter breaks, 'part two', before-and-after reveals and any beat that should feel crafted and tactile instead of a cut.",
  needs: [],
  params: { word: "Folded", caption: "Rouge Noir — Nº 08" },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -19], ["paper", 0.14, -13, -0.1], ["pv-thump", 0.46, -16], ["paper", 0.64, -14, 0.1], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const P = this.params;
    const bg = el("div", "abs", L.OV);
    bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 48%,#3A0A12 0%,#22050A 55%,#120205 100%);";
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:50% 50%;";
    const sheet = el("div", "abs", stage);
    sheet.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:50% 50%;";
    const drop = el("div", "abs", stage); stage.insertBefore(drop, sheet);
    drop.style.cssText = "left:20px;top:60px;width:1040px;height:1880px;background:rgba(8,0,2,.7);filter:blur(40px);";
    const bot = el("div", "abs", sheet);
    bot.style.cssText = "left:0;top:960px;width:1080px;height:960px;overflow:hidden;";
    const botImg = el("div", "abs", bot);
    botImg.style.cssText = "left:0;top:-960px;width:1080px;height:1920px;";
    const botShade = el("div", "abs", bot);
    botShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(180deg,rgba(14,0,4,.85),rgba(14,0,4,.25) 60%,rgba(14,0,4,0));";
    const flap = el("div", "abs", sheet);
    flap.style.cssText = "left:0;top:0;width:1080px;height:960px;transform-style:preserve-3d;transform-origin:50% 100%;";
    const front = el("div", "abs", flap);
    front.style.cssText = "left:0;top:0;width:1080px;height:960px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;";
    const frontImg = el("div", "abs", front);
    frontImg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const frontShade = el("div", "abs", front);
    frontShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(0deg,rgba(14,0,4,.9),rgba(14,0,4,.35));";
    const back = el("div", "abs", flap);
    back.style.cssText = `left:0;top:0;width:1080px;height:960px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg);
      background:radial-gradient(120% 90% at 50% 40%,#F6F1E7 0%,#ECE5D7 70%,#DFD6C4 100%);color:var(--ink);`;
    back.innerHTML = `
      <div style="position:absolute;left:72px;right:72px;top:72px;bottom:72px;border:1.5px solid rgba(11,7,8,.75)"></div>
      <div style="position:absolute;left:84px;right:84px;top:84px;bottom:84px;border:1px solid rgba(11,7,8,.25)"></div>
      <div style="position:absolute;left:0;right:0;top:300px;text-align:center;font:italic 400 210px/1 var(--serif);letter-spacing:-.02em">${P.word}</div>
      <div style="position:absolute;left:0;right:0;top:560px;text-align:center;font:500 22px/1 var(--mono);letter-spacing:.3em;color:rgba(11,7,8,.62);text-transform:uppercase">${P.caption}</div>
      <div style="position:absolute;left:50%;top:620px;width:64px;height:2px;margin-left:-32px;background:var(--champagne)"></div>
      <div style="position:absolute;left:0;right:0;top:160px;text-align:center;font:700 20px/1 var(--mono);letter-spacing:.34em;color:var(--lacquer)">PLI · 01</div>`;
    const backShade = el("div", "abs", back);
    backShade.style.cssText = "left:0;top:0;width:1080px;height:960px;background:linear-gradient(180deg,rgba(40,10,10,.0),rgba(40,10,10,.5));";
    const crease = el("div", "abs", sheet);
    crease.style.cssText = "left:0;top:957px;width:1080px;height:6px;background:linear-gradient(180deg,rgba(255,248,236,.0),rgba(255,248,236,.45) 40%,rgba(20,0,4,.45) 60%,rgba(20,0,4,0));";
    return { bg, sheet, drop, bot, botImg, botShade, flap, frontImg, frontShade, back, backShade, crease };
  },
  frame(k, L, s) {
    L.frameEl(s.botImg); L.frameEl(s.frontImg);
    // sheet lifts (scale down, tiny tilt), folds, holds, unfolds, settles back to full frame by t1
    const lift = ioCubic(clamp(k.lt / 0.2)) * (1 - ioCubic(clamp((k.lt - 0.94) / 0.26)));
    const sc = 1 - 0.13 * lift;
    s.sheet.style.transform = `scale(${sc.toFixed(4)}) rotateX(${(6 * lift).toFixed(2)}deg) rotateZ(${(-1.5 * lift).toFixed(2)}deg)`;
    const fold = ioCubic(clamp((k.lt - 0.12) / 0.36));
    const unfold = spring(k.lt - 0.62, 0.62, 15);
    const f = clamp(fold - unfold, -0.06, 1);           // 1 = closed; small negative = overshoot flat
    const ang = -179.6 * f;
    s.flap.style.transform = `rotateX(${ang.toFixed(2)}deg)`;
    const cos = Math.cos(ang * Math.PI / 180);
    s.frontShade.style.opacity = clamp(f * 1.4 * (cos > 0 ? 1 : 0)).toFixed(3);
    s.backShade.style.opacity = clamp(1 - (1 - cos) / 2 * 1.2).toFixed(3);
    s.botShade.style.opacity = (0.9 * Math.sin(clamp(f) * Math.PI * 0.92)).toFixed(3);
    s.bg.style.opacity = clamp(lift * 3 + clamp(f)).toFixed(3);
    s.drop.style.opacity = (lift * 0.9).toFixed(3);
    s.drop.style.transform = `scale(${sc.toFixed(4)}) rotate(${(-1.5 * lift).toFixed(2)}deg)`;
    s.drop.style.filter = "blur(40px)";
    // a faint crease line stays after the unfold, then relaxes
    const cr = clamp(fold * 3) * (1 - clamp((k.lt - 0.9) / 0.3));
    s.crease.style.opacity = (cr * (0.5 + 0.5 * lift)).toFixed(3);
  },
});
