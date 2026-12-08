// Pop-up Card: a cream greeting card rises, opens on its spine, and a paper cut-out of him folds up from the crease while the real him dissolves away.
FX.def("pk_pop-up-card", {
  name: "Pop-up Card", cat: "frame",
  desc: "A cream greeting card with a gold-foil border and claret seal rises into frame, tilts back and opens on its spine; a paper cut-out of the speaker folds up out of the crease on a spring while the live shot dissolves to the empty set, then the card drops away.",
  use: "Birthdays, thank-yous, invitations, 'this one's for you' beats, or any reveal that should feel handmade and charming.",
  needs: ["cut", "plate"],
  params: { cover: "for <i>you</i>", inside: "You, <i>unfolded</i>", note: "with love, the studio" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.18, -14], ["pv-swipe", 0.22, -22], ["paper", 0.34, -18, 0.2], ["pv-pop2", 0.44, -18], ["pv-shimmer", 0.5, -22], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const PW = 820, PD = 520;          // page width, page depth
    const scene = el("div", "abs", L.OV);
    scene.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1700px;perspective-origin:540px 760px;";
    const rig = el("div", "abs", scene);            // positions the crease on screen
    rig.style.cssText = "left:540px;top:1240px;width:0;height:0;transform-style:preserve-3d;";
    const book = el("div", "abs", rig);              // the table plane, tilted back
    book.style.cssText = "left:0;top:0;width:0;height:0;transform-style:preserve-3d;";
    const paperTex = `<svg width="${PW}" height="${PD}" style="position:absolute;inset:0;mix-blend-mode:multiply;opacity:.35"><filter id="pkPuF"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .45  0 0 0 0 .45  0 0 0 .3 0"/></filter><rect width="100%" height="100%" filter="url(#pkPuF)"/></svg>`;
    // bottom (front) page, inside face up
    const bottom = el("div", "abs", book);
    bottom.style.cssText = `left:${-PW / 2}px;top:0;width:${PW}px;height:${PD}px;border-radius:0 0 14px 14px;background:linear-gradient(180deg,#F1E2D8 0%,#FFF8F2 22%,#FCF1EA 100%);box-shadow:0 30px 60px rgba(110,26,49,.30), 0 6px 0 #E7D3C8;overflow:hidden;`;
    bottom.innerHTML = `${paperTex}
      <div style="position:absolute;left:0;right:0;top:0;height:2px;background:rgba(110,26,49,.18)"></div>
      <div style="position:absolute;left:0;right:0;top:250px;text-align:center;font:400 108px/1 var(--serif);color:var(--ink);letter-spacing:-.02em;white-space:nowrap">${P.inside.replace("<i>", '<i style="color:var(--wine)">')}</div>
      <div style="position:absolute;left:0;right:0;top:390px;text-align:center;font:400 46px/1 Hand;color:#8E2440;white-space:nowrap">${P.note}
        <svg style="display:inline-block;vertical-align:-6px;margin-left:10px" width="40" height="36" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="#FF5A1F"/></svg></div>`;
    const shadow = el("div", "abs", bottom);    // contact shadow of the pop-up on the page
    shadow.style.cssText = "left:280px;top:-60px;width:260px;height:120px;border-radius:50%;background:radial-gradient(closest-side, rgba(110,26,49,.42), rgba(110,26,49,0));";
    // top (back) page: hinged on the crease (its bottom edge)
    const top = el("div", "abs", book);
    top.style.cssText = `left:${-PW / 2}px;top:${-PD}px;width:${PW}px;height:${PD}px;transform-origin:50% 100%;transform-style:preserve-3d;`;
    const inside = el("div", "abs", top);
    inside.style.cssText = `inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:14px 14px 0 0;overflow:hidden;background:linear-gradient(180deg,#5A132A 0%,#7A1F38 70%,#8E2440 100%);`;
    inside.innerHTML = `<svg width="${PW}" height="${PD}" style="position:absolute;inset:0"><g stroke="rgba(226,193,138,.38)" stroke-width="2"><path d="M410 520 L1302.3 402.5" /><path d="M410 520 L1279.3 287.1" /><path d="M410 520 L1241.5 175.6" /><path d="M410 520 L1189.4 70.0" /><path d="M410 520 L1124.0 -27.9" /><path d="M410 520 L1046.4 -116.4" /><path d="M410 520 L957.9 -194.0" /><path d="M410 520 L860.0 -259.4" /><path d="M410 520 L754.4 -311.5" /><path d="M410 520 L642.9 -349.3" /><path d="M410 520 L527.5 -372.3" /><path d="M410 520 L410.0 -380.0" /><path d="M410 520 L292.5 -372.3" /><path d="M410 520 L177.1 -349.3" /><path d="M410 520 L65.6 -311.5" /><path d="M410 520 L-40.0 -259.4" /><path d="M410 520 L-137.9 -194.0" /><path d="M410 520 L-226.4 -116.4" /><path d="M410 520 L-304.0 -27.9" /><path d="M410 520 L-369.4 70.0" /><path d="M410 520 L-421.5 175.6" /><path d="M410 520 L-459.3 287.1" /><path d="M410 520 L-482.3 402.5" /></g>
        <circle cx="410" cy="520" r="250" fill="none" stroke="rgba(226,193,138,.5)" stroke-width="2"/><circle cx="410" cy="520" r="262" fill="none" stroke="rgba(226,193,138,.25)" stroke-width="1.5"/></svg>
      <div style="position:absolute;inset:26px;border:2px solid rgba(226,193,138,.75);border-radius:8px"></div>
      <div style="position:absolute;left:58px;top:54px;font:500 22px var(--mono);letter-spacing:.24em;color:#E2C18A">VOL. 03</div>
      <div style="position:absolute;right:58px;top:54px;font:500 22px var(--mono);letter-spacing:.24em;color:#E2C18A">BLUSH</div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:140px;background:linear-gradient(0deg, rgba(42,11,20,.4), rgba(42,11,20,0))"></div>`;
    const cover = el("div", "abs", top);
    cover.style.cssText = `inset:0;transform:rotateX(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:0 0 14px 14px;overflow:hidden;background:linear-gradient(180deg,#FFFBF7 0%,#F8EAE2 100%);`;
    cover.innerHTML = `${paperTex}
      <div style="position:absolute;inset:26px;border:3px solid #C99A55;border-radius:8px;box-shadow:inset 0 0 0 7px #FFF8F2, inset 0 0 0 8px rgba(184,137,74,.6)"></div>
      <div style="position:absolute;left:0;right:0;top:130px;text-align:center;font:400 150px/1 var(--serif);color:var(--ink);letter-spacing:-.02em">${P.cover.replace("<i>", '<i style="color:var(--wine)">')}</div>
      <div style="position:absolute;left:0;right:0;top:320px;text-align:center;font:500 22px var(--mono);letter-spacing:.3em;color:var(--wine)">OPEN ME</div>
      <div style="position:absolute;left:${PW / 2 - 44}px;top:390px;width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #B23A5A, #6E1A31 70%);box-shadow:0 6px 14px rgba(110,26,49,.4), inset 0 -4px 8px rgba(42,11,20,.35);display:flex;align-items:center;justify-content:center;font:italic 400 44px var(--serif);color:rgba(255,247,240,.85)">v</div>`;
    // the pop-up figure: a paper cut-out standing in the crease
    const S = 0.56, FX0 = 557, FY0 = 1836;
    const figW = el("div", "abs", book);
    figW.style.cssText = `left:${-FX0 * S}px;top:${-FY0 * S}px;width:${1080 * S}px;height:${1920 * S}px;transform-origin:${FX0 * S}px ${FY0 * S}px;`;
    const fig = el("div", "person", figW);
    fig.style.cssText += `;transform-origin:0 0;transform:scale(${S});filter:drop-shadow(5px 0 0 #FFF8F2) drop-shadow(-5px 0 0 #FFF8F2) drop-shadow(0 5px 0 #FFF8F2) drop-shadow(0 -5px 0 #FFF8F2) drop-shadow(0 2px 0 #E2CEC3) drop-shadow(10px 18px 18px rgba(110,26,49,.35));`;
    return { scene, rig, book, top, figW, fig, shadow };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const arrive = spring(lt, 0.74, 13);
    const open = ioCubic(clamp((lt - 0.16) / 0.36));
    const tilt = lerp(28, 58, ioCubic(clamp((lt - 0.12) / 0.42)));
    const sway = Math.sin(clamp((lt - 0.5) / 0.6) * Math.PI) * 5;
    const ty = (1 - arrive) * 900 + ex * 1300;
    s.rig.style.transform = `translateY(${ty.toFixed(1)}px) rotateZ(${((1 - arrive) * -8 + ex * 6).toFixed(2)}deg)`;
    s.book.style.transform = `rotateX(${tilt.toFixed(2)}deg) rotateZ(${sway.toFixed(2)}deg)`;
    s.top.style.transform = `rotateX(${(-180 * (1 - open)).toFixed(2)}deg) translateZ(0.5px)`;
    s.scene.style.opacity = (clamp(lt / 0.06) * (1 - clamp((ex - 0.5) / 0.5))).toFixed(3);
    s.scene.style.filter = ex > 0.01 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    // the figure folds up from the crease
    const fu = spring(lt - 0.36, 0.5, 13);
    const ang = -tilt * clamp(fu, 0, 1.15);
    s.figW.style.transform = `rotateX(${ang.toFixed(2)}deg)`;
    s.figW.style.opacity = clamp((lt - 0.34) / 0.06).toFixed(3);
    s.shadow.style.opacity = clamp(fu).toFixed(3);
    const f0 = Math.min(357, Math.floor(k.t0 * 24 + 1e-6));
    L.person(s.fig, f0);
    // the real him dissolves into the empty set while the pop-up stands
    const gone = Math.min(ioCubic(clamp((lt - 0.14) / 0.22)), 1 - ioCubic(clamp((lt - (k.d - 0.1)) / 0.2)));
    if (gone > 0) {
      L.plate(true, `blur(${(gone * 6).toFixed(2)}px)`);
      L.video({ opacity: 1 - gone, blur: gone * 6 });
    }
  },
});
