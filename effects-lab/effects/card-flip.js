// Card Flip: the whole shot becomes a physical card that flips in 3D to reveal an embossed ink back with the
// wordmark, then completes the turn and lands back full-frame on the live shot.
FX.def("card-flip", {
  name: "Card Flip", cat: "frame",
  desc: "The whole shot lifts off as a physical card, flips in 3D with a travelling sheen to reveal an embossed ink back with a serif wordmark, then completes the turn and lands back full-frame on the live footage.",
  use: "Brand reveals, chapter breaks and 'but here's the other side' moments: put a logo, title or CTA on the back of the shot.",
  needs: [],
  params: { title: "Vibe", sub: "FX", caption: "SIDE B · VOL. 04", brand: "VIBE FX", number: "N° 09" },   // sub is the italic second line
  pre: 0.02, post: 0.08,
  sfx: [["pv-whip", 0.0, -15], ["pv-thump", 0.38, -15], ["pv-shimmer", 0.44, -21], ["pv-whip", 0.76, -16], ["pv-thump", 1.12, -18]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const bd = el("div", "abs", L.OV);
    bd.style.cssText = "inset:0;background:radial-gradient(60% 45% at 50% 46%, #2A2A2E 0%, #141416 55%, #060607 100%);";
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "inset:0;perspective:2400px;perspective-origin:540px 960px;";
    const card = el("div", "abs", stage);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const front = el("div", "abs", card);
    front.style.cssText = "inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-size:100% 100%;";
    const fSheen = el("div", "abs", front); fSheen.style.cssText = "inset:0;";
    const back = el("div", "abs", card);
    back.style.cssText = "inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);overflow:hidden;" +
      "background:radial-gradient(90% 60% at 30% 20%, #1F1F23 0%, #121214 45%, #0A0A0B 100%);";
    back.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.16), inset 0 1px 0 rgba(255,255,255,.12)"></div>
      <div style="position:absolute;inset:44px;border:1.5px solid rgba(242,237,227,.22);border-radius:22px"></div>
      <div style="position:absolute;inset:60px;border:1px solid rgba(242,237,227,.08);border-radius:14px"></div>
      <div class="tp" style="position:absolute;left:100px;right:100px;top:420px;display:flex;justify-content:space-between;font:500 24px var(--mono);letter-spacing:.26em;color:var(--muted)">
        <span class="br"><span class="dot" style="margin-right:14px;vertical-align:3px"></span>${esc(P.brand)}</span><span class="no" style="white-space:nowrap">${esc(P.number).replace(/ /g, "&nbsp;")}</span></div>
      <div class="wm" style="position:absolute;left:0;right:0;top:620px;text-align:center;font-family:var(--serif);color:var(--ivory);line-height:.9;letter-spacing:-.02em">
        <div class="w1" style="font-size:300px;white-space:nowrap">${esc(P.title)}</div><div class="w2" style="font-size:300px;font-style:italic;margin-top:-10px;white-space:nowrap">${esc(P.sub)}</div></div>
      <div class="rl" style="position:absolute;left:290px;width:500px;top:1270px;height:1.5px;background:rgba(242,237,227,.45);transform-origin:50% 50%"></div>
      <div class="cp" style="position:absolute;left:0;right:0;top:1310px;text-align:center;font:500 24px var(--mono);letter-spacing:.32em;color:var(--bone);white-space:nowrap">${esc(P.caption)}</div>
      <div class="bSheen" style="position:absolute;inset:0"></div>`;
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:140px;top:1700px;width:800px;height:120px;border-radius:50%;background:radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,.7), rgba(0,0,0,0));";
    stage.insertBefore(shadow, card);
    // longer texts shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const fit = (e, base, w, wDef, maxW) => { const lim = Math.max(maxW, wDef); e.style.fontSize = w <= lim ? base + "px" : (base * lim / w).toFixed(2) + "px"; };
    const q = (c) => back.querySelector(c), br = q(".br"), no = q(".no");
    const fitAll = () => {
      fit(q(".w1"), 300, tw("400 300px Serif", String(P.title), -6), tw("400 300px Serif", "Vibe", -6), 900);
      fit(q(".w2"), 300, tw("italic 400 300px Serif", String(P.sub), -6), tw("italic 400 300px Serif", "FX", -6), 900);
      fit(q(".cp"), 24, tw("500 24px Mono", String(P.caption), 7.68), tw("500 24px Mono", "SIDE B · VOL. 04", 7.68), 860);
      fit(br, 24, tw("500 24px Mono", String(P.brand), 6.24), tw("500 24px Mono", "VIBE FX", 6.24), 480);
      fit(no, 24, tw("500 24px Mono", String(P.number), 6.24), tw("500 24px Mono", "N° 09", 6.24), 300);
    };
    return { fitAll, bd, stage, card, front, fSheen, back, shadow, tp: back.querySelector(".tp"), w1: back.querySelector(".w1"), w2: back.querySelector(".w2"),
      rl: back.querySelector(".rl"), cp: back.querySelector(".cp"), bSheen: back.querySelector(".bSheen") };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt, d = k.d;
    // flip 1: 0 -> 180 ; flip 2: 180 -> 360, landing exactly at t1
    const f1 = clamp(lt / 0.42), f2 = clamp((lt - 0.76) / (d - 0.76));
    const e1 = ioCubic(f1), e2 = ioCubic(f2);
    const ang = 180 * e1 + 180 * e2;
    const done = lt >= d - 0.001;
    // the card pulls back while turning, rests smaller on side B, returns to full frame
    const lift = Math.sin(Math.PI * f1) * 0.16 + Math.sin(Math.PI * f2) * 0.16;
    const restB = 0.2 * (oCubic(clamp(f1 * 1.1)) * (1 - ioCubic(clamp(f2 * 1.05))));
    const sc = 1 - restB - lift;
    const tiltX = 7 * Math.sin(Math.PI * f1) - 7 * Math.sin(Math.PI * f2);
    const settle = lt > 0.42 && lt < 0.76 ? Math.sin((lt - 0.42) * 26) * Math.exp(-(lt - 0.42) * 12) * 2.4 : 0;
    const on = lt > 0 && !done;
    vis(s.bd, on); vis(s.stage, on);
    if (!on) return;
    L.frameEl(s.front);
    s.card.style.transform = `scale(${sc.toFixed(5)}) rotateX(${(tiltX).toFixed(3)}deg) rotateY(${(ang + settle).toFixed(3)}deg)`;
    const rad = clamp((1 - sc) * 6) * 34;
    s.front.style.borderRadius = s.back.style.borderRadius = rad.toFixed(1) + "px";
    const bs = `0 50px 120px rgba(0,0,0,${(0.7 * clamp((1 - sc) * 6)).toFixed(3)})`;
    s.front.style.boxShadow = s.back.style.boxShadow = bs;
    // sheen: a soft diagonal highlight that travels across whichever face is visible
    const a = ((ang % 360) + 360) % 360;
    const sp = (a % 180) / 180;   // 0..1 within each half-turn
    const sh = `linear-gradient(105deg, rgba(255,255,255,0) ${(sp * 160 - 50).toFixed(1)}%, rgba(255,248,238,.22) ${(sp * 160 - 30).toFixed(1)}%, rgba(255,255,255,0) ${(sp * 160 - 10).toFixed(1)}%)`;
    const shade = Math.abs(Math.sin(a * Math.PI / 180));
    s.fSheen.style.background = `${sh}, rgba(0,0,0,${(0.55 * shade).toFixed(3)})`;
    s.bSheen.style.background = `${sh}, rgba(0,0,0,${(0.55 * shade).toFixed(3)})`;
    s.bd.style.opacity = clamp((1 - sc) * 12).toFixed(3);
    s.shadow.style.opacity = (clamp((1 - sc) * 5) * 0.9).toFixed(3);
    // side B content animates while it faces us
    const b = lt - 0.26;
    const r1 = spring(b, 0.75, 14), r2 = spring(b - 0.06, 0.75, 14);
    fx(s.w1, clamp(r1 * 1.5), (1 - clamp(r1 * 1.4)) * 8, `translateY(${((1 - r1) * 70).toFixed(1)}px)`);
    fx(s.w2, clamp(r2 * 1.5), (1 - clamp(r2 * 1.4)) * 8, `translateY(${((1 - r2) * 70).toFixed(1)}px)`);
    s.rl.style.transform = `scaleX(${oExpo(clamp((lt - 0.38) / 0.3)).toFixed(4)})`;
    const cp = oCubic(clamp((lt - 0.46) / 0.24));
    fx(s.cp, cp, 0, `translateY(${((1 - cp) * 14).toFixed(1)}px)`);
    fx(s.tp, oCubic(clamp((lt - 0.3) / 0.24)));
  },
});
