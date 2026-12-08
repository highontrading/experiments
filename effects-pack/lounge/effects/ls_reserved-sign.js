// Reserved Sign: a folded letterpress 'Reserved' tent card drops onto the free sofa seat beside him, squashes into the
// velvet, bounces once and settles, lit from the mushroom lamp above-left with its shadow falling across the cushion.
FX.def("ls_reserved-sign", {
  name: "Reserved Sign", cat: "decor",
  desc: "A folded letterpress 'Reserved' tent card drops onto the empty sofa seat beside him, sinks into the velvet with a little bounce and settles, lit by the lamp with its shadow falling across the cushion.",
  use: "Save a spot: 'this one's for you', guest announcements, exclusives, waitlists, VIP or 'seat at the table' moments.",
  needs: [],
  params: { top: "This seat is", word: "Reserved", sub: "For you" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -24, -0.6], ["pv-thump", 0.2, -14, -0.6], ["paper", 0.21, -22, -0.6], ["pv-pop3", 0.36, -24, -0.6], ["pv-swipe", 0.98, -22, -0.6]],
  setup(L) {
    const P = this.params, BX = 178, BY = 1514, Wd = 214, Ht = 168;
    const sh = el("div", "abs", L.IF);       // cast shadow on the back cushion + contact shadow on the seat
    sh.style.cssText = `left:${BX - Wd / 2}px;top:${BY - 30}px;width:${Wd + 60}px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(14,9,4,.55),rgba(14,9,4,0));filter:blur(4px);transform-origin:30% 50%`;
    const cast = el("div", "abs", L.IF);
    cast.style.cssText = `left:${BX - Wd / 2 + 34}px;top:${BY - Ht + 12}px;width:${Wd}px;height:${Ht - 12}px;background:rgba(14,9,4,.5);filter:blur(12px);border-radius:6px;transform-origin:50% 100%;transform:skewX(-14deg)`;
    const stage = el("div", "abs", L.IF);
    stage.style.cssText = `left:${BX - Wd / 2}px;top:${BY - Ht}px;width:${Wd}px;height:${Ht}px;perspective:900px;perspective-origin:50% -40%;transform-origin:50% 100%`;
    stage.innerHTML = `<div class="ft" style="position:absolute;inset:0;transform-origin:50% 100%;transform:rotateX(16deg);border-radius:3px;color:#2B2219;
        background:radial-gradient(140% 120% at 15% 0%,#FFF8EB,#EFE2C9 55%,#D9C6A4);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),inset 0 -14px 20px rgba(110,70,30,.18),0 0 0 1px rgba(90,60,30,.18)">
        <div style="position:absolute;left:10px;top:10px;right:10px;bottom:10px;border:1px solid rgba(43,34,25,.4)"></div>
        <div style="position:absolute;left:0;right:0;top:26px;text-align:center;font:500 13px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:rgba(43,34,25,.62)">${P.top}</div>
        <div style="position:absolute;left:0;right:0;top:50px;text-align:center;font:italic 400 56px/1 var(--serif);letter-spacing:-.01em">${P.word}</div>
        <div style="position:absolute;left:44px;right:44px;top:122px;height:1px;background:rgba(43,34,25,.3)"></div>
        <div style="position:absolute;left:0;right:0;top:134px;text-align:center;font:500 13px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:rgba(43,34,25,.62)">
          <span style="display:inline-block;width:7px;height:7px;background:var(--amber);transform:rotate(45deg);margin-right:8px;vertical-align:1px"></span>${P.sub}</div>
        <div class="gl" style="position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);background-size:300% 100%;mix-blend-mode:soft-light"></div>
      </div>
      <div style="position:absolute;left:2px;right:2px;top:-3px;height:3px;border-radius:2px;background:linear-gradient(180deg,#EFE2C9,#B9A27C);transform-origin:50% 100%"></div>`;
    return { sh, cast, stage, gl: stage.querySelector(".gl") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const T = 0.2, ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    // fall (gravity), squash on landing, one bounce, settle
    let y, sx = 1, sy = 1, rot;
    if (lt < T) { const u = lt / T; y = -300 * (1 - u * u); rot = lerp(-16, -3, u); }
    else { const b = lt - T;
      y = -26 * Math.max(0, Math.sin(clamp(b / 0.2) * Math.PI)) * (b < 0.2 ? 1 : 0);
      const sq = Math.exp(-b * 16) * Math.cos(b * 40);
      sy = 1 - 0.1 * sq; sx = 1 + 0.06 * sq; rot = -3 * Math.exp(-b * 6) * Math.cos(b * 22); }
    y -= ex * 120;
    const op = clamp(lt / 0.06) * (1 - ex);
    s.stage.style.opacity = op.toFixed(3);
    s.stage.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(rot + ex * 8).toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    // shadows tighten as it nears the seat
    const near = clamp(1 + y / 300);
    s.sh.style.opacity = (near * near * op).toFixed(3);
    s.sh.style.transform = `scale(${lerp(1.6, 1, near).toFixed(3)},${lerp(1.4, 1, near).toFixed(3)})`;
    s.cast.style.opacity = (near ** 3 * op).toFixed(3);
    s.cast.style.transform = `translateY(${(y * 0.6).toFixed(1)}px) skewX(-14deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    const gp = ioCubic(clamp((lt - 0.4) / 0.5));
    s.gl.style.backgroundPosition = `${lerp(120, -20, gp).toFixed(1)}% 0`; s.gl.style.opacity = Math.sin(Math.PI * gp).toFixed(3);
  },
});
