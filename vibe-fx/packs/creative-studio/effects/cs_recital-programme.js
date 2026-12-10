// Recital Programme: a folded cream recital programme drops in beside him and unfolds in 3D (the lower leaf swings down on its
// crease), revealing an engraved bill: "Tonight", the piece, the composer and "performed by", set with fine rules.
FX.def("cs_recital-programme", {
  name: "Recital Programme", cat: "text",
  desc: "A folded cream recital programme tips in beside him and its lower leaf swings open on the crease, revealing an engraved bill set with hairline rules: Tonight, Nocturne in E-flat, Op. 9 No. 2, performed by, with a vermilion fleuron.",
  use: "Introductions and 'presenting...' moments: name a guest, a performance, a product or a chapter with old-world formality.",
  needs: [],
  params: { label: "Tonight", piece: "Nocturne in E-flat", detail: "Op. 9, No. 2 · F. Chopin", by: "Performed by", name: "The Man in the Chair" },
  pre: 0.02, post: 0.08,
  sfx: [["paper", 0.0, -15, 0.4], ["pv-swipe", 0.18, -21, 0.4], ["paper", 0.24, -17, 0.4], ["pv-chime", 0.46, -20, 0.4], ["pv-swipe", 0.98, -19, 0.5]],
  setup(L) {
    const P = this.params;
    const CW = 420, HH = 250;
    const stage = el("div", "abs", L.IF);
    stage.style.cssText = `left:590px;top:386px;transform-origin:0 0;width:${CW}px;height:${HH * 2}px;perspective:1300px;perspective-origin:50% 20%;`;
    const card = el("div", "abs", stage);
    card.style.cssText = `left:0;top:0;width:${CW}px;height:${HH * 2}px;transform-style:preserve-3d;transform-origin:50% 0;`;
    const shadow = el("div", "abs", stage); stage.insertBefore(shadow, card);
    shadow.style.cssText = `left:0;top:0;width:${CW}px;height:${HH}px;background:rgba(20,10,4,.6);filter:blur(18px);transform:translate(-18px,24px);`;
    const paper = (extra) => `position:absolute;left:0;width:${CW}px;height:${HH}px;overflow:hidden;background:
      radial-gradient(130% 90% at 85% 10%, #FBF4E8 0%, #F4EBDD 50%, #E8DCC6 100%);backface-visibility:hidden;${extra}`;
    // The bill is one tall page split across two leaves: the same content, clipped to each half.
    const bill = `<div style="position:absolute;left:0;top:0;width:${CW}px;height:${HH * 2}px;text-align:center;color:#2A1D14">
        <div style="position:absolute;left:18px;right:18px;top:18px;bottom:18px;border:1px solid rgba(60,40,24,.5)"></div>
        <div style="position:absolute;left:24px;right:24px;top:24px;bottom:24px;border:1px solid rgba(60,40,24,.25)"></div>
        <div style="position:absolute;left:0;right:0;top:58px;font:500 20px/1 var(--mono);letter-spacing:.36em;color:rgba(60,40,24,.75)">RECITAL · NO. 12</div>
        <div style="position:absolute;left:0;right:0;top:94px;font:italic 400 52px/1 Fraunces;color:#2A1D14">${P.label}</div>
        <div style="position:absolute;left:150px;right:150px;top:166px;height:1px;background:rgba(60,40,24,.5)"></div>
        <div style="position:absolute;left:0;right:0;top:188px;font:400 46px/1.02 DMSerif;color:#1E140C;padding:0 30px">${P.piece}</div>
        <div style="position:absolute;left:0;right:0;top:${HH + 22}px;font:500 20px/1 var(--mono);letter-spacing:.14em;color:rgba(60,40,24,.8)">${P.detail.toUpperCase()}</div>
        <div style="position:absolute;left:0;right:0;top:${HH + 54}px;font:400 34px/1 var(--serif);color:#E4572E">&#10087;</div>
        <div style="position:absolute;left:0;right:0;top:${HH + 96}px;font:italic 400 30px/1 Fraunces;color:rgba(42,29,20,.8)">${P.by}</div>
        <div style="position:absolute;left:0;right:0;top:${HH + 140}px;font:400 40px/1 var(--serif);color:#1E140C">${P.name}</div>
        <div style="position:absolute;left:150px;right:150px;top:${HH + 198}px;height:1px;background:rgba(60,40,24,.5)"></div>
      </div>`;
    const top = el("div", "", card);
    top.style.cssText = paper(`top:0;`);
    top.innerHTML = bill + `<div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(255,250,240,0) 70%, rgba(60,40,24,.12))"></div>`;
    const bot = el("div", "", card);
    bot.style.cssText = paper(`top:${HH}px;transform-origin:50% 0;`);
    bot.innerHTML = `<div style="position:absolute;left:0;top:${-HH}px;width:${CW}px;height:${HH * 2}px">${bill}</div>
      <div class="sh" style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(60,40,24,.2), rgba(60,40,24,0) 30%);"></div>`;
    // back of the lower leaf (plain cream with a small printed mark), seen while it is folded up
    const back = el("div", "", card);
    back.style.cssText = paper(`top:${HH}px;transform-origin:50% 0;transform:rotateX(180deg);`);
    back.innerHTML = `<div style="position:absolute;left:0;right:0;top:104px;text-align:center;font:500 20px/1 var(--mono);letter-spacing:.36em;color:rgba(60,40,24,.6)">PROGRAMME</div>
      <div class="sh2" style="position:absolute;inset:0;background:rgba(60,40,24,.1)"></div>`;
    // a soft window sheen that slides across the paper during the hold
    const sheen = el("div", "abs", stage);
    sheen.style.cssText = `left:0;top:0;width:${CW}px;height:${HH * 2}px;pointer-events:none;mix-blend-mode:soft-light;background:linear-gradient(105deg, rgba(255,246,228,0) 35%, rgba(255,246,228,.9) 50%, rgba(255,246,228,0) 65%);background-size:300% 100%;`;
    return { sheen, stage, card, shadow, bot, back, sh: bot.querySelector(".sh"), sh2: back.querySelector(".sh2"), HH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // drop in, tipped
    const din = spring(lt, 0.7, 15);
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.16));
    // hold: a gentle float and drift so the card is never static
    const fl = Math.sin(lt * 4.2) * clamp((lt - 0.3) / 0.3);
    const tx = ex * 560, ty = (1 - din) * -90 + fl * 4 - ex * 40, rz = (1 - din) * -6 + 1.2 + fl * 0.5 + ex * 14, sc = (0.94 + 0.06 * din) * 0.86;
    fx(s.stage, clamp(lt / 0.06), ex * 4, `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    s.stage.style.display = ex >= 1 ? "none" : "block";
    const sp = clamp((lt - 0.58) / 0.42);
    s.sheen.style.backgroundPosition = `${(100 - sp * 100).toFixed(1)}% 0`;
    s.sheen.style.opacity = (Math.sin(Math.PI * sp) * 0.8).toFixed(3);
    // unfold: lower leaf swings from folded-up (-180) through to flat with a little paper settle; it refolds partly on exit
    const u = clamp((lt - 0.16) / 0.38);
    let ang = -180 * (1 - ioCubic(u));
    ang += Math.exp(-Math.max(0, lt - 0.54) * 9) * Math.sin(Math.max(0, lt - 0.54) * 22) * 4 * (u >= 1 ? 1 : 0);
    ang -= ex * 180;
    const tf = `rotateX(${(-ang).toFixed(2)}deg)`;
    s.bot.style.transform = tf + " translateZ(0.5px)";
    s.back.style.transform = `${tf} rotateX(180deg)`;
    const showFront = Math.abs(ang) < 90; s.bot.style.display = showFront ? "block" : "none"; s.back.style.display = showFront ? "none" : "block";
    // light: the leaf darkens as it turns away from the window, the crease shadow fades when flat
    const tilt = Math.abs(Math.sin(ang * Math.PI / 180));
    s.sh.style.opacity = (0.5 + tilt * 0.8).toFixed(3);
    s.sh2.style.opacity = (0.4 + (1 - tilt) * 0.6).toFixed(3);
    // shadow grows to the full card height as it opens
    const open = 1 - Math.abs(ang) / 180;
    s.shadow.style.height = (s.HH * (1 + Math.max(0, Math.cos(ang * Math.PI / 180)) * open)).toFixed(1) + "px";
  },
});
