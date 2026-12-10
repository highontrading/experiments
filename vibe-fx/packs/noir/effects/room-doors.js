// Room Doors: brushed-metal elevator doors glide shut over the shot, ember light leaks through the seam while
// the floor indicator rolls to the next number with a chime, then the doors part on a new, tighter shot.
FX.def("room-doors", {
  name: "Room Doors", cat: "camera",
  desc: "Brushed-metal elevator doors glide shut over the shot with a soft thump, ember light leaks through the seam as the floor indicator rolls to the next number with a chime, then the doors part on a new, tighter shot.",
  use: "Scene changes, 'next level' moments and chapter transitions: whenever the edit should step from one shot into the next.",
  needs: ["head"],
  params: { from: 11, to: 12, label: "NEXT SHOT" },   // floor indicator rolls from -> to; the end pill reads "SCENE <to> · <label>"
  pre: 0.02, post: 0.0,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.36, -11], ["pv-chime", 0.56, -16], ["pv-whoosh", 0.86, -18], ["pv-glow", 1.2, -22]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const mk = (side) => {
      const d = el("div", "abs", L.OV);
      const left = side < 0;
      d.style.cssText = `top:0;width:540px;height:1920px;${left ? "left:0" : "left:540px"};` +
        "background:" +
        "repeating-linear-gradient(90deg, rgba(255,255,255,.018) 0px, rgba(255,255,255,.018) 1px, rgba(0,0,0,.03) 2px, rgba(0,0,0,0) 4px)," +
        `linear-gradient(${left ? 90 : 270}deg, #121214 0%, #1E1E22 55%, #2A2A2F 92%, #3A3A40 100%),` +
        "#1A1A1D;" +
        "box-shadow: 0 0 80px rgba(0,0,0,.7);";
      d.innerHTML = `
        <div style="position:absolute;top:0;bottom:0;${left ? "right:0" : "left:0"};width:3px;background:linear-gradient(180deg, rgba(242,237,227,.1), rgba(242,237,227,.45) 40%, rgba(242,237,227,.15))"></div>
        <div style="position:absolute;top:0;bottom:0;${left ? "right:3px" : "left:3px"};width:10px;background:linear-gradient(${left ? 270 : 90}deg, rgba(0,0,0,.55), rgba(0,0,0,0))"></div>
        <div style="position:absolute;left:${left ? 64 : 40}px;width:436px;top:470px;height:1010px;border:1.5px solid rgba(242,237,227,.12);border-radius:6px;box-shadow:inset 0 1px 0 rgba(255,255,255,.05), inset 0 -1px 0 rgba(0,0,0,.6)"></div>
        <div style="position:absolute;${left ? "right:60px;text-align:right" : "left:60px"};top:1520px;font:500 22px var(--mono);letter-spacing:.3em;color:rgba(242,237,227,.42)">${left ? "VIBE" : "FX"}</div>
        <div class="sheen" style="position:absolute;inset:0;background:linear-gradient(100deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.04) 45%, rgba(255,255,255,0) 60%)"></div>`;
      // cast shadow on the footage ahead of the leading edge
      const sh = el("div", "abs", d);
      sh.style.cssText = `top:0;height:1920px;width:160px;${left ? "left:540px" : "left:-160px"};background:linear-gradient(${left ? 90 : 270}deg, rgba(0,0,0,.55), rgba(0,0,0,0));`;
      return d;
    };
    const A = mk(-1), B = mk(1);
    const seam = el("div", "abs", L.OV);
    seam.style.cssText = "left:538px;top:0;width:4px;height:1920px;background:linear-gradient(180deg, rgba(255,90,31,0) 4%, rgba(255,120,60,.95) 30%, rgba(255,90,31,.9) 70%, rgba(255,90,31,0) 96%);box-shadow:0 0 22px 4px rgba(255,90,31,.45);";
    const ind = el("div", "abs glass", L.OV);
    ind.style.cssText += ";left:430px;top:372px;width:220px;height:86px;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:18px;background:rgba(10,10,12,.78);";
    ind.innerHTML = `<svg width="22" height="18" viewBox="0 0 22 18"><path d="M11 1 L21 17 H1 Z" fill="#FF5A1F"/></svg>
      <div style="position:relative;width:86px;height:56px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent)">
        <div class="roll" style="position:absolute;left:0;top:0;width:86px;font:700 46px var(--mono);letter-spacing:.06em;color:var(--ivory);text-align:center;line-height:56px"><div style="white-space:nowrap">${esc(P.from)}</div><div style="white-space:nowrap">${esc(P.to)}</div></div></div>`;
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:50%;top:1470px;transform-origin:0 0;color:var(--ivory);white-space:nowrap;padding:16px 28px;border-radius:999px;background:rgba(10,10,12,.62);border:1px solid var(--hair);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);";
    lab.innerHTML = `<span style="color:var(--muted)">SCENE</span>&nbsp;&nbsp;${esc(P.to)}&nbsp;&nbsp;<span style="color:var(--muted)">· ${esc(P.label)}</span>`;
    return { fit: 0, A, B, seam, ind, roll: ind.querySelector(".roll"), lab, sA: A.querySelector(".sheen"), sB: B.querySelector(".sheen") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit && s.ind.offsetWidth) {   // longer floor numbers shrink to fit the indicator (once fonts are loaded); defaults untouched
      s.fit = 1;
      const c = [...s.roll.children]; c.forEach(e => { e.style.display = "inline-block"; });
      const w = Math.max(...c.map(e => e.offsetWidth)); c.forEach(e => { e.style.display = ""; });
      if (w > 84) s.roll.style.fontSize = `${(46 * 84 / w).toFixed(1)}px`;
    }
    // doors: glide shut (0 -> 0.36), tiny rebound, hold, part (0.86 -> 1.26)
    const cl = ioCubic(clamp(lt / 0.36));
    const reb = lt > 0.36 ? Math.sin((lt - 0.36) * 40) * Math.exp(-(lt - 0.36) * 16) * 6 : 0;
    const op = ioCubic(clamp((lt - 0.86) / 0.42));
    const shut = cl * (1 - op);      // 0 open .. 1 closed
    const off = (1 - shut) * 600 + (op > 0 ? 0 : reb);
    s.A.style.transform = `translateX(${(-off).toFixed(1)}px)`;
    s.B.style.transform = `translateX(${(off).toFixed(1)}px)`;
    vis(s.A, shut > 0.001); vis(s.B, shut > 0.001);
    // brushed sheen drifts across the metal as the doors move
    s.sA.style.transform = `translateX(${(-200 + shut * 300 + lt * 40).toFixed(1)}px)`;
    s.sB.style.transform = `translateX(${(200 - shut * 300 - lt * 40).toFixed(1)}px)`;
    // seam: light leaks while shut, widens as they part
    const seamOn = lt > 0.34 && op < 1;
    vis(s.seam, seamOn);
    if (seamOn) {
      const pulse = 0.75 + 0.25 * Math.sin((lt - 0.36) * 14);
      const w = 3;
      s.seam.style.width = w.toFixed(1) + "px"; s.seam.style.left = (540 - w / 2).toFixed(1) + "px";
      s.seam.style.opacity = (clamp((lt - 0.34) / 0.06) * pulse * (1 - clamp(op / 0.12))).toFixed(3);
    }
    // floor indicator rolls 11 -> 12 with the chime
    const ia = oExpo(clamp((lt - 0.29) / 0.16)) * (1 - ioCubic(clamp((lt - 0.78) / 0.1)));
    fx(s.ind, ia, (1 - ia) * 6, `translateY(${((1 - ia) * -24).toFixed(1)}px)`);
    const rl = spring(lt - 0.52, 0.82, 18);
    s.roll.style.transform = `translateY(${(-56 * rl).toFixed(1)}px)`;
    // the next shot: a tighter frame waiting behind the doors, slowly pushing in
    if (lt > 0.36) {
      const push = ioSine(clamp((lt - 0.86) / (k.d - 0.86)));
      L.cam({ s: 1.42 + 0.06 * push });
    }
    const lp = oCubic(clamp((lt - 1.12) / 0.3));
    fx(s.lab, lp, 0, `translate(-50%, ${((1 - lp) * 16).toFixed(1)}px)`);
  },
});
