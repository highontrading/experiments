// Trading Card: the frame closes in around him and he becomes a holographic collectible card, which tilts in 3D
// so the foil catches the light while his stats fill in.
FX.def("pu_trading-card", {
  name: "Trading Card", cat: "frame",
  desc: "A champagne-edged card frame closes in around him and he becomes a holographic collectible: the card tilts in 3D, foil light sweeps across it, a saffron rating seal lands and his stats bars fill.",
  use: "Introducing a person, a creator or a product with personality: rankings, 'rate my fit', team intros and drops.",
  needs: ["cut"],
  params: { name: "The Icon", rating: 97, stats: "Style 98 · Aura 94 · Drip 99" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -15], ["pv-glass", 0.18, -18], ["pv-shimmer", 0.3, -18], ["pv-pop", 0.44, -17], ["pv-tick", 0.5, -24], ["pv-tick", 0.56, -24], ["pv-tick", 0.62, -24], ["pv-reverse", 0.94, -19]],
  setup(L) {
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1700px;";
    const card = el("div", "abs", stage);
    card.style.cssText = "left:240px;top:460px;width:600px;height:880px;border-radius:36px;padding:10px;transform-origin:300px 100px;" +
      "background:var(--champagne);box-shadow:0 60px 120px rgba(8,4,28,.62), 0 18px 40px rgba(8,4,28,.45);";
    const inner = el("div", "abs", card);
    inner.style.cssText = "left:10px;top:10px;width:580px;height:860px;border-radius:28px;overflow:hidden;" +
      "background:radial-gradient(120% 80% at 50% 22%, #8B78E6 0%, #6E5BD6 26%, #3A3478 60%, #161130 100%);";
    inner.innerHTML = `<div class="abs" style="inset:0;background:repeating-conic-gradient(from 0deg at 50% 26%, rgba(245,241,250,.07) 0 4deg, transparent 4deg 12deg);"></div>
      <div class="abs" style="left:24px;right:24px;top:24px;bottom:24px;border:1px solid rgba(245,241,250,.28);border-radius:18px"></div>`;
    const per = el("div", "person", inner);
    per.style.transformOrigin = "0 0";
    const foil = el("div", "abs", inner);
    foil.style.cssText = "inset:-40%;mix-blend-mode:screen;" +
      "background:linear-gradient(115deg, transparent 32%, rgba(255,241,207,.0) 38%, rgba(255,241,207,.6) 45%, rgba(185,168,242,.62) 51%, rgba(255,181,71,.3) 56%, transparent 64%);";
    const lines = el("div", "abs", inner);
    lines.style.cssText = "inset:0;mix-blend-mode:overlay;opacity:.45;background:repeating-linear-gradient(115deg, rgba(255,255,255,.22) 0 1px, transparent 1px 7px);";
    // top row
    const top = el("div", "abs", inner);
    top.style.cssText = "left:44px;right:44px;top:44px;display:flex;justify-content:space-between;align-items:flex-start;";
    top.innerHTML = `<div class="seal" style="width:104px;height:104px;border-radius:50%;background:rgba(13,10,28,.55);border:3px solid #FFB547;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(8,4,28,.5);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)">
        <div class="rt" style="font:700 46px var(--sans);letter-spacing:-.02em;color:var(--ivory);line-height:1">97</div>
        <div style="font:500 14px var(--mono);letter-spacing:.2em;color:var(--bone);margin-top:4px">OVR</div></div>
      <div style="text-align:right"><div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory)">NO. 008</div>
        <div style="font:500 18px var(--mono);letter-spacing:.2em;color:var(--bone);margin-top:6px">VIBE FX · S1</div></div>`;
    // name plate + stats
    const plate = el("div", "abs", inner);
    plate.style.cssText = "left:20px;right:20px;bottom:20px;height:300px;border-radius:22px;padding:26px 30px;" +
      "background:linear-gradient(180deg, rgba(13,10,28,.55), rgba(13,10,28,.82));border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);";
    plate.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline">
        <div class="serif" style="font-size:72px;line-height:1;color:var(--ivory)">The <i>Icon</i></div>
        <div style="font:500 18px var(--mono);letter-spacing:.2em;color:var(--lilac)">LEGENDARY</div></div>
      <div style="height:1px;background:rgba(245,241,250,.18);margin:20px 0 16px"></div>
      <div class="stats"></div>`;
    const st = plate.querySelector(".stats");
    const stats = [["STYLE", 98], ["AURA", 94], ["DRIP", 99]].map(([n, v]) => { const r = el("div", "", st);
      r.style.cssText = "display:flex;align-items:center;gap:18px;height:44px;";
      r.innerHTML = `<span style="width:96px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--bone)">${n}</span>
        <span style="flex:1;height:6px;border-radius:3px;background:rgba(245,241,250,.14);position:relative;overflow:hidden"><b style="position:absolute;inset:0;background:linear-gradient(90deg,#B9A8F2,#F5F1FA);transform-origin:0 50%;border-radius:3px"></b></span>
        <span class="v" style="width:52px;text-align:right;font:700 30px var(--sans);font-variant-numeric:tabular-nums;color:var(--ivory)">0</span>`;
      return { bar: r.querySelector("b"), v: r.querySelector(".v"), val: v }; });
    return { stage, card, per, foil, seal: top.querySelector(".seal"), rt: top.querySelector(".rt"), stats, plate };
  },
  frame(k, L, s) {
    const lt = k.lt, hx = k.head[0];
    const sp = spring(lt, 0.78, 11);
    const ex = k.out(0.22, iCubic);
    const env = Math.min(clamp(sp * 1.2), 1 - ex);
    // world behind softens and dims
    L.video({ blur: 16 * env, filter: `brightness(${(1 - 0.36 * env).toFixed(3)}) saturate(${(1 - 0.1 * env).toFixed(3)})` });
    // person inside the card: head top at (290, 90) of the inner panel, 0.62 scale
    const Z = 0.62;
    L.person(s.per);
    s.per.style.transform = `translate(${(290 - Z * hx).toFixed(1)}px, ${(90 - Z * 347).toFixed(1)}px) scale(${Z})`;
    // the card closes in from his real size/position, then tilts
    const S0 = 1 / Z;
    const sc = lerp(S0, 1.1, sp) * (1 - 0.12 * ex);
    const tx = lerp(hx - 540, 0, sp), ty = lerp(347 - 560, 0, sp) + ex * 40;
    const tilt = lerp(-16, 13, ioSine(clamp((lt - 0.12) / 0.85))) * (1 - ex) + ex * 70;
    const rx = 5 * Math.sin(clamp(lt / 1.0) * Math.PI) * (1 - ex);
    s.card.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotateY(${tilt.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    s.card.style.opacity = env.toFixed(3);
    // foil sweeps with the tilt
    const fp = (tilt + 16) / 29;
    s.foil.style.transform = `translateX(${lerp(-38, 38, clamp(fp)).toFixed(1)}%)`;
    // seal lands, stats fill
    const se = spring(lt - 0.42, 0.55, 18);
    s.seal.style.transform = `scale(${(lt < 0.42 ? 0 : 0.6 + 0.4 * se).toFixed(3)}) rotate(${((1 - se) * -30).toFixed(1)}deg)`;
    s.seal.style.opacity = clamp((lt - 0.42) / 0.06).toFixed(3);
    txt(s.rt, String(Math.round(97 * clamp((lt - 0.42) / 0.3))));
    s.stats.forEach((r, i) => { const p = oCubic(clamp((lt - 0.46 - i * 0.07) / 0.36));
      r.bar.style.transform = `scaleX(${(p * r.val / 100).toFixed(4)})`; txt(r.v, String(Math.round(r.val * p))); });
  },
});
