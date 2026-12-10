// Snow Globe: the shot shrinks into a glass globe on a lacquer pedestal; ivory snow swirls and settles around him inside the glass.
FX.def("rd_snow-globe", {
  name: "Snow Globe", cat: "frame",
  desc: "The shot pulls back into a glass snow globe on a lacquer-and-brass pedestal in the empty red studio, and ivory snow swirls around him inside the glass before the frame opens back up.",
  use: "Holiday drops, gifting, 'keep this moment' beats and any story that should feel precious and collectable.",
  needs: ["plate"],
  params: { plaque: "Rouge Noir · Nº 06" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-glass", 0.2, -15], ["pv-shimmer", 0.26, -18], ["pv-chime", 0.42, -22, 0.3], ["pv-pad", 0.3, -24], ["pv-reverse", 0.92, -19]],
  setup(L) {
    const P = this.params;
    // floor shadow + pedestal (under the glass)
    const shadow = el("div", "abs", L.OV);
    shadow.style.cssText = "left:170px;top:1500px;width:740px;height:90px;border-radius:50%;background:radial-gradient(50% 50% at 50% 50%,rgba(20,0,4,.7),rgba(20,0,4,0));filter:blur(10px);";
    const base = el("div", "abs", L.OV);
    base.style.cssText = "left:240px;top:1280px;width:600px;height:260px;";
    base.innerHTML = `<svg width="600" height="260" viewBox="0 0 600 260">
      <defs><linearGradient id="rdsgB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B0708"/><stop offset=".3" stop-color="#3A0A12"/><stop offset=".55" stop-color="#5A111B"/><stop offset=".8" stop-color="#22060B"/><stop offset="1" stop-color="#0B0708"/></linearGradient>
      <linearGradient id="rdsgG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B4C26"/><stop offset=".35" stop-color="#E6CF9F"/><stop offset=".5" stop-color="#FBF1D8"/><stop offset=".7" stop-color="#C9A46A"/><stop offset="1" stop-color="#5C3F1E"/></linearGradient></defs>
      <path d="M70 40 L530 40 L585 215 Q300 262 15 215 Z" fill="url(#rdsgB)"/>
      <ellipse cx="300" cy="40" rx="230" ry="26" fill="#1A0508"/>
      <path d="M62 66 Q300 104 538 66 L544 84 Q300 122 56 84 Z" fill="url(#rdsgG)"/>
      <path d="M22 196 Q300 242 578 196 L585 215 Q300 262 15 215 Z" fill="url(#rdsgG)" opacity=".9"/>
      <path d="M70 40 L530 40 L585 215 Q300 262 15 215 Z" fill="none" stroke="rgba(242,237,227,.12)" stroke-width="1.5"/></svg>
      <div style="position:absolute;left:125px;top:128px;width:350px;height:52px;border-radius:4px;background:linear-gradient(180deg,#F1E2BE,#C9A46A);display:flex;align-items:center;justify-content:center;font:700 20px var(--mono);letter-spacing:.16em;color:#2A060B;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 4px 10px rgba(20,0,4,.5);white-space:nowrap">${P.plaque.toUpperCase()}</div>`;
    // the scene inside the glass: the live footage, scaled
    const scene = el("div", "abs", L.OV);
    scene.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const inner = el("div", "abs", scene);   // the studio inside the glass: sharp and bright (outside is blurred)
    inner.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/100% 100%;`;
    const mini = el("div", "person", scene);
    mini.style.transformOrigin = "0 0";
    const mound = el("div", "abs", scene);
    mound.style.cssText = "left:0;top:0;width:1000px;height:300px;margin-left:-500px;border-radius:50%;background:radial-gradient(70% 60% at 50% 20%,#FBF8F1 0%,#EDE6D8 45%,#CFC5B4 80%,#B8AC98 100%);box-shadow:inset 0 10px 20px rgba(255,255,255,.5);";
    const foot = el("div", "abs", mound);
    foot.style.cssText = "left:50%;top:0;width:40%;height:16%;margin:-1% 0 0 -20%;border-radius:50%;background:radial-gradient(50% 50% at 50% 50%,rgba(40,10,14,.45),rgba(40,10,14,0));";
    const snow = el("canvas", "", scene); snow.width = 1080; snow.height = 1920;
    const glass = el("div", "abs", scene);   // highlights / rim on top of everything inside
    glass.style.cssText = "border-radius:50%;";
    glass.innerHTML = `<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,0) 78%,rgba(20,0,4,.38) 96%,rgba(20,0,4,.6) 100%)"></div>
      <div style="position:absolute;left:9%;top:6%;width:58%;height:42%;border-radius:50%;background:radial-gradient(60% 55% at 40% 40%,rgba(255,250,240,.28),rgba(255,250,240,0) 70%);transform:rotate(-30deg)"></div>
      <div style="position:absolute;left:14%;top:14%;width:26%;height:12%;border-radius:50%;border-top:5px solid rgba(255,252,246,.75);transform:rotate(-38deg);filter:blur(1.5px)"></div>
      <div style="position:absolute;right:12%;bottom:16%;width:30%;height:16%;border-radius:50%;border-bottom:3px solid rgba(255,248,236,.35);transform:rotate(-30deg);filter:blur(2px)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.45), inset 0 0 60px rgba(242,237,227,.08)"></div>`;
    return { shadow, base, scene, inner, mound, mini, snow, sg: snow.getContext("2d"), glass };
  },
  frame(k, L, s) {
    const u = Math.min(ioCubic(clamp(k.lt / 0.42)), 1 - ioCubic(clamp((k.lt - (k.d - 0.3)) / 0.3)));
    const S = lerp(1, 0.43, u), floorY = lerp(1920, 1268, u), R = lerp(1250, 430, u);
    const cx = 540, cy = lerp(1000, 880, u);
    const on = u > 0.001;
    if (on) { L.plate(true, `brightness(${(1 - 0.18 * u).toFixed(3)}) blur(${(4 * u).toFixed(2)}px)`); L.video({ hide: true }); }
    vis(s.scene, on);
    L.need(L.plateUrl); L.person(s.mini);
    const mw = 2 * R * 1.0;
    s.mound.style.width = mw.toFixed(1) + "px"; s.mound.style.marginLeft = (-mw / 2).toFixed(1) + "px"; s.mound.style.height = (mw * 0.36).toFixed(1) + "px";
    s.mound.style.transform = `translate(${cx}px, ${(floorY - 46 * u - (1 - u) * 12).toFixed(1)}px)`;
    s.mound.style.opacity = clamp((u - 0.06) * 10).toFixed(3);
    s.mini.style.transform = `translate(${(540 - 540 * S).toFixed(2)}px, ${(floorY - 1920 * S).toFixed(2)}px) scale(${S.toFixed(5)})`;
    s.scene.style.clipPath = `circle(${R.toFixed(1)}px at ${cx}px ${cy.toFixed(1)}px)`;
    s.glass.style.left = (cx - R).toFixed(1) + "px"; s.glass.style.top = (cy - R).toFixed(1) + "px";
    s.glass.style.width = s.glass.style.height = (2 * R).toFixed(1) + "px";
    s.glass.style.opacity = clamp(u * 1.6).toFixed(3);
    // pedestal rises in under the glass
    const b = clamp((u - 0.35) / 0.65);
    const by = cy + R - 60 * u;   // glass sits into the pedestal mouth
    fx(s.base, oCubic(b), 0, `translateY(${(by - 1280 + (1 - oCubic(b)) * 120 - (430 - R) * 0).toFixed(1)}px)`);
    fx(s.shadow, oCubic(b), 0, `translateY(${(by - 1280).toFixed(1)}px)`);
    // snow: a shaken flurry that drifts down and settles
    const g = s.sg; g.clearRect(0, 0, 1080, 1920);
    if (on) {
      const r = rng(4242); for (let i = 0; i < 3; i++) r();
      const t = k.lt, swirl = (1 - Math.exp(-t * 2.2)) / 2.2;
      for (let i = 0; i < 130; i++) {
        const rr = Math.sqrt(r()) * 0.95, th = r() * Math.PI * 2, z = r(), sz = 1.4 + z * z * 5, vy = 0.18 + z * 0.22;
        const ang = th + swirl * (1.8 + z) * (i % 2 ? 1 : -1);
        let x = cx + Math.cos(ang) * rr * R, y = cy + Math.sin(ang) * rr * R * 0.92 + vy * R * t * t * 0.9;
        x += Math.sin(t * 3 + i) * 6 * z;
        const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > R * R * 0.93) continue;
        const a = clamp((t - 0.12 - r() * 0.15) / 0.2) * (0.55 + 0.45 * z) * clamp(u * 2);
        if (a <= 0) continue;
        g.globalAlpha = a; g.fillStyle = "#F7F2E8";
        g.filter = z > 0.75 ? "blur(2px)" : "none";
        g.beginPath(); g.arc(x, y, sz * (0.5 + 0.5 * u), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1; g.filter = "none";
    }
  },
});
