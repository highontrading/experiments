// Piano Lid: a black-lacquered fallboard swings down over the whole frame on its hinge, landing with a soft bounce,
// the room sliding across its mirror finish and a brass maker's mark catching the light, then it lifts away again.
FX.def("cs_piano-lid", {
  name: "Piano Lid", cat: "frame",
  desc: "A black-lacquered piano fallboard swings down over the frame on its hinge and lands with a soft bounce; the room's reflection slides across the mirror finish, a brass maker's mark glints and the red felt strip shows at its lip, then it lifts away.",
  use: "A tactile transition between sections, an 'intermission' beat, or a reveal: close the lid, change the scene, open it.",
  needs: [],
  params: { maker: "Atelier", sub: "EST. 1924  ·  OPUS 05" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-thump", 0.27, -12], ["pv-glass", 0.42, -24], ["pv-swipe", 0.62, -19], ["pv-reverse", 0.64, -22]],
  setup(L) {
    const P = this.params;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2200px;perspective-origin:50% -10%;";
    const shade = el("div", "abs", L.OV);   // cast shadow the lid throws onto the footage below its lip
    shade.style.cssText = "left:0;top:0;width:1080px;height:420px;background:linear-gradient(180deg,rgba(18,10,4,0) 0px,rgba(18,10,4,.6) 34px,rgba(18,10,4,0) 100%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);";
    const lid = el("div", "abs", stage);
    lid.style.cssText = "left:-20px;top:0;width:1120px;height:1940px;transform-origin:50% 0;overflow:hidden;border-radius:0 0 18px 18px;background:linear-gradient(180deg,#0c0806 0%,#150f0a 45%,#0f0a07 80%,#0a0705 100%);box-shadow:0 30px 70px rgba(18,10,4,.6);";
    // reflection of the room: the live frame, flipped, darkened, blurred, sliding as the lid moves
    const refl = el("div", "abs", lid);
    refl.style.cssText = "left:20px;top:0;width:1080px;height:1920px;transform-origin:50% 50%;filter:blur(1.6px) brightness(.48) contrast(1.45) saturate(.55);opacity:.22;mix-blend-mode:screen;";
    // long soft highlight bands (lacquer)
    const band = el("div", "abs", lid);
    band.style.cssText = "left:-400px;top:-200px;width:300px;height:2400px;background:linear-gradient(90deg,rgba(255,236,210,0),rgba(255,236,210,.03) 40%,rgba(255,240,220,.16) 50%,rgba(255,236,210,.03) 60%,rgba(255,236,210,0));transform:rotate(14deg);";
    const band2 = el("div", "abs", lid);
    band2.style.cssText = "left:-200px;top:-200px;width:140px;height:2400px;background:linear-gradient(90deg,rgba(255,236,210,0),rgba(255,240,220,.14),rgba(255,236,210,0));transform:rotate(14deg);";
    // crisp window specular on the right third (the lacquer's hero highlight) + a thin secondary
    const spec = el("div", "abs", lid);
    spec.style.cssText = "left:0;top:-200px;width:70px;height:2400px;background:linear-gradient(90deg,rgba(244,235,221,0),rgba(244,235,221,.55) 38%,#F4EBDD 50%,rgba(255,214,170,.45) 62%,rgba(244,235,221,0));filter:blur(1.2px);box-shadow:0 0 40px 10px rgba(255,170,110,.10);border-radius:40px;";
    const spec2 = el("div", "abs", lid);
    spec2.style.cssText = "left:0;top:-200px;width:10px;height:2400px;background:rgba(244,235,221,.38);filter:blur(.8px);";
    // clear-coat sheen top to bottom
    const coat = el("div", "abs", lid);
    coat.style.cssText = "inset:0;background:linear-gradient(180deg,rgba(255,236,210,.07),rgba(255,236,210,0) 30%,rgba(255,236,210,0) 70%,rgba(255,236,210,.05));";
    // window light along the right edge
    const rim = el("div", "abs", lid);
    rim.style.cssText = "right:20px;top:0;width:160px;height:1940px;background:linear-gradient(270deg,rgba(255,226,180,.16),rgba(255,226,180,0));";
    // raised moulding panel
    const mould = el("div", "abs", lid);
    mould.style.cssText = "left:110px;top:430px;width:900px;height:1110px;border-radius:10px;box-shadow:inset -2px -2px 0 rgba(255,232,200,.10),inset 2px 2px 0 rgba(0,0,0,.6),-2px -2px 0 rgba(0,0,0,.5),2px 2px 0 rgba(255,232,200,.08);";
    // the moulded lip at the bottom with the red felt strip
    const lip = el("div", "abs", lid);
    lip.style.cssText = "left:0;bottom:0;width:1120px;height:64px;background:linear-gradient(180deg,#1b130d 0%,#2c2017 40%,#4a3626 52%,#140d09 70%,#0d0806 100%);box-shadow:inset 0 2px 0 rgba(255,232,200,.18);";
    const felt = el("div", "abs", lid);
    felt.style.cssText = "left:0;bottom:0;width:1120px;height:13px;background:linear-gradient(180deg,#b8441f,#E4572E 40%,#8f2f14);";
    // brass maker's mark
    const mark = el("div", "abs", lid);
    mark.style.cssText = "left:20px;top:1070px;width:1080px;text-align:center;";
    mark.innerHTML = `<div style="font:italic 400 150px var(--serif);line-height:1;letter-spacing:-.01em;background:linear-gradient(100deg,#7a5630 0%,#E3C08A 30%,#FFF0D2 46%,#C99A5E 60%,#7a5630 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(0,0,0,.6))" class="mk">${P.maker}</div>
      <div style="margin-top:22px;font:500 22px var(--mono);letter-spacing:.42em;color:rgba(227,192,138,.8)">${P.sub}</div>`;
    return { spec, spec2, stage, shade, lid, refl, band, band2, mark, mk: mark.querySelector(".mk") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.frameEl(s.refl);
    // close: gravity-like swing ending in a soft bounce; open: eased lift
    const ci = clamp(lt / 0.27);
    let ang = 90 * (1 - ci * ci);                          // accelerating fall
    if (lt > 0.27) ang = -Math.sin((lt - 0.27) * 34) * Math.exp(-(lt - 0.27) * 14) * 4;  // bounce on the felt
    ang = Math.max(ang, -0.2);
    const oi = ioCubic(clamp((lt - 0.62) / 0.36));
    if (oi > 0) ang = 92 * oi;
    const on = lt >= 0 && ang < 89.5;
    vis(s.stage, on); vis(s.shade, on);
    if (!on) return;
    s.lid.style.transform = `rotateX(${(-ang).toFixed(3)}deg)`;
    // shading follows the angle: tilted lids catch more sky
    const tilt = clamp(ang / 90);
    s.lid.style.filter = `brightness(${(1 + tilt * 0.4).toFixed(3)})`;
    // projected lip position for the cast shadow
    const lipY = 1940 * Math.cos(ang * Math.PI / 180);
    s.shade.style.transform = `translateY(${(lipY - 30).toFixed(1)}px)`;
    s.shade.style.opacity = (Math.sin(Math.PI * tilt) * 0.9).toFixed(3);
    // reflections slide
    const slide = lt * 260;
    s.refl.style.transform = `scaleY(-1) translateY(${(-120 + slide * 0.4 + tilt * 300).toFixed(1)}px) scale(1.08)`;
    s.band.style.transform = `translateX(${(slide * 2.4 - 60).toFixed(1)}px) rotate(14deg)`;
    s.band2.style.transform = `translateX(${(slide * 3.6 + 380).toFixed(1)}px) rotate(14deg)`;
    s.spec.style.transform = `translateX(${(760 + slide * 0.5 - tilt * 200).toFixed(1)}px) rotate(4deg)`;
    s.spec2.style.transform = `translateX(${(860 + slide * 0.7 - tilt * 260).toFixed(1)}px) rotate(4deg)`;
    const mg = clamp((lt - 0.28) / 0.4);
    s.mk.style.backgroundPosition = `${(100 - mg * 100).toFixed(1)}% 0`;
    fx(s.mark, oCubic(clamp((lt - 0.2) / 0.2)), 0);
  },
});
